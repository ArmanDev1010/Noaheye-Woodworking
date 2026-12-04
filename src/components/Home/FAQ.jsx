"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { HiPlus } from "react-icons/hi2";
import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";
import { useRequest } from "@/context/RequestContext";
import { FAQS } from "@/data/faq";

// An answer's `{{words}}` become a button that opens the free measure form.
function Answer({ text }) {
  const { openRequest } = useRequest();
  return text.split(/\{\{(.+?)\}\}/).map((part, i) =>
    i % 2 ? (
      <button
        key={i}
        type="button"
        onClick={() => openRequest()}
        className="pointer-events-auto font-semibold text-red underline decoration-red/40 underline-offset-4 hover:decoration-red"
      >
        {part}
      </button>
    ) : (
      part
    ),
  );
}

// The questions, numbered, opening one at a time, all closed at first
// (LeTara's pattern); the heading and the ways to ask held on the left.
export default function FAQ() {
  const [open, setOpen] = useState(-1);
  const { openRequest } = useRequest();
  const uid = useId();

  return (
    <section id="faq" className={`${SECTION} bg-paper`}>
      <div className={`${WRAP} grid gap-12 1080:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] 1080:gap-16`}>
        <Reveal className="1080:sticky 1080:top-32 1080:self-start">
          <SectionLabel n="05">Questions</SectionLabel>
          <H2>Good to know.</H2>
          <Lede>Something else on your mind? Book a free measure and ask us in person, or try the designer first.</Lede>
          <div className="mt-8 flex flex-col gap-3 550:flex-row">
            <button type="button" onClick={() => openRequest()} className="btn btn-red">
              Book a free measure
            </button>
            <Link href="/design" className="btn btn-line">
              Try the designer
            </Link>
          </div>
        </Reveal>

        <Reveal as="ul" delay={100} className="border-t border-hair">
          {FAQS.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q} className="border-b border-hair">
                <h3>
                  <button
                    type="button"
                    id={`${uid}-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`${uid}-a-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                    className="group flex w-full items-center gap-4 py-6 text-left 700:gap-6"
                  >
                    <span className="w-7 shrink-0 font-cond text-[15px] font-semibold tracking-[0.08em] text-red">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-head text-[17px] font-bold leading-snug 700:text-[19px]">{f.q}</span>
                    <span
                      aria-hidden="true"
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-300 ${
                        on ? "rotate-45 border-ink bg-ink text-white" : "border-hair text-ink group-hover:border-ink"
                      }`}
                    >
                      <HiPlus className="h-4 w-4" />
                    </span>
                  </button>
                </h3>
                <div id={`${uid}-a-${i}`} role="region" aria-labelledby={`${uid}-q-${i}`} className="faq-body" data-open={on} inert={!on}>
                  <div className="overflow-hidden">
                    <p className="pointer-events-none pb-7 pl-11 pr-12 text-[16.5px] leading-relaxed text-soft 700:pl-[52px]">
                      <Answer text={f.a} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
