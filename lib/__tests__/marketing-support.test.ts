import { describe, expect, it } from "vitest";
import {
  BAS_MARKETING_SUPPORT_WEEKS,
  calculateMarketingSupportEndDate,
  getMarketingSupportDurationLabel,
} from "../marketing-support";

describe("marketing support policy", () => {
  it("uses a single ten-week policy for every cohort", () => {
    expect(BAS_MARKETING_SUPPORT_WEEKS).toBe(10);
    expect(getMarketingSupportDurationLabel()).toBe("10주");
  });

  it.each([
    ["2026-04-01", "2026-06-10"],
    ["2026-05-01", "2026-07-10"],
    ["2026-09-08", "2026-11-17"],
    ["2026-12-31", "2027-03-11"],
    ["2028-02-01", "2028-04-11"],
  ])("adds 70 days from %s without changing the original date", (start, expected) => {
    const input = new Date(`${start}T00:00:00.000Z`);
    expect(calculateMarketingSupportEndDate(input).toISOString())
      .toBe(`${expected}T00:00:00.000Z`);
    expect(input.toISOString()).toBe(`${start}T00:00:00.000Z`);
  });
});
