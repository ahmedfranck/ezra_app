import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { updatePassword } from "../services/auth";

interface ResetPasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ResetPasswordModal = ({ visible, onClose }: ResetPasswordModalProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!visible) {
      setPassword("");
      setConfirm("");
      setError(null);
      setSuccess(false);
      setLoading(false);
    }
  }, [visible]);

  const handleSubmit = async (): Promise<void> => {
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caracteres.");
      return;
    }

    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    setError(null);

    const { error: updateError } = await updatePassword(password);
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Reinitialiser le mot de passe</Text>
          <Text style={styles.subtitle}>Definis un nouveau mot de passe pour ton compte.</Text>

          {!success ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Nouveau mot de passe"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!loading}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirmer le mot de passe"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry
                value={confirm}
                onChangeText={setConfirm}
                editable={!loading}
                autoCapitalize="none"
                autoCorrect={false}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Pressable style={[styles.primaryButton, loading && styles.disabled]} onPress={() => void handleSubmit()}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>Mettre a jour</Text>}
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.successText}>Mot de passe mis a jour avec succes.</Text>
              <Pressable style={styles.primaryButton} onPress={onClose}>
                <Text style={styles.primaryText}>Continuer</Text>
              </Pressable>
            </>
          )}

          {!loading ? (
            <Pressable style={styles.secondaryButton} onPress={onClose}>
              <Text style={styles.secondaryText}>Fermer</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(15, 23, 42, 0.55)",
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg
    },
    card: {
      width: "100%",
      maxWidth: 460,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.sm
    },
    title: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "900"
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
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
      fontSize: 16
    },
    errorText: {
      color: "#DC2626",
      fontSize: 13
    },
    successText: {
      color: colors.success,
      fontSize: 14,
      fontWeight: "700"
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm
    },
    primaryText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 15
    },
    secondaryButton: {
      alignItems: "center",
      paddingVertical: spacing.xs
    },
    secondaryText: {
      color: colors.textSecondary,
      textDecorationLine: "underline"
    },
    disabled: {
      opacity: 0.5
    }
  });
