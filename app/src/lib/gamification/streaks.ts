/**
 * Reading Streaks System
 * Tracks daily reading activity and maintains streak records
 *
 * Created: browneyes09 session - Jan 2026
 */

// --- Types ---

export interface DailyReading {
  date: string; // YYYY-MM-DD format
  minutesRead: number;
  pagesRead: number;
  booksRead: string[]; // Book IDs read that day
  chaptersCompleted: number;
  versesRead: number; // For Bible reading
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalDaysRead: number;
  lastReadDate: string | null; // YYYY-MM-DD
  streakStartDate: string | null;
  longestStreakStartDate: string | null;
  longestStreakEndDate: string | null;
}

export interface ReadingGoal {
  id: string;
  type: 'minutes' | 'pages' | 'chapters' | 'verses' | 'books';
  target: number;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: number;
  isActive: boolean;
}

export interface GoalProgress {
  goal: ReadingGoal;
  current: number;
  percentage: number;
  isComplete: boolean;
  periodStart: string;
  periodEnd: string;
}

export interface StreakReward {
  streakDays: number;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

export interface StreakState {
  isLoaded: boolean;
  currentStreak: number;
  longestStreak: number;
  todayMinutes: number;
  goalProgress: GoalProgress[];
}

// --- Constants ---

const STORAGE_KEY_STREAKS = 'biblesvoice_streaks';
const STORAGE_KEY_DAILY = 'biblesvoice_daily_readings';
const STORAGE_KEY_GOALS = 'biblesvoice_reading_goals';
const STORAGE_KEY_REWARDS = 'biblesvoice_streak_rewards';

// Streak milestone rewards
export const STREAK_MILESTONES: StreakReward[] = [
  { streakDays: 3, title: 'Getting Started', description: '3 days in a row!', icon: 'flame' },
  { streakDays: 7, title: 'Week Warrior', description: 'A full week of reading!', icon: 'calendar-week' },
  { streakDays: 14, title: 'Fortnight Focus', description: '2 weeks strong!', icon: 'fire' },
  { streakDays: 21, title: 'Habit Formed', description: '21 days - a new habit!', icon: 'brain' },
  { streakDays: 30, title: 'Monthly Master', description: 'A whole month!', icon: 'crown' },
  { streakDays: 50, title: 'Dedicated Reader', description: '50 days of wisdom!', icon: 'star' },
  { streakDays: 100, title: 'Century Club', description: '100 days - incredible!', icon: 'trophy' },
  { streakDays: 200, title: 'Devoted Disciple', description: '200 days of devotion!', icon: 'medal' },
  { streakDays: 365, title: 'Year of Faith', description: 'A full year of reading!', icon: 'award' },
];

// --- Helper Functions ---

function getDateString(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

function getYesterday(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getDateString(yesterday);
}

function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function getPeriodDates(period: ReadingGoal['period']): { start: string; end: string } {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (period) {
    case 'daily':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      end = new Date(start);
      end.setDate(end.getDate() + 1);
      break;
    case 'weekly':
      const dayOfWeek = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - dayOfWeek);
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setDate(end.getDate() + 7);
      break;
    case 'monthly':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      break;
    case 'yearly':
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear() + 1, 0, 1);
      break;
  }

  return {
    start: getDateString(start),
    end: getDateString(end),
  };
}

// --- StreakManager Class ---

export type StreakListener = (state: StreakState) => void;

export class StreakManager {
  private streakData: StreakData;
  private dailyReadings: Map<string, DailyReading>;
  private goals: Map<string, ReadingGoal>;
  private unlockedRewards: Set<number>;
  private listeners: Set<StreakListener>;
  private state: StreakState;

  constructor() {
    this.streakData = {
      currentStreak: 0,
      longestStreak: 0,
      totalDaysRead: 0,
      lastReadDate: null,
      streakStartDate: null,
      longestStreakStartDate: null,
      longestStreakEndDate: null,
    };
    this.dailyReadings = new Map();
    this.goals = new Map();
    this.unlockedRewards = new Set();
    this.listeners = new Set();
    this.state = {
      isLoaded: false,
      currentStreak: 0,
      longestStreak: 0,
      todayMinutes: 0,
      goalProgress: [],
    };

    this.loadFromStorage();
  }

  // --- Storage ---

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      // Load streak data
      const streakJson = localStorage.getItem(STORAGE_KEY_STREAKS);
      if (streakJson) {
        this.streakData = JSON.parse(streakJson);
      }

      // Load daily readings
      const dailyJson = localStorage.getItem(STORAGE_KEY_DAILY);
      if (dailyJson) {
        const dailyArray: [string, DailyReading][] = JSON.parse(dailyJson);
        this.dailyReadings = new Map(dailyArray);
      }

      // Load goals
      const goalsJson = localStorage.getItem(STORAGE_KEY_GOALS);
      if (goalsJson) {
        const goalsArray: [string, ReadingGoal][] = JSON.parse(goalsJson);
        this.goals = new Map(goalsArray);
      }

