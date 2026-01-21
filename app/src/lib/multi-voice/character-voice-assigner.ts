/**
 * Character Voice Assigner
 * Automatically assigns voices to characters based on attributes
 *
 * Created: browneyes09 session - Jan 2026
 */

import type { CharacterInfo, TextSegment } from './context-scanner';
import { FREE_VOICES, PRO_VOICES, type VoiceInfo, getVoiceInfo } from '../tts/piper';

// Voice categories for assignment
export interface VoiceCategory {
  voiceId: string;
  gender: 'male' | 'female';
  ageRange: 'young' | 'adult' | 'mature';
  style: 'neutral' | 'warm' | 'authoritative' | 'gentle' | 'energetic';
  quality: 'low' | 'medium' | 'high';
}

// Pre-categorized voices for smart assignment
const VOICE_CATEGORIES: VoiceCategory[] = [
  // Male voices
  { voiceId: 'en_US-lessac-medium', gender: 'male', ageRange: 'adult', style: 'neutral', quality: 'medium' },
  { voiceId: 'en_US-lessac-low', gender: 'male', ageRange: 'mature', style: 'warm', quality: 'low' },
  { voiceId: 'en_US-lessac-high', gender: 'male', ageRange: 'young', style: 'energetic', quality: 'high' },
  { voiceId: 'en_US-ryan-medium', gender: 'male', ageRange: 'adult', style: 'neutral', quality: 'medium' },
  { voiceId: 'en_US-ryan-high', gender: 'male', ageRange: 'young', style: 'energetic', quality: 'high' },
  { voiceId: 'en_US-joe-medium', gender: 'male', ageRange: 'adult', style: 'warm', quality: 'medium' },
  { voiceId: 'en_GB-alan-medium', gender: 'male', ageRange: 'mature', style: 'authoritative', quality: 'medium' },
  { voiceId: 'en_GB-northern_english_male-medium', gender: 'male', ageRange: 'adult', style: 'warm', quality: 'medium' },
  { voiceId: 'en_US-hfc_male-medium', gender: 'male', ageRange: 'adult', style: 'neutral', quality: 'medium' },
  { voiceId: 'en_GB-aru-medium', gender: 'male', ageRange: 'young', style: 'gentle', quality: 'medium' },

  // Female voices
  { voiceId: 'en_US-amy-medium', gender: 'female', ageRange: 'adult', style: 'warm', quality: 'medium' },
  { voiceId: 'en_US-amy-low', gender: 'female', ageRange: 'mature', style: 'gentle', quality: 'low' },
  { voiceId: 'en_US-hfc_female-medium', gender: 'female', ageRange: 'adult', style: 'neutral', quality: 'medium' },
  { voiceId: 'en_GB-alba-medium', gender: 'female', ageRange: 'young', style: 'warm', quality: 'medium' },
  { voiceId: 'en_GB-jenny_dioco-medium', gender: 'female', ageRange: 'young', style: 'energetic', quality: 'medium' },
  { voiceId: 'en_GB-cori-medium', gender: 'female', ageRange: 'adult', style: 'warm', quality: 'medium' },
  { voiceId: 'en_GB-southern_english_female-low', gender: 'female', ageRange: 'mature', style: 'gentle', quality: 'low' },
  { voiceId: 'en_US-libritts-high', gender: 'female', ageRange: 'adult', style: 'neutral', quality: 'high' },
];

// Voice assignment
export interface VoiceAssignment {
  characterName: string;
  voiceId: string;
  isNarrator: boolean;
  isManualOverride: boolean;
}

// Assignment config
export interface AssignmentConfig {
  narratorVoice: string;
  narratorGender: 'male' | 'female';
  preferVariety: boolean; // Try to assign different voices to different characters
  isPro: boolean;
  manualOverrides: Map<string, string>; // character name -> voice ID
}

const DEFAULT_CONFIG: AssignmentConfig = {
  narratorVoice: 'en_US-lessac-medium',
  narratorGender: 'male',
  preferVariety: true,
  isPro: false,
  manualOverrides: new Map(),
};

/**
 * CharacterVoiceAssigner - Maps characters to appropriate voices
 */
export class CharacterVoiceAssigner {
  private config: AssignmentConfig;
  private assignments: Map<string, VoiceAssignment> = new Map();
  private usedVoices: Set<string> = new Set();

