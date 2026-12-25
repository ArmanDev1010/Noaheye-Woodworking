"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { HiCheck, HiMinus, HiOutlinePhone, HiOutlineShoppingBag, HiPlus } from "react-icons/hi2";
import { PiCubeFocusLight, PiPhoneCallLight, PiRulerLight } from "react-icons/pi";
import CabinetDrawing from "@/components/Cabinets/CabinetDrawing";
import CabinetViewer from "@/components/Cabinets/CabinetViewer";
import PanelPicker from "@/components/Cabinets/PanelPicker";
import { WishButton } from "@/components/Shop/SaveHeart";
import ShopButton from "@/components/Shop/ShopButton";
import { EDGE, FRAME, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { addToBag, lineKey, picksQuery } from "@/lib/bag";
import { HARDWARE } from "@/lib/cabinets/catalog";
import { COLLECTIONS, INTERIORS, grainWords, interiorById, panelById } from "@/lib/cabinets/panels";
import { QTY_MAX, bandOf, clamp, configFrom, defaultConfig, dollars, inch, inches, priceOf, queryOf, signed } from "@/lib/cabinets/pricing";
import { follow } from "@/lib/saved";
import { SHOP_PATH } from "@/lib/shop/path";

// A cabinet's page (12-25; Tigran: "everything in Cabinets > Custom Cabinets
// of [his supplier] can be made… we want all of those in our shop", the user:
// "make it look real"). The page is the shop's product page (the same grid
// and sticky photo as a piece's, .pdp in globals.css) with the photo being the
// cabinet itself in 3D: his panel on its fronts, the doors that open, turned
// with a finger or the mouse. Beside it, in the order a person decides: which
// panel, which way its grain runs, the inside color, the hardware, the size
// to the eighth of an inch, how many; the price ticks as they pick and says
// for a moment what the last pick did. "Add to bag" is the shop's bag
// (lib/bag, nothing charged online).
//
// The price comes from a table the server made (lib/cabinets/price-table:
// final prices only); the very same functions price an order again on the
// server. What's picked stays in the address.

// how far above the window's foot the page's own buttons have to be before the
// order bar steps aside (the bar is about this tall)
const BAR_ROOM = 96;

// the 3D view left behind, as a window: the same canvas at its full size,
// scaled down and set so the cabinet's middle is in the window's middle (a
// window of MINI px). The 3D view keeps the cabinet in the middle of its frame
// (cabinetScene's centring), shut or open, and the open cabinet is about 77%
// of its width, so the window shows 90% of the picture's width around the
// middle (CX, CY): all of the cabinet, with a little room
const MINI = 108;
const MINI_WIDE = 132;
const CX = 0.5;
const CY = 0.5;
function miniOf(box, wide) {
  const m = wide ? MINI_WIDE : MINI;
  const k = m / (0.9 * box.w);
  return { m, out: !!box.out, frame: { width: box.w, height: box.h, left: m / 2 - CX * box.w * k, top: m / 2 - CY * box.h * k, transform: `scale(${k})`, transformOrigin: "0 0" } };
}

const FRONT_VIEWS = [
  ["three", "3D"],
  ["front", "Front"],
  ["left", "Side"],
  ["top", "Top"],
];

// what the scene is given: the panel itself, which way its grain runs on the
// cabinet (a panel whose picture has its grain across turns the other way
// round), and the inside
function sceneOf(cab, cfg) {
  const panel = panelById(cfg.panel);
  const across = (cfg.grain === "horizontal") !== (panel?.grain === "horizontal");
  return { layout: cab.layout, w: cfg.w, h: cfg.h, d: cfg.d, panel, grain: across ? "horizontal" : "vertical", matched: cfg.matched && panel?.grain !== "none", interior: interiorById(cfg.inside) };
}

// "30 1/2", "30.5", "30½", "30-1/2" → 30.5; null where it isn't a number
const UNI = { "⅛": " 1/8", "¼": " 1/4", "⅜": " 3/8", "½": " 1/2", "⅝": " 5/8", "¾": " 3/4", "⅞": " 7/8" };
function parseInches(text) {
  const t = String(text)
    .replace(/[⅛¼⅜½⅝¾⅞]/g, (c) => UNI[c])
    .replace(/[″"”]|in(ches)?\b/gi, "")
    .replace(/-(?=\d+\/)/, " ")
    .trim();
  let m = t.match(/^(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?$/);
  if (m) return Number(m[1]) + (m[2] ? Number(m[2]) / Number(m[3]) : 0);
  m = t.match(/^(\d+)\/(\d+)$/);
  return m ? Number(m[1]) / Number(m[2]) : null;
}

export default function CabinetConfigurator({ cabinet, table, kind = null }) {
  const { openBag } = useStartDialog();
  const [cfg, setCfg] = useState(() => defaultConfig(cabinet));
  const [qty, setQty] = useState(1);
  const [changed, setChanged] = useState(false);
  const [flash, setFlash] = useState(null);
  const flashes = useRef(0);
  const [note, setNote] = useState(null);

  // the doors, and the view, as shown in 3D
  const viewer = useRef(null);
  const [doors, setDoors] = useState("shut");
  const [view, setView] = useState("three");
  const [ready, setReady] = useState(false);

  // what the address says, once on arriving
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (![...q.keys()].length) return;
    setCfg(configFrom(cabinet, q));
    const n = Number(q.get("qty"));
    if (Number.isInteger(n) && n >= 1 && n <= QTY_MAX) setQty(n);
  }, [cabinet]);

  const price = (c) => priceOf(table, c)?.price ?? null;
  const each = price(cfg);
  const total = each == null ? null : each * qty;
  const band = bandOf(table, cfg);
  const panel = panelById(cfg.panel);
  const grained = panel?.grain !== "none";
  const noun = cabinet.plural.replace(/s$/, "");
  const collection = COLLECTIONS.find((c) => c.id === panel?.collection)?.name ?? "";

  const tell = (text, d) => {
    flashes.current += 1;
    setFlash({ text, d, k: flashes.current });
  };
  const deltaOf = (change) => {
    const a = each;
    const b = price({ ...cfg, ...change });
    return a == null || b == null ? null : b - a;
  };
  // `what`: its name, for the moment the price says what it did
  const choose = (change, what) => {
    const next = { ...cfg, ...change };
    if (JSON.stringify(next) === JSON.stringify(cfg)) return;
    const d = deltaOf(change);
    setChanged(true);
    setCfg(next);
    if (d != null && what) tell(what, d * qty);
  };
  const count = (n) => {
    const to = Math.min(QTY_MAX, Math.max(1, n));
    if (to === qty) return;
    setChanged(true);
    setQty(to);
    if (each != null) tell(`${to} ${to === 1 ? noun : cabinet.plural}`, each * (to - qty));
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

  const query = queryOf(cfg, qty);
  useEffect(() => {
    if (!changed) return;
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${query}`);
    follow(cabinet.id, query);
  }, [cabinet, query, changed]);

  const scene = useMemo(() => sceneOf(cabinet, cfg), [cabinet, cfg]);

  const add = () => {
    if (total == null) return;
    const r = addToBag(cabinet.id, query, qty);
    if (r.full) {
      setNote("Your bag holds twelve pieces at most. Send it, then start another.");
      return;
    }
    openBag(lineKey(cabinet.id, picksQuery(query)));
  };

  // The order bar (12-25, the user: "I dont like when the price changes… I
  // dont see it", "fixed when we pass the price part", and on a desktop "when
  // we scroll past the main section and we reach 'What you get' and 'Its
  // size'… the price and add to bag fixed"). The price and "Add to bag" are
  // always in sight: the price at the top, then, once it has scrolled away,
  // the bar (a card under the choices from 1080, a strip across the foot
  // under it), which steps aside while the page's own total and buttons are in
  // view, comes back below them and ends where the section "What you get"
  // does, so it is never over the footer.
  const priceEl = useRef(null);
  const buy = useRef(null);
  const about = useRef(null);
  const slot = useRef(null);
  const details = useRef(null);
  const docked = useRef(false);
  const everDocked = useRef(false);
  const leaving = useRef(0);
  const [bar, setBar] = useState(false);
  // the 3D view left behind on a phone: null, or the size it had in its place
  const [mini, setMini] = useState(null);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const price = priceEl.current?.getBoundingClientRect();
      const buys = buy.current?.getBoundingClientRect();
      const end = about.current?.getBoundingClientRect();
      if (price && buys && end) setBar(price.bottom < 12 && !(buys.top < vh - BAR_ROOM && buys.bottom > 0) && end.bottom > vh - 24);
      const s = slot.current?.getBoundingClientRect();
      const d = details.current?.getBoundingClientRect();
      if (!s || !d) return;
      // on a phone and a tablet, from when the big view has gone up under the navbar until the choices end
      const want = window.innerWidth < 1080 && d.bottom > 280 && s.bottom < (docked.current ? 90 : 24);
      if (want !== docked.current) {
        docked.current = want;
        window.clearTimeout(leaving.current);
        if (want) {
          everDocked.current = true;
          setMini({ w: slot.current.offsetWidth, h: slot.current.offsetHeight });
        } else {
          // it goes out as it came in (.cab-mini[data-out], 220 ms), then the view is back in its place
          setMini((m) => (m ? { ...m, out: true } : m));
          leaving.current = window.setTimeout(() => setMini(null), 230);
        }
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.clearTimeout(leaving.current);
      cancelAnimationFrame(raf);
    };
  }, []);
  const backToView = () => slot.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const onState = (what) => {
    if (what === "ready") {
      setReady(true);
      window.setTimeout(() => setDoors(viewer.current?.openness() === "open" ? "open" : "shut"), 700);
    } else setDoors(viewer.current?.openness() ?? "shut");
  };
  const toggleDoors = () => {
    const open = doors === "open";
    viewer.current?.setOpen(open ? 0 : 1);
    setDoors(open ? "shut" : "open");
  };
  const look = (name) => {
    setView(name);
    viewer.current?.pose(name);
  };

  // the width the price holds for: "from 33″ up to 36″"
  const widthBand = band >= 0 ? table.bands[band].w : null;
  const widthWords = widthBand ? (band === 0 ? `${inches(widthBand[0])} to ${inches(widthBand[1])}` : `over ${inches(widthBand[0])} up to ${inches(widthBand[1])}`) : null;

  const setSize = (key, v, label) => {
    const to = clamp(Math.round(v * 8) / 8, cabinet.limits[key]);
    choose({ [key]: to }, `${label} ${inches(to)}`);
  };

  const barProps = { total, each, qty, flash, changed, onAdd: add, name: noun, plural: cabinet.plural };
  const what = qty > 1 ? `${qty} ${cabinet.plural}` : `the ${noun}`;
  const small = mini ? miniOf(mini, typeof window !== "undefined" && window.innerWidth >= 700) : null;

  return (
    <>
      <section className={`${EDGE} bg-paper pb-16 pt-[104px] 700:pb-20 700:pt-[124px] 1080:pb-24 1080:pt-[128px]`} aria-labelledby="page-title">
        <div className={`${FRAME} px-4 700:px-6 1080:px-0`}>
          <div className="pdp pdp-cab grid grid-cols-[minmax(0,1fr)] gap-y-9 [grid-template-areas:'crumbs'_'gallery'_'details'] 1080:grid-cols-[minmax(0,1fr)_var(--det)] 1080:grid-rows-[auto_1fr] 1080:gap-x-[var(--gap)] 1080:gap-y-0 1080:[grid-template-areas:'gallery_crumbs'_'gallery_details']">
            {/* one row, the name cut with … where it doesn't fit (the user, 12-25) */}
            <nav aria-label="Breadcrumb" className="-mb-4 min-w-0 [grid-area:crumbs] 700:-mb-3 1080:mb-0">
              <ol className="flex min-w-0 flex-nowrap items-center gap-x-2 overflow-hidden whitespace-nowrap font-display text-[12px] font-medium text-muted 700:text-[12.5px]">
                <Crumb href="/">Home</Crumb>
                <Crumb href={SHOP_PATH}>Shop</Crumb>
                {kind && <Crumb href={`${SHOP_PATH}#cabinets`}>{kind.name}</Crumb>}
                <li aria-current="page" className="pointer-events-none min-w-0 truncate font-semibold text-ink">
                  {cabinet.name}
                </li>
              </ol>
            </nav>

            {/* the cabinet in 3D, held in place from 1080 while the choices pass */}
            <div className="pdp-stick min-w-0 [grid-area:gallery] 1080:self-start">
              <div className="min-w-0 1080:@container">
                <div ref={slot} className="pdp-slot relative aspect-square scroll-mt-24 overflow-hidden rounded-[4px] bg-studio 1080:aspect-auto 1080:h-[min(100cqw,var(--fit))]">
                  {/* the view: in its place, or, once that has gone by on a phone, a small window at the top left (the same canvas) */}
                  <div className={small ? "cab-mini" : `absolute inset-0 ${everDocked.current ? "cab-return" : ""}`} data-out={small?.out ? "" : undefined} style={small ? { width: small.m, height: small.m } : undefined}>
                    <div className={small ? "pointer-events-none absolute" : "absolute inset-0"} style={small?.frame}>
                      <CabinetViewer config={scene} handle={viewer} onState={onState} className="absolute inset-0" />
                      {!ready && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-pulse bg-studio" />}
                    </div>
                    {small && !small.out && <button type="button" onClick={backToView} aria-label="Back to the 3D view" className="absolute inset-0 z-10 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oak" />}
                  </div>
                  <p className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 font-display text-[11.5px] font-semibold text-ink backdrop-blur-sm 700:bottom-4 700:left-4">
                    <PiCubeFocusLight className="h-4 w-4" aria-hidden="true" />
                    Drag to turn it
                  </p>
                  <div className="absolute left-3 top-3 700:left-4 700:top-4">
                    <div role="group" aria-label="View" className="inline-flex overflow-hidden rounded-full bg-white/90 p-0.5 shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] backdrop-blur-sm">
                      {FRONT_VIEWS.map(([id, name]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={view === id}
                          onClick={() => look(id)}
                          className={`rounded-full px-2.5 py-2 font-display text-[12px] font-semibold transition-colors 400:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${view === id ? "bg-ink text-white" : "text-ink hover:bg-ink/[0.07]"}`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleDoors}
                    aria-pressed={doors === "open"}
                    className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3.5 py-2.5 font-display text-[12px] font-semibold text-ink shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak 550:bottom-auto 550:top-3 700:right-4 700:top-4"
                  >
                    {doors === "open" ? "Close doors" : "Open doors"}
                  </button>
                </div>
              </div>
            </div>

            <div ref={details} className="min-w-0 [grid-area:details] 1080:mt-10">
              {kind && <p className="pointer-events-none font-display text-[11.5px] font-semibold uppercase tracking-[0.16em] text-muted">{kind.one}</p>}
              <h1 id="page-title" className="pointer-events-none mt-2.5 text-balance font-title text-[32px] font-[450] leading-[1.1] tracking-[-0.015em] text-ink 700:text-[38px] 1440:text-[42px]">
                {cabinet.name}
              </h1>
              <p className="pointer-events-none mt-4 max-w-[30em] text-pretty text-[15.5px] leading-[1.65] text-muted 700:mt-5 700:text-[16px]">{cabinet.line}</p>

              {/* the price, ticking; beside it what the last pick did, under it what it was */}
              <div ref={priceEl} className="mt-8 700:mt-9">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p aria-live="polite" className="pointer-events-none font-display text-[30px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink 700:text-[34px]">
                    <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
                      {total == null ? "Call us for its price" : dollars(total)}
                    </span>
                  </p>
                  <Delta flash={flash} />
                </div>
                <p className="pointer-events-none mt-3.5 h-[20px] overflow-hidden font-display text-[13.5px] leading-[20px]">
                  {flash ? (
                    <span key={flash.k} className="buy-flash block truncate font-semibold text-ink">
                      {flash.text}
                    </span>
                  ) : (
                    <span key="label" className={`block truncate font-medium text-muted ${changed ? "buy-flash" : ""}`}>
                      {qty > 1 && each != null ? `${qty} × ${dollars(each)}, built and assembled` : "Each, built and assembled, legs included"}
                    </span>
                  )}
                </p>
              </div>

              <div className="mt-8 border-t border-line">
                <Row label="Panel">
                  <PanelPicker value={cfg.panel} onPick={(id) => choose({ panel: id, matched: panelById(id)?.grain === "none" ? false : cfg.matched }, panelById(id)?.name)} />
                  <p className="pointer-events-none mt-4 text-[13.5px] leading-relaxed text-muted">
                    {panel && <span className="font-semibold text-ink">{panel.name}{panel.code ? `, ${panel.code}` : ""}. </span>}
                    {collection}. {panel?.facing === "SM" ? "Super matt, a little more than the textured panels." : "Textured, like the wood or stone it looks like."} {grainWords[panel?.grain ?? "none"]}.
                  </p>
                </Row>

                {grained ? (
                  <Row label="Grain">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        ["vertical", "Up and down", "doors in a kitchen, most often"],
                        ["horizontal", "Across", "runs along the cabinet"],
                      ].map(([id, name]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={cfg.grain === id}
                          onClick={() => choose({ grain: id }, `${name} grain`)}
                          className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 rounded-[4px] border px-2 py-2 font-display text-[13px] font-semibold leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                            cfg.grain === id ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink hover:border-ink/50"
                          }`}
                        >
                          <GrainIcon across={id === "horizontal"} />
                          {name}
                        </button>
                      ))}
                    </div>
                    <label className="mt-4 flex cursor-pointer items-start gap-3.5 rounded-[4px] border border-line bg-white p-4 transition-colors hover:border-ink/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-oak">
                      <input type="checkbox" checked={cfg.matched} onChange={(e) => choose({ matched: e.target.checked }, "Matched grain")} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#4b3c30]" />
                      <span className="min-w-0">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-display text-[13.5px] font-semibold text-ink">Match the grain across the fronts</span>
                          {!cfg.matched && deltaOf({ matched: true }) ? <span className="shrink-0 font-display text-[12px] font-medium tabular-nums text-muted">{signed(deltaOf({ matched: true }))}</span> : null}
                        </span>
                        <span className="pointer-events-none mt-1.5 block text-[13px] leading-relaxed text-muted">The doors and the drawer are cut one after another from the same sheet, so the grain carries on from one to the next.</span>
                      </span>
                    </label>
                  </Row>
                ) : (
                  <Row label="Grain">
                    <p className="pointer-events-none text-[13.5px] leading-relaxed text-muted">This panel has no grain, so there is nothing to match or turn.</p>
                  </Row>
                )}

                <Row label="Inside">
                  <div className="flex flex-wrap gap-x-4 gap-y-3 pt-1">
                    {INTERIORS.map((c) => {
                      const on = c.id === cfg.inside;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          aria-label={c.name}
                          title={c.name}
                          onClick={() => choose({ inside: c.id }, c.name)}
                          className="group flex w-[72px] flex-col items-center gap-1.5 rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-oak"
                        >
                          <span className={`rounded-full p-[3px] ring-1 transition-[translate,box-shadow] duration-300 ease-[var(--ease-out-soft)] ${on ? "-translate-y-1 ring-ink" : "ring-transparent group-hover:ring-ink/30"}`}>
                            <span className="block h-11 w-11 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.hex }} />
                          </span>
                          <span className="pointer-events-none font-display text-[11.5px] font-medium text-muted">{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </Row>

                <Row label="Hardware">
                  <div className="grid grid-cols-2 gap-3">
                    {HARDWARE.map((h) => {
                      const on = h.id === cfg.hardware;
                      const d = on ? null : deltaOf({ hardware: h.id });
                      return (
                        <button
                          key={h.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => choose({ hardware: h.id }, h.name)}
                          className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center rounded-[4px] border px-1.5 py-1.5 font-display text-[14px] font-semibold leading-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                            on ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink hover:border-ink/50"
                          }`}
                        >
                          {h.name}
                          {d ? <span className="mt-0.5 text-[11px] font-medium tabular-nums text-muted">{signed(d)}</span> : null}
                        </button>
                      );
                    })}
                  </div>
                  <p className="pointer-events-none mt-4 text-[13px] leading-relaxed text-muted">Soft-close hinges and drawer slides, by the maker you pick.</p>
                </Row>

                <Row label="Size">
                  <div className="grid grid-cols-3 gap-3">
                    <SizeField label="Width" cabinet={cabinet} field="w" value={cfg.w} onSet={(v) => setSize("w", v, "Width")} />
                    <SizeField label="Height" cabinet={cabinet} field="h" value={cfg.h} onSet={(v) => setSize("h", v, "Height")} />
                    <SizeField label="Depth" cabinet={cabinet} field="d" value={cfg.d} onSet={(v) => setSize("d", v, "Depth")} />
                  </div>
                  <p className="pointer-events-none mt-4 text-[13px] leading-relaxed text-muted">
                    Inches, to the eighth. The height is the box; the {cabinet.legs}″ legs bring it to {inches(cfg.h + cabinet.legs)}.
                    {widthWords ? ` The price holds for every width ${widthWords}.` : ""}
                  </p>
                </Row>

                <Row label="Quantity">
                  <Stepper qty={qty} onChange={count} noun={noun} />
                </Row>
              </div>

              {/* the total, again, right over the buttons: the price is the last thing you see before you add it */}
              <div ref={buy} className="pt-9">
                <div className="pointer-events-none flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <p className="font-display text-[18px] font-semibold text-ink 700:text-[17px]">{qty > 1 ? `Total for ${qty}` : "Total"}</p>
                  <div className="flex items-center gap-3">
                    <Delta flash={flash} />
                    <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
                      <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
                        {total == null ? "Call us" : dollars(total)}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3">
                  <ShopButton full onClick={add} disabled={total == null} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`}>
                    <AddLabel />
                  </ShopButton>
                  <WishButton item={{ id: cabinet.id, name: cabinet.name }} query={query} />
                </div>
              </div>
              <p role="status" className="pointer-events-none text-[13px] font-medium text-oak-deep">
                {note && (
                  <span className="buy-flash mt-4 inline-flex items-center gap-1.5">
                    <HiCheck className="h-4 w-4" aria-hidden="true" />
                    {note}
                  </span>
                )}
              </p>

              <ul className="mt-9 divide-y divide-line rounded-[4px] border border-line">
                <Info icon={PiRulerLight} title={`Ready in ${cabinet.ready}`}>
                  Built and assembled in our shop, to the size and panel you picked. We confirm both with you before we cut.
                </Info>
                <Info icon={PiPhoneCallLight} title="Nothing charged online">
                  We call you to go over your order, set the day and quote delivery and installation. You pay once we&apos;ve talked.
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
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* what you get, and its size */}
      <section ref={about} className={`${EDGE} border-t border-line bg-paper py-14 700:py-16 1080:py-20`} aria-labelledby="about-title">
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 1080:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] 1080:gap-16 1440:gap-24">
            <div className="min-w-0">
              <h2 id="about-title" className="pointer-events-none font-title text-[28px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[34px]">
                What you get
              </h2>
              <dl className="pointer-events-none mt-5 max-w-[36em] divide-y divide-line border-y border-line">
                {cabinet.specs.map(([name, text]) => (
                  <div key={name} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] gap-4 py-3 text-[15px] leading-snug">
                    <dt className="font-display text-[13px] font-semibold text-ink">{name}</dt>
                    <dd className="text-ink/80">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="min-w-0">
              <figcaption className="pointer-events-none flex items-baseline justify-between gap-3">
                <span className="font-title text-[28px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[34px]">Its size</span>
                <span className="min-w-0 truncate font-display text-[13px] font-semibold tabular-nums text-muted">
                  {inch(cfg.w)} × {inch(cfg.h)} × {inch(cfg.d)} in
                </span>
              </figcaption>
              <div className="mt-5 rounded-[4px] border border-line bg-white px-4 py-6 550:px-8 550:py-9">
                <CabinetDrawing cabinet={cabinet} cfg={cfg} tone={panel?.tone} />
              </div>
              <p className="pointer-events-none mt-3 text-[13.5px] leading-snug text-muted">Front and side, in inches, at the size picked. The dashed lines meet at each door&apos;s hinges.</p>
              <SizeTable table={table} cab={cabinet} cfg={cfg} band={band} />
            </figure>
          </div>
        </div>
      </section>

      {/* a phone's: a strip across the foot */}
      <div
        inert={!bar}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-[opacity,translate] duration-300 ease-out 1080:hidden ${bar ? "" : "pointer-events-none translate-y-3 opacity-0"}`}
      >
        <BuyBar {...barProps} />
      </div>
      {/* a desktop's: a card at the foot of the choices' column */}
      <DeskBar on={bar} {...barProps} panel={panel} size={`${inch(cfg.w)} × ${inch(cfg.h)} × ${inch(cfg.d)} in`} />
    </>
  );
}

// the price of each width, the one picked marked: what a customer would
// ask ("is a 33 inch cheaper than a 36?")
function SizeTable({ table, cab, cfg, band }) {
  const rows = table.bands.map((b, i) => ({ i, w: b.w, price: priceOf(table, { ...cfg, w: i === 0 ? b.w[0] : b.w[1] })?.price ?? null }));
  if (!rows.some((r) => r.price != null)) return null;
  return (
    <div className="mt-6">
      <h3 className="pointer-events-none font-display text-[11.5px] font-semibold uppercase tracking-[0.16em] text-muted">Price by width</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.i} className={`flex items-baseline justify-between gap-3 px-1 py-2.5 font-display text-[14px] tabular-nums ${r.i === band ? "bg-stone/70 font-semibold text-ink" : "text-muted"}`}>
            <span className="pointer-events-none">
              {r.i === 0 ? `${inches(r.w[0])} to ${inches(r.w[1])}` : `Over ${inches(r.w[0])} to ${inches(r.w[1])}`} wide{r.i === band ? " · yours" : ""}
            </span>
            <span className="pointer-events-none">{r.price == null ? "" : dollars(r.price)}</span>
          </li>
        ))}
      </ul>
      <p className="pointer-events-none mt-2 text-[12.5px] leading-snug text-muted">In the panel, grain and hardware picked. Heights from {inches(cab.limits.h[0])} to {inches(cab.limits.h[1])} and depths from {inches(cab.limits.d[0])} to {inches(cab.limits.d[1])} cost the same.</p>
    </div>
  );
}

