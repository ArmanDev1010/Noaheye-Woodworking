"use client";

import Image from "next/image";
import { useRef } from "react";
import { HiOutlinePhone } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import RollingWord from "@/components/UI/RollingWord";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { BUSINESS, phoneDisplay, phoneHref } from "@/data/business";
import { JOBS } from "@/data/jobs";
import { PHOTO } from "./scene/scene";
import { useKitchenScene } from "./scene/useKitchenScene";

// the rooms the title rolls through (12-18, the user: "Cabinets & Closets
// built for {kitchens, closets…}", as the HB Links about section's)
const ROOMS = ["kitchens", "bathrooms", "bedrooms", "laundry rooms", "home offices", "living rooms"];

// the jobs he has finished first (12-21, the user: "In the Home Page Hero,
// lets include that 60+ projects completed"), the same figure as /projects
const FACTS = [
  {
    id: "projects",
    label: "Projects",
    value: `${BUSINESS.projectsDone} completed`,
    text: (
      <>
        <strong>{BUSINESS.projectsDone}</strong> projects completed
      </>
    ),
  },
  {
    id: "years",
    label: "In the trade",
    value: "12 years",
    text: (
      <>
        <strong>12 years</strong> in the trade
      </>
    ),
  },
  {
    id: "cnc",
    label: "Cutting",
    value: "Our own CNC",
    text: (
      <>
        Cut on <strong>our own CNC</strong>
      </>
    ),
  },
  {
    id: "measure",
    label: "Measure",
    value: "Free, at home",
    text: (
      <>
        <strong>Free</strong> in-home measure
      </>
    ),
  },
];

const JOB = JOBS.find((j) => j.id === "white-charcoal");

// The photo's width on the page: it covers its frame (object-fit: cover), so
// a landscape photo in a tall frame is as wide as the frame is tall x 4/3.
// A phone asks for less than its screen's density would (2048 px rather
// than 3840: 285 KB, not 741), the hero's words and shade being over most
// of it.
const SIZES = "(min-width: 1080px) and (min-aspect-ratio: 5/4) max(min(80vw, 1320px), 134vh), (max-width: 699px) 80vh, max(100vw, 134vh)";

