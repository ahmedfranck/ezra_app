import * as AppleAuthentication from "expo-apple-authentication";
import { supabase } from "../config/supabase";

export const isAppleAvailable = (): Promise<boolean> =>
  AppleAuthentication.isAvailableAsync();

export const doAppleSignIn = async (): Promise<{ error: { message: string } | null }> => {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL
      ]
    });

    if (!credential.identityToken) {
      return { error: { message: "Apple n'a pas retourne de token" } };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: "apple",
      token: credential.identityToken
    });

    return { error: error ? { message: error.message } : null };
  } catch (err: unknown) {
    const e = err as { code?: string };
    if (e.code === "ERR_REQUEST_CANCELED") {
      return { error: null };
    }
    return { error: { message: "Erreur lors de la connexion Apple" } };
  }
};
