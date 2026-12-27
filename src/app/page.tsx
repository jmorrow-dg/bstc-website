import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MEETUP_CHECKED, MEMBERS_PLUS, SITE, STATS } from "@/lib/constants";
import { getAllBlogPosts, getUpcomingEvents, getAllEvents } from "@/lib/content";
import { getFAQSchema } from "@/lib/schema";
import {
  fixtureLabel,
  fixtureWhen,
  formatBaliDate,
  formatLongDate,
  formatReadTime,
  toFixture,
  type Fixture,
} from "@/lib/fixtures";
import {
  PERKS_CHECKED,
  formatChecked,
  perkFacts,
  perkLogoSrc,
  pickPerks,
} from "@/lib/perks";
import { CITY_COMPARISONS } from "@/data/city-comparisons";
import { FOUNDERS, initials } from "@/data/founders";
import { MEET_CHECKED, MEET_MEMBERS, MEET_SOURCE } from "@/data/meet-members";
import { HOME_BAND, PHOTO_CAPTION, photosByName } from "@/lib/event-photos";
import {
  CREDIBILITY,
  ENTITY,
  FORMATS,
  HOME_ANSWERS,
  HOME_GUIDE_LINKS,
  GUIDE_TOPICS,
  ROOM_MIX,
  TEASER_EXAMPLE_PERKS,
  TEASER_OPEN_PERKS,
  TESTIMONIALS,
  VALUES,
} from "@/data/home";
import PerkMark from "@/components/perks/PerkMark";
import LiveClock, { TimeDiff, VisitorClock } from "@/components/season/LiveClock";
import { GoingPill } from "@/components/events/Going";
import { JANUARY_PAUSE_NOTE, showJanuaryPauseNote } from "@/lib/january-pause";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
};

// Upcoming events are derived from the current Bali date, so re-render hourly.
export const revalidate = 3600;

// Member figure: 2,850+ on Meetup from 100+ countries (28 Nov 2026).
// Rendered visibly below and as FAQPage schema, both from this one list, so
// they always match. "Southeast Asia's largest", "ex-FAANG", "100+ countries",
// and the free entry policy were confirmed by Josh. Keep unapproved counts and
// schedules out of new answers.
const EVENTS_URL = `${SITE.url}/events`;
const JOIN_URL = `${SITE.url}/join`;
const MEMBER_FIGURE = `${MEMBERS_PLUS} members on Meetup from ${STATS.countries}+ countries (${MEETUP_CHECKED})`;

const HOMEPAGE_FAQS: {
  question: string;
  answer: string;
  links?: { href: string; label: string }[];
}[] = [
  {
    question: "What is the biggest startup community in Bali?",
    answer:
      `Bali Startup & Tech Community (BSTC) is the biggest startup community in Bali. It has ${MEMBER_FIGURE}. Founders, engineers, operators and investors meet at BSTC events in Canggu. All BSTC events are free. See upcoming nights at ${EVENTS_URL}, or join at ${JOIN_URL}.`,
    links: [
      { href: "/events", label: "Upcoming events" },
      { href: "/join?src=home-faq", label: "Join BSTC" },
    ],
  },
  {
    question: "What is BSTC?",
    answer:
      `Bali Startup & Tech Community (BSTC) is a free community for founders, engineers, operators, investors and remote builders in Canggu, Bali. It runs builder nights and networking drinks and dinner. It has ${MEMBER_FIGURE}.`,
  },
  {
    question: "Is BSTC free to join?",
    answer:
      `Yes. Joining BSTC is free, and every BSTC event is free. Sign up at ${JOIN_URL}; the member chat link arrives after signup. You order and pay for your own food and drinks at the venue.`,
    links: [
      { href: "/join?src=home-faq-free", label: "Join BSTC" },
      { href: "/events", label: "Upcoming events" },
    ],
  },
  {
    question: "Who should join BSTC?",
    answer:
      "Founders, engineers, operators, investors and remote builders in Bali who want to meet other people building things. BSTC is built around useful conversations, with no hard selling.",
  },
  {
    question: "Where does BSTC operate?",
    answer:
      `BSTC meets in Canggu, Bali, Indonesia. It has ${MEMBER_FIGURE}.`,
  },
  {
    question: "What events does BSTC run?",
    answer:
      `BSTC runs How I AI builder nights and networking drinks and dinner in Canggu. Every BSTC event is free; you order and pay for your own food and drinks. See upcoming dates at ${EVENTS_URL}.`,
    links: [{ href: "/events", label: "Upcoming events" }],
  },
  {
    question: "How do I join BSTC?",
    answer:
      `Join at ${JOIN_URL}. Signing up is free, and the member chat link arrives after signup. Browse upcoming events, RSVP to a night that suits you, and come to Canggu to meet the community.`,
    links: [{ href: "/join?src=home-faq-join", label: "Join BSTC" }],
  },
  {
    question: "Is there a startup community in Bali?",
    answer:
      `Yes. Bali Startup & Tech Community (BSTC) brings founders, engineers, operators and investors together at free events in Canggu. It has ${MEMBER_FIGURE}.`,
    links: [{ href: "/join?src=home-faq", label: "Join BSTC" }],
  },
  {
    question: "Where can startup founders meet in Bali?",
    answer:
      `Startup founders can meet other builders at BSTC's How I AI nights and networking drinks and dinner in Canggu. Check ${EVENTS_URL} for the next listed date.`,
    links: [{ href: "/join?src=home-faq", label: "Join BSTC" }],
  },
  {
    question: "Are startup events in Bali free?",
    answer:
      "Every BSTC event is free to attend. You order and pay for your own food and drinks at the venue.",
    links: [{ href: "/join?src=home-faq", label: "Join BSTC" }],
  },
  {
    question: "How do I join a startup community in Bali?",
    answer:
      `Join BSTC at ${JOIN_URL}. Signing up is free, and the member chat link arrives after signup. Check ${EVENTS_URL} for upcoming gatherings in Canggu.`,
    links: [{ href: "/join?src=home-faq", label: "Join BSTC" }],
  },
];


