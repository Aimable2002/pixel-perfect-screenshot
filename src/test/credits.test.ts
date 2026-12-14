import { describe, expect, it } from "vitest";
import { creditsForProviderCost } from "@/lib/credits";

describe("AI credit pricing", () => {
  it("charges 3x the provider-reported cost", () => {
    // $0.01 provider cost × 3 = $0.03 = 3 credits at $0.01 each
    expect(creditsForProviderCost(0.01, 3, 0.01)).toBe(3);
  });
  it("rounds partial credits up", () => {
    expect(creditsForProviderCost(0.0001, 3, 0.01)).toBe(1);
  });
  it("charges nothing when the provider reports no cost", () => {
    expect(creditsForProviderCost(0, 3, 0.01)).toBe(0);
  });
});
