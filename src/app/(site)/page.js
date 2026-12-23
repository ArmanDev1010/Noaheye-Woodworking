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
import { cityLinks } from "@/data/cityPages";
import { homeFaqs } from "@/data/faq";
import { HOME_ROOMS } from "@/data/homeRooms";
import { HOME_WORK } from "@/data/homeWork";
import { REVIEW_LINKS, TESTIMONIALS } from "@/data/testimonials";
import { serviceLinks } from "@/data/servicePages";
import { PLANNER_POSTER, plannerDemo } from "@/lib/plannerDemo";
import { getProjects } from "@/lib/projects";
import { JsonLd, LAUNCHED, buildFaqSchema, buildPageMetadata } from "@/lib/seo";

// The homepage (12-05): the hero first, alone (the user: "lets only start
// from Hero section"). The sections under it came 12-11 (Tigran's point 4:
// "looks empty under the menu… make sure it shows content"): the rooms he
// builds, his photos drawing themselves in (Home/Rooms); his 3D planner, live,
// building a kitchen with its estimate (Home/PlannerLive); how a job goes,
// the Start dialog's kitchen built step by step beside it (Home/Process);
// his jobs in Vista's grid (Home/OurWork); what clients say (Home/Testimonials,
// samples until his reviews come, only before launch); the request, its
// questions on the page with the drawing (Home/Contact); where we work, on
// the bark as LeTara's and HB Links': the places side by side, then Google's
// map with the three counties shaded on it (Home/Areas; after the request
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

export default async function Home() {
  const projects = await getProjects();

  const jobs = workOf(projects);

  // the live planner's kitchen, priced (lib/plannerDemo); the questions
  // quote it as the cost's example, in the materials it starts on
  const { demo, choices, example } = await plannerDemo();
  const faqs = homeFaqs({ example, choices, counties: SERVICE_COUNTIES });
  // the samples go at launch; with no real reviews yet the request would
  // meet Our work's stone, so it takes the white then
  const reviews = TESTIMONIALS.filter((r) => !r.sample || !LAUNCHED);

  return (
    <>
      <Hero />
      <Rooms rooms={HOME_ROOMS} links={serviceLinks()} />
      {demo && <PlannerLive demo={demo} poster={PLANNER_POSTER} />}
      <Process />
      <OurWork jobs={jobs} />
      <Testimonials reviews={reviews} links={REVIEW_LINKS} />
      <Contact className={reviews.length ? undefined : "bg-paper"} />
      <Areas links={cityLinks({ home: false })} />
      <FAQ faqs={faqs} />
      <JsonLd data={buildFaqSchema(faqs)} />
    </>
  );
}
