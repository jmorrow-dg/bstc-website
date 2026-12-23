import { pageTitle } from "@/lib/seo";
import { eventShareImage, withShareCard } from "@/lib/og";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Calendar,
  Users,
  Clock,
  ArrowLeft,
  ExternalLink,
  Wrench,
  Star,
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import {
  getAllEvents,
  getEventBySlug,
  formatEventDate,
  formatEventType,
} from "@/lib/content";
import { getEventOrganizer, getEventSchema } from "@/lib/schema";
import { SITE } from "@/lib/constants";
import { goingKeyFor, eventRegistrationUrls } from "@/lib/going-key";
import { GoingPanel } from "@/components/events/Going";
import { canRsvpToEvent, getEventState, rsvpPlatform } from "@/lib/event-status";
import {
  EventPageProof,
  EventVenueLine,
  RegistrationsOpen,
  eventSchemaPhoto,
  eventTimeRange,
} from "@/components/events/EventPageExtras";
import { PastNightRegistrations } from "@/components/events/PastNightRegistrations";
import { tagEventHtml, withEventSource } from "@/lib/event-links";

// Upcoming vs past is derived from the current Bali date, so re-render hourly.
export const revalidate = 3600;

// Only the event files are pages: any other slug is a real 404, not a 200
// "not found" page (the loading boundary used to stream a 200 first).
export const dynamicParams = false;

