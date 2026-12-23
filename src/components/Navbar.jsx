"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HiArrowRight, HiArrowUpRight, HiChevronDown, HiHeart, HiOutlineHeart, HiOutlinePhone, HiOutlineShoppingBag } from "react-icons/hi2";
import BagDialog from "@/components/Shop/BagDialog";
import SavedDialog from "@/components/Shop/SavedDialog";
import { ROOM_ICONS } from "@/components/Start/roomIcons";
import Logo from "@/components/UI/Logo";
import PillButton from "@/components/UI/PillButton";
import { EDGE, FRAME } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { BUSINESS, phoneDisplay, phoneHref } from "@/data/business";
import { NAV_LINKS } from "@/data/navigation";
import { SERVICE_NAV } from "@/data/serviceNav";
import { ROOMS } from "@/data/start";
import { bagCount, useBag } from "@/lib/bag";
import { useSaved } from "@/lib/saved";
import { SHOP_PATH } from "@/lib/shop/path";

const RING = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";

// The navbar (round 3, the user: "like we did for Vista Pergolas, so you
// can copy the design"): Vista's capsule floating just below the top of
// the page, in the brown (`bark`) instead of Vista's dark glass, firmer
// once scrolled. The logo, the links in the middle with Vista's pill
// gliding under the one the pointer is on, the phone (an icon; its number
// in a panel on hover since 12-06) and "Get my free quote" on the right
// (Vista's pill with its arrow, round 4; "Free measure", "Start my
// project", then "Book my free measure" until 12-06, the user: it "does not
// make that much sense because what if he picks the 3d thing"; its dialog
// offers the questions or the 3D planner, and both end in a price, and
// not the hero's words). Since 12-05 Vista's height (60 / 64 / 68px, it was 64 / 70 /
// 76), the logo smaller to fit, and nearer the window's sides (UI/wrap:
// the sections share its edges). Services opens a white panel (hover,
// click or the keyboard; Escape and a click elsewhere close it); Service
// Areas and its panel were taken out 12-06 (the user). Under 1080px the
// links fold into the phone menu. No Instagram (the user). No phone and no
// text in the bar since 12-22 (the user: "The navbar is too confusing… lets
// remove the phone and sms icons enitrely… only from the nav… lets not have
// the sms enitirely"; they were there from 12-06 and 12-10, Tigran's point
// 8): the phone is in the menu, in the hero and at a phone's foot once the
// hero has gone (UI/CallBar). The phone came back from 1080px the same day
// (the user: "On desktop version lets have the call icon… when you hover…
// Call or text us"): an icon that calls, and on hover or focus a white panel
// with "Call or text us" and the number. Since 12-22 a heart (the user's review of the shop, point 5: "a
// heart to the navbar. So people if they like a furniture they can save for
// later"): the pieces saved (lib/saved), counted, listed in a dialog. On a
// phone and a tablet always (the user, 12-22: "in the nav of moble lets have
// the heart icon", once the phone and text had gone); from 1080px on the
// shop's pages, and anywhere once something is saved. Since 12-23 (the shop
// as a store) a bag beside it, counting the pieces in it (lib/bag, Shop/
// BagDialog): on the shop's pages, and anywhere once something is in it;
// on the shop's pages the bag is the call to action, so "Get my free quote"
// steps aside there.
export default function Navbar() {
  const pathname = usePathname();
  const { menuOpen: open, setMenuOpen: setOpen, openStart, savedOpen, setSavedOpen, openBag } = useStartDialog();
  const saved = useSaved();
  const bag = useBag();
  const pieces = bagCount(bag);
  const inShop = Boolean(pathname?.startsWith(SHOP_PATH));
  const showBag = inShop || bag.length > 0;
  // from 1080px; under it the heart is always there
  const wideHeart = inShop || saved.length > 0 || showBag;
  // off the shop with the bag in the bar: the heart, the bag, the phone and
  // the pill; the links keep between the logo and them up to 1440, and the
  // pill says "Free quote" under 1280 (shop3/navfit.cjs)
  const crowded = !inShop && showBag;
  // and the round buttons a little smaller there, closer together
  const tight = crowded ? "1080:max-1280:h-11! 1080:max-1280:w-11!" : "";
  const [scrolled, setScrolled] = useState(false);
  const [pill, setPill] = useState(null); // { x, w } under the hovered link
  const [panel, setPanel] = useState(null); // "services" | "phone" | null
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

  // on a piece's page the bar goes up as they scroll down and comes back as
  // they scroll up (12-23, the user: "make it so the nav goes up then when
  // we scroll up it comes down, So we see the full image"); html gets
  // data-nav-up, so the photos held in place there move up with it
  const piecePage = Boolean(pathname?.startsWith(`${SHOP_PATH}/`));
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    setTucked(false);
    if (!piecePage) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) setTucked(false);
      else if (Math.abs(y - last) < 8) return;
      else setTucked(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [piecePage, pathname]);
  const up = tucked && !open && !panel;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-nav-up", up);
    return () => document.documentElement.removeAttribute("data-nav-up");
  }, [up]);
  // a piece's photos opened large (Shop/PieceViewer): the bar goes up out of
  // their way and comes back as they're closed, the page under it held as
  // it was (no data-nav-up)
  const [away, setAway] = useState(false);
  useEffect(() => {
    const on = (e) => setAway(Boolean(e.detail));
    window.addEventListener("noaheye:nav-away", on);
    return () => window.removeEventListener("noaheye:nav-away", on);
  }, []);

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
        panelRefs.current[panel]?.querySelector("button, a")?.focus();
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

  const link = `relative flex items-center gap-1.5 rounded-full px-3.5 py-2.5 1280:px-[18px] font-display text-[14.5px] font-medium text-cream/85 transition-colors duration-300 hover:text-cream ${RING}`;

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 pt-2 700:pt-2.5 1080:pt-3 ${EDGE}`}>
      <nav
        aria-label="Main"
        onFocus={() => setTucked(false)}
        className={`pointer-events-auto relative ${FRAME} transition-transform duration-500 ease-[var(--ease-out-soft)] ${up || away ? "-translate-y-[calc(100%+64px)]" : ""}`}
      >
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-500 ${
            scrolled || open
              ? "border-cream/10 bg-bark/95 shadow-[0_18px_40px_-20px_rgb(42_33_27/0.7)]"
              : "border-cream/10 bg-bark/90 shadow-[0_14px_34px_-24px_rgb(42_33_27/0.6)]"
          }`}
        />

        {/* under 400px the logo and the round buttons a little smaller, so
            the three buttons stay inside the bar (12-19: at 360 the menu's
            was cut off by the window's edge once the wider mark came in) */}
        <div className="relative flex h-[60px] items-center justify-between gap-4 pl-4 pr-2 text-cream max-400:gap-2.5 700:h-16 700:pl-6 1080:h-[68px] 1080:pr-2.5">
          <Link href="/" aria-label={`${BUSINESS.name}, home`} className={`logo-link relative z-10 shrink-0 rounded-lg ${RING}`}>
            <Logo className="h-[34px] w-auto max-360:h-[31px] 700:h-[37px] 1080:h-[40px]" />
          </Link>

          {/* the links, centred on the whole bar; with the heart beside the
              phone and the pill (on the shop, or once something is saved)
              centred between the logo and the buttons up to 1280, where
              centred on the bar they'd reach the heart */}
          <div
            ref={linksRef}
            onMouseLeave={() => setPill((p) => p && { ...p, gone: true })}
            className={
              crowded
                ? "hidden 1080:relative 1080:flex 1080:min-w-0 1080:flex-1 1080:justify-center 1440:absolute 1440:left-1/2 1440:-translate-x-1/2"
                : wideHeart
                ? "hidden 1080:relative 1080:flex 1080:min-w-0 1080:flex-1 1080:justify-center 1280:absolute 1280:left-1/2 1280:-translate-x-1/2"
                : "hidden 1080:absolute 1080:left-1/2 1080:flex 1080:-translate-x-1/2 1080:justify-center"
            }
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
                    <ServicesPanel open={panel === "services"} onPick={startWith} onNavigate={() => setPanel(null)} />
                  </li>
                ) : (
                  <li key={l.label}>
                    <Link href={l.href} onMouseEnter={glide} onFocus={glide} aria-current={(l.href === "/" ? pathname === "/" : pathname?.startsWith(l.href)) ? "page" : undefined} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className={`relative z-10 flex items-center gap-2 max-400:gap-1.5 700:gap-3 1080:gap-2 1280:gap-3 ${crowded ? "1080:max-1280:gap-1.5" : ""}`}>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSavedOpen(true);
              }}
              aria-haspopup="dialog"
              aria-label={saved.length ? `Wish list: ${saved.length} ${saved.length === 1 ? "piece" : "pieces"}` : "Wish list"}
              title="Wish list"
              className={`group relative grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors hover:border-oak hover:bg-oak hover:text-ink max-400:h-10 max-400:w-10 700:h-12 700:w-12 ${tight} ${wideHeart ? "" : "1080:hidden"} ${RING}`}
            >
              {saved.length ? (
                <HiHeart className="h-[19px] w-[19px] text-oak transition-colors group-hover:text-ink" aria-hidden="true" />
              ) : (
                <HiOutlineHeart className="h-[19px] w-[19px]" aria-hidden="true" />
              )}
              {saved.length > 0 && (
                <span
                  key={saved.length}
                  aria-hidden="true"
                  className="saved-pop pointer-events-none absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-oak px-1 font-display text-[11px] font-bold tabular-nums leading-none text-ink ring-2 ring-bark"
                >
                  {saved.length}
                </span>
              )}
            </button>
            {showBag && (
              <button
                type="button"
                onClick={() => openBag()}
                aria-haspopup="dialog"
                aria-label={pieces ? `Your bag: ${pieces} ${pieces === 1 ? "piece" : "pieces"}` : "Your bag"}
                title="Your bag"
                className={`group relative grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors hover:border-oak hover:bg-oak hover:text-ink max-400:h-10 max-400:w-10 700:h-12 700:w-12 ${tight} ${RING}`}
              >
                <HiOutlineShoppingBag className="h-[19px] w-[19px]" aria-hidden="true" />
                {pieces > 0 && (
                  <span
                    key={pieces}
                    aria-hidden="true"
                    className="saved-pop pointer-events-none absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-oak px-1 font-display text-[11px] font-bold tabular-nums leading-none text-ink ring-2 ring-bark"
                  >
                    {pieces}
                  </span>
                )}
              </button>
            )}
            {/* the phone, from 1080: it calls; the pointer on it (or the
                keyboard's focus) shows the number under it */}
            {phoneHref() && (
              <div
                ref={(el) => {
                  panelRefs.current.phone = el;
                }}
                className="relative hidden 1080:block"
                onMouseEnter={() => hoverPanel("phone")}
                onMouseLeave={leavePanel}
                onFocus={(e) => e.target.matches(":focus-visible") && setPanel("phone")}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPanel((p) => (p === "phone" ? null : p))}
              >
                <a
                  href={phoneHref()}
                  aria-label={`Call or text us at ${phoneDisplay()}`}
                  className={`grid h-12 w-12 place-items-center rounded-full border transition-colors hover:border-oak hover:bg-oak hover:text-ink ${tight} ${RING} ${
                    panel === "phone" ? "border-oak bg-oak text-ink" : "border-cream/25"
                  }`}
                >
                  <HiOutlinePhone className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
                <PhonePanel open={panel === "phone"} last={inShop} />
              </div>
            )}
            {/* from QUOTE_FROM (data/navigation); the call bar under it */}
            {!inShop && (
              <PillButton size="sm" onClick={() => openStart()} aria-haspopup="dialog" className="max-[600px]:hidden" short={crowded ? "Free quote" : undefined} shortUnder={1280}>
                Get my free quote
              </PillButton>
            )}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Close the menu" : "Open the menu"}
              className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors hover:bg-cream/10 max-400:h-10 max-400:w-10 700:h-12 700:w-12 1080:hidden"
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

      <PhoneMenu open={open} path={pathname} onNavigate={() => setOpen(false)} list={menuList} setList={setMenuList} onStart={startWith} />
      <SavedDialog open={savedOpen} onClose={() => setSavedOpen(false)} />
      <BagDialog />
    </header>
  );
}

