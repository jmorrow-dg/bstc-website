import { getBreadcrumbSchema } from "@/lib/schema";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  schema?: boolean;
  currentUrl?: string;
}

export default function Breadcrumbs({ items, schema: includeSchema = true, currentUrl }: BreadcrumbsProps) {
  const schema = getBreadcrumbSchema(
    items.map((item) => ({ name: item.label, url: item.href || currentUrl }))
  );

  return (
    <>
      {includeSchema && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-brand-grey">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={10} className="text-brand-grey" />}
            {item.href ? (
              <Link
                href={item.href}
                className="hover:text-brand-white transition-colors"
              >
                {item.label}
              </Link>
            ): (
              <span className="text-brand-grey">{item.label}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