  constructor(config: Partial<AssignmentConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.usedVoices.add(this.config.narratorVoice); // Reserve narrator voice
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<AssignmentConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get available voices based on license tier
   */
  private getAvailableVoices(): string[] {
    return this.config.isPro ? [...PRO_VOICES] : [...FREE_VOICES];
  }

  /**
   * Get available voice categories
   */
  private getAvailableCategories(): VoiceCategory[] {
    const available = this.getAvailableVoices();
    return VOICE_CATEGORIES.filter(cat => available.includes(cat.voiceId));
  }

  /**
   * Assign voices to all characters
   */
  assignVoices(characters: Map<string, CharacterInfo>): Map<string, VoiceAssignment> {
    this.assignments.clear();
    this.usedVoices.clear();
    this.usedVoices.add(this.config.narratorVoice);

    // Add narrator assignment
    this.assignments.set('narrator', {
      characterName: 'Narrator',
      voiceId: this.config.narratorVoice,
      isNarrator: true,
      isManualOverride: false,
    });

    // Sort characters by speaking count (more frequent speakers get priority)
    const sortedCharacters = Array.from(characters.entries())
      .sort((a, b) => b[1].speakingCount - a[1].speakingCount);

    for (const [normalizedName, info] of sortedCharacters) {
      // Check for manual override
      const override = this.config.manualOverrides.get(normalizedName) ||
        this.config.manualOverrides.get(info.name);

      if (override) {
        this.assignments.set(normalizedName, {
          characterName: info.name,
          voiceId: override,
          isNarrator: false,
          isManualOverride: true,
        });
        this.usedVoices.add(override);
        continue;
      }

      // Auto-assign based on character attributes
      const voiceId = this.selectVoiceForCharacter(info);
      this.assignments.set(normalizedName, {
        characterName: info.name,
        voiceId,
        isNarrator: false,
        isManualOverride: false,
      });
      this.usedVoices.add(voiceId);
    }

    return this.assignments;
  }

  /**
   * Select the best voice for a character
   */
  private selectVoiceForCharacter(character: CharacterInfo): string {
    const categories = this.getAvailableCategories();

    // Filter by gender if known
    let candidates = categories;
    if (character.gender !== 'unknown') {
      const genderCandidates = categories.filter(c => c.gender === character.gender);
      if (genderCandidates.length > 0) {
        candidates = genderCandidates;
      }
    }

    // Filter by age if known
    if (character.ageCategory !== 'unknown') {
      const ageMapping: Record<string, string[]> = {
        child: ['young'],
        young: ['young', 'adult'],
        adult: ['adult', 'mature'],
        elderly: ['mature'],
      };
      const ageRanges = ageMapping[character.ageCategory] || ['adult'];
      const ageCandidates = candidates.filter(c => ageRanges.includes(c.ageRange));
      if (ageCandidates.length > 0) {
        candidates = ageCandidates;
      }
    }

    // If preferring variety, try to pick unused voice
    if (this.config.preferVariety) {
      const unusedCandidates = candidates.filter(c => !this.usedVoices.has(c.voiceId));
      if (unusedCandidates.length > 0) {
        candidates = unusedCandidates;
      }
    }

    // Pick best quality voice from remaining candidates
    candidates.sort((a, b) => {
      const qualityOrder = { high: 0, medium: 1, low: 2 };
      return qualityOrder[a.quality] - qualityOrder[b.quality];
    });

    // Return first candidate or fallback to narrator voice
    return candidates[0]?.voiceId || this.config.narratorVoice;
  }

  /**
   * Get voice for a text segment
   */
  getVoiceForSegment(segment: TextSegment): string {
    if (segment.type === 'narration' || !segment.speaker) {
      return this.config.narratorVoice;
    }

    const normalizedName = segment.speaker.toLowerCase();
    const assignment = this.assignments.get(normalizedName);

    if (assignment) {
      return assignment.voiceId;
    }

    // Dynamic assignment for new speaker
    const dynamicVoice = this.selectVoiceForNewSpeaker(segment);
    this.assignments.set(normalizedName, {
      characterName: segment.speaker,
      voiceId: dynamicVoice,
      isNarrator: false,
      isManualOverride: false,
    });
    this.usedVoices.add(dynamicVoice);

    return dynamicVoice;
  }

  /**
   * Select voice for a new speaker encountered during playback
   */
  private selectVoiceForNewSpeaker(segment: TextSegment): string {
    const categories = this.getAvailableCategories();

    // Filter by gender
    let candidates = categories;
    if (segment.speakerGender !== 'unknown') {
      const genderCandidates = categories.filter(c => c.gender === segment.speakerGender);
      if (genderCandidates.length > 0) {
        candidates = genderCandidates;
      }
    }

    // Prefer unused voices
    const unusedCandidates = candidates.filter(c => !this.usedVoices.has(c.voiceId));
    if (unusedCandidates.length > 0) {
      candidates = unusedCandidates;
    }

    return candidates[0]?.voiceId || this.config.narratorVoice;
  }

  /**
   * Set manual voice override for a character
   */
  setVoiceOverride(characterName: string, voiceId: string): void {
    const normalizedName = characterName.toLowerCase();
    this.config.manualOverrides.set(normalizedName, voiceId);

    // Update existing assignment if present
    if (this.assignments.has(normalizedName)) {
      const assignment = this.assignments.get(normalizedName)!;
      assignment.voiceId = voiceId;
      assignment.isManualOverride = true;
    }
  }

  /**
   * Remove manual voice override
   */
  removeVoiceOverride(characterName: string): void {
    const normalizedName = characterName.toLowerCase();
    this.config.manualOverrides.delete(normalizedName);
  }

  /**
   * Get all current assignments
   */
  getAssignments(): Map<string, VoiceAssignment> {
    return new Map(this.assignments);
  }

  /**
   * Get assignment for specific character
   */
  getAssignment(characterName: string): VoiceAssignment | undefined {
    return this.assignments.get(characterName.toLowerCase());
  }

  /**
   * Get narrator voice
   */
  getNarratorVoice(): string {
    return this.config.narratorVoice;
  }

  /**
   * Set narrator voice
   */
  setNarratorVoice(voiceId: string): void {
    this.config.narratorVoice = voiceId;
    this.usedVoices.add(voiceId);

    // Update narrator assignment
    if (this.assignments.has('narrator')) {
      this.assignments.get('narrator')!.voiceId = voiceId;
    }
  }

  /**
   * Get voice recommendations for a character
   */
  getVoiceRecommendations(
    character: CharacterInfo,
    limit: number = 5
  ): VoiceCategory[] {
    const categories = this.getAvailableCategories();

    // Score each voice
    const scored = categories.map(cat => {
      let score = 0;

      // Gender match
      if (character.gender === cat.gender) {
        score += 10;
      } else if (character.gender === 'unknown') {
        score += 3;
      }

      // Age match
      if (character.ageCategory !== 'unknown') {
        const ageMapping: Record<string, string[]> = {
          child: ['young'],
          young: ['young'],
          adult: ['adult'],
          elderly: ['mature'],
        };
        if (ageMapping[character.ageCategory]?.includes(cat.ageRange)) {
          score += 5;
        }
      }

      // Quality bonus
      const qualityBonus = { high: 2, medium: 1, low: 0 };
      score += qualityBonus[cat.quality];

      // Variety bonus if not used
      if (!this.usedVoices.has(cat.voiceId)) {
        score += 3;
      }

      return { category: cat, score };
    });

    // Sort by score and return top N
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(s => s.category);
  }

  /**
   * Export assignments for saving
   */
  exportAssignments(): Record<string, string> {
    const exported: Record<string, string> = {};
    for (const [name, assignment] of this.assignments) {
      if (!assignment.isNarrator) {
        exported[name] = assignment.voiceId;
      }
    }
    return exported;
  }

  /**
   * Import saved assignments
   */
  importAssignments(saved: Record<string, string>): void {
    for (const [name, voiceId] of Object.entries(saved)) {
      this.config.manualOverrides.set(name, voiceId);
    }
  }

  /**
   * Clear all assignments
   */
  clear(): void {
    this.assignments.clear();
    this.usedVoices.clear();
    this.usedVoices.add(this.config.narratorVoice);
  }
}

// Singleton instance
let voiceAssigner: CharacterVoiceAssigner | null = null;

export function getVoiceAssigner(config?: Partial<AssignmentConfig>): CharacterVoiceAssigner {
  if (!voiceAssigner) {
    voiceAssigner = new CharacterVoiceAssigner(config);
  } else if (config) {
    voiceAssigner.updateConfig(config);
  }
  return voiceAssigner;
}
