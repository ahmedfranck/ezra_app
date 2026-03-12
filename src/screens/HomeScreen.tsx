import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ActionPicker } from "../components/ActionPicker";
import { StreakCard } from "../components/StreakCard";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { ActionTemplate, Streak } from "../types";
import { MAX_ACTIVE_STREAKS } from "../utils/streaks";

interface HomeScreenProps {
  streaks: Streak[];
  todayKey: string;
  showCloudBanner: boolean;
  onDismissCloudBanner: () => void;
  onAddStreak: (action: ActionTemplate) => void;
  onCheckIn: (streakId: string) => void;
  onArchive: (streakId: string) => void;
  onEdit: (streakId: string, name: string, icon: string) => void;
}

export const HomeScreen = ({
  streaks,
  todayKey,
  showCloudBanner,
  onDismissCloudBanner,
  onAddStreak,
  onCheckIn,
  onArchive,
  onEdit
}: HomeScreenProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [pickerVisible, setPickerVisible] = useState(false);

  const activeStreaks = useMemo(
    () => streaks.filter((streak) => streak.isActive).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [streaks]
  );

  const canAddMore = activeStreaks.length < MAX_ACTIVE_STREAKS;

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Aujourd'hui</Text>
          <Text style={styles.subtitle}>
            {activeStreaks.length} streak{activeStreaks.length > 1 ? "s" : ""} actif
            {activeStreaks.length > 1 ? "s" : ""}
          </Text>
        </View>
        <Pressable
          style={[styles.addButton, !canAddMore && styles.addButtonDisabled]}
          disabled={!canAddMore}
          onPress={() => setPickerVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Ajouter</Text>
        </Pressable>
      </View>

      {!canAddMore ? (
        <View style={styles.limitBox}>
          <Text style={styles.limitText}>
            Limite atteinte (3 streaks actifs max). Archive un streak pour en ajouter un nouveau.
          </Text>
        </View>
      ) : null}

      {showCloudBanner ? (
        <View style={styles.cloudBanner}>
          <Text style={styles.cloudText}>
            Tes donnees sont locales pour l'instant. Cree un compte plus tard pour les sauvegarder dans le cloud.
          </Text>
          <Pressable onPress={onDismissCloudBanner}>
            <Text style={styles.cloudDismiss}>Compris</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeStreaks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aucun streak actif</Text>
            <Text style={styles.emptyText}>Commence avec une action simple et valide-la chaque jour.</Text>
            <Pressable style={styles.primaryCta} onPress={() => setPickerVisible(true)}>
              <Text style={styles.primaryCtaText}>Creer un streak</Text>
            </Pressable>
          </View>
        ) : (
          activeStreaks.map((streak) => (
            <StreakCard
              key={streak.id}
              streak={streak}
              todayKey={todayKey}
              onCheckIn={onCheckIn}
              onArchive={onArchive}
              onEdit={onEdit}
            />
          ))
        )}
      </ScrollView>

      <ActionPicker
        visible={pickerVisible}
        title="Ajouter un streak"
        onClose={() => setPickerVisible(false)}
        onSelect={(action) => {
          setPickerVisible(false);
          onAddStreak(action);
        }}
      />
    </View>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm
    },
    title: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: "900"
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 2
    },
    addButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md
    },
    addButtonDisabled: {
      opacity: 0.4
    },
    addButtonText: {
      color: "#FFFFFF",
      fontWeight: "800"
    },
    limitBox: {
      marginHorizontal: spacing.md,
      marginTop: spacing.sm,
      backgroundColor: "#FFFBEB",
      borderColor: "#FDE68A",
      borderWidth: 1,
      borderRadius: radius.md,
      padding: spacing.sm
    },
    limitText: {
      color: colors.danger,
      fontWeight: "700",
      fontSize: 13
    },
    cloudBanner: {
      marginHorizontal: spacing.md,
      marginTop: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: "#EEF6FF",
      padding: spacing.sm
    },
    cloudText: {
      color: colors.textPrimary,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: spacing.xs
    },
    cloudDismiss: {
      color: colors.primary,
      fontWeight: "700"
    },
    scrollContent: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl
    },
    emptyState: {
      marginTop: spacing.xl,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      alignItems: "center"
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
      marginBottom: spacing.xs
    },
    emptyText: {
      color: colors.textSecondary,
      textAlign: "center",
      marginBottom: spacing.md
    },
    primaryCta: {
      borderRadius: radius.md,
      backgroundColor: colors.primary,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg
    },
    primaryCtaText: {
      color: "#FFFFFF",
      fontWeight: "800"
    }
  });
