/**
 * Karaoke Highlighting
 * Word-by-word text highlighting synced with audio playback
 *
 * Created: browneyes09 session - Jan 2026
 */

// Word timing information
export interface WordTiming {
  word: string;
  startTime: number; // ms from start
  endTime: number;   // ms from start
  index: number;     // word index in text
  sentenceIndex: number;
  paragraphIndex: number;
}

// Highlight state
export interface HighlightState {
  isActive: boolean;
  currentWordIndex: number;
  currentSentenceIndex: number;
  currentParagraphIndex: number;
  highlightedWords: number[]; // Indices of highlighted words
  progress: number; // 0-1 overall progress
}

// Karaoke configuration
export interface KaraokeConfig {
  highlightMode: 'word' | 'sentence' | 'paragraph';
  highlightColor: string;
  highlightBackground: string;
  scrollBehavior: 'smooth' | 'auto' | 'none';
  scrollOffset: number; // pixels from top when scrolling
  preHighlightWords: number; // How many words ahead to slightly highlight
  averageWPM: number; // Words per minute for timing estimation
}

const DEFAULT_CONFIG: KaraokeConfig = {
  highlightMode: 'word',
  highlightColor: '#1a1a1a',
  highlightBackground: '#fef08a', // Yellow highlight
  scrollBehavior: 'smooth',
  scrollOffset: 100,
  preHighlightWords: 2,
  averageWPM: 150, // Average reading speed
};

// Callbacks
export interface KaraokeCallbacks {
  onWordChange?: (word: WordTiming, index: number) => void;
  onSentenceChange?: (sentenceIndex: number) => void;
  onParagraphChange?: (paragraphIndex: number) => void;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
}

/**
 * KaraokeHighlighter - Manages text highlighting synchronized with audio
 */
export class KaraokeHighlighter {
  private config: KaraokeConfig;
  private wordTimings: WordTiming[] = [];
  private state: HighlightState = {
    isActive: false,
    currentWordIndex: -1,
    currentSentenceIndex: -1,
    currentParagraphIndex: -1,
    highlightedWords: [],
    progress: 0,
  };
  private callbacks: KaraokeCallbacks = {};
  private animationFrame: number | null = null;
  private startTime: number = 0;
  private pausedAt: number = 0;
  private totalDuration: number = 0;
  private listeners: Set<(state: HighlightState) => void> = new Set();

