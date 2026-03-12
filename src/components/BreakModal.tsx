import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

export interface BrokenStreak {
  id: string;
  name: string;
  icon: string;
  previousBest: number;
  canFreeze: boolean;
}

interface Props {
  brokenStreaks: BrokenStreak[];
  onDismiss: () => void;
  onFreeze: (streakId: string) => void;
}

export const BreakModal = ({ brokenStreaks, onDismiss, onFreeze }: Props): React.ReactElement | null => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  if (brokenStreaks.length === 0) return null;

  const isSingle = brokenStreaks.length === 1;
  const streak = brokenStreaks[0];
  const anyCanFreeze = brokenStreaks.some((s) => s.canFreeze);

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Icon */}
          <View style={styles.iconCircle}>
            <Text style={styles.iconEmoji}>💙</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isSingle
              ? `Ton streak "${streak.icon} ${streak.name}" s'est arrêté`
              : `${brokenStreaks.length} streaks se sont arrêtés`}
          </Text>

          {/* Encouragement */}
          <Text style={styles.message}>
            {"Un jour de pause ne définit pas ton parcours.\n"}
            {"Chaque grand streak a commencé par un premier jour."}
          </Text>

          {/* Streak list with freeze buttons (multi-break) */}
          {!isSingle &&
            brokenStreaks.map((s) => (
              <View key={s.id} style={styles.streakRow}>
                <Text style={styles.streakIcon}>{s.icon}</Text>
                <View style={styles.streakInfo}>
                  <Text style={styles.streakName}>{s.name}</Text>
                  {s.previousBest > 0 && (
                    <Text style={styles.streakBest}>Record : {s.previousBest} jours</Text>
                  )}
                </View>
                {s.canFreeze && (
                  <Pressable style={styles.freezeButton} onPress={() => onFreeze(s.id)}>
                    <Text style={styles.freezeText}>❄️ Freeze</Text>
                  </Pressable>
                )}
              </View>
            ))}

          {/* Best record (single) */}
          {isSingle && streak.previousBest > 0 && (
            <View style={styles.recordBadge}>
              <Text style={styles.recordText}>🏆 Ton record : {streak.previousBest} jours</Text>
            </View>
          )}

          {/* Freeze button (single streak) */}
          {isSingle && streak.canFreeze && (
            <Pressable
              style={styles.freezeButtonLarge}
              onPress={() => {
                onFreeze(streak.id);
                onDismiss();
              }}
            >
              <Text style={styles.freezeButtonLargeText}>❄️ Utiliser mon Freeze</Text>
              <Text style={styles.freezeButtonLargeSubtext}>1 joker disponible cette semaine</Text>
            </Pressable>
          )}

          {/* Show freeze info if no freeze available */}
          {isSingle && !streak.canFreeze && streak.previousBest > 2 && (
            <View style={styles.noFreezeNote}>
              <Text style={styles.noFreezeText}>❄️ Freeze déjà utilisé cette semaine</Text>
            </View>
          )}

          {/* CTA */}
          <Pressable
            style={[styles.ctaButton, anyCanFreeze && isSingle && styles.ctaButtonSecondary]}
            onPress={onDismiss}
          >
            <Text style={[styles.ctaText, anyCanFreeze && isSingle && styles.ctaTextSecondary]}>
              Je reparts ! 🔥
            </Text>
          </Pressable>

          <Text style={styles.hint}>Tu peux valider ton check-in dès maintenant.</Text>
        </View>
      </View>
    </Modal>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.45)",
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg
    },
    card: {
      width: "100%",
      maxWidth: 400,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.lg,
      alignItems: "center"
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: radius.pill,
      backgroundColor: "#EFF6FF",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.md
    },
    iconEmoji: { fontSize: 30 },
    title: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
      textAlign: "center",
      lineHeight: 26,
      marginBottom: spacing.sm
    },
    message: {
      color: colors.textSecondary,
      fontSize: 15,
      textAlign: "center",
      lineHeight: 22,
      marginBottom: spacing.md
    },
    streakRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingVertical: spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      width: "100%"
    },
    streakIcon: { fontSize: 22 },
    streakInfo: { flex: 1 },
    streakName: { color: colors.textPrimary, fontWeight: "700", fontSize: 15 },
    streakBest: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
    freezeButton: {
      backgroundColor: "#EFF6FF",
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4
    },
    freezeText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
    recordBadge: {
      backgroundColor: "#FFFBEB",
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      marginBottom: spacing.sm,
      width: "100%",
      alignItems: "center"
    },
    recordText: { color: colors.danger, fontWeight: "700", fontSize: 15 },
    freezeButtonLarge: {
      backgroundColor: "#EFF6FF",
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      width: "100%",
      alignItems: "center",
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: "#BFDBFE"
    },
    freezeButtonLargeText: { color: colors.primary, fontWeight: "800", fontSize: 15 },
    freezeButtonLargeSubtext: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    noFreezeNote: {
      backgroundColor: "#F3F4F6",
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      width: "100%",
      alignItems: "center",
      marginBottom: spacing.sm
    },
    noFreezeText: { color: colors.textSecondary, fontSize: 13 },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      marginTop: spacing.xs,
      width: "100%",
      alignItems: "center"
    },
    ctaButtonSecondary: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: colors.border
    },
    ctaText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
    ctaTextSecondary: { color: colors.textSecondary },
    hint: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: spacing.sm,
      textAlign: "center"
    }
  });
