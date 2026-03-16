import React, { useEffect, useRef } from "react";
import { Animated, Image, Platform, StyleSheet } from "react-native";

const useNative = Platform.OS !== "web";

interface Props {
  onFinish: () => void;
}

/**
 * Custom animated splash screen.
 * Sequence:
 *   1. Logo springs in (scale 0.82 → 1, opacity 0 → 1) — 600 ms
 *   2. Hold — 900 ms
 *   3. Whole screen fades out — 450 ms → onFinish()
 */
export const SplashAnimated: React.FC<Props> = ({ onFinish }) => {
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      // Phase 1 — logo appears
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 90,
          useNativeDriver: useNative
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: useNative
        })
      ]),
      // Phase 2 — hold
      Animated.delay(900),
      // Phase 3 — screen fades out
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 450,
        useNativeDriver: useNative
      })
    ]).start(() => onFinish());
  }, [logoScale, logoOpacity, screenOpacity, onFinish]);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <Animated.Image
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        source={require("../../assets/logo.png")}
        style={[styles.logo, { transform: [{ scale: logoScale }], opacity: logoOpacity }]}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F0F4FF",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999
  },
  logo: {
    width: 220,
    height: 220
  }
});
