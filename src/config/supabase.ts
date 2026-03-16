import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// ------------------------------------------------------------------
// 👉 Remplace ces deux valeurs par celles de ton projet Supabase.
//    Dashboard → Settings → API
// ------------------------------------------------------------------
const SUPABASE_URL = "https://ymoplvdhxquqvvdefbed.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mPvqx2fcbDr13Eb9k6vjcA_xPxO7qMj";
// ------------------------------------------------------------------

// Adapter sécurisé pour stocker les tokens Supabase sur le device
// Sur web, expo-secure-store n'existe pas → fallback sur localStorage
const ExpoSecureStoreAdapter =
  Platform.OS === "web"
    ? {
        getItem: (key: string) => {
          if (typeof localStorage === "undefined") return null;
          return localStorage.getItem(key);
        },
        setItem: (key: string, value: string) => {
          localStorage.setItem(key, value);
        },
        removeItem: (key: string) => {
          localStorage.removeItem(key);
        }
      }
    : {
        getItem: (key: string) => SecureStore.getItemAsync(key),
        setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
        removeItem: (key: string) => SecureStore.deleteItemAsync(key)
      };

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
});
