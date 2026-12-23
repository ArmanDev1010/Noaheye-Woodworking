"use client";

import { useEffect, useState } from "react";
import CustomTile from "@/components/Shop/CustomTile";
import ShopCards from "@/components/Shop/ShopCards";
import Chip from "@/components/UI/Chip";
import { fromPrice } from "@/lib/shop/fields";

// The shop's pieces with a chip per kind (the user's review of 12-22, point
// 6: "if its furniture people can click and only that partiular niche of
// items would appear") and, as stores have it (12-23), an order: his, or by
// price either way. The kinds are Tigran's (/admin/shop, "Kinds"); a chip
// for each that has a piece shown, with how many, and only when there are
// two or more. A piece with no kind is under All only. The kind goes in the
// address (?kind=bedroom) so a filtered list can be shared; the page stays
// static, so the address is read here once it has loaded and every piece is
// in the page's HTML. The shop's rooms (Shop/ShopRooms) pick a kind here
// too (the "noaheye:shop-kind" event). In the second row, the tile for a
// piece of their own (Shop/CustomTile).

export const KIND_EVENT = "noaheye:shop-kind";

const ORDERS = [
  { id: "ours", name: "Featured" },
  { id: "low", name: "Price, low to high" },
  { id: "high", name: "Price, high to low" },
];

export default function ShopBrowser({ items, categories }) {
  const [kind, setKind] = useState(null);
  const [order, setOrder] = useState("ours");
  const [moved, setMoved] = useState(false);

  const chips = categories.map((c) => ({ ...c, count: items.filter((i) => i.category === c.id).length })).filter((c) => c.count);
  const filters = chips.length > 1;
  const kept = kind ? items.filter((i) => i.category === kind) : items;
  const price = (i) => fromPrice(i) ?? Infinity;
  const shown = order === "ours" ? kept : [...kept].sort((a, b) => (order === "low" ? price(a) - price(b) : price(b) - price(a)));

  // a shared address: ?kind=… once the page is here; and a room picked above
  useEffect(() => {
    const ok = (id) => categories.some((c) => c.id === id && items.some((i) => i.category === id));
    const asked = new URLSearchParams(window.location.search).get("kind");
    if (asked && ok(asked)) setKind(asked);
    const onKind = (e) => {
      setMoved(true);
      setKind(ok(e.detail) ? e.detail : null);
    };
    window.addEventListener(KIND_EVENT, onKind);
    return () => window.removeEventListener(KIND_EVENT, onKind);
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
      <div className="flex flex-col gap-4 border-b border-line pb-5 700:flex-row 700:items-center 700:justify-between 700:pb-6">
        {filters ? (
          <div className="no-scrollbar -ml-1 -mr-7 flex items-center gap-2 overflow-x-auto py-1 pl-1 pr-7 550:-mr-8 550:pr-8 700:-mx-1 700:flex-wrap 700:px-1" role="group" aria-label="Show pieces">
            <Chip active={!kind} onClick={() => pick(null)} count={items.length}>
              All
            </Chip>
            {chips.map((c) => (
              <Chip key={c.id} active={kind === c.id} onClick={() => pick(kind === c.id ? null : c.id)} count={c.count}>
                {c.name}
              </Chip>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="flex items-center justify-between gap-4 700:justify-end">
          <p className="pointer-events-none font-display text-[13px] font-medium tabular-nums text-muted" aria-hidden="true">
            {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          </p>
          <label className="flex items-center gap-2.5">
            <span className="pointer-events-none font-display text-[13px] font-semibold text-ink">Sort</span>
            <select
              value={order}
              onChange={(e) => {
                setMoved(true);
                setOrder(e.target.value);
              }}
              className="select-arrow h-10 rounded-full border border-line bg-white pl-4 pr-10 font-display text-[13px] font-semibold text-ink outline-none transition-colors hover:border-bark/50 focus-visible:border-bark focus-visible:ring-2 focus-visible:ring-oak/40"
            >
              {ORDERS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <p className="sr-only" role="status">
        {moved ? status : ""}
      </p>
      <div key={`${kind ?? "all"}-${order}`} className="mt-7 700:mt-9">
        <ShopCards items={shown} play={moved} kinds={kind ? null : categories} banner={<CustomTile />} />
      </div>
    </div>
  );
}
