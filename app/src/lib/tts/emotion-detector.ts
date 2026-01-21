/**
 * Emotion Detection for Contextual TTS
 * Uses Transformers.js to analyze text sentiment in the browser
 *
 * Detects emotions to adjust TTS voice selection and pacing
 *
 * Created: browneyes07 session - Jan 2026
 */

// Dynamic import to avoid SSR issues
type TransformersModule = typeof import('@huggingface/transformers');
let transformers: TransformersModule | null = null;
let sentimentPipeline: any = null;

async function loadTransformers(): Promise<TransformersModule> {
  if (transformers) return transformers;
  if (typeof window === 'undefined') {
    throw new Error('Emotion detection can only be used in the browser');
  }
  transformers = await import('@huggingface/transformers');
  return transformers;
}

// Emotion categories with intensity
export type EmotionType =
  | 'joy'
  | 'sadness'
  | 'anger'
  | 'fear'
  | 'surprise'
  | 'love'
  | 'neutral';

export interface EmotionResult {
  emotion: EmotionType;
  confidence: number;
  intensity: 'low' | 'medium' | 'high';
  rawLabel: string;
  rawScore: number;
}

// Map sentiment labels to emotion categories
const LABEL_TO_EMOTION: Record<string, EmotionType> = {
  // Standard sentiment
  'POSITIVE': 'joy',
  'NEGATIVE': 'sadness',
  'NEUTRAL': 'neutral',
  // GoEmotions-style labels
  'joy': 'joy',
  'sadness': 'sadness',
  'anger': 'anger',
  'fear': 'fear',
  'surprise': 'surprise',
  'love': 'love',
  'neutral': 'neutral',
  'happiness': 'joy',
  'excitement': 'joy',
  'gratitude': 'joy',
  'admiration': 'love',
  'optimism': 'joy',
  'disappointment': 'sadness',
  'grief': 'sadness',
  'remorse': 'sadness',
  'annoyance': 'anger',
  'disapproval': 'anger',
  'disgust': 'anger',
  'nervousness': 'fear',
  'embarrassment': 'fear',
  'confusion': 'surprise',
  'curiosity': 'surprise',
  'realization': 'surprise',
  'amusement': 'joy',
  'pride': 'joy',
  'relief': 'joy',
  'caring': 'love',
  'desire': 'love',
};

// TTS parameters based on emotion (for voice/pacing selection)
export interface EmotionTTSParams {
  voiceStyle: 'calm' | 'energetic' | 'somber' | 'intense' | 'warm';
  pauseMultiplier: number; // 0.5 = faster, 1.0 = normal, 1.5 = slower
  suggestedVoiceGender: 'any' | 'male' | 'female';
}

export const EMOTION_TTS_MAPPING: Record<EmotionType, EmotionTTSParams> = {
  joy: {
    voiceStyle: 'energetic',
    pauseMultiplier: 0.9,
    suggestedVoiceGender: 'any',
  },
  sadness: {
    voiceStyle: 'somber',
    pauseMultiplier: 1.3,
    suggestedVoiceGender: 'any',
  },
  anger: {
    voiceStyle: 'intense',
    pauseMultiplier: 0.8,
    suggestedVoiceGender: 'any',
  },
  fear: {
    voiceStyle: 'intense',
    pauseMultiplier: 1.1,
    suggestedVoiceGender: 'any',
  },
  surprise: {
    voiceStyle: 'energetic',
    pauseMultiplier: 1.0,
    suggestedVoiceGender: 'any',
  },
  love: {
    voiceStyle: 'warm',
    pauseMultiplier: 1.1,
    suggestedVoiceGender: 'any',
  },
  neutral: {
    voiceStyle: 'calm',
    pauseMultiplier: 1.0,
    suggestedVoiceGender: 'any',
  },
};

/**
 * EmotionDetector - Analyzes text for emotional content
 */
export class EmotionDetector {
  private isInitialized = false;
  private isLoading = false;

