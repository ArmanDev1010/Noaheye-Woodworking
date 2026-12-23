"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { HiCheck, HiMinus, HiOutlinePhone, HiPlus } from "react-icons/hi2";
import { PiLinkSimpleBold, PiPhoneCallLight, PiRulerLight, PiTruckLight } from "react-icons/pi";
import ItemGallery from "@/components/Shop/ItemGallery";
import PieceDrawing from "@/components/Shop/PieceDrawing";
import SaveHeart from "@/components/Shop/SaveHeart";
import { DOOR_STYLES, DoorIcon, Swatch } from "@/components/Shop/shopBits";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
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
// The price and "Add to bag" are always in view (the user's review of
// 12-22, point 7): on a phone and a tablet a white capsule at the window's
// foot from the first moment (BuyBar: fixed, not sticky, which shook on
// the user's phone); from 1080px the button row rides at the foot of the
// window while the choices pass, then rests under them.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function PieceConfigurator({ item, kind = null }) {
  const { openBag, openStart } = useStartDialog();
  const [pick, setPick] = useState(() => pickOf(item));
  const [qty, setQty] = useState(1);
  // picked by them (not what the page opened on): the price ticks, the address follows
  const [changed, setChanged] = useState(false);
  // what the last pick did, for a moment: { text: "Walnut", d: 340, k }
  const [flash, setFlash] = useState(null);
  const flashes = useRef(0);
  const [note, setNote] = useState(null); // the bag full, a link copied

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
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: `${item.name} | Noaheye`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied, with what you've picked.");
    } catch {
      // closed, or no clipboard: nothing to say
    }
  };

  const bar = { item, total, each, qty, flash, changed, query, onAdd: add };
  const what = qty > 1 ? `${qty} ${pluralOf(item).toLowerCase()}` : `the ${noun}`;

  return (
    <>
      <section className={`${EDGE} bg-paper pb-14 pt-[84px] 700:pb-16 700:pt-[100px] 1080:pb-20 1080:pt-[108px]`} aria-labelledby="page-title">
        <div className={WRAP}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-[12px] font-medium text-muted 700:text-[12.5px]">
              <Crumb href="/">Home</Crumb>
              <Crumb href={SHOP_PATH}>Shop</Crumb>
              {kind && <Crumb href={`${SHOP_PATH}?kind=${kind.id}`}>{kind.name}</Crumb>}
              <li aria-current="page" className="pointer-events-none truncate font-semibold text-ink">
                {item.name}
              </li>
            </ol>
          </nav>

          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-y-7 700:mt-5 1080:grid-cols-[minmax(0,1fr)_clamp(360px,32vw,460px)] 1080:gap-x-12 1280:gap-x-16 1440:gap-x-24">
            {/* its photos, held in place from 1080 while the choices pass */}
            <div className="min-w-0 1080:sticky 1080:top-[92px] 1080:self-start">
              <ItemGallery item={item} photos={photos} size={size} name={item.name} finishOf={finishOf} />
            </div>

            <div className="min-w-0">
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
                      <div className="grid grid-cols-4 gap-2 550:grid-cols-5 1080:grid-cols-4 1440:grid-cols-5">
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
                              className="group min-w-0 rounded-[4px] text-left outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2"
                            >
                              <span className={`relative block aspect-square overflow-hidden rounded-[4px] bg-studio transition-shadow duration-200 ${on ? "ring-1 ring-ink" : "group-hover:ring-1 group-hover:ring-ink/30"}`}>
                                <Image src={ph.src} alt="" fill sizes="96px" className="pointer-events-none object-cover" />
                              </span>
                              {d ? <span className="pointer-events-none mt-1 block truncate text-center font-display text-[11px] font-medium tabular-nums text-muted">{signed(d)}</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-x-2 gap-y-2.5">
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
                              <span className={`rounded-full p-[3px] ring-1 transition-shadow duration-200 ${on ? "ring-ink" : "ring-transparent group-hover:ring-ink/30"}`}>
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
                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(4, item.sizes.length)}, minmax(0, 1fr))` }}>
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

              {/* from 1080: Add to bag, riding at the window's foot while the choices pass */}
              <div className="sticky bottom-0 z-10 -mx-3 hidden bg-paper px-3 pb-4 pt-5 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-paper before:to-transparent 1080:block">
                <div className="flex items-center gap-2.5">
                  <PillButton look="bark" shine onClick={add} disabled={total == null} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`} className="flex-1 justify-center">
                    Add to bag
                  </PillButton>
                  <SaveHeart item={item} query={query} look="page" />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 1080:mt-1">
                <button
                  type="button"
                  onClick={share}
                  className="inline-flex items-center gap-2 rounded-sm font-display text-[13px] font-semibold text-ink underline decoration-line decoration-2 underline-offset-[5px] transition-colors hover:decoration-oak focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                >
                  <PiLinkSimpleBold className="h-4 w-4" aria-hidden="true" />
                  Share it as picked
                </button>
                <p role="status" className="pointer-events-none min-h-[18px] text-[13px] font-medium text-oak-deep">
                  {note && (
                    <span className="buy-flash inline-flex items-center gap-1.5">
                      <HiCheck className="h-4 w-4" aria-hidden="true" />
                      {note}
                    </span>
                  )}
                </p>
              </div>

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
                    onClick={() => openStart({ room: "other", path: "questions" })}
                    aria-haspopup="dialog"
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
          <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-12 1080:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 1080:gap-16 1440:gap-24`}>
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
        </section>
      )}

      {/* on a phone and a tablet, the price and the bag at the window's foot from the first moment */}
      <div className="foot-bar pointer-events-none fixed inset-x-0 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 px-2.5 550:bottom-[calc(14px+env(safe-area-inset-bottom))] 550:px-4 1080:hidden">
        <div className="pointer-events-auto mx-auto max-w-[560px]">
          <BuyBar {...bar} />
        </div>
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

// The price and the bag, in a white capsule (the navbar's shape): what it
// comes to (ticking when it changes), over it "Delivery included" or
// "2 × $2,400", and for a moment after a pick what that pick did; the
// heart; Add to bag.
function BuyBar({ item, total, each, qty, flash, changed, query, onAdd }) {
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
    <div className="flex items-center gap-2 rounded-full border border-line bg-white/95 py-1.5 pl-5 pr-1.5 shadow-[0_18px_44px_-18px_rgb(42_33_27/0.45)] backdrop-blur-md max-400:gap-1.5 max-400:pl-4">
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
      <SaveHeart item={item} query={query} look="bar" className="max-400:h-11 max-400:w-11" />
      <PillButton look="bark" size="sm" shine onClick={onAdd} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`} disabled={total == null}>
        Add to bag
      </PillButton>
    </div>
  );
}

// one choice: its name, and what's picked beside it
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
