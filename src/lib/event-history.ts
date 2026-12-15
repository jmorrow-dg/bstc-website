// Every BSTC night since the first dinner on 9 Nov 2023, from the BSTC Meetup
// group (src/data/event-history.json, checked 11 Nov 2026). Feeds the dated
// proof and the history tables on /events, /drinks-and-dinner,
// /how-i-build-with-ai and each event page.
//
// A night's rsvps are Meetup's. Since 30 Nov 2026 a night can also carry its
// registrations on Luma, BaliSquad and Nomeo, copied from Remote Builders'
// content/event-history.json, where the weekly refresh reads them; the history
// tables show their sum (registrationsOf). A Meetup-only total is always
// labelled "RSVPs on Meetup", with the checked date and source.
import history from "../data/event-history.json";

export type SeriesSlug = "drinks-and-dinner" | "how-i-ai";

export interface HistoryNight {
  date: string;
  starts: string;
  ends?: string | null;
  series: SeriesSlug;
  number: number | null;
  title: string;
  venue: string;
  locality: string;
  rsvps: number;
  url: string;
  // Counts per platform the night was listed on; Meetup's equals rsvps.
  registrations?: Partial<Record<Platform, number>>;
}

const PLATFORMS = [
  ["meetup", "Meetup"],
  ["luma", "Luma"],
  ["balisquad", "BaliSquad"],
  ["nomeo", "Nomeo"],
] as const;

export type Platform = (typeof PLATFORMS)[number][0];

export interface EventHistory {
  checked: string;
  source: { title: string; url: string };
  group: { members: number; ratingAverage: number; ratingCount: number };
  nights: HistoryNight[];
}

export const EVENT_HISTORY = history as EventHistory;

// The group's main Meetup page, the public source a reader can check.
export const MEETUP_GROUP_URL = "https://www.meetup.com/bali-start-ups-tech-community/";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-11" gives "11 Nov 2026". */
export function shortDate(isoDay: string): string {
  const [y, m, d] = isoDay.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** The date the history was read, e.g. "11 Nov 2026". */
export const HISTORY_CHECKED = shortDate(EVENT_HISTORY.checked);

export function formatCount(n: number): string {
  return n.toLocaleString("en-AU");
}

/** "Meetup, Luma and BaliSquad". */
function andList(items: string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * A past night's registrations: the sum across every platform it was listed
 * on, and the platforms that had any, e.g. { total: 63, label: "on Meetup,
 * Luma, BaliSquad and Nomeo" }. Meetup's figure is always the night's own
 * RSVPs, and a night with Meetup only gives "on Meetup".
 */
export function registrationsOf(n: Pick<HistoryNight, "rsvps" | "registrations">): { total: number; label: string } {
  const counts: Partial<Record<Platform, number>> = { ...n.registrations, meetup: n.rsvps };
  const total = PLATFORMS.reduce((sum, [p]) => sum + (counts[p] ?? 0), 0);
  const on: string[] = PLATFORMS.filter(([p]) => (counts[p] ?? 0) > 0).map(([, name]) => name);
  return { total, label: `on ${andList(on.length ? on : ["Meetup"])}` };
}

/**
 * One consistent label per night, whatever the old listing was called:
 * "Drinks & Dinner #37", "Melbourne Drinks & Dinner #1", "How I AI Edition 18".
 */
export function nightLabel(n: Pick<HistoryNight, "series" | "number" | "title" | "locality">): string {
  if (n.series === "how-i-ai") {
    return n.number ? `How I AI Edition ${n.number}` : "How I AI";
  }
  if (/saas/i.test(n.title)) return "SaaS Founders Dinner";
  const place = /melbourne/i.test(`${n.title} ${n.locality}`) ? "Melbourne " : "";
  return n.number ? `${place}Drinks & Dinner #${n.number}` : `${place}Drinks & Dinner`;
}

/** Newest first. */
export function getNights(series?: SeriesSlug, h: EventHistory = EVENT_HISTORY): HistoryNight[] {
  return h.nights
    .filter((n) => !series || n.series === series)
    .slice()
    .sort((a, b) => b.starts.localeCompare(a.starts));
}

export interface HistoryStats {
  nights: number;
  dinners: number;
  howIAi: number;
  rsvps: number;
  firstDate: string;
}

export function getHistoryStats(series?: SeriesSlug, h: EventHistory = EVENT_HISTORY): HistoryStats {
  const nights = getNights(series, h);
  return {
    nights: nights.length,
    dinners: nights.filter((n) => n.series === "drinks-and-dinner").length,
    howIAi: nights.filter((n) => n.series === "how-i-ai").length,
    rsvps: nights.reduce((sum, n) => sum + n.rsvps, 0),
    firstDate: nights.length ? nights[nights.length - 1].date : "",
  };
}

/** The site's event `type` for a series. */
export function seriesOfEventType(type?: string): SeriesSlug | undefined {
  if (type === "networking") return "drinks-and-dinner";
  if (type === "how-i-build-with-ai") return "how-i-ai";
  return undefined;
}

/** The edition or dinner number in a site event's slug or title, if any. */
export function eventNumber(e: { slug: string; title: string }): number | null {
  const m =
    e.slug.match(/edition-(\d+)$/) ||
    e.slug.match(/canggu-(\d+)$/) ||
    e.title.match(/(?:#|edition\s+)(\d+)\s*$/i);
  return m ? Number(m[1]) : null;
}

/** Said after a total summed across platforms, as Remote Builders' page does. */
export const OVERLAP_NOTE = "Some people register on more than one platform.";

/**
 * "104 registrations on Meetup, Luma and BaliSquad. Some people register on more than one platform.",
 * "15 registrations on Luma" for one other platform, or "41 RSVPs on Meetup" for a Meetup-only night.
 */
export function registrationsLine(n: Pick<HistoryNight, "rsvps" | "registrations">): string {
  const { total, label } = registrationsOf(n);
  if (label === "on Meetup") return `${formatCount(total)} RSVPs on Meetup`;
  const line = `${formatCount(total)} registrations ${label}`;
  return label.includes(" and ") ? `${line}. ${OVERLAP_NOTE}` : line;
}

/**
 * The history night for one of this site's event pages: same series, Bali
 * date and number (findEventPageForNight the other way round), or undefined.
 */
export function nightForEvent<T extends { slug: string; title: string; date: string; type: string }>(
  e: T,
  h: EventHistory = EVENT_HISTORY
): HistoryNight | undefined {
  return h.nights.find((n) => findEventPageForNight(n, [e]) === e);
}

/**
 * This site's page for a past night, when there is one: same series and same
 * Bali date, and the same number when both give one. Otherwise undefined, and
 * the history row links to the Meetup listing instead.
 */
export function findEventPageForNight<T extends { slug: string; title: string; date: string; type: string }>(
  night: HistoryNight,
  events: T[]
): T | undefined {
  return events.find((e) => {
    if (seriesOfEventType(e.type) !== night.series || e.date !== night.date) return false;
    const n = eventNumber(e);
    return n === null || night.number === null || n === night.number;
  });
}
