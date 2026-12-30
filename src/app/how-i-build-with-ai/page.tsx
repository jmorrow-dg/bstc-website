import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { ArrowRight, Wrench } from "lucide-react";
import {
  getAllEvents,
  getHIWAEvents,
  getUpcomingEvents,
  getPastEvents,
  ContentItem,
  EventFrontmatter,
} from "@/lib/content";
import {
  getEventItemListSchema,
  getEventSchema,
  getEventSeriesSchema,
  getFAQSchema,
  schemaEventFromListing,
} from "@/lib/schema";
import { SITE } from "@/lib/constants";
import { formatBaliDate, formatTime } from "@/lib/fixtures";
import { getEventState } from "@/lib/event-status";
import { goingKeyFor } from "@/lib/going-key";
import { GoingPill } from "@/components/events/Going";
import PhotoGallery from "@/components/events/PhotoGallery";
import EventProof from "@/components/events/EventProof";
import HistoryTable from "@/components/events/HistoryTable";
import { EventVenueLine } from "@/components/events/EventPageExtras";
import { getEventPhotos, HERO_PHOTOS } from "@/lib/event-photos";
import {
  HISTORY_CHECKED,
  findEventPageForNight,
  getHistoryStats,
  getNights,
  shortDate,
} from "@/lib/event-history";
import { roomShareImage, withShareCard } from "@/lib/og";
import HeroPhoto from "@/components/ui/HeroPhoto";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageTitle } from "@/lib/seo";

// Upcoming vs past is derived from the current Bali date, so re-render hourly.
export const revalidate = 3600;

export const metadata: Metadata = withShareCard({
  title: pageTitle("How I Build with AI: Present at How I AI in Canggu | BSTC"),
  description:
    "Want to present at How I AI in Canggu? How Builder Spotlights work, what to share, and how to contact BSTC through the contact page. How I AI is free to attend.",
  openGraph: { images: [roomShareImage()] },
  alternates: { canonical: "/how-i-build-with-ai" },
});

const HIWA_FAQS = [
  {
    question: "What is 'How I Build with AI'?",
    answer:
      "It's BSTC's flagship event series where real builders share their actual AI workflows live. No slides, no theory: just practitioners showing how they ship products using AI tools.",
  },
  {
    question: "Who can attend 'How I Build with AI' events?",
    answer:
      "Anyone interested in practical AI applications. Our audience includes founders, engineers, operators, and anyone curious about building with AI. Events are held in Bali.",
  },
  {
    question: "What AI tools are typically demonstrated?",
    answer:
      "Builders use a range of tools including Claude, ChatGPT, Cursor, n8n, Vercel, and many more. Each session features different tools based on what the builder actually uses in their workflow.",
  },
  {
    question: "Are 'How I Build with AI' sessions recorded?",
    answer:
      "No podcast episodes are published yet. Details of past sessions are on each event page.",
  },
];

