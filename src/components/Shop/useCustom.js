"use client";

import { useEffect, useRef, useState } from "react";
import { forget, sendFiles } from "@/lib/attach-client";
import { checkContact, checkZip, shapePhone } from "@/lib/fields";
import { LIMITS, checkSize, finishOf, inches, otherOf, pieceOf } from "@/lib/shop/custom";

// The form for a piece of their own (Shop/CustomDialog): four questions,
// then where we call them. Each answer fills a blank of the sentence over
// the drawing ("A walnut bench for the entryway, 60 inches long"), so the
// questions can be answered in any order: a blank tapped is its question,
// and "Continue" goes to the next one still empty. A pick moves on by
// itself after a moment (as the room questions do); the size waits for
// "Continue" (it's typed). Sent, the steps are locked and the thank-you
// shows; their files go after it, one by one, onto its lead.

export const STEPS = ["piece", "wood", "room", "size", "you"];
const YOU = STEPS.length - 1;
const ADVANCE_DELAY = 320;

const EMPTY = {
  piece: null,
  other: "", // what "something else" is
  wood: null,
  room: null,
  W: "",
  D: "",
  H: "",
  unsure: false, // the size: sized when we talk
  name: "",
  email: "",
  phone: "",
  zip: "",
  notes: "",
  website: "", // the honeypot
};

const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
const asText = (n) => (n == null ? "" : String(n));

