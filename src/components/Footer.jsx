"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FaInstagram } from "react-icons/fa6";
import { HiOutlineChatBubbleOvalLeftEllipsis, HiOutlinePhone } from "react-icons/hi2";
import Logo from "@/components/UI/Logo";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { BUSINESS, phoneDisplay, phoneHref, smsHref } from "@/data/business";
import { SERVICE_NAV } from "@/data/serviceNav";
import { SHOP_PATH } from "@/lib/shop/path";
import { ROOMS } from "@/data/start";

// The site's foot. 12-11 with the homepage's sections; 12-12 the user's
// point 11: "I like the little saw you added but I think the section is a
// bit boring looking… be creative also". Now it's drawn as the title block
// in the corner of a shop drawing (the box every one of our drawings
// carries: who, what, where, drawn by): ruled cells on the night, each with
// its label, the links in them, and a strip along the foot with where we're
// based, where we work, the years and who built the site. The saw blade
// lies faint over its corner and turns as the page scrolls past it (only
// then: no motion of its own; Reduce Motion keeps it still). No legal links until
// those pages are written.
const PAGES = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Shop", href: SHOP_PATH },
  { label: "3D planner", href: "/design" },
  { label: "Questions", href: "/#faq", name: "Questions" },
  { label: "Where we work", href: "/#areas", name: "Where we work" },
];

const CELL = "bg-[#100c09] p-6 550:p-7 1440:p-9";
const LABEL = "pointer-events-none font-display text-[13px] font-semibold text-oak";
const LINK =
  "rounded-sm text-[16px] text-cream/80 outline-none transition-colors hover:text-oak focus-visible:text-oak focus-visible:ring-2 focus-visible:ring-oak/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#100c09]";

