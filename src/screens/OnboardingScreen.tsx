import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ActionPicker } from "../components/ActionPicker";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { ActionTemplate } from "../types";

interface OnboardingScreenProps {
  onCreateFirstStreak: (action: ActionTemplate) => void;
}

export const OnboardingScreen = ({
  onCreateFirstStreak
}: OnboardingScreenProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [pickerVisible, setPickerVisible] = useState(false);

  return (
    <View style={styles.root}>
      <View style={styles.heroCard}>
        <Text style={styles.brand}>EZRA</Text>
        <Text style={styles.title}>Rendre la regularite accessible, une journee a la fois.</Text>
        <Text style={styles.subtitle}>
          Sans compte. Sans friction. Commence ton premier streak en moins de 60 secondes.
        </Text>

        <Pressable style={styles.ctaButton} onPress={() => setPickerVisible(true)}>
          <Text style={styles.ctaText}>Commencer maintenant</Text>
        </Pressable>

        <Text style={styles.hint}>Ton premier streak apparait avant toute demande de compte.</Text>
      </View>

      <ActionPicker
        visible={pickerVisible}
        title="Choisis ton premier streak"
        onClose={() => setPickerVisible(false)}
        onSelect={(action) => {
          setPickerVisible(false);
          onCreateFirstStreak(action);
        }}
      />
    </View>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg
    },
    heroCard: {
      width: "100%",
      maxWidth: 460,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg
    },
    brand: {
      color: colors.primary,
      fontSize: 30,
      fontWeight: "900",
      letterSpacing: 1.8,
      marginBottom: spacing.sm
    },
    title: {
      color: colors.textPrimary,
      fontSize: 26,
      fontWeight: "900",
      lineHeight: 32,
      marginBottom: spacing.sm
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 16,
      lineHeight: 22,
      marginBottom: spacing.lg
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      alignItems: "center",
      marginBottom: spacing.sm
    },
    ctaText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "800"
    },
    hint: {
      color: colors.textSecondary,
      fontSize: 13
    }
  });
