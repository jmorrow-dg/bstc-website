// Real photos from Bali Startup & Tech nights (src/data/event-photos.json): 25 from
// the Remote Builders site, copied 11 Nov 2026, and 6 from the Meetup event albums
// added 29 Nov 2026, all from nights in Canggu; plus 24 of the organisers' own
// photos added 30 Nov 2026, whose venue isn't recorded.
//
// Nobody recorded which night, series or venue each photo shows. So captions
// only ever say they're from Bali Startup & Tech nights, never a particular
// night, series or venue. The order below only picks what looks right at the
// top of each page; it says nothing about where a photo was taken.
import data from "../data/event-photos.json";

export interface EventPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export const EVENT_PHOTOS: EventPhoto[] = (data as { photos: EventPhoto[] }).photos;

export const PHOTO_CAPTION =
  "Photos from Bali Startup & Tech nights. They aren't tagged to a particular night.";

const byName = (name: string) => EVENT_PHOTOS.find((p) => p.src.endsWith(`undated_bstc_${name}.jpg`));

// Table and crowd shots first for the dinner, talk shots first for How I AI.
// Since 6 Dec 2026 each mix leads with faces, most of them smiling, in a full room; crowds seen
// from behind come later.
const DINNER_FIRST = ["smiling-crowd-by-the-bar", "long-table-dinner-group", "night-12", "long-table-smiles", "long-table-laughing", "group-photo-smiling", "night-14", "packed-room-standing", "full-house-wide", "dinner-tables-to-the-bar", "full-room-by-the-bar", "networking-busy-room", "garden-tables-evening", "packed-garden-under-trees", "mingling-between-tables", "garden-tables-crowd", "long-table-conversation", "garden-bar-crowd", "table-under-branded-screen", "garden-crowd-standing", "founder-long-table", "canggu-packed-night", "night-13", "night-06", "night-08", "night-11", "standing-by-dining-tables", "full-table-conversation"];
const TALKS_FIRST = ["speaker-and-packed-garden", "crowd-listening-wide", "audience-talk", "shoulder-to-shoulder-crowd", "crowd-watching-slides", "audience-facing-talk", "tables-facing-screen", "crowd-at-the-screen", "speaker-at-projector", "standing-crowd-listening", "presenter-and-tables", "speaker-slides", "night-19", "night-05", "canggu-crowd-garden", "night-18", "speaker-time-to-scale", "night-09", "garden-talk-crowd", "watching-talk-wooden-roof"];

export type PhotoMix = "dinner" | "talks" | "all";

/** Every photo, with the mix's preferred shots first. */
export function getEventPhotos(mix: PhotoMix = "all"): EventPhoto[] {
  const first = mix === "dinner" ? DINNER_FIRST : mix === "talks" ? TALKS_FIRST : [];
  const lead = photosByName(first);
  return [...lead, ...EVENT_PHOTOS.filter((p) => !lead.includes(p))];
}

/** The named photos, in the order given (names are the part after undated_bstc_). */
export function photosByName(names: readonly string[]): EventPhoto[] {
  return names.map(byName).filter((p): p is EventPhoto => Boolean(p));
}

// The home page photo band: smiling, full rooms first, then talks and tables (6 Dec 2026).
export const HOME_BAND = [
  "smiling-crowd-by-the-bar",
  "night-12",
  "packed-garden-under-trees",
  "long-table-smiles",
  "speaker-and-packed-garden",
  "night-13",
  "crowd-listening-wide",
  "networking-busy-room",
] as const;

/** Landscape photos only, for strips where tall photos would crop badly. */
export function landscape(photos: EventPhoto[]): EventPhoto[] {
  return photos.filter((p) => p.width > p.height);
}

// The crowd photo in each page's first screen (HeroPhoto). One per page, true colour, 4:3.
// Leads avoid full-house-wide and packed-room-standing: their blurred table-tent QR codes show at hero size.
// The home hero isn't here: its duotone photo is part of the home design.
// 6 Dec 2026: each one shows faces, most of them smiling, where some showed a crowd from behind.
export const HERO_PHOTOS = {
  about: "night-12",
  events: "smiling-crowd-by-the-bar",
  drinksAndDinner: "long-table-dinner-group",
  howIBuildWithAi: "speaker-and-packed-garden",
  community: "long-table-smiles",
  sponsors: "networking-busy-room",
} as const;

// The /sponsors strip beside the stat tiles: the room a sponsor reaches.
export const SPONSOR_STRIP = [
  "smiling-crowd-by-the-bar",
  "speaker-and-packed-garden",
  "crowd-listening-wide",
  "night-12",
] as const;

/** One named photo; throws so a typo fails the build instead of shipping an empty hero. */
export function photoByName(name: string): EventPhoto {
  const photo = byName(name);
  if (!photo) throw new Error(`No event photo named ${name} in src/data/event-photos.json`);
  return photo;
}