// ── The panels, on a wide screen: white, under their link ─────────────
function PanelShell({ id, open, width, className = "", children }) {
  return (
    <div
      id={id}
      inert={!open}
      className={`absolute left-1/2 top-full -translate-x-1/2 pt-[24px] transition-[opacity,translate,visibility] duration-300 ease-[var(--ease-out-soft)] ${width} ${className} ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"
      }`}
    >
      <div className="rounded-[24px] border border-bark/10 bg-paper p-3 text-ink shadow-[0_30px_70px_-30px_rgb(42_33_27/0.55)]">{children}</div>
    </div>
  );
}

// The number under the phone (from 1080px, where there's a pointer): "Call
// or text us" (12-22, the user: "let it not only say call us let it also say
// Call or text us"). The icon's label reads the number out, so this is
// hidden from screen readers, and its number is a second way in, kept out of
// the Tab order.
// `last`: the bar's last button (the shop, with no pill after it): held to
// its right edge, not centred, so it stays in the window
function PhonePanel({ open, last = false }) {
  return (
    <PanelShell open={open} width="w-max" className={last ? "right-0 left-auto! translate-x-0!" : ""}>
      <div aria-hidden="true" className="px-3 pb-2 pt-1">
        <p className="pointer-events-none pb-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak-deep">Call or text us</p>
        <a
          href={phoneHref()}
          tabIndex={-1}
          className="block whitespace-nowrap font-display text-[17px] font-semibold tabular-nums leading-tight text-ink transition-colors hover:text-oak-deep"
        >
          {phoneDisplay()}
        </a>
      </div>
    </PanelShell>
  );
}

