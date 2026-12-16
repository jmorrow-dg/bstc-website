// The GoingKey for a BSTC event: what the page can match against the answer's
// nights (src/lib/going.ts). Server-side only; the key is passed to the client
// components as plain props.
import { eventNumber, seriesOfEventType } from "./event-history";
import type { GoingKey } from "./going";

type KeyEvent = {
  slug: string;
  title: string;
  date: string;
  type: string;
  rsvpUrl?: string;
  // Optional extra registration links, when the night is listed on more than one platform.
  registerUrls?: { meetup?: string; luma?: string; balisquad?: string; nomeo?: string };
};

/** Every registration link the event's own data carries, each once (the RSVP link is often listed again). */
export function eventRegistrationUrls(e: Pick<KeyEvent, "rsvpUrl" | "registerUrls">): string[] {
  const urls = [e.rsvpUrl, ...Object.values(e.registerUrls ?? {})].filter(
    (u): u is string => typeof u === "string" && u.length > 0
  );
  return Array.from(new Set(urls));
}

export function goingKeyFor(e: KeyEvent): GoingKey {
  return {
    urls: eventRegistrationUrls(e),
    date: e.date,
    series: seriesOfEventType(e.type) ?? null,
    number: eventNumber(e),
  };
}
