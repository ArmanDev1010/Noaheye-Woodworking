// Where Noaheye works: Los Angeles, Ventura and Orange counties (Tigran,
// 12-12, through the user; the user, 12-13: name the counties only, no
// radius and no base). No area pages yet (the user: not until the design is
// locked and Tigran's list comes); the homepage shows where we work
// (Home/Areas) and the places we mean to give pages to, the admin offers
// these names for a project's place.
export const SERVICE_COUNTIES = ["Los Angeles", "Ventura", "Orange"];
export const COUNTIES_TEXT = "Los Angeles, Ventura and Orange counties";

// Miles from the middle of the three counties, x east and y south, flat
// (true within 1% across them). The areas map is drawn in these;
// data/areaMap.js was made the same way (scripts/area-map.cjs, the same
// ORIGIN).
const ORIGIN = [34.1, -118.445];
const KX = 69.172 * Math.cos((ORIGIN[0] * Math.PI) / 180);
const KY = 69.0;
export const toMiles = (lat, lng) => [(lng - ORIGIN[1]) * KX, (ORIGIN[0] - lat) * KY];

// The places we mean to give pages of their own (the user, 12-13: "the
// major cities or the areas we think we should target… dont build the pages
// yet just have the names"). Names only for now, on the homepage's map
// (Home/Areas), alphabetical. Picked for: where his jobs already are (Studio
// City, Encino, Calabasas, Santa Clarita: a page there can show them), the
// Valley's and its neighbors' remodel markets with high home values, one
// step into Ventura County and the two largest of Orange County's. Not "Los
// Angeles" itself: the homepage is that page. To check with Tigran.
const TARGETS = [
  { name: "Beverly Hills", county: "Los Angeles", at: [34.0736, -118.4004] },
  { name: "Burbank", county: "Los Angeles", at: [34.1808, -118.309] },
  { name: "Calabasas", county: "Los Angeles", at: [34.1367, -118.6615] },
  { name: "Encino", county: "Los Angeles", at: [34.1592, -118.5012] },
  { name: "Glendale", county: "Los Angeles", at: [34.1425, -118.2551] },
  { name: "Irvine", county: "Orange", at: [33.6846, -117.8265] },
  { name: "Newport Beach", county: "Orange", at: [33.6189, -117.9298] },
  { name: "Pasadena", county: "Los Angeles", at: [34.1478, -118.1445] },
  { name: "Santa Clarita", county: "Los Angeles", at: [34.3917, -118.5426] },
  { name: "Santa Monica", county: "Los Angeles", at: [34.0195, -118.4912] },
  { name: "Sherman Oaks", county: "Los Angeles", at: [34.151, -118.4489] },
  { name: "Studio City", county: "Los Angeles", at: [34.1396, -118.3871] },
  { name: "Thousand Oaks", county: "Ventura", at: [34.1706, -118.8376] },
  { name: "Woodland Hills", county: "Los Angeles", at: [34.1683, -118.6059] },
];

export const AREA_TARGETS = TARGETS.map((p) => ({ ...p, slug: p.name.toLowerCase().replaceAll(" ", "-"), xy: toMiles(...p.at) }));

// other well-known towns across the three counties, for the admin's
// suggestions
const MORE = [
  ["Northridge", "Los Angeles"],
  ["Los Angeles", "Los Angeles"],
  ["Malibu", "Los Angeles"],
  ["Palmdale", "Los Angeles"],
  ["Lancaster", "Los Angeles"],
  ["Long Beach", "Los Angeles"],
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
