import { getAllBlogPosts, getAllEvents, getUpcomingEvents } from "@/lib/content";
import { MEETUP_CHECKED, SITE, MEMBERS_PLUS } from "@/lib/constants";
import { isIsoDateTimeWithZone } from "@/lib/schema";

export const revalidate = 3600;

function xmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlCdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

export async function GET() {
  const posts = await getAllBlogPosts();
  const events = await getAllEvents();
  const upcomingEvents = getUpcomingEvents(events);

  const postItems = posts.map((post) => {
    const p = post.frontmatter;
    return {
      publishedAt: Date.parse(p.date),
      tieKey: `${p.date}:${p.slug}`,
      xml: `    <item>
      <title>${xmlCdata(p.title)}</title>
      <link>${SITE.url}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE.url}/blog/${p.slug}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${xmlCdata(p.excerpt)}</description>
      <dc:creator>${xmlText(p.author)}</dc:creator>
      <category>${xmlText(p.category)}</category>
    </item>`,
    };
  });

  const eventItems = upcomingEvents.map((event) => {
    const e = event.frontmatter;
    // The event date is when the night starts, not when the listing was
    // published. Only a sourced announcement timestamp can be an RSS pubDate.
    const announcement = isIsoDateTimeWithZone(e.announced)
      ? new Date(e.announced)
      : null;
    const pubDateLine = announcement
      ? `\n      <pubDate>${announcement.toUTCString()}</pubDate>`
      : "";
    return {
      publishedAt: announcement?.getTime() ?? 0,
      tieKey: `${e.date}T${e.time}:${e.slug}`,
      xml: `    <item>
      <title>${xmlCdata(`Event: ${e.title}`)}</title>
      <link>${SITE.url}/events/${e.slug}</link>
      <guid isPermaLink="true">${SITE.url}/events/${e.slug}</guid>${pubDateLine}
      <description>${xmlCdata(e.description)}</description>
      <category>event</category>
    </item>`,
    };
  });

  const allItems = [...postItems, ...eventItems]
    .sort((a, b) => b.publishedAt - a.publishedAt || a.tieKey.localeCompare(b.tieKey))
    .map((item) => item.xml)
    .join("\n");
  const feedTitle = xmlText(`${SITE.fullName} - Blog and Events`);

  // Confirmed true by Lachlan, 28 Oct 2026
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${feedTitle}</title>
    <link>${SITE.url}</link>
    <description>Blog posts, event updates and founder insights from Bali Startup &amp; Tech Community. ${MEMBERS_PLUS} members on Meetup from 100+ countries (${MEETUP_CHECKED}).</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>${SITE.url}/images/logo.png</url>
      <title>${xmlText(SITE.fullName)}</title>
      <link>${SITE.url}</link>
    </image>
${allItems}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
