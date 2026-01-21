/**
 * useStreaks - React hook for reading streak tracking
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getStreakManager,
  StreakManager,
  StreakState,
  StreakData,
  DailyReading,
  ReadingGoal,
  GoalProgress,
  StreakReward,
} from './streaks';

export interface UseStreaksOptions {
  autoLoad?: boolean;
  onStreakExtended?: (newStreak: number) => void;
  onRewardUnlocked?: (reward: StreakReward) => void;
  onGoalCompleted?: (goal: ReadingGoal) => void;
}

export interface UseStreaksReturn {
  // State
  isLoaded: boolean;
  currentStreak: number;
  longestStreak: number;
  todayMinutes: number;
  goalProgress: GoalProgress[];

  // Streak data
  streakData: StreakData;
  nextMilestone: StreakReward | null;
  daysUntilNextMilestone: number;

  // Recording
  recordReading: (activity: {
    minutes?: number;
    pages?: number;
    bookId?: string;
    chaptersCompleted?: number;
    versesRead?: number;
  }) => { streakExtended: boolean; newRewards: StreakReward[] };

  // Goals
  addGoal: (goal: Omit<ReadingGoal, 'id' | 'createdAt'>) => ReadingGoal;
  updateGoal: (goalId: string, updates: Partial<Pick<ReadingGoal, 'target' | 'isActive'>>) => void;
  removeGoal: (goalId: string) => void;
  goals: ReadingGoal[];

  // History
  getReadingHistory: (days?: number) => DailyReading[];
  getDailyReading: (date: string) => DailyReading | null;

  // Stats
  totalStats: {
    totalMinutes: number;
    totalPages: number;
    totalChapters: number;
    totalVerses: number;
    uniqueBooksRead: number;
  };

  // Rewards
  unlockedRewards: StreakReward[];

  // Actions
  resetStreak: () => void;
  clearAllData: () => void;
}

export function useStreaks(options: UseStreaksOptions = {}): UseStreaksReturn {
  const { autoLoad = true, onStreakExtended, onRewardUnlocked, onGoalCompleted } = options;

  const managerRef = useRef<StreakManager | null>(null);
  const [state, setState] = useState<StreakState>({
    isLoaded: false,
    currentStreak: 0,
    longestStreak: 0,
    todayMinutes: 0,
    goalProgress: [],
  });
  const [goals, setGoals] = useState<ReadingGoal[]>([]);
  const [streakData, setStreakData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalDaysRead: 0,
    lastReadDate: null,
    streakStartDate: null,
    longestStreakStartDate: null,
    longestStreakEndDate: null,
  });

  // Track previous streak for callback
  const prevStreakRef = useRef<number>(0);

  // Initialize manager
  useEffect(() => {
    managerRef.current = getStreakManager();

    // Subscribe to state changes
    const unsubscribe = managerRef.current.subscribe((newState) => {
      setState(newState);
      setGoals(managerRef.current?.getGoals() || []);
      setStreakData(managerRef.current?.getStreakData() || streakData);

      // Check for streak extension callback
      if (onStreakExtended && newState.currentStreak > prevStreakRef.current) {
        onStreakExtended(newState.currentStreak);
      }
      prevStreakRef.current = newState.currentStreak;

      // Check for goal completion
      if (onGoalCompleted) {
        newState.goalProgress.forEach((progress) => {
          if (progress.isComplete && progress.percentage === 100) {
            onGoalCompleted(progress.goal);
          }
        });
      }
    });

    // Initial load
    if (autoLoad) {
      setGoals(managerRef.current.getGoals());
      setStreakData(managerRef.current.getStreakData());
    }

    return () => {
      unsubscribe();
    };
  }, [autoLoad]);

  // Record reading activity
  const recordReading = useCallback(
    (activity: {
      minutes?: number;
      pages?: number;
      bookId?: string;
      chaptersCompleted?: number;
      versesRead?: number;
    }) => {
      if (!managerRef.current) {
        return { streakExtended: false, newRewards: [] };
      }

      const result = managerRef.current.recordReading(activity);

      // Trigger reward callbacks
      if (onRewardUnlocked && result.newRewards.length > 0) {
        result.newRewards.forEach((reward) => onRewardUnlocked(reward));
      }

      return result;
    },
    [onRewardUnlocked]
  );

  // Goal management
  const addGoal = useCallback((goal: Omit<ReadingGoal, 'id' | 'createdAt'>): ReadingGoal => {
    if (!managerRef.current) throw new Error('Manager not initialized');
    const newGoal = managerRef.current.addGoal(goal);
    setGoals(managerRef.current.getGoals());
    return newGoal;
  }, []);

  const updateGoal = useCallback(
    (goalId: string, updates: Partial<Pick<ReadingGoal, 'target' | 'isActive'>>) => {
      managerRef.current?.updateGoal(goalId, updates);
      setGoals(managerRef.current?.getGoals() || []);
    },
    []
  );

  const removeGoal = useCallback((goalId: string) => {
    managerRef.current?.removeGoal(goalId);
    setGoals(managerRef.current?.getGoals() || []);
  }, []);

  // History
  const getReadingHistory = useCallback((days: number = 30): DailyReading[] => {
    return managerRef.current?.getReadingHistory(days) || [];
  }, []);

  const getDailyReading = useCallback((date: string): DailyReading | null => {
    return managerRef.current?.getDailyReading(date) || null;
  }, []);

  // Get total stats
  const totalStats = managerRef.current?.getTotalStats() || {
    totalMinutes: 0,
    totalPages: 0,
    totalChapters: 0,
    totalVerses: 0,
    uniqueBooksRead: 0,
  };

  // Get unlocked rewards
  const unlockedRewards = managerRef.current?.getUnlockedRewards() || [];

  // Get next milestone
  const nextMilestone = managerRef.current?.getNextMilestone() || null;
  const daysUntilNextMilestone = nextMilestone
    ? nextMilestone.streakDays - state.currentStreak
    : 0;

  // Reset actions
  const resetStreak = useCallback(() => {
    managerRef.current?.resetStreak();
  }, []);

  const clearAllData = useCallback(() => {
    managerRef.current?.clearAllData();
  }, []);

  return {
    // State
    isLoaded: state.isLoaded,
    currentStreak: state.currentStreak,
    longestStreak: state.longestStreak,
    todayMinutes: state.todayMinutes,
    goalProgress: state.goalProgress,

    // Streak data
    streakData,
    nextMilestone,
    daysUntilNextMilestone,

    // Recording
    recordReading,

    // Goals
    addGoal,
    updateGoal,
    removeGoal,
    goals,

    // History
    getReadingHistory,
    getDailyReading,

    // Stats
    totalStats,

    // Rewards
    unlockedRewards,

    // Actions
    resetStreak,
    clearAllData,
  };
}