  constructor(config: Partial<KaraokeConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<KaraokeConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Set callbacks
   */
  setCallbacks(callbacks: KaraokeCallbacks): void {
    this.callbacks = callbacks;
  }

  /**
   * Get current state
   */
  getState(): HighlightState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: HighlightState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  /**
   * Parse text and generate word timings
   * If actual audio timings aren't available, estimates based on WPM
   */
  parseText(
    text: string,
    audioDuration?: number,
    actualTimings?: WordTiming[]
  ): WordTiming[] {
    // If actual timings provided, use those
    if (actualTimings && actualTimings.length > 0) {
      this.wordTimings = actualTimings;
      this.totalDuration = actualTimings[actualTimings.length - 1].endTime;
      return this.wordTimings;
    }

    // Parse text into words with paragraph/sentence tracking
    const paragraphs = text.split(/\n\n+/);
    const timings: WordTiming[] = [];
    let wordIndex = 0;
    let currentTime = 0;

    // Calculate time per word based on duration or WPM
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const totalWords = words.length;
    const timePerWord = audioDuration
      ? audioDuration / totalWords
      : (60 * 1000) / this.config.averageWPM; // ms per word

    for (let pIndex = 0; pIndex < paragraphs.length; pIndex++) {
      const paragraph = paragraphs[pIndex];
      const sentences = paragraph.split(/(?<=[.!?])\s+/);

      for (let sIndex = 0; sIndex < sentences.length; sIndex++) {
        const sentence = sentences[sIndex];
        const sentenceWords = sentence.split(/\s+/).filter(w => w.length > 0);

        for (const word of sentenceWords) {
          const wordDuration = this.estimateWordDuration(word, timePerWord);

          timings.push({
            word,
            startTime: currentTime,
            endTime: currentTime + wordDuration,
            index: wordIndex,
            sentenceIndex: sIndex,
            paragraphIndex: pIndex,
          });

          currentTime += wordDuration;
          wordIndex++;
        }
      }
    }

    this.wordTimings = timings;
    this.totalDuration = currentTime;
    return timings;
  }

  /**
   * Estimate word duration based on complexity
   */
  private estimateWordDuration(word: string, baseTime: number): number {
    // Adjust timing based on word characteristics
    let multiplier = 1;

    // Longer words take slightly longer
    if (word.length > 8) {
      multiplier += 0.2;
    } else if (word.length > 5) {
      multiplier += 0.1;
    }

    // Words with punctuation (end of sentence) get a pause
    if (/[.!?]$/.test(word)) {
      multiplier += 0.5;
    } else if (/[,;:]$/.test(word)) {
      multiplier += 0.2;
    }

    return baseTime * multiplier;
  }

  /**
   * Start highlighting with audio sync
   */
  start(audioCurrentTime: number = 0): void {
    if (this.wordTimings.length === 0) {
      console.warn('No word timings available. Call parseText first.');
      return;
    }

    this.state.isActive = true;
    this.startTime = performance.now() - audioCurrentTime;
    this.pausedAt = 0;

    this.animate();
    this.notifyListeners();
  }

  /**
   * Pause highlighting
   */
  pause(): void {
    this.state.isActive = false;
    this.pausedAt = performance.now() - this.startTime;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    this.notifyListeners();
  }

  /**
   * Resume highlighting
   */
  resume(): void {
    if (this.pausedAt > 0) {
      this.startTime = performance.now() - this.pausedAt;
      this.state.isActive = true;
      this.animate();
      this.notifyListeners();
    }
  }

  /**
   * Stop highlighting
   */
  stop(): void {
    this.state.isActive = false;
    this.state.currentWordIndex = -1;
    this.state.currentSentenceIndex = -1;
    this.state.currentParagraphIndex = -1;
    this.state.highlightedWords = [];
    this.state.progress = 0;
    this.pausedAt = 0;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    this.notifyListeners();
  }

  /**
   * Seek to specific time
   */
  seek(timeMs: number): void {
    this.startTime = performance.now() - timeMs;
    this.pausedAt = 0;

    // Update state immediately
    this.updateHighlight(timeMs);
  }

  /**
   * Sync with external audio time
   */
  syncWithAudio(audioCurrentTimeMs: number): void {
    this.updateHighlight(audioCurrentTimeMs);
  }

  /**
   * Animation loop
   */
  private animate(): void {
    if (!this.state.isActive) return;

    const currentTime = performance.now() - this.startTime;
    this.updateHighlight(currentTime);

    if (currentTime < this.totalDuration) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    } else {
      this.state.isActive = false;
      this.callbacks.onComplete?.();
      this.notifyListeners();
    }
  }

  /**
   * Update highlight based on current time
   */
  private updateHighlight(currentTime: number): void {
    // Find current word
    let currentWordIndex = -1;
    for (let i = 0; i < this.wordTimings.length; i++) {
      const timing = this.wordTimings[i];
      if (currentTime >= timing.startTime && currentTime < timing.endTime) {
        currentWordIndex = i;
        break;
      }
    }

    // If between words, find the next one
    if (currentWordIndex === -1) {
      for (let i = 0; i < this.wordTimings.length; i++) {
        if (this.wordTimings[i].startTime > currentTime) {
          currentWordIndex = Math.max(0, i - 1);
          break;
        }
      }
      // If past all words, use last
      if (currentWordIndex === -1 && this.wordTimings.length > 0) {
        currentWordIndex = this.wordTimings.length - 1;
      }
    }

    // Check if word changed
    if (currentWordIndex !== this.state.currentWordIndex && currentWordIndex >= 0) {
      const wordTiming = this.wordTimings[currentWordIndex];

      // Update state
      this.state.currentWordIndex = currentWordIndex;

      // Check sentence change
      if (wordTiming.sentenceIndex !== this.state.currentSentenceIndex) {
        this.state.currentSentenceIndex = wordTiming.sentenceIndex;
        this.callbacks.onSentenceChange?.(wordTiming.sentenceIndex);
      }

      // Check paragraph change
      if (wordTiming.paragraphIndex !== this.state.currentParagraphIndex) {
        this.state.currentParagraphIndex = wordTiming.paragraphIndex;
        this.callbacks.onParagraphChange?.(wordTiming.paragraphIndex);
      }

      // Build highlighted words list based on mode
      this.state.highlightedWords = this.getHighlightedIndices(currentWordIndex);

      // Callbacks
      this.callbacks.onWordChange?.(wordTiming, currentWordIndex);
    }

    // Update progress
    this.state.progress = Math.min(1, currentTime / this.totalDuration);
    this.callbacks.onProgress?.(this.state.progress);

    this.notifyListeners();
  }

