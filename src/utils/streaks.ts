import { ActionTemplate, Streak, StreakStats, WeeklyPoint } from "../types";
import { daysBetweenDateKeys, getLastNDates, shiftDateKey } from "./date";

export const MAX_ACTIVE_STREAKS = 3;

const milestoneMessages: Record<number, string> = {
  7: "Une semaine complete ! La discipline commence ici.",
  21: "3 semaines. L'habitude est en train de prendre racine.",
  30: "Un mois ! Tu es en train de te transformer.",
  66: "66 jours : le seuil psychologique de l'automatisme.",
  100: "Centenaire ! Tu fais partie des rares.",
  365: "Une annee entiere. Ezra est fier de toi."
};

const generateId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const uniqueSortedDates = (dateKeys: string[]): string[] => {
  return [...new Set(dateKeys)].sort();
};

export const activeStreakCount = (streaks: Streak[]): number => {
  return streaks.filter((streak) => streak.isActive).length;
};

export const canCreateStreak = (streaks: Streak[]): boolean => {
  return activeStreakCount(streaks) < MAX_ACTIVE_STREAKS;
};

export const createStreakFromAction = (action: ActionTemplate, todayKey: string): Streak => {
  const nowIso = new Date().toISOString();
  return {
    id: generateId(),
    name: action.name.trim().slice(0, 40),
    icon: action.icon,
    category: action.category,
    startDate: todayKey,
    currentStreak: 0,
    bestStreak: 0,
    lastCheckIn: null,
    isActive: true,
    createdAt: nowIso,
    archivedAt: null,
    checkInDates: [],
    freezesUsed: []
  };
};

/** Returns true if the streak has a freeze token available this week (last 7 days). */
export const hasFreezeAvailable = (streak: Streak, todayKey: string): boolean => {
  const cutoff = shiftDateKey(todayKey, -6); // 7-day window
  const usedThisWeek = streak.freezesUsed.some((d) => d >= cutoff && d <= todayKey);
  return !usedThisWeek;
};

/**
 * Applies a freeze to a broken streak: restores the previous streak count
 * and records the missed date in freezesUsed + checkInDates.
 */
export const applyFreeze = (streak: Streak, todayKey: string): Streak => {
  const missedDate = shiftDateKey(todayKey, -1); // yesterday
  const nextCheckInDates = [...new Set([...streak.checkInDates, missedDate])].sort();
  const nextFreezesUsed = [...new Set([...streak.freezesUsed, missedDate])];
  // Restore streak count = bestStreak (which was the value before breaking)
  const restored = streak.bestStreak > 0 ? streak.bestStreak : 1;
  return {
    ...streak,
    currentStreak: restored,
    checkInDates: nextCheckInDates,
    freezesUsed: nextFreezesUsed
  };
};

export const reconcileStreakForToday = (streak: Streak, todayKey: string): Streak => {
  if (!streak.isActive || !streak.lastCheckIn) {
    return streak;
  }

  const missedDays = daysBetweenDateKeys(streak.lastCheckIn, todayKey);
  if (missedDays > 1 && streak.currentStreak !== 0) {
    // Check if a freeze was already used for the missed day
    const missedDate = shiftDateKey(todayKey, -1);
    if (streak.freezesUsed.includes(missedDate)) {
      return streak; // freeze protected this streak
    }
    return { ...streak, currentStreak: 0 };
  }
  return streak;
};

export const reconcileStreaksForToday = (streaks: Streak[], todayKey: string): Streak[] => {
  return streaks.map((streak) => reconcileStreakForToday(streak, todayKey));
};

/**
 * Returns the streaks that just broke (currentStreak went from > 0 to 0).
 * Call with the before/after arrays from reconcileStreaksForToday.
 */
export const detectBrokenStreaks = (before: Streak[], after: Streak[]): Streak[] => {
  return before.filter(
    (s, i) => s.isActive && s.currentStreak > 0 && (after[i]?.currentStreak ?? 0) === 0
  );
};

export const checkInStreak = (
  streak: Streak,
  todayKey: string
): { streak: Streak; milestone: string | null; changed: boolean } => {
  if (!streak.isActive || streak.lastCheckIn === todayKey) {
    return { streak, milestone: null, changed: false };
  }

  let nextCurrent = 1;
  if (streak.lastCheckIn) {
    const dayDelta = daysBetweenDateKeys(streak.lastCheckIn, todayKey);
    if (dayDelta === 1 && streak.currentStreak > 0) {
      nextCurrent = streak.currentStreak + 1;
    }
  }

  const nextBest = Math.max(streak.bestStreak, nextCurrent);
  const nextCheckInDates = uniqueSortedDates([...streak.checkInDates, todayKey]);

  const nextStreak: Streak = {
    ...streak,
    currentStreak: nextCurrent,
    bestStreak: nextBest,
    lastCheckIn: todayKey,
    checkInDates: nextCheckInDates
  };

  return {
    streak: nextStreak,
    milestone: milestoneMessages[nextCurrent] ?? null,
    changed: true
  };
};

export const getWeeklyCompletion = (streak: Streak, todayKey: string): boolean[] => {
  const last7 = getLastNDates(7, todayKey);
  const set = new Set(streak.checkInDates);
  return last7.map((dateKey) => set.has(dateKey));
};

const getActivityPoints = (streaks: Streak[], todayKey: string, days: number): WeeklyPoint[] => {
  const dates = getLastNDates(days, todayKey);
  return dates.map((dateKey) => {
    const count = streaks.reduce((total, streak) => {
      return total + (streak.checkInDates.includes(dateKey) ? 1 : 0);
    }, 0);
    return { dateKey, count };
  });
};

export const computeStats = (streaks: Streak[], todayKey: string): StreakStats => {
  const active = streaks.filter((streak) => streak.isActive);
  const archived = streaks.filter((streak) => !streak.isActive);
  const topRecords = [...streaks]
    .sort((a, b) => b.bestStreak - a.bestStreak)
    .slice(0, 3);

  const last30Set = new Set(getLastNDates(30, todayKey));
  const checkInsLast30 = active.reduce((total, streak) => {
    const unique = new Set(streak.checkInDates);
    const count = [...unique].filter((dateKey) => last30Set.has(dateKey)).length;
    return total + count;
  }, 0);

  const denominator = active.length * 30;
  const completionRate30 = denominator === 0 ? 0 : checkInsLast30 / denominator;

  return {
    activeCount: active.length,
    archivedCount: archived.length,
    longestBest: streaks.reduce((max, streak) => Math.max(max, streak.bestStreak), 0),
    currentTotal: active.reduce((sum, streak) => sum + streak.currentStreak, 0),
    checkInsLast30,
    completionRate30,
    weeklyActivity: getActivityPoints(active, todayKey, 7),
    monthlyActivity: getActivityPoints(active, todayKey, 30),
    topRecords
  };
};

export const streakIsCheckedToday = (streak: Streak, todayKey: string): boolean => {
  return streak.lastCheckIn === todayKey;
};

export const streakNeedsAttention = (streak: Streak, todayKey: string): boolean => {
  if (!streak.lastCheckIn) {
    return true;
  }
  return daysBetweenDateKeys(streak.lastCheckIn, todayKey) >= 1;
};
