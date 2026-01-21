/**
 * Badges & Achievements System
 * Unlock badges for reading milestones and accomplishments
 *
 * Created: browneyes09 session - Jan 2026
 */

// --- Types ---

export type BadgeCategory =
  | 'reading'      // Reading activity badges
  | 'streak'       // Streak-related badges
  | 'collection'   // Library/collection badges
  | 'bible'        // Bible-specific badges
  | 'social'       // Social/sharing badges
  | 'special'      // Special/seasonal badges
  | 'challenge';   // Challenge completion badges

export type BadgeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  icon: string;
  requirement: BadgeRequirement;
  points: number; // XP points awarded
  secret?: boolean; // Hidden until unlocked
}

export interface BadgeRequirement {
  type: BadgeRequirementType;
  target: number;
  metadata?: Record<string, unknown>;
}

export type BadgeRequirementType =
  | 'books_read'
  | 'pages_read'
  | 'chapters_read'
  | 'verses_read'
  | 'minutes_read'
  | 'hours_read'
  | 'streak_days'
  | 'streak_weeks'
  | 'books_in_library'
  | 'favorites_count'
  | 'highlights_count'
  | 'notes_count'
  | 'bookmarks_count'
  | 'bible_books_completed'
  | 'bible_complete'
  | 'new_testament_complete'
  | 'old_testament_complete'
  | 'gospels_complete'
  | 'psalms_complete'
  | 'proverbs_complete'
  | 'daily_goal_met'
  | 'weekly_goal_met'
  | 'monthly_goal_met'
  | 'early_bird' // Read before 6am
  | 'night_owl' // Read after 11pm
  | 'weekend_warrior' // Read every weekend
  | 'perfect_week' // Read every day of week
  | 'perfect_month' // Read every day of month
  | 'voice_trained'
  | 'soundscape_used'
  | 'journey_started'
  | 'custom';

export interface UnlockedBadge {
  badgeId: string;
  unlockedAt: number;
  progress: number; // Progress when unlocked (can exceed 100%)
}

export interface BadgeProgress {
  badge: Badge;
  current: number;
  target: number;
  percentage: number;
  isUnlocked: boolean;
  unlockedAt?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  badges: string[]; // Badge IDs required
  reward?: {
    type: 'title' | 'theme' | 'voice' | 'feature';
    value: string;
  };
  unlockedAt?: number;
}

export interface UserLevel {
  level: number;
  title: string;
  currentXP: number;
  requiredXP: number;
  totalXP: number;
}

export interface BadgesState {
  isLoaded: boolean;
  unlockedCount: number;
  totalCount: number;
  totalXP: number;
  level: number;
  recentUnlock?: string; // Badge ID
}

// --- Constants ---

const STORAGE_KEY_UNLOCKED = 'biblesvoice_unlocked_badges';
const STORAGE_KEY_PROGRESS = 'biblesvoice_badge_progress';
const STORAGE_KEY_ACHIEVEMENTS = 'biblesvoice_achievements';

// XP required per level (cumulative)
const LEVEL_THRESHOLDS = [
  0,      // Level 1
  100,    // Level 2
  300,    // Level 3
  600,    // Level 4
  1000,   // Level 5
  1500,   // Level 6
  2200,   // Level 7
  3000,   // Level 8
  4000,   // Level 9
  5200,   // Level 10
  6600,   // Level 11
  8200,   // Level 12
  10000,  // Level 13
  12000,  // Level 14
  14500,  // Level 15
  17500,  // Level 16
  21000,  // Level 17
  25000,  // Level 18
  30000,  // Level 19
  36000,  // Level 20
];

