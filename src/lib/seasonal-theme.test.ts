import { describe, expect, test } from "bun:test";
import { getSeasonalTheme } from "./seasonal-theme";

function themeAt(instant: string) {
  return getSeasonalTheme(new Date(instant));
}

function themesIn(year: number) {
  return Array.from({ length: 12 }, (_, month) =>
    getSeasonalTheme(new Date(Date.UTC(year, month, 15, 12))),
  );
}

describe("seasonal theme calendar", () => {
  test("follows the approved month order and repeats next year", () => {
    const expected = [
      "frost", "valentine-hearts", "first-green", "spring-rain", "lilac-bloom",
      "early-summer-light", "summer-waves", "late-summer-petals", "turning-leaves",
      "pumpkin", "first-flurries", "christmas-holly",
    ];
    expect(themesIn(2026)).toEqual(expected);
    expect(themesIn(2027)).toEqual(expected);
  });

  test("keeps December active until midnight in Québec on New Year's Day", () => {
    const themes = themesIn(2026);
    expect(themeAt("2027-01-01T04:59:59.999Z")).toBe(themes[11]);
    expect(themeAt("2027-01-01T05:00:00.000Z")).toBe(themes[0]);
  });

  test("switches at Québec midnight during daylight saving time", () => {
    const themes = themesIn(2026);
    expect(themeAt("2026-07-01T03:59:59.999Z")).toBe(themes[5]);
    expect(themeAt("2026-07-01T04:00:00.000Z")).toBe(themes[6]);
  });
});
