// "Who's going": how many people have registered for an upcoming night, counted
// across the platforms the night is listed on (Meetup, Luma, BaliSquad and
// Nomeo). The numbers come from Remote Builders' read-only endpoint, fetched by
// the browser after the page loads (src/components/events/Going.tsx). Nothing
// here runs at build time, so search engines and AI answers never see a figure.
//
// This file has no imports so the tests can load it on its own.

/** Always with the trailing slash and never a query string: the server redirects
 *  the first and rejects the second, and a cross-site fetch fails on a redirect. */
export const GOING_URL = "https://remotebuilders.io/api/going/";

/** A total shows only from this many registrations. Under it, no number anywhere. */
export const SHOW_FROM = 10;

/** At most this many faces. */
export const PEOPLE_MAX = 12;

const TIME_ZONE = "Asia/Makassar";

export type GoingPlatform = { count?: number; error?: string; url?: string };
export type GoingPerson = { name: string; photo: string | null; member?: boolean; href?: string };
export type GoingNight = {
  slug: string;
  series: string;
  number: number | null;
  starts: string;
  ends: string;
  total: number;
  platforms: Record<string, GoingPlatform>;
  people: GoingPerson[];
  more: number;
};
export type GoingAnswer = { read: string; events: GoingNight[] };

/** What a BSTC night carries that the answer's nights can be matched on. */
export type GoingKey = {
  /** Every registration link the night's data has (Luma, Meetup, ...). */
  urls: string[];
  /** The Bali calendar date, "2026-12-02". */
  date: string;
  /** "how-i-ai", "drinks-and-dinner", or null for a night outside both series. */
  series: string | null;
  /** The edition or dinner number, or null. */
  number: number | null;
};

// ---------------------------------------------------------------------------
// Reading the answer

function isHttps(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function parsePerson(raw: unknown): GoingPerson | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.name !== "string" || !p.name.trim()) return null;
  return {
    name: p.name.trim(),
    photo: isHttps(p.photo) ? p.photo : null,
    member: p.member === true,
    href: p.member === true && isHttps(p.href) ? p.href : undefined,
  };
}

function parseNight(raw: unknown): GoingNight | null {
  if (!raw || typeof raw !== "object") return null;
  const n = raw as Record<string, unknown>;
  if (typeof n.starts !== "string" || typeof n.ends !== "string") return null;
  if (typeof n.total !== "number" || !Number.isFinite(n.total)) return null;
  const platforms: Record<string, GoingPlatform> = {};
  if (n.platforms && typeof n.platforms === "object") {
    for (const [key, value] of Object.entries(n.platforms as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const v = value as Record<string, unknown>;
      platforms[key] = {
        count: typeof v.count === "number" && Number.isFinite(v.count) ? v.count : undefined,
        error: typeof v.error === "string" ? v.error : undefined,
        url: isHttps(v.url) ? v.url : undefined,
      };
    }
  }
  const people = Array.isArray(n.people)
    ? n.people.map(parsePerson).filter((p): p is GoingPerson => p !== null)
    : [];
  return {
    slug: typeof n.slug === "string" ? n.slug : "",
    series: typeof n.series === "string" ? n.series : "",
    number: typeof n.number === "number" && Number.isFinite(n.number) ? n.number : null,
    starts: n.starts,
    ends: n.ends,
    total: n.total,
    platforms,
    people,
    more: typeof n.more === "number" && Number.isFinite(n.more) && n.more > 0 ? Math.floor(n.more) : 0,
  };
}

/** The endpoint's JSON, checked and cleaned. Anything unexpected gives null. */
export function parseGoing(raw: unknown): GoingAnswer | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  if (typeof a.read !== "string" || !Array.isArray(a.events)) return null;
  return {
    read: a.read,
    events: a.events.map(parseNight).filter((n): n is GoingNight => n !== null),
  };
}

type Fetcher = (url: string, init: { credentials: "omit"; signal?: AbortSignal }) => Promise<{
  ok: boolean;
  json: () => Promise<unknown>;
}>;

