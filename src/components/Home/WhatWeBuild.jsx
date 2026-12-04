import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import BuildIcon from "@/components/UI/BuildIcon";
import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";
import { BUILDS } from "@/data/builds";

// The six builds from Tigran's page, each card a way into the designer on
// that kind of room (its cabinets in the designer's strip).
export default function WhatWeBuild() {
  return (
    <section id="build" className={`${SECTION} bg-paper`}>
      <div className={WRAP}>
        <Reveal className="grid gap-2 1080:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] 1080:items-end 1080:gap-16">
          <div>
            <SectionLabel n="01">What we build</SectionLabel>
            <H2>Cabinets for every room, made to fit.</H2>
          </div>
          <Lede className="1080:mb-1">
            Pick a room to start the designer on it, with the cabinets that room needs. Or book a free measure and we&apos;ll
            plan it with you.
          </Lede>
        </Reveal>

        <ul className="mt-12 grid gap-4 550:grid-cols-2 1080:mt-16 1080:grid-cols-3 1080:gap-5">
          {BUILDS.map((b, i) => (
            <Reveal as="li" key={b.slug} delay={(i % 3) * 80}>
              <Link
                href={`/design?room=${b.room}`}
                className="group flex h-full flex-col rounded-[20px] border border-hair bg-white p-6 transition-[border-color,box-shadow] duration-300 hover:border-ink hover:shadow-[0_24px_50px_-30px_rgb(20_20_20/0.45)] 1080:p-8"
              >
                <span className="pointer-events-none flex items-start justify-between">
                  <BuildIcon slug={b.slug} className="h-12 w-12 text-ink 1080:h-14 1080:w-14" />
                  <span className="font-cond text-[14px] font-semibold tracking-[0.12em] text-soft/70">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <h3 className="pointer-events-none mt-7 font-head text-[21px] font-bold 1080:text-[23px]">{b.name}</h3>
                <p className="pointer-events-none mt-2 text-[16px] leading-relaxed text-soft">{b.text}</p>
                <span className="pointer-events-none mt-auto inline-flex items-center gap-2 pt-7 text-[15.5px] font-semibold text-red">
                  Design yours in 3D
                  <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:[transform:translateX(4px)]" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
