"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { HiMinus, HiOutlinePhone, HiPlus } from "react-icons/hi2";
import ItemGallery from "@/components/Shop/ItemGallery";
import OrderDialog from "@/components/Shop/OrderDialog";
import PieceDrawing from "@/components/Shop/PieceDrawing";
import SaveHeart from "@/components/Shop/SaveHeart";
import { DOOR_STYLES, DoorIcon, Swatch } from "@/components/Shop/shopBits";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { phoneDisplay, phoneHref } from "@/data/business";
import { follow } from "@/lib/saved";
import { QTY_MAX, SHOP_PATH, colorOf, deltaOf, dims, doorStyleOf, dollars, photosFor, pickOf, pluralOf, priceOf, queryOf, signed, sizeLabel, sizeOf } from "@/lib/shop/fields";

// A piece's page (12-22; photos since the user's review: "instead of the 3d
// models I would much rather have images, so… Tiko… can add things himself"):
// its photos, those showing what's picked first, and beside them what can
// be picked: its size, its color and its other choices (all his, at
// /admin/shop), how many. The price follows every pick. Then "Order this …"
// (Shop/OrderDialog), and under it, in the same column (the user's review,
// point 2: not "a separate section… like how it's done in the other
// sites"), what it is: its words, what goes into it, and its drawing at the
// size picked. What's picked stays in the address (?size=22&color=walnut&
// doors=shaker&qty=2), so a link opens it the same. From 1080px the photos
// hold their place at the left as the page scrolls past all of it; under
// it the title, the photos, then the rest.
//
// The price and the order are always in view (the user's review, point 7:
// "make sure the but button is always visible… when we pick like the color
// or the size the prices changes and we dont really see it change"): a white
// capsule at the window's foot (BuyBar), the navbar's own shape, with the
// price, the heart and Order. On a phone and a tablet it's fixed there from
// the first moment; from 1080px it rides at the foot of the choices' column
// and rests at its end. A pick ticks the price and says for a moment what it
// did ("Walnut +$340"); each option says beforehand what it would add or
// take off, from what's picked now. No price on the button itself: nothing
// is charged online, and a button reading "$2,400" looks like it would.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function PieceConfigurator({ item }) {
  const [pick, setPick] = useState(() => pickOf(item));
  const [qty, setQty] = useState(1);
  const [ordering, setOrdering] = useState(false);
  // picked by them (not what the page opened on): the price ticks, the address follows
  const [changed, setChanged] = useState(false);
  // what the last pick did, for a moment: { text: "Walnut", d: 340, k }
  const [flash, setFlash] = useState(null);
  const flashes = useRef(0);

  // what the address says, once on arriving
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (![...q.keys()].length) return;
    setPick(pickOf(item, q));
    const n = Number(q.get("qty"));
    if (Number.isInteger(n) && n >= 1 && n <= QTY_MAX) setQty(n);
  }, [item]);

  const tell = (text, d) => {
    flashes.current += 1;
    setFlash({ text, d, k: flashes.current });
  };
  // `what`: its name, for the moment the price says what it did
  const choose = (change, what) => {
    const next = { ...pick, ...change, choices: { ...pick.choices, ...(change.choices ?? {}) } };
    if (JSON.stringify(next) === JSON.stringify(pick)) return;
    const d = deltaOf(item, pick, change);
    setChanged(true);
    setPick(next);
    if (d != null) tell(what, d * qty);
  };
  const count = (n) => {
    const to = clamp(n, 1, QTY_MAX);
    if (to === qty) return;
    setChanged(true);
    setQty(to);
    if (each != null) tell(`${to} ${to === 1 ? noun : pluralOf(item).toLowerCase()}`, each * (to - qty));
  };
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 2400);
    return () => clearTimeout(t);
  }, [flash]);
  // and back into it as they pick; saved for later, it keeps what they pick
  useEffect(() => {
    if (!changed) return;
    const query = queryOf(item, pick, qty);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${query}`);
    follow(item.id, query);
  }, [item, pick, qty, changed]);

  const size = sizeOf(item, pick);
  const color = colorOf(item, pick);
  const each = priceOf(item, pick);
  const total = each == null ? null : each * qty;
  const photos = useMemo(() => photosFor(item, pick), [item, pick]);
  const first = item.photos[0];
  const aspect = first ? clamp(first.w / first.h, 0.8, 1.5) : 4 / 3;
  const noun = item.name.toLowerCase();
  const style = doorStyleOf(item, pick);
  const bar = { item, total, each, qty, flash, changed, query: queryOf(item, pick, qty), onOrder: () => setOrdering(true) };

  return (
    <>
      <section className={`${EDGE} bg-paper pb-16 pt-[96px] 700:pb-20 700:pt-[116px] 1080:pb-24 1080:pt-[124px]`} aria-labelledby="page-title">
        <div
          className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-y-6 [grid-template-areas:'title'_'photos'_'panel'] 700:gap-y-8 1080:grid-cols-[minmax(0,1fr)_clamp(360px,31vw,460px)] 1080:grid-rows-[auto_1fr] 1080:gap-x-12 1080:gap-y-0 1080:[grid-template-areas:'photos_title'_'photos_panel'] 1440:gap-x-20`}
        >
          {/* the crumbs, its name, its line */}
          <div className="min-w-0 [grid-area:title]">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-muted">
                <li className="flex items-center gap-2.5">
                  <Link href={SHOP_PATH} className="rounded-sm outline-none transition-colors hover:text-bark focus-visible:ring-2 focus-visible:ring-oak/60">
                    Shop
                  </Link>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="pointer-events-none h-[6px] w-[6px] rotate-45 bg-oak" />
                  <span aria-current="page" className="pointer-events-none text-oak-deep">
                    {item.name}
                  </span>
                </li>
              </ol>
            </nav>
            <h1 id="page-title" className="pointer-events-none mt-3 text-balance font-title text-[40px] font-[450] leading-[1.05] tracking-[-0.015em] text-ink 700:mt-4 700:text-[52px] 1440:text-[60px]">
              {item.name}
            </h1>
            {item.line && <p className="pointer-events-none mt-3 max-w-[30em] text-pretty text-[16.5px] leading-[1.55] text-muted 700:text-[17.5px]">{item.line}</p>}
          </div>

          {/* its photos, held in place beside the choices from 1080px */}
          <div className="min-w-0 [grid-area:photos] 1080:sticky 1080:top-[96px] 1080:self-start">
            <ItemGallery photos={photos} name={item.name} aspect={aspect} />
          </div>

          {/* the price, the choices, the order */}
          <div className="min-w-0 [grid-area:panel] 1080:pt-7">
            {item.sizes.length > 0 && (
              <Row label="Size" note={size ? dims(size) : null}>
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(4, item.sizes.length)}, minmax(0, 1fr))` }}>
                  {item.sizes.map((s) => {
                    const on = s.id === pick.size;
                    const d = on ? null : deltaOf(item, pick, { size: s.id });
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => choose({ size: s.id }, sizeLabel(s))}
                        className={`flex min-h-[54px] min-w-0 flex-col items-center justify-center rounded-[12px] border px-1.5 py-1.5 font-display text-[15px] font-semibold tabular-nums leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                          on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/50"
                        }`}
                      >
                        <span className="max-w-full truncate">{sizeLabel(s)}</span>
                        {d ? <span className="mt-0.5 max-w-full truncate text-[11.5px] font-medium text-muted">{signed(d)}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </Row>
            )}

            {item.colors.length > 0 && (
              <Row label="Color" note={color?.name}>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-x-1.5 gap-y-3">
                  {item.colors.map((c) => {
                    const on = c.id === pick.color;
                    const d = on ? null : deltaOf(item, pick, { color: c.id });
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        aria-label={d ? `${c.name}, ${signed(d)}` : c.name}
                        onClick={() => choose({ color: c.id }, c.name)}
                        className="group flex min-w-0 flex-col items-center gap-2 rounded-[12px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                      >
                        <span className={`rounded-full ring-2 ring-offset-2 ring-offset-paper transition-shadow duration-200 ${on ? "ring-bark" : "ring-transparent group-hover:ring-bark/25"}`}>
                          <Swatch color={c} className="h-10 w-10" />
                        </span>
                        <span aria-hidden="true" className={`line-clamp-2 max-w-full text-center font-display text-[11.5px] font-semibold leading-tight transition-colors ${on ? "text-ink" : "text-muted group-hover:text-ink"}`}>
                          {c.name}
                        </span>
                        {d ? (
                          <span aria-hidden="true" className="-mt-1.5 font-display text-[11px] font-medium tabular-nums text-muted">
                            {signed(d)}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {color?.note && <p className="pointer-events-none mt-2.5 text-[13.5px] leading-snug text-muted">{color.note}</p>}
              </Row>
            )}

            {item.options.map((g) => {
              const picked = g.choices.find((c) => c.id === pick.choices[g.id]);
              return (
                <Row key={g.id} label={g.name} note={picked?.name}>
                  <div className="grid gap-1 rounded-[14px] border border-line bg-stone p-1" style={{ gridTemplateColumns: `repeat(${Math.min(3, g.choices.length)}, minmax(0, 1fr))` }}>
                    {g.choices.map((c) => {
                      const on = c.id === pick.choices[g.id];
                      const door = DOOR_STYLES.includes(c.id);
                      const d = on ? null : deltaOf(item, pick, { choices: { [g.id]: c.id } });
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => choose({ choices: { [g.id]: c.id } }, c.name)}
                          className={`flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-[10px] px-1.5 py-1.5 font-display text-[13px] font-semibold leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                            door ? "min-h-[62px] flex-col gap-1 550:min-h-12 550:flex-row 550:gap-2" : ""
                          } ${on ? "bg-white text-ink shadow-[0_2px_8px_-4px_rgb(42_33_27/0.35)]" : "text-muted hover:text-ink"}`}
                        >
                          {door && <DoorIcon style={c.id} className="h-[18px] w-[18px] shrink-0" />}
                          <span className={`flex min-w-0 max-w-full flex-col items-center ${door ? "550:items-start" : ""}`}>
                            <span className={`max-w-full text-center ${door ? "truncate 550:text-left" : "line-clamp-2"}`}>{c.name}</span>
                            {d ? <span className="mt-0.5 max-w-full truncate text-[11px] font-medium tabular-nums text-muted">{signed(d)}</span> : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Row>
              );
            })}

            <Row label="How many">
              <div className="inline-flex items-center rounded-full border border-line bg-white p-1">
                <button
                  type="button"
                  aria-label="One fewer"
                  disabled={qty <= 1}
                  onClick={() => count(qty - 1)}
                  className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
                >
                  <HiMinus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span aria-live="polite" className="pointer-events-none w-9 text-center font-display text-[16px] font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="One more"
                  disabled={qty >= QTY_MAX}
                  onClick={() => count(qty + 1)}
                  className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
                >
                  <HiPlus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </Row>

            <div className="mt-5 700:mt-6">
              <p className="pointer-events-none text-pretty text-[14.5px] leading-relaxed text-muted">
                Nothing is charged online. We call you to go over it, then build it in our shop and bring it to you.
                {phoneHref() && (
                  <>
                    {" "}
                    <a
                      href={phoneHref()}
                      className="pointer-events-auto inline-flex items-center gap-1 whitespace-nowrap rounded-sm font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 transition-colors hover:text-bark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                    >
                      <HiOutlinePhone className="h-3.5 w-3.5" aria-hidden="true" />
                      {phoneDisplay()}
                    </a>
                  </>
                )}
              </p>
              {item.note && <p className="pointer-events-none mt-3 text-[13px] leading-snug text-muted/80">{item.note}</p>}
            </div>

            {/* what it is, and the piece drawn at the size picked */}
            {(item.about || item.details.length > 0 || (item.drawing !== "none" && size)) && (
              <div className="mt-10 border-t border-line pt-8 700:mt-12 700:pt-10">
                <h2 className="pointer-events-none font-title text-[27px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[30px]">Made in our shop</h2>
                {item.about && (
                  <div className="pointer-events-none mt-4 space-y-3.5 text-pretty text-[16px] leading-[1.65] text-ink/80 700:text-[16.5px]">
                    {item.about.split(/\n\s*\n/).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                )}
                {item.details.length > 0 && (
                  <>
                    <h3 className="pointer-events-none mt-8 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">What goes into it</h3>
                    <ul className="pointer-events-none mt-2 divide-y divide-line border-b border-line">
                      {item.details.map((d) => (
                        <li key={d} className="flex items-start gap-3 py-3 text-[15.5px] leading-snug text-ink">
                          <span aria-hidden="true" className="mt-[7px] h-[6px] w-[6px] shrink-0 rotate-45 bg-oak" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {item.drawing !== "none" && size && (
                  <figure className="mt-8">
                    <figcaption className="pointer-events-none flex items-baseline justify-between gap-3">
                      <span className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Its size</span>
                      <span className="min-w-0 truncate font-display text-[13px] font-semibold tabular-nums text-ink">{dims(size)}</span>
                    </figcaption>
                    <div className="mt-3 rounded-[18px] border border-line bg-white px-4 py-6 550:px-7 550:py-8">
                      <PieceDrawing model={item.drawing} sizes={item.sizes} size={size} style={style} />
                    </div>
                  </figure>
                )}
              </div>
            )}

            {/* from 1080px the price and Order ride at the window's foot while the choices pass, then rest here */}
            <div className="sticky bottom-6 z-10 mt-10 hidden 1080:block">
              <BuyBar {...bar} big />
            </div>
          </div>
        </div>
      </section>

      {/* on a phone and a tablet, at the window's foot from the first moment */}
      <div className="foot-bar pointer-events-none fixed inset-x-0 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 px-2.5 550:bottom-[calc(14px+env(safe-area-inset-bottom))] 550:px-4 1080:hidden">
        <div className="pointer-events-auto mx-auto max-w-[560px]">
          <BuyBar {...bar} />
        </div>
      </div>

      <OrderDialog open={ordering} onClose={() => setOrdering(false)} item={item} pick={pick} qty={qty} each={each} total={total} />
    </>
  );
}

// The price and the order, in a white capsule (the navbar's shape): what
// it comes to (ticking when it changes), over it "Delivery included" or
// "2 × $2,400", and for a moment after a pick what that pick did; the heart;
// Order. `big`: the desktop one, a little roomier.
function BuyBar({ item, total, each, qty, flash, changed, query, onOrder, big = false }) {
  const what = qty > 1 ? `${qty} ${pluralOf(item).toLowerCase()}` : `this ${item.name.toLowerCase()}`;
  const label = qty > 1 && each != null ? `${qty} × ${dollars(each)}` : "Delivery included";
  return (
    <div
      className={`flex items-center rounded-full border border-line bg-white/95 shadow-[0_18px_44px_-18px_rgb(42_33_27/0.45)] backdrop-blur-md ${
        big ? "gap-2.5 py-2 pl-6 pr-2" : "gap-2 py-1.5 pl-5 pr-1.5 max-400:gap-1.5 max-400:pl-4"
      }`}
    >
      <div className="pointer-events-none min-w-0 flex-1">
        <p className="h-[16px] overflow-hidden font-display text-[12.5px] leading-[16px] max-400:text-[12px]">
          {flash ? (
            <span key={flash.k} className="buy-flash block truncate">
              <span className="font-semibold text-ink">{flash.text}</span> <span className="font-bold tabular-nums text-oak-deep">{flash.d === 0 ? "same price" : signed(flash.d)}</span>
            </span>
          ) : (
            <span key="label" className={`block truncate font-medium text-muted ${changed ? "buy-flash" : ""}`}>
              {label}
            </span>
          )}
        </p>
        <p aria-live="polite" className={`mt-1 font-display font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink ${big ? "text-[28px]" : "text-[24px]"}`}>
          <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
            {total == null ? "Call us" : dollars(total)}
          </span>
        </p>
      </div>
      <SaveHeart item={item} query={query} look="bar" className="max-400:h-11 max-400:w-11" />
      <PillButton look="bark" size="sm" shine onClick={onOrder} aria-haspopup="dialog" aria-label={`Order ${what}`} disabled={total == null}>
        Order
      </PillButton>
    </div>
  );
}

// one choice: its name over it (and what's picked, beside the name)
function Row({ label, note, children }) {
  return (
    <div role="group" aria-label={label} className="border-b border-line py-4 700:py-5">
      <div className="pointer-events-none mb-3 flex items-baseline justify-between gap-3">
        <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
        {note && <p className="min-w-0 truncate font-display text-[13px] font-semibold tabular-nums text-ink">{note}</p>}
      </div>
      {children}
    </div>
  );
}
