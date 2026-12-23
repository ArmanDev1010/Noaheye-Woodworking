"use client";

import { useEffect, useRef, useState } from "react";
import { STEPS } from "@/data/start";
import { forget, sendFiles } from "@/lib/attach-client";
import { checkContact, checkZip, shapePhone } from "@/lib/fields";

export const EMPTY = {
  room: null,
  style: null,
  finish: null,
  city: "",
  zip: "",
  when: null,
  name: "",
  phone: "",
  email: "",
  best: "",
  notes: "",
  website: "", // the honeypot
};

const ADVANCE_DELAY = 300; // long enough to see the pick land, and the build react
export const LEAD_KEY = "noaheye-lead"; // the request, for the 3D planner's "Send" (app/design)

// "Start your project" (round 4): first the choice (`path` null): draw the
// room in the 3D planner, or answer the questions. Answering asks first
// whether it's for a room or one piece (`path` "kind", 12-23, the user:
// "what if the person just wants one piece"), then the room questions
// (`path` "questions") or the piece form (`path` "piece", Shop/useCustom's
// own flow; the shop's ways to a piece of their own open it straight). A
// room already picked (a room page's "Plan my kitchen") skips the "kind".
// `via`: "kind" when the questions or the piece came from it, so the first
// question's Back goes back to it.
// The last question (their details and ZIP, 12-16) sends the request and opens the thank-you (`done`),
// which still offers the planner (the request goes with them in
// sessionStorage, so a design joins it). Once sent, the steps are locked.
// The files they attach on the last step (UI/NotesBox, 12-11) go right
// after the request, one by one, onto its lead in the admin.
export function useStart({ idPrefix, preset = null }) {
  const [path, setPath] = useState(null); // null: the choice; "kind"; "questions"; "piece"
  const [via, setVia] = useState(null);
  const [answers, setAnswers] = useState(() => ({ ...EMPTY, room: preset }));
  const [step, setStep] = useState(preset ? 1 : 0);
  const [reached, setReached] = useState(preset ? 1 : 0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | failed
  const [problem, setProblem] = useState("");
  const [lead, setLead] = useState(null); // the request, once in: { ref, firstName }
  const [done, setDone] = useState(false); // sent: the thank-you
  const [files, setFiles] = useState([]); // their photos or plans (UI/NotesBox)
  const [progress, setProgress] = useState(null); // sending the files: { n, of }
  const [failedFiles, setFailedFiles] = useState(0); // files that didn't go
  const timer = useRef(null);
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => () => clearTimeout(timer.current), []);

  const locked = Boolean(lead);
  const fieldId = (key) => `${idPrefix}-${key}`;

  const goTo = (index) => {
    clearTimeout(timer.current);
    setDir(index >= stepRef.current ? 1 : -1);
    setErrors({});
    setStep(index);
    setReached((r) => Math.max(r, index));
  };
  const pick = (key, value) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => goTo(stepRef.current + 1), ADVANCE_DELAY);
  };
  const set = (key) => (event) => {
    const value = key === "phone" ? shapePhone(event.target.value) : event.target.value;
    setAnswers((a) => ({ ...a, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const choose = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));

  const focusFirst = (found) => {
    const first = Object.keys(found)[0];
    const el = first && document.getElementById(fieldId(first));
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
  };
  const next = () => goTo(Math.min(step + 1, STEPS.length - 1));
  // back from the first question is back to where they came from
  const back = () => {
    if (locked) return;
    if (step > 0) goTo(step - 1);
    else {
      setDir(-1);
      setPath(via === "kind" ? "kind" : null);
    }
  };
  // to the room questions, straight (a room already picked) or from "kind"
  const begin = (from = null) => {
    setDir(1);
    setVia(from);
    setPath("questions");
  };
  // a room, or one piece? (from the choice, or back from either)
  const ask = (dir = 1) => {
    setDir(dir);
    setPath("kind");
  };
  // the piece form, from "kind" or straight from the shop
  const toPiece = (from = null) => {
    setDir(1);
    setVia(from);
    setPath("piece");
  };
  const toChoice = () => {
    setDir(-1);
    setVia(null);
    setPath(null);
  };
  const jump = (index) => {
    if (locked || index === step || index > reached) return;
    goTo(index);
  };

  const send = async () => {
    const found = { ...checkContact(answers), ...checkZip(answers) };
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirst(found);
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
        body: JSON.stringify({ kind: "project", ...answers, attaching: ready.length }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          focusFirst(data.errors);
        }
        throw new Error(data.error || "We couldn't send it. Please try again.");
      }
      const firstName = answers.name.trim().split(/\s+/)[0];
      // the town, named by the server from their ZIP
      const city = data.city ?? "";
      if (city) setAnswers((a) => ({ ...a, city }));
      // (their details too, to fill in the planner's send if they go on to draw)
      const saved = {
        ref: data.ref ?? null,
        firstName,
        room: answers.room,
        name: answers.name,
        phone: answers.phone,
        email: answers.email,
        city,
        zip: answers.zip,
        best: answers.best,
      };
      try {
        sessionStorage.setItem(LEAD_KEY, JSON.stringify(saved));
      } catch {
        // private windows: the planner will ask for their details again
      }
      // their files, on the request's lead (none can be kept on a host
      // without a database: the thank-you asks for them by text)
      let failed = 0;
      if (ready.length) {
        failed = data.attach && data.ref ? await sendFiles(data.ref, ready, (n, of) => setProgress({ n, of })) : ready.length;
        setProgress(null);
      }
      setFailedFiles(failed);
      setLead(saved);
      setStatus("idle");
      setDone(true);
    } catch (error) {
      setStatus("failed");
      setProblem(error.message);
    }
  };

  const reset = () => {
    clearTimeout(timer.current);
    setPath(null);
    setVia(null);
    setAnswers(EMPTY);
    setLead(null);
    setDone(false);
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
  // a Services link with this room picked (the dialog, before anything's sent)
  const presetRoom = (room) => {
    if (!room || locked) return;
    setAnswers((a) => ({ ...a, room }));
    setStep((s) => (s === 0 ? 1 : s));
    setReached((r) => Math.max(r, 1));
  };

  return {
    path,
    via,
    begin,
    ask,
    toPiece,
    toChoice,
    answers,
    step,
    reached,
    dir,
    errors,
    status,
    problem,
    lead,
    done,
    locked,
    files,
    setFiles,
    progress,
    failedFiles,
    fieldId,
    pick,
    set,
    choose,
    next,
    back,
    jump,
    send,
    reset,
    presetRoom,
  };
}