const LEVEL_TITLES = [
  'Beginner Reader',     // 1
  'Page Turner',         // 2
  'Book Worm',           // 3
  'Story Seeker',        // 4
  'Chapter Champion',    // 5
  'Literary Explorer',   // 6
  'Devoted Reader',      // 7
  'Knowledge Seeker',    // 8
  'Wisdom Hunter',       // 9
  'Scholar',             // 10
  'Sage',                // 11
  'Master Reader',       // 12
  'Grand Scholar',       // 13
  'Enlightened One',     // 14
  'Book Master',         // 15
  'Literary Legend',     // 16
  'Wisdom Keeper',       // 17
  'Grand Master',        // 18
  'Legendary Reader',    // 19
  'Supreme Scholar',     // 20
];

// Badge rarity colors
export const RARITY_COLORS: Record<BadgeRarity, { bg: string; border: string; text: string }> = {
  common: { bg: '#6B7280', border: '#9CA3AF', text: '#F9FAFB' },
  uncommon: { bg: '#059669', border: '#34D399', text: '#F9FAFB' },
  rare: { bg: '#2563EB', border: '#60A5FA', text: '#F9FAFB' },
  epic: { bg: '#7C3AED', border: '#A78BFA', text: '#F9FAFB' },
  legendary: { bg: '#D97706', border: '#FBBF24', text: '#1F2937' },
};

