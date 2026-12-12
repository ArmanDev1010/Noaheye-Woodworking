// Where Noaheye works: "Los Angeles and surrounding places" (the user,
// 12-04). The list is ours until Tigran confirms it (his shop's address
// isn't known yet; his number is a 747, the San Fernando Valley's). No area
// pages yet: the user, round 2, "lets not start working on service areas".
// Out of the navbar since 12-06 (the user); not shown anywhere for now.
export const AREAS_SUMMARY = "Los Angeles & nearby";

// Tigran (12-12, through the user): "I serve about a 60-mile radius from
// Granada Hills, covering LA, Ventura and Orange counties." The middle is
// Granada Hills' own (the shop's address isn't known yet).
export const SERVICE_BASE = {
  name: "Granada Hills",
  lat: 34.2647,
  lng: -118.5232,
  miles: 60,
  counties: ["Los Angeles", "Ventura", "Orange"],
};

export const SERVICE_AREAS = [
  { name: "Los Angeles", region: "City of Los Angeles" },
  { name: "Pasadena", region: "San Gabriel Valley" },
  { name: "Glendale", region: "Verdugo Hills" },
  { name: "Burbank", region: "San Fernando Valley" },
  { name: "Arcadia", region: "San Gabriel Valley" },
  { name: "Studio City", region: "San Fernando Valley" },
  { name: "Sherman Oaks", region: "San Fernando Valley" },
  { name: "Encino", region: "San Fernando Valley" },
  { name: "Beverly Hills", region: "Westside" },
  { name: "Santa Monica", region: "Westside" },
];
