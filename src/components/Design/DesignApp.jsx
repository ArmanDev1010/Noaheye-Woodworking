"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PiArrowCounterClockwise, PiArrowLeft, PiCheckBold, PiPaperPlaneTilt } from "react-icons/pi";
import Dialog from "@/components/UI/Dialog";
import Logo from "@/components/UI/Logo";
import { LEAD_KEY } from "@/components/Start/useStart";
import { phoneDisplay, phoneHref } from "@/data/business";
import { BEST_TIMES, checkContact, checkPlace, shapePhone } from "@/lib/fields";

// Tigran's 3D planner (public/planner, made from his file by
// scripts/import-planner.mjs) in a frame on this page, under the website's
// own brown bar. Same origin, so the page talks to it through the bridge
// the import puts in it (window.noaheyeBridge, scripts/planner-bridge.js):
//
//   ?room=vanity   opens a room of that kind, unless the visitor already
//                  drew something
//   ?import=1      shows "Open a design file", for Tigran to open a design
//                  the website emailed him (design.json)
//   ?join=1        they came from the questions' thank-you ("Want a price
//                  sooner?"): the request they just sent (sessionStorage,
//                  with its signed reference) fills in their details
//
// "Send" takes pictures of the design (plan, walls, 3D) and opens a dialog
// for their details, the questions' "You" step's fields plus the city and
// ZIP (the user, round 5: it must always ask, never just know them; from
// the thank-you they're filled in, to check). With a request's reference
// the email says the design belongs to it.
export default function DesignApp() {
  const frameRef = useRef(null);
  const started = useRef(false);
  const [ready, setReady] = useState(false);
  const [importing, setImporting] = useState(false);
  const [lead, setLead] = useState(null);
  const [shot, setShot] = useState(null);
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");

  const bridge = () => frameRef.current?.contentWindow?.noaheyeBridge ?? null;

  // The frame may finish loading before React is here to hear it, so this
  // runs on its load event and once on mount, whichever finds it ready.
  const start = useCallback(() => {
    if (started.current) return;
    const b = frameRef.current?.contentWindow?.noaheyeBridge;
    if (!b) return;
    started.current = true;
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room");
    if (room) b.startRoom(room);
    setImporting(params.get("import") === "1");
    setReady(true);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.addEventListener("load", start);
    if (frame.contentDocument?.readyState === "complete") start();
    if (new URLSearchParams(window.location.search).get("join") === "1") {
      try {
        const saved = JSON.parse(sessionStorage.getItem(LEAD_KEY) || "null");
        if (saved?.ref) setLead(saved);
      } catch {
        // no storage: they fill their details in again
      }
    }
    return () => frame.removeEventListener("load", start);
  }, [start]);

  const send = () => {
    const b = bridge();
    if (!b) return;
    try {
      setShot(b.snapshot());
    } catch {
      // pictures failed: still send the design itself
      setShot({ summary: b.summary(), room: null, images: [] });
    }
    setOpen(true);
  };

  const openFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      bridge()?.open(await file.text());
      setProblem("");
    } catch {
      setProblem("That file isn't a design from the website.");
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-bark">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-cream/10 px-2.5 text-cream 700:h-16 700:gap-3 700:px-5">
        <Link
          href="/"
          className="logo-link flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 transition-colors hover:bg-cream/[0.08]"
          aria-label="Back to the Noaheye website"
        >
          <PiArrowLeft className="h-5 w-5 text-cream/70" aria-hidden="true" />
          <Logo className="h-[40px] w-auto 700:h-[46px]" />
        </Link>
        <span className="pointer-events-none ml-2 hidden border-l border-cream/15 pl-4 font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-cream/60 900:block">
          3D planner
        </span>

        <div className="ml-auto flex items-center gap-2">
          {problem && <span className="hidden text-[14px] font-medium text-[#f0a39b] 700:block">{problem}</span>}
          {importing && (
            <label className="btn btn-sm cursor-pointer border border-cream/25 text-cream hover:bg-cream/10">
              Open a design file
              <input type="file" accept=".json,application/json" onChange={openFile} className="sr-only" />
            </label>
          )}
          <button
            type="button"
            onClick={() => bridge()?.startOver()}
            disabled={!ready}
            className="btn btn-sm border border-cream/25 px-3 text-cream hover:bg-cream/10 550:px-4"
            aria-label="Start over (Undo brings it back)"
          >
            <PiArrowCounterClockwise className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden 550:inline">Start over</span>
          </button>
          <button type="button" onClick={send} disabled={!ready} className="btn btn-sm btn-oak">
            <PiPaperPlaneTilt className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="400:hidden">Send</span>
            <span className="hidden 400:inline">Done? Send for a price</span>
          </button>
        </div>
      </header>

      <iframe ref={frameRef} src="/planner/index.html" title="3D room planner" className="block min-h-0 w-full flex-1 border-0 bg-[#e9e9eb]" />

      <Dialog open={open} onClose={() => setOpen(false)} labelId="send-title" size="lg">
        {shot && (
          <SendDesign
            key={shot.summary?.items?.length ?? 0}
            shot={shot}
            lead={lead}
            onClose={() => setOpen(false)}
            onFix={() => {
              setOpen(false);
              bridge()?.showOverlap?.();
            }}
          />
        )}
      </Dialog>
    </div>
  );
}

