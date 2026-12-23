"use client";

import Image from "next/image";
import { HiOutlinePhone } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { SHOP_BANNER } from "@/data/shop";

// For what isn't in the shop (12-23; Mr Porter's wide banner): his walnut
// bar wall, the whole width, darkened at the left for the words; edge to
// edge on a phone, where a card inside the margins left its buttons no room.
// "Get my free quote" opens the questions (Start dialog) on "something
// else"; or call.

export default function ShopBanner() {
  const { openStart } = useStartDialog();
  return (
    <section className={`${EDGE} bg-paper pb-16 700:pb-20 1080:pb-24`} aria-labelledby="banner-title">
      <div className={WRAP}>
        <div className="relative isolate overflow-hidden rounded-[4px] bg-[#100c09] text-cream max-550:-mx-7 max-550:rounded-none">
          <Image src={SHOP_BANNER.src} alt={SHOP_BANNER.alt} fill sizes="(min-width: 1840px) 1840px, 100vw" className="pointer-events-none -z-10 object-cover [object-position:60%_50%]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(16_12_9/0.88)_0%,rgb(16_12_9/0.7)_38%,rgb(16_12_9/0.15)_75%)] max-700:bg-[linear-gradient(0deg,rgb(16_12_9/0.92)_0%,rgb(16_12_9/0.75)_55%,rgb(16_12_9/0.25)_100%)]" />
          <div className="flex min-h-[460px] flex-col justify-end px-7 py-9 550:px-10 550:py-10 700:min-h-[420px] 700:justify-center 1080:min-h-[460px] 1080:px-14 1440:min-h-[520px] 1440:px-20">
            <div className="max-w-[600px]">
              <h2 id="banner-title" className="pointer-events-none text-balance font-title text-[length:min(8.6vw,34px)] font-[450] leading-[1.1] tracking-[-0.01em] 700:text-[42px] 1440:text-[50px]">
                Not the size you need?
              </h2>
              <p className="pointer-events-none mt-3.5 max-w-[28em] text-pretty text-[16px] leading-[1.6] text-cream/85 700:mt-4 700:text-[17px]">
                Every piece is built to order, so any of them can be made wider, narrower, deeper or taller, in your wood or paint. Or something that isn&apos;t here at all. Tell us what you need and we&apos;ll price it.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 max-550:flex-col 700:mt-7">
                <PillButton look="oak" center="phone" onClick={() => openStart({ room: "other", path: "questions" })} aria-haspopup="dialog">
                  Get my free quote
                </PillButton>
                {phoneHref() && (
                  <PillButton look="ghost" center="phone" href={phoneHref()} icon={HiOutlinePhone}>
                    Call <span className="tabular-nums">{phoneDisplay()}</span>
                  </PillButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
