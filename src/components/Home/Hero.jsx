import Image from "next/image";
import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import RequestButton from "@/components/Request/RequestButton";
import { BUSINESS } from "@/data/business";

// The designer's own screens of one kitchen (taken from Tigran's designer:
// the same tool the visitor gets), the 3D render first.
const VIEWS = [
  {
    src: "/images/designer/3d.png",
    caption: "See it in 3D, rendered",
    alt: "The 3D designer showing a kitchen with an island, rendered with wood floors and stone counters",
  },
  {
    src: "/images/designer/plan.png",
    caption: "Draw the plan, every size on it",
    alt: "The designer's plan view: the kitchen's walls with their lengths and each cabinet from above",
  },
  {
    src: "/images/designer/wall.png",
    caption: "Lay out each wall from the front",
    alt: "The designer's wall view: one wall's cabinets, fridge and window from the front, with measurements",
  },
];

// Tigran's own four, from his welcome page.
const FACTS = [
  { big: String(BUSINESS.yearsExperience), small: "years experience" },
  { big: "CNC", small: "our own shop" },
  { big: "3D", small: "before we build" },
  { big: "Free", small: "measure" },
];

// The hero: the words on the left, the designer on a screen on the right
// (above them on a phone), cycling through its three views. A screen tall
// from 1080px (in --svh, held steady: StableViewport).
export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-coal text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_80%_42%,rgb(200_40_46/0.17),transparent_72%)]"
      />
      <div className="relative mx-auto grid max-w-[1360px] items-center gap-14 px-4 pb-20 pt-28 700:px-8 1080:min-h-[calc(100*var(--svh))] 1080:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] 1080:gap-12 1080:pb-16 1440:gap-20">
        <div>
          <p className="rise pointer-events-none flex items-center gap-3 font-cond text-[14px] font-semibold uppercase tracking-[0.26em] text-white/65">
            <span aria-hidden="true" className="dim h-[9px] w-8 text-red-hot" />
            Custom cabinets
          </p>
          <h1
            className="rise pointer-events-none mt-6 font-head text-[40px] font-extrabold leading-[1.02] tracking-[-0.02em] 400:text-[44px] 550:text-[52px] 700:text-[62px] 1080:text-[50px] 1280:text-[58px] 1440:text-[62px]"
            style={{ "--d": "80ms" }}
          >
            Design your cabinets.
            {/* the promise stays on one line (sized to fit its column at each width) */}
            <span className="block text-red-hot 550:whitespace-nowrap">See them in 3D.</span>
          </h1>
          <p
            className="rise pointer-events-none mt-6 max-w-[31em] text-[18px] leading-relaxed text-white/72 1080:text-[19px]"
            style={{ "--d": "160ms" }}
          >
            Draw your room, place your cabinets and turn it around in 3D, right in your browser. Then we come measure for
            free and build it in our own shop.
          </p>
          <div className="rise mt-9 flex flex-col gap-3 550:flex-row" style={{ "--d": "240ms" }}>
            <Link href="/design" className="btn btn-red group">
              Start designing
              <HiArrowRight className="h-5 w-5 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
            </Link>
            <RequestButton className="btn btn-line-dark" />
          </div>
          <p className="rise pointer-events-none mt-4 font-cond text-[14px] font-medium tracking-[0.06em] text-white/45" style={{ "--d": "300ms" }}>
            Free · No sign-up · On your phone or computer
          </p>

          <dl className="rise mt-12 grid grid-cols-2 gap-y-6 border-t border-white/10 pt-7 550:grid-cols-4" style={{ "--d": "380ms" }}>
            {FACTS.map((f) => (
              <div key={f.small} className="pointer-events-none border-l border-white/12 pl-4">
                <dt className="sr-only">{f.small}</dt>
                <dd>
                  <span className="block font-head text-[26px] font-extrabold leading-none 1080:text-[28px]">{f.big}</span>
                  <span className="mt-2 block font-cond text-[13px] font-semibold uppercase tracking-[0.14em] text-white/55">{f.small}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rise view-cycle relative" style={{ "--d": "200ms" }}>
          {/* the example kitchen's back wall, as a dimension over the screen */}
          <div aria-hidden="true" className="mb-3 flex items-center gap-3 px-1 text-white/40">
            <span className="hero-dim dim-start h-[10px] flex-1 origin-left" />
            <span className="font-cond text-[14px] font-semibold tracking-[0.08em]">168″</span>
            <span className="hero-dim dim-end h-[10px] flex-1 origin-right" />
          </div>

          <div className="relative rounded-[18px] border border-white/10 bg-[#1c1c1c] p-[6px] shadow-[0_60px_120px_-50px_rgb(0_0_0/0.95)]">
            <div aria-hidden="true" className="flex h-8 items-center gap-1.5 px-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="ml-3 flex h-[22px] min-w-0 flex-1 items-center truncate rounded-md bg-white/[0.06] px-3 font-cond text-[12.5px] tracking-[0.05em] text-white/45">
                {BUSINESS.wordmark} · Room designer
              </span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-[#e9e9eb]">
              {/* the first view last, so it's on top as the loop starts */}
              {VIEWS.map((v, i) => ({ ...v, i }))
                .reverse()
                .map((v) => (
                  <Image
                    key={v.src}
                    src={v.src}
                    alt={v.alt}
                    fill
                    priority={v.i === 0}
                    sizes="(min-width: 1440px) 760px, (min-width: 1080px) 56vw, 100vw"
                    className="view object-cover object-top"
                    style={{ "--i": v.i }}
                  />
                ))}
            </div>
          </div>

          <div aria-hidden="true" className="relative mt-4 h-6">
            {VIEWS.map((v, i) => ({ ...v, i }))
              .reverse()
              .map((v) => (
                <p
                  key={v.caption}
                  className="view pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center gap-2.5 font-cond text-[15px] font-semibold tracking-[0.06em] text-white/70"
                  style={{ "--i": v.i }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-red-hot" />
                  {v.caption}
                </p>
              ))}
          </div>

          {/* the same designer on a phone */}
          <div className="absolute -bottom-6 -left-12 hidden w-[150px] rounded-[26px] border-[5px] border-[#1c1c1c] bg-[#1c1c1c] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95)] 1280:block 1440:w-[168px]">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[21px] bg-[#e9e9eb]">
              <Image
                src="/images/designer/phone.png"
                alt="The designer on a phone: the same kitchen in 3D"
                fill
                sizes="170px"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
