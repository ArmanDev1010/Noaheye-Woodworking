import { HiCheck } from "react-icons/hi2";

// After a request: what happens next. No promised times (nothing is
// confirmed), only the order of things, from Tigran's own flow.
const NEXT = ["We call you to set a time", "We measure the room, free", "You get final drawings and a price"];

export default function Thanks({ name, kind = "measure", dark = false, onDone, doneLabel = "Done", headingId }) {
  return (
    <div>
      <span className="pointer-events-none grid h-12 w-12 place-items-center rounded-full bg-red text-white">
        <HiCheck className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 id={headingId} className="pointer-events-none mt-5 font-head text-[28px] font-extrabold leading-tight 550:text-[34px]">
        Thank you{name ? `, ${name}` : ""}.
      </h2>
      <p className={`pointer-events-none mt-3 max-w-[32em] text-[17px] leading-relaxed ${dark ? "text-white/70" : "text-soft"}`}>
        {kind === "design"
          ? "Your design is on its way to us, with every cabinet and its size. It's still here on this device, so you can keep working on it."
          : "We got your request. We'll call you soon to set up your free measure."}
      </p>
      <ol className="mt-7 grid gap-3">
        {NEXT.map((step, i) => (
          <li key={step} className="pointer-events-none flex items-center gap-3 text-[16px] font-medium">
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-cond text-[15px] font-bold ${
                dark ? "border border-white/25 text-white" : "border border-ink/20 text-ink"
              }`}
            >
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      {onDone && (
        <button type="button" onClick={onDone} className={`btn mt-8 ${dark ? "btn-line-dark" : "btn-line"}`}>
          {doneLabel}
        </button>
      )}
    </div>
  );
}
