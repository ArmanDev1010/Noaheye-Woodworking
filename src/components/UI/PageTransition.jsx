"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import Logo from "@/components/UI/Logo";

// Between pages (12-11, the user: "when switching pages or waiting for a
// page to load… simillar to the websites we have done in the past… be
// creative"), in the family of LeTara's and HB Links' walls, in Noaheye's
// own terms: four oak lines draw across the screen one under the other, and
// right behind each a board of bark slides in from the left, until the
// screen is a wall of boards with oak seams. As the middle board closes, the
// logo comes up on it, its saw spinning while the next page loads, and the
// name of where you're going under it; it stays at least LOGO_MS in full
// (12-11, the user: "I can barely see the logo… make it so we have enough
// time to see the logo"; the cutting points at the lines' tips were taken
// out the same day). Once that page is in (the photos at its top decoded,
// the 3D planner loaded), the logo fades as the boards slide on out to the
// right, one under the other, uncovering it; its own
// entrance (the titles rising, the homepage's kitchen) waits for that moment
// (html[data-wall], globals.css; Home/scene).
//
// It takes over clicks on links to other pages of the site (any <a>, so
// next/link everywhere): covers first, then navigates. New tabs, other
// sites, phone and text links, files, links within the page, Back and
// Forward, and the admin are left alone. With Reduce Motion the boards fade
// in and out in the same order, slower (globals.css), and the saw turns
// slowly.

const BOARDS = 5;
// ms: the boards' lead behind their lines, the lines, the boards, the step
// from one board to the next, the pause before they go out, going out; the
// logo starting to come up (from the click: the middle board behind it by
// then) and coming up
const T = { lead: 60, edge: 380, fill: 440, stagger: 35, after: 120, out: 520, mark: 420, show: 380 };
const LOGO_MS = 800; // the logo in full at least this long before the wall opens
const READY_WAIT_MS = 700; // the longest it waits for the new page's top photos
const FRAME_WAIT_MS = 3000; // … and for a frame on it (the 3D planner)
const MAX_WAIT_MS = 30000; // opens anyway if the navigation never ends
const CALM = 1.25; // Reduce Motion: the same, a quarter slower

// what to call where you're going
const NAMES = { "/": "Home", "/projects": "Projects", "/design": "3D planner" };
const nameOf = (url, link) => {
  if (NAMES[url.pathname]) return NAMES[url.pathname];
  // a card's name (data-name), a heading in the link, its label, or its own words
  const text = link.querySelector("[data-name], h2, h3")?.textContent || link.getAttribute("aria-label") || (link.children.length ? "" : link.textContent) || "";
  return text.replace(/\s+/g, " ").trim().slice(0, 48);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const inView = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
};

// a frame's page loaded (a frame from another site isn't waited for)
const frameLoaded = (frame) =>
  new Promise((resolve) => {
    try {
      const doc = frame.contentDocument;
      if (!doc || (doc.readyState === "complete" && doc.URL !== "about:blank")) return resolve();
    } catch {
      return resolve();
    }
    frame.addEventListener("load", resolve, { once: true });
  });

// the photos at the top of the new page decoded and a frame on it loaded,
// each for so long at most
async function pageReady() {
  const photos = [...document.querySelectorAll("main img")].filter(inView).slice(0, 12);
  const frames = [...document.querySelectorAll("iframe")].filter(inView);
  await Promise.all([
    Promise.race([Promise.all(photos.map((img) => img.decode?.().catch(() => {}))), sleep(READY_WAIT_MS)]),
    Promise.race([Promise.all(frames.map(frameLoaded)), sleep(FRAME_WAIT_MS)]),
  ]);
}

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  // idle → cover (boards in) → shut (navigating) → reveal (boards out) → idle
  const [phase, setPhase] = useState("idle");
  const [name, setName] = useState("");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const target = useRef(null); // { href, pathname }
  const clickAt = useRef(0);
  const went = useRef(false); // the navigation has been seen pending
  const k = useRef(1);

  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return; // other sites, tel:, sms:, mailto:
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // files
      if (url.pathname.startsWith("/admin") || window.location.pathname.startsWith("/admin")) return;
      // the same page (or a place on it): no wall
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      // next/link sees this and leaves the navigating to us
      event.preventDefault();
      if (phaseRef.current !== "idle") return;
      target.current = { href: url.pathname + url.search + url.hash, pathname: url.pathname };
      clickAt.current = performance.now();
      k.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? CALM : 1;
      setName(nameOf(url, link));
      router.prefetch(target.current.href);
      setPhase("cover");
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  // the boards in: then go to the page, its entrance held till the wall opens
  useEffect(() => {
    if (phase !== "cover") return;
    const covered = (T.lead + T.stagger * (BOARDS - 1) + T.fill) * k.current;
    const timer = setTimeout(() => {
      document.documentElement.setAttribute("data-wall", "");
      went.current = false;
      setPhase("shut");
      startTransition(() => router.push(target.current.href));
    }, covered);
    return () => clearTimeout(timer);
  }, [phase, router]);

  // open once the navigation is over (the new page in, or wherever a redirect
  // took it) and the photos at its top are ready. A page compiling in dev can
  // take many seconds: the wall waits, it's what it's for.
  useEffect(() => {
    if (phase !== "shut") return;
    if (isPending) went.current = true;
    let cancelled = false;
    const open = () => {
      document.documentElement.removeAttribute("data-wall");
      window.dispatchEvent(new Event("noaheye:wall-open"));
      setPhase("reveal");
    };
    if (!isPending && (went.current || pathname === target.current.pathname)) {
      (async () => {
        await pageReady();
        const logoSeen = clickAt.current + (T.mark + T.show + LOGO_MS) * k.current - performance.now();
        if (logoSeen > 0) await sleep(logoSeen);
        if (!cancelled) open();
      })();
      return () => (cancelled = true);
    }
    const giveUp = setTimeout(open, MAX_WAIT_MS);
    return () => {
      cancelled = true;
      clearTimeout(giveUp);
    };
  }, [phase, isPending, pathname]);

  // the boards out
  useEffect(() => {
    if (phase !== "reveal") return;
    const gone = (T.after + T.stagger * (BOARDS - 1) + T.out) * k.current;
    const timer = setTimeout(() => setPhase("idle"), gone + 30);
    return () => clearTimeout(timer);
  }, [phase]);

  const time = Object.fromEntries(Object.entries(T).map(([key, ms]) => [`--pt-${key}`, `${Math.round(ms * k.current)}ms`]));

  return (
    <div className="pt" data-phase={phase} aria-hidden="true" style={time}>
      {Array.from({ length: BOARDS }, (_, i) => (
        <div key={i} className="pt-board" style={{ "--i": i, top: `${(i * 100) / BOARDS}%`, height: `calc(${100 / BOARDS}% + 1px)` }}>
          <span className={`pt-fill ${i % 2 ? "bg-[#45372b]" : "bg-bark"}`} />
          {i > 0 && <span className="pt-edge" />}
        </div>
      ))}
      <div className="pt-mark">
        <div className="flex flex-col items-center px-6 text-cream">
          <Logo className="h-[64px] w-auto 700:h-[84px]" />
          {name && <p className="pt-name mt-5 max-w-[24em] truncate text-center font-display text-[14px] font-medium tracking-[0.01em] text-cream/70 700:text-[15px]">{name}</p>}
        </div>
      </div>
    </div>
  );
}
