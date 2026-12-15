import Image from "next/image";
import { photoByName } from "@/lib/event-photos";

// A real crowd photo for a page's first screen (30 Nov 2026). It's the page's
// largest image, so it loads with `priority` (next/image adds the preload) and
// sits in a fixed 4:3 box so nothing shifts while it loads. Beside the copy on
// wide screens, under the buttons on phones. Only one per page: two priority
// images compete for the first paint.
//
// The caption never names a night, series or venue: nobody recorded which
// night each photo shows.
export const HERO_PHOTO_CAPTION = "A Bali Startup & Tech night.";

export default function HeroPhoto({ name, className = "" }: { name: string; className?: string }) {
  const photo = photoByName(name);
  return (
    <figure className={`m-0 min-w-0 ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-ink/10 bg-ink/5">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(max-width: 1023px) calc(100vw - 48px), 520px"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-2 text-xs text-brand-grey">{HERO_PHOTO_CAPTION}</figcaption>
    </figure>
  );
}