// All available badges
export const ALL_BADGES: Badge[] = [
  // --- Reading Badges ---
  {
    id: 'first_chapter',
    name: 'First Steps',
    description: 'Complete your first chapter',
    category: 'reading',
    rarity: 'common',
    icon: 'book',
    requirement: { type: 'chapters_read', target: 1 },
    points: 10,
  },
  {
    id: 'bookworm_10',
    name: 'Bookworm',
    description: 'Read 10 chapters',
    category: 'reading',
    rarity: 'common',
    icon: 'book-open',
    requirement: { type: 'chapters_read', target: 10 },
    points: 25,
  },
  {
    id: 'chapter_champion',
    name: 'Chapter Champion',
    description: 'Read 50 chapters',
    category: 'reading',
    rarity: 'uncommon',
    icon: 'award',
    requirement: { type: 'chapters_read', target: 50 },
    points: 50,
  },
  {
    id: 'centurion',
    name: 'Centurion',
    description: 'Read 100 chapters',
    category: 'reading',
    rarity: 'rare',
    icon: 'shield',
    requirement: { type: 'chapters_read', target: 100 },
    points: 100,
  },
  {
    id: 'page_master',
    name: 'Page Master',
    description: 'Read 1,000 pages',
    category: 'reading',
    rarity: 'rare',
    icon: 'file-text',
    requirement: { type: 'pages_read', target: 1000 },
    points: 100,
  },
  {
    id: 'hour_reader',
    name: 'Dedicated Reader',
    description: 'Read for 10 hours total',
    category: 'reading',
    rarity: 'uncommon',
    icon: 'clock',
    requirement: { type: 'hours_read', target: 10 },
    points: 50,
  },
  {
    id: 'marathon_reader',
    name: 'Marathon Reader',
    description: 'Read for 100 hours total',
    category: 'reading',
    rarity: 'epic',
    icon: 'zap',
    requirement: { type: 'hours_read', target: 100 },
    points: 200,
  },

  // --- Streak Badges ---
  {
    id: 'streak_3',
    name: 'Getting Started',
    description: '3-day reading streak',
    category: 'streak',
    rarity: 'common',
    icon: 'flame',
    requirement: { type: 'streak_days', target: 3 },
    points: 15,
  },
  {
    id: 'streak_7',
    name: 'Week Warrior',
    description: '7-day reading streak',
    category: 'streak',
    rarity: 'common',
    icon: 'flame',
    requirement: { type: 'streak_days', target: 7 },
    points: 30,
  },
  {
    id: 'streak_30',
    name: 'Monthly Master',
    description: '30-day reading streak',
    category: 'streak',
    rarity: 'uncommon',
    icon: 'fire',
    requirement: { type: 'streak_days', target: 30 },
    points: 75,
  },
  {
    id: 'streak_100',
    name: 'Century Club',
    description: '100-day reading streak',
    category: 'streak',
    rarity: 'rare',
    icon: 'trophy',
    requirement: { type: 'streak_days', target: 100 },
    points: 150,
  },
  {
    id: 'streak_365',
    name: 'Year of Devotion',
    description: '365-day reading streak',
    category: 'streak',
    rarity: 'legendary',
    icon: 'crown',
    requirement: { type: 'streak_days', target: 365 },
    points: 500,
  },
  {
    id: 'perfect_week',
    name: 'Perfect Week',
    description: 'Read every day for a full week',
    category: 'streak',
    rarity: 'uncommon',
    icon: 'calendar',
    requirement: { type: 'perfect_week', target: 1 },
    points: 40,
  },
  {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Read before 6 AM',
    category: 'streak',
    rarity: 'uncommon',
    icon: 'sunrise',
    requirement: { type: 'early_bird', target: 1 },
    points: 25,
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    description: 'Read after 11 PM',
    category: 'streak',
    rarity: 'uncommon',
    icon: 'moon',
    requirement: { type: 'night_owl', target: 1 },
    points: 25,
  },

  // --- Collection Badges ---
  {
    id: 'collector_5',
    name: 'Book Collector',
    description: 'Add 5 books to your library',
    category: 'collection',
    rarity: 'common',
    icon: 'library',
    requirement: { type: 'books_in_library', target: 5 },
    points: 20,
  },
  {
    id: 'collector_25',
    name: 'Library Builder',
    description: 'Add 25 books to your library',
    category: 'collection',
    rarity: 'uncommon',
    icon: 'building',
    requirement: { type: 'books_in_library', target: 25 },
    points: 50,
  },
  {
    id: 'collector_100',
    name: 'Grand Library',
    description: 'Add 100 books to your library',
    category: 'collection',
    rarity: 'rare',
    icon: 'castle',
    requirement: { type: 'books_in_library', target: 100 },
    points: 100,
  },
  {
    id: 'highlighter',
    name: 'Highlighter',
    description: 'Create 10 highlights',
    category: 'collection',
    rarity: 'common',
    icon: 'highlighter',
    requirement: { type: 'highlights_count', target: 10 },
    points: 15,
  },
  {
    id: 'note_taker',
    name: 'Note Taker',
    description: 'Create 10 notes',
    category: 'collection',
    rarity: 'common',
    icon: 'edit',
    requirement: { type: 'notes_count', target: 10 },
    points: 15,
  },

  // --- Bible Badges ---
  {
    id: 'bible_starter',
    name: 'Word Seeker',
    description: 'Read 100 Bible verses',
    category: 'bible',
    rarity: 'common',
    icon: 'book',
    requirement: { type: 'verses_read', target: 100 },
    points: 25,
  },
  {
    id: 'verse_master',
    name: 'Verse Master',
    description: 'Read 1,000 Bible verses',
    category: 'bible',
    rarity: 'uncommon',
    icon: 'scroll',
    requirement: { type: 'verses_read', target: 1000 },
    points: 75,
  },
  {
    id: 'gospels_complete',
    name: 'Gospel Reader',
    description: 'Complete all four Gospels',
    category: 'bible',
    rarity: 'rare',
    icon: 'cross',
    requirement: { type: 'gospels_complete', target: 1 },
    points: 100,
  },
  {
    id: 'psalms_complete',
    name: 'Psalmist',
    description: 'Complete all 150 Psalms',
    category: 'bible',
    rarity: 'rare',
    icon: 'music',
    requirement: { type: 'psalms_complete', target: 1 },
    points: 100,
  },
  {
    id: 'proverbs_complete',
    name: 'Wisdom Seeker',
    description: 'Complete all Proverbs',
    category: 'bible',
    rarity: 'uncommon',
    icon: 'lightbulb',
    requirement: { type: 'proverbs_complete', target: 1 },
    points: 50,
  },
  {
    id: 'new_testament',
    name: 'New Testament Scholar',
    description: 'Complete the New Testament',
    category: 'bible',
    rarity: 'epic',
    icon: 'star',
    requirement: { type: 'new_testament_complete', target: 1 },
    points: 250,
  },
  {
    id: 'old_testament',
    name: 'Old Testament Scholar',
    description: 'Complete the Old Testament',
    category: 'bible',
    rarity: 'epic',
    icon: 'scroll',
    requirement: { type: 'old_testament_complete', target: 1 },
    points: 300,
  },
  {
    id: 'bible_complete',
    name: 'Bible Master',
    description: 'Complete the entire Bible',
    category: 'bible',
    rarity: 'legendary',
    icon: 'crown',
    requirement: { type: 'bible_complete', target: 1 },
    points: 500,
  },

  // --- Special Badges ---
  {
    id: 'journey_started',
    name: 'The Journey Begins',
    description: 'Start your first book',
    category: 'special',
    rarity: 'common',
    icon: 'compass',
    requirement: { type: 'journey_started', target: 1 },
    points: 10,
  },
  {
    id: 'voice_trained',
    name: 'Voice Creator',
    description: 'Train your own voice',
    category: 'special',
    rarity: 'rare',
    icon: 'mic',
    requirement: { type: 'voice_trained', target: 1 },
    points: 75,
  },
  {
    id: 'soundscape_explorer',
    name: 'Atmosphere Creator',
    description: 'Use a soundscape while reading',
    category: 'special',
    rarity: 'common',
    icon: 'headphones',
    requirement: { type: 'soundscape_used', target: 1 },
    points: 15,
  },
  {
    id: 'first_complete',
    name: 'Finisher',
    description: 'Complete your first book',
    category: 'special',
    rarity: 'uncommon',
    icon: 'check-circle',
    requirement: { type: 'books_read', target: 1 },
    points: 50,
  },

  // --- Challenge Badges ---
  {
    id: 'daily_goal_7',
    name: 'Goal Getter',
    description: 'Meet your daily goal 7 times',
    category: 'challenge',
    rarity: 'uncommon',
    icon: 'target',
    requirement: { type: 'daily_goal_met', target: 7 },
    points: 35,
  },
  {
    id: 'weekly_goal_4',
    name: 'Weekly Winner',
    description: 'Meet your weekly goal 4 times',
    category: 'challenge',
    rarity: 'rare',
    icon: 'award',
    requirement: { type: 'weekly_goal_met', target: 4 },
    points: 75,
  },
];