// ── Sending the design ─────────────────────────────────────────────────
const INPUT =
  "mt-1.5 block w-full rounded-[14px] border bg-white px-4 py-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

// the questions' select, with their arrow
const SELECT =
  "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22><path d=%22M5 8l5 5 5-5%22 fill=%22none%22 stroke=%22%234b3c30%22 stroke-width=%221.8%22/></svg>')] bg-[length:18px] bg-[position:right_14px_center] bg-no-repeat pr-11";

function SendDesign({ shot, lead, onClose, onFix }) {
  const [values, setValues] = useState(() => ({
    name: lead?.name ?? "",
    phone: lead?.phone ?? "",
    email: lead?.email ?? "",
    city: lead?.city ?? "",
    zip: lead?.zip ?? "",
    best: lead?.best ?? "",
    notes: "",
    website: "",
  }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [problem, setProblem] = useState("");
  const summary = shot.summary;
  const preview = shot.images?.find((i) => i.name === "3d") ?? shot.images?.[0];
  const cabinets = summary?.items?.length ?? 0;
  // what still overlaps in the drawing (the planner puts right what it can)
  const overlaps = summary?.overlaps ?? [];

  const set = (key) => (e) => {
    const value = key === "phone" ? shapePhone(e.target.value) : e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async () => {
    const found = { ...checkContact(values), ...checkPlace(values) };
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`ds-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setStatus("sending");
    setProblem("");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "design", ...values, ref: lead?.ref, design: shot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "We couldn't send it. Please try again.");
      }
      setStatus("sent");
    } catch (error) {
      setStatus("failed");
      setProblem(error.message);
    }
  };

  if (status === "sent") {
    return (
      <div className="px-5 pb-9 pt-10 550:px-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-bark text-cream">
          <PiCheckBold className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 id="send-title" className="mt-5 font-display text-[28px] font-bold leading-tight text-ink">
          Your design is in, {values.name.trim().split(/\s+/)[0]}.
        </h2>
        <p className="mt-2 max-w-[34em] text-[16px] leading-relaxed text-muted">
          We&apos;ll look at every cabinet and call you with a price. Then we come measure for free, so it fits to the
          sixteenth.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={onClose} className="btn btn-bark btn-sm">
            Back to my design
          </button>
          <Link href="/" className="btn btn-line btn-sm">
            To the website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 pt-8 550:px-10 550:pb-10 550:pt-10">
      <p className="pointer-events-none pr-12 font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">
        {lead ? "Joins your request" : "Send your design"}
      </p>
      <h2 id="send-title" className="pointer-events-none mt-2 pr-12 font-display text-[28px] font-bold leading-[1.1] text-ink 550:text-[32px]">
        Almost done. Where do we send your price?
      </h2>
      <p className="pointer-events-none mt-3 max-w-[38em] text-[16px] leading-relaxed text-muted">
        We get your layout with every cabinet and its size, and pictures of it.
        {lead ? " Your details from the request you just sent are filled in: check them and send." : " Leave your details and we'll call you with a price."}
      </p>

      <div className="mt-7 grid gap-5 rounded-[18px] border border-line bg-stone/60 p-4 550:grid-cols-[220px_1fr] 550:items-center 550:p-5">
        {preview && (
          // a data URL the planner just made: nothing for next/image to optimize
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview.url} alt="Your design in 3D" className="aspect-[16/10] w-full rounded-[12px] border border-line object-cover" />
        )}
        <div className="pointer-events-none">
          <p className="font-display text-[19px] font-bold leading-tight text-ink">
            {summary.type} · {cabinets} {cabinets === 1 ? "cabinet" : "cabinets"}
          </p>
          <p className="mt-1.5 text-[14.5px] text-muted">
            {summary.walls.length} walls · {summary.style} · {summary.ceiling} ceiling
          </p>
          {cabinets === 0 && (
            <p className="mt-3 rounded-[10px] bg-oak-soft px-3 py-2 text-[14px] font-medium text-ink">
              No cabinets yet. You can still send the room, or close this and keep going.
            </p>
          )}
        </div>
      </div>
      {overlaps.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[14px] border border-error/30 bg-error/[0.07] px-4 py-3">
          <p className="pointer-events-none min-w-0 flex-1 basis-[16em] text-[14.5px] leading-snug text-ink">
            <span className="font-semibold text-error">Something overlaps.</span> {overlaps[0]}
            {overlaps.length > 1 ? ` (and ${overlaps.length - 1} more)` : ""}. Fix it first, or send it as it is and we&apos;ll sort it out
            with you.
          </p>
          <button type="button" onClick={onFix} className="btn btn-sm btn-line shrink-0">
            Show me
          </button>
        </div>
      )}

      <div className="mt-7 grid gap-4 550:grid-cols-2">
        <>
            <Input id="name" label="Full name" values={values} errors={errors} set={set} autoComplete="name" className="550:col-span-2" />
            <Input id="phone" label="Phone" values={values} errors={errors} set={set} type="tel" inputMode="tel" autoComplete="tel-national" />
            <Input id="email" label="Email" values={values} errors={errors} set={set} type="email" autoComplete="email" />
            <Input id="city" label="City" values={values} errors={errors} set={set} autoComplete="address-level2" />
            <Input id="zip" label="ZIP code" values={values} errors={errors} set={set} autoComplete="postal-code" inputMode="numeric" maxLength={10} />
            <div className="550:col-span-2">
              <label htmlFor="ds-best" className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
                Best time to call
                <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
              </label>
              <select id="ds-best" value={values.best} onChange={set("best")} className={`${INPUT} ${SELECT} border-line`}>
                <option value="">Any time</option>
                {BEST_TIMES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}, {t.hint}
                  </option>
                ))}
              </select>
            </div>
        </>
        <div className="550:col-span-2">
          <label htmlFor="ds-notes" className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
            Anything else?
            <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
          </label>
          <textarea id="ds-notes" rows={2} value={values.notes} onChange={set("notes")} className={`${INPUT} resize-none border-line`} />
        </div>
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="button" onClick={submit} disabled={status === "sending"} className="btn btn-bark">
          <PiPaperPlaneTilt className="h-[18px] w-[18px]" aria-hidden="true" />
          {status === "sending" ? "Sending…" : "Send for my price"}
        </button>
        {phoneHref() && (
          <p className="text-[14px] text-muted">
            Or call{" "}
            <a href={phoneHref()} className="font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4">
              {phoneDisplay()}
            </a>
          </p>
        )}
      </div>
      {problem && (
        <p role="alert" className="mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
          {problem}
        </p>
      )}
    </div>
  );
}

function Input({ id, label, values, errors, set, className = "", ...props }) {
  const err = errors[id];
  return (
    <div className={className}>
      <label htmlFor={`ds-${id}`} className="font-display text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={`ds-${id}`}
        value={values[id]}
        onChange={set(id)}
        aria-invalid={err ? "true" : undefined}
        className={`${INPUT} ${err ? "border-error" : "border-line"}`}
        {...props}
      />
      {err && <p className="mt-1.5 text-[13.5px] font-medium text-error">{err}</p>}
    </div>
  );
}
