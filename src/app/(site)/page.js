import Hero from "@/components/Home/Hero";
import { buildPageMetadata } from "@/lib/seo";

// The homepage (12-05): the hero first, alone (the user: "lets only start
// from Hero section"). The sections under it come next.
// Search (12-05, Google's suggestions for Los Angeles): the most asked are
// "custom cabinets los angeles", "kitchen cabinets los angeles", "custom
// kitchen cabinets los angeles", "custom closets los angeles" and "(custom)
// cabinet maker los angeles". The title takes kitchen cabinets and closets,
// the H1 (Home/Hero) custom cabinets and closets, the words under it the
// rest. 58 characters: Google shows it whole. "Noaheye" alone: Google
// names the site above the title anyway (its siteName).
export const metadata = buildPageMetadata({
  title: "Custom Kitchen Cabinets & Closets in Los Angeles | Noaheye",
  description:
    "Custom kitchen cabinets, closets, vanities and built-ins, made to measure in our Los Angeles shop. Book a free in-home measure or design your room in 3D.",
  path: "",
});

export default function Home() {
  return <Hero />;
}
