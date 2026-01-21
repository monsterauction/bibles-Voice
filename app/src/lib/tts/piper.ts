/**
 * Piper TTS Integration
 * Offline text-to-speech using Piper ONNX models in the browser
 *
 * Uses @mintplex-labs/piper-tts-web for WASM-based TTS
 *
 * Created: browneyes07 session - Jan 2026
 */

// Dynamic import to avoid SSR issues with WASM
type PiperTTSModule = typeof import('@mintplex-labs/piper-tts-web');
let piperTTS: PiperTTSModule | null = null;

async function loadPiperTTS(): Promise<PiperTTSModule> {
  if (piperTTS) return piperTTS;
  if (typeof window === 'undefined') {
    throw new Error('Piper TTS can only be used in the browser');
  }
  piperTTS = await import('@mintplex-labs/piper-tts-web');
  return piperTTS;
}

// Voice tier configuration based on licensing
export const FREE_VOICES = [
  'en_US-lessac-medium',      // Male voice (neutral American)
  'en_US-amy-medium',         // Female voice (neutral American)
] as const;

// All available voices for PRO users
// These are curated high-quality voices from Piper
export const PRO_VOICES = [
  // American English
  'en_US-lessac-medium',
  'en_US-lessac-low',
  'en_US-lessac-high',
  'en_US-amy-medium',
  'en_US-amy-low',
  'en_US-ryan-medium',
  'en_US-ryan-low',
  'en_US-ryan-high',
  'en_US-joe-medium',
  'en_US-kusal-medium',
  'en_US-l2arctic-medium',
  'en_US-libritts-high',
  'en_US-libritts_r-medium',
  'en_US-hfc_male-medium',
  'en_US-hfc_female-medium',
  // British English
  'en_GB-alan-medium',
  'en_GB-alba-medium',
  'en_GB-aru-medium',
  'en_GB-cori-medium',
  'en_GB-jenny_dioco-medium',
  'en_GB-northern_english_male-medium',
  'en_GB-semaine-medium',
  'en_GB-southern_english_female-low',
  'en_GB-vctk-medium',
  // German
  'de_DE-thorsten-medium',
  'de_DE-thorsten-low',
  'de_DE-thorsten-high',
  'de_DE-eva_k-medium',
  'de_DE-karlsson-low',
  'de_DE-kerstin-low',
  'de_DE-pavoque-low',
  'de_DE-ramona-low',
  // Spanish
  'es_ES-carlfm-medium',
  'es_ES-davefx-medium',
  'es_ES-mls_10246-low',
  'es_ES-sharvard-medium',
  'es_MX-ald-medium',
  // French
  'fr_FR-gilles-low',
  'fr_FR-mls-medium',
  'fr_FR-siwis-low',
  'fr_FR-siwis-medium',
  'fr_FR-upmc-medium',
  // Italian
  'it_IT-riccardo-medium',
  // Portuguese
  'pt_BR-edresson-low',
  'pt_BR-faber-medium',
  // Russian
  'ru_RU-dmitri-medium',
  'ru_RU-irina-medium',
  // Chinese
  'zh_CN-huayan-medium',
] as const;

export type VoiceId = typeof FREE_VOICES[number] | typeof PRO_VOICES[number];

// Voice metadata for UI display
export interface VoiceInfo {
  id: string;
  name: string;
  language: string;
  languageCode: string;
  gender: 'male' | 'female' | 'neutral';
  quality: 'low' | 'medium' | 'high';
  isPro: boolean;
}

// Parse voice ID to extract metadata
export function getVoiceInfo(voiceId: string): VoiceInfo {
  // Format: languageCode-name-quality
  // e.g., en_US-lessac-medium
  const parts = voiceId.split('-');
  const languageCode = parts[0] || 'en_US';
  const name = parts[1] || 'unknown';
  const quality = (parts[2] as 'low' | 'medium' | 'high') || 'medium';

  // Map language codes to names
  const languageMap: Record<string, string> = {
    'en_US': 'English (US)',
    'en_GB': 'English (UK)',
    'de_DE': 'German',
    'es_ES': 'Spanish (Spain)',
    'es_MX': 'Spanish (Mexico)',
    'fr_FR': 'French',
    'it_IT': 'Italian',
    'pt_BR': 'Portuguese (Brazil)',
    'ru_RU': 'Russian',
    'zh_CN': 'Chinese (Mandarin)',
  };

  // Estimate gender from voice names (this is approximate)
  const femaleNames = ['amy', 'jenny', 'alba', 'cori', 'eva', 'kerstin', 'ramona', 'irina', 'faber'];
  const gender = femaleNames.some(n => name.toLowerCase().includes(n)) ? 'female' : 'male';

  // Check if free voice
  const isPro = !FREE_VOICES.includes(voiceId as any);

  // Format display name
  const displayName = name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' ');

  return {
    id: voiceId,
    name: displayName,
    language: languageMap[languageCode] || languageCode,
    languageCode,
    gender,
    quality,
    isPro,
  };
}

