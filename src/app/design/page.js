import DesignApp from "@/components/Design/DesignApp";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "3D Cabinet Planner",
  description:
    "Draw your room, place your cabinets and see it in 3D, free and with no sign-up. Then send it to us for a price.",
  path: "/design",
});

// Tigran's 3D planner, full screen, under the website's own bar (the
// way back, Start over, and "Send my design"). No navbar or footer.
export default function DesignPage() {
  return <DesignApp />;
}
