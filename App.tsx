import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as ExpoSplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { BreakModal, BrokenStreak } from "./src/components/BreakModal";
import { CelebrationOverlay } from "./src/components/CelebrationOverlay";
import { ResetPasswordModal } from "./src/components/ResetPasswordModal";
import { TabBar } from "./src/components/TabBar";
import { lightColors } from "./src/constants/theme";
import { ThemeProvider } from "./src/contexts/ThemeContext";
import {
  sendMilestoneNotification,
  sendRecordNotification,
  syncReminderNotifications
} from "./src/services/notifications";
import { DEFAULT_STATE, loadState, saveState } from "./src/storage/persist";
import { HomeScreen } from "./src/screens/HomeScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { StatsScreen } from "./src/screens/StatsScreen";
import { SplashAnimated } from "./src/screens/SplashAnimated";
import { ActionTemplate, EzraState, TabKey, User } from "./src/types";
import { daysBetweenDateKeys, nowDateKey } from "./src/utils/date";
import {
  applyFreeze,
  canCreateStreak,
  checkInStreak,
  createStreakFromAction,
  detectBrokenStreaks,
  hasFreezeAvailable,
  reconcileStreaksForToday
} from "./src/utils/streaks";
import { migrateLocalToCloud, uploadStreaks } from "./src/services/sync";
import { consumeAuthUrl, signOut as authSignOut } from "./src/services/auth";
import { supabase } from "./src/config/supabase";

ExpoSplashScreen.preventAutoHideAsync().catch(() => {});

const hasReconcileDifference = (left: EzraState["streaks"], right: EzraState["streaks"]): boolean => {
  return left.some((streak, index) => streak.currentStreak !== right[index]?.currentStreak);
};

