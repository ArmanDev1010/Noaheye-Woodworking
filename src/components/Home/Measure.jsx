"use client";

import Link from "next/link";
import { useState } from "react";
import { FaInstagram } from "react-icons/fa6";
import { HiArrowRight, HiCheck } from "react-icons/hi2";
import RequestForm from "@/components/Request/RequestForm";
import Thanks from "@/components/Request/Thanks";
import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";
import { BUSINESS } from "@/data/business";

const POINTS = ["We come measure the room", "There's no charge for it", "Then you get final drawings and a price"];

// The free measure form on the page (the dialog's, RequestForm), with the
// way into the designer beside it.
export default function Measure() {
  const [sent, setSent] = useState(null);

  return (
    <section id="measure" className={`${SECTION} overflow-clip bg-coal text-white`}>
      <div className={`${WRAP} grid gap-12 1080:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] 1080:gap-16`}>
        <Reveal>
          <SectionLabel n="06" dark>
            Free measure
          </SectionLabel>
          <H2>Book a free measure.</H2>
          <Lede dark>Tell us about your room and we&apos;ll call you to set a time.</Lede>
          <ul className="mt-8 grid gap-3.5">
            {POINTS.map((p) => (
              <li key={p} className="pointer-events-none flex items-center gap-3 text-[16.5px] font-medium text-white/85">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red text-white">
                  <HiCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <Link
            href="/design"
            className="group mt-10 flex items-center justify-between gap-4 rounded-[18px] border border-white/12 p-5 transition-colors hover:border-white/40 hover:bg-white/[0.04] 550:p-6"
          >
            <span>
              <span className="block font-head text-[18px] font-bold">Rather draw it first?</span>
              <span className="mt-1 block text-[15.5px] leading-relaxed text-white/60">
                Lay it out in the 3D designer, then send it to us in one tap.
              </span>
            </span>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red text-white">
              <HiArrowRight className="h-5 w-5 transition-transform group-hover:[transform:translateX(2px)]" aria-hidden="true" />
            </span>
          </Link>

          <a
            href={BUSINESS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-[15.5px] font-medium text-white/65 hover:text-white"
          >
            <FaInstagram className="h-[18px] w-[18px]" aria-hidden="true" />
            See our work on Instagram, {BUSINESS.instagramHandle}
          </a>
        </Reveal>

        <Reveal delay={100} className="rounded-[24px] border border-white/10 bg-char p-5 550:p-8 1080:p-10">
          {sent ? (
            <Thanks dark name={sent.name} onDone={() => setSent(null)} doneLabel="Send another request" />
          ) : (
            <RequestForm dark onSent={setSent} />
          )}
        </Reveal>
      </div>
    </section>
  );
}
