const SEASONAL_CALENDAR = [
  "frost",
  "valentine-hearts",
  "first-green",
  "spring-rain",
  "lilac-bloom",
  "early-summer-light",
  "summer-waves",
  "late-summer-petals",
  "turning-leaves",
  "pumpkin",
  "first-flurries",
  "christmas-holly",
] as const;

const torontoMonth = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Toronto",
  month: "numeric",
});

export function getSeasonalTheme(date: Date): (typeof SEASONAL_CALENDAR)[number] {
  return SEASONAL_CALENDAR[Number(torontoMonth.format(date)) - 1];
}
