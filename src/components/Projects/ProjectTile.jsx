"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HiArrowUpRight, HiOutlineMapPin } from "react-icons/hi2";

// A job as the lists show it (12-10, third round; the user: the layout "like
// we did for Vista Pergola", where and when "on the images like in a
// bubble… a bit bigger font wise", the hover "max 2 images", its transition
// "smooth but dont make it slow"): its cover with where and when on it in
// bubbles, its name and its line under it, the arrow on the photo. The whole
// of it is the link. In the Projects page's grid (`fill`) the photo takes
// what its row leaves from 700px; elsewhere it's 4:3.
//
// The hover: on a mouse, the right half of the photo shows the job's second
// photo, the left half its cover. The second lies over the cover and only
// fades in and out (it once also settled from a little closer, but Tailwind
// 4's scale-* is the `scale` property, which a transition of `transform`
// doesn't cover: it snapped, "like sort of jumps", 12-10); a dead zone round
// the middle keeps it from flickering. It loads with the page (only where
// there's a mouse) and shows only once it has, so it never pops in. Two
// lines across the foot say which one it is (the arrow sits over them). The
// photo comes a little closer and the arrow turns in. Touch has none of it
// (a tap opens the job), and the arrow is always there under 1080px.
export default function ProjectTile({
  project,
  sizes = "(min-width: 1080px) 31vw, (min-width: 700px) 46vw, 100vw",
  priority = false,
  fill = false,
  className = "",
}) {
  const [cover, second] = project.photos;
  const [mouse, setMouse] = useState(false);
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const set = () => setMouse(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const follow = (e) => {
    if (e.pointerType !== "mouse" || !second) return;
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    setAt((a) => (f > 0.56 ? 1 : f < 0.44 ? 0 : a));
  };
  const two = Boolean(second && mouse);
  const showing = two && ready && at === 1;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`group flex min-w-0 flex-col rounded-[20px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-stone ${fill ? "h-full" : ""} ${className}`}
    >
      <span
        className={`relative block overflow-hidden rounded-[18px] bg-sand [transform:translateZ(0)] ${fill ? "aspect-[4/3] 700:aspect-auto 700:min-h-0 700:flex-1" : "aspect-[4/3]"}`}
        onPointerMove={follow}
        onPointerEnter={follow}
        onPointerLeave={() => setAt(0)}
      >
        <span className="pointer-events-none absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.045]">
          {cover && <Image src={cover.src} alt={cover.alt} fill sizes={sizes} priority={priority} className="object-cover" />}
          {two && (
            <Image
              src={second.src}
              alt=""
              fill
              sizes={sizes}
              onLoad={() => setReady(true)}
              className={`object-cover transition-opacity duration-[550ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${showing ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </span>

        {/* where and when */}
        {(project.place || project.year) && (
          <span className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2 pr-3 700:left-4 700:top-4">
            {project.place && (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#100c09]/50 pl-2.5 pr-3.5 text-[14px] font-medium text-cream backdrop-blur-md 1440:h-10 1440:text-[15px]">
                <HiOutlineMapPin className="h-[17px] w-[17px] text-oak" aria-hidden="true" />
                {project.place}
              </span>
            )}
            {project.year && (
              <span className="inline-flex h-9 items-center rounded-full bg-[#100c09]/50 px-3.5 text-[14px] font-medium tabular-nums text-cream backdrop-blur-md 1440:h-10 1440:text-[15px]">
                {project.year}
              </span>
            )}
          </span>
        )}

        {/* which photo, while the pointer is on it */}
        {two && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#100c09]/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-4 flex gap-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100 700:inset-x-5 700:bottom-5">
              {[0, 1].map((i) => (
                <span key={i} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i === (showing ? 1 : 0) ? "bg-cream" : "bg-cream/40"}`} />
              ))}
            </span>
          </>
        )}

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-3 grid h-11 w-11 place-items-center rounded-full bg-oak text-ink transition-[opacity,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-focus-visible:rotate-45 700:right-4 ${two ? "bottom-8 700:bottom-9" : "bottom-3 700:bottom-4"} 1080:opacity-0 1080:group-hover:opacity-100 1080:group-focus-visible:opacity-100`}
        >
          <HiArrowUpRight className="h-5 w-5" />
        </span>
      </span>

      <span className="pointer-events-none mt-4 block">
        <span data-name className="block truncate font-display text-[19px] font-semibold leading-tight text-ink 700:text-[20px] 1440:text-[22px]">{project.title}</span>
        {/* two lines kept for it, so the photos of a row line up */}
        {project.summary && <span className="mt-1.5 line-clamp-2 min-h-[3.25em] text-[15px] leading-relaxed text-muted 1440:text-[15.5px]">{project.summary}</span>}
      </span>
    </Link>
  );
}
