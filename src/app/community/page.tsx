import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  ArrowRight,
  Users,
  Zap,
  Shield,
  MessageCircle,
  Globe,
  Calendar,
} from "lucide-react";
import { MEETUP_CHECKED, SITE, MEMBERS_PLUS } from "@/lib/constants";
import { getFAQSchema } from "@/lib/schema";
import { getEventPhotos, PHOTO_CAPTION, HERO_PHOTOS } from "@/lib/event-photos";
import { roomShareImage, withShareCard } from "@/lib/og";
import HeroPhoto from "@/components/ui/HeroPhoto";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = withShareCard({
  title: { absolute: "Bali Startup & Tech Community (BSTC) | Free to Join" },
  description:
    `Join Bali Startup & Tech Community (BSTC) for free. ${MEMBERS_PLUS} members on Meetup from 100+ countries (${MEETUP_CHECKED}). Explore free events and ways to take part.`,
  openGraph: { images: [roomShareImage()] },
  alternates: { canonical: "/community" },
});

const COMMUNITY_FAQS = [
  {
    question: "How do I join Bali Startup & Tech Community (BSTC)?",
    answer:
      "Join Bali Startup & Tech Community (BSTC) for free at balistartupandtech.com/join. You'll get the Telegram community link straight after. Then check each dated event page for its current RSVP link. Every BSTC event is free. You order and pay for your own food and drinks at the venue.",
  },
  {
    question: "Is BSTC only for people in Bali?",
    answer:
      "Our events are in Bali, but our Telegram community includes members from across Southeast Asia and globally. If you're visiting Bali, you're welcome at any event.",
  },
  {
    question: "Do I need to be a founder to join?",
    answer:
      "No. We welcome founders, engineers, investors, operators, and anyone who is actively building in tech. The common thread is a builder mindset, not a specific title.",
  },
  {
    question: "What does 'Signal > Noise' mean?",
    answer:
      "It's our core philosophy. Every interaction should add value. We focus on substance over hype, real builders over talkers, and genuine connections over transactional networking.",
  },
  {
    question: "Is BSTC free?",
    answer:
      "Yes. Joining Bali Startup & Tech Community (BSTC) is free, and every BSTC event is free. You order and pay for your own food and drinks at the venue.",
  },
];

function FactBlock({
  value,
  label,
  icon: Icon,
}: {
  value: string;
  label: string;
  icon: React.ElementType;
}) {
  return (
    <div className="p-6 rounded-lg border border-ink/10 bg-white/70 text-center">
      <Icon className="w-5 h-5 text-brand-red mx-auto mb-3" />
      <div className="text-3xl font-display font-bold text-brand-white">
        {value}
      </div>
      <div className="text-sm text-brand-grey mt-1">{label}</div>
    </div>
  );
}

