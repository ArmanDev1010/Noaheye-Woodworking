"use client";

import { useEffect, useRef, useState } from "react";
import CustomStage from "@/components/Shop/CustomStage";
import { CARD, Option } from "@/components/Start/ChoiceCard";
import RoomModel from "@/components/Start/RoomModel";

// "Is it for a room, or one piece?" (the Start dialog's Kind, and the
// page's request, Home/Contact): two cards, each picture the form it leads
// to as it looks answered (12-24, the user: the first pictures "look
// boring… feel empty… dont look like the models the forms have"):
// - "Cabinets for a room": the room questions' own 3D room (Start/RoomModel,
//   on their sand), a Shaker kitchen in white oak with its island, and the
//   answers' chips along its foot, Kitchen, Shaker, White oak;
// - "One piece of furniture": the piece form's own stage (Shop/CustomStage,
//   small), on the bark, "A walnut nightstand for the bedroom, 22 inches
//   wide." over the nightstand in its room with its measure.
// Built the first time they're seen (in the dialog as the question opens;
// on the page once a third of them is in view: `waitForView`), and only
// then: seen again (back from a form, the dialog opened again) they're
// there whole, and pointing at them plays nothing ("remove the hover
// animation… lets only have that when we first see it"). The room turns
// slowly back and forth as the form's does.

const CHIPS = ["Kitchen", "Shaker", "White oak"];

// the piece form, answered (what CustomStage reads of its flow)
const SAMPLE = {
  answers: { piece: "nightstand", other: "", wood: "walnut", room: "bedroom", unsure: false, W: "22", D: "17", H: "25" },
  size: { W: 22, D: 17, H: 25 },
  sized: true,
  id: "you",
  step: 4,
  reached: 4,
  done: true,
  answered: () => true,
  jump: () => {},
};

function RoomCard({ still }) {
  return (
    <>
      <RoomModel
        room="kitchen"
        style="shaker"
        finish="oak"
        still={still}
        pad={{ t: 10, b: 40, l: 10, r: 10 }}
        uid="kind-room"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap gap-1.5 p-2.5 700:p-3">
        {CHIPS.map((t, i) => (
          <span
            key={t}
            className={`rounded-full border border-bark/15 bg-paper/90 px-2.5 py-1 font-display text-[11.5px] font-semibold text-ink shadow-[0_6px_16px_-10px_rgb(42_33_27/0.5)] backdrop-blur 700:px-3 700:py-1.5 700:text-[12px] ${still ? "" : "fade-in"}`}
            style={still ? undefined : { animationDelay: `${0.9 + i * 0.25}s` }}
          >
            {t}
          </span>
        ))}
      </span>
    </>
  );
}

// where the cards have played already ("dialog", "page"), this visit
const PLAYED = new Set();

export function KindCards({ onRoom, onPiece, className = "", picture = "", waitForView = false, place = "dialog" }) {
  const box = useRef(null);
  const [still] = useState(() => PLAYED.has(place));
  const [seen, setSeen] = useState(!waitForView || still);
  useEffect(() => {
    if (seen || !box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [seen]);
  useEffect(() => {
    if (seen) PLAYED.add(place);
  }, [seen, place]);
  return (
    <div ref={box} className={className}>
      <button type="button" onClick={onRoom} className={CARD}>
        <span aria-hidden="true" className={`relative block overflow-hidden bg-[#eadcc6] bg-[radial-gradient(85%_75%_at_50%_42%,#f3eadc_0%,#eadcc6_50%,#dfcbad_100%)] ${picture}`}>
          {seen && <RoomCard still={still} />}
        </span>
        <Option title="Cabinets for a room" line="A kitchen, closet, vanity, laundry room or built-ins." />
      </button>
      <button type="button" onClick={onPiece} className={CARD}>
        <span aria-hidden="true" className={`relative block overflow-hidden bg-bark ${picture}`}>
          {seen && (
            <span className="pointer-events-none absolute inset-0">
              <CustomStage flow={SAMPLE} compact still={still} className={`h-full ${still ? "[&_.cs-word]:[animation:none]" : ""}`} />
            </span>
          )}
        </span>
        <Option title="One piece of furniture" line="A nightstand, desk, bench or anything else." />
      </button>
    </div>
  );
}
