import Areas from "@/components/Home/Areas";
import Contact from "@/components/Home/Contact";
import FAQ from "@/components/Home/FAQ";
import PlannerLive from "@/components/Home/PlannerLive";
import Process from "@/components/Home/Process";
import Rooms from "@/components/Home/Rooms";
import ProjectsSection from "@/components/Projects/ProjectsSection";
import Layouts from "@/components/Services/Layouts";
import ServiceHero from "@/components/Services/ServiceHero";
import { SECTION } from "@/components/UI/wrap";
import { cityLinks } from "@/data/cityPages";
import { HOME_ROOMS } from "@/data/homeRooms";
import { serviceFaqs, serviceLinks } from "@/data/servicePages";
import { PLANNER_POSTER, plannerDemo } from "@/lib/plannerDemo";
import { projectsForService } from "@/lib/projects";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from "@/lib/seo";

// A room's page (12-20, data/servicePages.js), in the order of what matters
// most, as LeTara's and HB Links' service pages (the user liked theirs):
//   the hero, his photo of that room drawing itself in (Services/ServiceHero);
//   the layouts the room usually takes, as models (Services/Layouts);
//   the kitchen's: the homepage's live planner, priced (Home/PlannerLive);
//   how a job goes (the homepage's Process);
//   his jobs of that room (Projects/ProjectsSection; none: nothing);
//   the request, the room picked (the homepage's Contact);
//   the room's questions (the homepage's FAQ, with its FAQPage schema);
//   where we work, each place to its page (the homepage's Areas);
//   the other rooms, to their pages (the homepage's Rooms).
// The homepage's sections where the user liked them (LeTara, 11-09: their
// own versions on a service page "didn't look good"). Light sections take
// turns, white and stone, so no two of a color meet.

const FACTS = [
  { label: "Built in", value: "Our LA shop" },
  { label: "Measure", value: "Free, at home" },
  { label: "Plan it", value: "In 3D, online" },
  { label: "We work in", value: "3 counties" },
];

export default async function ServicePage({ page }) {
  const projects = await projectsForService(page.service, 3);
  const { demo, choices, example } = await plannerDemo();
  const faqs = serviceFaqs(page, { example: page.planner ? example : null, choices });
  const path = `/${page.slug}`;
  const others = HOME_ROOMS.filter((r) => r.room !== page.room);
  // white and stone in turn after the dark ones
  const contactBg = projects.length ? "bg-paper" : "bg-stone";
  const faqBg = projects.length ? "bg-stone" : "bg-paper";

  return (
    <>
      <JsonLd
        data={buildServiceSchema({
          name: `${page.h1} in Los Angeles`,
          type: page.name,
          description: page.meta.description,
          path,
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: page.name, path },
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />

      <ServiceHero
        room={page.room}
        crumbs={[{ name: "Home", href: "/" }, { name: page.name }]}
        title={page.h1}
        place="Los Angeles"
        lede={page.lede}
        cta={`Plan my ${page.noun}`}
        photo={page.photo}
        lines={page.lines}
        caption={page.caption ? { ...page.caption, name: page.caption.text } : null}
        facts={FACTS}
      />
      <Layouts kind={page.kind} noun={page.noun} title={page.layouts.title} line={page.layouts.line} notes={page.layouts.notes} />
      {page.planner && demo && <PlannerLive demo={demo} poster={PLANNER_POSTER} />}
      <Process />
      <ProjectsSection service={page.service} projects={projects} title={page.projectsTitle} className={`bg-stone ${SECTION}`} />
      <Contact
        room={page.room}
        title={`Tell us about your ${page.noun}`}
        line={`Pick a door style and a finish, and watch your ${page.noun} take shape as you answer. Then we call you and come to measure, free.`}
        className={contactBg}
      />
      <FAQ faqs={faqs} room={page.room} title={`What people ask about ${page.plural}`} className={faqBg} />
      <Areas links={cityLinks()} />
      <Rooms rooms={others} links={serviceLinks()} title="Other rooms we build" line={null} id="others-title" />
    </>
  );
}
