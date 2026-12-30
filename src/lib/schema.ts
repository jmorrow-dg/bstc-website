import { CONTACT_EMAIL, EVENT_ORGANIZER, SITE } from "./constants";
import { canRsvpToEvent, isValidEventDate } from "./event-status";
import { getVenue, organizerWebsite } from "./venues";
import { OG_IMAGE_PATH } from "./og";
import type { BlogFrontmatter } from "./content";

export const personSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const personId = (name: string) =>
  `${SITE.url}/leadership#${personSlug(name)}`;

const HOW_I_AI_SERIES_ID = `${SITE.url}/how-i-build-with-ai#how-i-ai`;

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}#organization`,
    name: SITE.fullName,
    alternateName: [SITE.name, "Bali Tech Community", "BSTC Community", "Bali Startup & Tech"],
    url: SITE.url,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE.url}#logo`,
      url: `${SITE.url}/images/logo.png`,
      width: 248,
      height: 216,
    },
    image: `${SITE.url}${OG_IMAGE_PATH}`,
    description: SITE.description,
    slogan: "Signal over noise. Builders first.",
    founders: [
      { "@type": "Person", "@id": personId("Lachlan McRitchie"), name: "Lachlan McRitchie", jobTitle: "Co-founder & Primary Organiser" },
      { "@type": "Person", "@id": personId("Josh Morrow"), name: "Josh Morrow", jobTitle: "Co-founder & Growth Lead" },
      { "@type": "Person", "@id": personId("Matthew Carr"), name: "Matthew Carr", jobTitle: "Co-founder & Community Lead" },
    ],
    email: CONTACT_EMAIL,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Canggu",
      addressRegion: "Bali",
      addressCountry: "ID",
    },
    location: {
      "@type": "Place",
      name: SITE.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Canggu",
        addressRegion: "Bali",
        addressCountry: "ID",
      },
    },
    areaServed: [
      { "@type": "Country", name: "Indonesia" },
      { "@type": "Country", name: "Singapore" },
      { "@type": "Country", name: "Thailand" },
      { "@type": "Country", name: "Vietnam" },
      { "@type": "Country", name: "Philippines" },
      { "@type": "Country", name: "Malaysia" },
      { "@type": "Place", name: "Southeast Asia" },
    ],
    knowsAbout: [
      "Startup founder community",
      "Southeast Asia tech ecosystem",
      "Bali founder infrastructure",
      "PT PMA Indonesia setup",
      "Indonesia visa and KITAS",
      "Bali founder taxation",
      "Hiring developers in Indonesia",
      "AI-native company building",
      "Founder events in Bali",
      "Remote team management",
      "Coworking spaces in Bali",
      "Venture capital in Southeast Asia",
    ],
    keywords: [
      "Bali startup community",
      "Southeast Asia tech community",
      "Bali founders",
      "Canggu coworking",
      "Indonesia startup ecosystem",
      "AI founders Bali",
      "tech events Bali",
    ].join(", "),
    sameAs: [SITE.meetup, SITE.linkedin, SITE.instagram].filter(
      (url) => url !== "#"
    ),
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}#website`,
    name: SITE.fullName,
    alternateName: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "en",
    publisher: { "@id": `${SITE.url}#organization` },
  };
}

// ISO 8601 date-time with an explicit offset, as schema.org validFrom expects.
export function isIsoDateTimeWithZone(value?: string): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/.test(value) &&
    isValidEventDate(value.slice(0, 10)) &&
    !Number.isNaN(Date.parse(value))
  );
}

// Josh, 10 Nov 2026: the venue is the organiser of every event. Take the event's
// own `organizer` frontmatter (string or { name, url }) when present, otherwise
// the venue name (the text before the first comma of `venue`, e.g.
// "Yema Kitchen, Canggu" gives "Yema Kitchen"). A venue still marked TBA, or an
// empty one, gives undefined: no organiser is invented and BSTC is never named.
// When the event does not give a url, use the organiser's official site from
// organizerWebsite(). An explicit url wins. Nothing is invented, and the
// community homepage is not used as a stand-in.
export function getEventOrganizer(event: {
  organizer?: string | { name: string; url?: string };
  venue?: string;
}): { name: string; url?: string } | undefined {
  const own = typeof event.organizer === "string" ? { name: event.organizer } : event.organizer;
  let name = own?.name?.trim() ?? "";
  let url = typeof own?.url === "string" ? own.url.trim() : "";
  if (!name) {
    name = event.venue?.split(",")[0].trim() ?? "";
    url = "";
    if (!name || /^(tba|tbc|tbd)$/i.test(name)) return undefined;
  }
  if (!url) url = organizerWebsite(name) ?? "";
  return url ? { name, url } : { name };
}