export function useCustom({ idPrefix }) {
  const [answers, setAnswers] = useState(EMPTY);
  const [sized, setSized] = useState(false); // the size answered
  const [good, setGood] = useState({}); // the last size typed that made sense, by key
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | failed
  const [problem, setProblem] = useState("");
  const [lead, setLead] = useState(null); // sent: { firstName, city }
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [failedFiles, setFailedFiles] = useState(0);
  const touched = useRef(false); // a size typed: a new piece keeps it
  const timer = useRef(null);
  const stepRef = useRef(step);
  stepRef.current = step;
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const sizedRef = useRef(sized);
  sizedRef.current = sized;

  useEffect(() => () => clearTimeout(timer.current), []);

  const done = Boolean(lead);
  const fieldId = (key) => `${idPrefix}-${key}`;

  const answeredIn = (a, isSized, id) =>
    id === "piece" ? Boolean(a.piece && (a.piece !== "other" || otherOf(a.other))) : id === "wood" ? Boolean(a.wood) : id === "room" ? Boolean(a.room) : id === "size" ? isSized : false;
  const answered = (id) => answeredIn(answers, sized, id);

  const goTo = (index) => {
    clearTimeout(timer.current);
    setDir(index >= stepRef.current ? 1 : -1);
    setErrors({});
    setStep(index);
    setReached((r) => Math.max(r, index));
  };
  // the next question still empty after this one (then those before it),
  // else where we call them
  const nextOf = (from, a = answersRef.current, isSized = sizedRef.current) => {
    for (let k = 1; k < YOU; k++) {
      const i = (from + k) % YOU;
      if (i !== from && !answeredIn(a, isSized, STEPS[i])) return i;
    }
    return YOU;
  };
  const next = () => goTo(nextOf(stepRef.current));

  const pick = (key, value) => {
    if (done) return;
    setAnswers((a) => {
      const n = { ...a, [key]: value };
      // a new piece comes at its usual size, unless they've typed one
      if (key === "piece" && !touched.current) {
        const p = pieceOf(value);
        if (p) Object.assign(n, { W: asText(p.W), D: asText(p.D), H: asText(p.H) });
      }
      answersRef.current = n;
      return n;
    });
    if (key === "piece" && !touched.current) setGood({});
    clearTimeout(timer.current);
    // "something else" waits for what it is
    if (key === "piece" && value === "other") return;
    timer.current = setTimeout(() => goTo(nextOf(stepRef.current)), ADVANCE_DELAY);
  };

  const set = (key) => (event) => {
    const value = key === "phone" ? shapePhone(event.target.value) : event.target.value;
    setAnswers((a) => ({ ...a, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // a size typed, or a step of an inch either way
  const setDim = (key, value) => {
    touched.current = true;
    setSized(false);
    setAnswers((a) => ({ ...a, [key]: value, unsure: false }));
    const n = inches(value);
    if (n != null && n >= LIMITS[key][0] && n <= LIMITS[key][1]) setGood((g) => ({ ...g, [key]: n }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const nudge = (key, by) => {
    const p = pieceOf(answers.piece);
    const now = inches(answers[key]) ?? p?.[key] ?? 24;
    setDim(key, asText(clamp(Math.round(now) + by, LIMITS[key])));
  };
  const setUnsure = (on) => {
    setSized(false);
    setErrors({});
    setAnswers((a) => ({ ...a, unsure: on }));
  };
  // "Continue" on the size: checked, then on
  const confirmSize = () => {
    if (!answers.unsure) {
      const bad = checkSize(answers);
      if (Object.keys(bad).length) {
        setErrors(bad);
        document.getElementById(fieldId(Object.keys(bad)[0]))?.focus();
        return;
      }
      setAnswers((a) => ({ ...a, W: asText(inches(a.W)), D: asText(inches(a.D)), H: asText(inches(a.H)) }));
    }
    setSized(true);
    sizedRef.current = true;
    goTo(nextOf(stepRef.current, answersRef.current, true));
  };

  const back = () => {
    if (done || step === 0) return;
    goTo(step - 1);
  };
  const jump = (index) => {
    if (done || index === step) return;
    if (index <= reached || answered(STEPS[index])) goTo(index);
  };

  // the size as the drawing and the sentence show it: what's typed; past
  // the most we build, the most (its error says so); a number half typed
  // (7 on the way to 72) or none, the last one that made sense
  const size = (() => {
    const p = pieceOf(answers.piece);
    const out = {};
    for (const k of ["W", "D", "H"]) {
      const v = inches(answers[k]);
      const [lo, hi] = LIMITS[k];
      out[k] = v != null && v > hi ? hi : v != null && v >= lo ? v : (good[k] ?? p?.[k] ?? null);
    }
    return out;
  })();

  const send = async () => {
    const found = { ...checkContact(answers), ...checkZip(answers) };
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(fieldId(Object.keys(found)[0]))?.focus();
      return;
    }
    // a question left empty: back to it
    const empty = STEPS.slice(0, YOU).findIndex((id) => !answered(id));
    if (empty >= 0) {
      goTo(empty);
      return;
    }
    if (files.some((f) => f.pending)) return;
    const ready = files.filter((f) => f.blob && !f.error);
    setStatus("sending");
    setProblem("");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "custom",
          piece: answers.piece,
          other: answers.other,
          wood: answers.wood,
          room: answers.room,
          size: answers.unsure ? null : { W: answers.W, D: answers.D, H: answers.H },
          name: answers.name,
          email: answers.email,
          phone: answers.phone,
          zip: answers.zip,
          notes: answers.notes,
          website: answers.website,
          attaching: ready.length,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          const first = Object.keys(data.errors)[0];
          const at = { piece: 0, other: 0, wood: 1, room: 2, W: 3, D: 3, H: 3 }[first];
          if (at != null) goTo(at);
        }
        throw new Error(data.error || "We couldn't send it. Please try again, or call us.");
      }
      let failed = 0;
      if (ready.length) {
        failed = data.attach && data.ref ? await sendFiles(data.ref, ready, (n, of) => setProgress({ n, of })) : ready.length;
        setProgress(null);
      }
      setFailedFiles(failed);
      setLead({ firstName: answers.name.trim().split(/\s+/)[0], city: data.city ?? "" });
      setStatus("idle");
    } catch (error) {
      setStatus("failed");
      setProblem(error.message);
    }
  };

  const reset = () => {
    clearTimeout(timer.current);
    touched.current = false;
    setAnswers(EMPTY);
    setSized(false);
    setGood({});
    setLead(null);
    files.forEach(forget);
    setFiles([]);
    setProgress(null);
    setFailedFiles(0);
    setErrors({});
    setStatus("idle");
    setProblem("");
    setDir(-1);
    setStep(0);
    setReached(0);
  };

  // from a piece's page: that piece (or what it's called, if the form has
  // no drawing of it), its finish and the size picked; on to the size
  // (called right after reset() when the form opens again after a thank-you)
  const preset = ({ piece, name, wood, size: s }) => {
    const p = pieceOf(piece);
    const other = !p && name ? otherOf(name) : "";
    if (!p && !other) return;
    touched.current = Boolean(s);
    setSized(false);
    setGood({});
    setAnswers((a) => ({
      ...a,
      piece: p ? p.id : "other",
      other: p ? a.other : other,
      wood: finishOf(wood) ? wood : a.wood,
      W: asText(s?.w ?? p?.W ?? a.W),
      D: asText(s?.d ?? p?.D ?? a.D),
      H: asText(s?.h ?? p?.H ?? a.H),
      unsure: false,
    }));
    setDir(1);
    setErrors({});
    setStep(3);
    setReached((r) => Math.max(r, 3));
  };

  return {
    answers,
    size,
    sized,
    step,
    id: STEPS[step],
    reached,
    dir,
    errors,
    status,
    problem,
    lead,
    done,
    locked: done,
    files,
    setFiles,
    progress,
    failedFiles,
    fieldId,
    answered,
    pick,
    set,
    setDim,
    nudge,
    setUnsure,
    confirmSize,
    next,
    back,
    jump,
    send,
    reset,
    preset,
  };
}
