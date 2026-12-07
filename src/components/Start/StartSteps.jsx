"use client";

import Link from "next/link";
import { PiArmchair, PiArrowLeft, PiArrowRight, PiBathtub, PiCheckBold, PiCoatHanger, PiCube, PiDesk, PiTelevisionSimple } from "react-icons/pi";
import { TbToolsKitchen2, TbWashMachine } from "react-icons/tb";
import { useStartDialog } from "@/context/StartContext";
import { FINISHES, ROOMS, STEPS, STYLES, WHEN, roomOf, titleOf } from "@/data/start";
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

// The five questions and the thank-you (in Start/StartDialog).
export default function StartSteps({ flow }) {
  const id = STEPS[flow.step].id;
  if (flow.done) return <Done flow={flow} />;

  const q = QUESTIONS[id];
  const picked = { room: flow.answers.room, style: flow.answers.style, finish: flow.answers.finish }[id];

  return (
    <div className="flex h-full flex-col">
      <Progress flow={flow} />
      <div key={id} data-dir={flow.dir} className="step-in mt-7 flex-1 700:mt-9">
        <p className="pointer-events-none font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">
          Step {flow.step + 1} of {SHOWN}
        </p>
        <h2 className="pointer-events-none mt-2 font-display text-[26px] font-bold leading-[1.1] tracking-[-0.01em] text-ink 700:text-[30px]">{q.title}</h2>
        <p className="pointer-events-none mt-2 text-[15.5px] text-muted">{q.hint}</p>

        <div className="mt-6">
          {id === "room" && <Rooms flow={flow} />}
          {id === "style" && <Styles flow={flow} />}
          {id === "finish" && <Finishes flow={flow} />}
          {id === "where" && <Where flow={flow} />}
          {id === "you" && <You flow={flow} />}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={flow.back}
          className="btn btn-line btn-sm px-4"
          aria-label={flow.step > 0 ? "Back to the previous question" : "Back to the choice: draw it or answer questions"}
        >
          <PiArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        {(id === "where" || (picked && ["room", "style", "finish"].includes(id))) && (
          <button type="button" onClick={flow.next} className="btn btn-bark btn-sm group">
            Continue
            <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
          </button>
        )}
        {id === "you" && (
          <button type="button" onClick={flow.send} disabled={flow.status === "sending"} className="btn btn-bark group">
            {flow.status === "sending" ? "Sending…" : "Send my project"}
            <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(3px)]" aria-hidden="true" />
          </button>
        )}
      </div>
      {flow.problem && (
        <p role="alert" className="mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
          {flow.problem}
        </p>
      )}
    </div>
  );
}

