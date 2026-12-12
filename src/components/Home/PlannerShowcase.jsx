"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { PLANNER_SHOT } from "@/data/plannerShot";

// The 3D planner, on the homepage (12-11): the real thing, as screenshots of
// a kitchen drawn in it on a computer and on a phone (data/plannerShot.js),
// the computer's running off the window's right edge from 1080px, the
// phone's over its corner. Their estimate is the live one: worked out on the
// server from the kitchen's cabinets with the prices saved at /admin/prices
// (`estimate`) and set exactly where the planner shows it, in its own type,
// sized with the screenshot (container units). They slide in once, as the
// section comes into view.
export default function PlannerShowcase({ estimate }) {
  const root = useRef(null);
  // visible as served (no script, or already in view); hidden, then in, when it's below
  const [reveal, setReveal] = useState("idle");
  useEffect(() => {
    const el = root.current;
    if (el.getBoundingClientRect().top < innerHeight * 0.85) return;
    setReveal("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setReveal("in");
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { desktop, phone } = PLANNER_SHOT;
  return (
    <section ref={root} data-reveal={reveal} className="showcase relative isolate overflow-hidden bg-[#100c09] text-cream" aria-labelledby="planner-title">
      <div className={`${EDGE} py-20 700:py-28 1440:py-36`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-y-14 1080:grid-cols-[minmax(0,4.3fr)_minmax(0,7.7fr)] 1080:items-center 1080:gap-x-14 1440:gap-x-20">
            <div className="relative z-10 min-w-0">
              <h2
                id="planner-title"
                className="pointer-events-none max-w-[12em] text-balance font-display text-[34px] font-light leading-[1.05] tracking-[-0.025em] [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
              >
                Draw your room in 3D
              </h2>
              <p className="pointer-events-none mt-4 max-w-[29em] text-pretty text-[17px] leading-relaxed text-cream/75 700:mt-5 700:text-[18px]">
                Lay out your walls, windows and doors, add cabinets from more than 40 types, and watch the estimate change as you go. When it looks
                right, send it to us.
              </p>
              <div className="mt-8 700:mt-10">
                <PillButton href="/design" data-name="3D planner">
                  Open the 3D planner
                </PillButton>
              </div>
              <p className="pointer-events-none mt-5 text-[14.5px] text-cream/55">Free, in your browser, on a computer or a phone.</p>
            </div>

            {/* the computer's screen, the phone's over its corner */}
            <div className="relative min-w-0">
              <div className="showcase-desk relative mb-[46%] w-full 700:mb-[18%] 1080:mb-[13%] 1080:w-[118%]">
                <div className="@container relative overflow-hidden rounded-[12px] shadow-[0_50px_120px_-50px_rgb(0_0_0/0.9)] ring-1 ring-cream/10 1080:rounded-[16px]">
                  <Image
                    src={desktop.src}
                    width={desktop.width}
                    height={desktop.height}
                    alt={desktop.alt}
                    quality={90}
                    sizes="(min-width: 1840px) 1180px, (min-width: 1080px) 64vw, 92vw"
                    className="pointer-events-none block h-auto w-full"
                  />
                  {estimate && <DeskEstimate text={estimate.text} shot={desktop} />}
                </div>

                <div className="showcase-phone absolute right-[4%] top-[40%] w-[38%] 700:top-[36%] 700:w-[26%] 1080:left-[-7%] 1080:right-auto 1080:top-[46%] 1080:w-[21%]">
                  <div className="@container relative overflow-hidden rounded-[12%/5.5%] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-[5px] ring-[#2a2520] 700:ring-[6px]">
                    <Image
                      src={phone.src}
                      width={phone.width}
                      height={phone.height}
                      alt={phone.alt}
                      quality={90}
                      sizes="(min-width: 1080px) 18vw, (min-width: 700px) 26vw, 38vw"
                      className="pointer-events-none block h-auto w-full"
                    />
                    {estimate && <PhoneEstimate text={estimate.text} shot={phone} />}
                  </div>
                </div>
              </div>
              {estimate && <p className="sr-only">The planner&apos;s estimate for this kitchen: {estimate.text}.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// px in the screenshot's window, as a share of the screenshot's width
const unit = (shot) => (px) => `${(px / shot.view.w) * 100}cqw`;

// the bar's estimate button, as the planner draws it (Design/DesignApp)
function DeskEstimate({ text, shot }) {
  const u = unit(shot);
  const { at, view } = shot;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute flex flex-col items-start justify-center whitespace-nowrap border border-cream/20 leading-none"
      style={{ right: `${(1 - at.right / view.w) * 100}%`, top: `${(at.top / view.h) * 100}%`, height: `${(at.height / view.h) * 100}%`, paddingInline: u(14), borderRadius: u(14) }}
    >
      <span className="font-display font-semibold uppercase tracking-[0.2em] text-oak" style={{ fontSize: u(10) }}>
        Estimate
      </span>
      <span className="font-semibold tabular-nums text-cream" style={{ fontSize: u(15), marginTop: u(4) }}>
        {text}
      </span>
    </span>
  );
}

// the phone's strip under the bar
function PhoneEstimate({ text, shot }) {
  const u = unit(shot);
  const { at, view } = shot;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute flex items-center whitespace-nowrap text-cream"
      style={{ left: `${(at.left / view.w) * 100}%`, top: `${(at.top / view.h) * 100}%`, height: `${(at.height / view.h) * 100}%`, gap: u(10) }}
    >
      <span className="font-display font-semibold uppercase tracking-[0.2em] text-oak" style={{ fontSize: u(10.5) }}>
        Estimate
      </span>
      <span className="font-semibold tabular-nums" style={{ fontSize: u(15) }}>
        {text}
      </span>
    </span>
  );
}
