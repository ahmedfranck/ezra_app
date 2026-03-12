import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { Streak } from "../types";
import { getWeeklyCompletion, streakIsCheckedToday, streakNeedsAttention } from "../utils/streaks";

interface StreakCardProps {
  streak: Streak;
  todayKey: string;
  onCheckIn: (streakId: string) => void;
  onArchive: (streakId: string) => void;
}

export const StreakCard = ({
  streak,
  todayKey,
  onCheckIn,
  onArchive
}: StreakCardProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const weekly = getWeeklyCompletion(streak, todayKey);
  const checkedToday = streakIsCheckedToday(streak, todayKey);
  const needsAttention = streakNeedsAttention(streak, todayKey) && !checkedToday;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            {streak.icon} {streak.name}
          </Text>
          <Text style={styles.category}>{streak.category}</Text>
        </View>
        {needsAttention ? <Text style={styles.warning}>A valider</Text> : <Text style={styles.ok}>En forme</Text>}
      </View>

      <View style={styles.mainRow}>
        <View style={styles.counterBlock}>
          <Text style={styles.counterValue}>{streak.currentStreak}</Text>
          <Text style={styles.counterLabel}>jours consecutifs</Text>
        </View>
        <View style={styles.metaBlock}>
          <Text style={styles.metaText}>Best: {streak.bestStreak} jours</Text>
          <Text style={styles.metaText}>
            {checkedToday ? "Check-in valide aujourd'hui" : "Pas encore valide aujourd'hui"}
          </Text>
        </View>
      </View>

      <View style={styles.weekRow}>
        {weekly.map((done, index) => (
          <View key={`${streak.id}-week-${index}`} style={[styles.weekDot, done && styles.weekDotDone]} />
        ))}
      </View>

      <View style={styles.actionRow}>
        <Pressable
          onPress={() => onCheckIn(streak.id)}
          disabled={checkedToday}
          style={[styles.primaryButton, checkedToday && styles.buttonDisabled]}
        >
          <Text style={styles.primaryButtonText}>{checkedToday ? "Fait aujourd'hui" : "Valider aujourd'hui"}</Text>
        </Pressable>
        <Pressable onPress={() => onArchive(streak.id)} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Archiver</Text>
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.md
    },
    header: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginBottom: spacing.sm
    },
    title: {
      color: colors.textPrimary,
      fontWeight: "800",
      fontSize: 18
    },
    category: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 3
    },
    warning: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: "700",
      backgroundColor: "#FFFBEB",
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4
    },
    ok: {
      color: colors.success,
      fontSize: 12,
      fontWeight: "700",
      backgroundColor: "#ECFDF5",
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4
    },
    mainRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginBottom: spacing.md
    },
    counterBlock: {
      minWidth: 96,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.muted,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm
    },
    counterValue: {
      color: colors.primary,
      fontSize: 32,
      fontWeight: "900",
      lineHeight: 38
    },
    counterLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600"
    },
    metaBlock: {
      flex: 1,
      gap: spacing.xs
    },
    metaText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "600"
    },
    weekRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: spacing.md
    },
    weekDot: {
      width: 16,
      height: 16,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: "#FFFFFF"
    },
    weekDotDone: {
      borderColor: colors.success,
      backgroundColor: colors.success
    },
    actionRow: {
      flexDirection: "row",
      gap: spacing.sm
    },
    primaryButton: {
      flex: 1,
      borderRadius: radius.md,
      backgroundColor: colors.success,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.sm
    },
    buttonDisabled: {
      opacity: 0.45
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 14
    },
    secondaryButton: {
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.md
    },
    secondaryButtonText: {
      color: colors.textSecondary,
      fontWeight: "700"
    }
  });
