"use client";

import Link from "next/link";
import { FaInstagram } from "react-icons/fa6";
import { HiOutlineChatBubbleOvalLeftEllipsis, HiOutlineMapPin, HiOutlinePhone } from "react-icons/hi2";
import Logo from "@/components/UI/Logo";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { BUSINESS, phoneDisplay, phoneHref, smsHref } from "@/data/business";
import { ROOMS } from "@/data/start";

// The site's foot (12-11, with the homepage's sections; there was none
// since round 3). On the hero's night, the logo's saw blade faint behind it
// (as the phone menu's): the logo and what we do, the pages, the rooms (each
// opens the Start dialog with it picked, as the navbar's Services do), and
// how to reach us, Instagram included (his point 13). Under a hairline the
// year and who built the site, as Vista's. No legal links until those pages
// are written.
const PAGES = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "3D planner", href: "/design" },
];

const HEAD = "pointer-events-none font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-cream/45";
const LINK =
  "rounded-sm text-[15.5px] text-cream/80 outline-none transition-colors hover:text-oak focus-visible:text-oak focus-visible:ring-2 focus-visible:ring-oak/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#100c09]";

export default function Footer() {
  const { openStart } = useStartDialog();
  const tel = phoneHref();
  const sms = smsHref();
  return (
    <footer className="relative isolate overflow-hidden bg-[#100c09] text-cream">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-32 -z-10 text-cream opacity-[0.035] 1080:-bottom-56 1080:-right-24">
        <Logo mark className="h-[460px] w-auto 1080:h-[680px]" />
      </div>

      <div className={`${EDGE} pb-10 pt-16 1080:pt-20`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 550:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] 1080:gap-10">
            <div className="550:col-span-2 1080:col-span-1">
              <Link href="/" aria-label={`${BUSINESS.name}, home`} data-name="Home" className="logo-link inline-block rounded-md outline-none focus-visible:ring-4 focus-visible:ring-oak/45">
                <Logo className="h-[64px] w-auto 1080:h-[72px]" />
              </Link>
              <p className="pointer-events-none mt-6 max-w-[330px] text-[15.5px] leading-relaxed text-cream/60">
                Custom cabinets and closets, drawn for your room, cut on our CNC and built in our Los Angeles shop.
              </p>
            </div>

            <nav aria-label="Pages">
              <h2 className={HEAD}>Pages</h2>
              <ul className="mt-5 space-y-3">
                {PAGES.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} data-name={p.label} className={LINK}>
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className={HEAD}>We build</h2>
              <ul className="mt-5 space-y-3">
                {ROOMS.filter((r) => r.slug !== "other").map((r) => (
                  <li key={r.slug}>
                    <button type="button" onClick={() => openStart({ room: r.slug })} aria-haspopup="dialog" className={`${LINK} text-left`}>
                      {r.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className={HEAD}>Talk to us</h2>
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
                <li className="pointer-events-none inline-flex items-center gap-2.5 text-[15.5px] text-cream/55">
                  <HiOutlineMapPin className="h-[18px] w-[18px] shrink-0 text-oak/70" aria-hidden="true" />
                  Los Angeles and nearby
                </li>
              </ul>
            </div>
          </div>

          <div className="pointer-events-none mt-16 flex flex-col gap-3 border-t border-cream/10 pt-7 text-[13.5px] text-cream/45 700:flex-row 700:justify-between">
            <p>
              © {new Date().getFullYear()} {BUSINESS.name}
            </p>
            <p>Built by Arman Manukyan</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
