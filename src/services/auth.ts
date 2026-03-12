import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../config/supabase";
import { doAppleSignIn, isAppleAvailable } from "./appleAuthHelper";

// Platform-specific Apple auth: appleAuthHelper.ios.ts / appleAuthHelper.android.ts
// Metro automatically picks the correct file — expo-apple-authentication is never bundled on Android

WebBrowser.maybeCompleteAuthSession();

export type AuthError = { message: string };

// ---------- Email / Password ----------

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<{ error: AuthError | null; needsConfirmation: boolean }> => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  // needsConfirmation = inscription OK mais pas de session (confirmation email requise)
  const needsConfirmation = !error && data.session === null;
  return { error: error ? { message: error.message } : null, needsConfirmation };
};

export const signInWithEmail = async (
  email: string,
  password: string
): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error: error ? { message: error.message } : null };
};

// ---------- Google OAuth ----------

export const signInWithGoogle = async (): Promise<{ error: AuthError | null }> => {
  try {
    const redirectUri = AuthSession.makeRedirectUri({ scheme: "ezra", path: "auth/callback" });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUri,
        skipBrowserRedirect: true
      }
    });

    if (error || !data.url) {
      return { error: { message: error?.message ?? "Impossible d'ouvrir Google" } };
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
    if (result.type !== "success") {
      return { error: null }; // user cancelled — not an error
    }

    const url = new URL(result.url);
    const accessToken = url.searchParams.get("access_token");
    const refreshToken = url.searchParams.get("refresh_token");

    if (accessToken) {
      await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken ?? "" });
    }

    return { error: null };
  } catch (err) {
    return { error: { message: "Erreur lors de la connexion Google" } };
  }
};

// ---------- Apple Sign-In (iOS only — stubs on Android via platform-specific files) ----------

export const isAppleSignInAvailable = (): Promise<boolean> => isAppleAvailable();

export const signInWithApple = (): Promise<{ error: AuthError | null }> => doAppleSignIn();

// ---------- Sign Out ----------

export const signOut = async (): Promise<void> => {
  await supabase.auth.signOut();
};

// ---------- Session ----------

export const getCurrentSession = () => supabase.auth.getSession();

export const onAuthStateChange = (callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) =>
  supabase.auth.onAuthStateChange(callback);
