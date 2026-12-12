// What clients say (Home/Testimonials). Tigran's point 12: his Google and
// Houzz reviews, which he hasn't sent yet. Until then these stand in (12-12,
// the user: "you can just put fake testimonials until I receive the real
// ones from Tiko"): written by us, marked `sample` (the cards say so), and
// shown only while the site isn't launched (lib/seo LAUNCHED); never with
// review markup for search engines. Replace them with his, word for word,
// with the name as the reviewer shows it and the month it was written.
export const TESTIMONIALS = [
  {
    name: "Daniel R.",
    room: "Kitchen",
    place: "Sherman Oaks",
    quote: "They measured every wall, drew every cabinet, and the install matched the drawings to the inch. Our kitchen finally has a place for everything.",
    sample: true,
  },
  {
    name: "Lilit H.",
    room: "Closet",
    place: "Calabasas",
    quote: "The wardrobe wall with the lights inside is the first thing our guests ask about. The doors line up perfectly, top to bottom.",
    sample: true,
  },
  {
    name: "Michelle T.",
    room: "Bathroom vanity",
    place: "Encino",
    quote: "Our double vanity came out exactly like the drawing, with the drawers where we wanted them. A clean install, and nothing left behind.",
    sample: true,
  },
  {
    name: "Ani K.",
    room: "Kitchen",
    place: "Glendale",
    quote: "The walnut is beautiful and the drawers close softly every time. You can tell it was built in a shop, not taken out of a box.",
    sample: true,
  },
  {
    name: "Karen L.",
    room: "Kitchen",
    place: "Studio City",
    quote: "We'd never seen handleless cabinets up close. They brought samples, walked us through the choices, and the kitchen looks even better than we pictured.",
    sample: true,
  },
  {
    name: "Robert S.",
    room: "Laundry room",
    place: "Burbank",
    quote: "From the free measure to the last panel, they showed up when they said they would. The price we agreed on is the price we paid.",
    sample: true,
  },
  {
    name: "Nora P.",
    room: "Kitchen",
    place: "Santa Clarita",
    quote: "I drew our layout in their 3D planner first, so the first call was short. Tigran caught two things I'd missed before anything was cut.",
    sample: true,
  },
];

// Where his reviews are read in full, once he sends the links (null: no link)
export const REVIEW_LINKS = {
  google: null,
  houzz: null,
};
