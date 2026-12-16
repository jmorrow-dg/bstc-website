// Luma records each guest's utm_source, so a Luma link on an event page carries
// utm_source=bstc-event and the registrations that came through this site can
// be counted there. Added when the page renders; the event files are not
// changed. No imports, so the tests can load it on its own.

export const EVENT_SOURCE = "bstc-event";

/** A luma.com link with utm_source=bstc-event (other parameters kept); any other value comes back as it was. */
export function withEventSource<T extends string | undefined>(value: T): T {
  if (!value) return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return value;
  if (url.hostname.toLowerCase().replace(/^www\./, "") !== "luma.com") return value;
  url.searchParams.set("utm_source", EVENT_SOURCE);
  return url.toString() as T;
}

/** Tags every luma.com link in a rendered body: href="..." values only, the rest of the HTML untouched. */
export function tagEventHtml(html: string): string {
  return html.replace(/href="([^"]*)"/g, (whole, href: string) => {
    const plain = href.replace(/&amp;/g, "&");
    const tagged = withEventSource(plain);
    return tagged === plain ? whole : `href="${tagged.replace(/&/g, "&amp;")}"`;
  });
}
