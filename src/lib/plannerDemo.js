import { PLANNER_DEMOS } from "@/data/plannerDemo";
import { getPrices } from "@/lib/prices";
import { estimate } from "@/lib/pricing/estimate";
import { publicChoices } from "@/lib/pricing/fields";

// The live planners' rooms (Home/PlannerLive), priced on the server as the
// planner prices them, with the prices saved now: after each cabinet of its
// build (for the materials it starts on), and whole, for each door style and
// the materials offered. The homepage and the kitchen page show the kitchen,
// each room page its own room (12-20); the questions quote them as the
// cost's example. Server only.

const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

function demoOf(prices, kind) {
  const { room, items, doors } = PLANNER_DEMOS[kind];
  const choices = publicChoices(prices);
  const priced = items.filter(Boolean);
  const range = (e) => `${money(e.low)} – ${money(e.high)}`;
  // the doors it opens in, if they're offered now
  const startDoors = doors && choices.doors.some((d) => d.value === doors) ? doors : choices.defaults.doors;
  const first = estimate({ items: priced, box: choices.defaults.box, doors: startDoors, style: room.style }, prices);
  if (!first.count) return null;
  const start = { style: room.style, box: first.box, doors: first.doors };
  const table = {};
  for (const style of ["regular", "gola"])
    for (const b of choices.box)
      for (const d of choices.doors) table[`${style} ${b.value} ${d.value}`] = { text: range(estimate({ items: priced, box: b.value, doors: d.value, style }, prices)) };
  const steps = items.map((_, k) => {
    const e = estimate({ items: items.slice(0, k + 1).filter(Boolean), ...start }, prices);
    return e.count ? range(e) : "$0";
  });
  return { kind, room, choices, table, steps, start, count: first.count };
}

// each room's still, until the planner's frame has loaded (written by the
// scratchpad's poster.mjs: the room built and settled on the night)
export const PLANNER_POSTERS = {
  kitchen: {
    src: "/images/home/planner-live.jpg",
    width: 1227,
    height: 987,
    alt: "A kitchen drawn in our 3D planner: an L of handleless cabinets with the sink under a window, the range under its hood, and an island",
  },
  closet: {
    src: "/images/planner/closet.jpg",
    width: 1160,
    height: 991,
    alt: "A walk-in closet drawn in our 3D planner: hanging, shelf and drawer towers round two walls and a dresser island of drawers",
  },
  vanity: {
    src: "/images/planner/vanity.jpg",
    width: 1151,
    height: 987,
    alt: "A bathroom drawn in our 3D planner: a double vanity with two sinks under two mirrors, a linen tower at each end, a window beside",
  },
  laundry: {
    src: "/images/planner/laundry.jpg",
    width: 1133,
    height: 986,
    alt: "A laundry room drawn in our 3D planner: the washer and dryer side by side under wall cabinets, a sink cabinet and a tall cabinet",
  },
  ent: {
    src: "/images/planner/ent.jpg",
    width: 1215,
    height: 986,
    alt: "A TV wall and bar drawn in our 3D planner: the TV between two shelf towers over a console, a bar with a beverage fridge, a sink and glass-door cabinets",
  },
  office: {
    src: "/images/planner/office.jpg",
    width: 1177,
    height: 987,
    alt: "A home office drawn in our 3D planner: a desk between two stacks of drawers, a bookshelf tower at each end and cabinets with open shelves over the desk",
  },
};
export const PLANNER_POSTER = PLANNER_POSTERS.kitchen;

// { demo, choices, example } for a room's kind (kitchen, closet, vanity,
// laundry, ent): the priced room (null if it can't be priced), the
// materials offered, and the room as the questions' example ({ count, box,
// doors, range }, or null)
export async function plannerDemo(kind = "kitchen") {
  let demo = null;
  let choices = null;
  try {
    const prices = await getPrices();
    choices = publicChoices(prices);
    if (PLANNER_DEMOS[kind]) demo = demoOf(prices, kind);
  } catch (error) {
    console.error(`[planner demo] couldn't price the planner's ${kind}`, error);
  }
  const name = (list, id) => list.find((m) => m.value === id)?.label.toLowerCase();
  const example = demo && {
    count: demo.count,
    box: name(demo.choices.box, demo.start.box),
    doors: name(demo.choices.doors, demo.start.doors),
    range: demo.table[`${demo.start.style} ${demo.start.box} ${demo.start.doors}`]?.text,
  };
  return { demo, choices, example: example?.box && example.doors && example.range ? example : null };
}
