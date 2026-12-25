"use client";

import Image from "next/image";
import { useRef } from "react";
import { COLLECTIONS, PANELS } from "@/lib/cabinets/panels";

// The panels Tigran cuts the fronts from (the user, 12-25: "use those exact
// same textures so people could select what they want and that same texture
// would cover the material"), all of them at once, grouped as his folder is
// (no tabs to open; from 1080 a short window onto the list that scrolls,
// under it the page itself, with a chip for each group that takes you to it). The picture on each is the
// panel's own, small; the cabinet in 3D takes the full one.

export default function PanelPicker({ value, onPick, className = "" }) {
  const box = useRef(null);
  const jump = (id) => {
    const el = box.current?.querySelector(`[data-group="${id}"]`);
    if (!el || !box.current) return;
    // from 1080 the list scrolls in its own window; under it, it's the page that scrolls
    if (box.current.scrollHeight > box.current.clientHeight + 1) box.current.scrollTo({ top: el.offsetTop - 4, behavior: "smooth" });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const groups = COLLECTIONS.map((c) => ({ ...c, list: PANELS.filter((p) => p.collection === c.id) })).filter((g) => g.list.length);
  return (
    <div className={className}>
      <div className="no-scrollbar -mx-0.5 flex gap-1.5 px-0.5 pb-2.5 max-700:overflow-x-auto 700:flex-wrap">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => jump(g.id)}
            className="shrink-0 whitespace-nowrap rounded-full border border-line bg-white px-3 py-1.5 font-display text-[12px] font-semibold text-ink transition-colors hover:border-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
          >
            {g.name} <span className="font-medium tabular-nums text-muted">{g.list.length}</span>
          </button>
        ))}
      </div>
      <div ref={box} role="radiogroup" aria-label="Panel" className="relative rounded-[4px] border border-line bg-white p-3 1080:max-h-[340px] 1080:overflow-y-auto">
        {groups.map((g, i) => (
          <section key={g.id} data-group={g.id} className={`scroll-mt-24 ${i ? "mt-5" : ""}`}>
            <h3 className="pointer-events-none mb-2 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{g.name}</h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(54px,1fr))] gap-2">
              {g.list.map((p) => {
                const on = p.id === value;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${p.name}${p.code ? `, ${p.code}` : ""}`}
                      title={`${p.name}${p.code ? ` · ${p.code}` : ""}`}
                      onClick={() => onPick(p.id)}
                      className={`relative block aspect-square w-full overflow-hidden rounded-[3px] outline-none transition-[box-shadow,translate] duration-200 focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2 ${
                        on ? "-translate-y-0.5 ring-2 ring-ink ring-offset-2 shadow-[0_8px_14px_-8px_rgb(42_33_27/0.5)]" : "ring-1 ring-black/10 hover:ring-ink/50"
                      }`}
                      style={{ backgroundColor: p.tone }}
                    >
                      <Image src={`/images/panels/s/${p.id}.jpg`} alt="" fill unoptimized sizes="64px" className="pointer-events-none object-cover" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
