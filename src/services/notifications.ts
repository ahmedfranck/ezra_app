import * as Notifications from "expo-notifications";
import { NotificationSettings } from "../types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

const parseTime = (value: string): { hour: number; minute: number } => {
  const [hourString, minuteString] = value.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);
  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return { hour: 19, minute: 30 };
  }
  const safeHour = Math.max(0, Math.min(23, hour));
  const safeMinute = Math.max(0, Math.min(59, minute));
  return { hour: safeHour, minute: safeMinute };
};

const ensurePermission = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === "granted";
};

export const syncReminderNotifications = async (
  settings: NotificationSettings,
  pendingStreakNames: string[] = []
): Promise<void> => {
  try {
    const allowed = await ensurePermission();
    if (!allowed) {
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();

    // Tous les streaks ont déjà été validés aujourd'hui — aucun rappel nécessaire
    if (pendingStreakNames.length === 0) {
      return;
    }

    if (settings.dailyReminderEnabled) {
      const { hour, minute } = parseTime(settings.dailyReminderTime);
      const body =
        pendingStreakNames.length === 1
          ? `N'oublie pas ton streak ${pendingStreakNames[0]} aujourd'hui !`
          : "N'oublie pas tes streaks aujourd'hui !";

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Ezra",
          body
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute
        }
      });
    }

    if (settings.dangerAlertEnabled) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Ezra",
          body: "Tu n'as pas encore valide ton streak. Il reste quelques heures !"
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: settings.dangerAlertHour,
          minute: 0
        }
      });
    }
  } catch (error) {
    console.warn("Could not schedule notifications:", error);
  }
};

export const sendMilestoneNotification = async (
  streakName: string,
  days: number,
  message: string
): Promise<void> => {
  try {
    const allowed = await ensurePermission();
    if (!allowed) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${days} jours sur ${streakName} !`,
        body: message
      },
      trigger: null
    });
  } catch (error) {
    console.warn("Could not send milestone notification:", error);
  }
};

export const sendRecordNotification = async (streakName: string, days: number): Promise<void> => {
  try {
    const allowed = await ensurePermission();
    if (!allowed) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Nouveau record !",
        body: `${days} jours consecutifs sur ${streakName} !`
      },
      trigger: null
    });
  } catch (error) {
    console.warn("Could not send record notification:", error);
  }
};
