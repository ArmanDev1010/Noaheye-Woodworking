import Areas from "@/components/Home/Areas";
import Contact from "@/components/Home/Contact";
import FAQ from "@/components/Home/FAQ";
import Process from "@/components/Home/Process";
import Rooms from "@/components/Home/Rooms";
import ProjectsSection from "@/components/Projects/ProjectsSection";
import ServiceHero from "@/components/Services/ServiceHero";
import { SECTION } from "@/components/UI/wrap";
import { cityFaqs, cityLinks } from "@/data/cityPages";
import { HOME_ROOMS } from "@/data/homeRooms";
import { SERVICE_PAGES, serviceLinks } from "@/data/servicePages";
import { plannerDemo } from "@/lib/plannerDemo";
import { getProjects } from "@/lib/projects";
import { placeSlug } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from "@/lib/seo";

// A town's page (12-20, Tigran's point 11; data/cityPages.js):
//   the hero, one of his photos;
//   the rooms we build, each to its page (the homepage's Rooms);
//   his jobs nearest the town, each with its own place;
//   how a job goes, the request, the questions (the town in them);
//   where we work, the town marked on the map, the others to their pages.
// Light sections in turn, white and stone.

// his jobs nearer than this are "near" the town
const NEAR_MILES = 15;

export default async function CityPage({ city }) {
  const all = await getProjects();
  const { example } = await plannerDemo();
  const path = `/${city.slug}`;
  const faqs = cityFaqs(city, { example, rooms: SERVICE_PAGES.map((p) => ({ name: p.name, slug: p.slug })) });

  // the hero's job, if it's still shown (its photo's alt)
  const job = all.find((p) => p.slug === city.photo.project);

  // his nearest jobs, each with its own place
  const dist = (p) => city.near[placeSlug(p.place ?? "")] ?? Infinity;
  const nearest = [...all].sort((a, b) => dist(a) - dist(b)).slice(0, 3);
  const near = nearest.length && dist(nearest[0]) <= NEAR_MILES;
  // none near (Irvine, Long Beach): his first three, not the closest of the far ones
  const shown = near ? nearest : all.slice(0, 3);

  return (
    <>
      <JsonLd
        data={buildServiceSchema({
          name: `Custom cabinets in ${city.inName}`,
          type: "Custom cabinets",
          description: city.meta.description,
          path,
          area: { name: `${city.name}, CA` },
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: city.name, path },
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />

      <ServiceHero
        crumbs={[{ name: "Home", href: "/" }, { name: city.name }]}
        title="Custom cabinets"
        place={city.name}
        the={city.the}
        lede={`Kitchens, closets, vanities and built-ins for homes in ${city.inName} and around it: drawn to your rooms, built in our Los Angeles shop and installed by us.`}
        cta="Plan my cabinets"
        photo={{ ...city.photo, alt: job?.photos[city.photo.n - 1]?.alt ?? (job ? `${job.title}, a job of ours in ${job.place}` : "One of our kitchens") }}
        facts={[
          { label: "County", value: city.county },
          { label: "Measure", value: "Free, at home" },
          { label: "Built in", value: "Our LA shop" },
          { label: "Plan it", value: "In 3D, online" },
        ]}
      />
      <Rooms
        rooms={HOME_ROOMS}
        links={serviceLinks()}
        title={`Kitchens, closets and more for homes in ${city.inName}`}
        line="Vanities, laundry rooms, bars and home offices too, each drawn for its room, built to its measurements in our Los Angeles shop and installed by us. Pick a room to see more."
      />
      <ProjectsSection
        projects={shown}
        href="/projects"
        title={near ? `Our work near ${city.inName}` : "Some of our work"}
        className={`bg-stone ${SECTION}`}
      />
      <Process />
      <Contact line={`Pick a room, a door style and a finish, and watch your cabinets take shape as you answer. Then we come to your home in ${city.inName} and measure, free.`} className="bg-stone" />
      <FAQ faqs={faqs} title={`What people in ${city.inName} ask us`} />
      <Areas links={cityLinks()} current={city.place} />
    </>
  );
}
