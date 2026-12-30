import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import {
  getAllEvents,
  getUpcomingEvents,
  getPastEvents,
  formatEventDate,
  formatEventType,
  EventFrontmatter,
  ContentItem,
} from "@/lib/content";
import { getEventItemListSchema, getFAQSchema, schemaEventFromListing } from "@/lib/schema";
import { formatBaliDate, formatTime } from "@/lib/fixtures";
import { getEventState } from "@/lib/event-status";
import { JANUARY_PAUSE_NOTE, showJanuaryPauseNote } from "@/lib/january-pause";
import { goingKeyFor } from "@/lib/going-key";
import { GoingPill } from "@/components/events/Going";
import PhotoGallery from "@/components/events/PhotoGallery";
import EventProof from "@/components/events/EventProof";
import { getEventPhotos, HERO_PHOTOS } from "@/lib/event-photos";
import { HISTORY_CHECKED, getHistoryStats, shortDate } from "@/lib/event-history";
import { roomShareImage, withShareCard } from "@/lib/og";
import { pageTitle } from "@/lib/seo";
import HeroPhoto from "@/components/ui/HeroPhoto";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const HISTORY = getHistoryStats();

// Upcoming vs past is derived from the current Bali date, so re-render hourly.
export const revalidate = 3600;

export const metadata: Metadata = withShareCard({
  title: pageTitle("Startup and Tech Events in Bali: Free Founder Nights in Canggu | BSTC"),
  description: `Free startup and tech events in Bali from BSTC: How I AI at Seoul Soul Project and a monthly founder dinner at Yema Kitchen, both in Canggu. Next listed How I AI night: Wednesday 3 February 2027.`,
  keywords: [
    "Bali tech events",
    "startup events Bali",
    "Southeast Asia founder events",
    "Canggu networking events",
    "tech meetups Bali",
    "founder roundtable Bali",
    "How I Build with AI",
    "BSTC events",
    "AI events Southeast Asia",
  ],
  openGraph: {
    images: [roomShareImage()],
    title: "Startup and tech events in Bali | Bali Startup & Tech Community",
    description:
      "Free founder and builder nights in Canggu, Bali: the monthly Drinks & Dinner and How I AI. Next listed How I AI night: Wednesday 3 February 2027.",
    type: "website",
  },
  alternates: { canonical: "/events" },
});

