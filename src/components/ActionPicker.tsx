import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { ACTION_CATEGORIES, CUSTOM_EMOJIS } from "../constants/actions";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { ActionTemplate } from "../types";

interface ActionPickerProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSelect: (action: ActionTemplate) => void;
}

export const ActionPicker = ({
  visible,
  title,
  onClose,
  onSelect
}: ActionPickerProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customEmoji, setCustomEmoji] = useState(CUSTOM_EMOJIS[0]);

  const canSubmitCustom = useMemo(() => customName.trim().length > 0, [customName]);

  const handleSelect = (action: ActionTemplate): void => {
    onSelect(action);
    setCustomMode(false);
    setCustomName("");
    setCustomEmoji(CUSTOM_EMOJIS[0]);
  };

  const submitCustom = (): void => {
    if (!canSubmitCustom) {
      return;
    }

    handleSelect({
      name: customName.trim().slice(0, 40),
      icon: customEmoji,
      category: "Personnalise"
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>Fermer</Text>
          </Pressable>
        </View>

        <View style={styles.modeRow}>
          <Pressable
            style={[styles.modeButton, !customMode && styles.modeButtonActive]}
            onPress={() => setCustomMode(false)}
          >
            <Text style={[styles.modeLabel, !customMode && styles.modeLabelActive]}>Bibliotheque</Text>
          </Pressable>
          <Pressable
            style={[styles.modeButton, customMode && styles.modeButtonActive]}
            onPress={() => setCustomMode(true)}
          >
            <Text style={[styles.modeLabel, customMode && styles.modeLabelActive]}>Personnaliser</Text>
          </Pressable>
        </View>

        {customMode ? (
          <ScrollView contentContainerStyle={styles.customContainer}>
            <Text style={styles.inputLabel}>Nom de l'action (40 caracteres max)</Text>
            <TextInput
              value={customName}
              onChangeText={(value) => setCustomName(value.slice(0, 40))}
              placeholder="Ex: Lire 10 pages"
              style={styles.input}
              maxLength={40}
            />

            <Text style={styles.inputLabel}>Choisis un emoji</Text>
            <View style={styles.emojiGrid}>
              {CUSTOM_EMOJIS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => setCustomEmoji(emoji)}
                  style={[styles.emojiCell, customEmoji === emoji && styles.emojiCellActive]}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={submitCustom}
              style={[styles.submitButton, !canSubmitCustom && styles.submitButtonDisabled]}
              disabled={!canSubmitCustom}
            >
              <Text style={styles.submitText}>Creer ce streak</Text>
            </Pressable>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.sectionContainer}>
            {ACTION_CATEGORIES.map((section) => (
              <View key={section.category} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.category}</Text>
                <View style={styles.actionWrap}>
                  {section.actions.map((action) => (
                    <Pressable
                      key={`${section.category}-${action.name}`}
                      style={styles.actionChip}
                      onPress={() => handleSelect(action)}
                    >
                      <Text style={styles.actionIcon}>{action.icon}</Text>
                      <Text style={styles.actionName}>{action.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: spacing.xl
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.md,
      marginBottom: spacing.sm
    },
    title: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800"
    },
    closeButton: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm
    },
    closeText: {
      color: colors.primary,
      fontWeight: "700"
    },
    modeRow: {
      flexDirection: "row",
      marginHorizontal: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.pill,
      overflow: "hidden",
      backgroundColor: colors.card
    },
    modeButton: {
      flex: 1,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    modeButtonActive: {
      backgroundColor: colors.muted
    },
    modeLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: "600"
    },
    modeLabelActive: {
      color: colors.primary
    },
    sectionContainer: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl
    },
    section: {
      marginBottom: spacing.lg
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.textPrimary,
      marginBottom: spacing.sm
    },
    actionWrap: {
      gap: spacing.sm
    },
    actionChip: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md
    },
    actionIcon: {
      fontSize: 19,
      marginRight: spacing.sm
    },
    actionName: {
      flex: 1,
      fontSize: 15,
      color: colors.textPrimary,
      fontWeight: "600"
    },
    customContainer: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl
    },
    inputLabel: {
      color: colors.textPrimary,
      fontWeight: "700",
      marginBottom: spacing.sm,
      marginTop: spacing.md
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      fontSize: 16,
      color: colors.textPrimary
    },
    emojiGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm
    },
    emojiCell: {
      width: 52,
      height: 52,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.card
    },
    emojiCellActive: {
      borderColor: colors.primary,
      backgroundColor: colors.muted
    },
    emojiText: {
      fontSize: 22
    },
    submitButton: {
      marginTop: spacing.lg,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    submitButtonDisabled: {
      opacity: 0.45
    },
    submitText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "700"
    }
  });
