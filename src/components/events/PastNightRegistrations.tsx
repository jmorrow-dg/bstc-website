import { Ticket } from "lucide-react";
import { nightForEvent, registrationsLine } from "@/lib/event-history";

/**
 * A finished night's registrations from the history, e.g. "104 registrations
 * on Meetup, Luma and BaliSquad. Some people register on more than one
 * platform." Shown on both pages of a night (/events/<slug> and
 * /how-i-build-with-ai/<slug>), only once the night is over and has no recap
 * of its own. A ticket, not a person: it is a count of registrations.
 */
export function PastNightRegistrations({
  event,
  eventState,
  hasRecap,
  iconSize = 16,
}: {
  event: { slug: string; title: string; date: string; type: string };
  eventState: string;
  hasRecap: boolean;
  iconSize?: number;
}) {
  const night = eventState === "past" && !hasRecap ? nightForEvent(event) : undefined;
  if (!night) return null;
  return (
    <span className="flex items-center gap-2">
      <Ticket size={iconSize} className="text-brand-red" aria-hidden="true" />
      {registrationsLine(night)}
    </span>
  );
}