function EventCard({ event, now }: { event: ContentItem<EventFrontmatter>; now: Date }) {
  const { frontmatter: e } = event;
  const isUpcoming = getEventState(e, now) === "upcoming";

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
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-gradient-to-br from-brand-red/10 via-brand-charcoal to-brand-charcoal flex items-center justify-center">
          <span className="text-brand-red/40 font-display font-bold text-2xl">
            {formatEventType(e.type)}
          </span>
        </div>
      )}

      <div className="p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <span className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`text-xs font-medium uppercase tracking-wider px-2 py-1 rounded ${
              isUpcoming
                ? "bg-brand-red/10 text-brand-red"
                : "bg-ink/5 text-brand-grey"
            }`}
          >
            {isUpcoming ? "Upcoming": "Past Event"}
          </span>
          {isUpcoming && <GoingPill going={goingKeyFor(e)} />}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-brand-grey">
          {formatEventType(e.type)}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-brand-white group-hover:text-brand-red transition-colors mb-3">
        {e.title}
      </h3>

      <p className="text-sm text-brand-grey mb-4 line-clamp-2">
        {e.description}
      </p>

      <div className="flex flex-wrap gap-4 text-xs text-brand-grey">
        <span className="flex items-center gap-1">
          <Calendar size={12} />
          {formatEventDate(e.date)}
        </span>
        <span className="flex items-center gap-1">
          <MapPin size={12} />
          {e.venue}
        </span>
        {e.recap?.attendees && (
          <span className="flex items-center gap-1">
            <Users size={12} />
            {e.recap.attendees} attended
          </span>
        )}
      </div>

      {e.builder && (
        <div className="mt-4 pt-4 border-t border-ink/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-brand-red/20 flex items-center justify-center text-brand-red text-xs font-bold">
            {e.builder.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <p className="text-sm text-brand-white">{e.builder.name}</p>
            <p className="text-xs text-brand-grey">
              {e.builder.role}, {e.builder.company}
            </p>
          </div>
        </div>
      )}
      </div>
    </Link>
  );
}

export default async function EventsPage() {
  const allEvents = await getAllEvents();
  const now = new Date();
  const upcoming = getUpcomingEvents(allEvents, now);
  const past = getPastEvents(allEvents, now);
  // remove from 1 Feb 2027
  const januaryPause = showJanuaryPauseNote(now);
  const next = upcoming[0]?.frontmatter;
  const nextHowIAi = upcoming.find((event) => event.frontmatter.type === "how-i-build-with-ai")
    ?.frontmatter;
  const nextDinner = upcoming.find((event) => event.frontmatter.type === "networking")?.frontmatter;
  const upcomingHowIAi = upcoming.filter(
    (event) => event.frontmatter.type === "how-i-build-with-ai"
  );
  const upcomingDinners = upcoming.filter((event) => event.frontmatter.type === "networking");
  const nextHowIAiLabel = nextHowIAi
    ? `${nextHowIAi.title} on ${formatBaliDate(nextHowIAi.date)}`
    : "the next listed How I AI night";
  const nextDinnerLabel = nextDinner
    ? `${nextDinner.title} on ${formatBaliDate(nextDinner.date)}`
    : "the next listed Drinks & Dinner";
  const faqs = [
    {
      question: "What tech events are on in Bali this week?",
      answer: next
        ? `Check this events page for the next dates. The next BSTC night is ${next.title} on ${formatBaliDate(next.date)}.`
        : "Check this events page for the next dates. BSTC nights are free and new faces are welcome.",
    },
    {
      question: "Are there free startup events in Bali?",
      answer: "Yes. Every BSTC event is free, including How I AI and Drinks & Dinner.",
    },
    {
      question: "Is there a monthly founder dinner in Canggu?",
      answer:
        "Yes. BSTC's Drinks & Dinner is a monthly founder night at Yema Kitchen, Canggu, usually on a Thursday from 6:30pm. It is free to attend.",
    },
    {
      question: "Are there AI events in Canggu?",
      answer:
        "Yes. How I AI is BSTC's free AI builder night at Seoul Soul Project, Canggu. The next listed night is Wednesday 3 February 2027.",
    },
    {
      question: "Is there a founder networking event in Canggu this week?",
      answer:
        "Check this events page for this week's dates. BSTC nights are free and new faces are welcome.",
    },
    {
      question: "What startup events are on in Bali this month?",
      answer: next
        ? `This page lists the upcoming BSTC nights. The next BSTC night is ${next.title} on ${formatBaliDate(next.date)}.`
        : "This page lists the upcoming BSTC nights. Check back for the next listed dates.",
    },
    {
      question: "Are there founder networking nights in Bali?",
      answer:
        "Yes. BSTC runs free founder nights in Canggu: How I AI at Seoul Soul Project, and the monthly Drinks & Dinner at Yema Kitchen.",
    },
  ];
  const itemList = getEventItemListSchema(
    {
      name: "Upcoming BSTC events in Bali",
      description:
        "Free upcoming BSTC nights in Bali, soonest first. How I AI and Networking Drinks and Dinner.",
      events: upcoming
        .filter((event) => event.frontmatter.schema !== false)
        .map((event) => schemaEventFromListing(event.frontmatter)),
    },
    now
  );

  return (
    <>
      {itemList && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getFAQSchema(faqs)) }}
      />
      <div className="max-w-site mx-auto px-6 pt-6">
        <Breadcrumbs
          currentUrl="/events"
          items={[{ label: "Home", href: "/" }, { label: "Events" }]}
        />
      </div>
      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="max-w-site mx-auto px-6 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div className="min-w-0">
            <p className="text-brand-red text-sm font-medium uppercase tracking-widest mb-4">
              Where Builders Gather
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              Startup and tech events in Bali
            </h1>
            <p className="text-brand-grey max-w-2xl text-lg">
              Free nights for founders and builders in Canggu. Drinks &amp;
              Dinner is the monthly founder dinner at Yema Kitchen, and How I AI
              is at Seoul Soul Project. The next listed night is Wednesday 3
              February 2027. Come to one, meet the room, then join the community.
            </p>
            {januaryPause && (
              <p className="text-brand-grey max-w-2xl text-lg mt-4">
                {JANUARY_PAUSE_NOTE}
              </p>
            )}
            {next && (
              <p className="text-brand-grey max-w-2xl text-lg mt-4">
                Next free night:{" "}
                <Link href={`/events/${next.slug}`} className="gl-link">
                  {next.title}
                </Link>, {formatBaliDate(next.date)}
                {formatTime(next.time) ? `, ${formatTime(next.time)}` : ""}, {next.venue}. Free entry.
              </p>
            )}
          </div>
          <HeroPhoto name={HERO_PHOTOS.events} className="max-w-xl lg:max-w-none" />
        </div>
      </section>

      {/* Answer first */}
      <section className="pb-16">
        <div className="max-w-site mx-auto px-6">
          <div className="max-w-3xl p-6 rounded-lg border border-ink/10 bg-white/70">
            <h2 className="text-2xl font-display font-bold mb-4">
              Free startup and tech events in Canggu
            </h2>
            <p className="text-brand-grey leading-relaxed mb-4">
              Bali Startup &amp; Tech Community (BSTC) runs free startup and tech
              events in Canggu: How I AI, a builder night at Seoul Soul Project,
              and Drinks &amp; Dinner, a monthly founder night at Yema Kitchen.
              {nextHowIAi && nextDinner ? (
                <>
                  {" "}
                  The next How I AI is{" "}
                  <Link href={`/events/${nextHowIAi.slug}`} className="gl-link">
                    {nextHowIAiLabel}
                  </Link>
                  , and the next Drinks &amp; Dinner is{" "}
                  <Link href={`/events/${nextDinner.slug}`} className="gl-link">
                    {nextDinnerLabel}
                  </Link>
                  .
                </>
              ) : next ? (
                <>
                  {" "}
                  The next free night is{" "}
                  <Link href={`/events/${next.slug}`} className="gl-link">
                    {next.title}
                  </Link>
                  , {formatBaliDate(next.date)}.
                </>
              ) : null}
            </p>
            <p className="text-sm text-brand-grey">
              Related:{" "}
              <Link href="/how-i-build-with-ai" className="text-brand-red hover:underline">
                How I AI
              </Link>
              {", "}
              <Link href="/drinks-and-dinner" className="text-brand-red hover:underline">
                Drinks &amp; Dinner
              </Link>
              {", "}
              <Link href="/blog/best-tech-events-bali" className="text-brand-red hover:underline">
                Best tech events in Bali
              </Link>
              {", "}
              <Link href="/blog/tech-communities-in-bali" className="text-brand-red hover:underline">
                Startup and tech communities in Bali
              </Link>
              {", "}
              <Link href="/blog/investor-events-in-bali" className="text-brand-red hover:underline">
                Investor events in Bali
              </Link>
              {", "}
              <a href="/join?src=events-answer" className="text-brand-red hover:underline">
                Join
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* The two series */}
      <section className="pb-16 md:pb-20">
        <div className="max-w-site mx-auto px-6 grid gap-6 md:grid-cols-2">
          {[
            {
              href: "/drinks-and-dinner",
              kicker: "Monthly, usually a Thursday",
              title: "Drinks & Dinner",
              text: "The monthly founder night at Yema Kitchen, Canggu. A couple of short founder talks, then open networking. Free; you pay for your own food and drinks.",
              count: `${HISTORY.dinners} nights since ${shortDate(HISTORY.firstDate)}`,
            },
            {
              href: "/how-i-build-with-ai",
              kicker: "Next listed night: 3 February 2027",
              title: "How I AI",
              text: "The AI builder night at Seoul Soul Project, Canggu. Builders show the AI tools and workflows behind what they ship. Free.",
              count: `${HISTORY.howIAi} editions since ${shortDate(getHistoryStats("how-i-ai").firstDate)}`,
            },
          ].map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group block min-w-0 rounded-lg border border-ink/10 bg-white/70 p-6 hover:bg-white hover:border-brand-red/20 transition-colors"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-brand-red mb-2">{s.kicker}</p>
              <h2 className="text-2xl font-display font-bold mb-3 group-hover:text-brand-red">{s.title}</h2>
              <p className="text-sm text-brand-grey mb-4">{s.text}</p>
              <p className="text-xs text-brand-grey">
                {s.count} (Meetup, {HISTORY_CHECKED})
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-red">
                Dates, photos and every past night <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Two regular nights */}
      <section className="pb-16">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-2xl font-display font-bold mb-6">The two regular nights</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-brand-grey border border-ink/10">
              <thead className="bg-white/70 text-brand-white">
                <tr>
                  <th className="p-3 font-semibold">Night</th>
                  <th className="p-3 font-semibold">When</th>
                  <th className="p-3 font-semibold">Where</th>
                  <th className="p-3 font-semibold">What happens</th>
                  <th className="p-3 font-semibold">Cost</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-ink/10">
                  <td className="p-3">How I AI</td>
                  <td className="p-3">Next listed night: Wednesday 3 February 2027, from 6pm</td>
                  <td className="p-3">Seoul Soul Project, Jl. Canggu Padang Linjong No.61, Canggu</td>
                  <td className="p-3">
                    Builders show the AI tools and workflows behind what they ship: Money Round, AI
                    news, builder spotlights, then networking
                  </td>
                  <td className="p-3">Free</td>
                </tr>
                <tr className="border-t border-ink/10">
                  <td className="p-3">Drinks &amp; Dinner</td>
                  <td className="p-3">Monthly, usually a Thursday, 6:30pm to 10pm</td>
                  <td className="p-3">Yema Kitchen, Jl. Tanah Barak No.31, Canggu</td>
                  <td className="p-3">
                    A quick open mic, a couple of short founder talks, then open networking
                  </td>
                  <td className="p-3">Free; you order and pay for your own food and drinks</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-brand-grey mt-4">
            The local venue organises each night and BSTC moderates it.
          </p>
        </div>
      </section>

      {/* Upcoming dates from the event files */}
      {(upcomingHowIAi.length > 0 || upcomingDinners.length > 0) && (
        <section className="pb-16">
          <div className="max-w-site mx-auto px-6">
            <h2 className="text-2xl font-display font-bold mb-4">Upcoming dates</h2>
            {januaryPause && (
              <p className="text-brand-grey mb-4">{JANUARY_PAUSE_NOTE}</p>
            )}
            <p className="text-brand-grey mb-4">
              Dates below come from the event files on this site. Check each night before you go.
            </p>
            {upcomingHowIAi.length > 0 && (
              <p className="text-brand-grey mb-3">
                How I AI:{" "}
                {upcomingHowIAi.map((event, index) => (
                  <span key={event.frontmatter.slug}>
                    {index > 0 ? ", " : ""}
                    <Link href={`/events/${event.frontmatter.slug}`} className="gl-link">
                      {formatBaliDate(event.frontmatter.date)}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}
            {upcomingDinners.length > 0 && (
              <p className="text-brand-grey mb-3">
                Drinks &amp; Dinner:{" "}
                {upcomingDinners.map((event, index) => (
                  <span key={event.frontmatter.slug}>
                    {index > 0 ? ", " : ""}
                    <Link href={`/events/${event.frontmatter.slug}`} className="gl-link">
                      {formatBaliDate(event.frontmatter.date)}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}
            <p className="text-brand-grey">
              Other groups run tech events in Bali, including developer meetups. Check each
              organiser&apos;s own page for dates. See{" "}
              <Link href="/blog/tech-communities-in-bali" className="gl-link">
                startup and tech communities in Bali
              </Link>{" "}
              for groups and their last dated events.
            </p>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      {upcoming.length > 0 && (
        <section className="pb-16 md:pb-24">
          <div className="max-w-site mx-auto px-6">
            <h2 className="text-2xl font-display font-bold mb-8">
              Upcoming Events
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {upcoming.map((event) => (
                <EventCard key={event.frontmatter.slug} event={event} now={now} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Proof and photos */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-site mx-auto px-6 space-y-16">
          <EventProof title="Every BSTC night since 2023" />
          <PhotoGallery photos={getEventPhotos("all").slice(0, 12)} />
        </div>
      </section>

      {/* Past Events */}
      {past.length > 0 && (
        <section className="pb-16 md:pb-24">
          <div className="max-w-site mx-auto px-6">
            <h2 className="text-2xl font-display font-bold mb-3">
              Past Events
            </h2>
            <p className="text-sm text-brand-grey mb-8 max-w-3xl">
              The listings below go back to 2026. For every night since{" "}
              {shortDate(HISTORY.firstDate)}, see the full history on{" "}
              <Link href="/drinks-and-dinner#history" className="gl-link">Drinks &amp; Dinner</Link>{" "}
              and{" "}
              <Link href="/how-i-build-with-ai#history" className="gl-link">How I AI</Link>.
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              {past.map((event) => (
                <EventCard key={event.frontmatter.slug} event={event} now={now} />
              ))}
            </div>
            <Link href="/blog" className="inline-block gl-link mt-8">
              Read BSTC founder guides and event stories
            </Link>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="py-16 md:py-20 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-8">
            Frequently asked questions
          </h2>
          <div className="max-w-3xl space-y-4">
            {faqs.map((faq) => (
              <div key={faq.question} className="p-6 rounded-lg border border-ink/10 bg-white/70">
                <h3 className="font-semibold text-brand-white mb-2">{faq.question}</h3>
                <p className="text-sm text-brand-grey leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
            Never Miss an Event
          </h2>
          <p className="text-brand-grey mb-8">
            Join the community for free, or join our MeetUp group to get
            notified when new events are posted.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/join?src=events-cta"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-colors"
            >
              Join the Community
              <ArrowRight size={16} />
            </a>
            <a
              href="https://www.meetup.com/bali-start-ups-tech-community/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-ink/15 hover:border-ink/30 text-brand-white font-medium rounded transition-colors"
            >
              Join on MeetUp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