      // Load unlocked rewards
      const rewardsJson = localStorage.getItem(STORAGE_KEY_REWARDS);
      if (rewardsJson) {
        const rewardsArray: number[] = JSON.parse(rewardsJson);
        this.unlockedRewards = new Set(rewardsArray);
      }

      // Check if streak is still valid
      this.validateStreak();

      this.updateState();
    } catch (error) {
      console.error('Failed to load streak data:', error);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_STREAKS, JSON.stringify(this.streakData));
      localStorage.setItem(STORAGE_KEY_DAILY, JSON.stringify([...this.dailyReadings]));
      localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify([...this.goals]));
      localStorage.setItem(STORAGE_KEY_REWARDS, JSON.stringify([...this.unlockedRewards]));
    } catch (error) {
      console.error('Failed to save streak data:', error);
    }
  }

  // --- Streak Validation ---

  private validateStreak(): void {
    const today = getDateString();
    const yesterday = getYesterday();

    if (!this.streakData.lastReadDate) {
      // No reading history
      this.streakData.currentStreak = 0;
      return;
    }

    if (this.streakData.lastReadDate === today) {
      // Already read today, streak is valid
      return;
    }

    if (this.streakData.lastReadDate === yesterday) {
      // Last read was yesterday, streak is still valid but not extended
      return;
    }

    // Streak broken - last read was before yesterday
    this.streakData.currentStreak = 0;
    this.streakData.streakStartDate = null;
  }

  // --- State Management ---

  private updateState(): void {
    const today = getDateString();
    const todayReading = this.dailyReadings.get(today);

    this.state = {
      isLoaded: true,
      currentStreak: this.streakData.currentStreak,
      longestStreak: this.streakData.longestStreak,
      todayMinutes: todayReading?.minutesRead || 0,
      goalProgress: this.getGoalProgress(),
    };

    this.notifyListeners();
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  // --- Public API ---

  subscribe(listener: StreakListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): StreakState {
    return this.state;
  }

  getStreakData(): StreakData {
    return { ...this.streakData };
  }

  // --- Recording Reading Activity ---

  recordReading(activity: {
    minutes?: number;
    pages?: number;
    bookId?: string;
    chaptersCompleted?: number;
    versesRead?: number;
  }): { streakExtended: boolean; newRewards: StreakReward[] } {
    const today = getDateString();
    let todayReading = this.dailyReadings.get(today);

    if (!todayReading) {
      todayReading = {
        date: today,
        minutesRead: 0,
        pagesRead: 0,
        booksRead: [],
        chaptersCompleted: 0,
        versesRead: 0,
      };
    }

    // Update today's reading
    if (activity.minutes) {
      todayReading.minutesRead += activity.minutes;
    }
    if (activity.pages) {
      todayReading.pagesRead += activity.pages;
    }
    if (activity.bookId && !todayReading.booksRead.includes(activity.bookId)) {
      todayReading.booksRead.push(activity.bookId);
    }
    if (activity.chaptersCompleted) {
      todayReading.chaptersCompleted += activity.chaptersCompleted;
    }
    if (activity.versesRead) {
      todayReading.versesRead += activity.versesRead;
    }

    this.dailyReadings.set(today, todayReading);

    // Check if this extends the streak
    const wasStreakExtended = this.checkAndExtendStreak(today);

    // Check for new rewards
    const newRewards = this.checkForNewRewards();

    this.saveToStorage();
    this.updateState();

    return { streakExtended: wasStreakExtended, newRewards };
  }

  private checkAndExtendStreak(today: string): boolean {
    const yesterday = getYesterday();

    if (this.streakData.lastReadDate === today) {
      // Already recorded today
      return false;
    }

    let streakExtended = false;

    if (!this.streakData.lastReadDate || this.streakData.currentStreak === 0) {
      // Starting a new streak
      this.streakData.currentStreak = 1;
      this.streakData.streakStartDate = today;
      streakExtended = true;
    } else if (this.streakData.lastReadDate === yesterday) {
      // Extending existing streak
      this.streakData.currentStreak++;
      streakExtended = true;
    } else {
      // Gap in reading - start new streak
      this.streakData.currentStreak = 1;
      this.streakData.streakStartDate = today;
      streakExtended = true;
    }

    // Update longest streak if needed
    if (this.streakData.currentStreak > this.streakData.longestStreak) {
      this.streakData.longestStreak = this.streakData.currentStreak;
      this.streakData.longestStreakStartDate = this.streakData.streakStartDate;
      this.streakData.longestStreakEndDate = today;
    }

    // Update totals
    this.streakData.lastReadDate = today;
    this.streakData.totalDaysRead++;

    return streakExtended;
  }

  private checkForNewRewards(): StreakReward[] {
    const newRewards: StreakReward[] = [];

    for (const milestone of STREAK_MILESTONES) {
      if (
        this.streakData.currentStreak >= milestone.streakDays &&
        !this.unlockedRewards.has(milestone.streakDays)
      ) {
        this.unlockedRewards.add(milestone.streakDays);
        newRewards.push({
          ...milestone,
          unlockedAt: Date.now(),
        });
      }
    }

    return newRewards;
  }

  // --- Goals ---

  addGoal(goal: Omit<ReadingGoal, 'id' | 'createdAt'>): ReadingGoal {
    const newGoal: ReadingGoal = {
      ...goal,
      id: `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };

    this.goals.set(newGoal.id, newGoal);
    this.saveToStorage();
    this.updateState();

    return newGoal;
  }

  updateGoal(goalId: string, updates: Partial<Pick<ReadingGoal, 'target' | 'isActive'>>): void {
    const goal = this.goals.get(goalId);
    if (!goal) return;

    if (updates.target !== undefined) goal.target = updates.target;
    if (updates.isActive !== undefined) goal.isActive = updates.isActive;

    this.goals.set(goalId, goal);
    this.saveToStorage();
    this.updateState();
  }

  removeGoal(goalId: string): void {
    this.goals.delete(goalId);
    this.saveToStorage();
    this.updateState();
  }

  getGoals(): ReadingGoal[] {
    return [...this.goals.values()];
  }

  getGoalProgress(): GoalProgress[] {
    const progress: GoalProgress[] = [];

    for (const goal of this.goals.values()) {
      if (!goal.isActive) continue;

      const { start, end } = getPeriodDates(goal.period);
      let current = 0;

      // Sum up readings in the period
      for (const [date, reading] of this.dailyReadings) {
        if (date >= start && date < end) {
          switch (goal.type) {
            case 'minutes':
              current += reading.minutesRead;
              break;
            case 'pages':
              current += reading.pagesRead;
              break;
            case 'chapters':
              current += reading.chaptersCompleted;
              break;
            case 'verses':
              current += reading.versesRead;
              break;
            case 'books':
              current += reading.booksRead.length;
              break;
          }
        }
      }

      progress.push({
        goal,
        current,
        percentage: Math.min(100, (current / goal.target) * 100),
        isComplete: current >= goal.target,
        periodStart: start,
        periodEnd: end,
      });
    }

    return progress;
  }

  // --- Statistics ---

  getDailyReading(date: string): DailyReading | null {
    return this.dailyReadings.get(date) || null;
  }

  getReadingHistory(days: number = 30): DailyReading[] {
    const history: DailyReading[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = getDateString(date);
      const reading = this.dailyReadings.get(dateStr);

      if (reading) {
        history.push(reading);
      } else {
        history.push({
          date: dateStr,
          minutesRead: 0,
          pagesRead: 0,
          booksRead: [],
          chaptersCompleted: 0,
          versesRead: 0,
        });
      }
    }

    return history;
  }

  getTotalStats(): {
    totalMinutes: number;
    totalPages: number;
    totalChapters: number;
    totalVerses: number;
    uniqueBooksRead: number;
  } {
    let totalMinutes = 0;
    let totalPages = 0;
    let totalChapters = 0;
    let totalVerses = 0;
    const uniqueBooks = new Set<string>();

    for (const reading of this.dailyReadings.values()) {
      totalMinutes += reading.minutesRead;
      totalPages += reading.pagesRead;
      totalChapters += reading.chaptersCompleted;
      totalVerses += reading.versesRead;
      reading.booksRead.forEach((b) => uniqueBooks.add(b));
    }

    return {
      totalMinutes,
      totalPages,
      totalChapters,
      totalVerses,
      uniqueBooksRead: uniqueBooks.size,
    };
  }

  getUnlockedRewards(): StreakReward[] {
    return STREAK_MILESTONES.filter((m) => this.unlockedRewards.has(m.streakDays)).map((m) => ({
      ...m,
      unlockedAt: Date.now(), // Approximate
    }));
  }

  getNextMilestone(): StreakReward | null {
    for (const milestone of STREAK_MILESTONES) {
      if (this.streakData.currentStreak < milestone.streakDays) {
        return milestone;
      }
    }
    return null;
  }

  // --- Reset ---

  resetStreak(): void {
    this.streakData = {
      currentStreak: 0,
      longestStreak: this.streakData.longestStreak, // Keep longest
      totalDaysRead: this.streakData.totalDaysRead, // Keep total
      lastReadDate: null,
      streakStartDate: null,
      longestStreakStartDate: this.streakData.longestStreakStartDate,
      longestStreakEndDate: this.streakData.longestStreakEndDate,
    };

    this.saveToStorage();
    this.updateState();
  }

  clearAllData(): void {
    this.streakData = {
      currentStreak: 0,
      longestStreak: 0,
      totalDaysRead: 0,
      lastReadDate: null,
      streakStartDate: null,
      longestStreakStartDate: null,
      longestStreakEndDate: null,
    };
    this.dailyReadings.clear();
    this.goals.clear();
    this.unlockedRewards.clear();

    this.saveToStorage();
    this.updateState();
  }
}

// --- Singleton ---

let streakManagerInstance: StreakManager | null = null;

export function getStreakManager(): StreakManager {
  if (!streakManagerInstance) {
    streakManagerInstance = new StreakManager();
  }
  return streakManagerInstance;
}