// --- BadgesManager Class ---

export type BadgesListener = (state: BadgesState) => void;

export class BadgesManager {
  private unlockedBadges: Map<string, UnlockedBadge>;
  private progressCache: Map<string, number>;
  private achievements: Map<string, Achievement>;
  private listeners: Set<BadgesListener>;
  private state: BadgesState;

  constructor() {
    this.unlockedBadges = new Map();
    this.progressCache = new Map();
    this.achievements = new Map();
    this.listeners = new Set();
    this.state = {
      isLoaded: false,
      unlockedCount: 0,
      totalCount: ALL_BADGES.length,
      totalXP: 0,
      level: 1,
    };

    this.loadFromStorage();
  }

  // --- Storage ---

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const unlockedJson = localStorage.getItem(STORAGE_KEY_UNLOCKED);
      if (unlockedJson) {
        const unlockedArray: [string, UnlockedBadge][] = JSON.parse(unlockedJson);
        this.unlockedBadges = new Map(unlockedArray);
      }

      const progressJson = localStorage.getItem(STORAGE_KEY_PROGRESS);
      if (progressJson) {
        const progressArray: [string, number][] = JSON.parse(progressJson);
        this.progressCache = new Map(progressArray);
      }

      const achievementsJson = localStorage.getItem(STORAGE_KEY_ACHIEVEMENTS);
      if (achievementsJson) {
        const achievementsArray: [string, Achievement][] = JSON.parse(achievementsJson);
        this.achievements = new Map(achievementsArray);
      }