function GrainIcon({ across }) {
  return (
    <svg viewBox="0 0 28 18" className="h-[18px] w-7 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      {(across ? [3, 7, 11, 15] : [4, 9, 14, 19, 24]).map((v) => (across ? <path key={v} d={`M2 ${v}c6-2 18 2 24 0`} /> : <path key={v} d={`M${v} 1c-2 5 2 11 0 16`} />))}
    </svg>
  );
}

// one measure: a number to type (30½ or 30.5) with a step either way, an inch at
// a time (the arrow keys move it an eighth)
function SizeField({ label, cabinet, field, value, onSet }) {
  const id = useId();
  const [draft, setDraft] = useState(null);
  const [lo, hi] = cabinet.limits[field];
  const commit = () => {
    if (draft == null) return;
    const v = parseInches(draft);
    setDraft(null);
    if (v != null) onSet(v);
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-display text-[11.5px] font-semibold text-muted">
        {label}
      </label>
      <div className="flex items-center rounded-[4px] border border-line bg-white focus-within:border-ink">
        <button
          type="button"
          aria-label={`${label} one inch less`}
          disabled={value <= lo}
          onClick={() => onSet(value - 1)}
          className="grid h-11 w-7 shrink-0 place-items-center text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent 400:w-9"
        >
          <HiMinus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <input
          id={id}
          inputMode="decimal"
          aria-label={`${label} in inches, from ${lo} to ${hi}`}
          value={draft ?? inch(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              setDraft(null);
              onSet(value + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 1 : 0.125));
            }
          }}
          className="h-11 w-full min-w-0 bg-transparent text-center font-display text-[14px] font-semibold tabular-nums text-ink outline-none 400:text-[15px]"
        />
        <button
          type="button"
          aria-label={`${label} one inch more`}
          disabled={value >= hi}
          onClick={() => onSet(value + 1)}
          className="grid h-11 w-7 shrink-0 place-items-center text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent 400:w-9"
        >
          <HiPlus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <p className="pointer-events-none mt-1 text-center font-display text-[11px] tabular-nums text-muted">
        {lo} to {hi}
      </p>
    </div>
  );
}

