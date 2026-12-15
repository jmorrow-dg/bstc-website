"use client";

// Registration numbers for upcoming nights, read in the browser after the page
// loads (never at build time, so crawlers and AI answers see no figure). Every
// card on a page shares one read through the store in src/lib/going-store.ts.
// A failed read renders nothing and the page stays as built.
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createGoingStore } from "@/lib/going-store";
import {
  loadGoing,
  matchNight,
  pillText,
  viewNight,
  type GoingAnswer,
  type GoingKey,
  type GoingNight,
} from "@/lib/going";
import { GoingBlockView, PillView } from "./GoingView";

const store = createGoingStore(() => loadGoing((url, init) => fetch(url, init)));

function useNight(going: GoingKey): { night: GoingNight | null; answer: GoingAnswer | null } {
  const answer = useSyncExternalStore(store.subscribe, store.getSnapshot, () => null);
  useEffect(() => {
    store.ensure();
  }, []);
  return { answer, night: answer ? matchNight(answer.events, going) : null };
}

/** "23 registered", on an upcoming night's card from 10 registrations. */
export function GoingPill({ going, variant = "card" }: { going: GoingKey; variant?: "card" | "row" | "board" }) {
  const { night } = useNight(going);
  const text = pillText(night, new Date());
  return text ? <PillView text={text} variant={variant} /> : null;
}

/**
 * The total, who is going and where they registered, under the RSVP button on an
 * event page. Give openLine (the "Registrations are open on ..." line) and it shows
 * until there is a total to show instead.
 */
export function GoingPanel({ going, openLine }: { going: GoingKey; openLine?: ReactNode }) {
  const { night, answer } = useNight(going);
  const view = answer ? viewNight(night, answer.read, new Date()) : null;
  return <GoingBlockView view={view} openLine={openLine} />;
}
