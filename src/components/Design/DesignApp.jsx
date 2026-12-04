"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiArrowLeft, HiArrowPath, HiPaperAirplane } from "react-icons/hi2";
import RequestForm from "@/components/Request/RequestForm";
import Thanks from "@/components/Request/Thanks";
import Dialog from "@/components/UI/Dialog";
import Wordmark from "@/components/UI/Wordmark";
import { PROJECT_FOR_ROOM } from "@/data/builds";

// Tigran's room designer (public/planner, made from his file by
// scripts/import-planner.mjs) in a frame on this page, under the website's
// own bar. Same origin, so the page talks to it through the bridge the
// import puts in it (window.noaheyeBridge, scripts/planner-bridge.js):
//
//   ?room=vanity   opens a room of that kind (from "What we build"), unless
//                  the visitor already drew something
//   ?import=1      shows "Open a design file", for Tigran to open a design
//                  the website emailed him (design.json)
//
// "Send my design" takes pictures of the design (plan, walls, 3D) and opens
// the request form with them.
export default function DesignApp() {
  const frameRef = useRef(null);
  const started = useRef(false);
  const [ready, setReady] = useState(false);
  const [importing, setImporting] = useState(false);
  const [shot, setShot] = useState(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(null);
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
    return () => frame.removeEventListener("load", start);
  }, [start]);

  const send = () => {
    const b = bridge();
    if (!b) return;
    setProblem("");
    try {
      setShot(b.snapshot());
    } catch {
      // pictures failed: still send the design itself
      setShot({ summary: b.summary(), room: null, images: [] });
    }
    setSent(null);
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

  const summary = shot?.summary;
  const preview = shot?.images?.find((i) => i.name === "3d") ?? shot?.images?.[0];
  const cabinets = summary?.items?.length ?? 0;

  return (
    <div className="fixed inset-0 flex flex-col bg-coal">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-white/10 px-2.5 text-white 700:h-16 700:gap-3 700:px-5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-[10px] py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-white/[0.07]"
          aria-label="Back to the Noaheye website"
        >
          <HiArrowLeft className="h-5 w-5 text-white/70" aria-hidden="true" />
          <Wordmark size={17} />
        </Link>
        <span className="pointer-events-none ml-2 hidden border-l border-white/15 pl-4 font-cond text-[15px] font-semibold uppercase tracking-[0.2em] text-white/55 900:block">
          Room designer
        </span>

        <div className="ml-auto flex items-center gap-2">
          {problem && <span className="hidden text-[14px] font-medium text-red-bright 700:block">{problem}</span>}
          {importing && (
            <label className="btn btn-sm btn-line-dark cursor-pointer">
              Open a design file
              <input type="file" accept=".json,application/json" onChange={openFile} className="sr-only" />
            </label>
          )}
          <button
            type="button"
            onClick={() => bridge()?.startOver()}
            disabled={!ready}
            className="btn btn-sm btn-line-dark px-3 550:px-4"
            aria-label="Start over (Undo brings it back)"
          >
            <HiArrowPath className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden 550:inline">Start over</span>
          </button>
          <button type="button" onClick={send} disabled={!ready} className="btn btn-sm btn-red">
            <HiPaperAirplane className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="400:hidden">Send</span>
            <span className="hidden 400:inline">Send my design</span>
          </button>
        </div>
      </header>

      <iframe ref={frameRef} src="/planner/index.html" title="Room designer" className="block min-h-0 w-full flex-1 border-0 bg-[#e9e9eb]" />

      <Dialog open={open} onClose={() => setOpen(false)} labelId="send-title" wide>
        <div className="px-5 pb-8 pt-7 550:px-9 550:pb-10 550:pt-9">
          {sent ? (
            <Thanks kind="design" name={sent.name} onDone={() => setOpen(false)} doneLabel="Back to my design" headingId="send-title" />
          ) : (
            shot && (
              <>
                <p className="pointer-events-none pr-12 font-cond text-[13px] font-semibold uppercase tracking-[0.24em] text-red">
                  Send your design
                </p>
                <h2 id="send-title" className="pointer-events-none mt-3 pr-12 font-head text-[28px] font-extrabold leading-tight 550:text-[34px]">
                  Send it to us. We&apos;ll call you.
                </h2>
                <p className="pointer-events-none mt-3 max-w-[38em] text-[16px] leading-relaxed text-soft">
                  We get your layout with every cabinet and its size, and pictures of it. Then we call you to set up a free
                  measure.
                </p>

                <div className="mt-7 grid gap-5 rounded-[18px] border border-hair bg-white p-4 550:grid-cols-[220px_1fr] 550:items-center 550:p-5">
                  {preview && (
                    // a data URL the designer just made: nothing for next/image to optimize
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview.url} alt="Your design in 3D" className="aspect-[16/10] w-full rounded-[10px] border border-hair object-cover" />
                  )}
                  <div className="pointer-events-none">
                    <p className="font-head text-[19px] font-bold">
                      {summary.type} · {cabinets} {cabinets === 1 ? "cabinet" : "cabinets"}
                    </p>
                    <p className="mt-1 text-[15px] text-soft">
                      {summary.walls.length} walls · {summary.style} · {summary.ceiling} ceiling
                    </p>
                    {shot.images.length > 0 && (
                      <p className="mt-3 text-[14px] leading-snug text-soft">
                        We&apos;ll attach: {shot.images.map((i) => i.label).join(", ")}, and the design itself.
                      </p>
                    )}
                    {cabinets === 0 && (
                      <p className="mt-3 rounded-[10px] bg-red-soft px-3 py-2 text-[14px] font-medium text-red-deep">
                        No cabinets yet. You can still send the room, or close this and keep designing.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <RequestForm
                    kind="design"
                    project={PROJECT_FOR_ROOM[summary.kind] ?? null}
                    design={shot}
                    onSent={setSent}
                  />
                </div>
              </>
            )
          )}
        </div>
      </Dialog>
    </div>
  );
}
