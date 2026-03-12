export interface ActionTemplate {
  name: string;
  icon: string;
  category: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  provider: "email" | "google" | "apple";
}

export interface Streak {
  id: string;
  name: string;
  icon: string;
  category: string;
  startDate: string;
  currentStreak: number;
  bestStreak: number;
  lastCheckIn: string | null;
  isActive: boolean;
  createdAt: string;
  archivedAt: string | null;
  checkInDates: string[];
  freezesUsed: string[];
}

export interface NotificationSettings {
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  dangerAlertEnabled: boolean;
  dangerAlertHour: number;
}

export interface EzraState {
  hasCompletedOnboarding: boolean;
  streaks: Streak[];
  settings: NotificationSettings;
  lastCloudReminderAt: string | null;
  user: User | null;
  darkMode: boolean;
}

export interface WeeklyPoint {
  dateKey: string;
  count: number;
}

export interface StreakStats {
  activeCount: number;
  archivedCount: number;
  longestBest: number;
  currentTotal: number;
  checkInsLast30: number;
  completionRate30: number;
  weeklyActivity: WeeklyPoint[];
  monthlyActivity: WeeklyPoint[];
  topRecords: Streak[];
}

export type TabKey = "home" | "stats" | "settings";
