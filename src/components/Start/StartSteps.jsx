"use client";

import Link from "next/link";
import {
  PiArmchair,
  PiArrowLeft,
  PiArrowRight,
  PiBathtub,
  PiCheckBold,
  PiClock,
  PiCoatHanger,
  PiCube,
  PiDesk,
  PiFileText,
  PiHammer,
  PiPhoneFill,
  PiRuler,
  PiTelevisionSimple,
} from "react-icons/pi";
import { TbToolsKitchen2, TbWashMachine } from "react-icons/tb";
import TalkLine from "@/components/Start/TalkLine";
import NotesBox from "@/components/UI/NotesBox";
import { useStartDialog } from "@/context/StartContext";
import LOGO from "@/data/logo.json";
import { FINISHES, ROOMS, STEPS, STYLES, WHEN, roomOf } from "@/data/start";
import { phoneDisplay, smsHref } from "@/data/business";
import { BEST_TIMES } from "@/lib/fields";

const ICONS = { kitchen: TbToolsKitchen2, vanity: PiBathtub, closet: PiCoatHanger, laundry: TbWashMachine, media: PiTelevisionSimple, office: PiDesk, other: PiArmchair };
const SHOWN = STEPS.length;

const QUESTIONS = {
  room: { title: "What are we building?", hint: "Pick one. You'll see it take shape." },
  style: { title: "Which doors do you like?", hint: "Watch them go on." },
  finish: { title: "And the finish?", hint: "Wood or paint, we make both in our shop." },
  where: { title: "Where's the project?", hint: "So we know where to come measure." },
  you: { title: "How do we reach you?", hint: "Send it, and we call you to talk it through." },
};

// The five questions and the thank-you (in Start/StartDialog), as the
// dialog's right-hand column. 12-10, the user: "I dont like the fact that I
// have to scroll to see the rest of the answers": each step fits a laptop
// (1128×653 up) without scrolling; the buttons sit in a bar at the column's
// foot (sticky, so on a phone or with error lines they stay in view).
// `page` (12-12): the homepage's contact section (Home/Contact) shows the
// questions on the page: no choice to go back to, the thank-you's button
// starts another, and the titles are h3 (the section has its h2).
export default function StartSteps({ flow, page = false }) {
  const id = STEPS[flow.step].id;
  const H = page ? "h3" : "h2";
  if (flow.done) {
    return (
      <Column bar={<DoneBar flow={flow} page={page} />}>
        <Done flow={flow} page={page} />
      </Column>
    );
  }

  const q = QUESTIONS[id];
  const picked = { room: flow.answers.room, style: flow.answers.style, finish: flow.answers.finish }[id];

  const bar = (
    <>
      {(!page || flow.step > 0) && (
        <button
          type="button"
          onClick={flow.back}
          className="btn btn-line btn-sm px-4"
          aria-label={flow.step > 0 ? "Back to the previous question" : "Back to the choice: draw it or answer questions"}
        >
          <PiArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
      )}
      {(id === "where" || (picked && ["room", "style", "finish"].includes(id))) && (
        <button type="button" onClick={flow.next} className="btn btn-bark btn-sm group">
          Continue
          <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
        </button>
      )}
      {id === "you" && (
        <button
          type="button"
          onClick={flow.send}
          disabled={flow.status === "sending" || flow.files.some((f) => f.pending)}
          className="btn btn-bark btn-sm group"
        >
          {flow.progress
            ? `Sending files, ${flow.progress.n} of ${flow.progress.of}…`
            : flow.status === "sending"
              ? "Sending…"
              : flow.files.some((f) => f.pending)
                ? "Getting files ready…"
                : "Send my project"}
          <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
        </button>
      )}
      <TalkLine round className="ml-auto" />
    </>
  );

  return (
    <Column bar={bar}>
      <Progress flow={flow} />
      <div key={id} data-dir={flow.dir} className="step-in mt-6 1080:mt-7">
        <H className="pointer-events-none font-display text-[24px] font-bold leading-[1.1] tracking-[-0.01em] text-ink 550:text-[28px] 1080:text-[30px]">{q.title}</H>
        <p className="pointer-events-none mt-1.5 text-[15px] text-muted 550:text-[15.5px]">{q.hint}</p>

        <div className="mt-5">
          {id === "room" && <Rooms flow={flow} />}
          {id === "style" && <Styles flow={flow} />}
          {id === "finish" && <Finishes flow={flow} />}
          {id === "where" && <Where flow={flow} />}
          {id === "you" && <You flow={flow} />}
        </div>
      </div>
      {flow.problem && (
        <p role="alert" className="pointer-events-none mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
          {flow.problem}
        </p>
      )}
    </Column>
  );
}

