// Member perks data and helpers.
//
// Open programmes in src/data/perks.json come from the Remote Builders feed,
// where those programmes are edited (scripts/refresh-perks.mjs). Each was read
// on the vendor's page on its own "checked" date, and claim_route says whether
// you apply direct or through a partner.
//
// "exclusive" and "local" entries are example listings. Ones still marked
// example are members-only deals being negotiated, so every one shows a visible
// "Example" stamp, no link and no value. Local partners are unnamed on purpose.
// An example marked unavailable is not currently available and must not be
// described as in negotiation.
//
// Community offers in src/data/member-offers.json are separate, in three
// groups. available_now: terms are stated. A card may link to a public
// application page. Private codes and unique coupon links stay off the page,
// and those offers are claimed by messaging us. coming_soon: a benefit is
// agreed and is not claimable here yet. in_discussion: a live conversation
// with no agreed benefit, so no figure is stated.
//
// An open programme can also carry member_status "available_now". It is then
// shown in the Available now group instead of its category, and it keeps its
// vendor link. Counts below are derived from these entries.
//
// withTerms, activation and terms stay on PerkFacts so the homepage can keep
// reading them. They map to available now community offers, coming soon, and
// in discussion. The homepage file itself is unchanged.
import perksFile from "@/data/perks.json";
import memberOffersFile from "@/data/member-offers.json";
import perkLogosFile from "@/data/perk-logos.json";

export type PerkType = "open" | "exclusive" | "local" | "member";

export type MemberStatus = "available_now" | "coming_soon" | "in_discussion";

export type Perk = {
  id: string;
  company: string;
  programme?: string;
  website?: string;
  type: PerkType;
  status: string;
  verified: boolean;
  category: string;
  headline?: string;
  offer: string;
  value_usd?: number;
  one_line?: string;
  eligibility?: string;
  bootstrapped_ok?: boolean;
  claim_url?: string;
  claim_route?: string;
  claim_status?: string;
  status_note?: string;
  member_status?: MemberStatus;
  agreed_on?: string;
  indonesia?: { status: string; note: string };
  notes?: string;
  featured?: boolean;
  checked?: string;
};

type PerksFile = {
  checked: string;
  note: string;
  categories: string[];
  perks: Perk[];
};

type MemberOffersFile = {
  note: string;
  perks: Perk[];
};

const DATA = perksFile as PerksFile;
const MEMBER_DATA = memberOffersFile as MemberOffersFile;

export const PERKS_CHECKED = DATA.checked;
export const PERK_CATEGORIES = DATA.categories;
export const ALL_PERKS: Perk[] = [...DATA.perks, ...MEMBER_DATA.perks];

export function isOpen(perk: Perk): boolean {
  return perk.type === "open";
}

export function isExample(perk: Perk): boolean {
  return perk.type === "exclusive" || perk.type === "local";
}

type PerkLogoFile = { logos: Record<string, string> };

const PERK_LOGOS = (perkLogosFile as PerkLogoFile).logos;

/**
 * Public path for a saved company mark, or null when the card should use the
 * monogram. Example listings and unnamed local partners never get a brand
 * logo, even if a file is mapped for that id.
 */
export function perkLogoSrc(perk: Perk): string | null {
  if (isExample(perk)) return null;
  const file = PERK_LOGOS[perk.id];
  if (!file || !/^[a-z0-9.-]+\.png$/.test(file)) return null;
  return `/perks/logos/${file}`;
}

export function isMember(perk: Perk): boolean {
  return perk.type === "member";
}

export function isUnavailable(perk: Perk): boolean {
  return isExample(perk) && perk.status === "unavailable";
}

export const OPEN_PERKS = ALL_PERKS.filter(isOpen);
export const EXAMPLE_PERKS = ALL_PERKS.filter(isExample);
export const LOCAL_EXAMPLES = ALL_PERKS.filter((p) => p.type === "local");
export const MEMBER_PERKS = ALL_PERKS.filter(isMember);
// Community offers first, then open programmes that carry a member status.
export const STATUS_PERKS = [
  ...MEMBER_PERKS,
  ...OPEN_PERKS.filter((p) => p.member_status),
];

// Brief order for the three groups on /perks. Unknown ids stay at the end.
const STATUS_ORDER = [
  "zendesk-partner",
  "apollo-community",
  "circleback",
  "carta-referral",
  "beehiiv",
  "amplitude",
  "carta",
  "fibery",
  "close-crm",
  "sendpulse",
  "monday",
  "granola-community",
  "riverside",
  "jepto",
  "transferchain",
  "pictory",
  "clevertap",
  "slack-community",
  "fraudblocker",
  "airwallex-community",
  "algolia-community",
  "worldfirst",
  "jam-doughnut",
  "gumlet",
];

