import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { CUSTOM_EMOJIS } from "../constants/actions";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { Streak } from "../types";
import { getWeeklyCompletion, streakIsCheckedToday, streakNeedsAttention } from "../utils/streaks";

interface StreakCardProps {
  streak: Streak;
  todayKey: string;
  onCheckIn: (streakId: string) => void;
  onArchive: (streakId: string) => void;
  onEdit: (streakId: string, name: string, icon: string) => void;
}

export const StreakCard = ({
  streak,
  todayKey,
  onCheckIn,
  onArchive,
  onEdit
}: StreakCardProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const weekly = getWeeklyCompletion(streak, todayKey);
  const checkedToday = streakIsCheckedToday(streak, todayKey);
  const needsAttention = streakNeedsAttention(streak, todayKey) && !checkedToday;

  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState(streak.name);
  const [editIcon, setEditIcon] = useState(streak.icon);

  const openEdit = (): void => {
    setEditName(streak.name);
    setEditIcon(streak.icon);
    setEditVisible(true);
  };

  const saveEdit = (): void => {
    if (editName.trim().length === 0) return;
    onEdit(streak.id, editName, editIcon);
    setEditVisible(false);
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>
              {streak.icon} {streak.name}
            </Text>
            <Text style={styles.category}>{streak.category}</Text>
          </View>
          <View style={styles.headerRight}>
            {needsAttention ? <Text style={styles.warning}>A valider</Text> : <Text style={styles.ok}>En forme</Text>}
            <Pressable onPress={openEdit} style={styles.editButton}>
              <Text style={styles.editButtonText}>✏️</Text>
            </Pressable>
          </View>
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

      {/* Modal d'édition */}
      <Modal visible={editVisible} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Modifier le streak</Text>

            <Text style={styles.inputLabel}>Nom</Text>
            <TextInput
              value={editName}
              onChangeText={(v) => setEditName(v.slice(0, 40))}
              style={styles.input}
              placeholder="Nom du streak"
              placeholderTextColor={colors.textSecondary}
              maxLength={40}
              autoFocus
            />

            <Text style={styles.inputLabel}>Emoji</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiScroll}>
              <View style={styles.emojiRow}>
                {CUSTOM_EMOJIS.map((emoji) => (
                  <Pressable
                    key={emoji}
                    onPress={() => setEditIcon(emoji)}
                    style={[styles.emojiCell, editIcon === emoji && styles.emojiCellActive]}
                  >
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setEditVisible(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </Pressable>
              <Pressable
                style={[styles.saveButton, editName.trim().length === 0 && styles.saveButtonDisabled]}
                onPress={saveEdit}
                disabled={editName.trim().length === 0}
              >
                <Text style={styles.saveText}>Enregistrer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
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
    headerLeft: {
      flex: 1
    },
    headerRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs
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
    editButton: {
      paddingHorizontal: spacing.xs,
      paddingVertical: 2,
      marginLeft: spacing.xs
    },
    editButtonText: {
      fontSize: 16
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
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.45)",
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg
    },
    modalCard: {
      width: "100%",
      maxWidth: 400,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.lg
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
      marginBottom: spacing.md
    },
    inputLabel: {
      color: colors.textPrimary,
      fontWeight: "700",
      marginBottom: spacing.xs
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.background,
      color: colors.textPrimary,
      fontSize: 16,
      marginBottom: spacing.md
    },
    emojiScroll: {
      marginBottom: spacing.md
    },
    emojiRow: {
      flexDirection: "row",
      gap: spacing.xs
    },
    emojiCell: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background
    },
    emojiCellActive: {
      borderColor: colors.primary,
      backgroundColor: colors.muted
    },
    emojiText: {
      fontSize: 22
    },
    modalActions: {
      flexDirection: "row",
      gap: spacing.sm,
      marginTop: spacing.xs
    },
    cancelButton: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    cancelText: {
      color: colors.textSecondary,
      fontWeight: "700"
    },
    saveButton: {
      flex: 1,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    saveButtonDisabled: {
      opacity: 0.45
    },
    saveText: {
      color: "#FFFFFF",
      fontWeight: "800"
    }
  });
