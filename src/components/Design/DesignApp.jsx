"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PiArrowCounterClockwise, PiArrowLeft, PiCaretDown, PiCaretRight, PiCheckBold, PiPaperPlaneTilt } from "react-icons/pi";
import RoomPicker, { kindName } from "@/components/Design/RoomPicker";
import Dialog from "@/components/UI/Dialog";
import Logo from "@/components/UI/Logo";
import NotesBox from "@/components/UI/NotesBox";
import { LEAD_KEY } from "@/components/Start/useStart";
import { phoneDisplay, phoneHref, smsHref } from "@/data/business";
import { sendFiles } from "@/lib/attach-client";
import { BEST_TIMES, checkContact, checkPlace, shapePhone } from "@/lib/fields";

// Tigran's 3D planner (public/planner, made from his file by
// scripts/import-planner.mjs) in a frame on this page, under the website's
// own brown bar. Same origin, so the page talks to it through the bridge
// the import puts in it (window.noaheyeBridge, scripts/planner-bridge.js):
//
//   ?room=vanity   opens a room of that kind, unless the visitor already
//                  drew something
//
// Without ?room=, an empty planner opens under "What are you designing?"
// (Design/RoomPicker, 12-20): the room picked gives the planner that room's
// cabinets and appliances. Start over asks again; the bar's room button
// (from 900px; the strip under it before) changes it later, keeping what's
// drawn.
//   ?import=1      shows "Open a design file", for Tigran to open a design
//                  the website emailed him (design.json)
//   ?join=1        they came from the questions' thank-you ("Want a price
//                  sooner?"): the request they just sent (sessionStorage,
//                  with its signed reference) fills in their details
//   ?lead=…&file=… a customer's design, opened from its lead in the admin
//                  ("Open in the 3D planner"; only for whoever is signed in)
//
// "Send" takes pictures of the design (plan, walls, 3D) and opens a dialog
// for their details, the questions' "You" step's fields plus the city and
// ZIP (the user, round 5: it must always ask, never just know them; from
// the thank-you they're filled in, to check). With a request's reference
// the design joins that request's lead in the admin; a second Send joins
// the first's. Files they attach (UI/NotesBox) go after it, onto the lead.
//
// The price (Tigran's email, points 5 and 17) moves as they design: the
// planner tells of each change, its cabinets go to /api/price as parts, and
// the range comes back (the rates stay on the server: the list Tigran saves
// at /admin/prices, our estimates until he does). The materials offered
// come from that list too (GET /api/price: names and lines only) and go to
// the planner's sidebar. It's over the drawing, in the bar from 700px and
// in a strip under it on a phone; a tap opens the materials.
export default function DesignApp() {
  const frameRef = useRef(null);
  const started = useRef(false);
  const [ready, setReady] = useState(false);
  const [importing, setImporting] = useState(false);
  const [lead, setLead] = useState(null);
  const [shot, setShot] = useState(null);
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");
  const [priceOpen, setPriceOpen] = useState(false);
  // the room's kind, and the picker: null, "start" (it opened empty),
  // "again" (after Start over) or "change" (from the bar)
  const [kind, setKind] = useState(null);
  const [picker, setPicker] = useState(null);
  const [price, setMaterial] = usePrice(frameRef, ready);
  const choices = useChoices(frameRef, ready);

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
    setKind(b.kind?.() ?? null);
    // a customer's design from its lead in the admin
    const leadId = params.get("lead");
    const file = params.get("file");
    // an empty planner asks what it's for (not when Tigran opens a design)
    if (!room && !b.hasWork?.() && params.get("import") !== "1" && !leadId && b.setKind) setPicker("start");
    if (leadId && file && /^[A-Za-z0-9_-]{12}$/.test(leadId) && /^[a-f0-9]{24}$/.test(file)) {
      fetch(`/api/admin/leads/${leadId}/files/${file}`, { cache: "no-store" })
        .then((res) => {
          if (!res.ok) throw new Error(res.status === 401 ? "Sign in to the admin to open a customer's design." : "That design couldn't be opened.");
          return res.text();
        })
        .then((text) => b.open(text))
        .catch((error) => setProblem(error.message || "That design couldn't be opened."));
    }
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

  // the room's kind follows the planner (a design opened, Undo)
  useEffect(() => {
    const b = frameRef.current?.contentWindow?.noaheyeBridge;
    if (!ready || !b?.onChange || !b.kind) return;
    return b.onChange(() => setKind(b.kind()));
  }, [ready]);

  const pickRoom = (next) => {
    const b = bridge();
    if (!b) return;
    // an empty room opens as one of that kind (a vanity's is smaller, with
    // an open side); after Start over or from the bar, the room stays and
    // its kind changes (Undo keeps working)
    if (picker !== "start" || !b.startRoom(next)) b.setKind?.(next);
    setKind(b.kind?.() ?? next);
    setPicker(null);
  };
  const closePicker = useCallback(() => setPicker(null), []);
  const startOver = () => {
    const b = bridge();
    if (!b) return;
    b.startOver();
    if (!b.hasWork?.() && b.setKind) setPicker("again");
  };

  const send = () => {
    const b = bridge();
    if (!b) return;
    let next;
    try {
      next = b.snapshot();
    } catch {
      // pictures failed: still send the design itself
      next = { summary: b.summary(), room: null, images: [] };
    }
    // what the price went by: the server works the estimate out again for the email
    try {
      next.price = b.priceInput?.() ?? null;
    } catch {
      next.price = null;
    }
    setShot(next);
    setPriceOpen(false);
    setOpen(true);
  };

  const priceText = price?.count ? `${money(price.low)} – ${money(price.high)}` : "Add cabinets";
  const matText = price && choices ? `${labelOf(choices.box, price.box)} · ${labelOf(choices.doors, price.doors)}` : "";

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
    <main className="fixed inset-0 flex flex-col bg-bark">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-cream/10 px-2.5 text-cream 700:h-16 700:gap-3 700:px-5">
        <Link
          href="/"
          className="logo-link flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 transition-colors hover:bg-cream/[0.08]"
          aria-label="Back to the Noaheye website"
        >
          <PiArrowLeft className="h-5 w-5 text-cream/70" aria-hidden="true" />
          <Logo className="h-[26px] w-auto 700:h-[30px]" />
        </Link>
        <span className="pointer-events-none ml-2 hidden border-l border-cream/15 pl-4 font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-cream/60 1440:block">
          3D planner
        </span>
        {/* what it's for: opens the picker to change it */}
        {kind && (
          <button
            type="button"
            onClick={() => setPicker("change")}
            disabled={!ready}
            className="ml-1 hidden h-11 items-center gap-3 rounded-[14px] border border-cream/20 pl-3.5 pr-3 text-left leading-none transition-colors hover:bg-cream/[0.08] 900:flex 1440:ml-2"
            aria-label={`Designing: ${kindName(kind)}. Change the room`}
          >
            <span className="flex flex-col">
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-oak">Designing</span>
              <span className="mt-1 text-[15px] font-semibold text-cream">
                <span className="1280:hidden">{kindName(kind, true)}</span>
                <span className="hidden 1280:inline">{kindName(kind)}</span>
              </span>
            </span>
            <PiCaretDown className="h-4 w-4 text-cream/60" aria-hidden="true" />
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          {problem && <span className="pointer-events-none hidden text-[14px] font-medium text-[#f0a39b] 700:block">{problem}</span>}
          <button
            type="button"
            onClick={() => setPriceOpen(true)}
            disabled={!ready}
            className={`mr-1 hidden h-11 flex-col items-start justify-center rounded-[14px] border border-cream/20 px-3.5 text-left leading-none transition-[background-color,opacity] hover:bg-cream/[0.08] 900:flex ${price?.busy ? "opacity-75" : ""}`}
            aria-label={`Estimate: ${priceText}. ${matText}. See what's in it and change the materials`}
          >
            <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-oak">Estimate</span>
            <span className="mt-1 text-[15px] font-semibold tabular-nums text-cream">{priceText}</span>
          </button>
          {importing && (
            <label className="btn btn-sm cursor-pointer border border-cream/25 text-cream hover:bg-cream/10">
              Open a design file
              <input type="file" accept=".json,application/json" onChange={openFile} className="sr-only" />
            </label>
          )}
          <button
            type="button"
            onClick={startOver}
            disabled={!ready}
            className="btn btn-sm border border-cream/25 px-3 text-cream hover:bg-cream/10 550:px-4"
            aria-label="Start over (Undo brings it back)"
          >
            <PiArrowCounterClockwise className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden 550:inline 700:hidden 1080:inline">Start over</span>
          </button>
          <button type="button" onClick={send} disabled={!ready} className="btn btn-sm btn-oak">
            <PiPaperPlaneTilt className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="400:hidden">Send</span>
            <span className="hidden 400:inline">Done? Send my design</span>
          </button>
        </div>
      </header>

      {/* under 900px: a strip under the bar, the room and the price */}
      <div className="flex h-11 shrink-0 items-stretch border-b border-cream/10 bg-bark-deep text-cream 900:hidden">
        {kind && (
          <button
            type="button"
            onClick={() => setPicker("change")}
            disabled={!ready}
            className="flex shrink-0 items-center gap-1.5 border-r border-cream/10 pl-4 pr-3.5 text-[14px] font-semibold transition-colors hover:bg-cream/[0.06]"
            aria-label={`Designing: ${kindName(kind)}. Change the room`}
          >
            {kindName(kind, true)}
            <PiCaretDown className="h-3.5 w-3.5 text-cream/60" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setPriceOpen(true)}
          disabled={!ready}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 px-4 text-left transition-colors hover:bg-cream/[0.06]"
          aria-label={`Estimate: ${priceText}. ${matText}. See what's in it and change the materials`}
        >
          <span className={`flex min-w-0 items-baseline gap-2.5 transition-opacity ${price?.busy ? "opacity-75" : ""}`}>
            <span className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-oak">Estimate</span>
            <span className="truncate text-[15px] font-semibold tabular-nums">{priceText}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-[13px] text-cream/70">
            <span className="hidden 550:inline">{matText}</span>
            <PiCaretRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <iframe ref={frameRef} src="/planner/index.html" title="3D room planner" className="block h-full w-full border-0 bg-[#e9e9eb]" />
        {picker && <RoomPicker current={kind} changing={picker === "change"} onPick={pickRoom} onClose={closePicker} />}
      </div>

      <Dialog open={priceOpen} onClose={() => setPriceOpen(false)} labelId="price-title">
        <PriceDetails price={price} priceText={priceText} choices={choices} onPick={setMaterial} onSend={send} onClose={() => setPriceOpen(false)} />
      </Dialog>

      <Dialog open={open} onClose={() => setOpen(false)} labelId="send-title" size="lg">
        {shot && (
          <SendDesign
            key={shot.summary?.items?.length ?? 0}
            shot={shot}
            lead={lead}
            price={price}
            choices={choices}
            onSent={(sent) => setLead((l) => ({ ...(l ?? {}), ...sent }))}
            onClose={() => setOpen(false)}
            onFix={() => {
              setOpen(false);
              bridge()?.showOverlap?.();
            }}
          />
        )}
      </Dialog>
    </main>
  );
}

// ── The price ──────────────────────────────────────────────────────────
const money = (n) => `${Math.round(n).toLocaleString("en-US")}`;
const labelOf = (list, value) => list?.find((c) => c.value === value)?.label ?? "";

// The materials offered (/api/price: { box, doors, defaults }, names and
// lines only), given to the planner once it's ready; null until they come.
function useChoices(frameRef, ready) {
  const [choices, setChoices] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/price", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (alive && data?.box?.length && data?.doors?.length) setChoices(data);
      })
      .catch(() => {
        // no list: the planner keeps its sidebar's materials hidden
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (ready && choices) frameRef.current?.contentWindow?.noaheyeBridge?.setChoices?.(choices);
  }, [frameRef, ready, choices]);
  return choices;
}

