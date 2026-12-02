/**
 * Pure TypeScript 4-bit IMA-ADPCM Audio Codec + Linear Resampler
 *
 * Compresses 24kHz 16-bit PCM Kore AI voice clips (~48 KB/sec) down to
 * 16kHz or 12kHz 4-bit IMA-ADPCM (~6–8 KB/sec — ~6x–8x smaller) with
 * warm, faithful speech clarity so newly added species' Kore AI voice
 * fits cleanly inside a single Firestore document (< 680 KB base64) and
 * streams/caches effortlessly to all Web & standalone Android APK users.
 *
 * Zero external dependencies — deterministic across all browsers & Android WebViews.
 */

import { base64ToUint8Array, uint8ArrayToBase64 } from './wavAudioHelper';

const IMA_INDEX_TABLE = [
  -1, -1, -1, -1, 2, 4, 6, 8,
  -1, -1, -1, -1, 2, 4, 6, 8
];

const IMA_STEP_TABLE = [
  7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31,
  34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143,
  157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658,
  724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024,
  3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899,
  15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767
];

export interface EncodedImaAdpcm {
  audioBase64: string;
  sampleRate: 12000 | 16000 | 24000;
  durationSec: number;
  byteLength: number;
}

/**
 * Extracts signed 16-bit LE samples from raw PCM bytes.
 */
function pcmBytesToInt16(pcmBytes: Uint8Array): Int16Array {
  const sampleCount = Math.floor(pcmBytes.byteLength / 2);
  const out = new Int16Array(sampleCount);
  const view = new DataView(pcmBytes.buffer, pcmBytes.byteOffset, sampleCount * 2);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true);
  }
  return out;
}

/**
 * Converts Int16Array back into signed 16-bit LE PCM Uint8Array.
 */
function int16ToPcmBytes(samples: Int16Array): Uint8Array {
  const out = new Uint8Array(samples.length * 2);
  const view = new DataView(out.buffer);
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(i * 2, samples[i], true);
  }
  return out;
}

/**
 * Clean linear downsampler with 3-tap anti-alias pre-filter for speech clarity.
 */
function resampleInt16(input: Int16Array, srcRate: number, dstRate: number): Int16Array {
  if (srcRate === dstRate || input.length < 4) return input;
  const ratio = srcRate / dstRate;
  const outLen = Math.max(1, Math.floor(input.length / ratio));
  const out = new Int16Array(outLen);

  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[Math.min(idx, input.length - 1)];
    const s1 = input[Math.min(idx + 1, input.length - 1)];
    let sample = s0 + (s1 - s0) * frac;
    // Gentle 3-tap smoothing when downsampling to prevent high-frequency aliasing
    if (ratio > 1.2 && idx > 0 && idx + 1 < input.length) {
      sample = (input[idx - 1] * 0.2) + (sample * 0.6) + (input[idx + 1] * 0.2);
    }
    out[i] = Math.max(-32768, Math.min(32767, Math.round(sample)));
  }
  return out;
}

/**
 * Encodes 16-bit mono PCM into a compact 4-bit IMA-ADPCM binary buffer:
 *  - Bytes 0..3: uint32 LE total sample count
 *  - Bytes 4..5: int16 LE initial predictor (sample[0])
 *  - Byte  6:    uint8 initial step index (0)
 *  - Byte  7:    reserved (0)
 *  - Bytes 8..N: packed 4-bit ADPCM nibbles (low nibble first, high nibble second)
 */
export function encodePcm16ToImaAdpcm(
  pcmBytes: Uint8Array,
  srcSampleRate: number = 24000,
  maxBase64Chars: number = 640000
): EncodedImaAdpcm | null {
  const rawSamples = pcmBytesToInt16(pcmBytes);
  if (rawSamples.length < 160) return null;

  const durationSec = Math.round((rawSamples.length / Math.max(8000, srcSampleRate)) * 10) / 10;

  // Choose highest sample rate whose base64 fits safely within Firestore limits
  const candidateRates: Array<12000 | 16000 | 24000> =
    srcSampleRate >= 24000 ? [16000, 12000] : [16000, 12000];

  for (const targetRate of candidateRates) {
    const resampled = resampleInt16(rawSamples, srcSampleRate, targetRate);
    // Max samples allowed so encoded base64 <= maxBase64Chars
    const maxRawBytes = Math.floor((maxBase64Chars * 3) / 4) - 16;
    const maxSamples = Math.max(0, maxRawBytes * 2);
    const samples =
      resampled.length > maxSamples ? resampled.subarray(0, maxSamples) : resampled;

    const encoded = encodeInt16ToAdpcmBytes(samples);
    const b64 = uint8ArrayToBase64(encoded);
    if (b64.length <= maxBase64Chars) {
      return {
        audioBase64: b64,
        sampleRate: targetRate,
        durationSec: Math.round((samples.length / targetRate) * 10) / 10,
        byteLength: encoded.byteLength
      };
    }
  }

  return null;
}

