// The homepage's questions (12-12, the user's point 9: "For SEO purposes
// lets have an FAQ section also"). Asked the way people search (cost, custom
// kitchen cabinets, handleless, the areas), answered only from what's already
// true on the site: the free measure, the drawings and price, our CNC and
// shop, delivery and install, the planner, the three counties we work in.
// How long a job takes is left out until Tigran says.
//
// In an answer, {{words}} opens the Start dialog and {{words|/path}} is a
// link (lib/seo's plainAnswer keeps only the words for the schema).

const list = (names) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
const and = (names) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const lower = (items) => items.map((m) => m.label.toLowerCase());

// `example`: the live planner's kitchen as priced on the homepage
// ({ count, box, doors, range }), or null; `choices`: the materials offered
// (lib/pricing publicChoices), or null
export function homeFaqs({ example = null, choices = null, counties }) {
  const boxes = choices?.box?.length ? lower(choices.box) : null;
  const doors = choices?.doors?.length ? lower(choices.doors) : null;

  return [
    {
      q: "How much do custom kitchen cabinets cost?",
      a: example
        ? `It depends on the size of the room, how many cabinets it takes and what they're made of. As a guide, the kitchen in our 3D planner above, ${example.count} cabinets and panels with ${example.box} boxes and ${example.doors} doors, comes to about ${example.range} made in our shop, delivered and installed; countertops and appliances aren't in it. {{Draw your own room|/design}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : "It depends on the size of the room, how many cabinets it takes and what they're made of. {{Draw your room in our 3D planner|/design}} to see an estimate as you design, and after a free measure we confirm your exact price.",
    },
    {
      q: "Do you make and install the cabinets yourselves?",
      a: "Yes. We draw every cabinet to your measurements, cut each part on our CNC and assemble it in our Los Angeles shop. Then we bring it to your home, set it level and fit it to your walls.",
    },
    {
      q: "Is the in-home measure really free?",
      a: "Yes. We come to your home, measure every wall and look at how you'll use the room, at no cost. Then we draw your cabinets and send you the drawings with a price for the whole job. {{Book your free measure}}.",
    },
    {
      q: "What areas do you serve?",
      a: `We work in homes across ${and(counties)} counties: we measure, build and install anywhere in them. {{See the places we serve|#areas-title}}, or call us if you're not sure your home is in our area.`,
    },
    {
      q: "Which rooms do you build cabinets for?",
      a: "Kitchens, closets and wardrobes, bathroom vanities, laundry rooms, bars and TV walls, home offices and other built-ins. If it's cabinetry, {{tell us about it}}.",
    },
    {
      q: "What materials and door styles can I choose?",
      a: `${boxes ? `Cabinet boxes in ${list(boxes)}; doors and drawer fronts in ${list(doors)}. ` : ""}Doors can be flat slab, Shaker, handleless or glass. Our 3D planner shows what each choice does to the price, and at the measure we bring samples.`,
    },
    {
      q: "What are handleless (Gola) cabinets?",
      a: "Instead of pulls, a channel runs under the countertop and between the drawers, and you open each door and drawer by its edge. It's the clean, European look; in our 3D planner any design switches between pulls and handleless.",
    },
    {
      q: "How does the 3D planner work?",
      a: "Draw your room's walls, windows and doors, add cabinets from more than 40 types and turn it all in 3D, with an estimate that follows every change. It's free on a computer or a phone. When you're done, send us the design and we take it from there. {{Open the 3D planner|/design}}.",
    },
  ];
}
