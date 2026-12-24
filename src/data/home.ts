// Static homepage content for the Global league design. Wording is carried
// over from the previous homepage (origin/main, 25 Oct 2026) unless a comment
// says otherwise. Lachlan confirmed the carried-over claims true on 28 Oct 2026;
// keep them.

import { MEETUP_CHECKED, MEMBERS_PLUS, SITE, STATS } from "@/lib/constants";

// Answer-first summary under the hero. Keep the approved member figure and its date together.
export const ENTITY = {
  text: `${SITE.fullName} (${SITE.name}) is Southeast Asia's largest tech community, built in Bali, with ${MEMBERS_PLUS} members on Meetup from ${STATS.countries}+ countries (${MEETUP_CHECKED}). Every BSTC event and joining are free. Join at`,
  joinLabel: `${SITE.domain}/join`,
  joinHref: `${SITE.joinForm}?src=home-entity`,
};

// Short answers for the community head terms. These use approved facts only.
export const HOME_ANSWERS: {
  question: string;
  answer: string;
  href?: string;
  linkLabel?: string;
}[] = [
  {
    question: "Who is BSTC for?",
    answer:
      "Bali Startup & Tech Community (BSTC) brings founders, entrepreneurs, engineers, operators, investors and remote builders together around tech in Bali.",
  },
  {
    question: "Where do founders meet in Bali?",
    answer:
      "BSTC meets in Canggu, Bali, at builder nights and networking drinks and dinner. See the next gathering on the events page.",
    href: "/events",
    linkLabel: "See upcoming BSTC events",
  },
  {
    question: "What does it cost?",
    answer:
      "Joining BSTC and attending every BSTC event are free. You order and pay for your own food and drinks at the venue.",
    href: "/join?src=home-answers",
    linkLabel: "Join BSTC for free",
  },
];

// Live routes checked on 14 Dec 2026. Keep this row focused on the cluster hubs.
export const HOME_GUIDE_LINKS: { href: string; label: string }[] = [
  { href: "/events", label: "Upcoming tech events in Bali" },
  { href: "/blog/cost-of-living-bali-founder-2026", label: "Cost of living in Bali for founders" },
  { href: "/blog/best-coworking-spaces-bali-founders-2026", label: "Coworking spaces in Bali for founders" },
  { href: "/blog/bali-angel-investors-2026", label: "Meeting angel investors in Bali" },
  { href: "/bali-vs/chiang-mai", label: "Compare Bali with Chiang Mai" },
];

export const FORMATS = [
  {
    title: "Networking Night",
    desc: "Founders, engineers and investors meet for introductions and conversations over drinks and dinner. Check the event calendar for the next date.",
    image: "/images/photos/events/2024-08_bstc_full-venue-wide.jpg",
    alt: "A packed room at a Bali Startup & Tech night in Canggu",
    href: "/events",
    linkLabel: "See upcoming dinners",
    badge: "See dates",
    imagePosition: "50% 50%",
  },
  {
    title: "How I AI",
    desc: "Live AI builds by real practitioners. Intel Drop. Builder Spotlights. The Money Round. Real tools, real revenue.",
    // A real photo of a talk at a past night (6 Dec 2026): an event's picture is a photo, never artwork.
    image: "/images/photos/events/undated_bstc_speaker-and-packed-garden.jpg",
    alt: "A speaker talking to a packed garden of founders at a Bali Startup & Tech night",
    href: "/how-i-build-with-ai",
    linkLabel: "About How I AI",
    badge: "See dates",
    imagePosition: "50% 50%",
  },
] as const;

// Approved replacement for the retired audience percentages.
export const ROOM_MIX =
  "Funded founders, ex-FAANG engineers, operators, VCs, angel investors and remote builders.";

export const VALUES = [
  {
    title: "Signal > noise",
    description:
      "Every interaction should add value. We focus on substance over hype, builders over talkers.",
  },
  {
    title: "No hard selling",
    description:
      "Build relationships, not transactions. Leave the pitch at the door. Connect authentically.",
  },
  {
    title: "Builders first",
    description:
      "We prioritise founders and operators who are actually building things. Doers, not dreamers.",
  },
] as const;

