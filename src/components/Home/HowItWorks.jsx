import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";
import { STEPS } from "@/data/steps";

// The five steps as the parts of one dimension string, the way a cabinet
// drawing measures a wall: the line draws on, then its ticks. Across from
// 1080px; down the left on a phone.
export default function HowItWorks() {
  return (
    <section id="how" className={`${SECTION} bg-paper`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="03">How it works</SectionLabel>
          <H2>From your sketch to our shop.</H2>
          <Lede>Start in the designer, or skip it and book a measure. Either way, nothing is built until it&apos;s measured and you&apos;ve seen it.</Lede>
        </Reveal>

        <Reveal className="relative mt-14 pl-10 1080:mt-20 1080:pl-0">
          {/* the dimension line: down the left on a phone, across from 1080px */}
          <span
            aria-hidden="true"
            className="chain-line absolute bottom-2 left-[7px] top-2 w-px bg-ink/30 1080:bottom-auto 1080:left-0 1080:right-0 1080:top-[42px] 1080:h-px 1080:w-auto"
          />
          <ol className="grid gap-10 1080:grid-cols-5 1080:gap-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative 1080:pr-7">
              <span
                aria-hidden="true"
                style={{ "--i": i }}
                className="chain-tick absolute -left-[39px] top-[11px] h-px w-[15px] bg-ink/45 1080:left-0 1080:top-[35px] 1080:h-[15px] 1080:w-px"
              />
              {i === STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  style={{ "--i": i + 1 }}
                  className="chain-tick absolute right-0 top-[35px] hidden h-[15px] w-px bg-ink/45 1080:block"
                />
              )}
              <span className="pointer-events-none block font-cond text-[15px] font-semibold tracking-[0.12em] text-red 1080:pl-0.5">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="pointer-events-none mt-1 font-head text-[20px] font-bold 1080:mt-9 1080:text-[19px] 1280:text-[21px]">{s.title}</h3>
              <p className="pointer-events-none mt-2 max-w-[30em] text-[16px] leading-relaxed text-soft 1080:text-[15.5px]">{s.text}</p>
            </li>
          ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
