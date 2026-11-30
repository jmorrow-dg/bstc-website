import Image from "next/image";
import type { Perk } from "@/lib/perks";

// Vendor logo on a light square, or the first letter when there is no logo.
export default function PerkMark({ perk }: { perk: Pick<Perk, "company" | "logo"> }) {
  if (perk.logo) {
    return (
      <span className="gl-mark gl-mark--logo">
        <Image src={perk.logo} alt={`${perk.company} logo`} width={48} height={48} unoptimized />
      </span>
    );
  }
  return (
    <span className="gl-mark" aria-hidden="true">
      {perk.company.trim().charAt(0).toUpperCase()}
    </span>
  );
}
