import Link from "next/link";
import { Fragment } from "react";
import { HiPlus } from "react-icons/hi2";
import StartTextButton from "@/components/Start/StartTextButton";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { phoneDisplay, phoneHref, smsHref } from "@/data/business";

const LINK =
  "pointer-events-auto rounded-sm font-medium text-ink underline decoration-oak decoration-2 underline-offset-4 outline-none transition-colors duration-300 hover:text-bark hover:decoration-bark focus-visible:ring-4 focus-visible:ring-oak/45";

// "{{words}}" in an answer opens the Start dialog (with the page's room, on a
// room's page); "{{words|/path}}" is a link
function Answer({ text, room }) {
  return text.split(/\{\{(.+?)\}\}/g).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const [words, href] = part.split("|");
    if (!href) return <StartTextButton key={i} room={room} className={LINK}>{words}</StartTextButton>;
    if (href.startsWith("#")) return <a key={i} href={href} className={LINK}>{words}</a>;
    return <Link key={i} href={href} className={LINK}>{words}</Link>;
  });
}

// The questions (12-12, the user's point 9: "For SEO purposes lets have an
// FAQ section also"), as Vista's: the heading held at the left from 1080px
// with the number to call or text, the questions at the right, one open at a
// time, all closed at first; a question is an h3, its answer in the page's
// HTML either way (and in the FAQPage schema, app/(site)/page.js). On the
// stone, between the request (white) and where we work.
// The questions are in the reading font, semibold, not the titles' Newsreader
// (the user, 12-18: "dont make it the same as the title, just do the regular
// font").
// A room's page and a town's page have their own questions and heading
// (12-20).
export default function FAQ({ faqs, room = null, title = "What people ask us", className = "bg-paper" }) {
  return (
    <section id="faq" className={`${className} ${EDGE} ${SECTION}`} aria-labelledby="faq-title">
      <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-10 700:gap-12 1080:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] 1080:gap-20 1440:gap-28`}>
        <div className="1080:sticky 1080:top-28 1080:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <h2
            id="faq-title"
            className={`pointer-events-none mt-4 max-w-[11em] text-ink ${TITLE}`}
          >
            {title}
          </h2>
          {phoneHref() && (
            <p className="pointer-events-none mt-5 max-w-[24em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px]">
              Something we didn&apos;t cover?{" "}
              <a href={phoneHref()} className={`${LINK} whitespace-nowrap tabular-nums`}>
                Call {phoneDisplay()}
              </a>{" "}
              or{" "}
              <a href={smsHref()} className={LINK}>
                send us a text
              </a>{" "}
              and ask.
            </p>
          )}
        </div>

        <div className="border-t border-ink/12">
          {faqs.map((f) => (
            <details key={f.q} name="faq" className="faq group border-b border-ink/12">
              <summary className="flex cursor-pointer list-none items-center gap-5 py-5 text-left outline-none focus-visible:ring-4 focus-visible:ring-oak/45 700:gap-8 700:py-6 1440:py-7">
                <h3 className="pointer-events-none flex-1 font-sans text-[17px] font-semibold leading-[1.4] text-ink transition-colors duration-300 group-hover:text-bark 700:text-[19px] 1440:text-[20px]">
                  {f.q}
                </h3>
                <span
                  aria-hidden="true"
                  className="pointer-events-none grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 bg-paper text-ink transition-[rotate,background-color,border-color,color] duration-500 ease-[var(--ease-out-soft)] group-hover:border-bark/45 group-open:rotate-45 group-open:border-bark group-open:bg-bark group-open:text-oak 700:h-11 700:w-11"
                >
                  <HiPlus className="h-[18px] w-[18px]" />
                </span>
              </summary>
              <div className="pb-7 pr-2 550:pr-14 700:pb-8 700:pr-20">
                <p className="pointer-events-none max-w-[40em] text-pretty text-[16px] leading-relaxed text-muted 700:text-[17px]">
                  <Answer text={f.a} room={room} />
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
