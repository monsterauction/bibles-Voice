/**
 * AI Context Scanner
 * Detects characters, dialogue, and narration in text
 *
 * Created: browneyes09 session - Jan 2026
 */

// Speech attribution patterns
const SPEECH_VERBS = [
  'said', 'says', 'asked', 'replied', 'answered', 'shouted', 'whispered',
  'exclaimed', 'muttered', 'cried', 'called', 'yelled', 'screamed',
  'murmured', 'groaned', 'sighed', 'laughed', 'giggled', 'chuckled',
  'snapped', 'growled', 'hissed', 'roared', 'bellowed', 'declared',
  'announced', 'stated', 'remarked', 'observed', 'noted', 'added',
  'continued', 'began', 'interrupted', 'interjected', 'demanded',
  'pleaded', 'begged', 'insisted', 'suggested', 'wondered', 'mused',
  'thought', 'pondered', 'questioned', 'inquired', 'queried',
  'responded', 'retorted', 'countered', 'objected', 'protested',
  'agreed', 'acknowledged', 'admitted', 'confessed', 'denied',
  'explained', 'elaborated', 'clarified', 'warned', 'cautioned',
  'promised', 'vowed', 'swore', 'threatened', 'taunted', 'teased',
  'joked', 'quipped', 'drawled', 'stammered', 'stuttered', 'blurted',
];

// Common titles for character detection
const TITLES = [
  'Mr', 'Mrs', 'Ms', 'Miss', 'Dr', 'Prof', 'Professor', 'Sir', 'Lord',
  'Lady', 'King', 'Queen', 'Prince', 'Princess', 'Duke', 'Duchess',
  'Count', 'Countess', 'Baron', 'Captain', 'General', 'Colonel',
  'Major', 'Sergeant', 'Officer', 'Detective', 'Inspector', 'Agent',
  'Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Grandpa',
  'Grandma', 'Grandfather', 'Grandmother', 'Pastor', 'Reverend', 'Rabbi',
];

// Gender indicator words
const MALE_INDICATORS = [
  'he', 'him', 'his', 'himself', 'man', 'boy', 'gentleman', 'father',
  'brother', 'son', 'uncle', 'grandfather', 'husband', 'king', 'prince',
  'duke', 'lord', 'sir', 'mr', 'master',
];

const FEMALE_INDICATORS = [
  'she', 'her', 'hers', 'herself', 'woman', 'girl', 'lady', 'mother',
  'sister', 'daughter', 'aunt', 'grandmother', 'wife', 'queen', 'princess',
  'duchess', 'mrs', 'ms', 'miss', 'madam', 'ma\'am',
];

// Segment types
export type SegmentType = 'dialogue' | 'narration' | 'thought' | 'action';

// Character info
export interface CharacterInfo {
  name: string;
  aliases: string[];
  gender: 'male' | 'female' | 'unknown';
  ageCategory: 'child' | 'young' | 'adult' | 'elderly' | 'unknown';
  speakingCount: number;
  traits: string[];
}

// Text segment
export interface TextSegment {
  type: SegmentType;
  text: string;
  speaker: string | null;
  speakerGender: 'male' | 'female' | 'unknown';
  startIndex: number;
  endIndex: number;
  emotion?: string;
}

// Scanner result
export interface ScanResult {
  segments: TextSegment[];
  characters: Map<string, CharacterInfo>;
  hasDialogue: boolean;
  dialogueCount: number;
  narrationCount: number;
  dominantSpeaker: string | null;
}

/**
 * ContextScanner - Analyzes text for characters, dialogue, and narration
 */
export class ContextScanner {
  private speechVerbPattern: RegExp;
  private titlePattern: RegExp;
  private dialoguePattern: RegExp;
  private characterCache: Map<string, CharacterInfo> = new Map();

  constructor() {
    // Build regex patterns
    this.speechVerbPattern = new RegExp(
      `\\b(${SPEECH_VERBS.join('|')})\\b`,
      'gi'
    );
    this.titlePattern = new RegExp(
      `\\b(${TITLES.join('|')})\\.?\\s+([A-Z][a-z]+)`,
      'g'
    );
    // Match dialogue in quotes with attribution
    this.dialoguePattern = /[""]([^""]+)[""]\s*,?\s*([^.!?]*(?:[.!?]|$))|([^.!?]*(?:[.!?]|$))\s*[""]([^""]+)[""]/g;
  }

