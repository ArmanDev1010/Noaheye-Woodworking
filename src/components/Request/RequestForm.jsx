"use client";

import { useId, useRef, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import { BEST_TIMES, FIELD_ORDER, PROJECTS, check, shapePhone } from "@/lib/fields";

// The one request form: the free measure dialog, the homepage's form, and
// "Send my design" (kind "design", with the designer's pictures and data in
// `design`). Every text field is 16px or larger, or an iPhone zooms in as
// it's tapped and stays zoomed (LeTara's lesson). A send turned away scrolls
// the first field to fix into the middle and focuses it.
export default function RequestForm({ kind = "measure", dark = false, project = null, design = null, onSent, submitLabel }) {
  const uid = useId();
  const id = (name) => `${uid}-${name}`;
  const [values, setValues] = useState({ project, name: "", phone: "", email: "", zip: "", best: "", notes: "", website: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const formRef = useRef(null);

  const set = (name) => (event) => {
    const value = name === "phone" ? shapePhone(event.target.value) : event.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) {
      setErrors((e) => {
        const next = { ...e };
        delete next[name];
        return next;
      });
    }
  };

  const showFirst = (errs) => {
    const first = FIELD_ORDER.find((k) => errs[k]);
    const el = first && formRef.current?.querySelector(`[name="${first}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const errs = check(values);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setMessage("");
      showFirst(errs);
      return;
    }
    setSending(true);
    setMessage("");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, kind, design }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          showFirst(data.errors);
        }
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }
      onSent?.({ name: values.name.trim().split(/\s+/)[0], project: values.project });
    } catch {
      setMessage("We couldn't send it. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const label = `pointer-events-none block text-[14px] font-semibold ${dark ? "text-white/75" : "text-ink/75"}`;
  const input = (bad) =>
    `mt-1.5 block w-full rounded-[12px] border px-4 py-3 text-[16px] outline-none transition-colors ${
      dark
        ? `bg-white/[0.06] text-white placeholder:text-white/35 ${bad ? "border-red-bright" : "border-white/15 focus:border-white/60"}`
        : `bg-white text-ink placeholder:text-ink/35 ${bad ? "border-red" : "border-hair focus:border-ink"}`
    }`;
  const errorText = `pointer-events-none mt-1.5 text-[14px] font-medium ${dark ? "text-red-bright" : "text-red"}`;

  const field = (name, title, props = {}) => (
    <div>
      <label htmlFor={id(name)} className={label}>
        {title}
      </label>
      <input
        id={id(name)}
        name={name}
        value={values[name]}
        onChange={set(name)}
        aria-invalid={errors[name] ? "true" : undefined}
        aria-describedby={errors[name] ? id(`${name}-error`) : undefined}
        className={input(errors[name])}
        {...props}
      />
      {errors[name] && (
        <p id={id(`${name}-error`)} className={errorText}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-5">
      <fieldset>
        <legend className={label}>What are we building?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROJECTS.map((p) => (
            <label key={p} className="relative">
              <input
                type="radio"
                name={id("project")}
                value={p}
                checked={values.project === p}
                onChange={() => setValues((v) => ({ ...v, project: p }))}
                className="peer sr-only"
              />
              <span
                className={`inline-flex min-h-[42px] cursor-pointer items-center rounded-full border px-4 text-[15px] font-semibold transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red ${
                  dark
                    ? "border-white/20 text-white/85 hover:border-white/60 peer-checked:border-red peer-checked:bg-red peer-checked:text-white"
                    : "border-hair bg-white text-ink hover:border-ink peer-checked:border-red peer-checked:bg-red peer-checked:text-white"
                }`}
              >
                {p}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 550:grid-cols-2">
        {field("name", "Your name", { autoComplete: "name" })}
        {field("phone", "Phone", { type: "tel", inputMode: "tel", autoComplete: "tel-national", placeholder: "(555) 555-0123" })}
        {field("email", "Email", { type: "email", inputMode: "email", autoComplete: "email" })}
        {field("zip", "ZIP code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 10 })}
      </div>

      <div className="grid gap-5 550:grid-cols-2">
        <div>
          <label htmlFor={id("best")} className={label}>
            Best time to call <span className="font-normal opacity-70">(optional)</span>
          </label>
          <select id={id("best")} name="best" value={values.best} onChange={set("best")} className={`${input(false)} appearance-none`}>
            <option value="">Any time</option>
            {BEST_TIMES.filter((t) => t.value !== "anytime").map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={id("notes")} className={label}>
          Anything we should know? <span className="font-normal opacity-70">(optional)</span>
        </label>
        <textarea
          id={id("notes")}
          name="notes"
          rows={3}
          value={values.notes}
          onChange={set("notes")}
          placeholder={kind === "design" ? "Colors, finishes, the appliances you have…" : "The room, your timing, what you have in mind…"}
          className={`${input(false)} resize-y`}
        />
      </div>

      {/* only bots fill this in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Leave this empty</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
      </div>

      {message && (
        <p role="alert" className={`pointer-events-none text-[15px] font-semibold ${dark ? "text-red-bright" : "text-red"}`}>
          {message}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button type="submit" disabled={sending} className="btn btn-red w-full 550:w-auto 550:self-start">
          {sending ? "Sending…" : submitLabel || (kind === "design" ? "Send my design" : "Book my free measure")}
          {!sending && <HiArrowRight className="h-5 w-5" aria-hidden="true" />}
        </button>
        <p className={`pointer-events-none text-[13px] leading-snug ${dark ? "text-white/50" : "text-soft"}`}>
          We use your details only to get back to you about your project.
        </p>
      </div>
    </form>
  );
}
