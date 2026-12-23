"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { HiCheck, HiMinus, HiOutlinePhone, HiPlus } from "react-icons/hi2";
import { PiPhoneCallLight, PiRulerLight, PiTruckLight } from "react-icons/pi";
import ItemGallery from "@/components/Shop/ItemGallery";
import PieceDrawing from "@/components/Shop/PieceDrawing";
import { WishButton } from "@/components/Shop/SaveHeart";
import ShopButton from "@/components/Shop/ShopButton";
import { DOOR_STYLES, DoorIcon, Swatch } from "@/components/Shop/shopBits";
import { EDGE, FRAME, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { addToBag, lineKey, picksQuery } from "@/lib/bag";
import { follow } from "@/lib/saved";
import { QTY_MAX, SHOP_PATH, colorOf, deltaOf, dims, doorStyleOf, dollars, fitsPick, photosFor, pickOf, pluralOf, priceOf, queryOf, signed, sizeLabel, sizeOf } from "@/lib/shop/fields";

// A piece's page as a store has it (12-23, the shop as a store; after
// Size?'s product page, the user: "I especilly like the item pages"): its
// photos at the left (Shop/ItemGallery: a rail of thumbnails and the large
// one), and beside them its name, its price and what can be picked: the
// finish (as photos of it in each, where he has them, else the wood
// itself), the size, his other choices, how many; then "Add to bag" (the
// bag: lib/bag, Shop/BagDialog, sent as one order; nothing is charged
// online). Each choice says what it would add or take off from what's
// picked now, and a pick ticks the price and says for a moment what it did
// ("Walnut +$170"). Under it all, what the piece is: its words, what goes
// into it and its drawing at the size picked. What's picked stays in the
// address (?size=22&color=walnut&qty=2), so a link opens it the same.
//
// Since 12-23 (the user's review of the shop as a store, point 8, after
// Bucherer's and Mr Porter's): under the choices "Add to bag", a black
// square button the column's width, and under it "Add to wish list", the
// same outlined (the heart beside the button is gone, and so is "Share it
// as picked"). From 1080px the photos take the page out to the navbar's
// edges beside the choices, the large one as tall as the window with the
// navbar gone up (.pdp, globals.css; the navbar goes up as they scroll
// down here), the crumbs over the choices; the buttons stay where they are ("please dont make the "Add to bag" btn
// follow the screen or float on desktop"). On a phone and a tablet the
// price and "Add to bag" are at the window's foot in a white bar (BuyBar:
// fixed, not sticky, which shook on the user's phone) once the page's own
// buttons have gone by: not before them, not while they're in view (12-24,
// the user: "I dont want the fixed part to be visible If I am above those
// buttons, below most definetly").
//
// The sizes end with "Custom" (dashed: not a size, a way to one of their
// own), and "Tell us what you need" in the box under the buttons goes to
// the same place: StartContext's openCustom, as the shop's "Design your
// custom piece" (12-23).

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function PieceConfigurator({ item, kind = null }) {
  const { openBag, openCustom } = useStartDialog();
  const [pick, setPick] = useState(() => pickOf(item));
  const [qty, setQty] = useState(1);
  // picked by them (not what the page opened on): the price ticks, the address follows
  const [changed, setChanged] = useState(false);
  // what the last pick did, for a moment: { text: "Walnut", d: 340, k }
  const [flash, setFlash] = useState(null);
  const flashes = useRef(0);
  const [note, setNote] = useState(null); // the bag full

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
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3200);
    return () => clearTimeout(t);
  }, [note]);
  // and back into it as they pick; saved for later, it keeps what they pick
  useEffect(() => {
    if (!changed) return;
    const query = queryOf(item, pick, qty);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${query}`);
    follow(item.id, query);
  }, [item, pick, qty, changed]);

  const size = sizeOf(item, pick);
  // their own size of this piece starts from what they picked here: the
  // piece, its finish and this size, for them to change
  const askCustom = () => openCustom({ piece: item.slug, name: item.name, wood: pick.color, size });
  const color = colorOf(item, pick);
  const each = priceOf(item, pick);
  const total = each == null ? null : each * qty;
  const photos = useMemo(() => photosFor(item, pick), [item, pick]);
  const noun = item.name.toLowerCase();
  const style = doorStyleOf(item, pick);
  const query = queryOf(item, pick, qty);
  // a photo in another finish than the one picked says so
  const finishOf = (ph) => (ph.color && ph.color !== pick.color ? (item.colors.find((c) => c.id === ph.color)?.name ?? null) : null);
  // each finish shown by a photo of the piece in it, where every finish has one
  const finishPhoto = (c) => photosFor(item, { ...pick, color: c.id }).find((ph) => ph.color === c.id && fitsPick(ph, { ...pick, color: c.id }));
  const byPhoto = item.colors.length > 1 && item.colors.every((c) => finishPhoto(c));

  const add = () => {
    if (total == null) return;
    const r = addToBag(item.id, query, qty);
    if (r.full) {
      setNote("Your bag holds twelve pieces at most. Send it, then start another.");
      return;
    }
    openBag(lineKey(item.id, picksQuery(query)));
  };
  // the bar at the foot only once the page's own buttons have gone by, up
  // past the window's top (or where the navbar sits when it's down): over
  // them, and while they're in view, there's none
  const buy = useRef(null);
  const [buyPast, setBuyPast] = useState(false);
  useEffect(() => {
    const el = buy.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setBuyPast(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)), { rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const bar = { item, total, each, qty, flash, changed, onAdd: add };
  const what = qty > 1 ? `${qty} ${pluralOf(item).toLowerCase()}` : `the ${noun}`;

  return (
    <>
      <section className={`${EDGE} bg-paper pb-14 pt-[104px] 700:pb-16 700:pt-[124px] 1080:pb-20 1080:pt-[128px]`} aria-labelledby="page-title">
        <div className={`${FRAME} px-4 700:px-6 1080:px-0`}>
          <div className="pdp grid grid-cols-[minmax(0,1fr)] gap-y-7 [grid-template-areas:'crumbs'_'gallery'_'details'] 1080:grid-cols-[minmax(0,1fr)_var(--det)] 1080:grid-rows-[auto_1fr] 1080:gap-x-[var(--gap)] 1080:gap-y-0 1080:[grid-template-areas:'gallery_crumbs'_'gallery_details']">
          <nav aria-label="Breadcrumb" className="-mb-3 [grid-area:crumbs] 700:-mb-2 1080:mb-0">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-[12px] font-medium text-muted 700:text-[12.5px]">
              <Crumb href="/">Home</Crumb>
              <Crumb href={SHOP_PATH}>Shop</Crumb>
              {kind && <Crumb href={`${SHOP_PATH}?kind=${kind.id}`}>{kind.name}</Crumb>}
              <li aria-current="page" className="pointer-events-none truncate font-semibold text-ink">
                {item.name}
              </li>
            </ol>
          </nav>

            {/* its photos, held in place from 1080 while the choices pass */}
            <div className="pdp-stick min-w-0 [grid-area:gallery] 1080:self-start">
              <ItemGallery item={item} photos={photos} size={size} name={item.name} finish={color?.name ?? null} finishOf={finishOf} />
            </div>

            <div className="min-w-0 [grid-area:details] 1080:mt-8">
              {kind && <p className="pointer-events-none font-display text-[11.5px] font-semibold uppercase tracking-[0.16em] text-muted">{kind.name}</p>}
              <h1 id="page-title" className="pointer-events-none mt-1.5 text-balance font-title text-[34px] font-[450] leading-[1.08] tracking-[-0.015em] text-ink 700:text-[40px] 1440:text-[46px]">
                {item.name}
              </h1>
              {item.line && <p className="pointer-events-none mt-2 max-w-[30em] text-pretty text-[15.5px] leading-[1.55] text-muted 700:text-[16px]">{item.line}</p>}

              {/* the price, ticking; under it what the last pick did */}
              <div className="mt-4 flex items-end justify-between gap-4 700:mt-5">
                <div className="min-w-0">
                  <p aria-live="polite" className="pointer-events-none font-display text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink 700:text-[28px]">
                    <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
                      {total == null ? "Call us for its price" : dollars(total)}
                    </span>
                  </p>
                  <p className="pointer-events-none mt-2 h-[18px] overflow-hidden font-display text-[13px] leading-[18px]">
                    {flash ? (
                      <span key={flash.k} className="buy-flash block truncate">
                        <span className="font-semibold text-ink">{flash.text}</span> <span className="font-bold tabular-nums text-oak-deep">{flash.d === 0 ? "same price" : signed(flash.d)}</span>
                      </span>
                    ) : (
                      <span key="label" className={`block truncate font-medium text-muted ${changed ? "buy-flash" : ""}`}>
                        {qty > 1 && each != null ? `${qty} × ${dollars(each)}, delivery included` : "Delivered and set in place, included"}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-line">
                {item.colors.length > 0 && (
                  <Row label="Finish" value={color?.name}>
                    {byPhoto ? (
                      // the one picked stands taller: lifted, a shadow under it (the
                      // user: "make it so the selected is standing taller"); the
                      // others keep to the top, their price change under them
                      <div className="grid grid-cols-4 items-start gap-2 pt-1.5 550:grid-cols-5 1080:grid-cols-4 1440:grid-cols-5">
                        {item.colors.map((c) => {
                          const on = c.id === pick.color;
                          const d = on ? null : deltaOf(item, pick, { color: c.id });
                          const ph = finishPhoto(c);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={on}
                              aria-label={d ? `${c.name}, ${signed(d)}` : c.name}
                              title={c.name}
                              onClick={() => choose({ color: c.id }, c.name)}
                              className="group flex min-w-0 flex-col rounded-[4px] text-left outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2"
                            >
                              <span
                                className={`relative block aspect-square overflow-hidden rounded-[4px] bg-studio transition-[translate,box-shadow] duration-300 ease-[var(--ease-out-soft)] ${on ? "-translate-y-1.5 shadow-[0_10px_18px_-10px_rgb(42_33_27/0.45)] ring-1 ring-ink" : "group-hover:ring-1 group-hover:ring-ink/30"}`}
                              >
                                <Image src={ph.src} alt="" fill sizes="96px" className="pointer-events-none object-cover" />
                              </span>
                              {d ? <span className="pointer-events-none mt-1 block truncate text-center font-display text-[11px] font-medium tabular-nums text-muted">{signed(d)}</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-start gap-x-2 gap-y-2.5 pt-1">
                        {item.colors.map((c) => {
                          const on = c.id === pick.color;
                          const d = on ? null : deltaOf(item, pick, { color: c.id });
                          return (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={on}
                              aria-label={d ? `${c.name}, ${signed(d)}` : c.name}
                              title={c.name}
                              onClick={() => choose({ color: c.id }, c.name)}
                              className="group flex w-[58px] flex-col items-center rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-oak"
                            >
                              <span className={`rounded-full p-[3px] ring-1 transition-[translate,box-shadow] duration-300 ease-[var(--ease-out-soft)] ${on ? "-translate-y-1 ring-ink" : "ring-transparent group-hover:ring-ink/30"}`}>
                                <Swatch color={c} className="h-11 w-11" />
                              </span>
                              {d ? <span className="pointer-events-none mt-1 font-display text-[11px] font-medium tabular-nums text-muted">{signed(d)}</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {color?.note && <p className="pointer-events-none mt-3 text-[13.5px] leading-snug text-muted">{color.note}</p>}
                  </Row>
                )}

                {item.sizes.length > 0 && (
                  <Row label="Size" value={size ? dims(size) : null}>
                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${sizeCols(item.sizes.length + 1)}, minmax(0, 1fr))` }}>
                      {item.sizes.map((s) => {
                        const on = s.id === pick.size;
                        const d = on ? null : deltaOf(item, pick, { size: s.id });
                        return (
                          <button
                            key={s.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => choose({ size: s.id }, sizeLabel(s))}
                            className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center rounded-[4px] border px-1.5 py-1.5 font-display text-[14.5px] font-semibold tabular-nums leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                              on ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink hover:border-ink/50"
                            }`}
                          >
                            <span className="max-w-full truncate">{sizeLabel(s)}</span>
                            {d ? <span className={`mt-0.5 max-w-full truncate text-[11px] font-medium ${on ? "text-cream/70" : "text-muted"}`}>{signed(d)}</span> : null}
                          </button>
                        );
                      })}
                      {/* a size of their own: the way to a piece of their own
                          (the user: "another options where it will say like
                          custom… as if you would click on the design your
                          custom piece") */}
                      <button
                        type="button"
                        onClick={askCustom}
                        className="flex min-h-[56px] min-w-0 flex-col items-center justify-center rounded-[4px] border border-dashed border-ink/35 bg-white px-1.5 py-1.5 font-display text-[14.5px] font-semibold max-400:px-1 max-400:text-[13px] leading-tight text-ink transition-colors duration-200 hover:border-ink/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                      >
                        <span className="max-w-full truncate">Custom</span>
                        <span className="mt-0.5 max-w-full truncate text-[11px] font-medium text-muted">Any size</span>
                      </button>
                    </div>
                  </Row>
                )}

                {item.options.map((g) => {
                  const picked = g.choices.find((c) => c.id === pick.choices[g.id]);
                  return (
                    <Row key={g.id} label={g.name} value={picked?.name}>
                      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(3, g.choices.length)}, minmax(0, 1fr))` }}>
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
                              className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 rounded-[4px] border px-1.5 py-1.5 font-display text-[13px] font-semibold leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                                on ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink hover:border-ink/50"
                              }`}
                            >
                              {door && <DoorIcon style={c.id} className="h-[18px] w-[18px]" />}
                              <span className="line-clamp-2 max-w-full text-center">{c.name}</span>
                              {d ? <span className={`max-w-full truncate text-[11px] font-medium tabular-nums ${on ? "text-cream/70" : "text-muted"}`}>{signed(d)}</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    </Row>
                  );
                })}

                <Row label="Quantity">
                  <Stepper qty={qty} onChange={count} noun={noun} />
                </Row>
              </div>

              {/* Add to bag, and under it the wish list (Bucherer's and Mr Porter's) */}
              <div ref={buy} className="mt-6 grid gap-2.5">
                <ShopButton full onClick={add} disabled={total == null} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`}>
                  Add to bag
                </ShopButton>
                <WishButton item={item} query={query} />
              </div>
              <p role="status" className="pointer-events-none text-[13px] font-medium text-oak-deep">
                {note && (
                  <span className="buy-flash mt-3 inline-flex items-center gap-1.5">
                    <HiCheck className="h-4 w-4" aria-hidden="true" />
                    {note}
                  </span>
                )}
              </p>

              {/* how an order goes, in a box, as stores have their delivery */}
              <ul className="mt-6 divide-y divide-line rounded-[4px] border border-line">
                <Info icon={PiTruckLight} title="Delivered and set in place, included">
                  Anywhere in Los Angeles, Ventura and Orange counties.{item.drawing === "vanity" ? " A floating vanity we hang on the wall and level." : ""}
                </Info>
                <Info icon={PiPhoneCallLight} title="Nothing charged online">
                  We call you to go over your order and set the day we bring it. You pay once we&apos;ve talked.
                  {phoneHref() && (
                    <>
                      {" "}
                      <a href={phoneHref()} className="pointer-events-auto inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark">
                        <HiOutlinePhone className="h-3.5 w-3.5" aria-hidden="true" />
                        {phoneDisplay()}
                      </a>
                    </>
                  )}
                </Info>
                <Info icon={PiRulerLight} title="Need another size?">
                  Every piece is built to order.{" "}
                  <button
                    type="button"
                    onClick={askCustom}
                    className="pointer-events-auto font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark"
                  >
                    Tell us what you need
                  </button>{" "}
                  and we&apos;ll price it.
                </Info>
              </ul>
              {item.note && <p className="pointer-events-none mt-4 text-[13px] leading-snug text-muted">{item.note}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* what it is: its words, what goes into it, its drawing at the size picked */}
      {(item.about || item.details.length > 0 || (item.drawing !== "none" && size)) && (
        <section className={`${EDGE} border-t border-line bg-paper py-14 700:py-16 1080:py-20`} aria-labelledby="about-title">
          <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 1080:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 1080:gap-16 1440:gap-24">
            <div className="min-w-0">
              <h2 id="about-title" className="pointer-events-none font-title text-[28px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[34px]">
                Made in our shop
              </h2>
              {item.about && (
                <div className="pointer-events-none mt-4 max-w-[36em] space-y-3.5 text-pretty text-[16px] leading-[1.7] text-ink/80 700:text-[17px]">
                  {item.about.split(/\n\s*\n/).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              {item.details.length > 0 && (
                <>
                  <h3 className="pointer-events-none mt-9 font-display text-[11.5px] font-semibold uppercase tracking-[0.16em] text-muted">What goes into it</h3>
                  <ul className="pointer-events-none mt-2 max-w-[36em] divide-y divide-line border-y border-line">
                    {item.details.map((d) => (
                      <li key={d} className="flex items-start gap-3 py-3 text-[15.5px] leading-snug text-ink">
                        <span aria-hidden="true" className="mt-[7px] h-[6px] w-[6px] shrink-0 rotate-45 bg-oak" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {item.drawing !== "none" && size && (
              <figure className="min-w-0">
                <figcaption className="pointer-events-none flex items-baseline justify-between gap-3">
                  <span className="font-title text-[28px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[34px]">Its size</span>
                  <span className="min-w-0 truncate font-display text-[13px] font-semibold tabular-nums text-muted">{dims(size)}</span>
                </figcaption>
                <div className="mt-5 rounded-[4px] border border-line bg-white px-4 py-6 550:px-8 550:py-9">
                  <PieceDrawing model={item.drawing} sizes={item.sizes} size={size} style={style} />
                </div>
                <p className="pointer-events-none mt-3 text-[13.5px] leading-snug text-muted">Front and side, in inches, at the size picked.</p>
              </figure>
            )}
          </div>
          </div>
        </section>
      )}

      {/* on a phone and a tablet, the price and the bag at the window's foot, once the page's own buttons have gone by */}
      <div
        inert={!buyPast}
        className={`foot-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-[opacity,translate] duration-300 ease-out 1080:hidden ${buyPast ? "" : "pointer-events-none translate-y-3 opacity-0"}`}
      >
        <BuyBar {...bar} />
      </div>
    </>
  );
}

function Crumb({ href, children }) {
  return (
    <li className="flex items-center gap-2">
      <Link href={href} className="rounded-sm outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-oak/60">
        {children}
      </Link>
      <span aria-hidden="true" className="pointer-events-none text-ink/25">
        /
      </span>
    </li>
  );
}

// how many, with a step either way
function Stepper({ qty, onChange, noun }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white p-1">
      <button
        type="button"
        aria-label="One fewer"
        disabled={qty <= 1}
        onClick={() => onChange(qty - 1)}
        className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
      >
        <HiMinus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span aria-live="polite" aria-label={`${qty} ${noun}${qty > 1 ? "s" : ""}`} className="pointer-events-none w-9 text-center font-display text-[16px] font-semibold tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        aria-label="One more"
        disabled={qty >= QTY_MAX}
        onClick={() => onChange(qty + 1)}
        className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
      >
        <HiPlus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

// The price and the bag, in a white bar across the window's foot: what it
// comes to (ticking when it changes), over it "Delivery included" or
// "2 × $2,400", and for a moment after a pick what that pick did; Add to
// bag, square as the page's.
function BuyBar({ item, total, each, qty, flash, changed, onAdd }) {
  const what = qty > 1 ? `${qty} ${pluralOf(item).toLowerCase()}` : `the ${item.name.toLowerCase()}`;
  // "Delivery included" in fewer words where the bar is narrow (it was cut
  // off at 360)
  const label =
    qty > 1 && each != null ? (
      `${qty} × ${dollars(each)}`
    ) : (
      <>
        <span className="max-400:hidden">Delivery included</span>
        <span className="hidden max-400:inline max-360:hidden">Free delivery</span>
        <span className="hidden max-360:inline">Delivered</span>
      </>
    );
  return (
    <div className="mx-auto flex max-w-[640px] items-center gap-3 px-4 py-2.5 550:px-6">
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
        <p className="mt-1 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
          <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
            {total == null ? "Call us" : dollars(total)}
          </span>
        </p>
      </div>
      <ShopButton size="sm" onClick={onAdd} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`} disabled={total == null} className="min-w-[148px] max-360:min-w-0 max-360:px-5">
        Add to bag
      </ShopButton>
    </div>
  );
}

// one choice: its name, and what's picked beside it
// the size buttons' columns, the "Custom" one counted: one row up to four,
// then rows as full as they can be (5 and 6 in threes, 7 and 8 in fours)
function sizeCols(n) {
  if (n <= 4) return n;
  return n % 4 === 0 || n === 7 ? 4 : 3;
}

function Row({ label, value, children }) {
  return (
    <div role="group" aria-label={label} className="border-b border-line py-4 700:py-5">
      <p className="pointer-events-none mb-3 flex min-w-0 items-baseline gap-2 font-display text-[13px]">
        <span className="shrink-0 font-semibold text-ink">{label}</span>
        {value && <span className="min-w-0 truncate font-medium tabular-nums text-muted">{value}</span>}
      </p>
      {children}
    </div>
  );
}

// a line of the box under the button
function Info({ icon: Icon, title, children }) {
  return (
    <li className="flex items-start gap-3.5 px-4 py-3.5 550:px-5">
      <Icon className="pointer-events-none mt-0.5 h-6 w-6 shrink-0 text-oak-deep" aria-hidden="true" />
      <div className="min-w-0">
        <p className="pointer-events-none font-display text-[13.5px] font-semibold text-ink">{title}</p>
        <p className="pointer-events-none mt-0.5 text-pretty text-[13.5px] leading-snug text-muted">{children}</p>
      </div>
    </li>
  );
}