function Crumb({ href, children }) {
  return (
    <li className="flex shrink-0 items-center gap-2">
      <Link href={href} className="rounded-sm outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-oak/60">
        {children}
      </Link>
      <span aria-hidden="true" className="pointer-events-none text-ink/25">
        /
      </span>
    </li>
  );
}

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

// "Add to bag" with the bag beside it (the user, 12-25), the same icon as the navbar's
function AddLabel() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <HiOutlineShoppingBag className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      Add to bag
    </span>
  );
}

// what the last pick did to the price, as a chip beside it: it comes up in oak
// for a moment (the user, 12-25: "I dont like when the price changes… I dont
// see it"); the flash is the page's, cleared after 2.4 s
function Delta({ flash, small = false }) {
  if (!flash) return null;
  return (
    <span key={flash.k} className={`buy-flash pointer-events-none inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-oak/25 font-display font-bold tabular-nums text-oak-deep ${small ? "px-2 py-0.5 text-[11.5px]" : "px-2.5 py-1 text-[12.5px]"}`}>
      {flash.d === 0 ? (
        <>
          Same<span className={small ? "max-400:hidden" : ""}>&nbsp;price</span>
        </>
      ) : (
        signed(flash.d)
      )}
    </span>
  );
}

// the same bar from 1080, a card at the foot of the choices' column (it sits in
// the page's own grid, so it lines up with it at every width): the panel
// picked, the price and what the last pick did, and Add to bag
function DeskBar({ on, total, each, qty, flash, changed, onAdd, name, plural, panel, size }) {
  const what = qty > 1 ? `${qty} ${plural}` : `the ${name}`;
  return (
    <div aria-hidden={!on} inert={!on} className="pdp pdp-cab pointer-events-none fixed inset-x-0 bottom-0 z-40 max-1080:hidden">
      <div className={EDGE}>
        <div className={`${FRAME} grid grid-cols-[minmax(0,1fr)_var(--det)] gap-x-[var(--gap)]`}>
          <div />
          <div
            className={`mb-5 flex items-center gap-4 rounded-[6px] border border-line bg-white/95 py-3 pl-3 pr-3 shadow-[0_22px_44px_-20px_rgb(42_33_27/0.45)] backdrop-blur-md transition-[opacity,translate] duration-300 ease-out ${on ? "pointer-events-auto" : "translate-y-4 opacity-0"}`}
          >
            {panel && (
              <span className="pointer-events-none relative h-12 w-12 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/10" style={{ backgroundColor: panel.tone }}>
                <Image src={`/images/panels/s/${panel.id}.jpg`} alt="" fill unoptimized sizes="48px" className="object-cover" />
              </span>
            )}
            <div className="pointer-events-none min-w-0 flex-1">
              <p className="h-[18px] overflow-hidden font-display text-[12.5px] leading-[18px]">
                {flash ? (
                  <span key={flash.k} className="buy-flash block truncate font-semibold text-ink">
                    {flash.text}
                  </span>
                ) : (
                  <span key="label" className={`block truncate font-medium text-muted ${changed ? "buy-flash" : ""}`}>
                    {panel?.name ?? ""}, {size}
                  </span>
                )}
              </p>
              <div className="mt-1.5 flex items-center gap-2.5">
                <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
                  <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
                    {total == null ? "Call us" : dollars(total)}
                  </span>
                </p>
                <Delta flash={flash} small />
                {qty > 1 && each != null && !flash ? <span className="font-display text-[12px] font-medium text-muted">{qty} × {dollars(each)}</span> : null}
              </div>
            </div>
            <ShopButton size="sm" onClick={onAdd} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`} disabled={total == null} className="shrink-0">
              <AddLabel />
            </ShopButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// the price and the bag, in a white bar across a phone's foot
function BuyBar({ total, each, qty, flash, changed, onAdd, name, plural }) {
  const what = qty > 1 ? `${qty} ${plural}` : `the ${name}`;
  const label = qty > 1 && each != null ? `${qty} × ${dollars(each)}` : "Each, assembled";
  return (
    <div className="mx-auto flex max-w-[640px] items-center gap-3 px-4 py-2.5 550:px-6">
      <div className="pointer-events-none min-w-0 flex-1">
        <p className="h-[16px] overflow-hidden font-display text-[12.5px] leading-[16px] max-400:text-[12px]">
          {flash ? (
            <span key={flash.k} className="buy-flash block truncate font-semibold text-ink">
              {flash.text}
            </span>
          ) : (
            <span key="label" className={`block truncate font-medium text-muted ${changed ? "buy-flash" : ""}`}>
              {label}
            </span>
          )}
        </p>
        <div className="mt-1 flex items-center gap-2.5">
          <p className="font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
            <span key={total} className={changed ? "pl-tick inline-block" : "inline-block"}>
              {total == null ? "Call us" : dollars(total)}
            </span>
          </p>
          <Delta flash={flash} small />
        </div>
      </div>
      <ShopButton size="sm" onClick={onAdd} aria-haspopup="dialog" aria-label={`Add ${what} to your bag`} disabled={total == null} className="min-w-[148px] max-360:min-w-0 max-360:px-5">
        <AddLabel />
      </ShopButton>
    </div>
  );
}

// (12-25, the user: the little section names "a bit bigger", the picked option
// next to each taken away, "more space between those sections")
function Row({ label, children }) {
  return (
    <div role="group" aria-label={label} className="border-b border-line py-8 700:py-10">
      <p className="pointer-events-none mb-5 font-display text-[18px] font-semibold text-ink 700:text-[17px]">{label}</p>
      {children}
    </div>
  );
}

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
