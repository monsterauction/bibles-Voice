/**
 * Voice Recording Utility
 * Records user audio for voice cloning with Chatterbox
 *
 * Requirements for optimal voice cloning:
 * - At least 10 seconds of clear audio
 * - WAV format, 24kHz or higher sample rate
 * - Single speaker, no background noise
 *
 * Created: browneyes07 session - Jan 2026
 */

export interface RecordingConfig {
  maxDuration: number; // Max recording duration in seconds
  minDuration: number; // Min required duration in seconds
  sampleRate: number; // Target sample rate
  channelCount: number; // Mono or stereo
}

export const DEFAULT_RECORDING_CONFIG: RecordingConfig = {
  maxDuration: 30, // 30 seconds max
  minDuration: 10, // 10 seconds minimum for quality cloning
  sampleRate: 24000, // 24kHz as recommended by Resemble AI
  channelCount: 1, // Mono audio
};

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number; // Current duration in seconds
  audioLevel: number; // 0-1 audio level for visualization
}

export interface RecordingResult {
  blob: Blob;
  duration: number;
  sampleRate: number;
  format: 'webm' | 'wav';
}

/**
 * VoiceRecorder - Records audio from the microphone
 */
export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private chunks: Blob[] = [];
  private startTime: number = 0;
  private config: RecordingConfig;

  private onStateChange?: (state: RecordingState) => void;
  private animationFrame?: number;

  constructor(config: Partial<RecordingConfig> = {}) {
    this.config = { ...DEFAULT_RECORDING_CONFIG, ...config };
  }

  /**
   * Request microphone permission and initialize
   */
  async initialize(): Promise<void> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: this.config.sampleRate,
          channelCount: this.config.channelCount,
        },
      });

      // Set up audio context for level monitoring
      this.audioContext = new AudioContext({ sampleRate: this.config.sampleRate });
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
    } catch (error) {
      console.error('Failed to initialize voice recorder:', error);
      throw new Error('Microphone access denied or not available');
    }
  }

  /**
   * Set callback for state changes
   */
  setStateCallback(callback: (state: RecordingState) => void): void {
    this.onStateChange = callback;
  }

  /**
   * Start recording
   */
  start(): void {
    if (!this.mediaStream) {
      throw new Error('Recorder not initialized. Call initialize() first.');
    }

    if (this.mediaRecorder?.state === 'recording') {
      return;
    }

    this.chunks = [];
    this.startTime = Date.now();

    // Use webm format (widely supported)
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';

    this.mediaRecorder = new MediaRecorder(this.mediaStream, {
      mimeType,
      audioBitsPerSecond: 128000,
    });

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.mediaRecorder.start(100); // Collect data every 100ms

    // Start monitoring
    this.startMonitoring();
  }

  /**
   * Pause recording
   */
  pause(): void {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.pause();
      this.updateState();
    }
  }

  /**
   * Resume recording
   */
  resume(): void {
    if (this.mediaRecorder?.state === 'paused') {
      this.mediaRecorder.resume();
      this.updateState();
    }
  }

  /**
   * Stop recording and get the result
   */
  async stop(): Promise<RecordingResult> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      this.mediaRecorder.onstop = async () => {
        this.stopMonitoring();

        const duration = (Date.now() - this.startTime) / 1000;
        const blob = new Blob(this.chunks, { type: 'audio/webm' });

        // Validate minimum duration
        if (duration < this.config.minDuration) {
          reject(
            new Error(
              `Recording too short. Minimum ${this.config.minDuration} seconds required.`
            )
          );
          return;
        }

        resolve({
          blob,
          duration,
          sampleRate: this.config.sampleRate,
          format: 'webm',
        });
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Cancel recording without saving
   */
  cancel(): void {
    if (this.mediaRecorder) {
      this.mediaRecorder.stop();
    }
    this.stopMonitoring();
    this.chunks = [];
  }

  /**
   * Get current audio level (0-1)
   */
  getAudioLevel(): number {
    if (!this.analyser) return 0;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    // Calculate RMS level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);

    // Normalize to 0-1 range
    return Math.min(rms / 128, 1);
  }

  /**
   * Get current recording duration in seconds
   */
  getDuration(): number {
    if (!this.startTime || !this.mediaRecorder) return 0;
    return (Date.now() - this.startTime) / 1000;
  }

  /**
   * Check if currently recording
   */
  get isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  /**
   * Check if paused
   */
  get isPaused(): boolean {
    return this.mediaRecorder?.state === 'paused';
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    this.stopMonitoring();

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.mediaRecorder = null;
    this.chunks = [];
  }

  /**
   * Start monitoring audio levels
   */
  private startMonitoring(): void {
    const monitor = () => {
      this.updateState();

      // Auto-stop at max duration
      if (this.getDuration() >= this.config.maxDuration) {
        this.stop();
        return;
      }

      this.animationFrame = requestAnimationFrame(monitor);
    };
    monitor();
  }

  /**
   * Stop monitoring
   */
  private stopMonitoring(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = undefined;
    }
  }

  /**
   * Update state callback
   */
  private updateState(): void {
    this.onStateChange?.({
      isRecording: this.isRecording,
      isPaused: this.isPaused,
      duration: this.getDuration(),
      audioLevel: this.getAudioLevel(),
    });
  }
}

/**
 * Convert audio blob to WAV format
 * Required for optimal voice cloning results
 */
export async function convertToWav(
  blob: Blob,
  targetSampleRate: number = 24000
): Promise<Blob> {
  // Create audio context for decoding
  const audioContext = new AudioContext({ sampleRate: targetSampleRate });

  // Decode the audio
  const arrayBuffer = await blob.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

  // Convert to WAV
  const wavBuffer = audioBufferToWav(audioBuffer, targetSampleRate);

  audioContext.close();

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

/**
 * Convert AudioBuffer to WAV ArrayBuffer
 */
function audioBufferToWav(audioBuffer: AudioBuffer, sampleRate: number): ArrayBuffer {
  const numChannels = 1; // Mono for voice cloning
  const format = 1; // PCM
  const bitDepth = 16;

  // Get audio data (average channels if stereo)
  let audioData: Float32Array;
  if (audioBuffer.numberOfChannels === 1) {
    audioData = audioBuffer.getChannelData(0);
  } else {
    // Average channels
    const left = audioBuffer.getChannelData(0);
    const right = audioBuffer.getChannelData(1);
    audioData = new Float32Array(left.length);
    for (let i = 0; i < left.length; i++) {
      audioData[i] = (left[i] + right[i]) / 2;
    }
  }

  // Create WAV buffer
  const dataLength = audioData.length * (bitDepth / 8);
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  // Write WAV header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
  view.setUint16(32, numChannels * (bitDepth / 8), true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  // Write audio data
  const offset = 44;
  for (let i = 0; i < audioData.length; i++) {
    const sample = Math.max(-1, Math.min(1, audioData[i]));
    const value = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    view.setInt16(offset + i * 2, value, true);
  }

  return buffer;
}

function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}
