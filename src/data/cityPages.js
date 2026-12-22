import { AREA_TARGETS } from "@/data/areas";

// A page for each place on the homepage's map (12-20, Tigran's point 11:
// "Set the site up so people can find us when they search things like
// 'kitchen cabinets near me,' with a page for each city we serve"), by
// app/(site)/[slug] (Services/CityPage), at the words people search for
// (Google's suggestions, 12-20: "custom cabinets glendale ca", "kitchen
// cabinets pasadena", "custom closets santa clarita"…). Los Angeles itself
// is the homepage's. The places are still ours to check with Tigran.
//
// Nothing here claims a job we didn't do: each hero is one of his photos
// (public/images/areas, from his originals at 3200px, sRGB, no metadata)
// with where that job really is under it, and the work shown lower down is
// his nearest jobs, each with its own place. `around`: towns and
// neighborhoods next to it (geography, to check), named in the words and
// the questions. (12-21: Glendale and Long Beach show two of the user's
// picks, the graphite galley they had being no longer on the site.)

// where his jobs are (the towns' middles), to find the nearest
const JOB_PLACES = {
  "north-hills": [34.2364, -118.4847],
  calabasas: [34.1367, -118.6615],
  "studio-city": [34.1396, -118.387],
  encino: [34.1592, -118.5012],
  "santa-clarita": [34.3917, -118.5426],
  "van-nuys": [34.1899, -118.4514],
  // 12-20: the towns where his photos were taken (the towns' middles,
  // approximate), so a job he adds there later counts as near
  winnetka: [34.2133, -118.5711],
  "granada-hills": [34.2733, -118.5003],
  "panorama-city": [34.2247, -118.4497],
  "north-hollywood": [34.1722, -118.3789],
  "valley-glen": [34.188, -118.42],
  pasadena: [34.1478, -118.1445],
  "la-crescenta": [34.2322, -118.2353],
  "lake-view-terrace": [34.2753, -118.3714],
  glendale: [34.1425, -118.2551],
  "la-canada-flintridge": [34.1992, -118.1878],
  upland: [34.0975, -117.6484],
  northridge: [34.2283, -118.5367],
  "porter-ranch": [34.2817, -118.5617],
  "sun-valley": [34.2175, -118.3703],
  "woodland-hills": [34.1683, -118.6059],
  "beverly-hills": [34.0736, -118.4004],
  reseda: [34.2011, -118.5361],
  "eagle-rock": [34.1392, -118.2128],
  "sherman-oaks": [34.1511, -118.4492],
  burbank: [34.1808, -118.309],
  "canoga-park": [34.2011, -118.5981],
  "bel-air": [34.0839, -118.4594],
  arcadia: [34.1397, -118.0353],
  chatsworth: [34.2572, -118.6012],
  altadena: [34.1897, -118.1312],
};

const PAGES = [
  {
    place: "beverly-hills",
    around: ["West Hollywood", "Bel Air", "Century City", "Westwood"],
    photo: { src: "/images/areas/beverly-hills.jpg", project: "light-oak-kitchen", focus: "50% 50%", phone: "36% 50%", n: 2 },
  },
  {
    place: "glendale",
    around: ["Burbank", "La Cañada Flintridge", "Montrose", "Eagle Rock"],
    photo: { src: "/images/areas/glendale.jpg", project: "white-shaker-island-kitchen", focus: "50% 55%", phone: "42% 55%", n: 1 },
  },
  {
    place: "irvine",
    around: ["Tustin", "Newport Beach", "Costa Mesa", "Lake Forest"],
    photo: { src: "/images/areas/irvine.jpg", project: "oak-shaker-kitchen", focus: "50% 55%", phone: "46% 55%", n: 3 },
  },
  {
    place: "long-beach",
    around: ["Lakewood", "Signal Hill", "Seal Beach", "Los Alamitos"],
    photo: { src: "/images/areas/long-beach.jpg", project: "light-oak-kitchen-chatsworth", focus: "50% 50%", phone: "56% 50%", n: 1 },
  },
  {
    place: "pasadena",
    around: ["Altadena", "South Pasadena", "San Marino", "Sierra Madre"],
    photo: { src: "/images/areas/pasadena.jpg", project: "white-charcoal-kitchen", focus: "50% 50%", phone: "46% 50%", n: 2 },
  },
  {
    place: "san-fernando-valley",
    the: true,
    // in the sections' titles (the hero keeps the whole name)
    short: "the Valley",
    around: ["Encino", "Sherman Oaks", "Studio City", "Van Nuys", "Northridge", "Woodland Hills"],
    photo: { src: "/images/areas/san-fernando-valley.jpg", project: "oak-shaker-kitchen", focus: "50% 55%", phone: "44% 55%", n: 1 },
  },
  {
    place: "santa-clarita",
    around: ["Valencia", "Saugus", "Newhall", "Canyon Country", "Stevenson Ranch"],
    photo: { src: "/images/areas/santa-clarita.jpg", project: "oak-vanity", focus: "50% 64%", phone: "50% 58%", n: 2 },
  },
  {
    place: "santa-monica",
    around: ["Venice", "Brentwood", "Pacific Palisades", "Mar Vista"],
    photo: { src: "/images/areas/santa-monica.jpg", project: "walnut-glass-kitchen", focus: "50% 50%", phone: "72% 45%", n: 2 },
  },
  {
    place: "thousand-oaks",
    around: ["Westlake Village", "Newbury Park", "Agoura Hills", "Oak Park"],
    photo: { src: "/images/areas/thousand-oaks.jpg", project: "walnut-glass-kitchen", focus: "50% 50%", phone: "66% 45%", n: 1 },
  },
];

