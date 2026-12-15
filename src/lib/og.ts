import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import eventShareImageList from "@/data/event-share-images.json";

// Share cards: the image WhatsApp, Telegram, LinkedIn, X, Slack and iMessage
// show when a link is pasted. Source and render script: scripts/og-cards/.
//
// Next replaces a layout's openGraph/twitter object wholesale when a page sets
// its own, and it never fills in og:url from the canonical. A page that set
// `openGraph` without `images`, or only `alternates`, therefore shared with the
// home page's url and title and sometimes no image. Wrap every page's metadata
// in withShareCard() and it can't go wrong: it fills whatever the page left out
// from the page's own title, description and canonical, and keeps what it set.

/** The default 1200x630 card (also named by src/lib/schema.ts). */
export const OG_IMAGE_PATH = "/og-image.png";
/** The card for the /join link (bstc-join points at it too). */
export const OG_JOIN_IMAGE_PATH = "/og-join.png";
/** The room card (30 Nov 2026): the default card's words beside a real crowd photo. Used by /events,
 *  /drinks-and-dinner, /how-i-build-with-ai, /community, /about and /sponsors; event and edition pages
 *  keep their own photo. */
export const OG_ROOM_IMAGE_PATH = "/og-room.jpg";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** What the cards say, for alt text. */
export const OG_IMAGE_ALT =
  "Bali Startup & Tech. Southeast Asia's largest tech community. Founders, builders and tech people in Bali. Free to join. Member portraits.";
export const OG_ROOM_IMAGE_ALT =
  "Bali Startup & Tech. Southeast Asia's largest tech community. Founders, builders and tech people in Bali. Free to join. A packed garden crowd at a Bali Startup & Tech night.";
export const OG_JOIN_IMAGE_ALT =
  "Join Bali Startup & Tech. Free. Takes about 30 seconds. balistartupandtech.com/join. Member portraits.";

/** The room card, ready for a page's openGraph.images. */
export function roomShareImage() {
  return ogImage(OG_ROOM_IMAGE_ALT, OG_ROOM_IMAGE_PATH);
}

export function ogImage(alt: string = OG_IMAGE_ALT, path: string = OG_IMAGE_PATH) {
  return { url: path, width: OG_WIDTH, height: OG_HEIGHT, alt };
}

// An event page shares its cover cut to a light 1200x630 JPEG in public/images/og/events/, not the cover
// itself, which can be an original of up to 8 MB. scripts/og-cards/event-covers.mjs makes them and this list.
const EVENT_SHARE_IMAGES: Record<string, { url: string; alt: string } | undefined> = eventShareImageList;

/** An event's share image, or undefined when its cover has none (a cover with an AI provenance marker is
 *  never re-encoded). The alt is the event's coverImageAlt, else a short description of the photo. */
export function eventShareImage(coverImage?: string, coverImageAlt?: string) {
  const img = coverImage ? EVENT_SHARE_IMAGES[coverImage] : undefined;
  return img ? ogImage(coverImageAlt || img.alt, img.url) : undefined;
}

type Titleish = Metadata["title"];

function plainTitle(title: Titleish): string | undefined {
  if (!title) return undefined;
  if (typeof title === "string") {
    // The root layout's title template appends " | BSTC"; share titles do the
    // same, except where the title already names BSTC (see pageTitle()).
    return /\bBSTC\b/.test(title) ? title : `${title} | ${SITE.name}`;
  }
  if ("absolute" in title && title.absolute) return title.absolute;
  if ("default" in title && title.default) return title.default;
  return undefined;
}

function asList<T>(v: T | T[] | undefined | null): T[] {
  return v == null ? [] : Array.isArray(v) ? v : [v];
}

/** Gives a page's metadata a complete share card: og:image (with size and alt), og:url, og:title,
 *  og:description and a summary_large_image Twitter card. Whatever the page already set wins. */
export function withShareCard(meta: Metadata): Metadata {
  const og = (meta.openGraph ?? {}) as NonNullable<Metadata["openGraph"]>;
  const tw = (meta.twitter ?? {}) as NonNullable<Metadata["twitter"]>;

  const title = (og.title as string | undefined) ?? plainTitle(meta.title) ?? SITE.fullName;
  const description = (og.description as string | undefined) ?? meta.description ?? SITE.description;
  const canonical = meta.alternates?.canonical;
  const url = og.url ?? (typeof canonical === "string" ? canonical : undefined);

  const images = (asList(og.images).length ? asList(og.images) : [ogImage()]).map((img) => {
    const d = (typeof img === "string" || img instanceof URL ? { url: img } : img) as {
      url: string | URL; width?: number; height?: number; alt?: string;
    };
    return { ...d, width: d.width ?? OG_WIDTH, height: d.height ?? OG_HEIGHT, alt: d.alt ?? title };
  });

  return {
    ...meta,
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE.fullName,
      ...og,
      title,
      description,
      ...(url ? { url } : {}),
      images,
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
      ...tw,
    } as Metadata["twitter"],
  };
}
