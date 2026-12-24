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
//   on their sand), a Shaker kitchen in white oak with its island;
// - "One piece of furniture": the piece form's own drawing (Shop/CustomStage,
//   small), on the bark, the walnut nightstand in its room with its measure.
// Only the pictures: the answers' chips over the room and the piece's
// sentence ("Your piece: A walnut nightstand for the bedroom…") came off the
// same day (the user: the cards could confuse a first-time visitor; "remove
// that text above and that text that says Your piece… also remove those 3
// bubbles").
// Built the first time they're seen (in the dialog as the question opens;
// on the page once a third of them is in view: `waitForView`), and only
// then: seen again (back from a form, the dialog opened again) they're
// there whole, and pointing at them plays nothing ("remove the hover
// animation… lets only have that when we first see it"). The room turns
// slowly back and forth as the form's does.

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
    <RoomModel
      room="kitchen"
      style="shaker"
      finish="oak"
      still={still}
      pad={{ t: 14, b: 14, l: 14, r: 14 }}
      uid="kind-room"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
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
              <CustomStage flow={SAMPLE} compact bare still={still} className="h-full" />
            </span>
          )}
        </span>
        <Option title="One piece of furniture" line="A nightstand, desk, bench or anything else." />
      </button>
    </div>
  );
}