function byBrief(perks: Perk[]): Perk[] {
  const rank = (id: string) => {
    const index = STATUS_ORDER.indexOf(id);
    return index === -1 ? STATUS_ORDER.length : index;
  };
  return [...perks].sort((a, b) => rank(a.id) - rank(b.id));
}

export type PerkFacts = {
  open: number;
  direct: number;
  partner: number;
  examples: number;
  negotiating: number;
  negotiatingLocal: number;
  negotiatingTools: number;
  unavailable: number;
  local: number;
  confirmed: number;
  approved: number;
  withTerms: number;
  activation: number;
  terms: number;
  pending: number;
  availableNow: number;
  availableCommunity: number;
  availablePublic: number;
  comingSoon: number;
  inDiscussion: number;
};

export function perkFacts(): PerkFacts {
  const partner = OPEN_PERKS.filter((p) => p.claim_route === "partner").length;
  const negotiating = EXAMPLE_PERKS.filter((p) => !isUnavailable(p));
  const unavailable = EXAMPLE_PERKS.filter(isUnavailable);
  const withStatus = (status: MemberStatus, perks: Perk[] = STATUS_PERKS) =>
    perks.filter((p) => p.member_status === status).length;
  const negotiatingLocal = negotiating.filter((p) => p.type === "local").length;
  const availableCommunity = withStatus("available_now", MEMBER_PERKS);
  const comingSoon = withStatus("coming_soon");
  const inDiscussion = withStatus("in_discussion");
  return {
    open: OPEN_PERKS.length,
    direct: OPEN_PERKS.length - partner,
    partner,
    examples: EXAMPLE_PERKS.length,
    negotiating: negotiating.length,
    negotiatingLocal,
    negotiatingTools: negotiating.length - negotiatingLocal,
    unavailable: unavailable.length,
    local: LOCAL_EXAMPLES.length,
    confirmed: availableCommunity,
    approved: 0,
    withTerms: availableCommunity,
    activation: comingSoon,
    terms: inDiscussion,
    pending: comingSoon + inDiscussion,
    availableNow: withStatus("available_now"),
    availableCommunity,
    availablePublic: withStatus("available_now", OPEN_PERKS),
    comingSoon,
    inDiscussion,
  };
}

export function perksMetaDescription(checkedLabel: string): string {
  const f = perkFacts();
  const parts = [
    `${f.open} open startup programmes, each checked on the vendor's own page by ${checkedLabel}.`,
    `${f.availableNow} available now (${f.availableCommunity} community offers and ${f.availablePublic} public programmes), ${f.comingSoon} coming soon and ${f.inDiscussion} in discussion.`,
    "Private codes and unique coupon links stay off this page.",
    `${f.negotiating} example ${f.negotiating === 1 ? "listing is" : "listings are"} still being negotiated.`,
  ];
  if (f.unavailable) {
    parts.push(
      `${f.unavailable} example ${f.unavailable === 1 ? "is" : "are"} not currently available.`
    );
  }
  return parts.join(" ");
}

export type MemberGroup = {
  id: string;
  title: string;
  intro: string;
  perks: Perk[];
};

export function memberGroups(perks: Perk[] = STATUS_PERKS): MemberGroup[] {
  const pick = (status: MemberStatus) => byBrief(perks.filter((p) => p.member_status === status));
  const now = pick("available_now");
  const soon = pick("coming_soon");
  const talks = pick("in_discussion");
  const groups: MemberGroup[] = [
    {
      id: "available-now",
      title: "Available now",
      intro: availableIntro(now),
      perks: now,
    },
    {
      id: "coming-soon",
      title: "Coming soon",
      intro: `${soon.length} ${soon.length === 1 ? "benefit is" : "benefits are"} agreed and ${soon.length === 1 ? "is" : "are"} not claimable from this page yet. Codes stay off this page.`,
      perks: soon,
    },
    {
      id: "in-discussion",
      title: "In discussion",
      intro: `${talks.length} ${talks.length === 1 ? "conversation is" : "conversations are"} under way. No member benefit has been agreed, so these cards state no discount and there is nothing to claim.`,
      perks: talks,
    },
  ];
  return groups.filter((group) => group.perks.length > 0);
}

