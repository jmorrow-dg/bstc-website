"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { sendVisitCount } from "@/lib/visit-count.mjs";

// Counts one page load: when the site first opens, and again on each move to
// another page. It runs in an effect, so after the page has painted, and it
// draws nothing. What a count holds, and what it never holds, is in
// src/lib/visit-count.mjs.
export default function VisitCount() {
  const pathname = usePathname();
  const counted = useRef(false);

  useEffect(() => {
    sendVisitCount(window, !counted.current);
    counted.current = true;
  }, [pathname]);

  return null;
}
