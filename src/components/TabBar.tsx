import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { TabKey } from "../types";

interface TabBarProps {
  selected: TabKey;
  onChange: (tab: TabKey) => void;
}

const tabs: { key: TabKey; label: string; icon: string }[] = [
  { key: "home", label: "Accueil", icon: "🏠" },
  { key: "stats", label: "Stats", icon: "📊" },
  { key: "settings", label: "Parametres", icon: "⚙️" }
];

export const TabBar = ({ selected, onChange }: TabBarProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = tab.key === selected;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={[styles.tabButton, active && styles.tabButtonActive]}
          >
            <Text style={styles.icon}>{tab.icon}</Text>
            <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xs,
      marginHorizontal: spacing.md,
      marginVertical: spacing.sm
    },
    tabButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.sm,
      borderRadius: radius.md
    },
    tabButtonActive: {
      backgroundColor: colors.muted
    },
    icon: {
      fontSize: 18,
      marginBottom: 2
    },
    label: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: "600"
    },
    labelActive: {
      color: colors.primary
    }
  });
