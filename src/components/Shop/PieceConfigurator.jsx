"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HiMinus, HiOutlinePhone, HiPlus } from "react-icons/hi2";
import OrderDialog from "@/components/Shop/OrderDialog";
import { DoorIcon, SWATCH } from "@/components/Shop/shopBits";
import RoomModel from "@/components/Start/RoomModel";
import { PIECE_VIEW, pieceScene } from "@/components/Start/model/pieces";
import PieceDrawing from "@/components/Shop/PieceDrawing";
import Eyebrow from "@/components/UI/Eyebrow";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { phoneDisplay, phoneHref } from "@/data/business";
import { SHOP_FINISHES, SHOP_STYLES, sizeOf } from "@/data/shop";
import { QTY_MAX, dollars, priceOf } from "@/lib/shop/fields";

// A piece's page opens on it (12-22): the piece in 3D on the questions'
// warm sand, turning a little on its own (a sideways drag turns it), and
// beside it what can be picked: its size, the finish, the doors, how many.
// Each pick changes the piece as it's made (a bigger size grows, a finish
// sweeps across it, doors come off and go on) and the price follows. Then
// "Order this …" (Shop/OrderDialog). What's picked stays in the address
// (?size=22&finish=walnut&style=slab&qty=2), so a link opens it the same.
// From 1080px the piece holds its place at the left as the page scrolls past
// the choices; under it the title, the piece, then the choices.

const SAND = "bg-[#eadcc6] bg-[radial-gradient(85%_75%_at_50%_42%,#f3eadc_0%,#eadcc6_50%,#dfcbad_100%)]";

