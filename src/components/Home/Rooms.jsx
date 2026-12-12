"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiArrowUpRight, HiOutlineMapPin } from "react-icons/hi2";
import BuildStage from "@/components/Start/BuildStage";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { roomOf } from "@/data/start";

// Where each card sits: from 1080px two rows that fit on one screen, the
// kitchen wide beside the closet, then three of a size; on a tablet the
// kitchen across both columns, the others two by two; on a phone one after
// another.
const PLACES = [
  { cls: "700:col-span-2 1080:col-span-7", sizes: "(min-width: 1080px) 58vw, 100vw" },
  { cls: "1080:col-span-5", sizes: "(min-width: 1080px) 42vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
];

// What we build, under the hero (12-11, Tigran's point 4: the home page
// "looks empty under the menu"). Second version (12-12, the user: no
// hovering to see the section, "something like we did for Vista"): every
// room at once, a photo of his work for each (data/homeRooms.js) with our
// drawing of that kind of room on a card over it, the way every job starts
// in the shop. Pointed at, the drawing is built in the photo's wood (drawn,
// then built, as the hero goes). Where the photo is from a job on the
// Projects page, its place links to it. A card opens the Start dialog with
// its room picked, as the navbar's Services panel does.
export default function Rooms({ rooms }) {
  const { openStart } = useStartDialog();
  const [hot, setHot] = useState(-1);
  const plan = (slug) => openStart({ room: slug });

  return (
    <section className="bg-paper" aria-labelledby="rooms-title">
      <div className={`${EDGE} py-20 700:py-28 1440:py-36`}>
        <div className={WRAP}>
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:gap-14">
            <h2
              id="rooms-title"
              className="pointer-events-none max-w-[13em] text-balance font-display text-[34px] font-light leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
            >
              Custom cabinets for every room
            </h2>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5 1080:max-w-[420px]">
              Each one drawn for its room and built to its measurements in our Los Angeles shop. Pick a room to start planning yours.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 550:gap-4 700:mt-14 700:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[repeat(12,minmax(0,1fr))] 1080:auto-rows-[clamp(300px,calc(38*var(--vh)),380px)] 1440:mt-16">
            {rooms.map((r, i) => {
              const on = hot === i;
              const noun = roomOf(r.room)?.noun ?? "project";
              return (
                <li key={r.room} className={`min-w-0 ${PLACES[i]?.cls ?? "1080:col-span-4"}`}>
                  <div
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHot(i)}
                    onPointerLeave={() => setHot((h) => (h === i ? -1 : h))}
                    className="group relative flex h-full min-h-[430px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#100c09] p-4 text-cream [transform:translateZ(0)] 550:p-5 700:min-h-[380px] 1080:min-h-0 1440:p-6"
                  >
                    <span className="pointer-events-none absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.045]">
                      <Image
                        src={r.photo.src}
                        alt={r.photo.alt}
                        fill
                        sizes={PLACES[i]?.sizes ?? "(min-width: 1080px) 33vw, 100vw"}
                        className="object-cover [object-position:var(--fp)] 700:[object-position:var(--f)]"
                        style={{ "--f": r.photo.focus ?? "50% 50%", "--fp": r.photo.phone ?? r.photo.focus ?? "50% 50%" }}
                      />
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100c09]/90 via-[#100c09]/20 to-[#100c09]/5"
                    />

                    {/* the whole card opens the Start dialog with this room */}
                    <button
                      type="button"
                      onClick={() => plan(r.room)}
                      onFocus={() => setHot(i)}
                      onBlur={() => setHot((h) => (h === i ? -1 : h))}
                      aria-haspopup="dialog"
                      aria-label={`${r.title}: plan my ${noun}`}
                      className="absolute inset-0 z-[1] rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/70"
                    />

                    {/* our drawing of the room: built in its wood when pointed at */}
                    <div className="pointer-events-none relative z-[2] flex justify-end">
                      <div className="w-[172px] rounded-[16px] bg-white/[0.93] shadow-[0_14px_34px_-18px_rgb(0_0_0/0.7)] backdrop-blur-md 550:w-[204px] 1440:w-[232px]">
                        <BuildStage
                          room={r.room}
                          phase={on ? null : "lines"}
                          style={r.build?.style}
                          finish={r.build?.finish}
                          plain
                          uid={`room-${r.room}`}
                          className="draw-crisp block aspect-[16/10] h-auto w-full px-[9%] py-[8%]"
                        />
                      </div>
                    </div>

                    <div className="pointer-events-none relative z-[2] mt-10 flex items-end justify-between gap-5">
                      <div className="min-w-0">
                        {r.project?.place && (
                          <Link
                            href={`/projects/${r.project.slug}`}
                            aria-label={`See the ${r.project.title.toLowerCase()} in ${r.project.place}`}
                            className="group/job pointer-events-auto mb-3.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#100c09]/55 pl-2.5 pr-1.5 text-[14px] font-medium text-cream outline-none backdrop-blur-md transition-colors hover:bg-[#100c09]/80 focus-visible:ring-4 focus-visible:ring-oak/60 1440:h-10 1440:text-[15px]"
                          >
                            <HiOutlineMapPin className="pointer-events-none h-[17px] w-[17px] text-oak" aria-hidden="true" />
                            <span data-name className="pointer-events-none">
                              {r.project.place}
                            </span>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none ml-1 grid h-6 w-6 place-items-center rounded-full bg-cream/15 transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover/job:rotate-45 group-hover/job:bg-oak group-hover/job:text-ink 1440:h-7 1440:w-7"
                            >
                              <HiArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </Link>
                        )}
                        <h3 className="pointer-events-none font-display text-[25px] font-normal leading-[1.1] tracking-[-0.02em] text-cream 1080:text-[22px] 1280:text-[26px] 1600:text-[30px]">
                          {r.title}
                        </h3>
                        <p className="pointer-events-none mt-1.5 text-[15px] leading-relaxed text-cream/75 1440:text-[16px]">{r.line}</p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none grid h-11 w-11 shrink-0 place-items-center rounded-full bg-oak text-ink transition-[rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 1440:h-12 1440:w-12 ${on ? "rotate-45" : ""}`}
                      >
                        <HiArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => plan("other")}
            aria-haspopup="dialog"
            className="group mt-8 inline-flex items-center gap-3 rounded-full text-left font-display text-[15px] font-semibold text-ink outline-none focus-visible:ring-4 focus-visible:ring-oak/45 700:mt-10"
          >
            <span className="pointer-events-none">Home offices, built-ins or something else? Tell us about it</span>
            <span
              aria-hidden="true"
              className="pointer-events-none grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/20 transition-[background-color,border-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:border-bark group-hover:bg-bark group-hover:text-oak"
            >
              <HiArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
