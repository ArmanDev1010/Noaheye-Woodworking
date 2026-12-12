import Hero from "@/components/Home/Hero";
import PlannerShowcase from "@/components/Home/PlannerShowcase";
import Process from "@/components/Home/Process";
import RecentWork from "@/components/Home/RecentWork";
import Rooms from "@/components/Home/Rooms";
import ProjectsCta from "@/components/Projects/ProjectsCta";
import { HOME_ROOMS } from "@/data/homeRooms";
import { PLANNER_SHOT } from "@/data/plannerShot";
import { getPrices } from "@/lib/prices";
import { estimate } from "@/lib/pricing/estimate";
import { getProjects } from "@/lib/projects";
import { buildPageMetadata } from "@/lib/seo";

// The homepage (12-05): the hero first, alone (the user: "lets only start
// from Hero section"). The sections under it came 12-11 (Tigran's point 4:
// "looks empty under the menu… make sure it shows content"): the rooms he
// builds, with his photos and our drawings (Home/Rooms); his 3D planner on a computer
// and a phone, with its live estimate (Home/PlannerShowcase); how a job goes,
// the Start dialog's kitchen built step by step beside it (Home/Process);
// more of his jobs (Home/RecentWork); the Projects pages' foot, then the
// site's (Footer, in the layout).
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

// the hero's job (its photo is the hero's), left out of "More of our work"
const HERO_PROJECT = "white-charcoal-kitchen";

const money = (n) => Math.round(n).toLocaleString("en-US");

export default async function Home() {
  const projects = await getProjects();
  const byId = new Map(projects.map((p) => [p.id, p]));

  // each room's photo, and the job it's from while that job is shown
  const rooms = HOME_ROOMS.map(({ project, ...r }) => {
    const p = project ? byId.get(project) : null;
    return { ...r, project: p ? { slug: p.slug, title: p.title, place: p.place } : null };
  });

  const pictured = new Set([HERO_PROJECT, ...HOME_ROOMS.map((r) => r.project).filter(Boolean)]);
  const rest = projects.filter((p) => !pictured.has(p.id));
  const more = [...rest.filter((p) => p.featured), ...rest.filter((p) => !p.featured)].slice(0, 3);

  // the planner's kitchen, priced as the planner would price it now
  let planned = null;
  try {
    const e = estimate(PLANNER_SHOT.input, await getPrices());
    if (e.count) planned = { text: `${money(e.low)} – ${money(e.high)}` };
  } catch (error) {
    console.error("[home] couldn't price the planner's kitchen", error);
  }

  return (
    <>
      <Hero />
      <Rooms rooms={rooms} />
      <PlannerShowcase estimate={planned} />
      <Process />
      <RecentWork projects={more} total={projects.length} />
      <ProjectsCta title="What are we building for you?" />
    </>
  );
}