/** One read of the endpoint. A failed, non-OK or malformed answer is null, so the page stays as built. */
export async function loadGoing(fetcher: Fetcher, timeoutMs = 8000): Promise<GoingAnswer | null> {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetcher(GOING_URL, { credentials: "omit", signal: controller?.signal });
    if (!res.ok) return null;
    return parseGoing(await res.json());
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Matching a BSTC night to the answer's nights

/** "luma.com/elvmmh6b": lu.ma becomes luma.com, www, query, hash and trailing slashes go. */
export function normaliseUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  let host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "lu.ma") host = "luma.com";
  const path = url.pathname.replace(/\/+$/, "").toLowerCase();
  return `${host}${path}`;
}

/** The Bali calendar date of an ISO timestamp, "2026-12-02"; null when unreadable. */
export function baliDate(iso: string): string | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(t));
  const part = (name: string) => parts.find((p) => p.type === name)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

const DINNER_SERIES = new Set(["drinks-and-dinner", "networking", "dinner", "dinners"]);

function sameSeries(ours: string | null, theirs: string): boolean {
  if (!ours) return false;
  const t = theirs.trim().toLowerCase();
  if (ours === "drinks-and-dinner") return DINNER_SERIES.has(t);
  return t === ours;
}

/**
 * The answer's night for a BSTC night. First by registration link (the same
 * Meetup or Luma listing on both sides), else by the same Bali day in the same
 * series, with the same number when both sides give one. Null when none fits.
 */
export function matchNight(events: GoingNight[], key: GoingKey): GoingNight | null {
  const ours = new Set(key.urls.map(normaliseUrl).filter((u): u is string => u !== null));
  if (ours.size > 0) {
    const byLink = events.find((night) =>
      Object.values(night.platforms).some((p) => {
        const theirs = normaliseUrl(p.url);
        return theirs !== null && ours.has(theirs);
      })
    );
    if (byLink) return byLink;
  }
  return (
    events.find((night) => {
      if (baliDate(night.starts) !== key.date) return false;
      if (!sameSeries(key.series, night.series)) return false;
      return key.number === null || night.number === null || key.number === night.number;
    }) ?? null
  );
}

/** A night whose end has passed is never filled in, even if the answer still lists it. */
export function isOver(night: Pick<GoingNight, "starts" | "ends">, now: Date): boolean {
  const end = Date.parse(night.ends);
  if (!Number.isNaN(end)) return end < now.getTime();
  const start = Date.parse(night.starts);
  return Number.isNaN(start) ? true : start < now.getTime();
}

// ---------------------------------------------------------------------------
// What to show

const PLATFORM_ORDER = ["meetup", "luma", "balisquad", "nomeo"];
const PLATFORM_LABELS: Record<string, string> = {
  meetup: "Meetup",
  luma: "Luma",
  balisquad: "BaliSquad",
  nomeo: "Nomeo",
};

export function platformLabel(key: string): string {
  return PLATFORM_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

function platformKeys(platforms: Record<string, GoingPlatform>): string[] {
  const keys = Object.keys(platforms);
  const known = PLATFORM_ORDER.filter((k) => keys.includes(k));
  return [...known, ...keys.filter((k) => !PLATFORM_ORDER.includes(k))];
}

/** "5:08pm": the read time in Bali, en-AU, lowercase, no space. Null when unreadable. */
export function formatReadTime(read: string): string | null {
  const t = Date.parse(read);
  if (Number.isNaN(t)) return null;
  const text = new Intl.DateTimeFormat("en-AU", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(t));
  return text.replace(/\s+/g, "").toLowerCase();
}

/** A last initial stays with its first name: "Gus J." joins with U+00A0. */
export function keepInitialWithName(name: string): string {
  return name.replace(/(\S)\s+([A-ZÀ-Þ]\.?)$/, "$1\u00a0$2");
}

/** Up to two letters for a face with no photo. */
export function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => Array.from(word.replace(/^[^A-Za-z\u00C0-\u024F]+/, ""))[0] ?? "")
    .filter(Boolean);
  const pick = letters.length > 1 ? [letters[0], letters[letters.length - 1]] : letters;
  return pick.join("").toUpperCase();
}

