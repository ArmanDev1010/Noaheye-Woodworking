"use client";

import Image from "next/image";
import { useRef } from "react";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { JOBS } from "@/data/jobs";
import { PHOTO } from "./scene/scene";
import { useKitchenScene } from "./scene/useKitchenScene";

const FACTS = [
  {
    id: "years",
    text: (
      <>
        <strong>12 years</strong> in the trade
      </>
    ),
  },
  {
    id: "cnc",
    text: (
      <>
        Cut on <strong>our own CNC</strong>
      </>
    ),
  },
  {
    id: "measure",
    text: (
      <>
        <strong>Free</strong> in-home measure
      </>
    ),
  },
];

// what the picture shows, step by step, as it plays (scene.js STEP_BOUNDS)
const STEPS = ["Drawn", "Cut", "Built", "Installed"];
const JOB = JOBS.find((j) => j.src === PHOTO.src);

function Steps({ className = "" }) {
  return (
    <ol data-steps aria-hidden="true" className={`pointer-events-none gap-x-5 font-display text-[11px] font-semibold uppercase tracking-[0.16em] 1440:text-[12px] ${className}`}>
      {STEPS.map((step, i) => (
        <li key={step} className="hero-step">
          <span className="mr-1.5 text-oak">{String(i + 1).padStart(2, "0")}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}

// The homepage's opening (12-05, round 4; the user: the framed photos were
// "again some gimmicky AI thing… a full background with animations"; then
// "we can do 3d but I also want to see real images… from those it can turn
// into a real image from our projects", short as LeTara's and Vista's, and
// "people can see the progress"). One of his kitchens is made in front of
// you, drawn, cut and built (scene/scene.js), and then it's his photo of
// it, from the same place. The steps under it say where it's got to. The
// picture is the right of the hero on a wide window (from 1080px and 5:4,
// the `beside` variant), the top of it otherwise; the words are the ones
// the user kept from round 3.
export default function Hero() {
  const { openStart } = useStartDialog();
  const sectionRef = useRef(null);
  const zoomRef = useRef(null);
  const photoRef = useRef(null);
  const renderRef = useRef(null);
  const linesRef = useRef(null);
  useKitchenScene({ sectionRef, zoomRef, photoRef, renderRef, linesRef });

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative isolate flex min-h-[calc(100*var(--svh))] flex-col overflow-hidden bg-[#100c09] text-cream beside:h-[calc(100*var(--svh))] beside:min-h-[620px]"
    >
      {/* the picture, its edge fading into the dark */}
      <div className="hero-stage pointer-events-none absolute inset-x-0 top-0 h-[max(360px,calc(58*var(--svh)))] 700:h-[max(440px,calc(60*var(--svh)))] beside:left-[42%] beside:h-full">
        <div ref={zoomRef} className="absolute inset-0 will-change-transform">
          <Image
            ref={photoRef}
            src={PHOTO.src}
            alt={JOB?.alt ?? ""}
            fill
            priority
            sizes="(min-width: 1080px) 58vw, 100vw"
            className="hero-photo object-cover"
            style={{ opacity: 0, objectPosition: "50% 50%" }}
          />
          <canvas ref={renderRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
          <canvas ref={linesRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        </div>
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.hero-photo{opacity:1!important}</style>" }} />
      {/* shade for the words: across their foot, and beside the picture from the left */}
      <div aria-hidden="true" className="hero-shade pointer-events-none absolute inset-0" />

      <div className="relative z-10 mt-auto pt-[max(300px,calc(46*var(--svh)))] 700:pt-[max(380px,calc(50*var(--svh)))] beside:pt-[120px]">
        <div className={EDGE}>
          <div className={WRAP}>
            {/* the headline sized to its column: two lines from 700px, "in
                Los Angeles" the second; three on a phone */}
            <div className="@container 1080:max-w-[min(860px,52vw)]">
              <Steps className="mb-6 flex beside:hidden" />
              <h1 className="font-display text-[length:min(12.4cqi,60px)] font-light leading-[0.98] tracking-[-0.035em] 700:text-[length:clamp(40px,min(7.9cqi,calc(10*var(--vh))),88px)]">
                <span className="hero-mask">
                  <span className="hero-line" style={{ "--d": "200ms" }}>
                    Custom cabinets
                    <br className="700:hidden" /> &amp; closets
                  </span>
                </span>
                <span className="hero-mask">
                  <span className="hero-line" style={{ "--d": "300ms" }}>
                    in <em className="font-normal italic tracking-[-0.025em] text-oak">Los Angeles</em>
                  </span>
                </span>
              </h1>
              <p
                className="hero-rise pointer-events-none mt-6 max-w-[34em] text-[17px] leading-relaxed text-cream/80 700:mt-7 1440:text-[19px]"
                style={{ "--d": "480ms" }}
              >
                Kitchen cabinets, closets, vanities and built-ins, made to measure. We draw them for your room, cut them on our own CNC
                and build them in our shop.
              </p>
              <div className="hero-rise mt-8 flex flex-wrap gap-3 max-550:flex-col 700:mt-10" style={{ "--d": "600ms" }}>
                <PillButton shine onClick={() => openStart({ path: "questions" })} aria-haspopup="dialog" className="max-550:justify-between">
                  Plan my cabinets
                </PillButton>
                <PillButton look="ghost" href="/design" className="max-550:justify-between">
                  Design my room in 3D
                </PillButton>
              </div>
            </div>
          </div>
        </div>

        <div className={`${EDGE} mt-10 700:mt-14`}>
          <div className={WRAP}>
            <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-cream/15 py-6">
              <ul
                className="hero-rise pointer-events-none flex flex-wrap gap-x-10 gap-y-3 text-[15px] text-cream/70 700:text-[16px] 1440:text-[17px] [&_strong]:font-semibold [&_strong]:text-cream"
                style={{ "--d": "720ms" }}
              >
                {FACTS.map((f) => (
                  <li key={f.id} className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-oak" />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
              <Steps className="hidden beside:flex" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