export default function App(): React.ReactElement {
  const [state, setState] = useState<EzraState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const [brokenStreaks, setBrokenStreaks] = useState<BrokenStreak[]>([]);
  const [tab, setTab] = useState<TabKey>("home");
  const [todayKey, setTodayKey] = useState(nowDateKey());
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [resetModalVisible, setResetModalVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadState();
      if (!mounted) {
        return;
      }
      const freshToday = nowDateKey();
      setTodayKey(freshToday);
      const reconciledOnLoad = reconcileStreaksForToday(loaded.streaks, freshToday);
      const brokenOnLoad = detectBrokenStreaks(loaded.streaks, reconciledOnLoad).map((s) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        previousBest: s.bestStreak,
        canFreeze: hasFreezeAvailable(s, freshToday)
      }));
      setState({ ...loaded, streaks: reconciledOnLoad });
      if (brokenOnLoad.length > 0) {
        setBrokenStreaks(brokenOnLoad);
      }
      setLoading(false);
      await ExpoSplashScreen.hideAsync().catch(() => {});
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        setState((previous) => ({ ...previous, user: null }));
        return;
      }

      const supabaseUser = session.user;
      const provider = (supabaseUser.app_metadata?.provider ?? "email") as User["provider"];
      const user: User = {
        id: supabaseUser.id,
        email: supabaseUser.email ?? "",
        displayName: supabaseUser.user_metadata?.full_name ?? supabaseUser.user_metadata?.name ?? null,
        provider: ["email", "google", "apple"].includes(provider) ? provider : "email"
      };

      setState((previous) => {
        const wasLoggedOut = previous.user === null;
        if (wasLoggedOut) {
          void migrateLocalToCloud(user.id, previous.streaks).then((mergedStreaks) => {
            setState((prev) => ({ ...prev, user, streaks: mergedStreaks }));
          });
          return previous;
        }
        return { ...previous, user };
      });
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const clearWebHash = (): void => {
      if (Platform.OS !== "web" || typeof window === "undefined" || !window.location.hash) {
        return;
      }
      window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
    };

    const handleIncomingUrl = async (incomingUrl: string | null): Promise<void> => {
      if (!incomingUrl) {
        return;
      }

      const consumed = await consumeAuthUrl(incomingUrl);
      if (!consumed.handled) {
        return;
      }

      clearWebHash();

      if (consumed.error) {
        if (mounted) {
          Alert.alert("Lien invalide", consumed.error.message);
        }
        return;
      }

      if (consumed.type === "recovery" && mounted) {
        setResetModalVisible(true);
      }
    };

    void Linking.getInitialURL().then((url) => {
      void handleIncomingUrl(url);
    });

    const subscription = Linking.addEventListener("url", (event) => {
      void handleIncomingUrl(event.url);
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const key = nowDateKey();
      setTodayKey((previous) => (previous === key ? previous : key));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }
    setState((previous) => {
      const reconciled = reconcileStreaksForToday(previous.streaks, todayKey);
      const broken = detectBrokenStreaks(previous.streaks, reconciled);
      if (broken.length > 0) {
        setTimeout(() => {
          setBrokenStreaks(
            broken.map((s) => ({
              id: s.id,
              name: s.name,
              icon: s.icon,
              previousBest: s.bestStreak,
              canFreeze: hasFreezeAvailable(s, todayKey)
            }))
          );
        }, 0);
      }
      if (!hasReconcileDifference(previous.streaks, reconciled)) {
        return previous;
      }
      return { ...previous, streaks: reconciled };
    });
  }, [todayKey, loading]);

  useEffect(() => {
    if (loading) {
      return;
    }
    void saveState(state);
  }, [state, loading]);

  useEffect(() => {
    if (loading || !state.user) return;
    void uploadStreaks(state.user.id, state.streaks);
  }, [state.streaks, state.user, loading]);

  useEffect(() => {
    if (loading) {
      return;
    }
    const pendingNames = state.streaks
      .filter((s) => s.isActive && s.lastCheckIn !== todayKey)
      .map((s) => s.name);
    void syncReminderNotifications(state.settings, pendingNames);
  }, [state.settings, state.streaks, loading, todayKey]);

  const addStreak = useCallback(
    (action: ActionTemplate, fromOnboarding = false): void => {
      setState((previous) => {
        if (!canCreateStreak(previous.streaks)) {
          Alert.alert("Limite atteinte", "Tu peux avoir maximum 3 streaks actifs en meme temps.");
          return previous;
        }

        const created = createStreakFromAction(action, todayKey);
        return {
          ...previous,
          hasCompletedOnboarding: fromOnboarding ? true : previous.hasCompletedOnboarding,
          streaks: [created, ...previous.streaks]
        };
      });
    },
    [todayKey]
  );

  const handleCheckIn = useCallback(
    (streakId: string): void => {
      let milestoneMsg: string | null = null;
      let isNewRecord = false;
      let checkedStreakName = "";
      let checkedStreakDays = 0;

      setState((previous) => {
        let changed = false;
        const nextStreaks = previous.streaks.map((streak) => {
          if (streak.id !== streakId) {
            return streak;
          }
          const prevBest = streak.bestStreak;
          const checked = checkInStreak(streak, todayKey);
          if (checked.changed) {
            changed = true;
            milestoneMsg = checked.milestone ?? "Check-in valide.";
            checkedStreakName = streak.name;
            checkedStreakDays = checked.streak.currentStreak;
            if (checked.streak.bestStreak > prevBest) {
              isNewRecord = true;
            }
          }
          return checked.streak;
        });

        if (!changed) {
          return previous;
        }

        return {
          ...previous,
          streaks: nextStreaks
        };
      });

      if (milestoneMsg) {
        setCelebrationMessage(milestoneMsg);
        if (milestoneMsg !== "Check-in valide." && checkedStreakName) {
          void sendMilestoneNotification(checkedStreakName, checkedStreakDays, milestoneMsg);
        }
      }
      if (isNewRecord && checkedStreakName) {
        void sendRecordNotification(checkedStreakName, checkedStreakDays);
      }
    },
    [todayKey]
  );

  const handleArchive = useCallback((streakId: string): void => {
    setState((previous) => ({
      ...previous,
      streaks: previous.streaks.map((streak) =>
        streak.id === streakId
          ? {
              ...streak,
              isActive: false,
              archivedAt: new Date().toISOString()
            }
          : streak
      )
    }));
  }, []);

  const handleRestore = useCallback((streakId: string): void => {
    setState((previous) => {
      if (!canCreateStreak(previous.streaks)) {
        Alert.alert("Impossible", "Archive ou supprime un streak actif avant de restaurer.");
        return previous;
      }
      return {
        ...previous,
        streaks: previous.streaks.map((streak) =>
          streak.id === streakId
            ? {
                ...streak,
                isActive: true,
                archivedAt: null
              }
            : streak
        )
      };
    });
  }, []);

  const handleDelete = useCallback((streakId: string): void => {
    setState((previous) => ({
      ...previous,
      streaks: previous.streaks.filter((streak) => streak.id !== streakId)
    }));
  }, []);

  const handleEditStreak = useCallback((streakId: string, name: string, icon: string): void => {
    setState((previous) => ({
      ...previous,
      streaks: previous.streaks.map((s) =>
        s.id === streakId ? { ...s, name: name.trim().slice(0, 40), icon } : s
      )
    }));
  }, []);

  const handleFreeze = useCallback(
    (streakId: string): void => {
      setState((previous) => ({
        ...previous,
        streaks: previous.streaks.map((s) => (s.id === streakId ? applyFreeze(s, todayKey) : s))
      }));
      setBrokenStreaks((prev) => prev.filter((s) => s.id !== streakId));
    },
    [todayKey]
  );

  const handleSignOut = useCallback(async (): Promise<void> => {
    await authSignOut();
    setState((previous) => ({ ...previous, user: null }));
  }, []);

  const showCloudBanner = useMemo(() => {
    if (state.user) return false;
    if (!state.lastCloudReminderAt) {
      return true;
    }
    return daysBetweenDateKeys(state.lastCloudReminderAt, todayKey) >= 7;
  }, [state.user, state.lastCloudReminderAt, todayKey]);

  const activeScreen = useMemo(() => {
    if (tab === "home") {
      return (
        <HomeScreen
          streaks={state.streaks}
          todayKey={todayKey}
          showCloudBanner={showCloudBanner}
          onDismissCloudBanner={() => setState((previous) => ({ ...previous, lastCloudReminderAt: todayKey }))}
          onAddStreak={(action) => addStreak(action)}
          onCheckIn={handleCheckIn}
          onArchive={handleArchive}
          onEdit={handleEditStreak}
        />
      );
    }
    if (tab === "stats") {
      return <StatsScreen streaks={state.streaks} todayKey={todayKey} />;
    }
    return (
      <SettingsScreen
        settings={state.settings}
        user={state.user}
        darkMode={state.darkMode}
        archivedStreaks={state.streaks.filter((streak) => !streak.isActive)}
        onChangeSettings={(nextSettings) => setState((previous) => ({ ...previous, settings: nextSettings }))}
        onToggleDarkMode={() => setState((previous) => ({ ...previous, darkMode: !previous.darkMode }))}
        onRestore={handleRestore}
        onDelete={handleDelete}
        onSignOut={handleSignOut}
        onUserChanged={(user) => setState((previous) => ({ ...previous, user }))}
      />
    );
  }, [
    tab,
    state,
    todayKey,
    showCloudBanner,
    addStreak,
    handleCheckIn,
    handleArchive,
    handleEditStreak,
    handleRestore,
    handleDelete,
    handleSignOut
  ]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={lightColors.primary} />
      </SafeAreaView>
    );
  }

  const isDark = state.darkMode;
  const statusBarStyle = isDark ? "light" : "dark";
  const bgStyle = { backgroundColor: isDark ? "#0F172A" : "#F9FAFB" };

  const appContent = !state.hasCompletedOnboarding ? (
    <SafeAreaView style={[styles.root, bgStyle]}>
      <StatusBar style={statusBarStyle} />
      <OnboardingScreen onCreateFirstStreak={(action) => addStreak(action, true)} />
    </SafeAreaView>
  ) : (
    <SafeAreaView style={[styles.root, bgStyle]}>
      <StatusBar style={statusBarStyle} />
      <View style={styles.main}>{activeScreen}</View>
      <TabBar selected={tab} onChange={setTab} />
      <CelebrationOverlay message={celebrationMessage} onHidden={() => setCelebrationMessage(null)} />
    </SafeAreaView>
  );

  return (
    <SafeAreaProvider>
      <ThemeProvider isDark={isDark}>
        {appContent}
        <ResetPasswordModal visible={resetModalVisible} onClose={() => setResetModalVisible(false)} />
        {!splashDone && <SplashAnimated onFinish={() => setSplashDone(true)} />}
        {splashDone && (
          <BreakModal
            brokenStreaks={brokenStreaks}
            onDismiss={() => setBrokenStreaks([])}
            onFreeze={handleFreeze}
          />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: lightColors.background
  },
  main: {
    flex: 1
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: lightColors.background
  }
});
