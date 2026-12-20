// How a job goes (Home/Process), the same five steps for every room, told
// for the room the page is about (12-20, the user: "For every service… that
// section is the same texts same kitchen same everything. Lets tailor that
// section specifically to that service, so texts, the images on the left";
// and "We do every step ourselves" out: "Make it so people understand what
// that section is"). The homepage and the town pages tell it for any room.
// `room` is the Start dialog's (data/start.js); the drawing beside the steps
// is that room going through the job (Home/ProcessDrawing). The words are
// ours, from what the site already says is true: Tigran to check.

const ASK = "Answer a few questions, send a design from the 3D planner, or just call.";

const PROCESS = {
  home: {
    title: "How we build your cabinets, step by step",
    steps: [
      ["Tell us about your room", `${ASK} We call you back to talk it through.`],
      ["A free measure at your home", "We come to you, measure every wall and look at how you'll use the room."],
      ["Drawings and your price", "We draw every cabinet to your measurements and send you the drawings with a price for the whole job."],
      ["Cut and built in our shop", "Each part is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it to your home, set it level and fit it to your walls."],
    ],
  },
  kitchen: {
    title: "How we build your kitchen, step by step",
    steps: [
      ["Tell us about your kitchen", `${ASK} We call you back to talk through how you cook and what you need to fit in.`],
      ["A free measure at your home", "We measure every wall, the window, the ceiling, and where the water, gas and power come in."],
      ["Drawings and your price", "We draw every cabinet to your measurements, round the appliances you've chosen, and send you the drawings with a price for the whole kitchen."],
      ["Cut and built in our shop", "Each box, door and drawer front is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it to your home, set every cabinet level, fit the run to your walls and hang the doors, ready for the countertops."],
    ],
  },
  closet: {
    title: "How we build your closet, step by step",
    steps: [
      ["Tell us about your closet", `${ASK} Tell us what you keep: long dresses and coats, shirts, shoes, folded clothes.`],
      ["A free measure at your home", "We measure the walls, the ceiling and the door, and look at what you have to hang and fold."],
      ["Drawings and your price", "We draw every tower, shelf, rod and drawer to your measurements and to what you keep, and send you the drawings with a price."],
      ["Cut and built in our shop", "Each side, shelf and drawer is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it in, fix each tower to the wall, set the rods, shelves and drawers, and hang the doors."],
    ],
  },
  vanity: {
    title: "How we build your vanity, step by step",
    steps: [
      ["Tell us about your bathroom", `${ASK} Tell us how many sinks you want and what you'd like to keep in it.`],
      ["A free measure at your home", "We measure the wall, where the water and the drain come in, and the room left for the doors and drawers to open."],
      ["Drawings and your price", "We draw the vanity, and any linen tower beside it, to your bathroom and the sinks you've chosen, and send you the drawings with a price."],
      ["Cut and built in our shop", "Each box, drawer and door is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it in, stand it level or hang it on the wall if it floats, and fit its drawers and doors."],
    ],
  },
  laundry: {
    title: "How we build your laundry room, step by step",
    steps: [
      ["Tell us about your laundry room", `${ASK} Tell us about your washer and dryer, and whether you want a sink.`],
      ["A free measure at your home", "We measure the room and the machines, with the space they need for their doors and hoses."],
      ["Drawings and your price", "We draw the cabinets round your washer, dryer and sink, and send you the drawings with a price."],
      ["Cut and built in our shop", "Each box, door and shelf is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring them in, set the cabinets level beside the machines and hang the ones over them."],
    ],
  },
  media: {
    title: "How we build your built-ins, step by step",
    steps: [
      ["Tell us about your wall", `${ASK} Tell us what goes on it: the TV, books, a bar, a desk.`],
      ["A free measure at your home", "We measure the wall and the ceiling, and where the power, cables and any water come in."],
      ["Drawings and your price", "We draw the towers, the shelves, the console and any bar to your wall and the TV you have, and send you the drawings with a price."],
      ["Cut and built in our shop", "Each side, shelf, door and drawer is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it in, fix it to the wall, and fit its shelves, doors and drawers."],
    ],
  },
  office: {
    title: "How we build your home office, step by step",
    steps: [
      ["Tell us about your office", `${ASK} Tell us how you work: what goes on the desk, what you keep in drawers, how many books.`],
      ["A free measure at your home", "We measure the walls, the window and the ceiling, and where the outlets are for the screen and the lamp."],
      ["Drawings and your price", "We draw the desk, its drawers and the shelves over it to your measurements, and send you the drawings with a price."],
      ["Cut and built in our shop", "Each side, shelf, drawer and door is cut on our CNC from those drawings, then assembled in our Los Angeles shop."],
      ["Delivered and installed", "We bring it in, set the desk level, fix the shelves and cabinets to the wall and fit the drawers."],
    ],
  },
};

// { title, room, steps: [{ title, line }] } for a page's room (null: any)
export function processOf(room = null) {
  const p = PROCESS[room] ?? PROCESS.home;
  return { title: p.title, room: PROCESS[room] ? room : null, steps: p.steps.map(([title, line]) => ({ title, line })) };
}