export default function Footer() {
  const { openStart } = useStartDialog();
  const saw = useRef(null);
  const tel = phoneHref();
  const sms = smsHref();

  // the blade turns with the scroll while the foot is in view
  useEffect(() => {
    const el = saw.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const foot = el.closest("footer");
    let frame = 0;
    const turn = () => {
      frame = 0;
      const r = foot.getBoundingClientRect();
      const seen = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      el.style.transform = `rotate(${(Math.min(1, Math.max(0, seen)) * 150).toFixed(2)}deg)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(turn);
    };
    let on = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) window.addEventListener("scroll", onScroll, { passive: true });
      if (!e.isIntersecting && on) window.removeEventListener("scroll", onScroll);
      on = e.isIntersecting;
      turn();
    });
    io.observe(foot);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const strip = [
    { label: "Our shop", value: "Los Angeles" },
    { label: "We work in", value: "Los Angeles, Ventura and Orange counties", href: "/#areas", name: "Where we work" },
    BUSINESS.yearsExperience && { label: "In the trade", value: `${BUSINESS.yearsExperience} years` },
    { label: "Site", value: "Built by Arman Manukyan" },
  ].filter(Boolean);

  return (
    <footer className="relative isolate overflow-hidden bg-[#100c09] text-cream">

      <div className={`${EDGE} pb-10 pt-16 1080:pb-12 1080:pt-20`}>
        <div className={WRAP}>
          {/* the title block: the cells are the night over a hairline ground */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-px border border-cream/[0.13] bg-cream/[0.13] 550:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className={`${CELL} flex flex-col justify-between gap-8 550:col-span-2 1080:col-span-1`}>
              <Link href="/" aria-label={`${BUSINESS.name}, home`} data-name="Home" className="logo-link inline-block self-start rounded-md outline-none focus-visible:ring-4 focus-visible:ring-oak/45">
                <Logo className="h-[42px] w-auto 1080:h-[52px]" />
              </Link>
              <p className="pointer-events-none max-w-[340px] text-pretty text-[16px] leading-relaxed text-cream/65">
                Custom cabinets and closets, drawn for your room, cut on our CNC and built in our Los Angeles shop.
              </p>
            </div>

            <nav aria-label="Pages" className={CELL}>
              <h2 className={LABEL}>Pages</h2>
              <ul className="mt-5 space-y-3">
                {PAGES.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} data-name={p.name ?? p.label} className={LINK}>
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={CELL}>
              <h2 className={LABEL}>We build</h2>
              <ul className="mt-5 space-y-3">
                {/* a room with its own page goes to it (12-20); one without opens the questions */}
                {ROOMS.filter((r) => r.slug !== "other").map((r) => {
                  const page = SERVICE_NAV[r.slug];
                  return (
                    <li key={r.slug}>
                      {page ? (
                        <Link href={`/${page.slug}`} data-name={page.name} className={LINK}>
                          {page.name}
                        </Link>
                      ) : (
                        <button type="button" onClick={() => openStart({ room: r.slug })} aria-haspopup="dialog" className={`${LINK} text-left`}>
                          {r.title}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={`${CELL} flex flex-col gap-7 550:col-span-2 550:flex-row 550:items-end 550:justify-between 1080:col-span-1 1080:flex-col 1080:items-stretch 1080:justify-start`}>
              <div>
                <h2 className={LABEL}>Talk to us</h2>
                <ul className="mt-5 space-y-3.5">
                  {tel && (
                    <li>
                      <a href={tel} className={`${LINK} inline-flex items-center gap-2.5`}>
                        <HiOutlinePhone className="h-[18px] w-[18px] shrink-0 text-oak" aria-hidden="true" />
                        <span className="tabular-nums">Call {phoneDisplay()}</span>
                      </a>
                    </li>
                  )}
                  {sms && (
                    <li>
                      <a href={sms} className={`${LINK} inline-flex items-center gap-2.5`}>
                        <HiOutlineChatBubbleOvalLeftEllipsis className="h-[18px] w-[18px] shrink-0 text-oak" aria-hidden="true" />
                        Text us
                      </a>
                    </li>
                  )}
                  {BUSINESS.instagram && (
                    <li>
                      <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className={`${LINK} inline-flex items-center gap-2.5`}>
                        <FaInstagram className="h-[17px] w-[17px] shrink-0 text-oak" aria-hidden="true" />
                        {BUSINESS.instagramHandle}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
              <PillButton size="sm" onClick={() => openStart()} aria-haspopup="dialog" className="self-start 550:self-auto 1080:mt-auto 1080:self-start">
                Get my free quote
              </PillButton>
            </div>

            {/* the strip along the foot, as a title block's last row */}
            <dl className="grid grid-cols-[minmax(0,1fr)] gap-px 550:col-span-2 550:grid-cols-[repeat(2,minmax(0,1fr))] 1080:col-span-4 1080:grid-cols-[repeat(4,minmax(0,1fr))]">
              {strip.map((s) => (
                <div key={s.label} className={`${CELL} 1440:py-7 py-5 550:py-5`}>
                  <dt className={LABEL}>{s.label}</dt>
                  <dd className="mt-1.5 text-[15px] leading-snug text-cream/80">
                    {s.href ? (
                      <Link href={s.href} data-name={s.name} className={`${LINK} inline-block text-[15px] leading-snug`}>
                        {s.value}
                      </Link>
                    ) : (
                      <span className="pointer-events-none">{s.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="pointer-events-none mt-6 text-[13.5px] text-cream/45">
            © {new Date().getFullYear()} {BUSINESS.name}
          </p>
        </div>
      </div>

      {/* the blade over the block's corner, faint, like a shop's stamp on its
          drawing (behind the cells it hid: they're solid) */}
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-36 z-10 text-cream opacity-[0.06] 700:-bottom-44 700:-right-28 1440:-right-20">
        <div ref={saw} className="will-change-transform">
          <Logo mark className="h-[420px] w-auto 700:h-[520px] 1440:h-[600px]" />
        </div>
      </div>
    </footer>
  );
}
