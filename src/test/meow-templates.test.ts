import { describe, expect, it } from "vitest";
import { getBioTemplate, templateProfilePath } from "@/lib/meow-templates";

describe("Bio template selection", () => {
  it("resolves reference template 110 to the starlight style", () => {
    expect(getBioTemplate("110")?.theme).toBe("starlight");
  });
  it("does not apply unknown template IDs", () => {
    expect(getBioTemplate("9999")).toBeUndefined();
  });
  it("includes the selected template in a shareable bio URL", () => {
    expect(templateProfilePath("meow cat", 110)).toBe("/u/meow%20cat?templateId=110");
  });
});