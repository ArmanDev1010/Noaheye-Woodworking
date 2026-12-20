// The rooms' pages (data/servicePages.js) as the navbar, the phone menu and
// the footer name them. Kept apart from servicePages so the navbar doesn't
// carry the pages' words and the photos' traced lines into every page.
// Keyed by the Start dialog's room (data/start.js); a room without a page
// (the home office: no clean photo yet) still opens the dialog.

export const SERVICE_NAV = {
  kitchen: { slug: "custom-kitchen-cabinets-los-angeles", name: "Kitchen cabinets", line: "Cabinets, islands and pantries" },
  vanity: { slug: "custom-bathroom-vanities-los-angeles", name: "Bathroom vanities", line: "Single or double, with linen cabinets" },
  closet: { slug: "custom-closets-los-angeles", name: "Closets & wardrobes", line: "Walk-ins, reach-ins and wardrobe walls" },
  laundry: { slug: "custom-laundry-room-cabinets-los-angeles", name: "Laundry rooms", line: "Storage over and around the machines" },
  media: { slug: "custom-built-ins-los-angeles", name: "Built-ins & bars", line: "TV walls, bar cabinets and shelves" },
};

export const serviceHref = (room) => (SERVICE_NAV[room] ? `/${SERVICE_NAV[room].slug}` : null);
