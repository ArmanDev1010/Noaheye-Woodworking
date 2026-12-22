"use client";

import { useEffect, useState } from "react";
import ShopCards from "@/components/Shop/ShopCards";
import Chip from "@/components/UI/Chip";

// The shop's pieces with a chip per kind (the user's review, point 6: "if
// its furniture people can click and only that partiular niche of items
// would appear"). The kinds are Tigran's (/admin/shop, "Kinds"); a chip
// for each that has a piece shown, with how many, and only when there are
// two or more, or there's nothing to choose between. A piece with no kind
// is under All only. The pick goes in the address (?kind=bedroom) so a
// filtered list can be shared; the page stays static, so the address is
// read here once it has loaded and every piece is in the page's HTML.

export default function ShopBrowser({ items, categories }) {
  const [kind, setKind] = useState(null);
  const [moved, setMoved] = useState(false);

  const chips = categories.map((c) => ({ ...c, count: items.filter((i) => i.category === c.id).length })).filter((c) => c.count);
  const shown = kind ? items.filter((i) => i.category === kind) : items;
  const filters = chips.length > 1;

  // a shared address: ?kind=… once the page is here
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("kind");
    if (asked && categories.some((c) => c.id === asked && items.some((i) => i.category === asked))) setKind(asked);
  }, [categories, items]);

  // the address follows the pick (no new page, no scroll)
  useEffect(() => {
    if (!moved) return;
    const url = new URL(window.location.href);
    if (kind) url.searchParams.set("kind", kind);
    else url.searchParams.delete("kind");
    window.history.replaceState(window.history.state, "", url);
  }, [kind, moved]);

  const pick = (next) => {
    setMoved(true);
    setKind(next);
  };
  const name = chips.find((c) => c.id === kind)?.name;
  const status = `${shown.length} ${shown.length === 1 ? "piece" : "pieces"}${name ? `: ${name.toLowerCase()}` : ""}`;

  return (
    <div>
      {filters && (
        <>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show pieces">
            <Chip active={!kind} onClick={() => pick(null)} count={items.length}>
              All
            </Chip>
            {chips.map((c) => (
              <Chip key={c.id} active={kind === c.id} onClick={() => pick(kind === c.id ? null : c.id)} count={c.count}>
                {c.name}
              </Chip>
            ))}
          </div>
          <p className="sr-only" role="status">
            {moved ? status : ""}
          </p>
        </>
      )}
      <div key={kind ?? "all"} className={filters ? "mt-8 700:mt-10" : ""}>
        <ShopCards items={shown} play={moved} />
      </div>
    </div>
  );
}