function encodeInt16ToAdpcmBytes(samples: Int16Array): Uint8Array {
  const sampleCount = samples.length;
  const remaining = Math.max(0, sampleCount - 1);
  const nibbleBytes = Math.ceil(remaining / 2);
  const out = new Uint8Array(8 + nibbleBytes);
  const view = new DataView(out.buffer);

  let predictor = samples[0] || 0;
  let index = 0;

  view.setUint32(0, sampleCount, true);
  view.setInt16(4, predictor, true);
  view.setUint8(6, index);
  view.setUint8(7, 0);

  let outBytePos = 8;
  let lowNibble = -1;

  for (let i = 1; i < sampleCount; i++) {
    const step = IMA_STEP_TABLE[index];
    let diff = samples[i] - predictor;
    let nibble = 0;
    if (diff < 0) {
      nibble = 8;
      diff = -diff;
    }

    let delta = step >> 3;
    if (diff >= step) {
      nibble |= 4;
      diff -= step;
      delta += step;
    }
    if (diff >= (step >> 1)) {
      nibble |= 2;
      diff -= step >> 1;
      delta += step >> 1;
    }
    if (diff >= (step >> 2)) {
      nibble |= 1;
      delta += step >> 2;
    }

    if (nibble & 8) {
      predictor -= delta;
    } else {
      predictor += delta;
    }
    if (predictor > 32767) predictor = 32767;
    if (predictor < -32768) predictor = -32768;

    index += IMA_INDEX_TABLE[nibble];
    if (index < 0) index = 0;
    if (index > 88) index = 88;

    if (lowNibble === -1) {
      lowNibble = nibble & 0x0f;
    } else {
      out[outBytePos++] = lowNibble | ((nibble & 0x0f) << 4);
      lowNibble = -1;
    }
  }

  if (lowNibble !== -1 && outBytePos < out.length) {
    out[outBytePos] = lowNibble;
  }

  return out;
}

/**
 * Decodes base64 4-bit IMA-ADPCM back to raw 16-bit LE mono PCM bytes.
 */
export function decodeImaAdpcmBase64ToPcm16(audioBase64: string): Uint8Array | null {
  try {
    const bytes = base64ToUint8Array(audioBase64);
    if (bytes.byteLength < 10) return null;

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const sampleCount = view.getUint32(0, true);
    if (sampleCount <= 1 || sampleCount > 4_000_000) return null;

    let predictor = view.getInt16(4, true);
    let index = Math.max(0, Math.min(88, view.getUint8(6)));

    const samples = new Int16Array(sampleCount);
    samples[0] = predictor;

    let samplePos = 1;
    for (let bytePos = 8; bytePos < bytes.byteLength && samplePos < sampleCount; bytePos++) {
      const packed = bytes[bytePos];
      for (let shift = 0; shift <= 4 && samplePos < sampleCount; shift += 4) {
        const nibble = (packed >> shift) & 0x0f;
        const step = IMA_STEP_TABLE[index];

        let delta = step >> 3;
        if (nibble & 4) delta += step;
        if (nibble & 2) delta += step >> 1;
        if (nibble & 1) delta += step >> 2;

        if (nibble & 8) {
          predictor -= delta;
        } else {
          predictor += delta;
        }
        if (predictor > 32767) predictor = 32767;
        if (predictor < -32768) predictor = -32768;

        index += IMA_INDEX_TABLE[nibble];
        if (index < 0) index = 0;
        if (index > 88) index = 88;

        samples[samplePos++] = predictor;
      }
    }

    return int16ToPcmBytes(samples);
  } catch {
    return null;
  }
}