const miles = (a, b) => {
  const k = Math.PI / 180;
  const dLat = (b[0] - a[0]) * k;
  const dLng = (b[1] - a[1]) * k;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * k) * Math.cos(b[0] * k) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
};

export const CITY_PAGES = PAGES.map((p) => {
  const target = AREA_TARGETS.find((t) => t.slug === p.place);
  const name = target.name;
  // "in Glendale", "in the San Fernando Valley"
  const inName = p.the ? `the ${name}` : name;
  // in a section's title, kept to two rows on a phone (12-22)
  const shortIn = p.short ?? inName;
  const state = p.the ? "" : ", CA";
  // the whole name of the business when it fits in 60 characters
  const title = `Custom Cabinets in ${inName}${state} | Noaheye`;
  return {
    ...p,
    slug: `custom-cabinets-${p.place}`,
    name,
    inName,
    shortIn,
    county: target.county,
    at: target.at,
    meta: {
      title: `${title} Woodworking`.length <= 60 ? `${title} Woodworking` : title,
      // (160 characters at most: "Free measure." for the longest names)
      description: ["Free in-home measure.", "Free measure."]
        .map((free) => `Custom kitchen cabinets, closets, vanities and built-ins for homes in ${inName}, built in our Los Angeles shop and installed by us. ${free}`)
        .find((d) => d.length <= 160),
    },
    // his jobs by distance from here: { slug of the place: miles }
    near: Object.fromEntries(Object.entries(JOB_PLACES).map(([slug, at]) => [slug, miles(target.at, at)])),
  };
});

export const cityPage = (slug) => CITY_PAGES.find((p) => p.slug === slug) ?? null;

// the map's place → its page's path (Home/Areas' tiles). Los Angeles is
// the homepage (its title and words are the city's), so its tile goes there,
// except on the homepage itself (`home: false`).
export function cityLinks({ home = true } = {}) {
  const links = Object.fromEntries(CITY_PAGES.map((p) => [p.place, `/${p.slug}`]));
  return home ? { "los-angeles": "/", ...links } : links;
}

// ── the questions ──────────────────────────────────────────────────────
const and = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

// `example`: the live planner's kitchen as priced, or null; `rooms`: the
// rooms' pages [{ name, slug }]
export function cityFaqs(city, { example = null, rooms = [] } = {}) {
  const where = city.inName;
  const roomLinks = rooms.map((r) => `{{${r.name.toLowerCase()}|/${r.slug}}}`);
  return [
    {
      q: `Do you build custom cabinets in ${where}?`,
      a: `Yes. We measure, build and install in homes across ${where} and around it, in ${and(city.around)}. Every cabinet is built in our Los Angeles shop, then brought to your home and installed by us.`,
    },
    {
      q: `How much do custom kitchen cabinets cost in ${where}?`,
      a: example
        ? `It depends on the size of the kitchen, how many cabinets it takes and what they're made of, not on the town. As a guide, the kitchen in our 3D planner, ${example.count} cabinets and panels with ${example.box} boxes and ${example.doors} doors, comes to about ${example.range} made in our shop, delivered and installed; countertops and appliances aren't in it. {{Draw your own room|/design}} to see an estimate for yours.`
        : `It depends on the size of the kitchen, how many cabinets it takes and what they're made of, not on the town. {{Draw your room in our 3D planner|/design}} to see an estimate as you design.`,
    },
    {
      q: `Is the in-home measure free in ${where}?`,
      a: `Yes. We come to your home in ${where}, measure every wall and look at how you'll use the room, at no cost. Then we draw your cabinets and send you the drawings with a price for the whole job. {{Book your free measure}}.`,
    },
    {
      q: `What do you build for homes in ${where}?`,
      a: `${roomLinks.length ? `${and(roomLinks).replace(/^\{\{(.)/, (m, c) => `{{${c.toUpperCase()}`)}, ` : ""}each one drawn for its room and built to its measurements. If it's cabinetry, {{tell us about it}}.`,
    },
    {
      q: "Can I plan my room online before you come?",
      a: "Yes. In our 3D planner you draw your room's walls, windows and doors, add cabinets and turn it all in 3D, with an estimate that follows every change. Send us the design and we bring it to the measure. {{Open the 3D planner|/design}}.",
    },
  ];
}
