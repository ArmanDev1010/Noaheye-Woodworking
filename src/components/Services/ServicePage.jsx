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
import { PLANNER_POSTERS, plannerDemo } from "@/lib/plannerDemo";
import { projectsForService } from "@/lib/projects";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from "@/lib/seo";

// A room's page (12-20, data/servicePages.js), in the order of what matters
// most, as LeTara's and HB Links' service pages (the user liked theirs):
//   the hero, his photo of that room drawing itself in (Services/ServiceHero);
//   his jobs of that room, on white (Projects/ProjectsSection; none:
//     nothing), right under the hero since 12-22 (the user);
//   the layouts the room usually takes, as models (Services/Layouts);
//   its room in the live planner, priced (Home/PlannerLive, lib/plannerDemo);
//   how a job goes, told and drawn for that room (the homepage's Process);
//   the request, the room picked (the homepage's Contact), on the stone as
//     on every page (12-22, the user: not the FAQ's color, "so the contact
//     section across the site are the same"; dark for a day before);
//   the room's questions (the homepage's FAQ, with its FAQPage schema), on white;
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
  const { demo, choices, example } = await plannerDemo(page.kind);
  const faqs = serviceFaqs(page, { example, choices });
  const path = `/${page.slug}`;
  const others = HOME_ROOMS.filter((r) => r.room !== page.room);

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
        fit={page.heroFit}
        lede={page.lede}
        cta={`Plan my ${page.noun}`}
        photo={page.photo}
        lines={page.lines}
        facts={FACTS}
      />
      <ProjectsSection service={page.service} projects={projects} title={page.projectsTitle} className={`bg-paper ${SECTION}`} />
      <Layouts kind={page.kind} title={page.layouts.title} line={page.layouts.line} notes={page.layouts.notes} />
      {demo && (
        <PlannerLive
          demo={demo}
          poster={PLANNER_POSTERS[page.kind]}
          words={{
            title: `See your ${page.noun} before we build it`,
            line: `Turn this ${page.planner.what}, try other doors, and watch the estimate follow.`,
            what: page.planner.what,
            cta: page.planner.cta ?? `Draw my ${page.noun} in 3D`,
            href: `/design?room=${page.kind}`,
          }}
        />
      )}
      <Process room={page.room} />
      <Contact
        room={page.room}
        title={`Tell us about your ${page.noun}`}
        line={`Pick a door style and a finish, and watch your ${page.noun} take shape as you answer. Then we call you and come to measure, free.`}
      />
      <FAQ faqs={faqs} room={page.room} title={`What people ask about ${page.plural}`} className="bg-paper" />
      <Areas links={cityLinks()} />
      <Rooms rooms={others} links={serviceLinks()} title="Other rooms we build" line={null} id="others-title" />
    </>
  );
}
