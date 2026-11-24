/**
 * Audio-to-Text and Voice Notes Service for Field Officers
 * Primary: MediaRecorder saving WebM/MP4 Blobs to IndexedDB + Google Cloud Speech-to-Text API (mr-IN)
 * Fallback: Web Speech API SpeechRecognition in single-utterance mode (continuous = false)
 */

export interface AudioRecordingResult {
  blob: Blob;
  durationMs: number;
  mimeType: string;
  transcript?: string;
}

export class VoiceRecordingService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private startTime = 0;
  private stream: MediaStream | null = null;

  /**
   * Check if recording is supported in current browser/environment
   */
  isMediaRecorderSupported(): boolean {
    return typeof window !== 'undefined' && !!navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  }

  isSpeechRecognitionSupported(): boolean {
    return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }

  /**
   * Start primary MediaRecorder audio recording
   */
  async startRecording(): Promise<void> {
    if (!this.isMediaRecorderSupported()) {
      throw new Error('MediaRecorder is not supported in this browser. Please check microphone permissions.');
    }

    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.audioChunks = [];

    // Find best supported audio mime type
    let mimeType = 'audio/webm';
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      mimeType = 'audio/webm;codecs=opus';
    } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
      mimeType = 'audio/mp4';
    } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
      mimeType = 'audio/ogg';
    }

    this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });
    this.startTime = Date.now();

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.audioChunks.push(event.data);
      }
    };

    this.mediaRecorder.start(200); // 200ms slice
  }

  /**
   * Stop recording and return the resulting Blob
   */
  async stopRecording(): Promise<AudioRecordingResult> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        return reject(new Error('Recorder is not active.'));
      }

      this.mediaRecorder.onstop = () => {
        const durationMs = Date.now() - this.startTime;
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        const audioBlob = new Blob(this.audioChunks, { type: mimeType });

        // Clean up stream tracks
        if (this.stream) {
          this.stream.getTracks().forEach(track => track.stop());
          this.stream = null;
        }

        this.mediaRecorder = null;
        resolve({
          blob: audioBlob,
          durationMs,
          mimeType
        });
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Transcribe recorded audio Blob using Google Cloud Speech-to-Text API (mr-IN for Marathi)
   */
  async transcribeAudioBlob(blob: Blob, apiKey?: string): Promise<string> {
    if (!apiKey) {
      throw new Error('Google Cloud Speech API Key not provided. Please enter in Settings.');
    }

    if (!navigator.onLine) {
      throw new Error('Device is offline. Voice note saved locally; transcription queued for when online.');
    }

    // Convert blob to base64
    const base64Audio = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // strip data url prefix e.g. "data:audio/webm;base64,"
        const base64 = result.split(',')[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const endpoint = `https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(apiKey)}`;

    const requestPayload = {
      config: {
        encoding: blob.type.includes('webm') ? 'WEBM_OPUS' : 'ENCODING_UNSPECIFIED',
        sampleRateHertz: 48000,
        languageCode: 'mr-IN', // Marathi primary
        alternativeLanguageCodes: ['en-IN', 'hi-IN'],
        enableAutomaticPunctuation: true
      },
      audio: {
        content: base64Audio
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.error?.message || `Speech API error: ${response.statusText}`);
    }

    const data = await response.json();
    const transcripts = data.results
      ?.map((r: any) => r.alternatives?.[0]?.transcript)
      ?.filter(Boolean)
      ?.join(' ');

    return transcripts || '(आवाज स्पष्ट ओळखला गेला नाही / No clear transcript returned)';
  }

  /**
   * Fallback: Web Speech API SpeechRecognition in non-continuous single-utterance mode
   */
  startSpeechRecognitionFallback(
    lang = 'mr-IN',
    onResult: (text: string) => void,
    onError: (errMsg: string) => void
  ): { stop: () => void } {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError('या ब्राउझरमध्ये थेट व्हॉईस रेकग्निशन उपलब्ध नाही. ऑडिओ रेकॉर्डर वापरावा.');
      return { stop: () => {} };
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Non-continuous single utterance as requested
    recognition.interimResults = false;
    recognition.lang = lang; // mr-IN or en-IN

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        onResult(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      onError(`व्हॉईस नोंद त्रुटी: ${event.error || 'अज्ञात'}`);
    };

    try {
      recognition.start();
    } catch (e: any) {
      onError(e.message);
    }

    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {}
      }
    };
  }
}

export const voiceRecordingService = new VoiceRecordingService();