export async function generateStaticParams() {
  const events = await getAllEvents();
  return events.map((event) => ({ slug: event.frontmatter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const event = await getEventBySlug(params.slug);
  if (!event) return { title: "Event Not Found" };

  const { frontmatter: e } = event;
  return withShareCard({
    title: pageTitle(e.seo?.title || e.title),
    description: e.seo?.description || e.description,
    alternates: { canonical: `/events/${e.slug}` },
    openGraph: {
      title: e.seo?.title || e.title,
      description: e.seo?.description || e.description,
      type: "article",
      // The cover cut to a light 1200x630 JPEG (scripts/og-cards/event-covers.mjs), not the full-size photo.
      images: [
        eventShareImage(e.coverImage, e.coverImageAlt) ?? {
          url: e.coverImage || `/api/og?title=${encodeURIComponent(e.title)}&subtitle=${encodeURIComponent(e.description.slice(0, 100))}&type=event`,
          width: 1200,
          height: 630,
        },
      ],
    },
  });
}

export default async function EventPage({
  params,
}: {
  params: { slug: string };
}) {
  const event = await getEventBySlug(params.slug);
  if (!event) notFound();

  const { frontmatter: e, htmlContent } = event;
  const now = new Date();
  const eventState = getEventState(e, now);
  const isUpcoming = eventState === "upcoming";
  const canRsvp = canRsvpToEvent(e, now);
  const hasRecap = e.status === "completed" && e.recap;

  const timeline = (await getAllEvents())
    .filter((x) => x.frontmatter.pastList !== false)
    .reverse();
  const position = timeline.findIndex((x) => x.frontmatter.slug === e.slug);
  const prevEvent = position > 0 ? timeline[position - 1].frontmatter : null;
  const nextEvent =
    position >= 0 && position < timeline.length - 1
      ? timeline[position + 1].frontmatter
      : null;

  const eventSchema = e.schema === false ? null : getEventSchema({
    title: e.title,
    description: e.description,
    date: e.date,
    time: e.time,
    series: e.type === "how-i-build-with-ai" ? "how-i-ai" : e.series,
    venue: e.venue,
    url: `${SITE.url}/events/${e.slug}`,
    image: e.coverImage,
    status: e.status,
    rsvpUrl: e.rsvpUrl,
    announced: e.announced,
    organizer: getEventOrganizer(e),
    endTime: e.endTime,
    photo: eventSchemaPhoto(e.type),
  }, now);

  return (
    <>
      {eventSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
        />
      )}

      {/* Hero Cover Image */}
      {e.coverImage && (
        <div className="max-w-site mx-auto px-6 pt-8">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-ink/15">
            <Image
              src={e.coverImage}
              alt={e.coverImageAlt || e.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
              priority
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="max-w-site mx-auto px-6 pt-6 space-y-3">
        <Breadcrumbs
          currentUrl={`/events/${e.slug}`}
          items={[
            { label: "Home", href: "/" },
            { label: "Events", href: "/events" },
            { label: e.title },
          ]}
        />
        {e.type === "how-i-build-with-ai" && (
          <Link href="/how-i-build-with-ai" className="text-sm text-brand-grey hover:text-brand-white transition-colors">
            How I AI series
          </Link>
        )}
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-brand-grey hover:text-brand-white transition-colors"
        >
          <ArrowLeft size={14} />
          All Events
        </Link>
      </div>

      {/* Event Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-site mx-auto px-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <span
                className={`text-xs font-medium uppercase tracking-wider px-2 py-1 rounded ${
                  isUpcoming
                    ? "bg-brand-red/10 text-brand-red"
                   : "bg-ink/5 text-brand-grey"
                }`}
              >
                {isUpcoming ? "Upcoming": "Past Event"}
              </span>
              <span className="text-xs font-medium uppercase tracking-wider text-brand-grey">
                {formatEventType(e.type)}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-display font-bold mb-6">
              {e.title}
            </h1>

            <p className="text-lg text-brand-grey mb-8">{e.description}</p>

            {/* Event Meta */}
            <div className="flex flex-wrap gap-6 text-sm text-brand-grey mb-8">
              <span className="flex items-center gap-2">
                <Calendar size={16} className="text-brand-red" />
                {formatEventDate(e.date)}
              </span>
              <span className="flex items-center gap-2">
                <Clock size={16} className="text-brand-red" />
                {eventTimeRange(e)}
              </span>
              <EventVenueLine venue={e.venue} />
              {(hasRecap || isUpcoming) && (
                <span className="flex items-center gap-2">
                  <Users size={16} className="text-brand-red" />
                  {hasRecap
                    ? `${e.recap!.attendees} attended`
                   : `${e.capacity} spots`}
                </span>
              )}
              <PastNightRegistrations event={e} eventState={eventState} hasRecap={!!hasRecap} />
            </div>

            {/* RSVP Button */}
            {canRsvp && (
              <a
                href={withEventSource(e.rsvpUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-colors glow-red"
              >
                {rsvpPlatform(e.rsvpUrl) ? `RSVP on ${rsvpPlatform(e.rsvpUrl)}` : "RSVP"}
                <ExternalLink size={16} />
              </a>
            )}
            {isUpcoming && (
              <GoingPanel going={goingKeyFor(e)} openLine={<RegistrationsOpen urls={eventRegistrationUrls(e)} />} />
            )}
          </div>
        </div>
      </section>

      {/* Builder Profile */}
      {e.builder && (
        <section className="pb-12 md:pb-20">
          <div className="max-w-site mx-auto px-6">
            <div className="max-w-3xl p-6 rounded-lg border border-ink/10 bg-white/70">
              <h3 className="text-xs font-medium uppercase tracking-wider text-brand-grey mb-4">
                {isUpcoming ? "Featured Builder": "Builder"}
              </h3>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-red/20 flex items-center justify-center text-brand-red font-bold flex-shrink-0">
                  {e.builder.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="font-semibold text-brand-white">
                    {e.builder.name}
                  </p>
                  <p className="text-sm text-brand-grey">
                    {e.builder.role}, {e.builder.company}
                  </p>
                  {e.builder.bio && (
                    <p className="text-sm text-brand-grey mt-2 leading-relaxed">
                      {e.builder.bio}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tools Used */}
      {e.tools && e.tools.length > 0 && (
        <section className="pb-12 md:pb-20">
          <div className="max-w-site mx-auto px-6">
            <div className="max-w-3xl">
              <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-brand-grey mb-4">
                <Wrench size={14} />
                Tools Used
              </h3>
              <div className="flex flex-wrap gap-2">
                {e.tools.map((tool) => (
                  <span
                    key={tool}
                    className="px-3 py-1 text-sm rounded-full border border-ink/15 text-brand-grey bg-white"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recap Section */}
      {hasRecap && e.recap && (
        <section className="pb-12 md:pb-20">
          <div className="max-w-site mx-auto px-6">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-display font-bold mb-6">
                Event Recap
              </h2>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-6">
                <Star size={16} className="text-brand-red fill-brand-red" />
                <span className="text-brand-white font-semibold">
                  {e.recap.rating}/5.0
                </span>
                <span className="text-brand-grey text-sm">average rating</span>
              </div>

              {/* Key Takeaways */}
              {e.recap.keyTakeaways && e.recap.keyTakeaways.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-medium uppercase tracking-wider text-brand-grey mb-3">
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2">
                    {e.recap.keyTakeaways.map((takeaway, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm text-brand-grey"
                      >
                        <span className="text-brand-red mt-0.5">&#9656;</span>
                        {takeaway}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Event Photos */}
              {e.recap.photos && e.recap.photos.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-medium uppercase tracking-wider text-brand-grey mb-3">
                    Event Photos
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {e.recap.photos.map((photo, i) => (
                      <div
                        key={i}
                        className="relative aspect-[4/3] rounded-lg overflow-hidden border border-ink/15"
                      >
                        <Image
                          src={photo}
                          alt={`${e.title} photo ${i + 1}`}
                          fill
                          className="object-cover hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 50vw, 400px"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Video */}
              {e.recap.videoUrl && (
                <a
                  href={e.recap.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-brand-red hover:text-brand-white transition-colors mr-6"
                >
                  Watch Recording
                  <ExternalLink size={14} />
                </a>
              )}

              {/* Podcast */}
              {e.recap.podcastUrl && (
                <a
                  href={e.recap.podcastUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-brand-red hover:text-brand-white transition-colors"
                >
                  Listen to Episode
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <EventPageProof type={e.type} />

      {/* Content Body */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-site mx-auto px-6">
          {eventState === "past" && (
            <p className="max-w-3xl mb-6 rounded-lg border border-ink/15 bg-white p-4 text-sm text-brand-grey">
              This is an archived event listing. Registration is closed; any
              RSVP instructions in the original description below are
              historical.
            </p>
          )}
          <div
            className="max-w-3xl prose prose-sm prose-headings:font-display prose-headings:text-brand-white prose-p:text-brand-grey prose-strong:text-brand-white prose-li:text-brand-grey prose-a:text-brand-red"
            dangerouslySetInnerHTML={{ __html: tagEventHtml(htmlContent) }}
          />
        </div>
      </section>

      {(prevEvent || nextEvent) && (
        <nav aria-label="More events" className="pb-12">
          <div className="max-w-site mx-auto px-6 grid gap-4 sm:grid-cols-2">
            {prevEvent ? (
              <Link
                href={`/events/${prevEvent.slug}`}
                className="block rounded-lg border border-ink/10 p-4 hover:border-brand-red/30 transition-colors"
              >
                <span className="block text-xs uppercase tracking-wider text-brand-grey mb-1">
                  Previous event
                </span>
                <span className="font-medium text-brand-white">{prevEvent.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextEvent && (
              <Link
                href={`/events/${nextEvent.slug}`}
                className="block rounded-lg border border-ink/10 p-4 hover:border-brand-red/30 transition-colors sm:text-right"
              >
                <span className="block text-xs uppercase tracking-wider text-brand-grey mb-1">
                  Next event
                </span>
                <span className="font-medium text-brand-white">{nextEvent.title}</span>
              </Link>
            )}
          </div>
        </nav>
      )}

      {/* CTA */}
      <section className="py-16 border-t border-ink/10">
        <div className="max-w-site mx-auto px-6 text-center">
          <h2 className="text-2xl font-display font-bold mb-4">
            {canRsvp ? "See You There": "Join the Next One"}
          </h2>
          <p className="text-brand-grey mb-6">
            {canRsvp
              ? `RSVP${rsvpPlatform(e.rsvpUrl) ? ` on ${rsvpPlatform(e.rsvpUrl)}` : ""} to secure your spot.`
             : "Don't miss the next BSTC event."}
          </p>
          <Link
            href={canRsvp ? withEventSource(e.rsvpUrl) : "/events"}
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-medium rounded transition-colors"
          >
            {canRsvp ? "RSVP Now": "See Upcoming Events"}
          </Link>
          <Link href={`/join?src=event-${e.slug}-footer`} className="block mt-4 text-sm text-brand-red hover:text-brand-white">
            Join BSTC for free
          </Link>
        </div>
      </section>
    </>
  );
}