// Confirmed true by Lachlan, 28 Oct 2026
// (the "Members building at" band)
export const CREDIBILITY = [
  "Ex-Google",
  "Ex-Meta",
  "Ex-Stripe",
  "Ex-Shopify",
  "Ex-Uber",
  "Ex-Grab",
  "Ex-Sea",
  "Ex-Gojek",
  "YC Alumni",
  "Techstars",
] as const;

// Verbatim from the previous homepage. Mia's quote leads.
export const TESTIMONIALS = [
  {
    quote:
      "Thank you very much Bali Startup and Tech for being one of the best tech communities in Bali. You meet such awesome people who are genuinely building great things, it's a super social and community vibe and it's so needed especially when everyone is scaling with AI. Love these events!",
    name: "Mia",
    role: "Founder / CEO",
    context: "Regular attendee",
  },
  {
    quote:
      "This is the first time I've eaten fish in 15 years. Thanks for hosting the night.",
    name: "Tom",
    role: "LinkedIn Agency, $50K+ MRR",
    context: "At a BSTC private dinner",
  },
  {
    quote:
      "The quality of people in the room is unmatched. I've met more relevant connections at one BSTC event than six months of conferences.",
    name: "BSTC Member",
    role: "SaaS Founder, Series A",
    context: "Networking Night",
  },
  {
    quote:
      "The 'no hard selling' rule changes everything. You can have real conversations without watching your back. This is how tech events should be.",
    name: "BSTC Member",
    role: "Angel Investor",
    context: "Networking Night",
  },
] as const;

// Guides hub topics (from the approved mock-up). Any post not listed here
// still appears, under "More guides", so new posts never drop off the hub.
export const GUIDE_TOPICS: { title: string; slugs: string[] }[] = [
  {
    // Arrival funnel: partners link newcomers to /new-to-bali (the checklist).
    title: "New to Bali",
    slugs: [
      "new-to-bali-first-week-checklist",
      "banking-in-bali-for-foreigners",
      "running-an-agency-from-bali",
      "ecommerce-business-from-bali",
    ],
  },
  {
    title: "Finding your people in Bali",
    slugs: [
      "tech-communities-in-bali",
      "meet-founders-in-bali",
      "digital-nomad-community-bali",
    ],
  },
  {
    title: "Living in Bali",
    slugs: [
      "living-in-bali",
      "cost-of-living-bali-founder-2026",
      "canggu-founders-neighbourhood-guide",
      "best-coworking-spaces-bali-founders-2026",
      "best-bali-villas-founder-retreats-team-offsites-2026",
      "why-bali-for-startups",
      "bali-tech-ecosystem-2026-guide",
    ],
  },
  {
    title: "Company, visa and tax",
    slugs: [
      "indonesia-startup-visa-guide",
      "pt-pma-indonesia-founder-playbook-2026",
      "bali-founder-tax-guide-2026",
    ],
  },
  {
    title: "Hiring and teams",
    slugs: [
      "hiring-developers-indonesia-founders-guide-2026",
      "find-technical-cofounder-bali",
      "remote-team-management-from-bali",
    ],
  },
  {
    title: "AI",
    slugs: [
      "end-of-subsidised-ai-claude-code-pricing-sea-founders-2026",
      "ai-tools-founders-2026",
      "making-money-with-ai-2026",
      "rise-of-ai-agencies-bali",
      "state-of-ai-southeast-asia-2026",
    ],
  },
  {
    title: "Investors",
    slugs: [
      "bali-angel-investors-2026",
      "singapore-vcs-guide-southeast-asia-founders-2026",
      "what-investors-look-for-southeast-asia",
    ],
  },
  {
    title: "Events and community",
    slugs: [
      "what-is-bstc",
      "best-tech-events-bali",
      "how-to-network-at-tech-events",
      "how-to-run-tech-hackathon-bali-operator-playbook",
      "founder-spotlight-building-from-bali",
    ],
  },
  {
    title: "City comparisons",
    slugs: [
      "bali-vs-chiang-mai-vs-lisbon-founders-2026",
      "bali-vs-jakarta-for-founders-2026",
    ],
  },
];

// Perks teaser: six open programmes and three examples, by id in perks.json.
export const TEASER_OPEN_PERKS = ["cloudflare", "vercel", "posthog", "elevenlabs", "notion", "airwallex"];
export const TEASER_EXAMPLE_PERKS = ["lovable", "granola", "wispr-flow"];
