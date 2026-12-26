/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.meetup.com",
      },
    ],
  },
  // /join is the native BSTC join form, served from the bstc-join project and
  // proxied here so the address stays balistartupandtech.com/join (?src= is kept).
  // It saves each member before showing the community links. Replaces the Tally page.
  rewrites: async () => [
    { source: "/join", destination: "https://bstc-join.vercel.app/join" },
    { source: "/join/:path*", destination: "https://bstc-join.vercel.app/join/:path*" },
  ],
  redirects: async () => [
    // Event pages with no matching night in the BSTC Meetup history (same series,
    // same or next day), unpublished on 30 Nov 2026. The first four dinners and the
    // Builder Session came from the site's first build (4 Apr 2026); How I AI
    // Edition 19 (Wed 11 Nov 2026) was cancelled on Meetup. Each goes to its hub.
    ...[
      ["networking-night-january-2026", "/drinks-and-dinner"],
      ["networking-night-february-2026", "/drinks-and-dinner"],
      ["networking-night-march-2026", "/drinks-and-dinner"],
      ["flagship-networking-night-may-2026", "/drinks-and-dinner"],
      ["builder-session-ai-automation-march-2026", "/how-i-build-with-ai"],
      ["how-i-build-with-ai-edition-1", "/how-i-build-with-ai"],
      ["how-i-ai-edition-6", "/how-i-build-with-ai"],
      ["how-i-ai-edition-19", "/how-i-build-with-ai"],
    ].flatMap(([slug, hub]) => [
      { source: `/events/${slug}`, destination: hub, permanent: true },
      // How I AI editions were also served at /how-i-build-with-ai/<slug>.
      ...(hub === "/how-i-build-with-ai"
        ? [{ source: `/how-i-build-with-ai/${slug}`, destination: hub, permanent: true }]
        : []),
    ]),
    // BSTC takes January 2027 off: these five nights were cancelled on 21 Dec 2026.
    // How I AI is back on Wed 3 Feb and the dinner on Thu 11 Feb 2027.
    ...[
      ["how-i-ai-edition-25", "/how-i-build-with-ai"],
      ["how-i-ai-edition-26", "/how-i-build-with-ai"],
      ["how-i-ai-edition-27", "/how-i-build-with-ai"],
      ["how-i-ai-edition-28", "/how-i-build-with-ai"],
      ["networking-drinks-dinner-canggu-41", "/drinks-and-dinner"],
    ].flatMap(([slug, hub]) => [
      { source: `/events/${slug}`, destination: hub, permanent: true },
      ...(hub === "/how-i-build-with-ai"
        ? [{ source: `/how-i-build-with-ai/${slug}`, destination: hub, permanent: true }]
        : []),
    ]),
    // Hackathon Edition #1 (14 Jun 2026) never ran, so its page came down on
    // 29 Nov 2026 (Lachlan). Old links land on the events list.
    {
      source: "/events/hackathon-edition-1",
      destination: "/events",
      permanent: true,
    },
    // Duplicate of the 18 Jun 2026 flagship networking night (same date,
    // time, venue and RSVP link); removed in favour of the fuller listing.
    {
      source: "/events/networking-night-june-2026",
      destination: "/events/flagship-networking-night-june-2026",
      permanent: true,
    },
    // Short link for partners (coworking spaces, visa agents, villa managers)
    // to hand newcomers: /new-to-bali?src=partner-<slug>. The query string is
    // kept, and JoinSrcCarry credits a later signup to that partner.
    // Temporary, so the target can change later.
    {
      source: "/new-to-bali",
      destination: "/blog/new-to-bali-first-week-checklist",
      permanent: false,
    },
    // /chapters is the short link for chapter leads (shared in the WhatsApp and
    // Telegram groups). The form lives on remotebuilders.io/chapters/, where
    // ?src=bstc-chapters tags each application as coming from BSTC.
    {
      source: "/chapters",
      destination: "https://remotebuilders.io/chapters/?src=bstc-chapters#host",
      permanent: false,
    },
    // The addresses members type to sign in: the members' area's sign-in page,
    // one sign-in for both communities (the header's Sign in link, set in
    // src/lib/members-app.mjs). Temporary, so browsers don't keep them. With no
    // trailing slash (this site drops it), each is one 307; the query string
    // goes through.
    {
      source: "/login",
      destination: "https://members.remotebuilders.io/app/signin",
      permanent: false,
    },
    {
      source: "/signin",
      destination: "https://members.remotebuilders.io/app/signin",
      permanent: false,
    },
    {
      source: "/sign-in",
      destination: "https://members.remotebuilders.io/app/signin",
      permanent: false,
    },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
  ],
};

export default nextConfig;