function EpisodeCard({ event, now }: { event: ContentItem<EventFrontmatter>; now: Date }) {
  const { frontmatter: e } = event;
  const isUpcoming = getEventState(e, now) === "upcoming";
  const hasRecording = e.status === "completed" && Boolean(e.recap?.videoUrl);

  return (
    <Link
      href={`/events/${e.slug}`}
      className="group block rounded-lg border border-ink/10 bg-white/70 hover:bg-white hover:border-brand-red/20 transition-all overflow-hidden"
    >
      {/* Cover image */}
      {e.coverImage ? (
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={e.coverImage}
            alt={e.coverImageAlt || e.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-gradient-to-br from-brand-red/10 to-brand-charcoal flex items-center justify-center border-b border-ink/10">
          <div className="text-center">
            <p className="text-brand-red font-bold text-lg">HOW I AI</p>
            <p className="text-brand-grey text-xs mt-1">
              {isUpcoming ? "Coming Soon" : hasRecording ? "Watch Recording" : "Event Details"}
            </p>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span
            className={`text-xs font-medium uppercase tracking-wider px-2 py-0.5 rounded ${
              isUpcoming
                ? "bg-brand-red/10 text-brand-red"
               : "bg-ink/5 text-brand-grey"
            }`}
          >
            {isUpcoming ? "Upcoming": "Episode"}
          </span>
          {isUpcoming && <GoingPill going={goingKeyFor(e)} />}
          <span className="text-xs text-brand-grey">
            {formatBaliDate(e.date)}
          </span>
        </div>

        <h3 className="font-semibold text-brand-white group-hover:text-brand-red transition-colors mb-2">
          {e.title}
        </h3>

        {e.builder && (
          <p className="text-sm text-brand-grey mb-3">
            with {e.builder.name}, {e.builder.role} at {e.builder.company}
          </p>
        )}

        {e.tools && e.tools.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-brand-grey">
            <Wrench size={12} />
            {e.tools.slice(0, 3).join(", ")}
            {e.tools.length > 3 && ` +${e.tools.length - 3} more`}
          </div>
        )}
      </div>
    </Link>
  );
}

export default async function HIWAPage() {
  const allEvents = await getAllEvents();
  const now = new Date();
  const hiwaEvents = getHIWAEvents(allEvents);
  const upcomingHiwa = getUpcomingEvents(hiwaEvents, now);
  const pastHiwa = getPastEvents(hiwaEvents, now);
  const orderedHiwa = [
    ...upcomingHiwa,
    ...pastHiwa,
    ...hiwaEvents.filter((event) => {
      const state = getEventState(event.frontmatter, now);
      return state !== "upcoming" && state !== "past";
    }),
  ];
  const nights = getNights("how-i-ai");
  const stats = getHistoryStats("how-i-ai");
  const frontmatters = allEvents.map((e) => e.frontmatter);
  const next = upcomingHiwa[0]?.frontmatter;
  const schemaEvents = upcomingHiwa
    .filter((event) => event.frontmatter.schema !== false)
    .map((event) => schemaEventFromListing(event.frontmatter));
  const nextSchema = schemaEvents[0] ? getEventSchema(schemaEvents[0], now) : null;
  const followingSchema = schemaEvents.slice(1)
    .map((event) => getEventSchema(event, now))
    .filter((event): event is NonNullable<ReturnType<typeof getEventSchema>> => event !== null);
  const archivedSchema = pastHiwa
    .filter((event) => event.frontmatter.schema !== false)
    .map((event) => getEventSchema(
      schemaEventFromListing(event.frontmatter),
      now
    ))
    .filter((event): event is NonNullable<ReturnType<typeof getEventSchema>> => event !== null);
  const when = next
    ? `${formatBaliDate(next.date)}${formatTime(next.time) ? `, ${formatTime(next.time)}` : ""}, at ${next.venue}`
    : "";
  const faqs = [
    {
      question: "What is How I AI in Canggu?",
      answer: next
        ? `How I AI is BSTC's free builder night at Seoul Soul Project in Canggu. The next listed night is ${next.title} on ${when}. Free entry. You order and pay for your own food and drinks at the venue.`
        : "How I AI is BSTC's free builder night at Seoul Soul Project in Canggu. Check this page for the next listed date. Free entry. You order and pay for your own food and drinks at the venue.",
    },
    {
      question: "Can I speak at a BSTC event?",
      answer:
        "Yes. If you are building something interesting with AI or running a tech company, reach out through the contact page. BSTC looks for practitioners with real results, not product demos or sales pitches.",
    },
    {
      question: "How do I apply to present at How I AI in Canggu?",
      answer:
        'Use the contact page and choose Speaking / "How I Build with AI", and describe what you have built and the results.',
    },
    {
      question: "What do speakers present at How I AI?",
      answer:
        "Their actual AI workflows, tools and products, as live demos with Q&A.",
    },
    {
      question: "Who can present at BSTC events, and what is not allowed?",
      answer:
        "BSTC looks for practitioners with real results. Product demos or sales pitches are not what the night is for. Hard selling is not allowed.",
    },
    {
      question: "Is How I AI free?",
      answer:
        "Yes. Every BSTC event is free. You order and pay for your own food and drinks at the venue.",
    },
    ...HIWA_FAQS,
  ];
  const jsonLd = [
    (nextSchema || archivedSchema.length > 0) &&
      getEventSeriesSchema({
        name: "How I AI",
        description:
          "BSTC's free AI builder nights at Seoul Soul Project, Canggu. Check the listed dates for the next edition. Free entry.",
        url: `${SITE.url}/how-i-build-with-ai`,
        next: nextSchema ?? undefined,
        following: followingSchema,
        archived: archivedSchema,
      }),
    nextSchema,
    getEventItemListSchema(
      {
        name: "Upcoming How I AI nights in Canggu",
        description: "Free How I AI nights at Seoul Soul Project, Canggu, soonest first.",
        events: schemaEvents,
      },
      now
    ),
    getFAQSchema(faqs),
  ].filter(Boolean);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      <div className="max-w-site mx-auto px-6 pt-6">
        <Breadcrumbs
          currentUrl="/how-i-build-with-ai"
          items={[{ label: "Home", href: "/" }, { label: "How I AI" }]}
        />
      </div>
      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div className="max-w-3xl">
            <p className="text-brand-red text-sm font-medium uppercase tracking-widest mb-4">
              Flagship Series
            </p>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">
              How I Build
              <br />
              <span className="text-brand-red">with AI</span>
            </h1>
            <p className="text-lg text-brand-grey leading-relaxed mb-8">
              Watch real builders share their actual AI workflows. Live demos.
              Real tools. Real products. No slides, no theory: just
              practitioners showing how they ship.
            </p>
            <div className="text-sm text-brand-grey mb-4">
              <EventVenueLine venue="Seoul Soul Project, Canggu" iconSize={14} />
            </div>
            <p className="text-sm text-brand-grey">
              Presented by{" "}
              <span className="text-brand-white">
                Bali Startup & Tech Community
              </span>
            </p>
            {next && (
              <p className="text-brand-grey mt-4">
                Next free night:{" "}
                <Link href={`/events/${next.slug}`} className="text-brand-red font-medium">
                  {next.title}
                </Link>, {when}. Free entry.
              </p>
            )}
            <a href="/join?src=how-i-ai-hero" className="inline-flex items-center gap-2 text-brand-red font-medium mt-6">
              Join the community <ArrowRight size={16} aria-hidden="true" />
            </a>
            <Link href="/events" className="block text-sm text-brand-grey hover:text-brand-red mt-3">
              Explore all BSTC events in Bali
            </Link>
          </div>
          <HeroPhoto name={HERO_PHOTOS.howIBuildWithAi} className="max-w-xl lg:max-w-none" />
        </div>
      </section>

      {/* Episodes Grid */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-site mx-auto px-6">
          <h2 className="sr-only">How I AI editions</h2>
          {orderedHiwa.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orderedHiwa.map((event) => (
                <EpisodeCard key={event.frontmatter.slug} event={event} now={now} />
              ))}
            </div>
          ): (
            <div className="text-center py-16 border border-ink/10 rounded-lg bg-white/70">
              <p className="text-brand-red font-bold text-2xl mb-2">
                Edition #1 Coming Soon
              </p>
              <p className="text-brand-grey">
                The first episode is in the works. Join the community to be
                notified.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Proof and photos */}
      <section className="py-16 md:py-20 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6 space-y-16">
          <EventProof series="how-i-ai" title="Every edition so far" />
          <PhotoGallery photos={getEventPhotos("talks").slice(0, 12)} />
        </div>
      </section>

      {/* What to Expect */}
      <section className="py-16 md:py-24 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-12 text-center">
            What to Expect
          </h2>
          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              {
                time: "0:00",
                title: "Welcome",
                desc: "Host frames the session and welcomes the room.",
              },
              {
                time: "0:05",
                title: "The Build",
                desc: "Builder shares screen and builds live for 35 minutes.",
              },
              {
                time: "0:40",
                title: "Q&A",
                desc: "Audience asks tough questions directly to the builder.",
              },
              {
                time: "0:55",
                title: "Roundtable",
                desc: "Open floor: share what you're building with AI.",
              },
            ].map((step) => (
              <div key={step.time} className="text-center">
                <div className="text-brand-red font-mono text-sm mb-2">
                  {step.time}
                </div>
                <h3 className="font-semibold text-brand-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-brand-grey">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* History */}
      <section className="py-16 md:py-20 border-t border-ink/10" id="history">
        <div className="max-w-site mx-auto px-6">
          <HistoryTable
            nights={nights}
            pageFor={(n) => {
              const page = findEventPageForNight(n, frontmatters);
              return page ? `/events/${page.slug}` : undefined;
            }}
            title="Every past How I AI"
            caption={`All ${nights.length} editions on Meetup since ${shortDate(stats.firstDate)}, newest first. Registrations add up Meetup, Luma, BaliSquad and Nomeo wherever a night was listed, and some people register on more than one. A night marked "on Meetup" counts Meetup RSVPs only, checked ${HISTORY_CHECKED}, so read it as a floor.`}
          />
        </div>
      </section>

      {/* Want to present */}
      <section className="py-16 md:py-24 border-t border-ink/10" id="present">
        <div className="max-w-site mx-auto px-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
              Want to present?
            </h2>
            <p className="text-brand-grey leading-relaxed mb-4">
              To present at How I AI in Canggu, contact Bali Startup &amp; Tech
              Community through the{" "}
              <Link href="/contact" className="text-brand-red hover:underline">
                contact page
              </Link>{" "}
              and choose Speaking / &quot;How I Build with AI&quot;. BSTC looks
              for practitioners with real results, not product demos or sales
              pitches. How I AI is free to attend.
            </p>
            <h3 className="text-xl font-display font-bold mb-3">What speakers share</h3>
            <p className="text-brand-grey leading-relaxed mb-4">
              How I AI is BSTC&apos;s builder night where real builders share
              their actual AI workflows: live demos, real tools and real
              products. The format includes builder spotlights with Q&amp;A, and
              a roundtable where people share what they are building with AI.
            </p>
            <h3 className="text-xl font-display font-bold mb-3">Where and when</h3>
            <ul className="list-disc pl-5 text-brand-grey space-y-2 mb-4">
              <li>
                Seoul Soul Project, Jl. Canggu Padang Linjong No.61, Canggu.
                The next listed night is Wednesday 3 February 2027.
              </li>
              <li>
                Locally hosted by Seoul Soul Project and moderated by Bali
                Startup &amp; Tech Community.
              </li>
              {next && (
                <li>
                  The next free night is{" "}
                  <Link href={`/events/${next.slug}`} className="text-brand-red hover:underline">
                    {next.title}
                  </Link>
                  , {when}.
                </li>
              )}
            </ul>
            <h3 className="text-xl font-display font-bold mb-3">
              Visa note for visiting speakers
            </h3>
            <p className="text-brand-grey leading-relaxed mb-4">
              The{" "}
              <Link
                href="/blog/indonesia-startup-visa-guide"
                className="text-brand-red hover:underline"
              >
                BSTC visa guide
              </Link>{" "}
              says the C1 visit visa page states that C1 holders can&apos;t
              appear as a speaker at an event (Indonesia&apos;s immigration
              site, read 26 October 2026). If you are visiting, check your visa
              before agreeing to present. Not legal advice.
            </p>
            <p className="text-sm text-brand-grey">
              Related:{" "}
              <Link href="/contact" className="text-brand-red hover:underline">
                Contact
              </Link>
              {", "}
              <Link href="/events" className="text-brand-red hover:underline">
                Events
              </Link>
              {", "}
              <Link href="/faq" className="text-brand-red hover:underline">
                FAQ
              </Link>
              {", "}
              <Link
                href="/blog/indonesia-startup-visa-guide"
                className="text-brand-red hover:underline"
              >
                Indonesia visa guide
              </Link>
              {", "}
              <a href="/join?src=how-i-ai-present" className="text-brand-red hover:underline">
                Join
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-2xl font-display font-bold mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="max-w-2xl mx-auto space-y-6">
            {faqs.map((faq) => (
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
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
            Want to Be a Featured Builder?
          </h2>
          <p className="text-brand-grey max-w-lg mx-auto mb-8">
            If you build with AI daily and can demo your workflow live, we want
            to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-colors"
            >
              Get in Touch
              <ArrowRight size={16} />
            </Link>
            <a
              href="/join?src=how-i-ai-footer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-ink/15 hover:border-ink/30 text-brand-white font-medium rounded transition-colors"
            >
              Join the Community
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
