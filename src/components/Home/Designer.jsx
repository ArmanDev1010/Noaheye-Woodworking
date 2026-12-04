"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";

// What the designer does, in its three views (Tigran's own tool: the plan,
// the wall from the front, the 3D), each a tab beside its screen.
const TABS = [
  {
    key: "plan",
    title: "Draw your walls",
    text: "Drag out each wall and type its length, fractions and all. Add windows, doors, an island, even a soffit.",
    img: "/images/designer/plan.png",
    alt: "The designer's plan: walls with their lengths and the cabinets from above",
  },
  {
    key: "wall",
    title: "Place your cabinets",
    text: "More than 40 cabinet types, plus panels, fillers and appliances, all at real sizes. Frameless with pulls, or handleless Gola.",
    img: "/images/designer/wall.png",
    alt: "The designer's wall view: cabinets, a fridge and a window from the front, with measurements",
  },
  {
    key: "3d",
    title: "See it in 3D",
    text: "Turn the room around, take the doors off to look inside, and switch on a realistic render.",
    img: "/images/designer/3d.png",
    alt: "The designer's 3D view of the kitchen, rendered",
  },
];

export default function Designer() {
  const [active, setActive] = useState(0);
  const uid = useId();

  return (
    <section id="designer" className={`${SECTION} overflow-clip bg-coal text-white`}>
      <div className={WRAP}>
        {/* the words, the screen, the tabs: on a phone in that order (the
            screen right above the tabs that change it); from 1080px the
            screen stands beside the words and the tabs */}
        <div className="grid gap-x-14 gap-y-10 1080:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] 1080:grid-rows-[auto_1fr]">
          <Reveal className="1080:col-start-1 1080:row-start-1">
            <SectionLabel n="02" dark>
              The 3D designer
            </SectionLabel>
            <H2>Your room. Your layout. In 3D.</H2>
            <Lede dark>Our cabinet designer, free for you on your phone or computer, with nothing to sign up for.</Lede>
          </Reveal>

          <Reveal delay={120} className="1080:col-start-2 1080:row-span-2 1080:row-start-1 1080:self-center">
            <div
              id={`${uid}-panel`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${active}`}
              className="relative rounded-[18px] border border-white/10 bg-[#1c1c1c] p-[6px]"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-[#e9e9eb]">
                {TABS.map((t, i) => (
                  <Image
                    key={t.key}
                    src={t.img}
                    alt={i === active ? t.alt : ""}
                    aria-hidden={i !== active}
                    fill
                    sizes="(min-width: 1080px) 700px, 100vw"
                    className={`object-cover object-top transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
                  />
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal className="1080:col-start-1 1080:row-start-2">
            <div role="tablist" aria-label="What the designer does" className="grid gap-2 1080:-mt-1">
              {TABS.map((t, i) => {
                const on = i === active;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${i}`}
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    onClick={() => setActive(i)}
                    className={`relative rounded-[14px] border px-5 py-4 text-left transition-colors ${
                      on ? "border-white/15 bg-white/[0.06]" : "border-transparent hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-4 left-0 top-4 w-[3px] rounded-full bg-red-hot transition-opacity ${on ? "opacity-100" : "opacity-0"}`}
                    />
                    <span className="flex items-baseline gap-4">
                      <span className={`font-cond text-[15px] font-semibold ${on ? "text-red-bright" : "text-white/40"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={`font-head text-[19px] font-bold ${on ? "text-white" : "text-white/70"}`}>{t.title}</span>
                    </span>
                    <span className="faq-body" data-open={on}>
                      <span className="overflow-hidden">
                        <span className="block pb-1 pl-[34px] pt-2 text-[16px] leading-relaxed text-white/65">{t.text}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-9 flex flex-col gap-3 550:flex-row 550:items-center">
              <Link href="/design" className="btn btn-red group">
                Start designing
                <HiArrowRight className="h-5 w-5 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
              </Link>
              <p className="pointer-events-none font-cond text-[14px] font-medium tracking-[0.06em] text-white/45 550:ml-3">
                It saves as you go, on your device.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