  /**
   * Scan text and extract segments with speaker attribution
   */
  scan(text: string): ScanResult {
    const segments: TextSegment[] = [];
    const characters = new Map<string, CharacterInfo>();
    let lastSpeaker: string | null = null;

    // Split into paragraphs for processing
    const paragraphs = text.split(/\n\n+/);
    let currentIndex = 0;

    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) {
        currentIndex += paragraph.length + 2;
        continue;
      }

      // Process the paragraph
      const paragraphSegments = this.processParagraph(
        paragraph,
        currentIndex,
        lastSpeaker
      );

      for (const segment of paragraphSegments) {
        segments.push(segment);

        // Track characters
        if (segment.speaker) {
          lastSpeaker = segment.speaker;
          this.trackCharacter(characters, segment.speaker, segment);
        }
      }

      currentIndex += paragraph.length + 2;
    }

    // Calculate stats
    const dialogueSegments = segments.filter(s => s.type === 'dialogue');
    const narrationSegments = segments.filter(s => s.type === 'narration');

    // Find dominant speaker
    let dominantSpeaker: string | null = null;
    let maxCount = 0;
    for (const [name, info] of characters) {
      if (info.speakingCount > maxCount) {
        maxCount = info.speakingCount;
        dominantSpeaker = name;
      }
    }

    return {
      segments,
      characters,
      hasDialogue: dialogueSegments.length > 0,
      dialogueCount: dialogueSegments.length,
      narrationCount: narrationSegments.length,
      dominantSpeaker,
    };
  }

  /**
   * Process a single paragraph
   */
  private processParagraph(
    paragraph: string,
    startIndex: number,
    lastSpeaker: string | null
  ): TextSegment[] {
    const segments: TextSegment[] = [];

    // Check if paragraph contains dialogue
    const hasQuotes = /[""]/.test(paragraph);

    if (!hasQuotes) {
      // Pure narration
      segments.push({
        type: 'narration',
        text: paragraph.trim(),
        speaker: null,
        speakerGender: 'unknown',
        startIndex,
        endIndex: startIndex + paragraph.length,
      });
      return segments;
    }

    // Parse dialogue and narration mixed
    let currentPos = 0;
    const quotePattern = /[""]([^""]+)[""]/g;
    let match;

    while ((match = quotePattern.exec(paragraph)) !== null) {
      // Add narration before quote
      if (match.index > currentPos) {
        const narrationText = paragraph.slice(currentPos, match.index).trim();
        if (narrationText) {
          segments.push({
            type: 'narration',
            text: narrationText,
            speaker: null,
            speakerGender: 'unknown',
            startIndex: startIndex + currentPos,
            endIndex: startIndex + match.index,
          });
        }
      }

      // Extract dialogue
      const dialogueText = match[1];
      const { speaker, gender } = this.extractSpeaker(
        paragraph,
        match.index,
        lastSpeaker
      );

      segments.push({
        type: 'dialogue',
        text: dialogueText,
        speaker,
        speakerGender: gender,
        startIndex: startIndex + match.index,
        endIndex: startIndex + match.index + match[0].length,
      });

      if (speaker) {
        lastSpeaker = speaker;
      }

      currentPos = match.index + match[0].length;
    }

    // Add remaining narration
    if (currentPos < paragraph.length) {
      const narrationText = paragraph.slice(currentPos).trim();
      if (narrationText) {
        segments.push({
          type: 'narration',
          text: narrationText,
          speaker: null,
          speakerGender: 'unknown',
          startIndex: startIndex + currentPos,
          endIndex: startIndex + paragraph.length,
        });
      }
    }

    return segments;
  }

  /**
   * Extract speaker from context around dialogue
   */
  private extractSpeaker(
    paragraph: string,
    quoteIndex: number,
    lastSpeaker: string | null
  ): { speaker: string | null; gender: 'male' | 'female' | 'unknown' } {
    // Look for attribution pattern around the quote
    const contextStart = Math.max(0, quoteIndex - 100);
    const contextEnd = Math.min(paragraph.length, quoteIndex + 200);
    const context = paragraph.slice(contextStart, contextEnd);

    // Pattern: "dialogue," Name said / Name said, "dialogue"
    const attributionPatterns = [
      // After quote: , Name said
      /[""]\s*,?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:said|asked|replied|whispered|shouted|exclaimed|muttered|cried|called|yelled)/i,
      // Before quote: Name said,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:said|asked|replied|whispered|shouted|exclaimed|muttered|cried|called|yelled)[,:]?\s*[""]/i,
      // With title: Mr. Smith said
      /(?:Mr|Mrs|Ms|Miss|Dr|Prof)\.?\s+([A-Z][a-z]+)\s+(?:said|asked|replied)/i,
    ];

    for (const pattern of attributionPatterns) {
      const match = context.match(pattern);
      if (match && match[1]) {
        const speaker = match[1].trim();
        const gender = this.detectGender(context, speaker);
        return { speaker, gender };
      }
    }

    // Look for pronouns if no name found
    const pronounMatch = context.match(/\b(he|she)\s+(?:said|asked|replied|whispered)/i);
    if (pronounMatch) {
      const pronoun = pronounMatch[1].toLowerCase();
      const gender = pronoun === 'he' ? 'male' : 'female';

      // Try to use last known speaker of same gender
      if (lastSpeaker) {
        return { speaker: lastSpeaker, gender };
      }

      return { speaker: pronoun === 'he' ? 'He' : 'She', gender };
    }

    // Default to last speaker for continuation
    return {
      speaker: lastSpeaker,
      gender: lastSpeaker ? this.getCharacterGender(lastSpeaker) : 'unknown',
    };
  }

  /**
   * Detect gender from context
   */
  private detectGender(
    context: string,
    name: string
  ): 'male' | 'female' | 'unknown' {
    const lowerContext = context.toLowerCase();

    // Check cached character
    const cached = this.characterCache.get(name.toLowerCase());
    if (cached && cached.gender !== 'unknown') {
      return cached.gender;
    }

    // Check for male indicators near name
    for (const indicator of MALE_INDICATORS) {
      const pattern = new RegExp(`\\b${indicator}\\b.*?\\b${name}\\b|\\b${name}\\b.*?\\b${indicator}\\b`, 'i');
      if (pattern.test(context)) {
        return 'male';
      }
    }

    // Check for female indicators near name
    for (const indicator of FEMALE_INDICATORS) {
      const pattern = new RegExp(`\\b${indicator}\\b.*?\\b${name}\\b|\\b${name}\\b.*?\\b${indicator}\\b`, 'i');
      if (pattern.test(context)) {
        return 'female';
      }
    }

    // Check common name endings
    const nameLower = name.toLowerCase();
    if (nameLower.endsWith('a') || nameLower.endsWith('ie') || nameLower.endsWith('y')) {
      // Many female names end in these
      return 'female';
    }

    return 'unknown';
  }

  /**
   * Get cached character gender
   */
  private getCharacterGender(name: string): 'male' | 'female' | 'unknown' {
    const cached = this.characterCache.get(name.toLowerCase());
    return cached?.gender || 'unknown';
  }

  /**
   * Track character info
   */
  private trackCharacter(
    characters: Map<string, CharacterInfo>,
    name: string,
    segment: TextSegment
  ): void {
    const normalizedName = name.toLowerCase();

    if (!characters.has(normalizedName)) {
      characters.set(normalizedName, {
        name,
        aliases: [name],
        gender: segment.speakerGender,
        ageCategory: 'unknown',
        speakingCount: 0,
        traits: [],
      });

      // Also cache
      this.characterCache.set(normalizedName, characters.get(normalizedName)!);
    }

    const info = characters.get(normalizedName)!;
    info.speakingCount++;

    // Update gender if we now know it
    if (info.gender === 'unknown' && segment.speakerGender !== 'unknown') {
      info.gender = segment.speakerGender;
    }
  }

  /**
   * Extract all character names from text
   */
  extractCharacterNames(text: string): string[] {
    const names = new Set<string>();

    // Find titled names
    let match;
    while ((match = this.titlePattern.exec(text)) !== null) {
      if (match[2]) {
        names.add(match[2]);
      }
    }

    // Find names near speech verbs
    const speechContext = /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:said|asked|replied|shouted|whispered|exclaimed)/g;
    while ((match = speechContext.exec(text)) !== null) {
      if (match[1] && !this.isCommonWord(match[1])) {
        names.add(match[1]);
      }
    }

    return Array.from(names);
  }

  /**
   * Check if word is a common non-name word
   */
  private isCommonWord(word: string): boolean {
    const commonWords = [
      'The', 'Then', 'There', 'They', 'This', 'That', 'What', 'When',
      'Where', 'Why', 'How', 'But', 'And', 'Just', 'Still', 'Also',
      'Even', 'Only', 'Again', 'Finally', 'Suddenly', 'Quickly',
    ];
    return commonWords.includes(word);
  }

  /**
   * Detect if text is Bible/Scripture format
   */
  isBibleFormat(text: string): boolean {
    // Bible format typically has verse numbers
    const versePattern = /\d+:\d+/;
    const chapterPattern = /Chapter\s+\d+|Psalm\s+\d+/i;

    return versePattern.test(text) || chapterPattern.test(text);
  }

  /**
   * Scan Bible text with special handling
   */
  scanBible(text: string): ScanResult {
    const segments: TextSegment[] = [];
    const characters = new Map<string, CharacterInfo>();

    // Split by verses (numbered sections)
    const versePattern = /(\d+)\s+([^0-9]+)/g;
    let match;
    let currentIndex = 0;

    while ((match = versePattern.exec(text)) !== null) {
      const verseNum = match[1];
      const verseText = match[2].trim();

      // Check for dialogue patterns in Bible text
      // "And Jesus said..." or "Then Peter answered..."
      const bibleSpeakerMatch = verseText.match(
        /(?:And\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:said|answered|replied|asked|spoke)/i
      );

      if (bibleSpeakerMatch) {
        const speaker = bibleSpeakerMatch[1];
        const gender = this.detectBibleCharacterGender(speaker);

        segments.push({
          type: 'dialogue',
          text: verseText,
          speaker,
          speakerGender: gender,
          startIndex: match.index,
          endIndex: match.index + match[0].length,
        });

        this.trackCharacter(characters, speaker, segments[segments.length - 1]);
      } else {
        segments.push({
          type: 'narration',
          text: verseText,
          speaker: null,
          speakerGender: 'unknown',
          startIndex: match.index,
          endIndex: match.index + match[0].length,
        });
      }

      currentIndex = match.index + match[0].length;
    }

    // Handle remaining text
    if (currentIndex < text.length) {
      const remaining = text.slice(currentIndex).trim();
      if (remaining) {
        segments.push({
          type: 'narration',
          text: remaining,
          speaker: null,
          speakerGender: 'unknown',
          startIndex: currentIndex,
          endIndex: text.length,
        });
      }
    }

    return {
      segments,
      characters,
      hasDialogue: segments.some(s => s.type === 'dialogue'),
      dialogueCount: segments.filter(s => s.type === 'dialogue').length,
      narrationCount: segments.filter(s => s.type === 'narration').length,
      dominantSpeaker: this.findDominantSpeaker(characters),
    };
  }

  /**
   * Detect gender for Bible characters
   */
  private detectBibleCharacterGender(name: string): 'male' | 'female' | 'unknown' {
    const maleNames = [
      'Jesus', 'Peter', 'Paul', 'John', 'James', 'Andrew', 'Philip',
      'Thomas', 'Matthew', 'Moses', 'David', 'Solomon', 'Abraham',
      'Isaac', 'Jacob', 'Joseph', 'Noah', 'Adam', 'Samuel', 'Daniel',
      'Elijah', 'Isaiah', 'Jeremiah', 'Ezekiel', 'Pilate', 'Herod',
      'Judas', 'Barnabas', 'Timothy', 'Titus', 'Luke', 'Mark',
    ];

    const femaleNames = [
      'Mary', 'Martha', 'Ruth', 'Esther', 'Sarah', 'Rebecca', 'Rachel',
      'Leah', 'Deborah', 'Hannah', 'Elizabeth', 'Eve', 'Naomi',
      'Delilah', 'Jezebel', 'Bathsheba', 'Miriam', 'Magdalene',
    ];

    if (maleNames.some(n => name.toLowerCase().includes(n.toLowerCase()))) {
      return 'male';
    }
    if (femaleNames.some(n => name.toLowerCase().includes(n.toLowerCase()))) {
      return 'female';
    }

    return 'unknown';
  }

  /**
   * Find dominant speaker from character map
   */
  private findDominantSpeaker(characters: Map<string, CharacterInfo>): string | null {
    let dominant: string | null = null;
    let maxCount = 0;

    for (const [, info] of characters) {
      if (info.speakingCount > maxCount) {
        maxCount = info.speakingCount;
        dominant = info.name;
      }
    }

    return dominant;
  }

  /**
   * Clear character cache
   */
  clearCache(): void {
    this.characterCache.clear();
  }
}

// Singleton instance
let contextScanner: ContextScanner | null = null;

export function getContextScanner(): ContextScanner {
  if (!contextScanner) {
    contextScanner = new ContextScanner();
  }
  return contextScanner;
}
