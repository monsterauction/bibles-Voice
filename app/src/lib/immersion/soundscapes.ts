/**
 * Soundscapes
 * Ambient audio backgrounds for immersive reading
 *
 * Created: browneyes09 session - Jan 2026
 */

// Soundscape categories
export type SoundscapeCategory =
  | 'nature'
  | 'weather'
  | 'urban'
  | 'indoor'
  | 'spiritual'
  | 'fantasy'
  | 'focus';

// Soundscape definition
export interface Soundscape {
  id: string;
  name: string;
  category: SoundscapeCategory;
  description: string;
  audioUrl: string;
  duration: number; // seconds, 0 = looping
  isPremium: boolean;
  tags: string[];
  suggestedFor?: string[]; // Book genres/types this works well with
}

// Audio state
export interface SoundscapeState {
  isPlaying: boolean;
  currentSoundscape: Soundscape | null;
  volume: number; // 0-1
  isMuted: boolean;
  isFading: boolean;
  mixWithTTS: boolean;
  ttsVolumeReduction: number; // How much to reduce soundscape when TTS plays (0-1)
}

// Built-in soundscapes (URLs would point to CDN in production)
export const SOUNDSCAPES: Soundscape[] = [
  // Nature
  {
    id: 'forest-birds',
    name: 'Forest Birds',
    category: 'nature',
    description: 'Peaceful forest with birdsong',
    audioUrl: '/audio/soundscapes/forest-birds.mp3',
    duration: 0,
    isPremium: false,
    tags: ['peaceful', 'morning', 'outdoor'],
    suggestedFor: ['fiction', 'poetry', 'nature'],
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    category: 'nature',
    description: 'Gentle waves on a sandy beach',
    audioUrl: '/audio/soundscapes/ocean-waves.mp3',
    duration: 0,
    isPremium: false,
    tags: ['relaxing', 'water', 'beach'],
    suggestedFor: ['meditation', 'relaxation'],
  },
  {
    id: 'mountain-stream',
    name: 'Mountain Stream',
    category: 'nature',
    description: 'Babbling brook in the mountains',
    audioUrl: '/audio/soundscapes/mountain-stream.mp3',
    duration: 0,
    isPremium: false,
    tags: ['water', 'peaceful', 'nature'],
    suggestedFor: ['poetry', 'spiritual'],
  },
  {
    id: 'night-forest',
    name: 'Night Forest',
    category: 'nature',
    description: 'Crickets and owls in the night',
    audioUrl: '/audio/soundscapes/night-forest.mp3',
    duration: 0,
    isPremium: true,
    tags: ['night', 'mysterious', 'calm'],
    suggestedFor: ['mystery', 'thriller', 'fantasy'],
  },

  // Weather
  {
    id: 'gentle-rain',
    name: 'Gentle Rain',
    category: 'weather',
    description: 'Soft rain on leaves',
    audioUrl: '/audio/soundscapes/gentle-rain.mp3',
    duration: 0,
    isPremium: false,
    tags: ['rain', 'relaxing', 'cozy'],
    suggestedFor: ['fiction', 'romance', 'drama'],
  },
  {
    id: 'thunderstorm',
    name: 'Thunderstorm',
    category: 'weather',
    description: 'Distant thunder with heavy rain',
    audioUrl: '/audio/soundscapes/thunderstorm.mp3',
    duration: 0,
    isPremium: false,
    tags: ['rain', 'dramatic', 'intense'],
    suggestedFor: ['thriller', 'horror', 'drama'],
  },
  {
    id: 'wind-plains',
    name: 'Wind on Plains',
    category: 'weather',
    description: 'Wind sweeping across open plains',
    audioUrl: '/audio/soundscapes/wind-plains.mp3',
    duration: 0,
    isPremium: true,
    tags: ['wind', 'open', 'vast'],
    suggestedFor: ['western', 'adventure', 'historical'],
  },

  // Urban
  {
    id: 'coffee-shop',
    name: 'Coffee Shop',
    category: 'urban',
    description: 'Ambient cafe with quiet chatter',
    audioUrl: '/audio/soundscapes/coffee-shop.mp3',
    duration: 0,
    isPremium: false,
    tags: ['urban', 'social', 'cozy'],
    suggestedFor: ['contemporary', 'romance'],
  },
  {
    id: 'city-night',
    name: 'City Night',
    category: 'urban',
    description: 'Urban nighttime ambiance',
    audioUrl: '/audio/soundscapes/city-night.mp3',
    duration: 0,
    isPremium: true,
    tags: ['urban', 'night', 'modern'],
    suggestedFor: ['thriller', 'noir', 'contemporary'],
  },

  // Indoor
  {
    id: 'fireplace',
    name: 'Crackling Fireplace',
    category: 'indoor',
    description: 'Warm crackling fire',
    audioUrl: '/audio/soundscapes/fireplace.mp3',
    duration: 0,
    isPremium: false,
    tags: ['warm', 'cozy', 'relaxing'],
    suggestedFor: ['fiction', 'historical', 'romance'],
  },
  {
    id: 'library',
    name: 'Quiet Library',
    category: 'indoor',
    description: 'Hushed library atmosphere',
    audioUrl: '/audio/soundscapes/library.mp3',
    duration: 0,
    isPremium: true,
    tags: ['quiet', 'focus', 'calm'],
    suggestedFor: ['non-fiction', 'academic', 'mystery'],
  },

  // Spiritual
  {
    id: 'church-bells',
    name: 'Church Bells',
    category: 'spiritual',
    description: 'Distant church bells',
    audioUrl: '/audio/soundscapes/church-bells.mp3',
    duration: 0,
    isPremium: false,
    tags: ['spiritual', 'peaceful', 'sacred'],
    suggestedFor: ['bible', 'spiritual', 'religious'],
  },
  {
    id: 'monastery',
    name: 'Monastery',
    category: 'spiritual',
    description: 'Peaceful monastery ambiance',
    audioUrl: '/audio/soundscapes/monastery.mp3',
    duration: 0,
    isPremium: true,
    tags: ['spiritual', 'meditative', 'calm'],
    suggestedFor: ['bible', 'spiritual', 'meditation'],
  },

  // Fantasy
  {
    id: 'enchanted-forest',
    name: 'Enchanted Forest',
    category: 'fantasy',
    description: 'Magical forest with ethereal sounds',
    audioUrl: '/audio/soundscapes/enchanted-forest.mp3',
    duration: 0,
    isPremium: true,
    tags: ['magical', 'fantasy', 'mysterious'],
    suggestedFor: ['fantasy', 'fairy-tale', 'children'],
  },
  {
    id: 'medieval-tavern',
    name: 'Medieval Tavern',
    category: 'fantasy',
    description: 'Bustling tavern with lute music',
    audioUrl: '/audio/soundscapes/medieval-tavern.mp3',
    duration: 0,
    isPremium: true,
    tags: ['medieval', 'social', 'adventure'],
    suggestedFor: ['fantasy', 'historical', 'adventure'],
  },

  // Focus
  {
    id: 'white-noise',
    name: 'White Noise',
    category: 'focus',
    description: 'Pure white noise for focus',
    audioUrl: '/audio/soundscapes/white-noise.mp3',
    duration: 0,
    isPremium: false,
    tags: ['focus', 'neutral', 'concentration'],
    suggestedFor: ['non-fiction', 'academic', 'study'],
  },
  {
    id: 'binaural-focus',
    name: 'Binaural Focus',
    category: 'focus',
    description: 'Binaural beats for concentration',
    audioUrl: '/audio/soundscapes/binaural-focus.mp3',
    duration: 0,
    isPremium: true,
    tags: ['focus', 'concentration', 'brainwave'],
    suggestedFor: ['non-fiction', 'academic', 'study'],
  },
];

