import AsyncStorage from "@react-native-async-storage/async-storage";
import { EzraState, NotificationSettings, Streak, User } from "../types";

const STORAGE_KEY = "ezra.state.v1";

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  dailyReminderEnabled: true,
  dailyReminderTime: "19:30",
  dangerAlertEnabled: true,
  dangerAlertHour: 20
};

export const DEFAULT_STATE: EzraState = {
  hasCompletedOnboarding: false,
  streaks: [],
  settings: DEFAULT_NOTIFICATION_SETTINGS,
  lastCloudReminderAt: null,
  user: null,
  darkMode: false
};

const isValidTime = (value: string): boolean => /^\d{2}:\d{2}$/.test(value);

const normalizeStreak = (item: Partial<Streak>): Streak | null => {
  if (!item.id || !item.name || !item.icon || !item.category || !item.startDate || !item.createdAt) {
    return null;
  }

  return {
    id: item.id,
    name: item.name,
    icon: item.icon,
    category: item.category,
    startDate: item.startDate,
    currentStreak: Number(item.currentStreak ?? 0),
    bestStreak: Number(item.bestStreak ?? 0),
    lastCheckIn: item.lastCheckIn ?? null,
    isActive: Boolean(item.isActive ?? true),
    createdAt: item.createdAt,
    archivedAt: item.archivedAt ?? null,
    checkInDates: Array.isArray(item.checkInDates) ? [...new Set(item.checkInDates)] : [],
    freezesUsed: Array.isArray(item.freezesUsed) ? [...new Set(item.freezesUsed)] : []
  };
};

const mergeSettings = (raw: Partial<NotificationSettings> | undefined): NotificationSettings => {
  if (!raw) {
    return DEFAULT_NOTIFICATION_SETTINGS;
  }
  return {
    dailyReminderEnabled: raw.dailyReminderEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.dailyReminderEnabled,
    dailyReminderTime:
      raw.dailyReminderTime && isValidTime(raw.dailyReminderTime)
        ? raw.dailyReminderTime
        : DEFAULT_NOTIFICATION_SETTINGS.dailyReminderTime,
    dangerAlertEnabled: raw.dangerAlertEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.dangerAlertEnabled,
    dangerAlertHour:
      typeof raw.dangerAlertHour === "number" && raw.dangerAlertHour >= 0 && raw.dangerAlertHour <= 23
        ? raw.dangerAlertHour
        : DEFAULT_NOTIFICATION_SETTINGS.dangerAlertHour
  };
};

const normalizeUser = (raw: unknown): User | null => {
  if (!raw || typeof raw !== "object") return null;
  const u = raw as Partial<User>;
  if (!u.id || !u.email || !u.provider) return null;
  if (!["email", "google", "apple"].includes(u.provider)) return null;
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName ?? null,
    provider: u.provider
  };
};

export const loadState = async (): Promise<EzraState> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<EzraState>;
    const streaks = Array.isArray(parsed.streaks)
      ? parsed.streaks
          .map((entry) => normalizeStreak(entry))
          .filter((entry): entry is Streak => entry !== null)
      : [];

    return {
      hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
      streaks,
      settings: mergeSettings(parsed.settings),
      lastCloudReminderAt: parsed.lastCloudReminderAt ?? null,
      user: normalizeUser(parsed.user),
      darkMode: Boolean(parsed.darkMode ?? false)
    };
  } catch (error) {
    console.warn("Could not load Ezra state:", error);
    return DEFAULT_STATE;
  }
};

export const saveState = async (state: EzraState): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save Ezra state:", error);
  }
};
