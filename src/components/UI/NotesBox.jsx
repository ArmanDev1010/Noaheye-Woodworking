"use client";

import { useLayoutEffect, useRef } from "react";
import { PiCircleNotch, PiFilePdf, PiPaperclip, PiWarningCircle, PiX } from "react-icons/pi";
import { forget, prepareFile } from "@/lib/attach-client";
import { ATTACH } from "@/lib/lead-fields";

// "Anything else?" with their files (12-11, the user: "in the form lets add
// a attachements thing where people can submit their attachments"): what
// they write, and under it in the same box the photos or plans they add
// (chips, each with its picture and a way to take it off) and "Add photos
// or plans". One line to start, it grows as they write, so the questions'
// last step still fits a laptop without scrolling. Used by the questions
// (Start/StartSteps) and the planner's Send (Design/DesignApp); the files
// go after the request (lib/attach-client). `files` is the parent's list:
// a file being made ready is in it as { pending: true }.
export default function NotesBox({ id, value, onChange, files, setFiles, placeholder }) {
  const area = useRef(null);

  // as tall as what's written, up to about six lines
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const add = async (event) => {
    const picked = [...(event.target.files ?? [])];
    event.target.value = "";
    const take = picked.slice(0, Math.max(0, ATTACH.most - files.length));
    if (!take.length) return;
    const waiting = take.map((f, i) => ({ key: `p${Date.now()}-${i}`, name: f.name, pending: true }));
    setFiles((list) => [...list, ...waiting]);
    for (let i = 0; i < take.length; i++) {
      const item = await prepareFile(take[i]);
      setFiles((list) => {
        if (!list.some((x) => x.key === waiting[i].key)) {
          forget(item); // taken off while it was being made ready
          return list;
        }
        return list.map((x) => (x.key === waiting[i].key ? item : x));
      });
    }
  };

  const remove = (key) =>
    setFiles((list) => {
      forget(list.find((x) => x.key === key));
      return list.filter((x) => x.key !== key);
    });

  const full = files.length >= ATTACH.most;
  return (
    <div className="mt-1 rounded-[14px] border border-line bg-white transition-[border-color,box-shadow] focus-within:border-bark focus-within:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]">
      <textarea
        ref={area}
        id={id}
        value={value}
        onChange={onChange}
        rows={1}
        placeholder={placeholder}
        className="block w-full resize-none bg-transparent px-4 pb-1 pt-2.5 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-muted/60"
      />
      <div className="flex flex-wrap items-center gap-1.5 px-2 pb-2">
        {files.map((f) => (
          <Chip key={f.key} file={f} onRemove={() => remove(f.key)} />
        ))}
        {full ? (
          <span className="pointer-events-none px-2 py-1.5 text-[13.5px] text-muted">{ATTACH.most} files at most</span>
        ) : (
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[14px] font-semibold text-bark transition-colors hover:bg-stone has-[:focus-visible]:bg-stone has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bark">
            <PiPaperclip className="h-[18px] w-[18px]" aria-hidden="true" />
            {files.length ? "Add more" : "Add photos or plans"}
            <input type="file" multiple accept={ATTACH.accept} onChange={add} className="sr-only" />
          </label>
        )}
      </div>
    </div>
  );
}

function Chip({ file, onRemove }) {
  const bad = Boolean(file.error);
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full py-1 pl-1 pr-1 text-[13.5px] ${bad ? "bg-error/10 text-error" : "bg-stone text-ink"}`}
    >
      <span className="pointer-events-none grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-white/70">
        {file.pending ? (
          <PiCircleNotch className="h-4 w-4 animate-spin text-muted" aria-hidden="true" />
        ) : bad ? (
          <PiWarningCircle className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : file.preview ? (
          // a picture made in this browser a moment ago: nothing for next/image to do
          // eslint-disable-next-line @next/next/no-img-element
          <img src={file.preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <PiFilePdf className="h-[18px] w-[18px] text-bark" aria-hidden="true" />
        )}
      </span>
      <span className={`pointer-events-none min-w-0 ${bad ? "" : "max-w-[12em] truncate"}`}>
        {file.name}
        {bad && ` ${file.error}.`}
      </span>
      <button
        type="button"
        onClick={onRemove}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-black/[0.08]"
        aria-label={`Take off ${file.name}`}
      >
        <PiX className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}
