// What Noaheye builds: the six on Tigran's own welcome page, in his order.
// `room` is the designer's room type (its ROOM_TYPES), so "Design yours"
// opens the designer on that kind of room with its cabinets in the strip.
export const BUILDS = [
  {
    slug: "kitchens",
    name: "Kitchens",
    room: "kitchen",
    project: "Kitchen",
    text: "Base, wall and tall cabinets, islands, pantries and a place for every appliance.",
  },
  {
    slug: "vanities",
    name: "Vanities",
    room: "vanity",
    project: "Vanity",
    text: "Sink and floating vanities, linen towers and makeup drawers.",
  },
  {
    slug: "closets",
    name: "Closets",
    room: "closet",
    project: "Closet",
    text: "Double and long hang, drawer towers and shelves, built to the wall.",
  },
  {
    slug: "laundry",
    name: "Laundry",
    room: "laundry",
    project: "Laundry",
    text: "Cabinets over and around the washer and dryer, and a place to fold.",
  },
  {
    slug: "tv-walls",
    name: "TV walls",
    room: "ent",
    project: "TV wall",
    text: "Media walls with closed storage below and open shelves around.",
  },
  {
    slug: "offices",
    name: "Offices",
    room: "office",
    project: "Office",
    text: "Built-in desks, file drawers and shelves for a room that works.",
  },
];

// the designer's room types, as the request form's project names
export const PROJECT_FOR_ROOM = {
  kitchen: "Kitchen",
  vanity: "Vanity",
  closet: "Closet",
  laundry: "Laundry",
  ent: "TV wall",
  office: "Office",
  other: "Other",
};
