// Where Noaheye works: Los Angeles, Ventura and Orange counties (Tigran,
// 12-12, through the user; the user, 12-13: name the counties only, no
// radius and no base). No area pages yet (the user: not until the design is
// locked and Tigran's list comes); the homepage shows where we work
// (Home/Areas) and the places we mean to give pages to; the admin offers
// these names for a project's place.
export const SERVICE_COUNTIES = ["Los Angeles", "Ventura", "Orange"];
export const COUNTIES_TEXT = "Los Angeles, Ventura and Orange counties";

// The places we mean to give pages of their own (the user, 12-13: "the
// major cities or the areas we think we should target… dont build the pages
// yet just have the names"; then: "like 10… big areas instead of small ones…
// add there Los Angeles"). Names only for now, on the homepage's map
// (Home/Areas): Los Angeles first, then alphabetical. The Valley as one
// (where most of his jobs are: North Hills, Van Nuys, Encino, Studio City),
// its biggest neighbors, the Westside, the south of
// the county, one in Ventura County and one in Orange County. To check with
// Tigran.
const TARGETS = [
  { name: "Los Angeles", county: "Los Angeles", at: [34.0522, -118.2437] },
  { name: "Beverly Hills", county: "Los Angeles", at: [34.0736, -118.4004] },
  { name: "Glendale", county: "Los Angeles", at: [34.1425, -118.2551] },
  { name: "Irvine", county: "Orange", at: [33.6846, -117.8265] },
  { name: "Long Beach", county: "Los Angeles", at: [33.7701, -118.1937] },
  { name: "Pasadena", county: "Los Angeles", at: [34.1478, -118.1445] },
  { name: "San Fernando Valley", county: "Los Angeles", at: [34.2, -118.47] },
  { name: "Santa Clarita", county: "Los Angeles", at: [34.3917, -118.5426] },
  { name: "Santa Monica", county: "Los Angeles", at: [34.0195, -118.4912] },
  { name: "Thousand Oaks", county: "Ventura", at: [34.1706, -118.8376] },
];

export const AREA_TARGETS = TARGETS.map((p) => ({ ...p, slug: p.name.toLowerCase().replaceAll(" ", "-") }));

// other well-known towns across the three counties, for the admin's
// suggestions
const MORE = [
  ["Sherman Oaks", "Los Angeles"],
  ["Studio City", "Los Angeles"],
  ["Encino", "Los Angeles"],
  ["Woodland Hills", "Los Angeles"],
  ["Calabasas", "Los Angeles"],
  ["Burbank", "Los Angeles"],
  ["Northridge", "Los Angeles"],
  ["Malibu", "Los Angeles"],
  ["Newport Beach", "Orange"],
  ["Palmdale", "Los Angeles"],
  ["Lancaster", "Los Angeles"],
  ["Simi Valley", "Ventura"],
  ["Moorpark", "Ventura"],
  ["Camarillo", "Ventura"],
  ["Oxnard", "Ventura"],
  ["Ventura", "Ventura"],
  ["Ojai", "Ventura"],
  ["Fullerton", "Orange"],
  ["Anaheim", "Orange"],
  ["Santa Ana", "Orange"],
  ["Huntington Beach", "Orange"],
  ["Mission Viejo", "Orange"],
];

// the admin's suggestions for a project's place
export const SERVICE_AREAS = [...TARGETS.map(({ name, county }) => [name, county]), ...MORE].map(([name, county]) => ({ name, region: `${county} County` }));
