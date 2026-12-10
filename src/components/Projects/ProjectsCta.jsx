"use client";

import { HiOutlinePhone } from "react-icons/hi2";
import { PiInstagramLogo } from "react-icons/pi";
import PillButton from "@/components/UI/PillButton";
import { EDGE, FRAME } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { BUSINESS, phoneDisplay, phoneHref } from "@/data/business";
import { ROOMS } from "@/data/start";

// The foot of the Projects pages: start yours (the choice dialog, with the
// job's room picked on a project's page), call, and Instagram, where new
// work goes up first (the user, 12-10: link it wherever it fits).
export default function ProjectsCta({ room = null, title }) {
  const { openStart } = useStartDialog();
  const known = ROOMS.some((r) => r.slug === room) ? room : null;
  const tel = phoneHref();
  return (
    <section className={`${EDGE} pb-3 550:pb-4 1080:pb-8`} aria-labelledby="cta-title">
      <div className={`${FRAME} rounded-[28px] bg-bark text-cream`}>
        <div className="grid gap-10 px-6 py-12 550:px-10 700:py-16 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:px-14 1440:px-[72px]">
          <div>
            <h2 id="cta-title" className="max-w-[16em] text-balance font-display text-[32px] font-light leading-[1.08] tracking-[-0.02em] 700:text-[44px] 1440:text-[52px]">
              {title}
            </h2>
            <p className="mt-4 max-w-[34em] text-pretty text-[16.5px] leading-relaxed text-cream/75 700:text-[17.5px]">
              Answer a few questions or draw your room in 3D. We come and measure for free, then draw it and price it with you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PillButton look="oak" onClick={() => openStart(known ? { room: known } : {})}>
                Plan my cabinets
              </PillButton>
              {tel && (
                <PillButton look="ghost" href={tel} icon={HiOutlinePhone}>
                  Call {phoneDisplay()}
                </PillButton>
              )}
            </div>
          </div>
          {BUSINESS.instagram && (
            <a
              href={BUSINESS.instagram}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-4 rounded-[20px] border border-cream/15 p-4 pr-6 transition-colors hover:border-cream/40 hover:bg-cream/[0.06] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 1080:max-w-[300px]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream/10 text-oak transition-colors group-hover:bg-oak group-hover:text-bark">
                <PiInstagramLogo className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-pretty text-[14.5px] leading-snug text-cream/70">New work goes up on Instagram first</span>
                <span className="mt-0.5 block font-display text-[16px] font-semibold text-cream">{BUSINESS.instagramHandle}</span>
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
