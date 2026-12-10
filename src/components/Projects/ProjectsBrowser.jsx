"use client";

import { useEffect, useMemo, useState } from "react";
import { PiXBold } from "react-icons/pi";
import ProjectTile from "@/components/Projects/ProjectTile";
import { SERVICES, placeSlug } from "@/lib/projects/fields";

// The Projects page's jobs, by room: a chip per room that has some (with
// how many), and the place when one came in the address (an area page's
// "See all": ?place=studio-city). The picks live in the address
// (?service=kitchen&place=…) so a filtered list can be shared; the page
// reads them on the server, so it arrives already filtered.
export default function ProjectsBrowser({ projects, service: firstService = null, place: firstPlace = null }) {
  const [service, setService] = useState(firstService);
  const [place, setPlace] = useState(firstPlace);
  const [moved, setMoved] = useState(false);

  const inPlace = useMemo(() => (place ? projects.filter((p) => placeSlug(p.place) === place) : projects), [projects, place]);
  const placeName = place ? (projects.find((p) => placeSlug(p.place) === place)?.place ?? null) : null;
  const shown = service ? inPlace.filter((p) => p.services.includes(service)) : inPlace;
  const chips = SERVICES.map((s) => ({ ...s, count: inPlace.filter((p) => p.services.includes(s.slug)).length })).filter((s) => s.count);

  // the address follows the picks (no new page, no scroll)
  useEffect(() => {
    if (!moved) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("service");
    url.searchParams.delete("place");
    if (service) url.searchParams.set("service", service);
    if (place) url.searchParams.set("place", place);
    window.history.replaceState(window.history.state, "", url);
  }, [service, place, moved]);

  const pick = (next) => {
    setMoved(true);
    setService(next);
  };
  const label = SERVICES.find((s) => s.slug === service)?.label;
  const status = `${shown.length} ${shown.length === 1 ? "project" : "projects"}${label ? `: ${label.toLowerCase()}` : ""}${placeName ? ` in ${placeName}` : ""}`;

  return (
    <div className="projects-frame">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show projects">
        <Chip active={!service} onClick={() => pick(null)} count={inPlace.length}>
          All
        </Chip>
        {chips.map((s) => (
          <Chip key={s.slug} active={service === s.slug} onClick={() => pick(service === s.slug ? null : s.slug)} count={s.count}>
            {s.label}
          </Chip>
        ))}
        {placeName && (
          <button
            type="button"
            onClick={() => {
              setMoved(true);
              setPlace(null);
            }}
            className="ml-1 inline-flex h-10 items-center gap-2 rounded-full border border-oak/60 bg-oak-soft/50 pl-4 pr-3 font-display text-[14px] font-semibold text-ink transition-colors hover:border-bark"
            aria-label={`In ${placeName}: show every place`}
          >
            In {placeName}
            <PiXBold className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="sr-only" role="status">
        {moved ? status : ""}
      </p>

      {shown.length ? (
        <ul key={`${service}|${place}`} className="projects-grid mt-8 700:mt-10">
          {shown.map((p, i) => {
            const cover = p.photos[0];
            const tall = cover.h > cover.w;
            const big = i === 0 && !tall && shown.length >= 4;
            return (
              <li
                key={p.id}
                className={`min-w-0 ${tall ? "is-tall" : ""} ${big ? "is-big" : ""} ${moved ? "project-in" : ""}`}
                style={moved ? { "--d": `${Math.min(i, 8) * 55}ms` } : undefined}
              >
                <ProjectTile project={p} tall={tall} big={big} priority={i === 0} />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-10 rounded-[20px] border border-dashed border-line px-6 py-14 text-center">
          <p className="font-display text-[19px] font-semibold text-ink">No {label ? label.toLowerCase() : "projects"} here yet.</p>
          <button
            type="button"
            onClick={() => {
              setMoved(true);
              setService(null);
              setPlace(null);
            }}
            className="btn btn-line btn-sm mt-5"
          >
            Show every project
          </button>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 font-display text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${
        active ? "border-bark bg-bark text-cream" : "border-line bg-transparent text-ink hover:border-bark/50"
      }`}
    >
      {children}
      <span className={`tabular-nums text-[12.5px] font-medium ${active ? "text-oak" : "text-muted"}`}>{count}</span>
    </button>
  );
}
