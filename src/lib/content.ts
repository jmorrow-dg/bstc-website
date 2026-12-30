import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import html from "remark-html";
import { getEventState } from "./event-status";

const CONTENT_DIR = path.join(process.cwd(), "content");

export interface EventFrontmatter {
  title: string;
  slug: string;
  date: string;
  time: string;
  schema?: boolean;
  pastList?: boolean;
  // Finish time (HH:MM, Bali time), copied from the night's own RSVP listing
  // (Meetup or Luma) with the listing named in a comment beside it. Leave it
  // out when the listing gives none: the page and Event schema then omit it.
  endTime?: string;
  series?: string;
  updated?: string;
  venue: string;
  type: "networking" | "roundtable" | "builder-session" | "how-i-build-with-ai";
  status: "upcoming" | "completed";
  // Show a spot count only when the current event listing supports it.
  capacity?: number;
  rsvpUrl: string;
  // Other registration links for the same night, when it is also listed on
  // Meetup, Luma, BaliSquad or Nomeo. Only real listing URLs; they feed the
  // "Registrations are open on ..." line and the registration count match.
  registerUrls?: { meetup?: string; luma?: string; balisquad?: string; nomeo?: string };
  // Recorded announcement timestamp (ISO 8601 with offset). Check publication
  // evidence before adding it; this feeds Event `offers.validFrom` and RSS pubDate.
  announced?: string;
  // The event's picture everywhere it is shown: its card on /events, its own page and its link
  // preview. Always a real photo from public/images/photos/, never artwork (6 Dec 2026).
  coverImage?: string;
  // Says what the cover shows when it isn't this night (a real photo of a past dinner, 29 Nov 2026).
  coverImageAlt?: string;
  description: string;
  builder?: {
    name: string;
    role: string;
    company: string;
    avatar?: string;
    linkedin?: string;
    bio?: string;
  };
  sponsor?: {
    name: string;
    logo: string;
  };
  // Explicit organiser of record, if supplied. Otherwise getEventOrganizer()
  // derives it from the venue; an unusable venue leaves it out of Event schema.
  organizer?: string | {
    name: string;
    url?: string;
  };
  recap?: {
    attendees: number;
    rating: number;
    keyTakeaways: string[];
    photos: string[];
    videoUrl?: string;
    podcastUrl?: string;
    transcript?: string;
  };
  tools?: string[];
  seo?: {
    title: string;
    description: string;
    keywords?: string[];
  };
}

export interface BlogFrontmatter {
  updated?: string;
  title: string;
  slug: string;
  date: string;
  author: string;
  authorRole?: string;
  category: "event-recap" | "founder-story" | "guide" | "tools" | "thought-leadership" | "bali-tech-scene";
  excerpt: string;
  coverImage?: string;
  tags?: string[];
  readTime?: string;
  keyTakeaways?: string[];
  faq?: { question: string; answer: string }[];
  seo?: {
    title: string;
    description: string;
    keywords?: string[];
  };
}

export interface ContentItem<T> {
  frontmatter: T;
  content: string;
  htmlContent: string;
}

async function markdownToHtml(markdown: string): Promise<string> {
  // remark-gfm: without it, markdown tables render as raw "| a | b |" text.
  const result = await remark().use(remarkGfm).use(html).process(markdown);
  // The page template already renders the title as the H1, so a "# " heading
  // in the body becomes an H2 (one H1 per page).
  return result.toString().replace(/<(\/?)h1(?=[\s>])/g, "<$1h2");
}

function getContentFiles(subdir: string): string[] {
  const dir = path.join(CONTENT_DIR, subdir);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
}

export async function getContentBySlug<T>(
  subdir: string,
  slug: string
): Promise<ContentItem<T> | null> {
  const filePath = path.join(CONTENT_DIR, subdir, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);
  const htmlContent = await markdownToHtml(content);

  return {
    frontmatter: data as T,
    content,
    htmlContent,
  };
}

export async function getAllContent<T>(
  subdir: string
): Promise<ContentItem<T>[]> {
  const files = getContentFiles(subdir);
  const items = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, "");
      return getContentBySlug<T>(subdir, slug);
    })
  );
  return items.filter(Boolean) as ContentItem<T>[];
}

export async function getAllEvents(): Promise<ContentItem<EventFrontmatter>[]> {
  const events = await getAllContent<EventFrontmatter>("events");
  return events.sort((a, b) => compareEventStart(b, a));
}

// All event source dates and times are local to Bali. A same-day tie should
// follow the listed start time, then the slug, regardless of directory order.
function compareEventStart(
  a: ContentItem<EventFrontmatter>,
  b: ContentItem<EventFrontmatter>
): number {
  return (
    a.frontmatter.date.localeCompare(b.frontmatter.date) ||
    a.frontmatter.time.localeCompare(b.frontmatter.time) ||
    a.frontmatter.slug.localeCompare(b.frontmatter.slug)
  );
}

export async function getEventBySlug(
  slug: string
): Promise<ContentItem<EventFrontmatter> | null> {
  return getContentBySlug<EventFrontmatter>("events", slug);
}

export async function getAllBlogPosts(): Promise<
  ContentItem<BlogFrontmatter>[]
> {
  const posts = await getAllContent<BlogFrontmatter>("blog");
  return posts.sort((a, b) => {
    const byDate =
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime();
    return byDate || a.frontmatter.slug.localeCompare(b.frontmatter.slug);
  });
}

export async function getBlogPostBySlug(
  slug: string
): Promise<ContentItem<BlogFrontmatter> | null> {
  return getContentBySlug<BlogFrontmatter>("blog", slug);
}

export function getUpcomingEvents(
  events: ContentItem<EventFrontmatter>[],
  now: Date = new Date()
): ContentItem<EventFrontmatter>[] {
  return events
    .filter((e) => getEventState(e.frontmatter, now) === "upcoming")
    .sort(compareEventStart);
}

export function getPastEvents(
  events: ContentItem<EventFrontmatter>[],
  now: Date = new Date()
): ContentItem<EventFrontmatter>[] {
  return events
    .filter((e) => e.frontmatter.pastList !== false && getEventState(e.frontmatter, now) === "past")
    .sort((a, b) => compareEventStart(b, a));
}

export function getHIWAEvents(
  events: ContentItem<EventFrontmatter>[]
): ContentItem<EventFrontmatter>[] {
  return events.filter((e) => e.frontmatter.type === "how-i-build-with-ai");
}

export function formatEventDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-AU", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatEventType(type: string): string {
  const labels: Record<string, string> = {
    networking: "Networking Night",
    roundtable: "Founder Roundtable",
    "builder-session": "Builder Session",
    "how-i-build-with-ai": "How I Build with AI",
  };
  return labels[type] || type;
}
