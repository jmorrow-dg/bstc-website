// One read of the registration numbers per page, however many cards ask for it.
// Cards and the event page subscribe to this store (src/components/events/Going.tsx);
// the first one to mount starts the fetch and the rest wait for the same answer.
// A failed read leaves whatever was there before (nothing, on a first visit), so
// the page stays exactly as built.
//
// No imports beyond the types, so the tests can load it on its own.
import type { GoingAnswer } from "./going";

export type GoingStore = {
  /** Start a read unless one is under way or a recent one is still fresh. */
  ensure(): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): GoingAnswer | null;
};

type Options = {
  /** A read this recent is reused when another page asks (client-side navigation). */
  freshMs?: number;
  /** After a failed read, wait this long before trying again. */
  retryMs?: number;
  clock?: () => number;
};

export function createGoingStore(load: () => Promise<GoingAnswer | null>, options: Options = {}): GoingStore {
  const { freshMs = 5 * 60 * 1000, retryMs = 60 * 1000, clock = Date.now } = options;
  let answer: GoingAnswer | null = null;
  let readAt = 0;
  let failedAt: number | null = null;
  let inflight = false;
  const listeners = new Set<() => void>();

  return {
    ensure() {
      if (inflight) return;
      const now = clock();
      if (answer && now - readAt < freshMs) return;
      if (failedAt !== null && now - failedAt < retryMs) return;
      inflight = true;
      load()
        .then((next) => {
          if (next) {
            answer = next;
            readAt = clock();
            failedAt = null;
            listeners.forEach((l) => l());
          } else {
            failedAt = clock();
          }
        })
        .catch(() => {
          failedAt = clock();
        })
        .finally(() => {
          inflight = false;
        });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return answer;
    },
  };
}
