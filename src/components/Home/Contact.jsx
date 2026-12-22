"use client";

import { useEffect, useRef } from "react";
import { HiOutlineChatBubbleOvalLeft, HiOutlineMapPin, HiOutlinePhone } from "react-icons/hi2";
import StartStage from "@/components/Start/StartStage";
import StartSteps from "@/components/Start/StartSteps";
import { useStart } from "@/components/Start/useStart";
import Logo from "@/components/UI/Logo";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { COUNTIES_TEXT } from "@/data/areas";
import { phoneDisplay, phoneHref, smsHref } from "@/data/business";

// Getting in touch, on the homepage (12-12; the user, point 8: "take design
// inspiration from Vista. But dont just put info and the form and call it a
// day"). Vista's: the heading and the ways to reach us (call, text, where we
// work) over the request itself, on the page. The request is the Start
// dialog's four questions with its drawing beside them (above them under
// 1080px): the room picked drops in as bare boxes, the style hangs the
// doors, the finish colors them, so the cabinets take shape as they're
// answered. Its own answers (the dialog keeps its own), straight to the
// questions; after the thank-you it can start another. On white, the saw
// faint at the top right.
//
// 12-13, the user: "have animation like we have for HB Links". As HB Links'
// estimate section: each part rises in the first time it's in view (the
// heading and its line, the ways to reach us one after another, the
// request), and the drawing is filmed like its blueprint (StartStage
// `camera`): each answer moves in on what it changed, holds, glides back.
//
// 12-20: a room's page and a town's page show it too, with their own
// heading; on a room's page the room is picked already (`room`), so it
// starts on the door style.
//
// `night` (12-22, the user: on the room pages "give that section… a
// background. Maybe the color that the testimonial section has"): dark, the
// words cream, the ways to reach us faint cards with oak icons; the
// request's card stays white. In bark-deep, the phone menu's brown, since
// 12-22 (the user: the night "just looks black… a bit of a dark brown");
// bark itself is the navbar's, which would melt into it.
export default function Contact({
  room = null,
  eyebrow = "Free quote",
  title = "Four questions, then we call you",
  line = "Pick a room, a door style and a finish, and watch your cabinets take shape as you answer. Then we come and measure, free.",
  className = "bg-paper",
  night = false,
}) {
  const flow = useStart({ idPrefix: "hc", preset: room });
  const card = useRef(null);
  const section = useRef(null);
  const { begin, path } = flow;

  // rise in when in view (`.ct-rise`, globals.css): set on the elements
  // themselves, so without script they're simply there
  useEffect(() => {
    const els = [...(section.current?.querySelectorAll(".ct-rise") ?? [])];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.dataset.in = "go";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    for (const el of els) {
      el.dataset.in = "wait";
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  // no choice here: the questions at once
  useEffect(() => {
    if (path === null) begin();
  }, [path, begin]);

  // under 1080px the card is taller than the window: a new step starts in view
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = card.current;
    if (!el || window.matchMedia("(min-width: 1080px)").matches) return;
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [flow.step, flow.done]);

  const lines = [
    phoneHref() && { href: phoneHref(), Icon: HiOutlinePhone, label: "Call or text us", value: phoneDisplay() },
    // (12-22: "Call or text us" over the number, so this one is about what to send)
    smsHref() && { href: smsHref(), Icon: HiOutlineChatBubbleOvalLeft, label: "Send photos or plans", value: "By text, to the same number" },
    { href: "#areas-title", Icon: HiOutlineMapPin, label: "Where we work", value: COUNTIES_TEXT.replace(" and ", " & ") },
  ].filter(Boolean);

  return (
    <section
      ref={section}
      id="contact"
      data-callbar-hide
      className={`relative isolate overflow-hidden ${night ? "bg-bark-deep text-cream" : className}`}
      aria-labelledby="contact-title"
    >
      <Logo
        mark
        className={`pointer-events-none absolute -right-28 -top-24 -z-10 h-[420px] w-auto 1080:-right-20 1080:-top-28 1080:h-[620px] ${
          night ? "text-cream opacity-[0.04]" : "text-bark opacity-[0.035]"
        }`}
      />
      <div className={`${EDGE} ${SECTION}`}>
        <div
          className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-8 [grid-template-areas:'intro'_'card'_'reach'] 1080:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] 1080:items-end 1080:gap-x-16 1080:gap-y-12 1080:[grid-template-areas:'intro_reach'_'card_card'] 1440:gap-y-14`}
        >
          <div className="[grid-area:intro]">
            <Eyebrow dark={night} className="ct-rise">
              {eyebrow}
            </Eyebrow>
            <h2
              id="contact-title"
              className={`ct-rise pointer-events-none mt-4 max-w-[12em] ${night ? "text-cream" : "text-ink"} ${TITLE}`}
            >
              {title}
            </h2>
            <p
              className={`ct-rise pointer-events-none mt-5 max-w-[30em] text-pretty text-[17px] leading-relaxed 700:text-[18px] ${night ? "text-cream/70" : "text-muted"}`}
              style={{ "--d": "0.1s" }}
            >
              {line}
            </p>
          </div>

          <ul className="grid gap-3 [grid-area:reach]">
            {lines.map(({ href, Icon, label, value }, i) => (
              <li key={label} className="ct-rise" style={{ "--d": `${(0.12 + i * 0.09).toFixed(2)}s` }}>
                <a
                  href={href}
                  className={`group flex items-center gap-4 rounded-[18px] border p-3 pr-5 outline-none transition-[border-color,box-shadow,background-color] duration-300 focus-visible:ring-4 focus-visible:ring-oak/45 ${
                    night
                      ? "border-cream/12 bg-cream/[0.04] hover:border-cream/30 hover:bg-cream/[0.07]"
                      : "border-line bg-paper hover:border-bark/30 hover:shadow-[0_14px_30px_-18px_rgb(42_33_27/0.35)]"
                  }`}
                >
                  <span
                    className={`pointer-events-none grid h-12 w-12 shrink-0 place-items-center rounded-full text-oak transition-colors duration-300 group-hover:bg-oak group-hover:text-ink ${
                      night ? "bg-cream/[0.08]" : "bg-bark"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="pointer-events-none min-w-0">
                    <span className={`block font-display text-[13px] font-semibold ${night ? "text-oak" : "text-oak-deep"}`}>{label}</span>
                    <span className={`block text-pretty text-[17px] leading-snug tabular-nums ${night ? "text-cream" : "text-ink"}`}>{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* the request: the drawing beside the questions */}
          <div
            ref={card}
            className={`ct-rise grid scroll-mt-24 overflow-clip rounded-[28px] border bg-paper [grid-area:card] 1080:h-[660px] 1080:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${night ? "border-cream/10" : "border-line"}`}
          >
            <StartStage flow={flow} compact camera className="h-[200px] border-b border-line 550:h-[260px] 1080:h-full 1080:border-b-0 1080:border-r" />
            <StartSteps flow={flow} page />
          </div>
        </div>
      </div>
    </section>
  );
}
