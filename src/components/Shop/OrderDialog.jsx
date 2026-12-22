"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HiCheck } from "react-icons/hi2";
import { DoorIcon, SWATCH } from "@/components/Shop/shopBits";
import Dialog from "@/components/UI/Dialog";
import PillButton from "@/components/UI/PillButton";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { checkContact, checkZip, shapePhone } from "@/lib/fields";
import { dollars } from "@/lib/shop/fields";

// Ordering a piece from the shop (12-22): what they picked, with its price,
// over the few things we need to call them (name, phone, email, the ZIP it
// goes to) and anything they'd like to say. Nothing is charged: it goes in
// as a lead in the admin, marked as an order (app/api/request, kind "shop"),
// and we call. The server works the price out again from its own list.

const INPUT =
  "mt-1 block w-full rounded-[14px] border bg-white px-4 py-2.5 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";
const EMPTY = { name: "", phone: "", email: "", zip: "", notes: "", website: "" };

export default function OrderDialog({ open, onClose, piece, pick, size, finish, style, each, total }) {
  const { setOrderOpen } = useStartDialog();
  const uid = useId();
  const fid = (k) => `${uid}-${k}`;
  const labelId = fid("title");
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState(null);
  const [done, setDone] = useState(null);
  const form = useRef(null);

  // the page's scroll held while it's open (StartContext: the one lock)
  useEffect(() => {
    setOrderOpen(open);
    return () => setOrderOpen(false);
  }, [open, setOrderOpen]);

  // a new order after one sent starts clean
  useEffect(() => {
    if (open && done) {
      setDone(null);
      setValues((v) => ({ ...v, notes: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (k) => (e) => {
    const v = k === "phone" ? shapePhone(e.target.value) : e.target.value;
    setValues((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const errs = { ...checkContact(values), ...checkZip(values) };
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      const first = ["name", "email", "phone", "zip"].find((k) => errs[k]);
      form.current?.querySelector(`#${CSS.escape(fid(first))}`)?.focus();
      return;
    }
    setSending(true);
    setProblem(null);
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "shop", piece: piece.slug, size: pick.size, finish: pick.finish, style: pick.style, qty: pick.qty, ...values }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setProblem(data.error ?? "We couldn't send it. Please try again, or call us.");
        return;
      }
      setDone({ name: values.name.trim().split(/\s+/)[0], phone: values.phone, city: data.city ?? null, total: data.total ?? total });
    } catch {
      setProblem("We couldn't reach the website. Check your connection and try again, or call us.");
    } finally {
      setSending(false);
    }
  };

  const err = (k) => errors[k];
  const field = (k, label, props = {}, className = "") => (
    <div className={className}>
      <label htmlFor={fid(k)} className="font-display text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={fid(k)}
        name={k}
        value={values[k]}
        onChange={set(k)}
        aria-invalid={err(k) ? "true" : undefined}
        aria-describedby={err(k) ? `${fid(k)}-err` : undefined}
        className={`${INPUT} ${err(k) ? "border-error" : "border-line"}`}
        {...props}
      />
      {err(k) && (
        <p id={`${fid(k)}-err`} className="pointer-events-none mt-1.5 text-[13.5px] font-medium text-error">
          {err(k)}
        </p>
      )}
    </div>
  );

  return (
    <Dialog open={open} onClose={onClose} labelId={labelId} size="md">
      <div className="p-5 pt-6 550:p-8 550:pt-9">
        {done ? (
          <div className="pr-10">
            <span aria-hidden="true" className="thanks-pop grid h-12 w-12 place-items-center rounded-full bg-bark text-oak">
              <HiCheck className="h-6 w-6" />
            </span>
            <h2 id={labelId} className="pointer-events-none mt-5 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[36px]">
              Your order is in, {done.name}.
            </h2>
            <p className="pointer-events-none mt-3 max-w-[30em] text-pretty text-[16.5px] leading-relaxed text-muted">
              We&apos;ll call you at <span className="whitespace-nowrap font-semibold text-ink">{done.phone}</span> to go over it and set the day we bring it
              {done.city ? ` to ${done.city}` : ""}. You pay nothing until we&apos;ve talked.
            </p>
            <Summary piece={piece} pick={pick} size={size} finish={finish} style={style} each={each} total={done.total} className="mt-6" />
            <div className="mt-7">
              <PillButton look="bark" onClick={onClose}>
                Done
              </PillButton>
            </div>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate>
            <p className="pointer-events-none font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak-deep">Your order</p>
            <h2 id={labelId} className="pointer-events-none mt-2 pr-12 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[34px]">
              Order {pick.qty > 1 ? `${pick.qty} ${piece.plural.toLowerCase()}` : `this ${piece.noun}`}
            </h2>
            <Summary piece={piece} pick={pick} size={size} finish={finish} style={style} each={each} total={total} className="mt-5" />

            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-3.5 550:gap-x-4">
              {field("name", "Full name", { autoComplete: "name" }, "col-span-2 550:col-span-1")}
              {field("email", "Email", { type: "email", autoComplete: "email" }, "col-span-2 550:col-span-1")}
              {field("phone", "Phone", { type: "tel", inputMode: "tel", autoComplete: "tel-national", placeholder: "(747) 555-0123" })}
              {field("zip", "ZIP code", { autoComplete: "postal-code", inputMode: "numeric", placeholder: "91344", maxLength: 10 })}
              <div className="col-span-2">
                <label htmlFor={fid("notes")} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
                  Anything else?
                  <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
                </label>
                <textarea
                  id={fid("notes")}
                  name="notes"
                  rows={2}
                  value={values.notes}
                  onChange={set("notes")}
                  maxLength={2000}
                  placeholder="A paint color, a day that suits you, stairs to the room…"
                  className={`${INPUT} resize-none border-line`}
                />
              </div>
              {/* only bots fill this */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} className="absolute -left-[9999px] h-px w-px opacity-0" aria-hidden="true" />
            </div>

            {problem && (
              <p role="alert" className="mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
                {problem}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 550:flex-row 550:items-center 550:justify-between">
              <PillButton look="bark" type="submit" center="phone" disabled={sending}>
                {sending ? "Sending…" : "Send my order"}
              </PillButton>
              <p className="pointer-events-none text-pretty text-[13.5px] leading-snug text-muted 550:max-w-[17em] 550:text-right">
                Nothing is charged now. We call you to confirm it.
              </p>
            </div>
            {phoneHref() && (
              <p className="pointer-events-none mt-4 text-[13.5px] text-muted">
                Rather talk?{" "}
                <a href={phoneHref()} className="pointer-events-auto whitespace-nowrap font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark">
                  Call {phoneDisplay()}
                </a>
              </p>
            )}
          </form>
        )}
      </div>
    </Dialog>
  );
}

// what's being ordered, as a line on a docket
function Summary({ piece, pick, size, finish, style, each, total, className = "" }) {
  return (
    <div className={`pointer-events-none rounded-[16px] border border-line bg-stone/60 p-4 550:p-5 ${className}`}>
      <div className="flex items-start gap-3.5">
        <span aria-hidden="true" className="mt-0.5 h-9 w-9 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)]" style={{ background: SWATCH[pick.finish] }} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-semibold text-ink">
            {pick.qty > 1 ? `${pick.qty} × ` : ""}
            {piece.name}, {size.w} in
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[14px] text-muted">
            <span>{finish}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted/50" />
            <span className="inline-flex items-center gap-1">
              <DoorIcon style={pick.style} className="h-4 w-4" />
              {style}
            </span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted/50" />
            <span className="tabular-nums">
              {size.w} × {size.d} × {size.h} in
            </span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-[19px] font-semibold tabular-nums text-ink">{total == null ? "" : dollars(total)}</p>
          {pick.qty > 1 && each != null && <p className="mt-0.5 text-[12.5px] tabular-nums text-muted">{dollars(each)} each</p>}
        </div>
      </div>
      <p className="mt-3 border-t border-line pt-3 text-[13px] text-muted">Delivery included in Los Angeles, Ventura and Orange counties.</p>
    </div>
  );
}
