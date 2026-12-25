import type { Moment } from 'moment';

// OKLCH hues: blue, amber, violet, green, rose, teal, coral.
// Alternate distant hues, including the last-to-first transition.
const DAY_HUES = [251, 78, 299, 149, 345, 197, 24];

/** Use the local calendar date as a day number, independent of DST and time of day. */
export function timelineDayHue(date: Moment): number {
  const day = Date.UTC(date.year(), date.month(), date.date()) / 86_400_000;
  return DAY_HUES[((day % DAY_HUES.length) + DAY_HUES.length) % DAY_HUES.length];
}