// The live estimate: { low, high, count, box, doors, busy }, and a way to
// pick a material. Each change in the planner (its bridge's onChange) asks
// the server again, a moment after the last one; the last range stays on
// screen meanwhile.
function usePrice(frameRef, ready) {
  const [price, setPrice] = useState(null);
  useEffect(() => {
    const b = frameRef.current?.contentWindow?.noaheyeBridge;
    if (!ready || !b?.priceInput || !b?.onChange) return;
    let timer = 0;
    let ctrl = null;
    let alive = true;
    const run = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const input = b.priceInput();
        setPrice((p) => ({ ...p, box: input.box, doors: input.doors, busy: true }));
        ctrl?.abort();
        ctrl = new AbortController();
        try {
          const res = await fetch("/api/price", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
            signal: ctrl.signal,
          });
          const data = await res.json();
          // the materials it went by (the ones picked, or the defaults if those aren't offered now)
          if (alive && res.ok) setPrice({ low: data.low, high: data.high, count: data.count, box: data.box ?? input.box, doors: data.doors ?? input.doors, busy: false });
        } catch (error) {
          // a newer one is on its way, or no connection: the last range stays
          if (alive && error?.name !== "AbortError") setPrice((p) => ({ ...p, busy: false }));
        }
      }, 200);
    };
    run();
    const off = b.onChange(run);
    return () => {
      alive = false;
      off?.();
      clearTimeout(timer);
      ctrl?.abort();
    };
  }, [frameRef, ready]);

  const pick = useCallback(
    (key, value) => {
      setPrice((p) => ({ ...p, [key]: value }));
      frameRef.current?.contentWindow?.noaheyeBridge?.setMaterials?.({ [key]: value });
    },
    [frameRef],
  );
  return [price, pick];
}

