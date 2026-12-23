"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import ShopButton from "@/components/Shop/ShopButton";
import { CUSTOM_BANNER } from "@/data/shop";

// The wide banner after every piece (12-23, the user's review of the shop as
// a store, points 5 and 7: "full size width wise… something which has like a
// background of the Hero section but not exact… clean… no paddings from the
// sides"). Edge to edge, his light oak double vanity in Reseda on its white
// wall, as the hero sets the words on the wall over his black cabinet; the
// words centred on the wall between the sconces. A desktop shows the wall
// and the top drawers, a phone the wall over the stone top with its brass
// faucets (the picture enlarged from its foot so the ceiling leaves).
// Once a quarter of it is in view the photo uncovers from its foot as the
// hero's pictures do, then the words come up. "Design your own" does nothing
// yet (the user: "it would lead to nowhere… we will get to when we are done
// with the design").

export default function CustomBanner() {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.dataset.in = "go";
      return;
    }
    el.dataset.in = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.in = "go";
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="custom-banner relative isolate overflow-hidden bg-[#e4e1db]" aria-labelledby="custom-banner-title">
      <div className="cb-photo pointer-events-none absolute inset-0 -z-10">
        <div className="cb-photo-in absolute inset-0 origin-bottom max-700:scale-[1.22]">
          <Image
            src={CUSTOM_BANNER.src}
            alt={CUSTOM_BANNER.alt}
            fill
            sizes="(min-width: 700px) 100vw, 200vw"
            className="object-cover [object-position:50%_100%] 700:[object-position:50%_57%] 1080:[object-position:50%_62%] 1600:[object-position:50%_66%]"
          />
        </div>
      </div>
      <div className="flex h-[clamp(600px,164vw,700px)] flex-col items-center px-7 pt-[clamp(44px,13vw,64px)] text-center 550:h-[clamp(640px,104vw,760px)] 700:h-[clamp(540px,72vw,640px)] 700:pt-[clamp(56px,9vw,80px)] 1080:h-[clamp(560px,44vw,780px)] 1080:pt-[clamp(64px,5vw,104px)]">
        <h2
          id="custom-banner-title"
          className="cb-rise pointer-events-none max-w-[14em] text-balance font-title text-[length:min(8.6vw,34px)] font-[450] leading-[1.1] tracking-[-0.012em] text-ink 700:text-[44px] 1440:text-[54px]"
        >
          Have something else in mind?
        </h2>
        <p
          className="cb-rise pointer-events-none mt-3.5 max-w-[30em] text-pretty text-[16px] leading-[1.6] text-ink/75 700:mt-4 700:text-[17px] 1440:text-[18px]"
          style={{ "--d": "0.1s" }}
        >
          Tell us the space and what it should hold. We draw it, price it and build it in our Los Angeles shop, as we did this oak vanity in Reseda.
        </p>
        <div className="cb-rise mt-6 700:mt-8" style={{ "--d": "0.2s" }}>
          <ShopButton className="min-w-[220px]">Design your own</ShopButton>
        </div>
      </div>
    </section>
  );
}
