"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HiArrowRight, HiArrowUpRight, HiChevronDown, HiOutlinePhone } from "react-icons/hi2";
import Logo from "@/components/UI/Logo";
import PillButton from "@/components/UI/PillButton";
import { EDGE, FRAME } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { AREAS_SUMMARY, SERVICE_AREAS } from "@/data/areas";
import { BUSINESS, phoneDisplay, phoneHref } from "@/data/business";
import { NAV_LINKS } from "@/data/navigation";
import { ROOMS } from "@/data/start";

const RING = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";

// The navbar (round 3, the user: "like we did for Vista Pergolas, so you
// can copy the design"): Vista's capsule floating just below the top of
// the page, in the brown (`bark`) instead of Vista's dark glass, firmer
// once scrolled. The logo, the links in the middle with Vista's pill
// gliding under the one the pointer is on, the phone and "Book my free
// measure" on the right (Vista's pill with its arrow and band of light,
// round 4; "Free measure", then "Start my project" until 12-05, the user:
// personal, and not the hero's words; its dialog offers the questions or
// the 3D planner, both ending in the free measure). Since 12-05 Vista's height (60 / 64 / 68px, it was 64 / 70 /
// 76), the logo smaller to fit, and nearer the window's sides (UI/wrap:
// the sections share its edges). Services and Service Areas open
// white panels (hover, click or the keyboard; Escape and a click elsewhere
// close them). Under 1080px the links fold into the phone menu. No
// Instagram (the user).
export default function Navbar() {
  const pathname = usePathname();
  const { menuOpen: open, setMenuOpen: setOpen, openStart } = useStartDialog();
  const [scrolled, setScrolled] = useState(false);
  const [pill, setPill] = useState(null); // { x, w } under the hovered link
  const [panel, setPanel] = useState(null); // "services" | "areas" | null
  const [menuList, setMenuList] = useState(null); // the same, in the phone menu
  const linksRef = useRef(null);
  const panelRefs = useRef({});
  const hoverAt = useRef(0);
  const closeTimer = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // a new page closes the menu and the panels; Escape closes them too
  useEffect(() => {
    setOpen(false);
    setPanel(null);
  }, [pathname, setOpen]);
  useEffect(() => {
    if (!open) setMenuList(null);
  }, [open]);
  useEffect(() => {
    if (!open && !panel) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (panel) {
        panelRefs.current[panel]?.querySelector("button")?.focus();
        setPanel(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, panel, setOpen]);
  useEffect(() => {
    if (!panel) return;
    const onDown = (e) => !panelRefs.current[panel]?.contains(e.target) && setPanel(null);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [panel]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const glide = (event) => {
    const box = linksRef.current.getBoundingClientRect();
    const r = event.currentTarget.getBoundingClientRect();
    setPill({ x: r.left - box.left, w: r.width });
  };
  const hoverPanel = (name) => {
    clearTimeout(closeTimer.current);
    if (panel !== name) hoverAt.current = Date.now();
    setPanel(name);
  };
  const leavePanel = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setPanel(null), 180);
  };
  // (a click just after the pointer opened it keeps it open)
  const clickPanel = (name) => setPanel((p) => (p === name && Date.now() - hoverAt.current < 500 ? name : p === name ? null : name));
  const startWith = (room) => {
    setPanel(null);
    setOpen(false);
    openStart({ room });
  };

  const link = `relative flex items-center gap-1.5 rounded-full px-[18px] py-2.5 font-display text-[14.5px] font-medium text-cream/85 transition-colors duration-300 hover:text-cream ${RING}`;

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 pt-2 700:pt-2.5 1080:pt-3 ${EDGE}`}>
      <nav aria-label="Main" className={`pointer-events-auto relative ${FRAME}`}>
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-500 ${
            scrolled || open
              ? "border-cream/10 bg-bark/95 shadow-[0_18px_40px_-20px_rgb(42_33_27/0.7)]"
              : "border-cream/10 bg-bark/90 shadow-[0_14px_34px_-24px_rgb(42_33_27/0.6)]"
          }`}
        />

        <div className="relative flex h-[60px] items-center justify-between gap-4 pl-4 pr-2 text-cream 700:h-16 700:pl-6 1080:h-[68px] 1080:pr-2.5">
          <Link href="/" aria-label={`${BUSINESS.name}, home`} className={`logo-link relative z-10 shrink-0 rounded-lg ${RING}`}>
            <Logo className="h-[42px] w-auto 700:h-[46px] 1080:h-[50px]" />
          </Link>

          <div
            ref={linksRef}
            onMouseLeave={() => setPill((p) => p && { ...p, gone: true })}
            className="absolute left-1/2 hidden -translate-x-1/2 1080:block"
          >
            <span
              aria-hidden="true"
              className={`absolute left-0 top-1/2 -mt-5 h-10 rounded-full bg-cream/[0.12] ring-1 ring-cream/15 transition-[transform,width,opacity] duration-500 ease-[var(--ease-out-soft)] ${
                pill && !pill.gone ? "opacity-100" : "opacity-0"
              }`}
              style={{ width: pill?.w ?? 0, transform: `translateX(${pill?.x ?? 0}px)` }}
            />
            <ul className="relative flex items-center">
              {NAV_LINKS.map((l) =>
                l.menu ? (
                  <li
                    key={l.label}
                    ref={(el) => {
                      panelRefs.current[l.menu] = el;
                    }}
                    className="relative"
                    onMouseEnter={() => hoverPanel(l.menu)}
                    onMouseLeave={leavePanel}
                  >
                    <button
                      type="button"
                      onMouseEnter={glide}
                      onFocus={glide}
                      onClick={() => clickPanel(l.menu)}
                      aria-expanded={panel === l.menu}
                      aria-controls={`${l.menu}-panel`}
                      className={link}
                    >
                      {l.label}
                      <HiChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${panel === l.menu ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    {l.menu === "services" ? (
                      <ServicesPanel open={panel === "services"} onPick={startWith} />
                    ) : (
                      <AreasPanel open={panel === "areas"} onStart={() => startWith(null)} />
                    )}
                  </li>
                ) : (
                  <li key={l.label}>
                    <Link href={l.href} onMouseEnter={glide} onFocus={glide} aria-current={l.href === pathname ? "page" : undefined} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="relative z-10 flex items-center gap-2 700:gap-3">
            {phoneHref() && (
              <a
                href={phoneHref()}
                aria-label={`Call us at ${phoneDisplay()}`}
                className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors hover:border-oak hover:bg-oak hover:text-ink 700:h-12 700:w-12 1280:hidden"
              >
                <HiOutlinePhone className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            )}
            {phoneHref() && (
              <a
                href={phoneHref()}
                className="group hidden items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 font-display text-[14.5px] font-medium tabular-nums text-cream/90 transition-colors hover:text-cream 1280:flex"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 transition-colors group-hover:border-oak group-hover:bg-oak group-hover:text-ink">
                  <HiOutlinePhone className="h-[17px] w-[17px]" aria-hidden="true" />
                </span>
                {phoneDisplay()}
              </a>
            )}
            <PillButton size="sm" shine onClick={() => openStart()} aria-haspopup="dialog" className="max-550:hidden">
              Book my free measure
            </PillButton>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Close the menu" : "Open the menu"}
              className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors hover:bg-cream/10 700:h-12 700:w-12 1080:hidden"
            >
              <span aria-hidden="true" className="relative block h-[14px] w-[18px]">
                <span className={`absolute left-0 top-0 h-[2px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
                <span className={`absolute left-0 top-[6px] h-[2px] w-full rounded-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 top-[12px] h-[2px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </nav>

      <PhoneMenu open={open} onNavigate={() => setOpen(false)} list={menuList} setList={setMenuList} onStart={startWith} />
    </header>
  );
}

// ── The panels, on a wide screen: white, under their link ─────────────
function PanelShell({ id, open, width, children }) {
  return (
    <div
      id={id}
      inert={!open}
      className={`absolute left-1/2 top-full -translate-x-1/2 pt-[24px] transition-[opacity,translate,visibility] duration-300 ease-[var(--ease-out-soft)] ${width} ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"
      }`}
    >
      <div className="rounded-[24px] border border-bark/10 bg-paper p-3 text-ink shadow-[0_30px_70px_-30px_rgb(42_33_27/0.55)]">{children}</div>
    </div>
  );
}

const PANEL_LABEL = "pointer-events-none px-3 pb-3 pt-2 font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak-deep";

// Services: what we build. No service pages yet (the user: lock the design
// first), so each opens the project form with that room picked.
function ServicesPanel({ open, onPick }) {
  return (
    <PanelShell id="services-panel" open={open} width="w-[540px]">
      <p className={PANEL_LABEL}>What we build</p>
      <ul className="grid grid-cols-2 gap-0.5">
        {ROOMS.filter((r) => r.slug !== "other").map((r) => (
          <li key={r.slug}>
            <button
              type="button"
              onClick={() => onPick(r.slug)}
              className="group flex w-full items-start gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors hover:bg-sand/60 focus-visible:bg-sand/60 focus-visible:outline-none"
            >
              <span aria-hidden="true" className="mt-[6px] h-2 w-2 shrink-0 rounded-full border-[1.5px] border-oak-deep transition-colors group-hover:bg-oak-deep" />
              <span>
                <span className="block font-display text-[14.5px] font-semibold leading-tight">{r.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{r.line}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => onPick(null)}
        className={`group mt-2 flex w-full items-center justify-between rounded-[16px] bg-bark px-4 py-3 text-left font-display text-[14px] font-semibold text-cream transition-colors hover:bg-bark-deep ${RING}`}
      >
        Not sure what you need? Start your project
        <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
    </PanelShell>
  );
}

function AreasPanel({ open, onStart }) {
  return (
    <PanelShell id="areas-panel" open={open} width="w-[480px]">
      <p className={PANEL_LABEL}>Serving {AREAS_SUMMARY}</p>
      <ul className="pointer-events-none grid grid-cols-2 gap-0.5">
        {SERVICE_AREAS.map((a) => (
          <li key={a.name} className="flex items-center gap-3 rounded-[14px] px-3 py-2">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-oak" />
            <span>
              <span className="block text-[14.5px] leading-tight text-ink">{a.name}</span>
              <span className="block text-[12px] text-muted">{a.region}</span>
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onStart}
        className={`group mt-2 flex w-full items-center justify-between rounded-[16px] bg-sand/70 px-4 py-3 text-left text-[14px] text-ink transition-colors hover:bg-sand ${RING}`}
      >
        Somewhere nearby? Ask us
        <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
    </PanelShell>
  );
}

// ── The phone menu (Vista's): white rows turning into place on the deep
// brown, the saw faint behind them, the phone and "Book my free measure" at the foot.
function PhoneMenu({ open, onNavigate, list, setList, onStart }) {
  const row = `flex h-[58px] w-full items-center gap-4 rounded-[18px] bg-paper px-5 text-left font-display text-[18px] font-semibold text-ink transition-colors ${RING}`;
  const number = "w-6 shrink-0 font-display text-[12px] font-semibold tabular-nums tracking-[0.12em] text-muted";
  return (
    <div
      id="menu"
      inert={!open}
      data-open={open}
      className={`menu fixed inset-0 -z-10 overflow-y-auto overscroll-contain bg-bark-deep text-cream transition-[opacity,visibility] duration-500 1080:hidden ${
        open ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <Logo mark className="absolute -bottom-24 -right-24 h-[460px] w-auto text-cream opacity-[0.05]" />
      </div>
      <div className="relative mx-auto flex min-h-full w-full max-w-[1280px] flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[88px] 550:px-6 700:pt-[100px]">
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((l, i) => (
            <li key={l.label} className="menu-slat" style={{ "--i": i }}>
              {l.menu ? (
                <div className="rounded-[18px] bg-paper">
                  <button
                    type="button"
                    onClick={() => setList(list === l.menu ? null : l.menu)}
                    aria-expanded={list === l.menu}
                    aria-controls={`menu-${l.menu}`}
                    className={row}
                  >
                    <span className={number}>0{i + 1}</span>
                    <span className="flex-1">{l.label}</span>
                    <span className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${list === l.menu ? "bg-oak" : "bg-sand"} text-ink`}>
                      <HiChevronDown className={`h-4 w-4 transition-transform duration-300 ${list === l.menu ? "rotate-180" : ""}`} aria-hidden="true" />
                    </span>
                  </button>
                  <div
                    id={`menu-${l.menu}`}
                    inert={list !== l.menu}
                    className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-soft)] ${list === l.menu ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <ul className="flex flex-wrap gap-2 px-4 pb-4 pt-1">
                        {l.menu === "services"
                          ? ROOMS.filter((r) => r.slug !== "other").map((r) => (
                              <li key={r.slug}>
                                <button
                                  type="button"
                                  onClick={() => onStart(r.slug)}
                                  className="flex items-center gap-2 rounded-full border border-bark/15 px-3.5 py-2 text-[14.5px] text-ink transition-colors hover:border-bark hover:bg-sand/60"
                                >
                                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-oak-deep" />
                                  {r.title}
                                </button>
                              </li>
                            ))
                          : SERVICE_AREAS.map((a) => (
                              <li key={a.name} className="pointer-events-none flex items-center gap-2 rounded-full border border-bark/15 px-3.5 py-2 text-[14.5px] text-ink">
                                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-oak" />
                                {a.name}
                              </li>
                            ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <Link href={l.href} onClick={onNavigate} className={`group ${row} hover:bg-sand/60`}>
                  <span className={number}>0{i + 1}</span>
                  <span className="flex-1">{l.label}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sand text-ink transition-colors group-hover:bg-oak">
                    <HiArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-col gap-3 pt-8">
          {phoneHref() && (
            <div className="menu-slat rounded-[24px] border border-cream/10 bg-cream/[0.06] p-5 backdrop-blur-sm" style={{ "--i": NAV_LINKS.length }}>
              <p className="pointer-events-none font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak">Talk to us</p>
              <a href={phoneHref()} className="mt-2 block font-display text-[26px] font-semibold tabular-nums leading-tight hover:text-oak">
                {phoneDisplay()}
              </a>
            </div>
          )}
          <div className="menu-slat" style={{ "--i": NAV_LINKS.length + 1 }}>
            <PillButton center onClick={() => onStart(null)} aria-haspopup="dialog" className="w-full">
              Book my free measure
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
