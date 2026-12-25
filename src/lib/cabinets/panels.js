// Tigran's panel colors (src/data/panels.json, made by `npm run import-panels`
// from his folder), as the pages use them. No prices here: the sheet costs are
// his, kept on the server (lib/cabinets/panel-costs.json).

import data from "@/data/panels.json";

export const COLLECTIONS = data.collections;
export const PANELS = data.panels;

export const panelById = (id) => PANELS.find((p) => p.id === id) ?? null;
// the panel a cabinet opens in, and its card's picture is made in (a light oak)
export const DEFAULT_PANEL = "k688-natural-canella-oak";

// the inside of the box: the colors the cabinet comes in. Three of his panels.
export const INTERIORS = [
  { id: "snow-white", name: "Snow white", panel: "8685-snow-white" },
  { id: "stone-grey", name: "Stone grey", panel: "0112-stone-grey" },
  { id: "anthracite", name: "Anthracite", panel: "0164-anthracite" },
].map((i) => ({ ...i, hex: panelById(i.panel)?.tone ?? "#f2f2ef" }));

export const interiorById = (id) => INTERIORS.find((i) => i.id === id) ?? INTERIORS[0];

// what a panel's picture shows, for its name tag
export const grainWords = { vertical: "Grain runs up and down", horizontal: "Grain runs across", none: "No grain" };
