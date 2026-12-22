import { HiOutlinePhone } from "react-icons/hi2";
import { phoneDisplay, phoneHref } from "@/data/business";

// "Rather talk it through?" and the number: under the choice, and at the
// right of the questions' buttons, where a phone gets the round phone
// button instead (the navbar's way since 12-06) so the bar stays one row.
export default function TalkLine({ className = "", round = false }) {
  if (!phoneHref()) return null;
  const line = (
    <p className={`pointer-events-none text-[14px] text-muted ${round ? "hidden 550:block" : ""} ${className}`}>
      Rather talk it through?{" "}
      <a href={phoneHref()} className="pointer-events-auto font-semibold whitespace-nowrap text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-oak-deep">
        {phoneDisplay()}
      </a>
    </p>
  );
  if (!round) return line;
  return (
    <>
      <a
        href={phoneHref()}
        aria-label={`Call or text us at ${phoneDisplay()}`}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors hover:border-bark hover:bg-bark hover:text-cream 550:hidden ${className}`}
      >
        <HiOutlinePhone className="h-[18px] w-[18px]" aria-hidden="true" />
      </a>
      {line}
    </>
  );
}
