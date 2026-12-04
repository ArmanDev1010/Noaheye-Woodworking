"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FaInstagram } from "react-icons/fa6";
import { HiArrowRight } from "react-icons/hi2";
import Wordmark from "@/components/UI/Wordmark";
import { useRequest } from "@/context/RequestContext";
import { BUSINESS } from "@/data/business";
import { NAV_LINKS } from "@/data/navigation";

// One dark bar across the top, the designer's own near-black, on every page:
// the wordmark, the sections, Instagram, the free measure, and the red
// "Start designing". Under 1080px the sections go in a full-screen menu.
export default function Navbar() {
  const { menuOpen, setMenuOpen, openRequest } = useRequest();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    const onWide = () => window.innerWidth >= 1080 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onWide);
    };
  }, [menuOpen, setMenuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-[100]">
      <div className="border-b border-white/10 bg-coal/92 text-white backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 700:px-8 1080:h-[72px]">
          <Link href="/" onClick={close} className="shrink-0 rounded-md" aria-label={`${BUSINESS.name}, home`}>
            <Wordmark size={21} />
          </Link>

          <ul className="ml-auto hidden items-center gap-1 1080:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-[10px] px-3.5 py-2 text-[15px] font-medium text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-2 1080:ml-3">
            <a
              href={BUSINESS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram, ${BUSINESS.instagramHandle} (opens in a new tab)`}
              className="hidden h-[42px] w-[42px] place-items-center rounded-[10px] text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white 700:grid"
            >
              <FaInstagram className="h-[19px] w-[19px]" aria-hidden="true" />
            </a>
            <button type="button" onClick={() => openRequest()} className="btn btn-sm btn-line-dark hidden 800:inline-flex">
              Free measure
            </button>
            <Link href="/design" onClick={close} className="btn btn-sm btn-red">
              <span className="550:hidden">Design in 3D</span>
              <span className="hidden 550:inline">Start designing</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="phone-menu"
              aria-label={menuOpen ? "Close the menu" : "Open the menu"}
              className="-mr-2 grid h-11 w-11 place-items-center rounded-[10px] transition-colors hover:bg-white/[0.07] 1080:hidden"
            >
              {/* lines 2px on whole pixels (LeTara's lesson: half pixels blur) */}
              <span aria-hidden="true" className="relative block h-[14px] w-[22px]">
                <span className={`absolute left-0 top-0 h-[2px] w-full bg-white transition-transform duration-300 ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`} />
                <span className={`absolute left-0 top-[6px] h-[2px] w-full bg-white transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 top-[12px] h-[2px] w-full bg-white transition-transform duration-300 ${menuOpen ? "-translate-y-[6px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </nav>
      </div>

      {menuOpen && (
        <div id="phone-menu" className="menu-panel fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-coal text-white 1080:hidden">
          <div className="mx-auto flex min-h-full max-w-[640px] flex-col px-5 pb-10 pt-6 700:px-8">
            <ul className="border-t border-white/10">
              {NAV_LINKS.map((l, i) => (
                <li key={l.href} style={{ "--i": i }} className="border-b border-white/10">
                  <a href={l.href} onClick={close} className="flex items-center justify-between py-5 font-head text-[26px] font-extrabold">
                    {l.label}
                    <HiArrowRight className="h-5 w-5 text-white/40" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-auto grid gap-3 pt-10">
              <li style={{ "--i": 4 }}>
                <Link href="/design" onClick={close} className="btn btn-red w-full">
                  Start designing in 3D
                </Link>
              </li>
              <li style={{ "--i": 5 }}>
                <button type="button" onClick={() => openRequest()} className="btn btn-line-dark w-full">
                  Book a free measure
                </button>
              </li>
              <li style={{ "--i": 6 }}>
                <a
                  href={BUSINESS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 text-[15px] font-medium text-white/70 hover:text-white"
                >
                  <FaInstagram className="h-[18px] w-[18px]" aria-hidden="true" />
                  {BUSINESS.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
