import Link from "next/link";
import { SITE } from "@/lib/constants";
import { MEMBERS_APP_URL, PORTAL_LABEL, signInLink } from "@/lib/members-app.mjs";
import NewsletterSignup from "./NewsletterSignup";

// plain: a link on this site that mustn't go through next/link. /join is a rewrite
// to the join app, and Next's prefetch of it gets a 404 (see tests/links-and-names).
type FooterLink = { label: string; href: string; external?: boolean; plain?: boolean };

// The member portal's sign-in page, from the same switch as the header's
// (src/lib/members-app.mjs). Null, so nothing in the footer, while it's off.
const SIGN_IN = signInLink(MEMBERS_APP_URL);

// Every link the footer carried before the Global league restyle, plus About,
// Perks and Remote Builders. External links keep their old targets.
const COMMUNITY: FooterLink[] = [
  { label: "Events", href: "/events" },
  { label: "Drinks & Dinner", href: "/drinks-and-dinner" },
  { label: "How I Build with AI", href: "/how-i-build-with-ai" },
  { label: "Tech events in Bali", href: "/blog/best-tech-events-bali" },
  { label: "Investor events in Bali", href: "/blog/investor-events-in-bali" },
  { label: "Coworking spaces in Bali", href: "/blog/best-coworking-spaces-bali-founders-2026" },
  { label: "Tech communities in Bali", href: "/blog/tech-communities-in-bali" },
  { label: "About the community", href: "/community" },
  { label: "About", href: "/about" },
  { label: "Leadership", href: "/leadership" },
  { label: "Podcast", href: "/podcast" },
  { label: "Member directory", href: SITE.memberDirectory, external: true },
  { label: "Perks", href: "/perks" },
];

const CONNECT: FooterLink[] = [
  { label: "Meetup", href: SITE.meetup, external: true },
  { label: "Join", href: `${SITE.joinForm}?src=footer`, plain: true },
  // The member portal is another site, so a plain <a> (no next/link
  // prefetch), like the footer's other links off this site. Named for where
  // it goes.
  ...(SIGN_IN ? [{ label: PORTAL_LABEL, href: SIGN_IN.href, external: true }] : []),
  { label: "LinkedIn", href: SITE.linkedin, external: true },
  { label: "Instagram", href: SITE.instagram, external: true },
  { label: "Remote Builders", href: "https://remotebuilders.io", external: true },
];

const PARTNERS: FooterLink[] = [
  { label: "Become a sponsor", href: "/sponsors" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "FAQ", href: "/faq" },
  { label: "Resources", href: "/resources" },
  { label: "Blog", href: "/blog" },
];

function FooterColumn({
  id,
  title,
  links,
}: {
  id: string;
  title: string;
  links: FooterLink[];
}) {
  return (
    <nav className="gl-foot-col" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ) : link.plain ? (
              <a href={link.href}>{link.label}</a>
            ) : (
              <Link href={link.href}>{link.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="gl-foot">
      <div className="gl-wrap gl-foot-grid">
        <div className="gl-foot-id">
          <Link href="/" className="gl-brand" aria-label="Bali Startup &amp; Tech, home">
            <span className="gl-crest" aria-hidden="true" />
            <span className="gl-brand-name">Bali Startup &amp; Tech</span>
          </Link>
          {/* Confirmed true by Lachlan, 28 Oct 2026 */}
          <p>The largest founder-led tech community in Bali and Southeast Asia.</p>
          <NewsletterSignup />
        </div>
        <FooterColumn id="fc-community" title="Community" links={COMMUNITY} />
        <FooterColumn id="fc-connect" title="Connect" links={CONNECT} />
        <FooterColumn id="fc-partners" title="Partners" links={PARTNERS} />
      </div>
      <div className="gl-wrap gl-foot-base">
        <p>
          &copy; {new Date().getFullYear()} {SITE.fullName}. All rights reserved.
        </p>
        <p>Canggu, Bali, Southeast Asia</p>
      </div>
    </footer>
  );
}
