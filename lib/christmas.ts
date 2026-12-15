/**
 * Christmas theme for the results board.
 *
 * Turn it off for the rest of the year by setting this to `false`.
 * Set it to `true` to force the festive header, lights, and snowfall on.
 * `"auto"` shows them from December 1 through January 6 (Día de Reyes),
 * using the calendar in Argentina.
 */
export const CHRISTMAS_THEME: boolean | "auto" = "auto";

const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";

export type ChristmasThemeMode = boolean | "auto";

export function isChristmasSeason(date: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ARGENTINA_TZ,
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  if (!Number.isFinite(month) || !Number.isFinite(day)) return false;
  if (month === 12 && day >= 1) return true;
  if (month === 1 && day <= 6) return true;
  return false;
}

export function resolveChristmasTheme(
  mode: ChristmasThemeMode,
  date: Date
): boolean {
  if (mode === true) return true;
  if (mode === false) return false;
  return isChristmasSeason(date);
}

export function isChristmasThemeActive(date: Date = new Date()): boolean {
  return resolveChristmasTheme(CHRISTMAS_THEME, date);
}
