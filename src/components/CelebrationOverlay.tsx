import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";

const useNative = Platform.OS !== "web";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

interface CelebrationOverlayProps {
  message: string | null;
  onHidden: () => void;
}

export const CelebrationOverlay = ({
  message,
  onHidden
}: CelebrationOverlayProps): React.ReactElement | null => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (!message) {
      return;
    }

    Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: useNative
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: useNative
        })
      ]),
      Animated.delay(950),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: useNative
      })
    ]).start(() => {
      scale.setValue(0.8);
      onHidden();
    });
  }, [message, onHidden, opacity, scale]);

  if (!message) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.overlay}>
      <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
        <Text style={styles.icon}>🎉</Text>
        <Text style={styles.text}>{message}</Text>
      </Animated.View>
    </View>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.lg
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.md,
      alignItems: "center",
      width: "100%",
      maxWidth: 360,
      shadowColor: "#000000",
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 4
    },
    icon: {
      fontSize: 34,
      marginBottom: spacing.sm
    },
    text: {
      textAlign: "center",
      fontSize: 16,
      color: colors.textPrimary,
      fontWeight: "700"
    }
  });