  /**
   * Initialize the emotion detection model
   * Uses a small, quantized model for fast browser inference
   */
  async initialize(): Promise<void> {
    if (this.isInitialized || this.isLoading) return;

    this.isLoading = true;
    try {
      const tf = await loadTransformers();

      // Use a small sentiment model optimized for browser
      // This model works well for basic positive/negative/neutral detection
      sentimentPipeline = await tf.pipeline(
        'sentiment-analysis',
        'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
        {
          // Use quantized model for smaller size
          dtype: 'q8',
        }
      );

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize emotion detector:', error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Check if initialized
   */
  get ready(): boolean {
    return this.isInitialized;
  }

  /**
   * Detect emotion from text
   */
  async detectEmotion(text: string): Promise<EmotionResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!sentimentPipeline) {
      throw new Error('Emotion detector not initialized');
    }

    try {
      // Run sentiment analysis
      const result = await sentimentPipeline(text);
      const prediction = result[0];

      // Map to emotion
      const rawLabel = prediction.label as string;
      const rawScore = prediction.score as number;

      const emotion = LABEL_TO_EMOTION[rawLabel] || 'neutral';

      // Determine intensity based on confidence score
      let intensity: 'low' | 'medium' | 'high';
      if (rawScore > 0.9) {
        intensity = 'high';
      } else if (rawScore > 0.7) {
        intensity = 'medium';
      } else {
        intensity = 'low';
      }

      return {
        emotion,
        confidence: rawScore,
        intensity,
        rawLabel,
        rawScore,
      };
    } catch (error) {
      console.error('Emotion detection failed:', error);
      // Return neutral on error
      return {
        emotion: 'neutral',
        confidence: 0.5,
        intensity: 'low',
        rawLabel: 'error',
        rawScore: 0,
      };
    }
  }

  /**
   * Detect emotions for multiple paragraphs
   * Returns an array of emotion results
   */
  async detectEmotions(paragraphs: string[]): Promise<EmotionResult[]> {
    const results: EmotionResult[] = [];

    for (const paragraph of paragraphs) {
      if (paragraph.trim()) {
        const result = await this.detectEmotion(paragraph);
        results.push(result);
      } else {
        results.push({
          emotion: 'neutral',
          confidence: 1.0,
          intensity: 'low',
          rawLabel: 'empty',
          rawScore: 1.0,
        });
      }
    }

    return results;
  }

  /**
   * Get TTS parameters for an emotion
   */
  getTTSParams(emotion: EmotionType): EmotionTTSParams {
    return EMOTION_TTS_MAPPING[emotion];
  }

  /**
   * Analyze text and get TTS parameters directly
   */
  async analyzeForTTS(text: string): Promise<{
    emotion: EmotionResult;
    ttsParams: EmotionTTSParams;
  }> {
    const emotion = await this.detectEmotion(text);
    const ttsParams = this.getTTSParams(emotion.emotion);

    return { emotion, ttsParams };
  }
}

// Singleton instance
let emotionDetector: EmotionDetector | null = null;

export function getEmotionDetector(): EmotionDetector {
  if (!emotionDetector) {
    emotionDetector = new EmotionDetector();
  }
  return emotionDetector;
}

/**
 * Simple heuristic-based emotion detection (fallback)
 * Uses keyword matching when ML model isn't available
 */
export function detectEmotionHeuristic(text: string): EmotionResult {
  const lowerText = text.toLowerCase();

  // Keyword patterns for emotions
  const patterns: Record<EmotionType, RegExp[]> = {
    joy: [
      /\b(happy|joy|delighted|excited|wonderful|amazing|fantastic|great|love|blessed)\b/,
      /!+/,
      /\b(laugh|smile|celebrate|rejoice)\b/,
    ],
    sadness: [
      /\b(sad|cry|weep|mourn|grief|sorrow|tears|heartbreak|loss|miss)\b/,
      /\b(died|death|funeral|grave)\b/,
    ],
    anger: [
      /\b(angry|furious|rage|hate|mad|annoyed|frustrated|outraged)\b/,
      /\b(damn|hell|curse)\b/,
    ],
    fear: [
      /\b(afraid|scared|fear|terrified|horror|dread|panic|anxious)\b/,
      /\b(danger|threat|enemy|attack)\b/,
    ],
    surprise: [
      /\b(surprised|amazed|astonished|shocked|unexpected|suddenly)\b/,
      /\?!|\b(what|how|wow)\b/,
    ],
    love: [
      /\b(love|beloved|dear|cherish|adore|devotion|affection)\b/,
      /\b(heart|soul|forever|together)\b/,
    ],
    neutral: [],
  };

  // Check each emotion
  let maxScore = 0;
  let detectedEmotion: EmotionType = 'neutral';

  for (const [emotion, regexList] of Object.entries(patterns)) {
    let score = 0;
    for (const regex of regexList) {
      const matches = lowerText.match(regex);
      if (matches) {
        score += matches.length;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      detectedEmotion = emotion as EmotionType;
    }
  }

  // Determine intensity based on matches
  let intensity: 'low' | 'medium' | 'high';
  if (maxScore >= 3) {
    intensity = 'high';
  } else if (maxScore >= 2) {
    intensity = 'medium';
  } else {
    intensity = 'low';
  }

  const confidence = Math.min(0.5 + maxScore * 0.1, 0.9);

  return {
    emotion: detectedEmotion,
    confidence,
    intensity,
    rawLabel: detectedEmotion,
    rawScore: confidence,
  };
}