// The BSTC team moderates every event. schema.org has no `moderator` property,
// so it is a plain `contributor` Organization. (A Role with roleName
// "Moderator" was not used: it could not be checked in the Rich Results Test or
// the schema.org validator from here, and the visible credit line already says
// "Moderated by".)
// Typed as optional so it can be spread into the Event node even where another
// branch (#42) sets a bare `contributor` reference; the full Organization wins.
export function getEventModeratorContributor(): {
  contributor?: { "@type": "Organization"; "@id": string; name: string; url: string };
} {
  return { contributor: {
    "@type": "Organization",
    "@id": `${SITE.url}#organization`,
    name: SITE.fullName,
    url: SITE.url,
  } };
}

export function getEventSchema(event: {
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  url: string;
  image?: string;
  status?: string;
  announced?: string;
  rsvpUrl?: string;
  organizer?: { name: string; url?: string };
  // Finish time (HH:MM, Bali time) from the night's own RSVP listing. Left out
  // when the listing has none: endDate is then omitted, never guessed.
  endTime?: string;
  // Only pass a photo verified for this exact event. Keep generic archive
  // photos in visible proof strips; Event schema uses the page cover below.
  photo?: string;
  // "how-i-ai" links the edition to the How I AI EventSeries.
  series?: string;
}, now: Date = new Date()) {
  if (!isValidEventDate(event.date)) return null;

  const named = event.organizer?.name ? event.organizer : EVENT_ORGANIZER;
  // Same lookup as getEventOrganizer, so a caller that passes only a name
  // still gets the official site. An explicit url wins.
  const organizerUrl = (named.url && named.url.trim()) || (named.name ? organizerWebsite(named.name) : "") || "";
  const organizer = { name: named.name, ...(organizerUrl && { url: organizerUrl }) };
  const statusMap: Record<string, string> = {
    upcoming: "https://schema.org/EventScheduled",
    completed: "https://schema.org/EventScheduled",
    cancelled: "https://schema.org/EventCancelled",
    postponed: "https://schema.org/EventPostponed",
  };
  const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
  const hasStart = hhmm.test(event.time);
  // Same Bali day, finishing after the start. Anything else is left out.
  const hasEnd = hasStart && hhmm.test(event.endTime ?? "") && event.endTime! > event.time;
  const venue = getVenue(event.venue);
  const images = [event.photo, event.image]
    .filter((src): src is string => Boolean(src))
    .map((src) => (src.startsWith("http") ? src : `${SITE.url}${src}`));
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${event.url}#event`,
    name: event.title,
    description: event.description,
    startDate: hasStart ? `${event.date}T${event.time}:00+08:00` : event.date,
    ...(hasEnd && { endDate: `${event.date}T${event.endTime}:00+08:00` }),
    eventStatus: statusMap[event.status || "upcoming"] || statusMap.upcoming,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    location: venue
      ? {
          "@type": "Place",
          name: venue.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: venue.streetAddress,
            addressLocality: venue.addressLocality,
            addressRegion: venue.addressRegion,
            postalCode: venue.postalCode,
            addressCountry: venue.addressCountry,
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: venue.latitude,
            longitude: venue.longitude,
          },
        }
      : {
          // Keep only the source venue name until an address is verified.
          "@type": "Place",
          name: event.venue,
        },
    ...(organizer.name && {
      organizer: {
        "@type": "Organization",
        name: organizer.name,
        ...(organizer.url && { url: organizer.url }),
      },
    }),
    ...getEventModeratorContributor(),
    ...(event.series === "how-i-ai" && {
      superEvent: { "@id": HOW_I_AI_SERIES_ID },
    }),
    image: images.length ? images : undefined,
    url: event.url,
    // Only open, future events advertise an available (free) ticket.
    ...(canRsvpToEvent(event, now) && {
      offers: {
        "@type": "Offer",
        ...(isIsoDateTimeWithZone(event.announced) && { validFrom: event.announced }),
        url: event.rsvpUrl,
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    }),
  };
}

// Upcoming nights for a hub page. Soonest first. Each ListItem carries the
// full Event, so the next real night is the one a machine cites. Dates, venues
// and prices come from the event files. Nothing is added here.
export function getEventItemListSchema(
  params: {
    name: string;
    description?: string;
    events: Parameters<typeof getEventSchema>[0][];
  },
  now: Date = new Date()
) {
  const events = params.events
    .map((event) => getEventSchema(event, now))
    .filter((event): event is NonNullable<ReturnType<typeof getEventSchema>> => event !== null);
  if (events.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: params.name,
    ...(params.description && { description: params.description }),
    numberOfItems: events.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: events.map((event, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: event.name,
      url: event.url,
      item: event,
    })),
  };
}

