import Logo from "@/components/UI/Logo";
import { buildPageMetadata } from "@/lib/seo";

// Round 4 (the user, 12-04): the form's section is gone too; for now the
// homepage is only its background and the faint saw at the top right,
// while the logo, the navbar and the "Free measure" dialog are settled.
// Its sections come next. It keeps its search title and an H1 for screen
// readers.
export const metadata = buildPageMetadata({
  title: "Custom Cabinets in Los Angeles",
  description:
    "Custom kitchen cabinets, closets, vanities and built-ins, built in our Los Angeles shop. Draw your room in 3D for a price, or book a free in-home measure.",
  path: "",
});

export default function Home() {
  return (
    <section id="start" className="relative min-h-[calc(100*var(--svh))] overflow-hidden">
      <h1 className="sr-only">Custom cabinets, built in our Los Angeles shop</h1>
      <Logo mark className="pointer-events-none absolute -right-40 -top-24 h-[560px] w-auto text-bark opacity-[0.035]" />
    </section>
  );
}
