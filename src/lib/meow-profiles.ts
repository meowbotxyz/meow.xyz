export const DEFAULT_PROFILE_LIMIT = 2;

export type DemoProfile = { id: number; name: string; primary?: boolean };
const PROFILE_LIST_KEY = "zyo_demo_profiles";
const PROFILE_LIMIT_KEY = "zyo_demo_profile_limit";
const ACTIVE_PROFILE_KEY = "zyo_demo_active_profile";

export function readDemoProfiles(): DemoProfile[] {
  try {
    const raw = localStorage.getItem(PROFILE_LIST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const rows = parsed.filter((item): item is DemoProfile => !!item && typeof item === "object" && "id" in item && "name" in item && typeof item.id === "number" && typeof item.name === "string");
        if (rows.length) return rows.map((row) => ({ ...row, primary: row.id === 1 }));
      }
    }
  } catch { /* use the first-run profile when storage is unavailable */ }
  return [{ id: 1, name: "Hồ sơ gốc", primary: true }];
}

export function saveDemoProfiles(profiles: DemoProfile[]) {
  try { localStorage.setItem(PROFILE_LIST_KEY, JSON.stringify(profiles)); } catch { /* current view remains usable */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("zyo-demo-profiles-change"));
}

export function readDemoProfileLimit() {
  try { return Math.max(DEFAULT_PROFILE_LIMIT, Number(localStorage.getItem(PROFILE_LIMIT_KEY)) || DEFAULT_PROFILE_LIMIT); }
  catch { return DEFAULT_PROFILE_LIMIT; }
}

export function saveDemoProfileLimit(limit: number) {
  try { localStorage.setItem(PROFILE_LIMIT_KEY, String(limit)); } catch { /* current view remains usable */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("zyo-demo-profiles-change"));
}

export function readActiveDemoProfile() {
  try { return Number(localStorage.getItem(ACTIVE_PROFILE_KEY)) || 1; } catch { return 1; }
}

export function selectActiveDemoProfile(id: number) {
  try { localStorage.setItem(ACTIVE_PROFILE_KEY, String(id)); } catch { /* selection remains in the current view */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("zyo-demo-profile-change"));
}

export function canCreateProfile(profileCount: number, limit = DEFAULT_PROFILE_LIMIT) {
  return profileCount >= 0 && profileCount < limit;
}
