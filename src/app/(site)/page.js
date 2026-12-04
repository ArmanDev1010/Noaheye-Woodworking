import Hero from "@/components/Home/Hero";
import WhatWeBuild from "@/components/Home/WhatWeBuild";
import Designer from "@/components/Home/Designer";
import HowItWorks from "@/components/Home/HowItWorks";
import Shop from "@/components/Home/Shop";
import FAQ from "@/components/Home/FAQ";
import Measure from "@/components/Home/Measure";
import { FAQS } from "@/data/faq";
import { JsonLd, buildFaqSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Custom Cabinets, Designed by You in 3D",
  description:
    "Design your kitchen, vanity, closet or TV wall in our free 3D cabinet designer. Then we measure for free and build it in our own CNC shop.",
  path: "",
});

export default function Home() {
  return (
    <>
      <Hero />
      <WhatWeBuild />
      <Designer />
      <HowItWorks />
      <Shop />
      <FAQ />
      <Measure />
      <JsonLd data={buildFaqSchema(FAQS)} />
    </>
  );
}
