/**
 * Cloud sync service — Supabase
 *
 * Tables SQL à créer dans Supabase (Dashboard → SQL Editor) :
 *
 *   create table streaks (
 *     id            text primary key,
 *     user_id       uuid not null references auth.users(id) on delete cascade,
 *     name          text not null,
 *     icon          text not null,
 *     category      text not null,
 *     start_date    text not null,
 *     current_streak integer not null default 0,
 *     best_streak   integer not null default 0,
 *     last_check_in text,
 *     is_active     boolean not null default true,
 *     created_at    text not null,
 *     archived_at   text,
 *     check_in_dates text[] not null default '{}',
 *     freezes_used  text[] not null default '{}'
 *   );
 *
 *   alter table streaks enable row level security;
 *   create policy "Users can manage their own streaks"
 *     on streaks for all using (auth.uid() = user_id);
 */

import { supabase } from "../config/supabase";
import { Streak } from "../types";

interface SupabaseStreakRow {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  category: string;
  start_date: string;
  current_streak: number;
  best_streak: number;
  last_check_in: string | null;
  is_active: boolean;
  created_at: string;
  archived_at: string | null;
  check_in_dates: string[];
  freezes_used: string[];
}

const toRow = (userId: string, streak: Streak): SupabaseStreakRow => ({
  id: streak.id,
  user_id: userId,
  name: streak.name,
  icon: streak.icon,
  category: streak.category,
  start_date: streak.startDate,
  current_streak: streak.currentStreak,
  best_streak: streak.bestStreak,
  last_check_in: streak.lastCheckIn,
  is_active: streak.isActive,
  created_at: streak.createdAt,
  archived_at: streak.archivedAt,
  check_in_dates: streak.checkInDates,
  freezes_used: streak.freezesUsed
});

const fromRow = (row: SupabaseStreakRow): Streak => ({
  id: row.id,
  name: row.name,
  icon: row.icon,
  category: row.category,
  startDate: row.start_date,
  currentStreak: row.current_streak,
  bestStreak: row.best_streak,
  lastCheckIn: row.last_check_in,
  isActive: row.is_active,
  createdAt: row.created_at,
  archivedAt: row.archived_at,
  checkInDates: row.check_in_dates ?? [],
  freezesUsed: row.freezes_used ?? []
});

export const uploadStreaks = async (userId: string, streaks: Streak[]): Promise<void> => {
  if (streaks.length === 0) return;
  const rows = streaks.map((s) => toRow(userId, s));
  const { error } = await supabase.from("streaks").upsert(rows, { onConflict: "id" });
  if (error) {
    console.warn("Cloud upload error:", error.message);
  }
};

export const downloadStreaks = async (userId: string): Promise<Streak[]> => {
  const { data, error } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId);

  if (error) {
    console.warn("Cloud download error:", error.message);
    return [];
  }

  return (data as SupabaseStreakRow[]).map(fromRow);
};

/**
 * Merges local and cloud streaks.
 * For streaks with the same ID, keeps the one with the most recent lastCheckIn.
 * Streaks unique to one side are kept as-is.
 */
export const mergeStreaks = (local: Streak[], cloud: Streak[]): Streak[] => {
  const merged = new Map<string, Streak>();

  for (const streak of cloud) {
    merged.set(streak.id, streak);
  }

  for (const streak of local) {
    const existing = merged.get(streak.id);
    if (!existing) {
      merged.set(streak.id, streak);
    } else {
      const localDate = streak.lastCheckIn ?? "";
      const cloudDate = existing.lastCheckIn ?? "";
      if (localDate > cloudDate) {
        merged.set(streak.id, streak);
      }
    }
  }

  return Array.from(merged.values());
};

/**
 * Called on first sign-in.
 * If the cloud is empty, uploads local streaks.
 * Otherwise merges cloud + local and uploads the result.
 */
export const migrateLocalToCloud = async (userId: string, localStreaks: Streak[]): Promise<Streak[]> => {
  const cloudStreaks = await downloadStreaks(userId);

  if (cloudStreaks.length === 0 && localStreaks.length > 0) {
    await uploadStreaks(userId, localStreaks);
    return localStreaks;
  }

  const merged = mergeStreaks(localStreaks, cloudStreaks);
  await uploadStreaks(userId, merged);
  return merged;
};