// The column: what scrolls (only when it must) and the bar at its foot
// (sticky: on a phone the dialog's body is what scrolls).
function Column({ children, bar }) {
  return (
    <div className="flex min-w-0 flex-col px-5 pt-5 550:px-8 550:pt-7 1080:min-h-0 1080:overflow-y-auto 1080:overscroll-contain">
      <div className="pb-6">{children}</div>
      <div className="sticky bottom-0 z-10 -mx-5 mt-auto flex items-center gap-2.5 border-t border-line bg-paper px-5 py-3 550:-mx-8 550:gap-3 550:px-8 550:py-4">
        {bar}
      </div>
    </div>
  );
}

// ── Progress: five steps, tap a reached one to go back ──────────────────
function Progress({ flow }) {
  return (
    <ol className="grid grid-cols-5 gap-1.5 1080:pr-12">
      {STEPS.slice(0, SHOWN).map((s, i) => {
        const done = i < flow.step || flow.locked;
        const now = i === flow.step;
        const can = !flow.locked && i <= flow.reached && !now;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => flow.jump(i)}
              disabled={!can}
              aria-current={now ? "step" : undefined}
              className="group block w-full text-left"
            >
              <span className={`block h-[3px] rounded-full transition-colors duration-500 ${now || done ? "bg-bark" : "bg-line"} ${can ? "group-hover:bg-oak" : ""}`} />
              <span
                className={`mt-2 flex items-center gap-1 font-display text-[9.5px] font-semibold uppercase tracking-[0.04em] 400:text-[10.5px] 400:tracking-[0.08em] 550:text-[11px] 550:tracking-[0.14em] ${
                  now ? "text-ink" : done ? "text-bark" : "text-muted/70"
                }`}
              >
                {done && <PiCheckBold className="hidden h-3 w-3 shrink-0 text-oak-deep 550:block" aria-hidden="true" />}
                {s.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// ── The picks ──────────────────────────────────────────────────────────
function Tile({ on, onClick, children, className = "p-3" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`group relative flex w-full items-center gap-3.5 rounded-[16px] border text-left transition-[border-color,background-color,box-shadow] duration-300 ${
        on ? "border-bark bg-white shadow-[0_10px_24px_-16px_rgb(42_33_27/0.6)] ring-1 ring-bark" : "border-line bg-white/70 hover:border-bark/45 hover:bg-white"
      } ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`absolute right-3 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full transition-[opacity,scale] duration-300 ${
          on ? "scale-100 bg-bark text-cream opacity-100" : "scale-75 opacity-0"
        }`}
      >
        <PiCheckBold className="h-3 w-3" />
      </span>
    </button>
  );
}

// the rooms by their names (12-10: their lines made the list scroll)
function Rooms({ flow }) {
  return (
    <div className="grid grid-cols-2 gap-2 550:gap-2.5">
      {ROOMS.map((r, i) => {
        const Icon = ICONS[r.slug];
        const on = flow.answers.room === r.slug;
        return (
          <Tile key={r.slug} on={on} onClick={() => flow.pick("room", r.slug)} className={`p-2.5 max-550:gap-2.5 ${i === ROOMS.length - 1 ? "col-span-2" : ""}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] transition-colors 550:h-10 550:w-10 550:rounded-[11px] ${on ? "bg-bark text-cream" : "bg-sand text-bark group-hover:bg-oak-soft"}`}>
              <Icon className="h-5 w-5 550:h-[21px] 550:w-[21px]" aria-hidden="true" />
            </span>
            <span className="min-w-0 pr-5 font-display text-[14px] font-semibold leading-tight text-ink 550:pr-6 550:text-[15px]">{r.title}</span>
          </Tile>
        );
      })}
    </div>
  );
}

function Styles({ flow }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {STYLES.map((s) => (
        <Tile key={s.slug} on={flow.answers.style === s.slug} onClick={() => flow.pick("style", s.slug)} className="p-3 max-550:flex-col max-550:items-start max-550:gap-2">
          <DoorIcon style={s.slug} />
          <span className="pr-5">
            <span className="block font-display text-[15px] font-semibold leading-tight text-ink">{s.title}</span>
            <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{s.line}</span>
          </span>
        </Tile>
      ))}
    </div>
  );
}

// a small door in each style
function DoorIcon({ style }) {
  const stroke = "currentColor";
  return (
    <svg viewBox="0 0 64 44" className="h-11 w-16 shrink-0 text-bark" fill="none" stroke={stroke} strokeWidth="1.6" aria-hidden="true">
      {style === "unsure" ? (
        <>
          <rect x="8" y="3" width="22" height="38" rx="1.5" strokeDasharray="3 3" />
          <rect x="34" y="3" width="22" height="38" rx="1.5" strokeDasharray="3 3" />
          <path d="M40 17 q 5 -6 10 0 q 0 4 -5 6 v 4 M45 32 v 0.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="8" y={style === "gola" ? 7 : 3} width="22" height={style === "gola" ? 34 : 38} rx="1.5" fill="rgb(203 165 113 / 0.35)" />
          <rect x="34" y={style === "gola" ? 7 : 3} width="22" height={style === "gola" ? 34 : 38} rx="1.5" fill="rgb(203 165 113 / 0.35)" />
          {style === "shaker" && (
            <>
              <rect x="12.5" y="7.5" width="13" height="29" />
              <rect x="38.5" y="7.5" width="13" height="29" />
            </>
          )}
          {style === "gola" && <rect x="8" y="2" width="48" height="3" fill="currentColor" stroke="none" />}
          {style !== "gola" && <path d="M26.5 13 v 9 M37.5 13 v 9" strokeWidth="2.4" strokeLinecap="round" />}
        </>
      )}
    </svg>
  );
}

function Finishes({ flow }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {FINISHES.map((f, i) => (
        <Tile
          key={f.slug}
          on={flow.answers.finish === f.slug}
          onClick={() => flow.pick("finish", f.slug)}
          className={`p-3 ${i === FINISHES.length - 1 ? "col-span-2" : "max-550:flex-col max-550:items-start"}`}
        >
          <Swatch f={f} />
          <span className="min-w-0 pr-5">
            <span className="block font-display text-[15px] font-semibold leading-tight text-ink">{f.title}</span>
            <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{f.line}</span>
          </span>
        </Tile>
      ))}
    </div>
  );
}

function Swatch({ f }) {
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0 rounded-[12px] border border-bark/15" aria-hidden="true">
      <rect width="44" height="44" fill={f.slug === "unsure" ? "#efe6d6" : f.fill} />
      {f.grain && f.slug !== "unsure" && (
        <g fill="none" stroke={f.grain} strokeWidth="0.9" strokeOpacity="0.7">
          <path d="M6 0 C 8 14, 4 28, 7 44" />
          <path d="M14 0 C 15 10, 12 30, 14.5 44" />
          <path d="M23 0 C 21 16, 25 26, 22 44" />
          <path d="M31 0 C 33 14, 29 30, 32 44" />
          <path d="M39 0 C 38 12, 41 32, 39 44" />
          <path d="M15 20 C 19 13, 24 14, 26 23" />
        </g>
      )}
      {f.slug === "unsure" && (
        <>
          <rect x="0" y="0" width="22" height="22" fill="#6f4b31" />
          <rect x="22" y="0" width="22" height="22" fill="#cfac80" />
          <rect x="0" y="22" width="22" height="22" fill="#f3efe8" />
          <rect x="22" y="22" width="22" height="22" fill="#566a5b" />
        </>
      )}
    </svg>
  );
}

// ── Fields ─────────────────────────────────────────────────────────────
const INPUT =
  "mt-1 block w-full rounded-[14px] border bg-white px-4 py-2.5 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

function Field({ flow, name, label, optional = false, className = "", ...props }) {
  const err = flow.errors[name];
  const fid = flow.fieldId(name);
  return (
    <div className={className}>
      <label htmlFor={fid} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
        {label}
        {optional && <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>}
      </label>
      <input
        id={fid}
        name={name}
        value={flow.answers[name]}
        onChange={flow.set(name)}
        aria-invalid={err ? "true" : undefined}
        aria-describedby={err ? `${fid}-err` : undefined}
        className={`${INPUT} ${err ? "border-error" : "border-line"}`}
        {...props}
      />
      {err && (
        <p id={`${fid}-err`} className="pointer-events-none mt-1.5 text-[13.5px] font-medium text-error">
          {err}
        </p>
      )}
    </div>
  );
}

function Where({ flow }) {
  return (
    <div>
      <div className="grid gap-4 550:grid-cols-[1.4fr_1fr]">
        <Field flow={flow} name="city" label="City" autoComplete="address-level2" placeholder="Pasadena" />
        <Field flow={flow} name="zip" label="ZIP code" autoComplete="postal-code" inputMode="numeric" placeholder="91101" maxLength={10} />
      </div>
      <p className="pointer-events-none mt-5 font-display text-[13px] font-semibold text-ink">
        When would you like to start? <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {WHEN.map((w) => {
          const on = flow.answers.when === w.slug;
          return (
            <button
              key={w.slug}
              type="button"
              aria-pressed={on}
              onClick={() => flow.choose("when", on ? null : w.slug)}
              className={`rounded-full border px-4 py-2.5 text-[14.5px] font-medium transition-colors ${
                on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/50"
              }`}
            >
              {w.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function You({ flow }) {
  const best = flow.fieldId("best");
  return (
    <div className="grid gap-x-4 gap-y-3.5 550:grid-cols-2">
      <Field flow={flow} name="name" label="Full name" autoComplete="name" />
      <Field flow={flow} name="phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(747) 555-0123" />
      <Field flow={flow} name="email" label="Email" type="email" autoComplete="email" />
      <div>
        <label htmlFor={best} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
          Best time to call
          <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
        </label>
        <select id={best} value={flow.answers.best} onChange={flow.set("best")} className={`${INPUT} border-line select-arrow pr-11`}>
          <option value="">Any time</option>
          {BEST_TIMES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}, {t.hint}
            </option>
          ))}
        </select>
      </div>
      <div className="550:col-span-2">
        <label htmlFor={flow.fieldId("notes")} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
          Anything else?
          <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
        </label>
        <NotesBox
          id={flow.fieldId("notes")}
          value={flow.answers.notes}
          onChange={flow.set("notes")}
          files={flow.files}
          setFiles={flow.setFiles}
          placeholder="Rough size, a deadline, a photo of the room…"
        />
      </div>
      {/* the honeypot: hidden from people, filled by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={flow.fieldId("website")}>Website</label>
        <input id={flow.fieldId("website")} tabIndex={-1} autoComplete="off" value={flow.answers.website} onChange={flow.set("website")} />
      </div>
    </div>
  );
}

// ── The thank-you ──────────────────────────────────────────────────────
// 12-10, the user: the first one ("You're all set", a table of their
// answers, four numbered lines) was "boring… look at HB Links or LeTara".
// Now, as theirs do, the road from here with the first step done and the
// next one alive, then what that next step is; in Noaheye's own shape: the
// logo's saw blade marks what's next (it turns into place as the logo's O
// does) with the phone in its hole. Their answers are the chips on the
// drawing beside it. No promised times (none are confirmed).
const ROAD = [
  { label: "Sent", icon: PiCheckBold },
  { label: "We call you", icon: PiPhoneFill },
  { label: "Free measure", icon: PiRuler },
  { label: "Drawings & price", icon: PiFileText },
  { label: "Built & installed", icon: PiHammer },
];

// The lines sit under the steps in their own layer: each step rises in
// with a transform, which made it a layer of its own, and the next step's
// line was drawn over the circle before it.
function Road() {
  return (
    <ol className="pointer-events-none grid grid-cols-5">
      {ROAD.map((step, i) => {
        const done = i === 0;
        const next = i === 1;
        const Icon = step.icon;
        const delay = { animationDelay: `${0.25 + i * 0.07}s` };
        return (
          <li key={step.label} aria-current={next ? "step" : undefined} className="relative">
            {i > 0 && (
              <span aria-hidden="true" className="fade-in absolute right-1/2 top-[21px] h-0.5 w-full rounded-full bg-line 550:top-[23px]" style={delay}>
                {next && <span className="thanks-draw absolute inset-0 rounded-full bg-bark" />}
              </span>
            )}
            <div className="thanks-rise relative z-10 flex flex-col items-center text-center" style={delay}>
              <span className="relative grid h-11 w-11 place-items-center 550:h-12 550:w-12">
                {next ? (
                  <>
                    <span aria-hidden="true" className="thanks-glow absolute -inset-2.5 rounded-full bg-oak/45 blur-md" />
                    <span aria-hidden="true" className="absolute inset-[24%] rounded-full bg-paper" />
                    <svg viewBox="0 0 100 100" className="thanks-saw absolute inset-0 h-full w-full text-oak" aria-hidden="true">
                      <path d={LOGO.mark.blade} fill="currentColor" fillRule="evenodd" />
                    </svg>
                    <Icon className="relative h-[15px] w-[15px] text-bark 550:h-4 550:w-4" aria-hidden="true" />
                  </>
                ) : (
                  <span
                    className={`grid h-full w-full place-items-center rounded-full ${done ? "bg-bark text-cream" : "border border-line bg-paper text-muted"}`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span
                className={`mt-2.5 font-display text-[10.5px] font-semibold leading-tight 550:text-[12px] ${
                  next ? "text-ink" : done ? "text-bark" : "text-muted/80"
                }`}
              >
                {step.label}
                {done && <span className="sr-only"> (done)</span>}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function DoneBar({ flow, page }) {
  const { closeStart } = useStartDialog();
  if (page) {
    const again = () => {
      flow.reset();
      flow.begin();
    };
    return (
      <button type="button" onClick={again} className="btn btn-line btn-sm">
        Start another project
      </button>
    );
  }
  return (
    <button type="button" onClick={closeStart} className="btn btn-line btn-sm">
      Done
    </button>
  );
}

function Done({ flow, page }) {
  const { closeStart } = useStartDialog();
  const [H, H2] = page ? ["h3", "h4"] : ["h2", "h3"];
  const a = flow.answers;
  const room = roomOf(a.room);
  const what = room && room.slug !== "other" ? room.noun : "project";
  const best = BEST_TIMES.find((t) => t.value === a.best);
  return (
    <div>
      <div className="flex items-center gap-3.5">
        <span className="thanks-pop pointer-events-none grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bark text-cream 550:h-12 550:w-12">
          <PiCheckBold className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <H
          className="thanks-rise pointer-events-none font-display text-[26px] font-bold leading-[1.05] tracking-[-0.01em] text-ink 550:text-[32px] 1080:text-[34px]"
          style={{ animationDelay: "0.08s" }}
        >
          You&apos;re all set, {flow.lead.firstName}.
        </H>
      </div>
      <p className="thanks-rise pointer-events-none mt-3 text-[15.5px] text-muted" style={{ animationDelay: "0.14s" }}>
        Your {what} is with us. Here&apos;s what happens next.
      </p>

      <div className="mt-6">
        <Road />
      </div>

      <div
        className="thanks-rise pointer-events-none mt-6 rounded-[20px] border border-line bg-white p-4 550:p-5"
        style={{ animationDelay: "0.7s" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak-deep">Up next</p>
          {best && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-[13px] font-medium text-bark">
              <PiClock className="h-4 w-4" aria-hidden="true" />
              {best.label}, {best.hint}
            </span>
          )}
        </div>
        <H2 className="mt-1.5 font-display text-[21px] font-bold leading-tight text-ink 550:text-[23px]">We call you</H2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
          At <span className="font-semibold whitespace-nowrap text-ink">{a.phone}</span>, to talk through your {what}. Then we set a day to
          come measure{a.city ? ` in ${a.city}` : ""}, free.
        </p>
      </div>

      {flow.failedFiles > 0 && (
        <p className="thanks-rise mt-3 rounded-[14px] bg-oak-soft px-4 py-3 text-[14.5px] leading-snug text-ink" style={{ animationDelay: "0.76s" }}>
          <span className="pointer-events-none">
            {flow.failedFiles === 1 ? "One of your files" : `${flow.failedFiles} of your files`} didn&apos;t come through.{" "}
          </span>
          <a href={smsHref("Hi Noaheye, here are the photos for my project.")} className="font-semibold underline decoration-oak decoration-2 underline-offset-4">
            Text {flow.failedFiles === 1 ? "it" : "them"} to us at {phoneDisplay()}
          </a>
        </p>
      )}

      {/* a price sooner: the request is in sessionStorage, so the design joins it */}
      <Link
        href={`/design?room=${room?.planner ?? "kitchen"}&join=1`}
        onClick={closeStart}
        className="thanks-rise group mt-3 flex items-center gap-4 rounded-[20px] bg-bark p-4 text-cream transition-colors hover:bg-bark-deep 550:px-5"
        style={{ animationDelay: "0.82s" }}
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-oak text-ink">
          <PiCube className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-[16px] font-bold">Want a price sooner? Draw your room in 3D</span>
          <span className="mt-0.5 block text-[14px] leading-snug text-cream/75">Your details come along, filled in.</span>
        </span>
        <PiArrowRight className="ml-auto h-5 w-5 shrink-0 text-oak transition-transform group-hover:[transform:translateX(4px)]" aria-hidden="true" />
      </Link>
    </div>
  );
}
