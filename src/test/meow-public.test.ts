import { describe, expect, it } from "vitest";
import { checkoutPlans, cleanUsername, publicProfilePath } from "@/lib/meow-public";

describe("Meow public profile", () => {
  it("encodes the username as one public profile path segment", () => {
    expect(publicProfilePath("a/b")).toBe("/u/a%2Fb");
  });
  it("normalizes a claimed username", () => {
    expect(cleanUsername(" @meow cat! ")).toBe("meowcat");
  });
});
describe("Reference checkout prices", () => {
  it("offers Premium for 4.99 euros", () => { expect(checkoutPlans.premium.price).toBe("4.99€"); });
  it("offers Image Host for 3 euros", () => { expect(checkoutPlans.imagehost.price).toBe("3€"); });
});