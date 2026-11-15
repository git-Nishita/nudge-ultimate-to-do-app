import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";
import type { Mood, ThemeMode } from "./types";

export interface Account {
  id: string;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
}

interface AccountState {
  account: Account | null;
  setAccount: (a: Account | null) => void;
}

export const useAccount = create<AccountState>()((set) => ({
  account: null,
  setAccount: (account) => set({ account }),
}));

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, theme, mood")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveProfilePrefs(userId: string, prefs: { theme: ThemeMode; mood: Mood }) {
  const { error } = await supabase.from("profiles").upsert({ id: userId, ...prefs });
  if (error) console.error("Could not save profile preferences", error);
}