export default function PieceConfigurator({ piece, shop, poster }) {
  const [pick, setPick] = useState({ size: piece.start, finish: piece.look.finish, style: piece.look.style, qty: 1 });
  const [ordering, setOrdering] = useState(false);
  // picked by them (not what the page opened on): the price ticks, the address follows
  const [changed, setChanged] = useState(false);

  // what the address says, once on arriving
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = {};
    const w = Number(q.get("size"));
    if (sizeOf(piece, w)) next.size = w;
    if (SHOP_FINISHES.some((f) => f.slug === q.get("finish"))) next.finish = q.get("finish");
    if (SHOP_STYLES.some((s) => s.slug === q.get("style"))) next.style = q.get("style");
    const n = Number(q.get("qty"));
    if (Number.isInteger(n) && n >= 1 && n <= QTY_MAX) next.qty = n;
    if (Object.keys(next).length) setPick((p) => ({ ...p, ...next }));
  }, [piece]);

  const choose = (key, value) => {
    setChanged(true);
    setPick((p) => ({ ...p, [key]: value }));
  };
  // and back into it as they pick
  useEffect(() => {
    if (!changed) return;
    const q = new URLSearchParams({ size: pick.size, finish: pick.finish, style: pick.style });
    if (pick.qty > 1) q.set("qty", pick.qty);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${q}`);
  }, [pick, changed]);

  const size = sizeOf(piece, pick.size) ?? piece.sizes[0];
  const each = priceOf(shop, piece.slug, size.w, pick.finish, pick.style);
  const total = each == null ? null : each * pick.qty;
  const scene = useMemo(() => pieceScene({ model: piece.model, size, finish: pick.finish, style: pick.style }), [piece.model, size, pick.finish, pick.style]);
  const sceneKey = `${size.w}|${pick.finish}|${pick.style}`;
  const finish = SHOP_FINISHES.find((f) => f.slug === pick.finish);
  const style = SHOP_STYLES.find((s) => s.slug === pick.style);

  return (
    <>
    <section className={`${EDGE} bg-paper pb-16 pt-[96px] 700:pb-20 700:pt-[116px] 1080:pb-24 1080:pt-[124px]`} aria-labelledby="page-title">
      <div
        className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-y-6 [grid-template-areas:'title'_'model'_'panel'] 700:gap-y-8 1080:grid-cols-[minmax(0,1fr)_clamp(360px,31vw,460px)] 1080:grid-rows-[auto_1fr] 1080:gap-x-12 1080:gap-y-0 1080:[grid-template-areas:'model_title'_'model_panel'] 1440:gap-x-20`}
      >
        {/* the crumbs, its name, its line */}
        <div className="min-w-0 [grid-area:title]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-muted">
              <li className="flex items-center gap-2.5">
                <Link href="/shop" className="rounded-sm outline-none transition-colors hover:text-bark focus-visible:ring-2 focus-visible:ring-oak/60">
                  Shop
                </Link>
              </li>
              <li className="flex items-center gap-2.5">
                <span aria-hidden="true" className="pointer-events-none h-[6px] w-[6px] rotate-45 bg-oak" />
                <span aria-current="page" className="pointer-events-none text-oak-deep">
                  {piece.name}
                </span>
              </li>
            </ol>
          </nav>
          <h1 id="page-title" className="pointer-events-none mt-3 text-balance font-title text-[40px] font-[450] leading-[1.05] tracking-[-0.015em] text-ink 700:mt-4 700:text-[52px] 1440:text-[60px]">
            {piece.name}
          </h1>
          <p className="pointer-events-none mt-3 max-w-[30em] text-pretty text-[16.5px] leading-[1.55] text-muted 700:text-[17.5px]">{piece.line}</p>
        </div>

        {/* the piece, held in place beside the choices from 1080px */}
        <div className="min-w-0 [grid-area:model] 1080:sticky 1080:top-[96px] 1080:self-start">
          <div className={`relative h-[clamp(300px,82vw,520px)] overflow-hidden rounded-[22px] 700:h-[clamp(420px,62vw,600px)] 1080:h-[clamp(460px,calc(100svh-150px),820px)] 1080:rounded-[26px] ${SAND}`}>
            <RoomModel
              scene={scene}
              sceneKey={sceneKey}
              view={PIECE_VIEW}
              uid={`piece-${piece.slug}`}
              fallback={poster ? <Image src={poster} alt="" fill sizes="(min-width: 1080px) 60vw, 100vw" className="pointer-events-none object-contain" /> : null}
              className="absolute inset-0 h-full w-full"
            />
            {/* its size, as the drawing gives it */}
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/85 px-3.5 py-1.5 font-display text-[12.5px] font-semibold tabular-nums text-ink shadow-[0_6px_18px_-10px_rgb(42_33_27/0.5)] backdrop-blur-sm 700:bottom-5 700:left-5 700:text-[13.5px]">
              {size.w} W × {size.d} D × {size.h} H in
            </p>
          </div>
        </div>

        {/* the price, the choices, the order */}
        <div className="min-w-0 [grid-area:panel] 1080:pt-7">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-5">
            <div className="pointer-events-none min-w-0">
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak-deep">{pick.qty > 1 ? `${pick.qty} ${piece.plural.toLowerCase()}` : "Price"}</p>
              <p aria-live="polite" className="mt-1.5 font-display text-[38px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink 700:text-[44px]">
                <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
                  {total == null ? "Call us" : dollars(total)}
                </span>
              </p>
            </div>
            <p className="pointer-events-none pb-1 text-right text-[13.5px] leading-snug text-muted">
              {pick.qty > 1 && each != null ? (
                <>
                  {dollars(each)} each
                  <br />
                </>
              ) : null}
              Delivery included
            </p>
          </div>

          <Row label="Size" note={`${size.w} W × ${size.d} D × ${size.h} H in`}>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${piece.sizes.length}, minmax(0, 1fr))` }}>
              {piece.sizes.map((s) => {
                const on = s.w === size.w;
                return (
                  <button
                    key={s.w}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose("size", s.w)}
                    className={`flex h-12 min-w-0 flex-col items-center justify-center rounded-[12px] border font-display text-[15px] font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                      on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/50"
                    }`}
                  >
                    {s.w} in
                  </button>
                );
              })}
            </div>
          </Row>

          <Row label="Finish" note={finish?.title}>
            <div className="grid grid-cols-4 gap-1.5">
              {SHOP_FINISHES.map((f) => {
                const on = f.slug === pick.finish;
                return (
                  <button
                    key={f.slug}
                    type="button"
                    aria-pressed={on}
                    aria-label={f.title}
                    onClick={() => choose("finish", f.slug)}
                    className="group flex min-w-0 flex-col items-center gap-2 rounded-[12px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-10 w-10 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)] ring-2 ring-offset-2 ring-offset-paper transition-shadow duration-200 ${
                        on ? "ring-bark" : "ring-transparent group-hover:ring-bark/25"
                      }`}
                      style={{ background: SWATCH[f.slug] }}
                    />
                    <span aria-hidden="true" className={`max-w-full text-center font-display text-[11.5px] font-semibold leading-tight transition-colors max-400:hidden ${on ? "text-ink" : "text-muted group-hover:text-ink"}`}>
                      {f.title}
                    </span>
                  </button>
                );
              })}
            </div>
            {finish?.note && <p className="pointer-events-none mt-2.5 text-[13.5px] leading-snug text-muted">{finish.note}</p>}
          </Row>

          <Row label="Doors" note={style?.title}>
            <div className="grid grid-cols-3 gap-1 rounded-[14px] border border-line bg-stone p-1">
              {SHOP_STYLES.map((s) => {
                const on = s.slug === pick.style;
                return (
                  <button
                    key={s.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose("style", s.slug)}
                    className={`flex h-[58px] min-w-0 flex-col items-center justify-center gap-1 rounded-[10px] px-1.5 font-display text-[12.5px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak 550:h-11 550:flex-row 550:gap-2 550:text-[13px] ${
                      on ? "bg-white text-ink shadow-[0_2px_8px_-4px_rgb(42_33_27/0.35)]" : "text-muted hover:text-ink"
                    }`}
                  >
                    <DoorIcon style={s.slug} className="h-[18px] w-[18px] shrink-0" />
                    <span className="max-w-full truncate">{s.short}</span>
                  </button>
                );
              })}
            </div>
          </Row>

          <Row label="How many">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-line bg-white p-1">
                <button
                  type="button"
                  aria-label="One fewer"
                  disabled={pick.qty <= 1}
                  onClick={() => choose("qty", Math.max(1, pick.qty - 1))}
                  className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
                >
                  <HiMinus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span aria-live="polite" className="pointer-events-none w-9 text-center font-display text-[16px] font-semibold tabular-nums">
                  {pick.qty}
                </span>
                <button
                  type="button"
                  aria-label="One more"
                  disabled={pick.qty >= QTY_MAX}
                  onClick={() => choose("qty", Math.min(QTY_MAX, pick.qty + 1))}
                  className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
                >
                  <HiPlus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {piece.slug === "nightstand" && pick.qty === 1 && (
                <button
                  type="button"
                  onClick={() => choose("qty", 2)}
                  className="rounded-sm font-display text-[13px] font-semibold text-oak-deep underline decoration-oak/60 decoration-2 underline-offset-4 transition-colors hover:text-bark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                >
                  Make it a pair
                </button>
              )}
            </div>
          </Row>

          <div className="mt-6 700:mt-7">
            <PillButton look="bark" shine center className="w-full" onClick={() => setOrdering(true)} aria-haspopup="dialog" disabled={total == null}>
              Order {pick.qty > 1 ? `${pick.qty} ${piece.plural.toLowerCase()}` : `this ${piece.noun}`}
            </PillButton>
            <p className="pointer-events-none mt-4 text-pretty text-[14.5px] leading-relaxed text-muted">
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
            {piece.shown && <p className="pointer-events-none mt-3 text-[13px] leading-snug text-muted/80">{piece.shown}</p>}
          </div>
        </div>
      </div>

    </section>

    {/* what it is, and the piece drawn at the size picked */}
    <section className={`${EDGE} bg-stone ${SECTION}`} aria-labelledby="about-title">
      <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-12 1080:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] 1080:items-center 1080:gap-20 1440:gap-28`}>
        <figure className="min-w-0 1080:order-1">
          <div className="rounded-[22px] border border-line bg-white px-4 py-7 550:px-8 550:py-10 1080:px-10 1440:px-14 1440:py-12">
            <PieceDrawing piece={piece} size={size} style={pick.style} />
          </div>
          <figcaption className="pointer-events-none mt-3 text-[14px] text-muted">
            Drawn at the size picked, {size.w} W × {size.d} D × {size.h} H in, with {style?.title.toLowerCase()} {pick.style === "gola" ? "fronts" : "doors"}.
          </figcaption>
        </figure>
        <div className="min-w-0">
          <Eyebrow>Made in our shop</Eyebrow>
          <h2 id="about-title" className={`pointer-events-none mt-4 text-ink ${TITLE}`}>
            What goes into it
          </h2>
          <p className="pointer-events-none mt-5 max-w-[34em] text-pretty text-[17px] leading-[1.65] text-ink/80 700:text-[18px]">{piece.about}</p>
          <ul className="pointer-events-none mt-7 divide-y divide-line border-y border-line">
            {piece.details.map((d) => (
              <li key={d} className="flex items-start gap-3 py-3.5 text-[16px] leading-snug text-ink">
                <span aria-hidden="true" className="mt-[7px] h-[7px] w-[7px] shrink-0 rotate-45 bg-oak" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

      <OrderDialog
        open={ordering}
        onClose={() => setOrdering(false)}
        piece={piece}
        pick={{ ...pick, size: size.w }}
        size={size}
        finish={finish?.title}
        style={style?.title}
        each={each}
        total={total}
      />
    </>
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
