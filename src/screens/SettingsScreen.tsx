import React, { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { NotificationSettings, Streak, User } from "../types";
import { AuthScreen } from "./AuthScreen";

interface SettingsScreenProps {
  settings: NotificationSettings;
  user: User | null;
  archivedStreaks: Streak[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onChangeSettings: (settings: NotificationSettings) => void;
  onRestore: (streakId: string) => void;
  onDelete: (streakId: string) => void;
  onSignOut: () => Promise<void>;
  onUserChanged: (user: User) => void;
}

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const SettingsScreen = ({
  settings,
  user,
  archivedStreaks,
  darkMode,
  onToggleDarkMode,
  onChangeSettings,
  onRestore,
  onDelete,
  onSignOut,
  onUserChanged: _onUserChanged
}: SettingsScreenProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [timeValue, setTimeValue] = useState(settings.dailyReminderTime);
  const [showAuth, setShowAuth] = useState(false);

  const update = (partial: Partial<NotificationSettings>): void => {
    onChangeSettings({
      ...settings,
      ...partial
    });
  };

  const commitTime = (): void => {
    if (!timeRegex.test(timeValue)) {
      setTimeValue(settings.dailyReminderTime);
      return;
    }
    update({ dailyReminderTime: timeValue });
  };

  const onAskDelete = (streak: Streak): void => {
    Alert.alert("Supprimer ce streak archive ?", `${streak.icon} ${streak.name}`, [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => onDelete(streak.id) }
    ]);
  };

  const onAskSignOut = (): void => {
    Alert.alert("Se deconnecter ?", "Tes donnees locales sont conservees.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se deconnecter", style: "destructive", onPress: () => void onSignOut() }
    ]);
  };

  return (
    <>
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Parametres</Text>
        <Text style={styles.subtitle}>Notifications, compte, streaks archives.</Text>

        {/* Apparence */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Apparence</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Mode sombre</Text>
              <Text style={styles.description}>Bascule entre le theme clair et le theme sombre.</Text>
            </View>
            <Switch value={darkMode} onValueChange={onToggleDarkMode} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Rappel quotidien</Text>
              <Text style={styles.description}>Notification chaque jour a l'heure choisie.</Text>
            </View>
            <Switch value={settings.dailyReminderEnabled} onValueChange={(value) => update({ dailyReminderEnabled: value })} />
          </View>

          <Text style={styles.label}>Heure du rappel (HH:MM)</Text>
          <TextInput
            value={timeValue}
            onChangeText={setTimeValue}
            onEndEditing={commitTime}
            style={styles.input}
            keyboardType="numbers-and-punctuation"
            placeholder="19:30"
            maxLength={5}
          />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Alerte de danger</Text>
              <Text style={styles.description}>A partir de 20h par defaut.</Text>
            </View>
            <Switch value={settings.dangerAlertEnabled} onValueChange={(value) => update({ dangerAlertEnabled: value })} />
          </View>

          <View style={styles.hourRow}>
            <Text style={styles.label}>Heure alerte: {settings.dangerAlertHour}:00</Text>
            <View style={styles.hourButtons}>
              <Pressable
                style={styles.hourButton}
                onPress={() => update({ dangerAlertHour: Math.max(0, settings.dangerAlertHour - 1) })}
              >
                <Text style={styles.hourButtonText}>-</Text>
              </Pressable>
              <Pressable
                style={styles.hourButton}
                onPress={() => update({ dangerAlertHour: Math.min(23, settings.dangerAlertHour + 1) })}
              >
                <Text style={styles.hourButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Compte</Text>
          {user ? (
            <>
              <View style={styles.cloudBadge}>
                <Text style={styles.cloudBadgeText}>☁️ Donnees sauvegardees dans le cloud</Text>
              </View>
              <View style={styles.userRow}>
                <View>
                  <Text style={styles.label}>{user.displayName ?? user.email}</Text>
                  {user.displayName ? <Text style={styles.description}>{user.email}</Text> : null}
                  <Text style={styles.description}>
                    Connecte via {user.provider === "email" ? "Email" : user.provider === "google" ? "Google" : "Apple"}
                  </Text>
                </View>
              </View>
              <Pressable style={styles.outlineButton} onPress={onAskSignOut}>
                <Text style={styles.outlineButtonText}>Se deconnecter</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.description}>
                Cree un compte pour sauvegarder tes streaks dans le cloud et les retrouver sur tous tes appareils.
              </Text>
              <Pressable style={styles.primaryButton} onPress={() => setShowAuth(true)}>
                <Text style={styles.primaryButtonText}>Creer un compte / Se connecter</Text>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Streaks archives</Text>
          {archivedStreaks.length === 0 ? (
            <Text style={styles.description}>Aucun streak archive.</Text>
          ) : (
            archivedStreaks.map((streak) => (
              <View key={streak.id} style={styles.archiveRow}>
                <Text style={styles.archiveName}>
                  {streak.icon} {streak.name}
                </Text>
                <View style={styles.archiveActions}>
                  <Pressable style={styles.restoreButton} onPress={() => onRestore(streak.id)}>
                    <Text style={styles.restoreText}>Restaurer</Text>
                  </Pressable>
                  <Pressable style={styles.deleteButton} onPress={() => onAskDelete(streak)}>
                    <Text style={styles.deleteText}>Supprimer</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={showAuth} animationType="slide" presentationStyle="pageSheet">
        <AuthScreen onDismiss={() => setShowAuth(false)} />
      </Modal>
    </>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background
    },
    content: {
      padding: spacing.md,
      paddingBottom: spacing.xl
    },
    title: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: "900"
    },
    subtitle: {
      color: colors.textSecondary,
      marginBottom: spacing.md,
      marginTop: 2
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.md,
      gap: spacing.sm
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800"
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm
    },
    rowText: {
      flex: 1
    },
    label: {
      color: colors.textPrimary,
      fontWeight: "700"
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      backgroundColor: colors.background,
      color: colors.textPrimary
    },
    hourRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: spacing.xs
    },
    hourButtons: {
      flexDirection: "row",
      gap: spacing.xs
    },
    hourButton: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background
    },
    hourButtonText: {
      color: colors.textPrimary,
      fontSize: 20,
      lineHeight: 22,
      fontWeight: "700"
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontWeight: "800"
    },
    outlineButton: {
      borderWidth: 1,
      borderColor: "#FCA5A5",
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    outlineButtonText: {
      color: "#DC2626",
      fontWeight: "700"
    },
    cloudBadge: {
      backgroundColor: "#ECFDF5",
      borderRadius: radius.sm,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm,
      alignSelf: "flex-start"
    },
    cloudBadgeText: {
      color: colors.success,
      fontWeight: "700",
      fontSize: 13
    },
    userRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm
    },
    archiveRow: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: spacing.sm
    },
    archiveName: {
      color: colors.textPrimary,
      fontWeight: "700",
      marginBottom: spacing.xs
    },
    archiveActions: {
      flexDirection: "row",
      gap: spacing.sm
    },
    restoreButton: {
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.success,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm
    },
    restoreText: {
      color: colors.success,
      fontWeight: "700"
    },
    deleteButton: {
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: "#FCA5A5",
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm
    },
    deleteText: {
      color: "#DC2626",
      fontWeight: "700"
    }
  });
