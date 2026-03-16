import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import {
  isAppleSignInAvailable,
  sendPasswordResetEmail,
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail
} from "../services/auth";

interface AuthScreenProps {
  onDismiss: () => void;
}

type Mode = "login" | "signup";

export const AuthScreen = ({ onDismiss }: AuthScreenProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  useEffect(() => {
    isAppleSignInAvailable().then(setAppleAvailable);
  }, []);

  const handleEmailAuth = async (): Promise<void> => {
    if (!email.trim() || !password.trim()) {
      setError("Email et mot de passe requis.");
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    if (mode === "signup") {
      const { error: authError, needsConfirmation } = await signUpWithEmail(email.trim(), password);
      setLoading(false);
      if (authError) {
        setError(authError.message);
      } else if (needsConfirmation) {
        setConfirmationSent(true);
      } else {
        onDismiss();
      }
    } else {
      const { error: authError } = await signInWithEmail(email.trim(), password);
      setLoading(false);
      if (authError) {
        setError(authError.message);
      } else {
        onDismiss();
      }
    }
  };

  const handleForgotPassword = async (): Promise<void> => {
    if (!email.trim()) {
      setError("Renseigne d'abord ton email pour recevoir le lien de reinitialisation.");
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    const { error: resetError } = await sendPasswordResetEmail(email.trim());
    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setInfo("Lien de reinitialisation envoye. Verifie ta boite email.");
  };

  const handleGoogle = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    setInfo(null);
    const { error: authError } = await signInWithGoogle();
    setLoading(false);
    if (authError) {
      setError(authError.message);
    } else {
      onDismiss();
    }
  };

  const handleApple = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    setInfo(null);
    const { error: authError } = await signInWithApple();
    setLoading(false);
    if (authError) {
      setError(authError.message);
    } else {
      onDismiss();
    }
  };

  if (confirmationSent) {
    return (
      <View style={styles.confirmRoot}>
        <Text style={styles.confirmEmoji}>Email</Text>
        <Text style={styles.confirmTitle}>Verifie ton email</Text>
        <Text style={styles.confirmText}>
          Un lien de confirmation a ete envoye a {"\n"}
          <Text style={styles.confirmEmail}>{email.trim()}</Text>
          {"\n\n"}
          Clique sur le lien pour activer ton compte.
        </Text>
        <Pressable onPress={onDismiss} style={styles.confirmButton}>
          <Text style={styles.confirmButtonText}>Compris</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{mode === "login" ? "Connexion" : "Inscription"}</Text>
        <Text style={styles.subtitle}>
          {mode === "login"
            ? "Connecte-toi pour sauvegarder tes streaks dans le cloud."
            : "Cree un compte pour ne jamais perdre tes streaks."}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (error) setError(null);
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Mot de passe"
          placeholderTextColor={colors.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        {mode === "login" ? (
          <Pressable onPress={() => void handleForgotPassword()} style={styles.forgotRow} disabled={loading}>
            <Text style={styles.forgotText}>Mot de passe oublie ?</Text>
          </Pressable>
        ) : null}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {info ? <Text style={styles.infoText}>{info}</Text> : null}

        <Pressable style={[styles.primaryButton, loading && styles.disabled]} onPress={handleEmailAuth} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {mode === "login" ? "Se connecter" : "Creer un compte"}
            </Text>
          )}
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable style={[styles.socialButton, loading && styles.disabled]} onPress={handleGoogle} disabled={loading}>
          <Text style={styles.socialButtonText}>Continuer avec Google</Text>
        </Pressable>

        {appleAvailable && (
          <Pressable style={[styles.appleButton, loading && styles.disabled]} onPress={handleApple} disabled={loading}>
            <Text style={styles.appleButtonText}>Continuer avec Apple</Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError(null);
            setInfo(null);
          }}
          style={styles.toggleRow}
        >
          <Text style={styles.toggleText}>
            {mode === "login" ? "Pas encore de compte ? " : "Deja un compte ? "}
            <Text style={styles.toggleLink}>{mode === "login" ? "S'inscrire" : "Se connecter"}</Text>
          </Text>
        </Pressable>

        <Pressable onPress={onDismiss} style={styles.dismissRow}>
          <Text style={styles.dismissText}>Pas maintenant</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background
    },
    content: {
      padding: spacing.lg,
      paddingBottom: spacing.xl,
      gap: spacing.sm
    },
    title: {
      fontSize: 28,
      fontWeight: "900",
      color: colors.textPrimary,
      marginBottom: 2
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: spacing.sm,
      lineHeight: 20
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.card,
      color: colors.textPrimary,
      fontSize: 16
    },
    forgotRow: {
      alignItems: "flex-end"
    },
    forgotText: {
      color: colors.primary,
      fontWeight: "700",
      fontSize: 13
    },
    errorText: {
      color: "#DC2626",
      fontSize: 13
    },
    infoText: {
      color: colors.success,
      fontSize: 13,
      fontWeight: "700"
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm + 2
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 16
    },
    disabled: {
      opacity: 0.5
    },
    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      marginVertical: spacing.xs
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border
    },
    dividerText: {
      color: colors.textSecondary,
      fontSize: 13
    },
    socialButton: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm + 2,
      backgroundColor: colors.card
    },
    socialButtonText: {
      color: colors.textPrimary,
      fontWeight: "700",
      fontSize: 15
    },
    appleButton: {
      borderRadius: radius.md,
      alignItems: "center",
      paddingVertical: spacing.sm + 2,
      backgroundColor: "#000000"
    },
    appleButtonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 15
    },
    toggleRow: {
      alignItems: "center",
      marginTop: spacing.xs
    },
    toggleText: {
      color: colors.textSecondary,
      fontSize: 14
    },
    toggleLink: {
      color: colors.primary,
      fontWeight: "700"
    },
    dismissRow: {
      alignItems: "center",
      marginTop: spacing.sm
    },
    dismissText: {
      color: colors.textSecondary,
      fontSize: 13,
      textDecorationLine: "underline"
    },
    confirmRoot: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg
    },
    confirmEmoji: {
      fontSize: 56,
      marginBottom: spacing.md
    },
    confirmTitle: {
      color: colors.textPrimary,
      fontSize: 24,
      fontWeight: "900",
      marginBottom: spacing.sm,
      textAlign: "center"
    },
    confirmText: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 22,
      textAlign: "center",
      marginBottom: spacing.lg
    },
    confirmEmail: {
      color: colors.primary,
      fontWeight: "700"
    },
    confirmButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.xl,
      alignItems: "center"
    },
    confirmButtonText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 16
    }
  });
