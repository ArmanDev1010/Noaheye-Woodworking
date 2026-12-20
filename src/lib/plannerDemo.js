import { PLANNER_DEMO } from "@/data/plannerDemo";
import { getPrices } from "@/lib/prices";
import { estimate } from "@/lib/pricing/estimate";
import { publicChoices } from "@/lib/pricing/fields";

// The live planner's kitchen (Home/PlannerLive), priced on the server as the
// planner prices it, with the prices saved now: after each cabinet of its
// build (for the materials it starts on), and whole, for each door style and
// the materials offered. The homepage and the kitchen cabinets page show it;
// the questions quote it as the cost's example. Server only.

const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

function demoOf(prices) {
  const { room, items } = PLANNER_DEMO;
  const choices = publicChoices(prices);
  const priced = items.filter(Boolean);
  const range = (e) => `${money(e.low)} – ${money(e.high)}`;
  const first = estimate({ items: priced, box: choices.defaults.box, doors: choices.defaults.doors, style: room.style }, prices);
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
  return { room, choices, table, steps, start, count: first.count };
}

export const PLANNER_POSTER = {
  src: "/images/home/planner-live.jpg",
  width: 1227,
  height: 987,
  alt: "A kitchen drawn in our 3D planner: an L of handleless cabinets with the sink under a window, the range under its hood, and an island",
};

// { demo, choices, example }: the priced kitchen (null if it can't be
// priced), the materials offered, and the kitchen as the questions' example
// ({ count, box, doors, range }, or null)
export async function plannerDemo() {
  let demo = null;
  let choices = null;
  try {
    const prices = await getPrices();
    choices = publicChoices(prices);
    demo = demoOf(prices);
  } catch (error) {
    console.error("[planner demo] couldn't price the planner's kitchen", error);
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
