// Brings Tigran's room designer into the site:
//
//   npm run import-planner                  (from planner/source.html)
//   npm run import-planner -- <his file>    (a new version he sends)
//
// His file is his welcome page with the designer inside it as one string
// (`const SRC = "…"`); a file of the designer alone works too. The designer
// is written to public/planner/index.html (the page at /design shows it in
// a frame), with the website's bridge put inside its script
// (scripts/planner-bridge.js) and the website's few style changes
// (scripts/planner-site.css). Nothing else in his code is changed.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "planner", "source.html");
const given = process.argv[2] ? resolve(process.argv[2]) : source;

let html = readFileSync(given, "utf8");

// the designer, out of the welcome page's string
const wrapped = /const SRC = ("(?:[^"\\]|\\.)*");/s.exec(html);
if (wrapped) {
  try {
    html = JSON.parse(wrapped[1]);
  } catch (error) {
    console.error("Couldn't read the designer out of that file:", error.message);
    process.exit(1);
  }
}
if (!html.includes("noaheye-rooms-v1")) {
  console.error("That file doesn't look like the Noaheye room designer.");
  process.exit(1);
}

// the bridge goes just before the end of the designer's own script
const end = html.lastIndexOf("})();");
if (end < 0) {
  console.error("Couldn't find the end of the designer's script.");
  process.exit(1);
}
const bridge = readFileSync(join(root, "scripts", "planner-bridge.js"), "utf8");
html = `${html.slice(0, end)}\n${bridge}\n${html.slice(end)}`;

// the site's styles, at the top of the page, so the hidden bar is hidden
// before the browser draws it (and never asks for the logo it would show);
// they use !important where they must win over his
const css = readFileSync(join(root, "scripts", "planner-site.css"), "utf8");
// and the homepage's copy (?embed=1): its storage in memory, before his
// script reads it (scripts/planner-embed.js)
const embed = readFileSync(join(root, "scripts", "planner-embed.js"), "utf8");
const style = `<style>\n${css}</style>\n<script>\n${embed}</script>\n`;
// (after the charset, which must come first)
const anchor = /<meta charset="[^"]*">/i.exec(html) || /<head>/i.exec(html);
const at = anchor ? anchor.index + anchor[0].length : 0;
html = html.slice(0, at) + style + html.slice(at);

// a note after the doctype (before it, an old browser could fall into quirks mode)
const note = "<!-- Made by scripts/import-planner.mjs from planner/source.html: change those, not this file. -->\n";
const firstLine = html.indexOf("\n") + 1;
html = html.slice(0, firstLine) + note + html.slice(firstLine);

writeFileSync(join(root, "public", "planner", "index.html"), html);
if (given !== source) copyFileSync(given, source);
console.log(`Designer imported: public/planner/index.html (${Math.round(html.length / 1024)} KB)`);