// what the estimate is, the materials it goes by, and what isn't in it
function PriceDetails({ price, priceText, choices, onPick, onSend, onClose }) {
  const count = price?.count ?? 0;
  return (
    <div className="px-5 pb-8 pt-8 550:px-10 550:pb-10 550:pt-10">
      <p className="pointer-events-none pr-12 font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">Your estimate</p>
      <h2
        id="price-title"
        className={`pointer-events-none mt-2 pr-12 font-display text-[32px] font-bold leading-[1.1] tabular-nums text-ink transition-opacity 550:text-[38px] ${price?.busy ? "opacity-60" : ""}`}
      >
        {count ? priceText : "Add cabinets to see a price"}
      </h2>
      <p className="pointer-events-none mt-3 max-w-[36em] text-[16px] leading-relaxed text-muted">
        {count
          ? `For the ${count} ${count === 1 ? "cabinet" : "cabinets and panels"} in your design, made in our shop, delivered and installed. It moves as you design.`
          : "Put cabinets in your room and the price comes up here, and moves as you design."}
      </p>

      {choices && (
        <>
          <Choices title="Cabinet boxes" name="box" list={choices.box} value={price?.box ?? choices.defaults?.box} onPick={onPick} cols="550:grid-cols-2" />
          <Choices title="Doors and drawer fronts" name="doors" list={choices.doors} value={price?.doors ?? choices.defaults?.doors} onPick={onPick} cols="grid-cols-2" />
        </>
      )}

      <p className="pointer-events-none mt-7 rounded-[14px] bg-stone/70 px-4 py-3 text-[14.5px] leading-relaxed text-muted">
        <span className="font-semibold text-ink">Not in it:</span> countertops, appliances, sinks and faucets. This is an estimate before we
        measure: after a free measure at your home we confirm your exact price.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="button" onClick={onSend} className="btn btn-bark">
          <PiPaperPlaneTilt className="h-[18px] w-[18px]" aria-hidden="true" />
          Send my design
        </button>
        <button type="button" onClick={onClose} className="btn btn-line">
          Keep designing
        </button>
      </div>
    </div>
  );
}