  /**
   * Get indices of words to highlight based on mode
   */
  private getHighlightedIndices(currentIndex: number): number[] {
    const indices: number[] = [];
    const currentTiming = this.wordTimings[currentIndex];

    switch (this.config.highlightMode) {
      case 'word':
        // Just the current word plus pre-highlight
        indices.push(currentIndex);
        for (let i = 1; i <= this.config.preHighlightWords; i++) {
          if (currentIndex + i < this.wordTimings.length) {
            indices.push(currentIndex + i);
          }
        }
        break;

      case 'sentence':
        // All words in current sentence
        for (let i = 0; i < this.wordTimings.length; i++) {
          if (
            this.wordTimings[i].paragraphIndex === currentTiming.paragraphIndex &&
            this.wordTimings[i].sentenceIndex === currentTiming.sentenceIndex
          ) {
            indices.push(i);
          }
        }
        break;

      case 'paragraph':
        // All words in current paragraph
        for (let i = 0; i < this.wordTimings.length; i++) {
          if (this.wordTimings[i].paragraphIndex === currentTiming.paragraphIndex) {
            indices.push(i);
          }
        }
        break;
    }

    return indices;
  }

  /**
   * Get word timings
   */
  getWordTimings(): WordTiming[] {
    return [...this.wordTimings];
  }

  /**
   * Get total duration
   */
  getDuration(): number {
    return this.totalDuration;
  }

  /**
   * Get highlight CSS for a word
   */
  getWordStyle(wordIndex: number): React.CSSProperties {
    const isCurrentWord = wordIndex === this.state.currentWordIndex;
    const isHighlighted = this.state.highlightedWords.includes(wordIndex);
    const isPreHighlight =
      isHighlighted &&
      !isCurrentWord &&
      this.config.highlightMode === 'word';

    if (isCurrentWord) {
      return {
        color: this.config.highlightColor,
        backgroundColor: this.config.highlightBackground,
        transition: 'background-color 0.1s ease',
      };
    }

    if (isPreHighlight) {
      return {
        backgroundColor: `${this.config.highlightBackground}40`, // 25% opacity
        transition: 'background-color 0.1s ease',
      };
    }

    if (isHighlighted && this.config.highlightMode !== 'word') {
      return {
        backgroundColor: `${this.config.highlightBackground}60`, // 37% opacity
        transition: 'background-color 0.1s ease',
      };
    }

    return {};
  }

  /**
   * Check if word should be highlighted
   */
  isWordHighlighted(wordIndex: number): boolean {
    return this.state.highlightedWords.includes(wordIndex);
  }

  /**
   * Check if word is the current word
   */
  isCurrentWord(wordIndex: number): boolean {
    return wordIndex === this.state.currentWordIndex;
  }

  /**
   * Dispose highlighter
   */
  dispose(): void {
    this.stop();
    this.wordTimings = [];
    this.listeners.clear();
  }
}

// Singleton instance
let karaokeHighlighter: KaraokeHighlighter | null = null;

export function getKaraokeHighlighter(config?: Partial<KaraokeConfig>): KaraokeHighlighter {
  if (!karaokeHighlighter) {
    karaokeHighlighter = new KaraokeHighlighter(config);
  } else if (config) {
    karaokeHighlighter.updateConfig(config);
  }
  return karaokeHighlighter;
}
