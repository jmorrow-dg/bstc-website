// The markup for the registration numbers, with no data fetching, so it renders
// the same on its own (the tests render it with react-dom/server).
import { Fragment, type ReactNode } from "react";
import { initialsOf, type GoingView } from "@/lib/going";
import { withEventSource } from "@/lib/event-links";

const PILL_CLASSES = {
  board: "gl-going",
  card: "inline-block text-xs font-medium px-2 py-1 rounded border border-brand-red/30 text-brand-red whitespace-nowrap",
  row: "mt-2 block w-fit text-xs font-medium px-2 py-1 rounded border border-brand-red/30 text-brand-red whitespace-nowrap",
};

export function PillView({ text, variant }: { text: string; variant: keyof typeof PILL_CLASSES }) {
  return <span className={PILL_CLASSES[variant]}>{text}</span>;
}

function Face({ person }: { person: { name: string; photo: string | null; href?: string } }) {
  const face = person.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={person.photo}
      alt={person.name}
      width={40}
      height={40}
      referrerPolicy="no-referrer"
      className="h-10 w-10 rounded-full object-cover border border-ink/15 bg-white"
    />
  ) : (
    <span
      role="img"
      aria-label={person.name}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-red/10 text-xs font-bold text-brand-red border border-ink/15"
    >
      {initialsOf(person.name)}
    </span>
  );
  return person.href ? (
    <a href={person.href} className="rounded-full">
      {face}
    </a>
  ) : (
    face
  );
}

/** The total, who is going and where they registered, under the RSVP button on an event page. */
export function PanelView({ view }: { view: GoingView }) {
  const parts: JSX.Element[] = [];
  view.platforms.forEach((p) => {
    parts.push(
      p.url ? (
        <a key={p.key} href={withEventSource(p.url)} target="_blank" rel="noopener noreferrer" className="gl-link">
          {p.label} {p.count}
        </a>
      ) : (
        <span key={p.key}>
          {p.label} {p.count}
        </span>
      )
    );
  });
  view.unread.forEach((label) => {
    parts.push(<span key={`unread-${label}`}>{label} couldn&apos;t be read</span>);
  });
  if (view.readTime) parts.push(<span key="read">read {view.readTime}</span>);

  return (
    <div className="mt-6 max-w-xl min-w-0 text-brand-grey" data-going="panel">
      {view.total !== null && (
        <p className="text-base text-brand-white">
          <strong>{view.total} registrations</strong> so far
        </p>
      )}
      {view.faces.length > 0 && (
        <ul className={`${view.total !== null ? "mt-3" : ""} flex flex-wrap gap-2 list-none p-0 m-0`}>
          {view.faces.map((person, i) => (
            <li key={`${person.name}-${i}`}>
              <Face person={person} />
            </li>
          ))}
        </ul>
      )}
      {view.goingText && <p className="mt-2 text-sm break-words">{view.goingText}</p>}
      {parts.length > 0 && (
        <p className="mt-2 text-xs break-words">
          {parts.map((part, i) => (
            <Fragment key={i}>
              {i > 0 && " · "}
              {part}
            </Fragment>
          ))}
        </p>
      )}
      {view.overlapNote && <p className="mt-1 text-xs">Some people register on more than one platform.</p>}
    </div>
  );
}

/**
 * An upcoming night's registration block: the "Registrations are open on ..." line
 * until the live read gives a total, then the panel with the total in its place (as
 * remotebuilders.io does). No read yet, a failed read or under 10 keeps the line.
 */
export function GoingBlockView({ view, openLine }: { view: GoingView | null; openLine?: ReactNode }) {
  return (
    <>
      {(!view || view.total === null) && openLine}
      {view && <PanelView view={view} />}
    </>
  );
}
