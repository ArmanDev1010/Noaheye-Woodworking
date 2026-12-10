"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { CARD_PHOTOS, placeAndYear } from "@/lib/projects/fields";

// A job as the lists show it (12-10, the user: the cards were "way to big",
// the hover's underline "very terrible"): its cover at 4:3, its name, where
// and when, and the site's arrow circle. The whole of it is the link.
//
// The hover shows the job, not an effect: moving the pointer across the
// photo goes through the job's photos (its first six), left to right, with
// a mark for each at the foot; the photo settles in a little closer and the
// circle fills and turns, as the Start dialog's cards. Leaving brings the
// cover back. The other photos load on the first hover. Touch has none of
// it (a tap opens the job); keyboard focus fills the circle.
export default function ProjectTile({ project, sizes = "(min-width: 1600px) 23vw, (min-width: 1080px) 31vw, (min-width: 700px) 47vw, 100vw", priority = false, className = "" }) {
  const photos = project.photos.slice(0, CARD_PHOTOS);
  const many = photos.length > 1;
  const [warm, setWarm] = useState(false);
  const [at, setAt] = useState(0);

  const follow = (e) => {
    if (e.pointerType !== "mouse" || !many) return;
    if (!warm) setWarm(true);
    const r = e.currentTarget.getBoundingClientRect();
    const n = Math.floor(((e.clientX - r.left) / r.width) * photos.length);
    setAt(Math.min(photos.length - 1, Math.max(0, n)));
  };

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`group block min-w-0 rounded-[20px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-stone ${className}`}
    >
      <span
        className="relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-sand [transform:translateZ(0)]"
        onPointerMove={follow}
        onPointerEnter={follow}
        onPointerLeave={() => setAt(0)}
      >
        <span className="absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.045]">
          {photos.map((p, i) =>
            i === 0 || warm ? (
              <Image
                key={p.src}
                src={p.src}
                alt={i === 0 ? p.alt : ""}
                fill
                sizes={sizes}
                priority={i === 0 && priority}
                loading={i === 0 ? undefined : "eager"}
                className={`object-cover transition-opacity duration-300 ease-out ${i === 0 || i === at ? "opacity-100" : "opacity-0"}`}
              />
            ) : null,
          )}
        </span>

        {many && (
          <>
            {/* a shade under the marks, only while the pointer is on it */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 bottom-3 flex gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {photos.map((p, i) => (
                <span key={p.src} className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${i === at ? "bg-cream" : "bg-cream/35"}`} />
              ))}
            </span>
          </>
        )}
      </span>

      <span className="mt-3.5 flex items-start gap-4">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[17px] font-semibold leading-6 text-ink 1440:text-[18px]">{project.title}</span>
          <span className="mt-0.5 block truncate text-[14.5px] leading-5 text-muted">{placeAndYear(project)}</span>
        </span>
        <span
          aria-hidden="true"
          className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink transition-[background-color,border-color,color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:border-bark group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:border-bark group-focus-visible:bg-bark group-focus-visible:text-cream"
        >
          <HiArrowUpRight className="h-[17px] w-[17px]" />
        </span>
      </span>
    </Link>
  );
}
