import { describe, expect, it } from "vitest";
import { getExperienceDayCount, getExperienceDayDate, isDayNumberInRange } from "./experience-days";

describe("getExperienceDayCount", () => {
  it("returns 1 for a single-day experience", () => {
    expect(getExperienceDayCount("2026-08-17", "2026-08-17")).toBe(1);
  });

  it("returns the inclusive number of days for a multi-day experience", () => {
    expect(getExperienceDayCount("2026-08-17", "2026-08-20")).toBe(4);
  });
});

describe("getExperienceDayDate", () => {
  it("returns the start date for day 1", () => {
    expect(getExperienceDayDate("2026-08-17", 1)).toBe("2026-08-17");
  });

  it("returns the offset date for later days", () => {
    expect(getExperienceDayDate("2026-08-17", 3)).toBe("2026-08-19");
  });
});

describe("isDayNumberInRange", () => {
  it("rejects day 0", () => {
    expect(isDayNumberInRange(0, "2026-08-17", "2026-08-20")).toBe(false);
  });

  it("accepts the last day of the range", () => {
    expect(isDayNumberInRange(4, "2026-08-17", "2026-08-20")).toBe(true);
  });

  it("rejects a day past the range", () => {
    expect(isDayNumberInRange(5, "2026-08-17", "2026-08-20")).toBe(false);
  });
});
