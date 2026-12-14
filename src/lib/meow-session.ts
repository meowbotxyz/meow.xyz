import { useEffect, useState } from "react";

// Demo sign-in kept from the original Meow app: browser-only, no real OAuth.
const USER_KEY = "lh_user";
const PROFILE_KEY = "lh_profile";

export type MeowProfile = { u: string; t: string; b: string };

export function readUser(): string | null {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

export function fakeLogin(provider: string) {
  try {
    localStorage.setItem(USER_KEY, `${provider} user`);
  } catch {
    /* storage unavailable */
  }
}

export function logout() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function readProfile(): MeowProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<MeowProfile>;
      return { u: d.u ?? "", t: d.t ?? "", b: d.b ?? "" };
    }
  } catch {
    /* ignore */
  }
  return { u: "", t: "", b: "" };
}

export function saveProfile(p: MeowProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** undefined until hydrated, then the stored user or null. */
export function useMeowUser() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  useEffect(() => setUser(readUser()), []);
  return user;
}

export function useMeowProfile() {
  const [profile, setProfile] = useState<MeowProfile>({ u: "", t: "", b: "" });
  useEffect(() => setProfile(readProfile()), []);
  return [profile, setProfile] as const;
}