// Default state
const DEFAULT_STATE: SoundscapeState = {
  isPlaying: false,
  currentSoundscape: null,
  volume: 0.3,
  isMuted: false,
  isFading: false,
  mixWithTTS: true,
  ttsVolumeReduction: 0.5, // Reduce soundscape by 50% when TTS plays
};

/**
 * SoundscapePlayer - Manages ambient audio playback
 */
export class SoundscapePlayer {
  private audio: HTMLAudioElement | null = null;
  private state: SoundscapeState = { ...DEFAULT_STATE };
  private listeners: Set<(state: SoundscapeState) => void> = new Set();
  private fadeInterval: number | null = null;
  private originalVolume: number = DEFAULT_STATE.volume;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audio = new Audio();
      this.audio.loop = true;
      this.setupAudioEvents();
    }
  }

  /**
   * Setup audio element event listeners
   */
  private setupAudioEvents(): void {
    if (!this.audio) return;

    this.audio.addEventListener('play', () => {
      this.state.isPlaying = true;
      this.notifyListeners();
    });

    this.audio.addEventListener('pause', () => {
      this.state.isPlaying = false;
      this.notifyListeners();
    });

    this.audio.addEventListener('ended', () => {
      // For non-looping sounds
      this.state.isPlaying = false;
      this.notifyListeners();
    });

    this.audio.addEventListener('error', (e) => {
      console.error('Soundscape audio error:', e);
      this.state.isPlaying = false;
      this.notifyListeners();
    });
  }

  /**
   * Get current state
   */
  getState(): SoundscapeState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: SoundscapeState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  /**
   * Play a soundscape
   */
  async play(soundscape: Soundscape, fadeIn: boolean = true): Promise<void> {
    if (!this.audio) return;

    // Stop current if playing
    if (this.state.isPlaying) {
      await this.stop(true);
    }

    this.state.currentSoundscape = soundscape;
    this.audio.src = soundscape.audioUrl;
    this.audio.loop = soundscape.duration === 0;

    if (fadeIn) {
      this.audio.volume = 0;
      await this.audio.play();
      await this.fadeVolume(this.state.volume, 1000);
    } else {
      this.audio.volume = this.state.isMuted ? 0 : this.state.volume;
      await this.audio.play();
    }

    this.notifyListeners();
  }

  /**
   * Stop playback
   */
  async stop(fadeOut: boolean = true): Promise<void> {
    if (!this.audio || !this.state.isPlaying) return;

    if (fadeOut) {
      await this.fadeVolume(0, 500);
    }

    this.audio.pause();
    this.audio.currentTime = 0;
    this.state.currentSoundscape = null;
    this.notifyListeners();
  }

  /**
   * Pause playback
   */
  pause(): void {
    if (!this.audio) return;
    this.audio.pause();
  }

  /**
   * Resume playback
   */
  resume(): void {
    if (!this.audio) return;
    this.audio.play();
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    this.state.volume = Math.max(0, Math.min(1, volume));
    this.originalVolume = this.state.volume;
    if (this.audio && !this.state.isMuted && !this.state.isFading) {
      this.audio.volume = this.state.volume;
    }
    this.notifyListeners();
  }

  /**
   * Toggle mute
   */
  toggleMute(): void {
    this.state.isMuted = !this.state.isMuted;
    if (this.audio) {
      this.audio.volume = this.state.isMuted ? 0 : this.state.volume;
    }
    this.notifyListeners();
  }

  /**
   * Set mute state
   */
  setMuted(muted: boolean): void {
    this.state.isMuted = muted;
    if (this.audio) {
      this.audio.volume = muted ? 0 : this.state.volume;
    }
    this.notifyListeners();
  }

  /**
   * Fade volume over duration
   */
  private fadeVolume(targetVolume: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      if (!this.audio) {
        resolve();
        return;
      }

      // Clear any existing fade
      if (this.fadeInterval) {
        clearInterval(this.fadeInterval);
      }

      this.state.isFading = true;
      const startVolume = this.audio.volume;
      const steps = 20;
      const stepDuration = duration / steps;
      const volumeStep = (targetVolume - startVolume) / steps;
      let currentStep = 0;

      this.fadeInterval = window.setInterval(() => {
        currentStep++;
        if (currentStep >= steps || !this.audio) {
          if (this.audio) {
            this.audio.volume = targetVolume;
          }
          if (this.fadeInterval) {
            clearInterval(this.fadeInterval);
            this.fadeInterval = null;
          }
          this.state.isFading = false;
          this.notifyListeners();
          resolve();
        } else if (this.audio) {
          this.audio.volume = startVolume + (volumeStep * currentStep);
        }
      }, stepDuration);
    });
  }

  /**
   * Duck volume for TTS (reduce when speech plays)
   */
  duckForTTS(): void {
    if (!this.audio || !this.state.mixWithTTS) return;

    const duckedVolume = this.state.volume * (1 - this.state.ttsVolumeReduction);
    this.fadeVolume(duckedVolume, 200);
  }

  /**
   * Restore volume after TTS
   */
  restoreFromTTS(): void {
    if (!this.audio || !this.state.mixWithTTS) return;

    this.fadeVolume(this.originalVolume, 300);
  }

  /**
   * Set TTS mixing options
   */
  setTTSMixing(mix: boolean, reduction?: number): void {
    this.state.mixWithTTS = mix;
    if (reduction !== undefined) {
      this.state.ttsVolumeReduction = Math.max(0, Math.min(1, reduction));
    }
    this.notifyListeners();
  }

  /**
   * Get available soundscapes
   */
  getSoundscapes(isPro: boolean = false): Soundscape[] {
    if (isPro) {
      return SOUNDSCAPES;
    }
    return SOUNDSCAPES.filter(s => !s.isPremium);
  }

  /**
   * Get soundscapes by category
   */
  getSoundscapesByCategory(
    category: SoundscapeCategory,
    isPro: boolean = false
  ): Soundscape[] {
    return this.getSoundscapes(isPro).filter(s => s.category === category);
  }

  /**
   * Get suggested soundscapes for a book type
   */
  getSuggestedSoundscapes(
    bookType: string,
    isPro: boolean = false
  ): Soundscape[] {
    const lowerType = bookType.toLowerCase();
    return this.getSoundscapes(isPro).filter(
      s => s.suggestedFor?.some(t => t.toLowerCase().includes(lowerType))
    );
  }

  /**
   * Get all categories
   */
  getCategories(): SoundscapeCategory[] {
    return ['nature', 'weather', 'urban', 'indoor', 'spiritual', 'fantasy', 'focus'];
  }

  /**
   * Get category display name
   */
  static getCategoryName(category: SoundscapeCategory): string {
    const names: Record<SoundscapeCategory, string> = {
      nature: 'Nature',
      weather: 'Weather',
      urban: 'Urban',
      indoor: 'Indoor',
      spiritual: 'Spiritual',
      fantasy: 'Fantasy',
      focus: 'Focus',
    };
    return names[category];
  }

  /**
   * Dispose player
   */
  dispose(): void {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }
    this.listeners.clear();
  }
}

// Singleton instance
let soundscapePlayer: SoundscapePlayer | null = null;

export function getSoundscapePlayer(): SoundscapePlayer {
  if (!soundscapePlayer) {
    soundscapePlayer = new SoundscapePlayer();
  }
  return soundscapePlayer;
}