      this.updateState();
    } catch (error) {
      console.error('Failed to load badges data:', error);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_UNLOCKED, JSON.stringify([...this.unlockedBadges]));
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify([...this.progressCache]));
      localStorage.setItem(STORAGE_KEY_ACHIEVEMENTS, JSON.stringify([...this.achievements]));
    } catch (error) {
      console.error('Failed to save badges data:', error);
    }
  }

  // --- State Management ---

  private updateState(): void {
    const totalXP = this.calculateTotalXP();
    const level = this.calculateLevel(totalXP);

    this.state = {
      isLoaded: true,
      unlockedCount: this.unlockedBadges.size,
      totalCount: ALL_BADGES.length,
      totalXP,
      level,
      recentUnlock: this.state.recentUnlock,
    };

    this.notifyListeners();
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private calculateTotalXP(): number {
    let total = 0;
    for (const unlocked of this.unlockedBadges.values()) {
      const badge = ALL_BADGES.find((b) => b.id === unlocked.badgeId);
      if (badge) {
        total += badge.points;
      }
    }
    return total;
  }

  private calculateLevel(xp: number): number {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (xp >= LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  // --- Public API ---

  subscribe(listener: BadgesListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): BadgesState {
    return this.state;
  }

  // --- Badge Management ---

  getAllBadges(): Badge[] {
    return ALL_BADGES;
  }

  getBadgesByCategory(category: BadgeCategory): Badge[] {
    return ALL_BADGES.filter((b) => b.category === category);
  }

  getBadge(badgeId: string): Badge | null {
    return ALL_BADGES.find((b) => b.id === badgeId) || null;
  }

  isUnlocked(badgeId: string): boolean {
    return this.unlockedBadges.has(badgeId);
  }

  getUnlockedBadges(): Badge[] {
    return ALL_BADGES.filter((b) => this.unlockedBadges.has(b.id));
  }

  getLockedBadges(): Badge[] {
    return ALL_BADGES.filter((b) => !this.unlockedBadges.has(b.id) && !b.secret);
  }

  // --- Progress Tracking ---

  updateProgress(type: BadgeRequirementType, value: number): Badge[] {
    this.progressCache.set(type, value);
    this.saveToStorage();

    // Check for newly unlocked badges
    const newlyUnlocked: Badge[] = [];

    for (const badge of ALL_BADGES) {
      if (this.unlockedBadges.has(badge.id)) continue;
      if (badge.requirement.type !== type) continue;

      if (value >= badge.requirement.target) {
        this.unlockBadge(badge.id, value);
        newlyUnlocked.push(badge);
      }
    }

    if (newlyUnlocked.length > 0) {
      this.state.recentUnlock = newlyUnlocked[newlyUnlocked.length - 1].id;
      this.updateState();
    }

    return newlyUnlocked;
  }

  incrementProgress(type: BadgeRequirementType, amount: number = 1): Badge[] {
    const current = this.progressCache.get(type) || 0;
    return this.updateProgress(type, current + amount);
  }

  getProgress(badgeId: string): BadgeProgress | null {
    const badge = this.getBadge(badgeId);
    if (!badge) return null;

    const current = this.progressCache.get(badge.requirement.type) || 0;
    const unlocked = this.unlockedBadges.get(badgeId);

    return {
      badge,
      current,
      target: badge.requirement.target,
      percentage: Math.min(100, (current / badge.requirement.target) * 100),
      isUnlocked: !!unlocked,
      unlockedAt: unlocked?.unlockedAt,
    };
  }

  getAllProgress(): BadgeProgress[] {
    return ALL_BADGES.map((badge) => this.getProgress(badge.id)!).filter(Boolean);
  }

  // --- Unlock Badge ---

  unlockBadge(badgeId: string, progress?: number): boolean {
    if (this.unlockedBadges.has(badgeId)) return false;

    const badge = this.getBadge(badgeId);
    if (!badge) return false;

    this.unlockedBadges.set(badgeId, {
      badgeId,
      unlockedAt: Date.now(),
      progress: progress || badge.requirement.target,
    });

    this.saveToStorage();
    this.updateState();

    return true;
  }

  // --- Level System ---

  getUserLevel(): UserLevel {
    const totalXP = this.calculateTotalXP();
    const level = this.calculateLevel(totalXP);
    const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
    const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];

    return {
      level,
      title: LEVEL_TITLES[level - 1] || 'Supreme Scholar',
      currentXP: totalXP - currentThreshold,
      requiredXP: nextThreshold - currentThreshold,
      totalXP,
    };
  }

  // --- Special Triggers ---

  triggerSpecialBadge(type: BadgeRequirementType): Badge[] {
    // For badges that don't have numeric progress (like early_bird, night_owl)
    return this.updateProgress(type, 1);
  }

  checkTimeBasedBadges(): Badge[] {
    const hour = new Date().getHours();
    const newBadges: Badge[] = [];

    if (hour < 6) {
      newBadges.push(...this.triggerSpecialBadge('early_bird'));
    }

    if (hour >= 23) {
      newBadges.push(...this.triggerSpecialBadge('night_owl'));
    }

    return newBadges;
  }

  // --- Statistics ---

  getStats(): {
    totalBadges: number;
    unlockedBadges: number;
    totalXP: number;
    level: number;
    byCategory: Record<BadgeCategory, { total: number; unlocked: number }>;
    byRarity: Record<BadgeRarity, { total: number; unlocked: number }>;
  } {
    const byCategory: Record<BadgeCategory, { total: number; unlocked: number }> = {
      reading: { total: 0, unlocked: 0 },
      streak: { total: 0, unlocked: 0 },
      collection: { total: 0, unlocked: 0 },
      bible: { total: 0, unlocked: 0 },
      social: { total: 0, unlocked: 0 },
      special: { total: 0, unlocked: 0 },
      challenge: { total: 0, unlocked: 0 },
    };

    const byRarity: Record<BadgeRarity, { total: number; unlocked: number }> = {
      common: { total: 0, unlocked: 0 },
      uncommon: { total: 0, unlocked: 0 },
      rare: { total: 0, unlocked: 0 },
      epic: { total: 0, unlocked: 0 },
      legendary: { total: 0, unlocked: 0 },
    };

    for (const badge of ALL_BADGES) {
      byCategory[badge.category].total++;
      byRarity[badge.rarity].total++;

      if (this.unlockedBadges.has(badge.id)) {
        byCategory[badge.category].unlocked++;
        byRarity[badge.rarity].unlocked++;
      }
    }

    return {
      totalBadges: ALL_BADGES.length,
      unlockedBadges: this.unlockedBadges.size,
      totalXP: this.calculateTotalXP(),
      level: this.state.level,
      byCategory,
      byRarity,
    };
  }

  // --- Styling Helpers ---

  getBadgeStyle(badge: Badge): React.CSSProperties {
    const colors = RARITY_COLORS[badge.rarity];
    return {
      backgroundColor: colors.bg,
      borderColor: colors.border,
      color: colors.text,
    };
  }

  getRarityLabel(rarity: BadgeRarity): string {
    return rarity.charAt(0).toUpperCase() + rarity.slice(1);
  }

  // --- Reset ---

  clearAllData(): void {
    this.unlockedBadges.clear();
    this.progressCache.clear();
    this.achievements.clear();
    this.saveToStorage();
    this.updateState();
  }
}

// --- Singleton ---

let badgesManagerInstance: BadgesManager | null = null;

export function getBadgesManager(): BadgesManager {
  if (!badgesManagerInstance) {
    badgesManagerInstance = new BadgesManager();
  }
  return badgesManagerInstance;
}