// The homepage's opening (12-05, round 4; the user: the framed photos were
// "again some gimmicky AI thing… a full background with animations"; then
// "we can do 3d but I also want to see real images… from those it can turn
// into a real image from our projects", short as LeTara's and Vista's, and
// "people can see the progress"). One of his kitchens is made in front of
// you, drawn, cut and built (scene/scene.js), and then it's his photo of
// it, from the same place (since 12-10 the white and charcoal kitchen with
// the island, from his own photos). Laid out as Vista's hero (round 5, the
// user): on a wide window (from 1080px and 5:4, the `beside` variant) the
// picture takes the right of the hero, up to 1320px, its edge fading into
// the dark over a short way, the words over its left;
// otherwise it's the whole hero. The words wait for the play to near its end
// (useKitchenScene, globals.css). The words are the ones the user kept.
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
      {/* the picture, its edge fading into the dark beside the words */}
      <div className="hero-stage pointer-events-none absolute inset-0 beside:left-auto beside:w-[min(80%,1320px)]">
        <div ref={zoomRef} className="absolute inset-0 will-change-transform">
          <Image
            ref={photoRef}
            src={PHOTO.src}
            alt={JOB?.alt ?? ""}
            fill
            priority
            quality={90}
            sizes={SIZES}
            className="hero-photo object-cover"
            style={{ opacity: 0, objectPosition: "50% 50%" }}
          />
          <canvas ref={renderRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
          <canvas ref={linesRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        </div>
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.hero-photo{opacity:1!important}.hero-copy .hero-line,.hero-copy .hero-rise{animation-play-state:running!important}.hero-copy{pointer-events:auto!important}</style>" }} />
      {/* shade for the words, as Vista's: up from their foot, in from the left */}
      <div aria-hidden="true" className="hero-shade pointer-events-none absolute inset-0" />

      <div className="hero-copy relative z-10 mt-auto pt-[120px]">
        <div className={EDGE}>
          <div className={WRAP}>
            {/* the headline sized to its column: "Cabinets & closets" over
                "built for" and the room rolling by, on a phone too (12-19,
                the user: "I dont like thats its 3 rows. Figure out a way to
                make it 2"; there it's sized so "built for laundry rooms",
                the longest, fits the width: about as large as the three rows
                were). Readers get the sentence whole (the rolling word is
                for the eye) */}
            <div className="@container 1080:max-w-[min(860px,52vw)]">
              <h1 className="pointer-events-none font-title text-[length:min(10.2cqi,47px)] font-[420] leading-[1.04] tracking-[-0.02em] 700:text-[length:clamp(40px,min(8cqi,calc(10*var(--vh))),88px)]">
                <span className="sr-only">Cabinets &amp; closets built for kitchens, bathrooms, bedrooms, laundry rooms, home offices and living rooms</span>
                <span aria-hidden="true">
                  <span className="hero-mask">
                    <span className="hero-line" style={{ "--d": "200ms" }}>
                      Cabinets &amp; closets
                    </span>
                  </span>
                  <span className="hero-mask">
                    <span className="hero-line" style={{ "--d": "300ms" }}>
                      built for{" "}
                      <RollingWord words={ROOMS} waitFor="[data-words]" className="italic tracking-[-0.01em] text-oak" />
                    </span>
                  </span>
                </span>
              </h1>
              <p
                className="hero-rise pointer-events-none mt-4 max-w-[34em] text-[15.5px] leading-[1.6] text-cream/80 700:mt-7 700:text-[17px] 1440:text-[19px]"
                style={{ "--d": "480ms" }}
              >
                Custom cabinets and closets built in Los Angeles. We draw them for your room, cut them on our own CNC, build them in our shop and
                install them.
              </p>
              {/* the choice (questions or the 3D planner), then the phone, as
                  LeTara's hero (the user, 12-06) */}
              <div className="hero-rise mt-6 flex flex-wrap gap-3 max-550:flex-col 700:mt-10" style={{ "--d": "600ms" }} data-hero-cta data-cta-label="Plan my cabinets">
                <PillButton shine center="phone" onClick={() => openStart()} aria-haspopup="dialog">
                  Plan my cabinets
                </PillButton>
                {phoneHref() && (
                  <PillButton look="ghost" center="phone" href={phoneHref()} icon={HiOutlinePhone}>
                    Call <span className="tabular-nums">{phoneDisplay()}</span>
                  </PillButton>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* four facts: on a phone two by two, a label over each value, as
            the room pages' heroes (12-21, the user: "I dont like how those 4
            facts are layed out", a centred column of four); from 550 the
            sentences, two by two to 1079px, one row from 1080 */}
        <div className={`${EDGE} mt-7 700:mt-14`}>
          <div className={WRAP}>
            <ul
              className="hero-rise pointer-events-none grid justify-center gap-x-9 gap-y-2 max-550:hidden border-t border-cream/15 pb-5 pt-4 text-[14.5px] text-cream/75 550:grid-cols-[auto_auto] 700:justify-start 1080:flex 1080:flex-wrap 700:pb-6 700:pt-5 700:text-[15.5px] 1440:gap-x-10 1440:text-[16.5px] [&_strong]:font-semibold [&_strong]:text-cream"
              style={{ "--d": "720ms" }}
            >
              {FACTS.map((f) => (
                <li key={f.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-oak 1440:h-[7px] 1440:w-[7px]" />
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>
            <dl
              className="hero-rise pointer-events-none grid grid-cols-2 gap-x-8 gap-y-4 border-t border-cream/15 pb-5 pt-4 550:hidden"
              style={{ "--d": "720ms" }}
            >
              {FACTS.map((f) => (
                <div key={f.id} className="min-w-0">
                  <dt className="font-display text-[10.5px] font-semibold uppercase tracking-[0.18em] text-cream/55">{f.label}</dt>
                  <dd className="mt-1 font-display text-[15px] font-normal leading-tight text-cream">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