function Choices({ title, name, list, value, onPick, cols }) {
  return (
    <fieldset className="mt-7">
      <legend className="pointer-events-none font-display text-[13px] font-semibold text-ink">{title}</legend>
      <div className={`mt-2.5 grid gap-2.5 ${cols}`}>
        {list.map((c) => {
          const on = c.value === value;
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => onPick(name, c.value)}
              aria-pressed={on}
              className={`rounded-[14px] border px-4 py-3 text-left transition-colors ${on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/40"}`}
            >
              <span className="block font-display text-[15px] font-semibold">{c.label}</span>
              <span className={`mt-0.5 block text-[13.5px] leading-snug ${on ? "text-cream/75" : "text-muted"}`}>{c.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// ── Sending the design ─────────────────────────────────────────────────
const INPUT =
  "mt-1.5 block w-full rounded-[14px] border bg-white px-4 py-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

// the questions' select, with their arrow (globals.css)
const SELECT =
  "select-arrow pr-11";

function SendDesign({ shot, lead, price, choices, onSent, onClose, onFix }) {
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
  const [files, setFiles] = useState([]); // their photos or plans (UI/NotesBox)
  const [progress, setProgress] = useState(null); // sending the files: { n, of }
  const [failedFiles, setFailedFiles] = useState(0);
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
    if (files.some((f) => f.pending)) return; // still being made ready
    const ready = files.filter((f) => f.blob && !f.error);
    setStatus("sending");
    setProblem("");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "design", ...values, ref: lead?.ref, design: shot, attaching: ready.length }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "We couldn't send it. Please try again.");
      }
      // a later Send joins this one's lead, their details filled in
      if (data.ref) onSent({ ...values, ref: data.ref, notes: undefined, website: undefined });
      let failed = 0;
      if (ready.length) {
        failed = data.attach && data.ref ? await sendFiles(data.ref, ready, (n, of) => setProgress({ n, of })) : ready.length;
        setProgress(null);
      }
      setFailedFiles(failed);
      setStatus("sent");
    } catch (error) {
      setStatus("failed");
      setProblem(error.message);
    }
  };

  if (status === "sent") {
    return (
      <div className="px-5 pb-9 pt-10 550:px-10">
        <span className="pointer-events-none grid h-12 w-12 place-items-center rounded-full bg-bark text-cream">
          <PiCheckBold className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 id="send-title" className="pointer-events-none mt-5 font-title text-[30px] font-[500] leading-[1.12] text-ink">
          Your design is in, {values.name.trim().split(/\s+/)[0]}.
        </h2>
        <p className="pointer-events-none mt-2 max-w-[34em] text-[16px] leading-relaxed text-muted">
          We&apos;ll look at every cabinet and call you with a price. Then we come measure for free, so it fits to the
          sixteenth.
        </p>
        {failedFiles > 0 && (
          <p className="mt-4 max-w-[34em] rounded-[14px] bg-oak-soft px-4 py-3 text-[14.5px] leading-snug text-ink">
            <span className="pointer-events-none">
              {failedFiles === 1 ? "One of your files" : `${failedFiles} of your files`} didn&apos;t come through.{" "}
            </span>
            <a href={smsHref("Hi Noaheye, here are the photos for my design.")} className="font-semibold underline decoration-oak decoration-2 underline-offset-4">
              Text {failedFiles === 1 ? "it" : "them"} to us at {phoneDisplay()}
            </a>
          </p>
        )}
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
      <h2 id="send-title" className="pointer-events-none mt-2 pr-12 font-title text-[30px] font-[500] leading-[1.12] text-ink 550:text-[35px]">
        Almost done. Where do we send your exact price?
      </h2>
      <p className="pointer-events-none mt-3 max-w-[38em] text-[16px] leading-relaxed text-muted">
        We get your layout with every cabinet and its size, and pictures of it.
        {lead ? " Your details from the request you just sent are filled in: check them and send." : " Leave your details and we'll call you with your exact price."}
      </p>

      <div className="mt-7 grid gap-5 rounded-[18px] border border-line bg-stone/60 p-4 550:grid-cols-[220px_1fr] 550:items-center 550:p-5">
        {preview && (
          // a data URL the planner just made: nothing for next/image to optimize
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview.url} alt="Your design in 3D" className="pointer-events-none aspect-[16/10] w-full rounded-[12px] border border-line object-cover" />
        )}
        <div className="pointer-events-none">
          <p className="font-display text-[19px] font-bold leading-tight text-ink">
            {summary.type} · {cabinets} {cabinets === 1 ? "cabinet" : "cabinets"}
          </p>
          <p className="mt-1.5 text-[14.5px] text-muted">
            {summary.walls.length} walls · {summary.style} · {summary.ceiling} ceiling
          </p>
          {price?.count > 0 && (
            <p className="mt-3 text-[14.5px] text-muted">
              Estimate{" "}
              <span className="font-semibold tabular-nums text-ink">
                {money(price.low)} – {money(price.high)}
              </span>
              {choices && (
                <>
                  <br />
                  {labelOf(choices.box, price.box)} boxes · {labelOf(choices.doors, price.doors).toLowerCase()} doors
                </>
              )}
            </p>
          )}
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
          <NotesBox
            id="ds-notes"
            value={values.notes}
            onChange={set("notes")}
            files={files}
            setFiles={setFiles}
            placeholder="Anything about the room, a photo of it, a plan…"
          />
        </div>
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="button" onClick={submit} disabled={status === "sending" || files.some((f) => f.pending)} className="btn btn-bark">
          <PiPaperPlaneTilt className="h-[18px] w-[18px]" aria-hidden="true" />
          {progress
            ? `Sending files, ${progress.n} of ${progress.of}…`
            : status === "sending"
              ? "Sending…"
              : files.some((f) => f.pending)
                ? "Getting files ready…"
                : "Send for my exact price"}
        </button>
        {phoneHref() && (
          <p className="pointer-events-none text-[14px] text-muted">
            Or call{" "}
            <a href={phoneHref()} className="pointer-events-auto font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4">
              {phoneDisplay()}
            </a>
          </p>
        )}
      </div>
      {problem && (
        <p role="alert" className="pointer-events-none mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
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
      {err && <p className="pointer-events-none mt-1.5 text-[13.5px] font-medium text-error">{err}</p>}
    </div>
  );
}
