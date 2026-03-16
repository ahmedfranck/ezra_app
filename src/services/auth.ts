import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../config/supabase";
import { doAppleSignIn, isAppleAvailable } from "./appleAuthHelper";

WebBrowser.maybeCompleteAuthSession();

export type AuthError = { message: string };

type AuthUrlResult = {
  handled: boolean;
  type: string | null;
  error: AuthError | null;
};

const buildRedirectUri = (path: string): string =>
  AuthSession.makeRedirectUri({
    scheme: "ezra",
    path,
    preferLocalhost: true
  });

const parseAuthParams = (rawUrl: string): URLSearchParams | null => {
  try {
    const parsed = new URL(rawUrl);
    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ""));
    const queryParams = parsed.searchParams;

    const merged = new URLSearchParams();
    queryParams.forEach((value, key) => merged.set(key, value));
    hashParams.forEach((value, key) => merged.set(key, value));
    return merged;
  } catch {
    return null;
  }
};

export const consumeAuthUrl = async (rawUrl: string): Promise<AuthUrlResult> => {
  const params = parseAuthParams(rawUrl);
  if (!params) {
    return { handled: false, type: null, error: null };
  }

  const type = params.get("type");
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  const authError = params.get("error_description") ?? params.get("error");
  const hasAuthPayload = Boolean(type || accessToken || refreshToken || authError);

  if (!hasAuthPayload) {
    return { handled: false, type: null, error: null };
  }

  if (authError) {
    return { handled: true, type, error: { message: authError } };
  }

  if (!accessToken || !refreshToken) {
    return {
      handled: true,
      type,
      error: { message: "Lien de connexion/reinitialisation incomplet ou expire." }
    };
  }

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken
  });

  if (error) {
    return { handled: true, type, error: { message: error.message } };
  }

  return { handled: true, type, error: null };
};

// ---------- Email / Password ----------

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<{ error: AuthError | null; needsConfirmation: boolean }> => {
  const { data, error } = await supabase.auth.signUp({ email, password });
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
    const redirectUri = buildRedirectUri("auth/callback");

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
      return { error: null };
    }

    const consumed = await consumeAuthUrl(result.url);
    if (consumed.error) {
      return { error: consumed.error };
    }

    return { error: null };
  } catch {
    return { error: { message: "Erreur lors de la connexion Google" } };
  }
};

// ---------- Password Reset ----------

export const sendPasswordResetEmail = async (email: string): Promise<{ error: AuthError | null }> => {
  const redirectTo = buildRedirectUri("auth/reset-password");
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  return { error: error ? { message: error.message } : null };
};

export const updatePassword = async (nextPassword: string): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.updateUser({ password: nextPassword });
  return { error: error ? { message: error.message } : null };
};

// ---------- Apple Sign-In ----------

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
