import { describe, expect, it } from "vitest";
import { creatorPayMinor, perCreatorCapMinor, rwandaMobile } from "@/lib/compensation";

describe("creator compensation", () => {
  it("pays views/1000 × view rate plus watch hours × watch-hour rate", () => {
    // 10,000 views at 500 per 1000 = 5,000; 2 hours at 1,000 per hour = 2,000
    expect(creatorPayMinor(10_000, 7_200_000, 500, 1000, 100_000)).toBe(7000);
  });
  it("never pays more than the creator's cap", () => {
    expect(creatorPayMinor(1_000_000, null, 500, 1000, 20_000)).toBe(20_000);
  });
  it("treats unavailable views as unavailable, not zero", () => {
    expect(creatorPayMinor(null, 7_200_000, 500, 1000, 20_000)).toBeNull();
  });
  it("pays on views alone when watch time is unavailable", () => {
    expect(creatorPayMinor(4000, null, 500, 1000, 20_000)).toBe(2000);
  });
  it("splits the budget evenly across creator slots", () => {
    expect(perCreatorCapMinor(100_000, 3)).toBe(33_333);
  });
  it("accepts Rwandan mobile numbers only", () => {
    expect(rwandaMobile("0788 123 456")).toBe("788123456");
    expect(rwandaMobile("+250788123456")).toBe("788123456");
    expect(rwandaMobile("12345")).toBeNull();
  });
});
