// Single source for the public contact address (site copy, schema, forms).
// hello@bstc.community bounced (no MX/A/NS records, checked 25 Oct 2026), so the
// site (and SPONSOR_CONFIG.contactEmail) uses the Remote Builders inbox.
// Keep public/llms.txt in step when this changes.
export const CONTACT_EMAIL = "hello@remotebuilders.io";

// Organiser of record for events, used in Event schema `organizer`.
// Josh, 10 Nov 2026: the venue is the organiser on every event and the BSTC
// team is the moderator (schema `contributor`, see getEventSchema). The venue is
// derived per event by getEventOrganizer() in schema.ts, so this default stays
// empty: an event with no venue data omits `organizer` rather than naming BSTC.
export const EVENT_ORGANIZER: { name: string; url?: string } = {
  name: "",
  url: "",
};

// When the public counts were last read. Shown beside each count, so re-read
// and update these together. Meetup: its group page. WhatsApp: Lachlan's answer.
export const MEETUP_CHECKED = "28 Nov 2026";
// Meetup members as shown on the site (rounded down from 2,858, read 28 Nov 2026).
// Keep in step with STATS.members.
export const MEMBERS_PLUS = "2,850+";
export const WHATSAPP_CHECKED = "28 Oct 2026";

export const SITE = {
  name: "BSTC",
  fullName: "Bali Startup & Tech Community",
  // Confirmed true by Lachlan, 28 Oct 2026
  tagline: "Southeast Asia's Largest Tech Community",
  description:
    // Josh approved the largest-tech-community line on 28 Oct 2026;
    // the only current member figure is his 1 Dec 2026 ruling.
    `Southeast Asia's largest tech community. ${MEMBERS_PLUS} members on Meetup from 100+ countries (${MEETUP_CHECKED}). Free founder and builder events in Bali.`,
  // The host Vercel serves: the bare domain redirects to www, so canonicals,
  // the sitemap and schema use www. If the bare domain is ever made primary in
  // Vercel, change this back in the same release.
  url: "https://www.balistartupandtech.com",
  domain: "balistartupandtech.com",
  altDomain: "bstc.community",
  meetup: "https://www.meetup.com/bali-start-ups-tech-community/",
  // Public join gate: the native /join form (rewritten to bstc-join), which
  // saves each member before showing the chat link, so the invite never
  // appears in public code. Call sites add ?src=<placement> for attribution.
  // Replaced the Tally form (https://tally.so/r/KY5AMM) on 26 Oct 2026.
  joinForm: "/join",
  // Public member directory (Remote Builders); joining via /join adds a profile.
  memberDirectory: "https://remotebuilders.io/directory/",
  linkedin: "https://www.linkedin.com/groups/14424020/",
  instagram: "https://www.instagram.com/bali_tech_community/",
  founded: "2023",
  location: "Canggu, Bali, Indonesia",
};

// One source for community stats. Hardcoded copy (incl. public/llms.txt) must
// match these values.
// Source: the BSTC Meetup group page
// (https://www.meetup.com/bali-start-ups-tech-community/), read 28 Nov 2026:
// 2,858 members, rating 4.66 (shown 4.7) from 158 ratings; 56 nights held
// (Meetup event history, src/data/event-history.json, checked 28 Nov 2026).
// Shown rounded down: members "2,850+", events "55+".
export const STATS = {
  members: 2850,
  events: 55,
  // Meetup group page, read 28 Nov 2026: 4.66 shown as 4.7, from 158 ratings.
  rating: 4.7,
  ratingCount: 158,
  // Confirmed true by Lachlan, 28 Oct 2026
  countries: 100,
};

// About 4,500 people have come to BSTC nights since October 2023: the
// organisers' own approximate count (Lachlan, 28 Nov 2026). Always say "about"
// and credit it to the organisers.
export const ATTENDEES_LINE =
  "About 4,500 people at our nights since October 2023 (organisers' count, 28 Nov 2026).";

// The home page's "community in numbers" block, read 28 Nov 2026 (Lachlan, who
// asked for the current, dated figures). Kept apart from STATS above, which other
// pages and public/llms.txt still quote at their own 25 Oct dates.
// - members, rating, ratingCount: Meetup's public group stats (GraphQL), read
//   28 Nov 2026: 2,858 members, 4.66 average (shown 4.7) from 158 ratings.
// - nights: 56 BSTC nights held since October 2023, from the Meetup event
//   history (remote-builders content/event-history.json), checked 28 Nov 2026.
// - attendees: about 4,500 people at BSTC nights since October 2023, the
//   organisers' own approximate count given 28 Nov 2026. Never shown as exact.
// - countries stays "100+" (STATS.countries): another site reads that phrase.
// - /join shows attendees, members, rating and ratingCount with this date too
//   (the join app's index.html, behind the /join rewrite): change both together.
export const HOME_COUNTS_CHECKED = "28 Nov 2026";
export const HOME_COUNTS = {
  attendees: 4500,
  members: 2858,
  nights: 56,
  rating: 4.7,
  ratingCount: 158,
};

export const NAV_LINKS = [
  { label: "Events", href: "/events" },
  { label: "Drinks & Dinner", href: "/drinks-and-dinner" },
  { label: "How I AI", href: "/how-i-build-with-ai" },
  { label: "Members", href: "/#members" },
  { label: "Perks", href: "/perks" },
  { label: "Podcast", href: "/podcast" },
  { label: "Community", href: "/community" },
  { label: "Sponsors", href: "/sponsors" },
  { label: "Blog", href: "/blog" },
] as const;

// Global league "Season" kit (25 Oct 2026). Mirrors tailwind.config.ts.
export const BRAND = {
  colors: {
    paper: "#F4F4F1",
    red: "#B5241F",
    redDeep: "#7E1714",
    navy: "#13213C",
    chalk: "#DCDAD3",
    crest: "#1A1A1A",
    white: "#FFFFFF",
    slate: "#4A5468",
  },
} as const;

// TODO(josh): fill these in as links/keys become available.
// All values are safe placeholders — the page renders gracefully when empty.
export const SPONSOR_CONFIG = {
  // Cal.com booking URL for sponsor intro calls. Leave "" to fall back to /sponsors/apply.
  // Example: "https://cal.com/josh-morrow/sponsor-intro"
  calUrl: "",

  // "As featured in" press hit. Leave title="" to hide the row.
  press: {
    title: "", // e.g. "Korea IT Times"
    url: "", // full article URL
    quote: "", // optional pull-quote (1 sentence)
  },

  // Logo wall. Add objects to render. Empty until partners are confirmed.
  // Anthropic pending global-partnership-program approval — do not add until approved.
  partners: [] as { name: string; url?: string; logoSrc?: string }[],

  // Sponsor contact shown on /sponsors and /sponsors/apply.
  contactEmail: CONTACT_EMAIL,

  // Shown before every price. Confirm the currency before merging.
  currency: "US$",

  // 20%-off pricing. Update here, not in the page component.
  tiers: {
    event: { price: 2000, period: "per event" },
    quarterly: { price: 9600, period: "per quarter" },
    annual: { price: 36000, period: "per year" },
  },
} as const;
