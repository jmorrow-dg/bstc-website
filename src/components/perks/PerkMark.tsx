"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Company mark for a perk card. A saved logo sits in the same square as the
 * letter tile. If there is no logo, or the file fails to load, the tile falls
 * back to the company's initial so the card never looks broken.
 */
export default function PerkMark({ company, src }: { company: string; src: string | null }) {
  const [failed, setFailed] = useState(false);
  const letter = company.trim().charAt(0).toUpperCase() || "?";

  if (!src || failed) {
    return (
      <span className="gl-mark" aria-hidden="true">
        {letter}
      </span>
    );
  }

  return (
    <span className="gl-mark gl-mark--logo">
      <Image
        src={src}
        alt={`${company} logo`}
        width={48}
        height={48}
        sizes="48px"
        quality={90}
        onError={() => setFailed(true)}
      />
    </span>
  );
}