function availableIntro(now: Perk[]): string {
  const community = now.filter(isMember).length;
  const open = now.filter(isOpen).length;
  const linked = now.filter((p) => isMember(p) && p.claim_url).length;
  const parts = [
    `${community} community ${community === 1 ? "offer has" : "offers have"} agreed terms, stated on each card.`,
  ];
  if (linked) {
    parts.push(
      `${linked} ${linked === 1 ? "card links" : "cards link"} to a public application page.`
    );
  }
  parts.push(
    "Private codes and unique coupon links are not published here. Some offers are claimed by messaging us, and some are not open to claim on this page yet."
  );
  if (open) {
    parts.push(
      `${open} ${open === 1 ? "is a public programme" : "are public programmes"} you apply for on the vendor's own page.`
    );
  }
  return parts.join(" ");
}

export function memberStamp(status: MemberStatus): string {
  switch (status) {
    case "available_now":
      return "Available now";
    case "coming_soon":
      return "Coming soon";
    case "in_discussion":
      return "In discussion";
  }
}

export function memberDateLabel(status: MemberStatus): string {
  switch (status) {
    case "available_now":
    case "coming_soon":
      return "Agreed";
    case "in_discussion":
      return "Noted";
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function claimDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

/** "2026-10-25" -> "25 Oct 2026" (Australian order, no time zone shifts). */
export function formatChecked(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  if (!y || !m || !d) return iso;
  return `${d} ${months[m - 1]} ${y}`;
}

/** Display tidy only: a few notes shout "NEEDS"; the data stays as it is. */
export function tidy(text: string): string {
  return text.replace(/\bNEEDS\b/g, "Needs");
}

// Within a category: open programmes first, then examples; featured first
// inside each kind; otherwise data order. Member offers are not in this list.
function rank(perk: Perk): number {
  return (isOpen(perk) ? 0 : 2) + (perk.featured ? 0 : 1);
}

export type PerkGroup = {
  category: string;
  slug: string;
  perks: Perk[];
  open: number;
  examples: number;
  unavailable: number;
};

export function groupPerks(perks: Perk[] = ALL_PERKS): PerkGroup[] {
  return PERK_CATEGORIES.map((category) => {
    const inCat = perks
      .map((perk, index) => ({ perk, index }))
      .filter(
        ({ perk }) =>
          perk.category === category &&
          !perk.member_status &&
          (isOpen(perk) || isExample(perk))
      )
      .sort((a, b) => rank(a.perk) - rank(b.perk) || a.index - b.index)
      .map(({ perk }) => perk);
    const open = inCat.filter(isOpen).length;
    const unavailable = inCat.filter(isUnavailable).length;
    const examples = inCat.filter((p) => isExample(p) && !isUnavailable(p)).length;
    return {
      category,
      slug: slugify(category),
      perks: inCat,
      open,
      examples,
      unavailable,
    };
  }).filter((group) => group.perks.length > 0);
}

export function catalogueCount(group: Pick<PerkGroup, "open" | "examples" | "unavailable">): string {
  const bits: string[] = [];
  if (group.open) bits.push(`${group.open} ${group.open === 1 ? "programme" : "programmes"}`);
  if (group.examples) bits.push(`${group.examples} ${group.examples === 1 ? "example" : "examples"}`);
  if (group.unavailable) bits.push(`${group.unavailable} not available`);
  return bits.join(", ");
}

export function memberCount(perks: Perk[]): string {
  const open = perks.filter(isOpen).length;
  const member = perks.length - open;
  const bits: string[] = [];
  if (open) bits.push(`${open} ${open === 1 ? "programme" : "programmes"}`);
  if (member) bits.push(`${member} ${member === 1 ? "member offer" : "member offers"}`);
  return bits.join(", ");
}

/** The minimal index the client-side finder needs. */
export type PerkKind = "open" | "member" | "example";

export type PerkIndexEntry = {
  id: string;
  kind: PerkKind;
  category: string;
  bootstrappedOk: boolean | null;
  unavailable: boolean;
  hay: string;
};

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function perkKind(perk: Perk): PerkKind {
  if (isOpen(perk)) return "open";
  if (isMember(perk)) return "member";
  return "example";
}

export function perkIndex(perks: Perk[] = ALL_PERKS): PerkIndexEntry[] {
  return perks.map((p) => ({
    id: p.id,
    kind: perkKind(p),
    category: p.category,
    bootstrappedOk: typeof p.bootstrapped_ok === "boolean" ? p.bootstrapped_ok : null,
    unavailable: isUnavailable(p),
    hay: normalise(
      [
        p.company,
        p.programme,
        p.headline,
        p.offer,
        p.one_line,
        p.eligibility,
        p.claim_status,
        p.status_note,
        p.notes,
        p.category,
      ]
        .filter(Boolean)
        .join(" ")
    ),
  }));
}

export function pickPerks(ids: string[]): Perk[] {
  return ids
    .map((id) => ALL_PERKS.find((p) => p.id === id))
    .filter((p): p is Perk => Boolean(p));
}
