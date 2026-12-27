import { getBaliDate } from "./event-status";

// Exact January 2027 pause wording approved by Josh on 27 Dec 2026.
// No How I AI edition number: the pause note stays unnumbered.
export const JANUARY_PAUSE_NOTE =
  "There are no BSTC nights in January 2027. The next free How I AI night is Wednesday 3 February 2027, and the next founder dinner is on 11 February 2027.";

// remove from 1 Feb 2027
export function showJanuaryPauseNote(now: Date = new Date()): boolean {
  const today = getBaliDate(now);
  return Boolean(today && today < "2027-02-01");
}