// ── Progress: five steps, tap a reached one to go back ──────────────────
function Progress({ flow }) {
  return (
    <ol className="grid grid-cols-5 gap-1.5">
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
function Tile({ on, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`group relative flex w-full items-center gap-3.5 rounded-[16px] border p-3 text-left transition-[border-color,background-color,box-shadow] duration-300 ${
        on ? "border-bark bg-white shadow-[0_10px_24px_-16px_rgb(42_33_27/0.6)] ring-1 ring-bark" : "border-line bg-white/70 hover:border-bark/45 hover:bg-white"
      } ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full transition-[opacity,transform] duration-300 ${
          on ? "scale-100 bg-bark text-cream opacity-100" : "scale-75 opacity-0"
        }`}
      >
        <PiCheckBold className="h-3 w-3" />
      </span>
    </button>
  );
}

function Rooms({ flow }) {
  return (
    <div className="grid gap-2.5 400:grid-cols-2">
      {ROOMS.map((r, i) => {
        const Icon = ICONS[r.slug];
        const on = flow.answers.room === r.slug;
        return (
          <Tile key={r.slug} on={on} onClick={() => flow.pick("room", r.slug)} className={i === ROOMS.length - 1 ? "400:col-span-2" : ""}>
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[12px] transition-colors ${on ? "bg-bark text-cream" : "bg-sand text-bark group-hover:bg-oak-soft"}`}>
              <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
            </span>
            <span className="min-w-0 pr-5">
              <span className="block font-display text-[15px] font-semibold leading-tight text-ink">{r.title}</span>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{r.line}</span>
            </span>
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
        <Tile key={s.slug} on={flow.answers.style === s.slug} onClick={() => flow.pick("style", s.slug)} className="flex-col items-start gap-3 p-4">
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
    <svg viewBox="0 0 64 44" className="h-11 w-16 text-bark" fill="none" stroke={stroke} strokeWidth="1.6" aria-hidden="true">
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
          className={i === FINISHES.length - 1 ? "col-span-2" : "max-550:flex-col max-550:items-start"}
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
  "mt-1.5 block w-full rounded-[14px] border bg-white px-4 py-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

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
        <p id={`${fid}-err`} className="mt-1.5 text-[13.5px] font-medium text-error">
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
      <p className="mt-6 font-display text-[13px] font-semibold text-ink">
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
    <div className="grid gap-4 550:grid-cols-2">
      <Field flow={flow} name="name" label="Full name" autoComplete="name" className="550:col-span-2" />
      <Field flow={flow} name="phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(747) 555-0123" />
      <Field flow={flow} name="email" label="Email" type="email" autoComplete="email" />
      <div className="550:col-span-2">
        <label htmlFor={best} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
          Best time to call
          <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
        </label>
        <select id={best} value={flow.answers.best} onChange={flow.set("best")} className={`${INPUT} border-line appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22><path d=%22M5 8l5 5 5-5%22 fill=%22none%22 stroke=%22%234b3c30%22 stroke-width=%221.8%22/></svg>')] bg-[length:18px] bg-[position:right_14px_center] bg-no-repeat pr-11`}>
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
        <textarea
          id={flow.fieldId("notes")}
          value={flow.answers.notes}
          onChange={flow.set("notes")}
          rows={2}
          placeholder="Rough size, an inspiration photo you love, a deadline…"
          className={`${INPUT} border-line resize-none`}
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
const AFTER = ["We call you", "Free in-home measure", "Drawings and your price", "Built in our shop"];

function Done({ flow }) {
  const { closeStart } = useStartDialog();
  const a = flow.answers;
  const room = roomOf(a.room);
  const best = BEST_TIMES.find((t) => t.value === a.best);
  const rows = [
    ["Project", titleOf(ROOMS, a.room)],
    ["Doors", titleOf(STYLES, a.style)],
    ["Finish", titleOf(FINISHES, a.finish)],
    ["Where", [a.city, a.zip].filter(Boolean).join(", ")],
    ["Start", titleOf(WHEN, a.when)],
  ].filter(([, v]) => v);
  return (
    <div className="step-in" data-dir="1">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-bark text-cream">
        <PiCheckBold className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="pointer-events-none mt-5 font-display text-[26px] font-bold leading-[1.1] text-ink 700:text-[30px]">
        You&apos;re all set, {flow.lead.firstName}.
      </h2>
      <p className="pointer-events-none mt-2 text-[15.5px] text-muted">
        We&apos;ll call you at {a.phone}
        {best ? ` in the ${best.label.toLowerCase()}` : ""} to talk it through.
      </p>

      <dl className="pointer-events-none mt-6 grid grid-cols-2 gap-x-6 gap-y-3 rounded-[18px] border border-line bg-white p-5">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{k}</dt>
            <dd className="mt-0.5 text-[15px] font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <ol className="pointer-events-none mt-6 grid gap-2.5">
        {AFTER.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-[15px] text-ink">
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[12px] font-bold ${i === 0 ? "bg-oak text-ink" : "bg-sand text-bark"}`}>
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      {/* a price sooner: the request is in sessionStorage, so the design joins it */}
      <Link
        href={`/design?room=${room?.planner ?? "kitchen"}&join=1`}
        onClick={closeStart}
        className="group mt-7 flex items-start gap-4 rounded-[20px] bg-bark p-5 text-cream transition-colors hover:bg-bark-deep"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-oak text-ink">
          <PiCube className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-[16.5px] font-bold">Want a price sooner? Draw your room in 3D</span>
          <span className="mt-1 block text-[14px] leading-relaxed text-cream/75">
            Lay out your walls and cabinets and send it. Your details come along, filled in.
          </span>
        </span>
        <PiArrowRight className="ml-auto mt-3 h-5 w-5 shrink-0 text-oak transition-transform group-hover:[transform:translateX(4px)]" aria-hidden="true" />
      </Link>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={closeStart} className="btn btn-line btn-sm">
          Done
        </button>
      </div>
    </div>
  );
}
