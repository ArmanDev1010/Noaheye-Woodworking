import Image from "next/image";
import Link from "next/link";

// A job as the lists show it: its cover, its name, where and when. The
// whole of it is the link.
//   grid  the Projects page's grid (globals.css .projects-grid): from 700px
//         the photo fills what the row leaves over the caption; on a phone
//         it keeps its own shape
//   row   a row of three (more projects, a service's or an area's
//         section): every cover 4:3
export const placeAndYear = (p) => [p.place, p.year].filter(Boolean).join(", ");

export default function ProjectTile({ project, variant = "grid", tall = false, big = false, sizes, priority = false, className = "" }) {
  const cover = project.photos[0];
  const photo =
    variant === "grid"
      ? `${tall ? "aspect-[4/5]" : "aspect-[4/3]"} 700:aspect-auto 700:min-h-0 700:flex-1`
      : "aspect-[4/3]";
  return (
    <Link href={`/projects/${project.slug}`} className={`group flex min-w-0 flex-col rounded-[20px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${variant === "grid" ? "h-full" : ""} ${className}`}>
      <span className={`relative block overflow-hidden rounded-[18px] bg-sand ${photo}`}>
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          sizes={sizes ?? (big ? "(min-width: 1280px) 64vw, 100vw" : "(min-width: 1280px) 31vw, (min-width: 700px) 47vw, 100vw")}
          priority={priority}
          className="object-cover"
        />
      </span>
      <span className={`mt-3 block ${variant === "grid" ? "700:h-[52px] 700:shrink-0" : ""}`}>
        <span className="block truncate font-display text-[17px] font-semibold leading-6 text-ink decoration-oak decoration-2 underline-offset-[5px] group-hover:underline 1440:text-[18px]">
          {project.title}
        </span>
        <span className="mt-1 block truncate text-[14.5px] leading-5 text-muted">{placeAndYear(project)}</span>
      </span>
    </Link>
  );
}
