"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HiArrowDown } from "react-icons/hi2";
import { PiXBold } from "react-icons/pi";
import ProjectTile from "@/components/Projects/ProjectTile";
import Chip from "@/components/UI/Chip";
import PillButton from "@/components/UI/PillButton";
import { SERVICES, placeSlug } from "@/lib/projects/fields";

// The Projects page's jobs, by room: a chip per room that has some (with
// how many), and the place when one came in the address (an area page's
// "See all": ?place=studio-city). The picks live in the address
// (?service=kitchen&place=…) so a filtered list can be shared; the page
// reads them on the server, so it arrives already filtered.
//
// The grid is Vista's (12-10, the user: "lets do something like we did for
// Vista Pergola"): rows of one height, 2 then 3 to a row, a card or two
// spanning two columns (widePicks), one per row on a phone.
//
// 12 at a time, then "Show more projects" (12-22, the user: "since we have
// many projects, lets add a load more button… maybe 15… You decide"): 12
// fills whole rows of two (a tablet) and of three (from 1080), so each batch
// ends on a full row by itself; its wide cards are worked out within it, and
// nothing already shown moves when the next comes in. The new ones come up
// in turn, the first of them takes the keyboard's focus, and how many are
// open is kept with the page in the history, so Back from a job comes back
// to them. A filter starts again at 12.
const PAGE = 12;

// Which cards span two columns in rows of `cols` so every row comes out
// full: n cards and w wide ones fill whole rows when n + w is a multiple of
// cols (a lone card spans two). The wide ones are the first and the last
// that can be with a landscape cover (a tall photo cut to 2.5:1 shows
// little), and none starts in a row's last column.
function widePicks(list, cols) {
  const n = list.length;
  const w = n === 1 ? 1 : (cols - (n % cols)) % cols;
  if (!w) return new Set();
  const flat = (i) => list[i].photos[0] && list[i].photos[0].w > list[i].photos[0].h;
  const fits = (set) => {
    let c = 0;
    for (let i = 0; i < n; i++) {
      const s = set.has(i) ? 2 : 1;
      if (c + s > cols) return false;
      c = (c + s) % cols;
    }
    return true;
  };
  let best = new Set();
  let top = -Infinity;
  const consider = (picks) => {
    const set = new Set(picks);
    if (!fits(set)) return;
    const score = picks.filter(flat).length * 1000 - picks[0] + (picks[1] ?? 0);
    if (score > top) {
      top = score;
      best = set;
    }
  };
  for (let i = 0; i < n; i++) {
    if (w === 1) consider([i]);
    else for (let j = i + 1; j < n; j++) consider([i, j]);
  }
  return best;
}

// widePicks for each batch of PAGE on its own (indices in the whole list)
function widePicksIn(list, cols) {
  const all = new Set();
  for (let at = 0; at < list.length; at += PAGE) for (const i of widePicks(list.slice(at, at + PAGE), cols)) all.add(at + i);
  return all;
}

export default function ProjectsBrowser({ projects, service: firstService = null, place: firstPlace = null }) {
  const [service, setService] = useState(firstService);
  const [place, setPlace] = useState(firstPlace);
  const [moved, setMoved] = useState(false);
  // how many are open, and from which one the last ones came in (for the rise)
  const [open, setOpen] = useState({ count: PAGE, from: null });
  const grid = useRef(null);

  const inPlace = useMemo(() => (place ? projects.filter((p) => placeSlug(p.place) === place) : projects), [projects, place]);
  const placeName = place ? (projects.find((p) => placeSlug(p.place) === place)?.place ?? null) : null;
  const shown = service ? inPlace.filter((p) => p.services.includes(service)) : inPlace;
  const wide2 = useMemo(() => widePicksIn(shown, 2), [shown]);
  const wide3 = useMemo(() => widePicksIn(shown, 3), [shown]);
  const visible = shown.slice(0, open.count);
  const left = shown.length - visible.length;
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
    setOpen({ count: PAGE, from: null });
  };

  // as many open as when they left (Back from a job), kept in the history
  useEffect(() => {
    const n = window.history.state?.projectsOpen;
    if (Number.isInteger(n) && n > PAGE) setOpen({ count: n, from: null });
  }, []);
  useEffect(() => {
    window.history.replaceState({ ...window.history.state, projectsOpen: open.count }, "");
  }, [open.count]);
  // the first of the new ones takes the focus (a keyboard goes on from there)
  useEffect(() => {
    if (open.from == null) return;
    grid.current?.children[open.from]?.querySelector("a")?.focus({ preventScroll: true });
  }, [open]);
  const more = () => setOpen((o) => ({ count: Math.min(o.count + PAGE, shown.length), from: o.count }));
  const label = SERVICES.find((s) => s.slug === service)?.label;
  const status = `${shown.length} ${shown.length === 1 ? "project" : "projects"}${label ? `: ${label.toLowerCase()}` : ""}${placeName ? ` in ${placeName}` : ""}${left ? `, ${visible.length} shown` : ""}`;

  return (
    <div>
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
        {moved || open.from != null ? status : ""}
      </p>

      {shown.length ? (
        <>
        <ul ref={grid} key={`${service}|${place}`} className="projects-grid mt-8 700:mt-10">
          {visible.map((p, i) => {
            const two = wide2.has(i);
            const three = wide3.has(i);
            // a filter brings them all up; "Show more" only the new ones
            const rise = open.from != null ? i >= open.from : moved;
            const k = open.from != null ? i - open.from : i;
            return (
              <li
                key={p.id}
                className={`min-w-0 ${two ? "700:max-1080:col-span-2" : ""} ${three ? "1080:col-span-2" : ""} ${rise ? "project-in" : ""}`}
                style={rise ? { "--d": `${Math.min(k, 8) * 55}ms` } : undefined}
              >
                <ProjectTile
                  project={p}
                  fill
                  priority={i < 2}
                  sizes={`(min-width: 1080px) ${three ? 64 : 31}vw, (min-width: 700px) ${two ? 92 : 46}vw, 100vw`}
                />
              </li>
            );
          })}
        </ul>
        {left > 0 && (
          <div className="mt-12 flex flex-col items-center gap-5 700:mt-14">
            <div className="pointer-events-none flex flex-col items-center gap-2.5">
              <p className="font-display text-[13.5px] font-medium tabular-nums text-muted">
                You&apos;ve seen {visible.length} of {shown.length} projects
              </p>
              <span aria-hidden="true" className="block h-[3px] w-[180px] overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-oak transition-[width] duration-700 ease-[var(--ease-out-soft)]" style={{ width: `${(visible.length / shown.length) * 100}%` }} />
              </span>
            </div>
            <PillButton look="line" icon={HiArrowDown} onClick={more}>
              Show more projects
            </PillButton>
          </div>
        )}
        </>
      ) : (
        <div className="mt-10 rounded-[20px] border border-dashed border-line px-6 py-14 text-center">
          <p className="pointer-events-none font-title text-[22px] font-[500] text-ink">No {label ? label.toLowerCase() : "projects"} here yet.</p>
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
