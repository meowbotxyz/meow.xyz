import { describe, expect, it } from "vitest";
import { canCreateProfile, DEFAULT_PROFILE_LIMIT } from "@/lib/meow-profiles";

describe("Meow profile slots", () => {
  it("allows creating a second profile while one of two slots remains", () => {
    expect(DEFAULT_PROFILE_LIMIT).toBe(2);
    expect(canCreateProfile(1)).toBe(true);
  });

  it("blocks a third profile when both free slots are used", () => {
    expect(canCreateProfile(2)).toBe(false);
  });
});
