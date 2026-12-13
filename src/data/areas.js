// Where Noaheye works: Los Angeles, Ventura and Orange counties (Tigran,
// 12-12, through the user; the user, 12-13: name the counties only, no
// radius and no base). No area pages yet (the user: not until the design is
// locked and Tigran's list comes); the homepage shows where we work
// (Home/Areas), the admin offers these names for a project's place.
export const SERVICE_COUNTIES = ["Los Angeles", "Ventura", "Orange"];
export const COUNTIES_TEXT = "Los Angeles, Ventura and Orange counties";

// Miles from the middle of the three counties, x east and y south, flat
// (true within 1% across them). The areas map is drawn in these;
// data/areaMap.js and data/zips.js were made the same way
// (scripts/area-map.cjs, the same ORIGIN).
const ORIGIN = [34.1, -118.445];
const KX = 69.172 * Math.cos((ORIGIN[0] * Math.PI) / 180);
const KY = 69.0;
export const toMiles = (lat, lng) => [(lng - ORIGIN[1]) * KX, (ORIGIN[0] - lat) * KY];

// Well-known towns and neighborhoods across the three counties (their
// centers; none is a promise of an area page). `label`: where its name sits
// on the map (r, l, a, b, ar: right, left, above, below, above right), null
// for a dot only;
// `small`: named on a small map too.
const PLACES = [
  { name: "Northridge", county: "Los Angeles", at: [34.2283, -118.5368], label: null },
  { name: "Encino", county: "Los Angeles", at: [34.1592, -118.5012], label: "b" },
  { name: "Woodland Hills", county: "Los Angeles", at: [34.1683, -118.6059], label: null },
  { name: "Santa Clarita", county: "Los Angeles", at: [34.3917, -118.5426], label: "r" },
  { name: "Sherman Oaks", county: "Los Angeles", at: [34.151, -118.4489], label: null },
  { name: "Studio City", county: "Los Angeles", at: [34.1396, -118.3871], label: null },
  { name: "Calabasas", county: "Los Angeles", at: [34.1367, -118.6615], label: null },
  { name: "Burbank", county: "Los Angeles", at: [34.1808, -118.309], label: null },
  { name: "Beverly Hills", county: "Los Angeles", at: [34.0736, -118.4004], label: null },
  { name: "Santa Monica", county: "Los Angeles", at: [34.0195, -118.4912], label: "b", small: true },
  { name: "Glendale", county: "Los Angeles", at: [34.1425, -118.2551], label: null },
  { name: "Los Angeles", county: "Los Angeles", at: [34.0522, -118.2437], label: "r", small: true },
  { name: "Malibu", county: "Los Angeles", at: [34.0259, -118.7798], label: "b" },
  { name: "Pasadena", county: "Los Angeles", at: [34.1478, -118.1445], label: "r" },
  { name: "Palmdale", county: "Los Angeles", at: [34.5794, -118.1165], label: "r" },
  { name: "Lancaster", county: "Los Angeles", at: [34.6868, -118.1542], label: "r", small: true },
  { name: "Long Beach", county: "Los Angeles", at: [33.7701, -118.1937], label: "l", small: true },
  { name: "Simi Valley", county: "Ventura", at: [34.2694, -118.7815], label: "ar" },
  { name: "Thousand Oaks", county: "Ventura", at: [34.1706, -118.8376], label: "b" },
  { name: "Moorpark", county: "Ventura", at: [34.2856, -118.882], label: null },
  { name: "Camarillo", county: "Ventura", at: [34.2164, -119.0376], label: null },
  { name: "Oxnard", county: "Ventura", at: [34.1975, -119.1771], label: "b" },
  { name: "Ventura", county: "Ventura", at: [34.2746, -119.229], label: "a", small: true },
  { name: "Ojai", county: "Ventura", at: [34.448, -119.2429], label: "a" },
  { name: "Fullerton", county: "Orange", at: [33.8704, -117.9242], label: null },
  { name: "Anaheim", county: "Orange", at: [33.8366, -117.9143], label: "r" },
  { name: "Santa Ana", county: "Orange", at: [33.7455, -117.8677], label: null },
  { name: "Huntington Beach", county: "Orange", at: [33.6595, -117.9988], label: "l" },
  { name: "Irvine", county: "Orange", at: [33.6846, -117.8265], label: "r", small: true },
  { name: "Newport Beach", county: "Orange", at: [33.6189, -117.9298], label: null },
  { name: "Mission Viejo", county: "Orange", at: [33.6, -117.672], label: null },
];

export const AREA_PLACES = PLACES.map((p) => ({ ...p, slug: p.name.toLowerCase().replaceAll(" ", "-"), xy: toMiles(...p.at) }));

// by county, as Tigran named them, each in alphabetical order
export const AREA_GROUPS = SERVICE_COUNTIES.map((county) => ({
  county,
  places: AREA_PLACES.filter((p) => p.county === county).sort((a, b) => a.name.localeCompare(b.name)),
}));

// the admin's suggestions for a project's place
export const SERVICE_AREAS = AREA_PLACES.map(({ name, county }) => ({ name, region: `${county} County` }));