// The series page's EventSeries keeps its identity as editions change.
// Organiser and location come from the next listed night. Following and
// archived editions retain their own dates and canonical URLs in subEvent.
export function getEventSeriesSchema(params: {
  name: string;
  description: string;
  url: string;
  next?: NonNullable<ReturnType<typeof getEventSchema>>;
  following?: NonNullable<ReturnType<typeof getEventSchema>>[];
  archived?: NonNullable<ReturnType<typeof getEventSchema>>[];
}) {
  // Keep the series identity through a break in scheduled editions. An
  // archived edition can establish its organiser, but it cannot establish a
  // future location for the series.
  const anchor = params.next ?? params.following?.[0] ?? params.archived?.[0];
  if (!anchor?.organizer?.url) return null;
  return {
    "@context": "https://schema.org",
    "@type": "EventSeries",
    "@id": HOW_I_AI_SERIES_ID,
    name: params.name,
    description: params.description,
    url: params.url,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    organizer: anchor.organizer,
    ...(anchor.contributor && { contributor: anchor.contributor }),
    ...(params.next && { location: params.next.location }),
    subEvent: [...(params.next ? [params.next] : []), ...(params.following ?? []), ...(params.archived ?? [])],
  };
}

// One Event input for a listing page. The URL is the canonical /events page.
export function schemaEventFromListing(
  event: {
    title: string;
    description: string;
    date: string;
    time: string;
    endTime?: string;
    venue: string;
    slug: string;
    coverImage?: string;
    status?: string;
    rsvpUrl?: string;
    announced?: string;
    organizer?: string | { name: string; url?: string };
    type?: string;
  },
  photo?: string
) {
  return {
    title: event.title,
    description: event.description,
    date: event.date,
    time: event.time,
    endTime: event.endTime,
    venue: event.venue,
    url: `${SITE.url}/events/${event.slug}`,
    image: event.coverImage,
    status: event.status,
    rsvpUrl: event.rsvpUrl,
    announced: event.announced,
    organizer: getEventOrganizer(event),
    series: event.type === "how-i-build-with-ai" ? "how-i-ai" : undefined,
    photo,
  };
}

export function getFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function getBreadcrumbSchema(
  items: { name: string; url?: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url && { item: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url}` }),
    })),
  };
}

export function getPersonSchema(person: {
  name: string;
  role: string;
  bio?: string;
  image?: string;
  linkedin?: string;
  twitter?: string;
  email?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(person.name),
    name: person.name,
    jobTitle: person.role,
    ...(person.bio && { description: person.bio }),
    ...(person.image && { image: `${SITE.url}${person.image}` }),
    ...(person.email && { email: person.email }),
    worksFor: {
      "@type": "Organization",
      "@id": `${SITE.url}#organization`,
      name: SITE.fullName,
      url: SITE.url,
    },
    ...((person.linkedin || person.twitter) && {
      sameAs: [person.linkedin, person.twitter].filter(Boolean),
    }),
  };
}

export function getItemListSchema(params: {
  name: string;
  description?: string;
  items: { name: string; url: string; description?: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: params.name,
    ...(params.description && { description: params.description }),
    itemListElement: params.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url}`,
      name: item.name,
      ...(item.description && { description: item.description }),
    })),
  };
}

export function getArticleSchema(post: BlogFrontmatter, founders: readonly { name: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: post.author === SITE.fullName
      ? {
          "@type": "Organization",
          "@id": `${SITE.url}#organization`,
          name: SITE.fullName,
          url: SITE.url,
        }
      : {
          "@type": "Person",
          ...(founders.some((f) => f.name === post.author) && {
            "@id": personId(post.author),
            url: personId(post.author),
          }),
          name: post.author,
          ...(post.authorRole && { jobTitle: post.authorRole }),
        },
    publisher: {
      "@id": `${SITE.url}#organization`,
      "@type": "Organization",
      logo: { "@type": "ImageObject", "@id": `${SITE.url}#logo`, url: `${SITE.url}/images/logo.png` },
      name: SITE.fullName,
      url: SITE.url,
    },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
    image: `${SITE.url}/api/og?title=${encodeURIComponent(post.title)}&type=blog`,
    ...(post.tags && { keywords: post.tags.join(", ") }),
  };
}