export type GoingView = {
  /** The registration total, or null under the show-from line (people show, no number does). */
  total: number | null;
  platforms: { key: string; label: string; count: number; url?: string }[];
  unread: string[];
  readTime: string | null;
  /** "Some people register on more than one platform." applies. */
  overlapNote: boolean;
  faces: GoingPerson[];
  /** "Going: A, B and 9 more." or null when no names are given. */
  goingText: string | null;
};

/** The registration total for a night, or null when nothing may be shown (under 10, over, or unread). */
export function visibleTotal(night: GoingNight | null, now: Date): number | null {
  if (!night || isOver(night, now)) return null;
  return Number.isInteger(night.total) && night.total >= SHOW_FROM ? night.total : null;
}

function goingText(people: GoingPerson[], more: number, showMore: boolean): string | null {
  const names = people.slice(0, PEOPLE_MAX).map((p) => keepInitialWithName(p.name));
  const rest = showMore ? more + Math.max(0, people.length - PEOPLE_MAX) : 0;
  if (names.length === 0) return null;
  if (rest > 0) return `Going: ${names.join(", ")} and ${rest} more.`;
  // The same shape as remotebuilders.io: "Going: A, B, C." (no double full stop after an initial).
  const list = names.join(", ");
  return `Going: ${list}${list.endsWith(".") ? "" : "."}`;
}

/**
 * Everything the page shows for a night, or null when it shows nothing. Under
 * the show-from line the faces and names still show (every detail we have), but
 * no number does: no total, no platform counts, no "and N more".
 */
export function viewNight(night: GoingNight | null, read: string, now: Date): GoingView | null {
  if (!night || isOver(night, now)) return null;
  const total = visibleTotal(night, now);
  if (total === null) {
    if (night.people.length === 0) return null;
    return {
      total: null,
      platforms: [],
      unread: [],
      readTime: null,
      overlapNote: false,
      faces: night.people.slice(0, PEOPLE_MAX),
      goingText: goingText(night.people, night.more, false),
    };
  }
  const keys = platformKeys(night.platforms);
  const platforms = keys
    .filter((k) => !night.platforms[k].error && (night.platforms[k].count ?? 0) > 0)
    .map((k) => ({
      key: k,
      label: platformLabel(k),
      count: night.platforms[k].count as number,
      url: night.platforms[k].url,
    }));
  const unread = keys.filter((k) => night.platforms[k].error).map(platformLabel);
  return {
    total,
    platforms,
    unread,
    readTime: formatReadTime(read),
    overlapNote: platforms.length > 1,
    faces: night.people.slice(0, PEOPLE_MAX),
    goingText: goingText(night.people, night.more, true),
  };
}

/** The pill on a card: "23 registered" from 10, otherwise null. */
export function pillText(night: GoingNight | null, now: Date): string | null {
  const total = visibleTotal(night, now);
  return total === null ? null : `${total} registered`;
}

// ---------------------------------------------------------------------------
// The sentence with no figure

export type OpenPlatform = { label: string; url: string };

/** "luma", "meetup", "balisquad" or "nomeo" for a registration link, else null. */
export function platformOfUrl(value: string | null | undefined): string | null {
  const n = normaliseUrl(value);
  if (!n) return null;
  const host = n.split("/")[0];
  if (host === "luma.com") return "luma";
  if (host === "meetup.com") return "meetup";
  if (host === "balisquad.com") return "balisquad";
  if (host === "nomeo.io") return "nomeo";
  return null;
}

/** The platforms the night's own data already links to, in the usual order. Never invents a URL. */
export function openPlatforms(urls: (string | null | undefined)[]): OpenPlatform[] {
  const found = new Map<string, string>();
  for (const url of urls) {
    const platform = platformOfUrl(url);
    if (platform && url && !found.has(platform)) found.set(platform, url);
  }
  return PLATFORM_ORDER.filter((k) => found.has(k)).map((k) => ({
    label: platformLabel(k),
    url: found.get(k) as string,
  }));
}