// Get all available voices with metadata
export function getAllVoices(): VoiceInfo[] {
  const allVoiceIds = [...new Set([...FREE_VOICES, ...PRO_VOICES])];
  return allVoiceIds.map(getVoiceInfo);
}

// Get voices available for a tier
export function getVoicesForTier(isPro: boolean): VoiceInfo[] {
  const voiceIds = isPro ? PRO_VOICES : FREE_VOICES;
  return voiceIds.map(getVoiceInfo);
}

/**
 * PiperTTSService - Wrapper for Piper TTS functionality
 */
export class PiperTTSService {
  private isInitialized = false;
  private downloadedVoices: Set<string> = new Set();

  /**
   * Initialize the TTS service
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const tts = await loadPiperTTS();
      // Check what voices are already cached
      const stored = await tts.stored();
      this.downloadedVoices = new Set(stored.map((v: any) => v.key));
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize Piper TTS:', error);
      throw error;
    }
  }

  /**
   * Get list of all available voices from Piper
   */
  async getAvailableVoices(): Promise<string[]> {
    try {
      const tts = await loadPiperTTS();
      const voices = await tts.voices();
      return Object.keys(voices);
    } catch (error) {
      console.error('Failed to get voices:', error);
      return [];
    }
  }

  /**
   * Get list of downloaded voices
   */
  async getDownloadedVoices(): Promise<string[]> {
    try {
      const tts = await loadPiperTTS();
      const stored = await tts.stored();
      return stored.map((v: any) => v.key);
    } catch (error) {
      console.error('Failed to get stored voices:', error);
      return [];
    }
  }

  /**
   * Check if a voice is downloaded
   */
  isVoiceDownloaded(voiceId: string): boolean {
    return this.downloadedVoices.has(voiceId);
  }

  /**
   * Download a voice model with progress tracking
   */
  async downloadVoice(
    voiceId: string,
    onProgress?: (progress: { loaded: number; total: number }) => void
  ): Promise<boolean> {
    try {
      const tts = await loadPiperTTS();
      await tts.download(voiceId, onProgress);
      this.downloadedVoices.add(voiceId);
      return true;
    } catch (error) {
      console.error(`Failed to download voice ${voiceId}:`, error);
      return false;
    }
  }

  /**
   * Delete a downloaded voice
   */
  async deleteVoice(voiceId: string): Promise<boolean> {
    try {
      const tts = await loadPiperTTS();
      await tts.remove(voiceId);
      this.downloadedVoices.delete(voiceId);
      return true;
    } catch (error) {
      console.error(`Failed to delete voice ${voiceId}:`, error);
      return false;
    }
  }

  /**
   * Clear all downloaded voices
   */
  async clearAllVoices(): Promise<boolean> {
    try {
      const tts = await loadPiperTTS();
      await tts.flush();
      this.downloadedVoices.clear();
      return true;
    } catch (error) {
      console.error('Failed to clear voices:', error);
      return false;
    }
  }

  /**
   * Generate speech from text
   * Returns a Blob containing the audio (WAV format)
   */
  async speak(text: string, voiceId: string): Promise<Blob> {
    if (!text.trim()) {
      throw new Error('Text cannot be empty');
    }

    try {
      const tts = await loadPiperTTS();
      // Generate speech
      const wavBlob = await tts.predict({
        text,
        voiceId,
      });

      return wavBlob;
    } catch (error) {
      console.error('Speech generation failed:', error);
      throw error;
    }
  }

  /**
   * Generate speech and play it immediately
   */
  async speakAndPlay(text: string, voiceId: string): Promise<HTMLAudioElement> {
    const wavBlob = await this.speak(text, voiceId);

    const audio = new Audio();
    audio.src = URL.createObjectURL(wavBlob);

    // Clean up blob URL when audio ends
    audio.onended = () => {
      URL.revokeObjectURL(audio.src);
    };

    await audio.play();
    return audio;
  }

  /**
   * Generate speech for multiple paragraphs (useful for book reading)
   * Returns an array of audio blobs for seamless playback
   */
  async speakParagraphs(
    paragraphs: string[],
    voiceId: string,
    onProgress?: (current: number, total: number) => void
  ): Promise<Blob[]> {
    const results: Blob[] = [];
    const total = paragraphs.length;

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i].trim();
      if (paragraph) {
        const blob = await this.speak(paragraph, voiceId);
        results.push(blob);
      }
      onProgress?.(i + 1, total);
    }

    return results;
  }
}

// Singleton instance
let piperService: PiperTTSService | null = null;

export function getPiperService(): PiperTTSService {
  if (!piperService) {
    piperService = new PiperTTSService();
  }
  return piperService;
}
