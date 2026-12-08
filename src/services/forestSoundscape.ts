/**
 * 100% Offline Procedural Indian Jungle Soundscape Engine (Web Audio API)
 * Multi-layered serene woodland ambience:
 *  - Canopy leaf breeze (filtered pink noise + gentle swell LFO)
 *  - Sweet jungle birds (Koel flute glide, Bulbul trill, Golden Oriole whistle, Spotted Dove coo)
 *  - Forest insects (soft rhythmic crickets & subtle distant cicada shimmer)
 *  - Distant jungle wildlife (distant peacock melodic call, soft chital deer call, woodland tree frog)
 * Zero external files or bandwidth (0 KB), stereo-panned depth, muted by default.
 */

class ForestSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private windLfo: OscillatorNode | null = null;
  private timers: number[] = [];
  private running = false;
  private volume = 0.22;
  private ducked = false;

  private getEffectiveVolume(): number {
    return this.ducked ? Math.max(0.015, this.volume * 0.22) : this.volume;
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.ctx && this.masterGain && this.running) {
      try {
        const now = this.ctx.currentTime;
        const target = this.getEffectiveVolume();
        const rampSec = ducked ? 0.25 : 0.6;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.linearRampToValueAtTime(target, now + rampSec);
      } catch {}
    }
  }

  public setVolume(level: number): number {
    const clamped = Math.max(0.06, Math.min(0.95, Number.isFinite(level) ? level : 0.22));
    this.volume = clamped;
    if (this.ctx && this.masterGain && this.running) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.getEffectiveVolume(), now, 0.08);
    }
    return clamped;
  }

  private schedule(fn: () => void, delayMs: number): void {
    if (!this.running) return;
    const id = window.setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      if (this.running) fn();
    }, delayMs);
    this.timers.push(id);
  }

  private createPanner(pan: number): AudioNode {
    if (!this.ctx || !this.masterGain) {
      throw new Error('AudioContext not ready');
    }
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), this.ctx.currentTime);
      panner.connect(this.masterGain);
      return panner;
    }
    return this.masterGain;
  }

  public start(): boolean {
    if (this.running) return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(this.getEffectiveVolume(), ctx.currentTime + 1.0);
      master.connect(ctx.destination);

      // 1. Soft Pink-Noise Canopy Leaf Breeze (5-second seamless loop)
      const bufferSize = ctx.sampleRate * 5;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.028;
        b6 = white * 0.115926;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(360, ctx.currentTime);
      windFilter.Q.setValueAtTime(0.85, ctx.currentTime);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.34, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.1, ctx.currentTime);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(140, ctx.currentTime);
      lfo.connect(lfoDepth);
      lfoDepth.connect(windFilter.frequency);

      noise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);

      noise.start();
      lfo.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.noiseSource = noise;
      this.windLfo = lfo;
      this.running = true;

      // Immediate welcome forest chorus (sweet songbird + subtle cricket chirp within first second)
      this.schedule(() => this.playBulbulSweetTrill(-0.35), 220);
      this.schedule(() => this.playCricketChorus(0.45), 950);
      this.schedule(() => this.playKoelFluteCall(0.3), 2600);

      // Independent organic loops for Birds, Insects, and Distant Wildlife
      this.loopSweetBirds();
      this.loopForestInsects();
      this.loopDistantWildlife();

      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  /* ======================= 1. SWEET JUNGLE BIRDS ======================= */

  private loopSweetBirds(): void {
    const nextDelay = 2400 + Math.random() * 4200;
    this.schedule(() => {
      const pan = (Math.random() - 0.5) * 1.4;
      const roll = Math.random();
      if (roll < 0.34) {
        this.playBulbulSweetTrill(pan);
      } else if (roll < 0.62) {
        this.playKoelFluteCall(pan);
      } else if (roll < 0.84) {
        this.playOrioleLiquidWhistle(pan);
      } else {
        this.playSpottedDoveCoo(pan);
      }
      this.loopSweetBirds();
    }, nextDelay);
  }

  /** Sweet cheerful multi-note songbird / bulbul woodland trill */
  private playBulbulSweetTrill(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const scale = [2450, 2780, 3120, 2940, 3420, 2650];
    const notesCount = 3 + Math.floor(Math.random() * 3);

    for (let i = 0; i < notesCount; i++) {
      const t = now + i * (0.115 + Math.random() * 0.045);
      const dur = 0.085 + Math.random() * 0.045;
      const f0 = scale[(i + Math.floor(Math.random() * 3)) % scale.length];

      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * (i % 2 === 0 ? 1.18 : 0.9), t + dur);

      harm.frequency.setValueAtTime(f0 * 2, t);
      harm.frequency.exponentialRampToValueAtTime(f0 * 2 * (i % 2 === 0 ? 1.18 : 0.9), t + dur);
      harmGain.gain.setValueAtTime(0.14, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.068, t + dur * 0.25);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(env);
      harm.connect(harmGain);
      harmGain.connect(env);
      env.connect(dest);

      osc.start(t);
      harm.start(t);
      osc.stop(t + dur + 0.02);
      harm.stop(t + dur + 0.02);
    }
  }

  /** Iconic sweet rising two-note Indian Koel flute call ("ku-ooo") */
  private playKoelFluteCall(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const repeats = Math.random() > 0.5 ? 2 : 1;

    for (let r = 0; r < repeats; r++) {
      const base = 1120 + r * 95;
      const t1 = now + r * 0.92;

      // Note 1: soft "ku"
      this.playFluteTone(dest, t1, 0.14, base * 0.92, base * 1.04, 0.052);
      // Note 2: sweet rising sustained "ooo"
      this.playFluteTone(dest, t1 + 0.18, 0.36, base * 1.05, base * 1.36, 0.072);
    }
  }

  /** Velvety Golden Oriole liquid woodland whistle */
  private playOrioleLiquidWhistle(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    this.playFluteTone(dest, now, 0.17, 1320, 1680, 0.06);
    this.playFluteTone(dest, now + 0.18, 0.14, 1580, 1240, 0.055);
    this.playFluteTone(dest, now + 0.34, 0.24, 1280, 1740, 0.064);
  }

  /** Warm, soothing Spotted Dove rhythmic "coo-croo-coo" */
  private playSpottedDoveCoo(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const pattern = [
      { offset: 0, dur: 0.24, fStart: 470, fEnd: 495, peak: 0.065 },
      { offset: 0.34, dur: 0.32, fStart: 515, fEnd: 460, peak: 0.072 },
      { offset: 0.72, dur: 0.28, fStart: 465, fEnd: 440, peak: 0.052 }
    ];

    pattern.forEach((n) => {
      if (!this.ctx) return;
      const t = now + n.offset;
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.fStart, t);
      osc.frequency.exponentialRampToValueAtTime(n.fEnd, t + n.dur);

      // Gentle woody dove purr vibrato
      vib.type = 'sine';
      vib.frequency.setValueAtTime(19, t);
      vibGain.gain.setValueAtTime(7, t);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(n.peak, t + n.dur * 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);

      osc.connect(env);
      env.connect(dest);

      osc.start(t);
      vib.start(t);
      osc.stop(t + n.dur + 0.02);
      vib.stop(t + n.dur + 0.02);
    });
  }

  private playFluteTone(
    dest: AudioNode,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    peakGain: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(peakGain, startTime + duration * 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /* ======================= 2. FOREST INSECTS ======================= */

  private loopForestInsects(): void {
    const nextDelay = 3200 + Math.random() * 4800;
    this.schedule(() => {
      const pan = (Math.random() - 0.5) * 1.5;
      if (Math.random() < 0.68) {
        this.playCricketChorus(pan);
      } else {
        this.playCicadaShimmer(pan);
      }
      this.loopForestInsects();
    }, nextDelay);
  }

  /** Soft rhythmic woodland cricket chirps (high-frequency pulsed sine, very gentle) */
  private playCricketChorus(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const carrierFreq = 4150 + Math.random() * 380;
    const phrases = 2 + Math.floor(Math.random() * 3);

    for (let p = 0; p < phrases; p++) {
      const phraseStart = now + p * 0.52;
      const pulses = 4;
      for (let i = 0; i < pulses; i++) {
        const t = phraseStart + i * 0.048;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(carrierFreq, t);

        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.017, t + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

        osc.connect(env);
        env.connect(dest);
        osc.start(t);
        osc.stop(t + 0.042);
      }
    }
  }

  /** Delicate distant jungle cicada canopy shimmer */
  private playCicadaShimmer(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const dur = 2.4 + Math.random() * 1.4;

    const osc = this.ctx.createOscillator();
    const am = this.ctx.createOscillator();
    const amDepth = this.ctx.createGain();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(4950 + Math.random() * 450, now);

    am.type = 'sine';
    am.frequency.setValueAtTime(28, now);
    amDepth.gain.setValueAtTime(0.006, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(5100, now);
    filter.Q.setValueAtTime(3.2, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.014, now + dur * 0.35);
    env.gain.linearRampToValueAtTime(0.011, now + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    am.connect(amDepth);
    amDepth.connect(env.gain);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(now);
    am.start(now);
    osc.stop(now + dur + 0.05);
    am.stop(now + dur + 0.05);
  }

  /* ======================= 3. DISTANT JUNGLE ANIMALS ======================= */

  private loopDistantWildlife(): void {
    const nextDelay = 9500 + Math.random() * 11500;
    this.schedule(() => {
      const pan = Math.random() > 0.5 ? 0.65 : -0.65;
      const roll = Math.random();
      if (roll < 0.42) {
        this.playDistantPeacockCall(pan);
      } else if (roll < 0.72) {
        this.playWoodlandTreeFrog(pan);
      } else {
        this.playDistantChitalCall(pan);
      }
      this.loopDistantWildlife();
    }, nextDelay);
  }

  /** Soft distant Indian Peacock resonant call through the trees */
  private playDistantPeacockCall(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;
    const dur = 0.68;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(640, now + dur);

    // Distance forest muffler filter (warm, far-away resonance)
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1180, now);
    filter.Q.setValueAtTime(2.6, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.042, now + 0.14);
    env.gain.exponentialRampToValueAtTime(0.028, now + 0.44);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  /** Distant Chital (Spotted Deer) gentle woodland call */
  private playDistantChitalCall(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.24);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Gentle woodland stream tree frog croak (two soft woody bubbles) */
  private playWoodlandTreeFrog(pan: number): void {
    if (!this.ctx) return;
    const dest = this.createPanner(pan);
    const now = this.ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.24;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(215 + i * 18, t);
      osc.frequency.exponentialRampToValueAtTime(325 + i * 20, t + 0.11);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(480, t);
      filter.Q.setValueAtTime(3.0, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.055, t + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);

      osc.connect(filter);
      filter.connect(env);
      env.connect(dest);

      osc.start(t);
      osc.stop(t + 0.15);
    }
  }

  public stop(): void {
    this.running = false;
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];

    try {
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      }
    } catch {}

    const oldCtx = this.ctx;
    const oldNoise = this.noiseSource;
    const oldLfo = this.windLfo;
    this.ctx = null;
    this.masterGain = null;
    this.noiseSource = null;
    this.windLfo = null;

    window.setTimeout(() => {
      try {
        oldNoise?.stop();
        oldLfo?.stop();
        oldCtx?.close().catch(() => {});
      } catch {}
    }, 320);
  }
}

export const forestSoundscape = new ForestSoundscapeEngine();