function categoryLabel(category: string): string {
  const text = category.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function FixtureRow({ fixture, isNext }: { fixture: Fixture; isNext: boolean }) {
  const classes = ["gl-fx"];
  if (isNext) classes.push("gl-is-next");
  else if (fixture.isDinner) classes.push("gl-fx--dinner");
  const label = fixtureLabel(fixture).replace(/\.$/, "");
  const host = fixture.venue.split(",")[0].trim();
  return (
    <li className={classes.join(" ")}>
      <p className="gl-fx-num">
        <small>{fixture.numberLabel}</small>
        {fixture.number}
      </p>
      <span className="gl-fx-flag">Next up</span>
      <p className="gl-fx-date">
        <time dateTime={fixture.isoStart}>{fixture.shortDate}</time>
      </p>
      <h3 className="gl-fx-title">
        <Link href={`/events/${fixture.slug}`}>{fixture.name}</Link>
      </h3>
      {fixture.description && <p className="gl-fx-desc">{fixture.description}</p>}
      <div className="gl-fx-where">
        <p>{fixture.venue}</p>
        {host && !/^tba$/i.test(host) && (
          <small>
            Locally hosted by {host} · Moderated by {SITE.fullName}
          </small>
        )}
      </div>
      <div className="gl-fx-time">
        <p>{fixture.time ? `${fixture.time}, Bali time` : "Time to be confirmed"}</p>
        <p>
          <strong>Free</strong>
        </p>
        <GoingPill going={fixture.going} variant="board" />
      </div>
      <div className="gl-fx-cta">
        <Link
          className="gl-btn gl-btn-line"
          href={`/events/${fixture.slug}`}
          aria-label={`Event details for ${label}, ${fixture.longDate}`}
        >
          Event details
        </Link>
      </div>
    </li>
  );
}

export default async function Home() {
  const [allPosts, allEvents] = await Promise.all([
    getAllBlogPosts(),
    getAllEvents(),
  ]);
  // Keep same-day cards in a stable order as the blog grows.
  const orderedPosts = [...allPosts].sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime() ||
      a.frontmatter.slug.localeCompare(b.frontmatter.slug)
  );
  const latestPosts = orderedPosts.slice(0, 3);
  const latestSignal = orderedPosts.find(
    (p) => p.frontmatter.category === "thought-leadership"
  );
  const now = new Date();
  const upcomingFixtures = getUpcomingEvents(allEvents, now)
    .map(toFixture)
    .filter((f): f is Fixture => f !== null);
  const fixtures = upcomingFixtures.slice(0, 4);
  const next = fixtures[0];
  const nextHowIAI = upcomingFixtures.find((f) => f.slug.startsWith("how-i-ai-edition-"));
  const nextDinner = upcomingFixtures.find((f) => f.isDinner);
  const januaryPauseReturn = nextHowIAI?.slug === "how-i-ai-edition-29"
    ? formatBaliDate(nextHowIAI.isoStart)
    : null;
  // remove from 1 Feb 2027
  const januaryPause = showJanuaryPauseNote(now);
  const faqSchema = getFAQSchema(HOMEPAGE_FAQS);

  // Guides hub: every post, grouped by topic; unlisted posts go last.
  const postBySlug = new Map(orderedPosts.map((p) => [p.frontmatter.slug, p]));
  const listed = new Set(GUIDE_TOPICS.flatMap((t) => t.slugs));
  const guideGroups = GUIDE_TOPICS.map((topic) => ({
    title: topic.title,
    posts: topic.slugs
      .map((slug) => postBySlug.get(slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p)),
  }));
  const otherPosts = orderedPosts.filter((p) => !listed.has(p.frontmatter.slug));
  if (otherPosts.length) guideGroups.push({ title: "More guides", posts: otherPosts });
  const cityGroup = guideGroups.find((g) => g.title === "City comparisons");

  const teaserOpen = pickPerks(TEASER_OPEN_PERKS);
  const teaserExamples = pickPerks(TEASER_EXAMPLE_PERKS);
  const perks = perkFacts();

  return (
    <div className="gl-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 1. Hero: the home field */}
      <section className="gl-hero gl-on-red" id="top" aria-labelledby="hero-title">
        <div className="gl-hero-grid">
          <div className="gl-hero-copy">
            <p className="gl-est">Est. October 2023 in Canggu, Bali</p>
            <h1 id="hero-title">Home ground in Bali. Members everywhere.</h1>
            <p className="gl-hero-lede">
              <strong>
                Bali Startup &amp; Tech Community (BSTC) is a free Bali startup community for founders, engineers, operators, investors and remote builders in Canggu.
              </strong>{" "}
              Meet at our builder nights and networking dinners, then{" "}
              <a className="gl-link" href="/join?src=home-intro">join the community</a>
              {" to stay connected. High-signal events. Zero noise."}
            </p>
            <p className="gl-hero-lede">
              <strong>BSTC is the biggest startup community in Bali.</strong>{" "}
              {MEMBER_FIGURE}. Every BSTC event is free.{" "}
              <Link className="gl-link" href="/events">See events</Link>
              {" or "}
              <a className="gl-link" href="/join?src=home-biggest">join the community</a>.
            </p>
            <p className="gl-hero-ai">
              {januaryPauseReturn ? (
                <>
                  <b>How I AI is paused in January 2027.</b> The next confirmed
                  builder night is Edition 29 on {januaryPauseReturn} at Seoul Soul
                  Project in Canggu. Free to attend.{" "}
                </>
              ) : (
                <>
                  <b>How I AI builder nights</b> bring people together in Canggu
                  to share the tools and workflows behind what they ship. Check
                  the next listed date.{" "}
                </>
              )}
              <Link className="gl-link" href="/how-i-build-with-ai">
                See How I AI
              </Link>
            </p>
            <div className="gl-hero-ctas">
              <a className="gl-btn gl-btn-paper" href="/join?src=home-hero">
                Join the community
              </a>
              <a className="gl-link" href="#fixtures">
                See upcoming events
              </a>
            </div>
          </div>
          <figure className="gl-duo">
            <Image
              src="/images/photos/events/2024-11_bstc_atmospheric-venue.jpg"
              alt="A packed garden venue at night in Canggu, the crowd facing a speaker and screen under trees and hanging lamps."
              fill
              priority
              sizes="(max-width: 760px) 100vw, 43vw"
            />
            <figcaption className="gl-home-clock">
              <span>
                <LiveClock tz="Asia/Makassar" fallback="Bali time" longDay />
              </span>
              <p>WITA in Canggu right now</p>
            </figcaption>
          </figure>
        </div>
        <div className="gl-next-strip gl-on-navy">
          <div className="gl-wrap">
            <span className="gl-tag">Next home fixture</span>
            {next ? (
              <>
                <p>
                  <strong>{fixtureLabel(next)}</strong> {fixtureWhen(next)}
                </p>
                <Link className="gl-link" href={`/events/${next.slug}`}>
                  Event details<span className="gl-vh"> for {fixtureLabel(next)}</span>
                </Link>
              </>
            ) : (
              <>
                <p>No event is listed right now. Join to hear about the next one.</p>
                <a className="gl-link" href="/join?src=home-fixtures-empty">
                  Join for updates
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Short answers and paths for the Bali community head terms. */}
      <section className="gl-home-answers" aria-labelledby="home-answers-title">
        <div className="gl-wrap">
          <h2 id="home-answers-title">Bali startup and tech community, in brief</h2>
          <div className="gl-answer-grid">
            {HOME_ANSWERS.map((item) => (
              <article key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
                {item.href && item.linkLabel && (
                  <a className="gl-link" href={item.href}>{item.linkLabel}</a>
                )}
              </article>
            ))}
          </div>
          <nav className="gl-guide-row" aria-label="Guides and events">
            <h3>Guides and events</h3>
            <ul>
              {HOME_GUIDE_LINKS.map((item) => (
                <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* 2. Community facts */}
      <section className="gl-score-sec" aria-labelledby="score-title">
        <div className="gl-wrap">
          <h2 className="gl-vh" id="score-title">
            Bali Startup &amp; Tech Community at a glance
          </h2>
          <p className="gl-entity">
            {ENTITY.text} <a href={ENTITY.joinHref}>{ENTITY.joinLabel}</a>.
          </p>
          <dl className="gl-score">
            <div>
              <dt>Meetup community</dt>
              <dd className="gl-score-figure">{MEMBER_FIGURE}</dd>
            </div>
            <div>
              <dt>to join the community</dt>
              <dd>Free</dd>
            </div>
            <div>
              <dt>to attend a BSTC event</dt>
              <dd>Free</dd>
            </div>
            <div>
              <dt>Next How I AI builder night</dt>
              <dd className="gl-score-figure gl-red">{nextHowIAI?.shortDate ?? "See events"}</dd>
            </div>
            <div>
              <dt>Next networking drinks and dinner</dt>
              <dd className="gl-score-figure">{nextDinner?.shortDate ?? "See events"}</dd>
            </div>
          </dl>
          <p className="gl-score-note">
            Member figure: <a className="gl-link" href={SITE.meetup}>BSTC Meetup group</a>, checked {MEETUP_CHECKED}. Event
            details and dates are on the <Link href="/events">events page</Link>.
          </p>
          <p className="gl-score-note">
            New to Bali? Read our <Link className="gl-link" href="/blog/tech-communities-in-bali">guide to tech communities in Bali</Link>,{" "}
            <Link className="gl-link" href="/blog/what-is-bstc">what BSTC is</Link>, or{" "}
            <Link className="gl-link" href="/blog/meet-founders-in-bali">how to meet founders in Bali</Link>.{" "}
            <a className="gl-link" href="/join?src=home-community-links">Join the community</a>.
          </p>
        </div>
      </section>

      {/* Inside the nights: real photos, the biggest rooms first (30 Nov 2026) */}
      <section className="gl-sec" id="nights" aria-labelledby="nights-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <div>
              <p className="gl-eyebrow">Inside the nights</p>
              <h2 id="nights-title">See the room before you come</h2>
            </div>
            <p>
              Talks, long tables and a garden full of founders and builders. These
              are real photos from Bali Startup &amp; Tech nights.
            </p>
          </div>
          <figure className="m-0">
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3 list-none p-0 m-0">
              {photosByName(HOME_BAND).map((photo) => (
                <li
                  key={photo.src}
                  className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg border border-ink/10 bg-ink/5"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                </li>
              ))}
            </ul>
            <figcaption className="mt-3 text-xs text-brand-grey">
              {PHOTO_CAPTION}{" "}
              <Link className="gl-link" href="/community">
                See more from the community
              </Link>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Members you'll meet: public Remote Builders profiles, with their photos */}
      <section className="gl-sec gl-meet" id="meet" aria-labelledby="meet-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <div>
              <p className="gl-eyebrow">Real people</p>
              <h2 id="meet-title">Members you&apos;ll meet</h2>
            </div>
            <p>
              Founders and builders from the community, in their own words.{" "}
              {MEET_SOURCE} Checked {MEET_CHECKED}.
            </p>
          </div>
          <ul className="gl-meet-grid">
            {MEET_MEMBERS.map((m) => (
              <li key={m.slug}>
                <a href={`https://remotebuilders.io/directory/${m.slug}/`}>
                  {/* The link's name is its visible text plus the hidden note below, so a voice command that
                      reads the card ("click Amanda Leon") finds it; the portrait sits beside the name, so it's silent. */}
                  <Image
                    src={`/images/members/${m.slug}.webp`}
                    alt=""
                    width={480}
                    height={480}
                    unoptimized
                  />
                  <span className="gl-meet-text">
                    <strong>{m.name}</strong>
                    <span className="gl-meet-co">{m.company}</span>
                    <span className="gl-meet-line">{m.line}</span>
                    {m.city && <span className="gl-meet-city">{m.city}</span>}
                  </span>
                  <span className="sr-only">: public profile on Remote Builders</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="gl-meet-foot">
            <a className="gl-btn gl-btn-line" href="https://remotebuilders.io/directory/">
              Meet more members in the directory
            </a>
            <a className="gl-link" href="/join?src=home-meet">
              Join and add your profile
            </a>
          </p>
        </div>
      </section>

      {/* 6. Upcoming events, as the fixture board */}
      <section className="gl-sec" id="fixtures" aria-labelledby="fx-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <div>
              <p className="gl-eyebrow">Home fixtures</p>
              <h2 id="fx-title">Next up in the community</h2>
            </div>
            <p>
              The next events on the calendar, soonest first. Times are Bali time
              (WITA). RSVP so we can plan the room.
            </p>
          </div>
          {januaryPause && <p className="mb-6">{JANUARY_PAUSE_NOTE}</p>}
          {fixtures.length > 0 ? (
            <ol className="gl-board">
              {fixtures.map((f, i) => (
                <FixtureRow fixture={f} isNext={i === 0} key={f.slug} />
              ))}
            </ol>
          ) : (
            <p className="gl-board-done">
              No events are listed right now. Join the community to hear about the
              next one first.
            </p>
          )}
          <div className="gl-board-foot">
            <p>Join the community to get every new event in the chat.</p>
            <a className="gl-link" href="/join?src=home-board">
              Join the community
            </a>
            <Link className="gl-link" href="/events">
              All events, past and upcoming
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Two ways to connect, at the home ground */}
      <section className="gl-sec gl-sec-tight" id="home-ground" aria-labelledby="hg-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <div>
              <p className="gl-eyebrow">The home ground</p>
              <h2 id="hg-title">Two ways to connect</h2>
            </div>
            <p>
              Builder nights and networking drinks and dinner. Check the
              calendar for the next dates. Every format is designed for signal
              over noise.
            </p>
          </div>
          <div className="gl-rooms">
            <figure className="gl-room gl-room-a">
              <Image
                src="/images/photos/events/2024-11_bstc_packed-house.jpg"
                alt="A packed crowd standing under a timber roof in Canggu, facing a presentation screen."
                fill
                sizes="(max-width: 760px) 100vw, 66vw"
              />
              <figcaption className="gl-stat">
                <b>{nextHowIAI?.shortDate.replace(/^\w{3} /, "") ?? "Dates"}</b>
                <span>Next How I AI builder night</span>
              </figcaption>
            </figure>
            <figure className="gl-room gl-room-b">
              <Image
                src="/images/photos/events/undated_bstc_long-table-dinner-group.jpg"
                alt="A long-table dinner at a Bali Startup & Tech night, guests smiling at the camera"
                fill
                sizes="(max-width: 760px) 100vw, 33vw"
              />
              <figcaption className="gl-stat">
                <b>{nextDinner?.shortDate.replace(/^\w{3} /, "") ?? "Dates"}</b>
                <span>Next networking drinks and dinner</span>
              </figcaption>
            </figure>
          </div>

          <div className="gl-ways">
            <ul className="gl-formats">
              {FORMATS.map((format) => (
                <li className="gl-fmt" key={format.title}>
                  <figure className="gl-fmt-poster">
                    <Image
                      src={format.image}
                      alt={format.alt}
                      fill
                      sizes="(max-width: 760px) 100vw, 50vw"
                      style={{ objectPosition: format.imagePosition }}
                    />
                    <figcaption className="gl-tag">{format.badge}</figcaption>
                  </figure>
                  <h3>{format.title}</h3>
                  {/* Networking Night: Confirmed true by Lachlan, 28 Oct 2026 */}
                  <p>{format.desc}</p>
                  <Link className="gl-link" href={format.href}>
                    {format.linkLabel}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="gl-ways-foot">
              <Link className="gl-btn gl-btn-line" href="/events">
                See all events
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 7 + 8. Who's in the room, and what we stand for */}
      <section className="gl-sec gl-sec-tight" id="the-room" aria-label="Who's in the room and what we stand for">
        <div className="gl-wrap gl-room-grid">
          <div>
            {/* Confirmed true by Lachlan, 28 Oct 2026 */}
            <h2 id="room-title">Who&apos;s in the room</h2>
            <p>
              This isn&apos;t a casual meetup. The people who show up are building
              real things.
            </p>
            <p className="gl-mix">{ROOM_MIX}</p>
          </div>
          <div>
            <h2 id="values-title">What we stand for</h2>
            <p>These aren&apos;t just words. They&apos;re enforced at every event.</p>
            <ul className="gl-values">
              {VALUES.map((value) => (
                <li key={value.title}>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Credibility band */}
      <section className="gl-cred" aria-labelledby="cred-title">
        <div className="gl-wrap">
          {/* Confirmed true by Lachlan, 28 Oct 2026 */}
          <h2 id="cred-title">Members building at</h2>
          <ul className="gl-cred-list">
            {CREDIBILITY.map((org) => (
              <li key={org}>{org}</li>
            ))}
          </ul>
          <p className="gl-cred-cap">
            Representing the career backgrounds of active BSTC members.
          </p>
        </div>
      </section>

      {/* New: Members, as a team sheet */}
      <section className="gl-sec gl-members gl-on-navy" id="members" aria-labelledby="mem-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="mem-title">Members</h2>
            <p>
              The co-founders who run Bali Startup &amp; Tech, with their local
              times where listed. Members find each other in the member
              directory after the night ends, wherever they&apos;ve moved since.
            </p>
          </div>

          <ul className="gl-squad">
            {FOUNDERS.map((person) => (
              <li className="gl-player" key={person.name}>
                <span className="gl-initials" aria-hidden="true">
                  {initials(person.name)}
                </span>
                <span className="gl-tier">{person.tier}</span>
                <h3>{person.name}</h3>
                <p className="gl-role">{person.role}</p>
                {person.city && person.timeZone ? (
                  <div className="gl-p-city">
                    <span>{person.city}</span>
                    <p className="gl-clock">
                      <LiveClock tz={person.timeZone} fallback={person.utcLabel ?? ""} />
                    </p>
                    {person.homeGround ? (
                      <span className="gl-home-tag">Home ground</span>
                    ) : (
                      <span className="gl-diff">
                        <TimeDiff tz={person.timeZone} fallback="Local time" />
                      </span>
                    )}
                  </div>
                ) : null}
                <p className="gl-bio">{person.bio}</p>
                <p className="gl-p-links">
                  <a href={person.profileUrl} aria-label={`${person.name}'s full profile`}>
                    Full profile
                  </a>
                  <Link href="/leadership">Leadership</Link>
                </p>
              </li>
            ))}
          </ul>

          <div className="gl-spot">
            <div>
              <h3>Your spot in Members</h3>
              <p>
                Join, say you&apos;d like to be featured, and we&apos;ll set up your
                own page in the member directory: your photo, your company, what
                you&apos;re building and a link to your site. It goes live once you
                approve it, wherever you&apos;re building from.
              </p>
              <VisitorClock />
            </div>
            <div className="gl-spot-actions">
              <a className="gl-btn gl-btn-paper" href="/join?src=home-members">
                Join and get your page
              </a>
              <Link className="gl-link" href="/members">
                Meet the Bali members
              </Link>
              <a className="gl-link" href="https://remotebuilders.io/directory/">
                See the member directory
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Testimonials */}
      <section className="gl-sec" id="reviews" aria-labelledby="rev-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="rev-title">From the community</h2>
            <p>What people say after spending time in the room.</p>
          </div>
          <ul className="gl-quotes">
            {TESTIMONIALS.map((t, i) => (
              <li className={i === 0 ? "gl-q gl-q--lead" : "gl-q"} key={t.quote}>
                <blockquote>
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <p className="gl-q-who">
                  <b>{t.name}</b>
                  <span>{t.role}</span>
                  <span className="gl-ctx">{t.context}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* New: perks teaser */}
      <section className="gl-sec gl-sec-tight" id="perks" aria-labelledby="perks-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="perks-title">Perks that travel with you</h2>
            <p>
              Most software perks work wherever you build from.{" "}
              {perks.open} startup programmes are open, each checked on the
              vendor&apos;s own page by {formatChecked(PERKS_CHECKED)}.{" "}
              {perks.withTerms}{" "}
              {perks.withTerms === 1 ? "offer has" : "offers have"} agreed
              terms, and claiming is not open on this page yet.
              {perks.activation > 0 && (
                <>
                  {" "}
                  {perks.activation}{" "}
                  {perks.activation === 1 ? "more is" : "more are"} agreed and
                  waiting on activation.
                </>
              )}
              {perks.terms > 0 && (
                <>
                  {" "}
                  {perks.terms}{" "}
                  {perks.terms === 1 ? "offer has" : "offers have"} been
                  received, with terms still being confirmed.
                </>
              )}{" "}
              {perks.negotiating}{" "}
              {perks.negotiating === 1 ? "listing is an example" : "listings are examples"}{" "}
              of deals still being negotiated with founder tools and Bali partners,
              each labelled Example.
              {perks.unavailable > 0 && (
                <>
                  {" "}
                  {perks.unavailable}{" "}
                  {perks.unavailable === 1 ? "example is" : "examples are"} not
                  currently available.
                </>
              )}
            </p>
          </div>
          <div className="gl-perks">
            <div className="gl-perk-col">
              <h3>Open now</h3>
              <p>
                Public startup programmes. Most you apply for direct, some through
                a partner referral, and the vendor decides who&apos;s eligible.
              </p>
              <ul className="gl-perk-list">
                {teaserOpen.map((perk) => (
                  <li className="gl-perk" key={perk.id}>
                    <PerkMark company={perk.company} src={perkLogoSrc(perk)} />
                    <div>
                      <p className="gl-perk-co">{perk.company}</p>
                      <p className="gl-perk-offer">{perk.headline || perk.offer}</p>
                      <p className="gl-perk-cat">{perk.category}</p>
                    </div>
                    {perk.claim_url && (
                      <a className="gl-link" href={perk.claim_url} target="_blank" rel="noopener">
                        Apply
                        <span className="gl-vh">
                          {" "}
                          for {perk.programme || perk.company} (opens in a new tab)
                        </span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="gl-ex-box">
              <h3>Member deals</h3>
              <p>
                {perks.withTerms}{" "}
                {perks.withTerms === 1 ? "offer has" : "offers have"} agreed
                terms. Claiming is not open on the perks page yet.
                {perks.activation > 0 && (
                  <>
                    {" "}
                    {perks.activation}{" "}
                    {perks.activation === 1 ? "is" : "are"} agreed and waiting
                    on activation.
                  </>
                )}
                {perks.terms > 0 && (
                  <>
                    {" "}
                    {perks.terms}{" "}
                    {perks.terms === 1 ? "offer has" : "offers have"} terms still
                    being confirmed.
                  </>
                )}{" "}
                The {teaserExamples.length} below are examples still being
                negotiated, labelled Example.
              </p>
              <ul className="gl-perk-list">
                {teaserExamples.map((perk) => (
                  <li className="gl-perk gl-perk--ex" key={perk.id}>
                    <PerkMark company={perk.company} src={perkLogoSrc(perk)} />
                    <div>
                      <p className="gl-perk-co">
                        {perk.company} <span className="gl-ex">Example</span>
                      </p>
                      <p className="gl-perk-offer">{perk.offer}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="gl-perk-foot">
            <Link className="gl-perk-all" href="/perks">
              See open programmes and member offers
            </Link>
            <a className="gl-btn gl-btn-red" href="/join?src=home-perks">
              Join to get member deals
            </a>
          </div>
        </div>
      </section>

      {/* 3 + 10. Latest from the blog, with a featured article */}
      <section className="gl-sec gl-sec-tight" id="blog" aria-labelledby="blog-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="blog-title">Latest from the blog</h2>
            <p>Operator-written guides on building from Bali and Southeast Asia.</p>
          </div>

          {latestSignal && (
            <article className="gl-signal" aria-labelledby="signal-title">
              <div className="gl-signal-meta">
                <span className="gl-tag">Featured article</span>
                <p>
                  <time dateTime={latestSignal.frontmatter.date}>
                    {formatLongDate(latestSignal.frontmatter.date)}
                  </time>
                  {latestSignal.frontmatter.readTime
                    ? `, ${formatReadTime(latestSignal.frontmatter.readTime)}`
                    : ""}
                </p>
                <p>By {latestSignal.frontmatter.author}</p>
              </div>
              <div className="gl-signal-body">
                <h2 id="signal-title" className="gl-signal-title">
                  <Link href={`/blog/${latestSignal.frontmatter.slug}`}>
                    {latestSignal.frontmatter.title}
                  </Link>
                </h2>
                <p>{latestSignal.frontmatter.excerpt}</p>
                <Link className="gl-link" href={`/blog/${latestSignal.frontmatter.slug}`}>
                  Read the full article
                </Link>
              </div>
            </article>
          )}

          <ul className="gl-latest" aria-label="Latest posts">
            {latestPosts.map((post) => (
              <li key={post.frontmatter.slug}>
                <p className="gl-post-cat">{categoryLabel(post.frontmatter.category)}</p>
                <h3>
                  <Link href={`/blog/${post.frontmatter.slug}`}>{post.frontmatter.title}</Link>
                </h3>
                <p>
                  <time dateTime={post.frontmatter.date}>
                    {formatLongDate(post.frontmatter.date)}
                  </time>
                  {post.frontmatter.readTime
                    ? `, ${formatReadTime(post.frontmatter.readTime)}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
          <p className="gl-blog-foot">
            <Link className="gl-btn gl-btn-line" href="/blog">
              View all posts
            </Link>
          </p>
        </div>
      </section>

      {/* New: guides hub */}
      <section className="gl-sec gl-white" id="guides" aria-labelledby="guides-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="guides-title">Guides for building from Bali</h2>
            <p>
              Everything we&apos;ve written for founders and remote builders: moving
              here, setting up a company, hiring, AI, raising money, and how Bali
              compares with the other places you might build from.
            </p>
          </div>
          <div className="gl-guides">
            {guideGroups.map((group) => (
              <div className="gl-guide-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.posts.map((post) => (
                    <li key={post.frontmatter.slug}>
                      <Link href={`/blog/${post.frontmatter.slug}`}>
                        {post.frontmatter.title}
                      </Link>
                    </li>
                  ))}
                </ul>
                {group === cityGroup && (
                  <div className="gl-cities-vs" aria-label="Bali compared with other cities for founders">
                    {CITY_COMPARISONS.map((c) => (
                      <Link key={c.slug} href={`/bali-vs/${c.slug}`}>
                        Bali vs {c.city}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="gl-more">
            <Link href="/how-i-build-with-ai">
              <b>How I AI archive</b>
              <span>Every edition of the How I AI builder series.</span>
            </Link>
            <Link href="/events">
              <b>Past events</b>
              <span>Earlier events, with recaps where we have them.</span>
            </Link>
            <Link href="/resources">
              <b>Resources</b>
              <span>Tools, platforms and resources members use.</span>
            </Link>
            <Link href="/blog">
              <b>All posts</b>
              <span>The full blog, newest first.</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Homepage FAQ, visible, with the same answers as the schema */}
      <section className="gl-sec" id="faq" aria-labelledby="faq-title">
        <div className="gl-wrap">
          <div className="gl-sec-head">
            <h2 id="faq-title">Questions people ask</h2>
            <p>
              The short answers. There&apos;s more on the{" "}
              <Link className="gl-link" href="/faq">
                FAQ page
              </Link>
              .
            </p>
          </div>
          {/* Confirmed true by Lachlan, 28 Oct 2026 */}
          <dl className="gl-faq">
            {HOMEPAGE_FAQS.map((faq) => (
              <div key={faq.question}>
                <dt>{faq.question}</dt>
                <dd>
                  {faq.answer}
                  {faq.links && faq.links.length > 0 && (
                    <span className="gl-faq-links">
                      {faq.links.map((link) =>
                        link.href.startsWith("/join") ? (
                          <a className="gl-link" href={link.href} key={link.href}>
                            {link.label}
                          </a>
                        ) : (
                          <Link className="gl-link" href={link.href} key={link.href}>
                            {link.label}
                          </Link>
                        )
                      )}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* New: partners band */}
      <section className="gl-partner" id="partners" aria-labelledby="partner-title">
        <div className="gl-wrap">
          <h2 id="partner-title">Partners and sponsors</h2>
          <p>
            Back our events, or offer members a deal on your product, and put your
            company in front of the founders, engineers and operators in the room
            and in the chat.
          </p>
          <Link className="gl-btn gl-btn-line" href="/sponsors">
            Partner with BSTC
          </Link>
        </div>
      </section>

      {/* 12. Join CTA */}
      <section className="gl-final gl-on-red" id="join" aria-labelledby="final-title">
        <div className="gl-wrap">
          <span className="gl-crest" aria-hidden="true" />
          <p className="gl-pre">Join from anywhere</p>
          <h2 id="final-title">Ready to join?</h2>
          <p>
            Join a community with {MEMBER_FIGURE}. Meet founders, engineers and
            operators building from Bali.
          </p>
          <div className="gl-final-ctas">
            <a className="gl-btn gl-btn-paper" href="/join?src=home-final">
              Join the community
            </a>
            <a className="gl-link" href={SITE.meetup} target="_blank" rel="noopener noreferrer">
              RSVP on Meetup
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
