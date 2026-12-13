import Hero from "@/components/Home/Hero";
import Areas from "@/components/Home/Areas";
import Contact from "@/components/Home/Contact";
import FAQ from "@/components/Home/FAQ";
import OurWork from "@/components/Home/OurWork";
import PlannerLive from "@/components/Home/PlannerLive";
import Testimonials from "@/components/Home/Testimonials";
import Process from "@/components/Home/Process";
import Rooms from "@/components/Home/Rooms";
import { SERVICE_COUNTIES } from "@/data/areas";
import { homeFaqs } from "@/data/faq";
import { HOME_ROOMS } from "@/data/homeRooms";
import { HOME_WORK } from "@/data/homeWork";
import { REVIEW_LINKS, TESTIMONIALS } from "@/data/testimonials";
import { PLANNER_DEMO } from "@/data/plannerDemo";
import { getPrices } from "@/lib/prices";
import { estimate } from "@/lib/pricing/estimate";
import { publicChoices } from "@/lib/pricing/fields";
import { getProjects } from "@/lib/projects";
import { JsonLd, LAUNCHED, buildFaqSchema, buildPageMetadata } from "@/lib/seo";

// The homepage (12-05): the hero first, alone (the user: "lets only start
// from Hero section"). The sections under it came 12-11 (Tigran's point 4:
// "looks empty under the menu… make sure it shows content"): the rooms he
// builds, side by side, one opened at a time (Home/Rooms); his 3D planner, live,
// building a kitchen with its estimate (Home/PlannerLive); how a job goes,
// the Start dialog's kitchen built step by step beside it (Home/Process);
// his jobs in Vista's grid (Home/OurWork); what clients say (Home/Testimonials,
// samples until his reviews come, only before launch); the request, its
// questions on the page with the drawing (Home/Contact); where we work, a
// drawn map of Los Angeles, Ventura and Orange counties with a radar going
// over the places we mean to give pages to (Home/Areas; after the request
// since 12-13, the user); the questions people
// ask, for search too (Home/FAQ, with its FAQPage schema); then the site's
// foot (Footer, in the layout). The Projects
// pages' band before it isn't here (12-12, the user: "Remove that section
// before the footer").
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

// Five of his jobs for the grid (data/homeWork), the photo picked for each;
// one he hides or deletes makes way for the next he shows (featured first)
function workOf(projects) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const jobs = HOME_WORK.flatMap((w) => {
    const p = byId.get(w.project);
    const photo = p && (p.photos[w.photo] ?? p.photos[0]);
    return photo ? [{ project: p, photo, pos: w.pos }] : [];
  });
  const used = new Set(jobs.map((j) => j.project.id));
  const rest = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].filter((p) => !used.has(p.id) && p.photos[0]);
  while (jobs.length < HOME_WORK.length && rest.length) {
    const p = rest.shift();
    jobs.push({ project: p, photo: p.photos[0], pos: "50% 50%" });
  }
  return jobs;
}

const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

// The live planner's kitchen priced as the planner prices it, with the
// prices saved now: after each cabinet of its build (for the materials it
// starts on), and whole, for each door style and the materials offered.
function plannerDemo(prices) {
  const { room, items } = PLANNER_DEMO;
  const choices = publicChoices(prices);
  const priced = items.filter(Boolean);
  const range = (e) => `${money(e.low)} – ${money(e.high)}`;
  const first = estimate({ items: priced, box: choices.defaults.box, doors: choices.defaults.doors, style: room.style }, prices);
  if (!first.count) return null;
  const start = { style: room.style, box: first.box, doors: first.doors };
  const table = {};
  for (const style of ["regular", "gola"])
    for (const b of choices.box)
      for (const d of choices.doors) table[`${style} ${b.value} ${d.value}`] = { text: range(estimate({ items: priced, box: b.value, doors: d.value, style }, prices)) };
  const steps = items.map((_, k) => {
    const e = estimate({ items: items.slice(0, k + 1).filter(Boolean), ...start }, prices);
    return e.count ? range(e) : "$0";
  });
  return { room, choices, table, steps, start, count: first.count };
}

const POSTER = {
  src: "/images/home/planner-live.jpg",
  width: 1680,
  height: 1400,
  alt: "A kitchen drawn in our 3D planner: an L of handleless cabinets with the sink under a window, the range under its hood, and an island",
};

export default async function Home() {
  const projects = await getProjects();

  const jobs = workOf(projects);

  let demo = null;
  let choices = null;
  try {
    const prices = await getPrices();
    choices = publicChoices(prices);
    demo = plannerDemo(prices);
  } catch (error) {
    console.error("[home] couldn't price the planner's kitchen", error);
  }

  // the questions: the planner's kitchen as the cost's example, in the
  // materials it starts on
  const name = (list, id) => list.find((m) => m.value === id)?.label.toLowerCase();
  const example = demo && {
    count: demo.count,
    box: name(demo.choices.box, demo.start.box),
    doors: name(demo.choices.doors, demo.start.doors),
    range: demo.table[`${demo.start.style} ${demo.start.box} ${demo.start.doors}`]?.text,
  };
  const faqs = homeFaqs({ example: example?.box && example.doors && example.range ? example : null, choices, counties: SERVICE_COUNTIES });

  return (
    <>
      <Hero />
      <Rooms rooms={HOME_ROOMS.map((r) => ({ ...r, count: projects.filter((p) => p.services.includes(r.room)).length }))} />
      {demo && <PlannerLive demo={demo} poster={POSTER} />}
      <Process />
      <OurWork jobs={jobs} />
      <Testimonials reviews={TESTIMONIALS.filter((r) => !r.sample || !LAUNCHED)} links={REVIEW_LINKS} />
      <Contact />
      <Areas />
      <FAQ faqs={faqs} />
      <JsonLd data={buildFaqSchema(faqs)} />
    </>
  );
}
