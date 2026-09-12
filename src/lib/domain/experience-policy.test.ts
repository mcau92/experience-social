import { describe, expect, it } from "vitest";
import { canUploadPhotos, remainingPhotoSlots } from "./experience-policy";

describe("canUploadPhotos", () => {
  it("returns false on end date day", () => {
    const today = new Date("2026-08-17T08:00:00Z");
    const endDate = new Date("2026-08-17T01:00:00Z");
    expect(canUploadPhotos(today, endDate)).toBe(false);
  });

  it("returns true starting from day after end date", () => {
    const today = new Date("2026-08-18T00:00:00Z");
    const endDate = new Date("2026-08-17T23:59:59Z");
    expect(canUploadPhotos(today, endDate)).toBe(true);
  });
});

describe("remainingPhotoSlots", () => {
  it("returns max when no photos uploaded", () => {
    expect(remainingPhotoSlots(0)).toBe(5);
  });

  it("returns zero at limit", () => {
    expect(remainingPhotoSlots(5)).toBe(0);
  });

  it("never returns negative slots", () => {
    expect(remainingPhotoSlots(9)).toBe(0);
  });
});