export default function CommunityPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            ...getFAQSchema(COMMUNITY_FAQS),
            "@id": `${SITE.url}/community#faq`,
            about: { "@id": `${SITE.url}#organization` },
          }),
        }}
      />

      <div className="max-w-site mx-auto px-6 pt-6">
        <Breadcrumbs
          currentUrl="/community"
          items={[{ label: "Home", href: "/" }, { label: "Community" }]}
        />
      </div>

      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div className="max-w-3xl">
            <p className="text-brand-red text-sm font-medium uppercase tracking-widest mb-4">
              The Community
            </p>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">
              Built by Builders,
              <br />
              <span className="text-brand-red">for Builders</span>
            </h1>
            <p className="text-lg text-brand-grey leading-relaxed">
              BSTC is Southeast Asia&apos;s largest tech community. We connect
              founders, engineers, investors, and operators through high-signal
              events and a private community network. No fluff. No noise. Just
              builders helping builders.
              Every BSTC event is free, and joining is free. You order and pay
              for your own food and drinks at the venue.
            </p>
            <p className="mt-5 text-sm text-brand-grey leading-relaxed">
              Start with the{" "}
              <Link href="/" className="text-brand-red hover:underline">
                Bali Startup &amp; Tech Community overview
              </Link>
              , check{" "}
              <Link href="/events" className="text-brand-red hover:underline">
                upcoming tech events in Bali
              </Link>
              , or read the{" "}
              <Link href="/faq" className="text-brand-red hover:underline">
                joining and event FAQs
              </Link>
              .
            </p>
            <p className="mt-3 text-sm text-brand-grey leading-relaxed">
              Companies exploring sponsorship can review the{" "}
              <Link href="/sponsors" className="text-brand-red hover:underline">
                Supporting Sponsor, Community Partner and Strategic Partner tiers
              </Link>
              .
            </p>
          </div>
          <HeroPhoto name={HERO_PHOTOS.community} className="max-w-xl lg:max-w-none" />
        </div>
      </section>

      {/* Approved community facts */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-site mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FactBlock
              value={MEMBERS_PLUS}
              label={` members on Meetup from 100+ countries (${MEETUP_CHECKED})`}
              icon={Users}
            />
            <FactBlock
              value="Free"
              label="BSTC event entry"
              icon={Calendar}
            />
            <FactBlock
              value="Free"
              label="Community membership"
              icon={Zap}
            />
            <FactBlock
              value="Canggu"
              label="Bali event home base"
              icon={Globe}
            />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24 border-y border-ink/10 bg-white/40">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-3xl font-display font-bold mb-12 text-center">
            What We Stand For
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <Zap className="w-6 h-6 text-brand-red mx-auto mb-4" />
              <h3 className="font-semibold text-brand-white mb-2">
                Signal &gt; Noise
              </h3>
              <p className="text-sm text-brand-grey leading-relaxed">
                Every interaction should add value. We focus on substance over
                hype, builders over talkers, quality over quantity.
              </p>
            </div>
            <div className="text-center">
              <Shield className="w-6 h-6 text-brand-red mx-auto mb-4" />
              <h3 className="font-semibold text-brand-white mb-2">
                No Hard Selling
              </h3>
              <p className="text-sm text-brand-grey leading-relaxed">
                Build relationships, not transactions. Leave the pitch at the
                door. Connect authentically. This rule is enforced.
              </p>
            </div>
            <div className="text-center">
              <Users className="w-6 h-6 text-brand-red mx-auto mb-4" />
              <h3 className="font-semibold text-brand-white mb-2">
                Builders First
              </h3>
              <p className="text-sm text-brand-grey leading-relaxed">
                We prioritise founders and operators who are actually building
                things. Doers, not dreamers. Operators, not spectators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Member Journey */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-3xl font-display font-bold mb-4 text-center">
            Your Journey
          </h2>
          <p className="text-brand-grey text-center mb-12 max-w-xl mx-auto">
            From first event to community leader: there&apos;s a path for
            everyone.
          </p>
          <div className="grid md:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                title: "Discover",
                desc: "Find us on Meetup, Luma, Telegram, or through a friend",
              },
              {
                step: "02",
                title: "First Event",
                desc: "Show up, do your 60-second intro, meet real builders",
              },
              {
                step: "03",
                title: "Get Active",
                desc: "Come back. Build relationships. Attend regularly.",
              },
              {
                step: "04",
                title: "Contribute",
                desc: "Bring others, share knowledge, become a connector",
              },
              {
                step: "05",
                title: "Lead",
                desc: "Apply to become a BSTC Lead and host events",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-lg border border-ink/10 bg-white/70 text-center"
              >
                <div className="text-brand-red font-mono text-sm mb-2">
                  {item.step}
                </div>
                <h3 className="font-semibold text-brand-white text-sm mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-brand-grey">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      <section className="py-16 md:py-24 border-y border-ink/10 bg-white/40">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-3xl font-display font-bold mb-12 text-center">
            Scenes from the Community
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {getEventPhotos("all").slice(0, 12).map((photo) => (
              <div
                key={photo.src}
                className="relative aspect-[3/2] min-w-0 rounded-lg overflow-hidden border border-ink/15 group"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-brand-grey text-center">{PHOTO_CAPTION}</p>
        </div>
      </section>

      {/* Member Directory CTA */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6">
          <div className="max-w-3xl mx-auto p-8 md:p-12 rounded-lg border border-brand-red/20 bg-gradient-to-br from-brand-red/10 via-brand-charcoal to-brand-charcoal text-center">
            <p className="text-brand-red text-sm font-medium uppercase tracking-widest mb-4">
              Get Discovered
            </p>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Join the BSTC Member Directory
            </h2>
            <p className="text-brand-grey max-w-xl mx-auto mb-8 leading-relaxed">
              Add yourself to our public member directory. Get discovered by
              fellow founders, investors, and operators in the community. Share
              what you&apos;re building and what you&apos;re looking for.
            </p>
            <a
              href={`${SITE.joinForm}?src=community-directory`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-all glow-red"
            >
              Add Me to the Directory
              <ArrowRight size={16} />
            </a>
            <p className="text-xs text-brand-grey mt-4">
              Joining BSTC is free.
            </p>
          </div>
        </div>
      </section>

      {/* Chapters: members taking BSTC home */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-site mx-auto px-6">
          <div className="max-w-3xl mx-auto p-8 md:p-12 rounded-lg border border-white/10 bg-white/[0.02] text-center">
            <p className="text-brand-red text-sm font-medium uppercase tracking-widest mb-4">
              Chapters
            </p>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Leaving Bali? Take BSTC home.
            </h2>
            <p className="text-brand-grey max-w-xl mx-auto mb-8 leading-relaxed">
              We&apos;re looking for chapter leads in cities around the world.
              Run a monthly builder night where you live and we&apos;ll set up
              your city&apos;s own Telegram group or Slack channel, send you the
              format and run sheet from our Bali nights, plus door posters and
              table cards with your city&apos;s join link. Not ready to host?
              Register your city and we&apos;ll tell you when it opens.
            </p>
            <a
              href="/chapters"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-all glow-red"
            >
              <Globe size={18} />
              Lead or register your city
            </a>
            <p className="text-xs text-brand-grey mt-4">
              Free to attend, volunteer-run &middot; Chapters run as Remote
              Builders, the global community we started from BSTC
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24 border-y border-ink/10 bg-white/40">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-3xl font-display font-bold mb-12 text-center">
            From the Community
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                quote:
                  "This is the first time I've eaten fish in 15 years. Thanks for hosting the night.",
                name: "Tom",
                role: "LinkedIn Agency, $50K+ MRR",
              },
              {
                quote:
                  "The quality of people in the room is unmatched. More relevant connections in one night than six months of conferences.",
                name: "BSTC Member",
                role: "SaaS Founder, Series A",
              },
              {
                quote:
                  "Best tech community I've been part of anywhere in the world. The signal-to-noise ratio is unreal.",
                name: "BSTC Member",
                // Confirmed true by Lachlan, 28 Oct 2026
                role: "Ex-FAANG Engineer",
              },
            ].map((t, i) => (
              <div
                key={i}
                className="p-6 rounded-lg border border-ink/10 bg-white/70"
              >
                <p className="text-sm text-brand-grey leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="text-sm font-medium text-brand-white">{t.name}</p>
                <p className="text-xs text-brand-grey">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-3xl font-display font-bold mb-8 text-center">
            Bali Startup &amp; Tech Community FAQs
          </h2>
          <div className="max-w-2xl mx-auto space-y-4">
            {COMMUNITY_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-lg border border-ink/10 bg-white/70"
              >
                <h3 className="font-semibold text-brand-white mb-2">
                  {faq.question}
                </h3>
                <p className="text-sm text-brand-grey leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Ready to Join?
          </h2>
          <p className="text-brand-grey max-w-lg mx-auto mb-8">
            Sign up, get the Telegram link straight after, then check the dated event page for its current RSVP link. Joining is free.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/join?src=community-footer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-colors glow-red"
            >
              <MessageCircle size={18} />
              Join the Community
            </a>
            <Link
              href="/events"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-ink/15 hover:border-ink/30 text-brand-white font-medium rounded transition-colors"
            >
              See Upcoming Events
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
