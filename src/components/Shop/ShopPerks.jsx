import { PiHammerLight, PiPhoneCallLight, PiRulerLight, PiTruckLight } from "react-icons/pi";
import { EDGE, WRAP } from "@/components/UI/wrap";

// What every order comes with, in a strip under the hero, as stores have
// their delivery and returns (12-23, the shop as a store): what's true of
// the shop as these pages tell it, in a few words each.

const PERKS = [
  { icon: PiHammerLight, title: "Made to order", line: "Built for you in our Los Angeles shop" },
  { icon: PiTruckLight, title: "Delivery included", line: "Set in place in LA, Ventura and Orange counties" },
  { icon: PiPhoneCallLight, title: "Nothing charged online", line: "We call you to go over your order first" },
  { icon: PiRulerLight, title: "Any size", line: "Wider, narrower or taller, on request" },
];

export default function ShopPerks() {
  return (
    <section aria-label="What every order comes with" className={`${EDGE} border-b border-line bg-paper`}>
      <ul className={`${WRAP} grid grid-cols-2 gap-x-4 gap-y-6 py-7 700:py-8 1080:grid-cols-4 1080:gap-x-8 1080:py-9`}>
        {PERKS.map(({ icon: Icon, title, line }) => (
          <li key={title} className="pointer-events-none flex items-start gap-3 700:gap-4">
            <Icon className="mt-0.5 h-7 w-7 shrink-0 text-oak-deep 700:h-8 700:w-8" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-display text-[13.5px] font-semibold leading-snug text-ink 700:text-[14.5px]">{title}</p>
              <p className="mt-0.5 text-pretty text-[13px] leading-snug text-muted 700:text-[14px]">{line}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