const PANEL_LABEL = "pointer-events-none px-3 pb-3 pt-2 font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak-deep";

// Services: what we build. A room with its own page (data/serviceNav, since
// 12-20; every room since the home office's) goes to it; one without would
// open the project form with that room picked.
function ServicesPanel({ open, onPick, onNavigate }) {
  const item = "group flex w-full items-start gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors hover:bg-sand/60 focus-visible:bg-sand/60 focus-visible:outline-none";
  return (
    <PanelShell id="services-panel" open={open} width="w-[540px]">
      <p className={PANEL_LABEL}>What we build</p>
      <ul className="grid grid-cols-2 gap-0.5">
        {ROOMS.filter((r) => r.slug !== "other").map((r) => {
          const page = SERVICE_NAV[r.slug];
          const inner = (
            <>
              <span aria-hidden="true" className="mt-[6px] h-2 w-2 shrink-0 rounded-full border-[1.5px] border-oak-deep transition-colors group-hover:bg-oak-deep" />
              <span>
                <span className="block font-display text-[14.5px] font-semibold leading-tight">{page?.name ?? r.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{page?.line ?? r.line}</span>
              </span>
            </>
          );
          return (
            <li key={r.slug}>
              {page ? (
                <Link href={`/${page.slug}`} onClick={onNavigate} data-name={page.name} className={item}>
                  {inner}
                </Link>
              ) : (
                <button type="button" onClick={() => onPick(r.slug)} className={item}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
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

// ── The phone menu: the links large in the titles' serif (30/34/38px since
// 12-22, the user: "just a bit" smaller; were 34/38/42), cream on the deep
// brown, a hairline under each (12-21, the user: the white rows "does not
// look good", the Services list's chips "dont seem significant"). Services
// opens into the rooms, each with its icon from the questions, its name and
// what it covers, then a way in for anyone not sure. The page you're on is in
// oak. The saw faint behind, "Call or text us" with the number and a call
// button (no text button since 12-22), and "Get my free quote" at the foot.
function PhoneMenu({ open, path, onNavigate, list, setList, onStart }) {
  const row = `group flex w-full items-center justify-between gap-4 rounded-[10px] py-[18px] text-left 550:py-5 ${RING}`;
  const label = "font-title text-[30px] font-[420] leading-none tracking-[-0.01em] transition-colors duration-300 400:text-[34px] 550:text-[38px]";
  const circle = "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 550:h-11 550:w-11";
  const roomPath = (slug) => (SERVICE_NAV[slug] ? `/${SERVICE_NAV[slug].slug}` : null);
  const rooms = ROOMS.filter((r) => r.slug !== "other");
  const here = (l) => (l.menu ? rooms.some((r) => roomPath(r.slug) === path) : l.href === "/" ? path === "/" : path?.startsWith(l.href));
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
        <Logo mark className="pointer-events-none absolute -bottom-24 -right-24 h-[460px] w-auto text-cream opacity-[0.05]" />
      </div>
      <div className="relative mx-auto flex min-h-full w-full max-w-[1280px] flex-col px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-[92px] 550:px-8 700:pt-[108px]">
        <ul>
          {NAV_LINKS.map((l, i) => {
            const on = here(l);
            const opened = list === l.menu;
            return (
              <li key={l.label} className="menu-slat border-b border-cream/12" style={{ "--i": i }}>
                {l.menu ? (
                  <>
                    <button type="button" onClick={() => setList(opened ? null : l.menu)} aria-expanded={opened} aria-controls={`menu-${l.menu}`} className={row}>
                      <span className={`${label} ${on || opened ? "text-oak" : "text-cream group-hover:text-oak"}`}>{l.label}</span>
                      <span className={`${circle} ${opened ? "border-oak bg-oak text-ink" : "border-cream/25 text-cream group-hover:border-oak"}`}>
                        <HiChevronDown className={`h-[18px] w-[18px] transition-transform duration-500 ease-[var(--ease-out-soft)] ${opened ? "rotate-180" : ""}`} aria-hidden="true" />
                      </span>
                    </button>
                    <div
                      id={`menu-${l.menu}`}
                      inert={!opened}
                      data-open={opened || undefined}
                      className={`menu-sub grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-soft)] ${opened ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <div className="overflow-hidden">
                        <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 550:grid-cols-[repeat(2,minmax(0,1fr))]">
                          {rooms.map((r, k) => {
                            const href = roomPath(r.slug);
                            const page = SERVICE_NAV[r.slug];
                            const Icon = ROOM_ICONS[r.slug];
                            const current = href === path;
                            const inner = (
                              <>
                                <span
                                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                                    current ? "bg-oak text-ink" : "bg-cream/[0.07] text-oak group-hover/r:bg-oak group-hover/r:text-ink"
                                  }`}
                                >
                                  {Icon && <Icon className="h-[22px] w-[22px]" aria-hidden="true" />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={`block font-display text-[16.5px] font-semibold leading-tight ${current ? "text-oak" : "text-cream"}`}>{page?.name ?? r.title}</span>
                                  <span className="mt-1 block text-[14px] leading-snug text-cream/60">{page?.line ?? r.line}</span>
                                </span>
                                <HiArrowUpRight className="h-4 w-4 shrink-0 text-oak/70 transition-[rotate,color] duration-500 ease-[var(--ease-out-soft)] group-hover/r:rotate-45 group-hover/r:text-oak" aria-hidden="true" />
                              </>
                            );
                            const cls = `group/r flex w-full items-center gap-4 rounded-[10px] py-3.5 text-left ${RING}`;
                            return (
                              <li key={r.slug} className="menu-sub-item border-t border-cream/10" style={{ "--i": k }}>
                                {href ? (
                                  <Link href={href} onClick={onNavigate} data-name={page.name} aria-current={current ? "page" : undefined} className={cls}>
                                    {inner}
                                  </Link>
                                ) : (
                                  <button type="button" onClick={() => onStart(r.slug)} className={cls}>
                                    {inner}
                                  </button>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        <div className="menu-sub-item pb-6 pt-2" style={{ "--i": rooms.length }}>
                          <button
                            type="button"
                            onClick={() => onStart(null)}
                            className={`group/r flex w-full items-center gap-4 rounded-[16px] border border-dashed border-oak/50 bg-oak/[0.07] px-4 py-3.5 text-left transition-colors hover:bg-oak/[0.14] ${RING}`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-[15.5px] font-semibold leading-tight text-cream">Not sure what you need?</span>
                              <span className="mt-1 block text-[14px] leading-snug text-cream/60">We&apos;ll help you choose</span>
                            </span>
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-oak text-ink">
                              <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/r:translate-x-0.5" aria-hidden="true" />
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <Link href={l.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={row}>
                    <span className={`${label} ${on ? "text-oak" : "text-cream group-hover:text-oak"}`}>{l.label}</span>
                    <span className={`${circle} ${on ? "border-oak text-oak" : "border-cream/25 text-cream group-hover:border-oak group-hover:text-oak"}`}>
                      <HiArrowUpRight className="h-4 w-4 transition-[rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45" aria-hidden="true" />
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-auto flex flex-col gap-3 pt-10">
          {phoneHref() && (
            <div className="menu-slat rounded-[24px] border border-cream/10 bg-cream/[0.06] p-5 backdrop-blur-sm" style={{ "--i": NAV_LINKS.length }}>
              <p className="pointer-events-none font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak">Call or text us</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <a href={phoneHref()} className="whitespace-nowrap font-display text-[22px] font-semibold tabular-nums leading-tight hover:text-oak 400:text-[24px] 550:text-[26px]">
                  {phoneDisplay()}
                </a>
                <a
                  href={phoneHref()}
                  aria-label={`Call or text us at ${phoneDisplay()}`}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-cream/25 transition-colors hover:border-oak hover:bg-oak hover:text-ink 550:h-12 550:w-12 ${RING}`}
                >
                  <HiOutlinePhone className="h-5 w-5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
          <div className="menu-slat" style={{ "--i": NAV_LINKS.length + 1 }}>
            <PillButton center onClick={() => onStart(null)} aria-haspopup="dialog" className="w-full">
              Get my free quote
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
