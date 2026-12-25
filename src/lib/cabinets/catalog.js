// The cabinets in the shop (12-25; Tigran: "everything in Cabinets > Custom
// Cabinets" of his supplier's list, "we can have all of those in our shop").
// What a cabinet is, in our words; no prices (they're worked out on the server,
// lib/cabinets/price-table, and sent to the page as numbers to pick from).
// Safe in the browser.
//
// One cabinet so far, for Tigran to look at before the rest: the base cabinet
// with two doors and a drawer. Each next one is a new entry here (and its
// layout in lib/cabinets/geometry).

import { SHOP_PATH } from "@/lib/shop/path";

export const KINDS = [
  { id: "base", name: "Base cabinets", one: "Base cabinet" },
  { id: "wall", name: "Wall cabinets", one: "Wall cabinet" },
  { id: "tall", name: "Tall pantries", one: "Tall pantry" },
  { id: "vanity", name: "Vanities", one: "Vanity" },
  { id: "floating-vanity", name: "Floating vanities", one: "Floating vanity" },
];

export const HARDWARE = [
  { id: "hafele", name: "Häfele", line: "Soft-close hinges and drawer slides by Häfele." },
  { id: "blum", name: "Blum", line: "Soft-close hinges and drawer slides by Blum." },
];
export const hardwareById = (id) => HARDWARE.find((h) => h.id === id) ?? HARDWARE[0];

export const CABINETS = [
  {
    id: "base-2-door-1-drawer",
    slug: "base-cabinet-2-door-1-drawer",
    kind: "base",
    name: "Base cabinet, 2 doors and a drawer",
    plural: "base cabinets",
    short: "2 doors, 1 drawer",
    layout: "base-2-door-1-drawer",
    line: "Two doors under one wide drawer, on adjustable legs. The cabinet most kitchen runs are made of, in the panel you pick.",
    // inches: how far each size may go, and where it starts
    limits: { w: [24, 42], h: [30, 36], d: [24, 30] },
    defaults: { w: 36, h: 30.5, d: 24 },
    legs: 4,
    shelves: 1,
    // what's in the price, in our words
    specs: [
      ["Box", "¾″ melamine-faced board all round, with a ¼″ back."],
      ["Inside", "Snow white, stone grey or anthracite, edges banded to match."],
      ["Doors and drawer front", "¾″ board in the panel you pick, every edge banded in the same panel."],
      ["Hinges and slides", "Soft-close, Häfele or Blum, your choice."],
      ["Shelf", "One adjustable shelf behind the doors."],
      ["Legs", "Four adjustable plastic legs, 4″ high, are included."],
      ["Comes", "Built and assembled in our shop."],
      ["Not in the price", "Handles, toe kicks, side panels and fillers. Ask us and we add them."],
    ],
    ready: "about 2 to 3 weeks",
  },
];

export const cabinetBySlug = (slug) => CABINETS.find((c) => c.slug === slug) ?? null;
export const cabinetById = (id) => CABINETS.find((c) => c.id === id) ?? null;
export const kindOf = (cab) => KINDS.find((k) => k.id === cab.kind) ?? null;
export const cabinetPath = (cab) => `${SHOP_PATH}/${cab.slug}`;
