/* ===== Noaheye website bridge =====
   Put here by the website (scripts/import-planner.mjs), inside the
   designer's own script so it can reach the drawing. The page around the
   designer (app/design, components/Design/DesignApp) calls these:

     summary()        the room in words: type, style, walls, cabinets, openings
     snapshot()       summary(), the room's data, and pictures of it (the plan,
                      each wall that has something on it, and the 3D render)
     startRoom(kind)  opens a room of that kind (kitchen, vanity, closet,
                      laundry, office, ent, other) unless the visitor already
                      drew something, which is never put away
     setKind(kind), kind()   the room's kind, changed in place (its own
                      cabinets in the strip: the room kits part)
     open(json)       opens a design file the website emailed (design.json)
     startOver()      the designer's own "erase drawing" (Undo brings it back)
     priceInput()     each cabinet as parts and the materials, for the
                      website's price (the price part, at the end)
     materials(), setMaterials({ box, doors }), onChange(fn)
     overlaps(), showOverlap()   (the overlap part)
     embed             the homepage's live copy (the last part; ?embed=1 only)
   The doors' material also colors his Render (the woods part).

   Everything runs in one go, so the screen never shows the views it passes
   through. */
window.noaheyeBridge = (function () {
  const KINDS = ROOM_TYPES.map((t) => t[0]);
  const MAX_W = 1600;

  // the canvases, drawn into one picture no wider than MAX_W, as a JPEG
  function grab(canvases) {
    const w0 = canvases[0].width, h0 = canvases[0].height;
    if (!w0 || !h0) return null;
    const k = Math.min(1, MAX_W / w0), out = document.createElement("canvas");
    out.width = Math.round(w0 * k);
    out.height = Math.round(h0 * k);
    const o = out.getContext("2d");
    o.fillStyle = "#ffffff";
    o.fillRect(0, 0, out.width, out.height);
    canvases.forEach((c) => { try { o.drawImage(c, 0, 0, out.width, out.height); } catch (e) {} });
    return out.toDataURL("image/jpeg", 0.82);
  }

  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function summary() {
    const r = room(), ok = (c) => validWall(r, c.wall);
    return {
      name: r.name || "",
      kind: rtypeOf(r),
      type: rtypeLabel(rtypeOf(r)),
      style: golaRoom(r) ? "Gola (handleless)" : "Regular frameless",
      ceiling: fmt(r.ceiling),
      walls: wallsOf(r).map((_, i) => ({ name: sideName(i, true), length: fmt(wallLen(r, i)), open: isOpen(r, i) })),
      islands: islsOf(r).map((s) => fmt(s.L)),
      items: numberedCabs().filter(ok).map((c) => ({ n: cabNum(c), name: TYPES[c.type].name, wall: sideName(c.wall, true), w: fmt(c.W), h: fmt(c.H), d: fmt(c.D) })),
      openings: opsOf(r).filter((o) => validWall(r, o.wall)).map((o) => ({ kind: OPDEF[o.kind].name, wall: sideName(o.wall, true), w: fmt(o.W), h: fmt(o.H) })),
      // anything that still overlaps (the overlap part below), in words
      overlaps: window.noaheyeBridge && window.noaheyeBridge.overlaps ? window.noaheyeBridge.overlaps() : [],
    };
  }

  function snapshot() {
    const r = room();
    const keep = {
      tab, sel, selCab, selOp, selIsl, selDot, render3D, photo3D,
      view: Object.assign({}, view), fz: Object.assign({}, fz), cam: cam3 ? Object.assign({}, cam3) : null,
    };
    const images = [];
    try {
      closeSheet();
      selCab = null; selOp = null; selIsl = null; selDot = -1; gapShow = null;
      // the plan, the whole room in view
      setTab("top"); sel = -1; fit(); draw();
      images.push({ name: "plan", label: "Plan", url: grab([cv]) });
      // each wall with cabinets, a window or a door on it, from the front
      const sides = sidesOf(r).filter((i) => cabsOf(r).some((c) => c.wall === i) || opsOf(r).some((o) => o.wall === i)).slice(0, 6);
      if (sides.length) {
        setTab("front");
        sides.forEach((i) => {
          sel = i; fz = { z: 1, px: 0, py: 0 };
          fillFrontBar(); draw();
          images.push({ name: slug(sideName(i, true)), label: sideName(i, true), url: grab([cv]) });
        });
      }
      // the 3D view, rendered
      setTab("3d"); render3D = true; photo3D = false; draw();
      images.push({ name: "3d", label: "3D", url: grab(usedGL ? [$("gl"), cv] : [cv]) });
    } finally {
      render3D = keep.render3D; photo3D = keep.photo3D;
      setTab(keep.tab);
      sel = keep.sel; selCab = keep.selCab; selOp = keep.selOp; selIsl = keep.selIsl; selDot = keep.selDot;
      view = keep.view; fz = keep.fz;
      if (keep.cam) cam3 = keep.cam;
      if (typeof paintModes === "function") paintModes();
      updateActions(); updateHint();
      if (tab === "front") fillFrontBar();
      draw();
    }
    return { summary: summary(), room: JSON.parse(JSON.stringify(r)), images: images.filter((x) => x.url) };
  }

  const blank = (r) => !cabsOf(r).length && !opsOf(r).length && !islsOf(r).length;

  function startRoom(kind) {
    if (!KINDS.includes(kind)) return false;
    const cur = room();
    if (rtypeOf(cur) === kind) return true;
    if (!blank(cur)) return false;
    // the empty room makes way for one of the kind asked for
    data.rooms = data.rooms.filter((x) => x.id !== cur.id);
    const r = { id: uid(), name: autoName(kind), rtype: kind, ceiling: cur.ceiling || 96, closed: true, points: squarePts(), cabs: [] };
    if (kind === "vanity") { r.points = [{ x: 0, y: 0 }, { x: 72, y: 0 }, { x: 72, y: 60 }, { x: 0, y: 60 }]; r.openW = [false, false, true, false]; }
    data.rooms.unshift(r);
    data.currentId = r.id;
    switchedRoom();
    return true;
  }

  function open(json) {
    const src = typeof json === "string" ? JSON.parse(json) : json;
    if (!src || !Array.isArray(src.points) || src.points.length < 2) throw new Error("This isn't a design file.");
    const r = Object.assign({}, src, { id: uid(), name: src.name || "Customer design" });
    data.rooms.unshift(r);
    data.currentId = r.id;
    switchedRoom();
    return true;
  }

  return {
    summary,
    snapshot,
    startRoom,
    open,
    startOver: () => wipeCurrent(),
    hasWork: () => !blank(room()),
  };
})();

/* ===== the website's layout (12-07) =====
   His icon buttons get their names written on them, his Plan / Front / 3D
   buttons become a labeled switch at the top left of the drawing, and the
   strip of tools gets headings, so a customer can tell what each thing is
   (the user: "for the user to be able to understand and navigate").
   Nothing is rebuilt: his own buttons are moved and labeled, so his code
   still finds them by id and their handlers stay. The look itself is
   scripts/planner-site.css. If his page changes, whatever isn't found is
   left as he made it. */
(function dress() {
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const name = (b, text, aria) => {
    if (!b) return;
    b.appendChild(make("span", "nl", text));
    if (aria) b.setAttribute("aria-label", aria);
  };
  try {
    // Plan, Walls, 3D (and Render, beside them in 3D)
    const stage = $("stage");
    const views = [["tabTop", "Plan", "The room from above"], ["tabFront", "Walls", "Each wall from the front"], ["tab3d", "3D", "Turn the room around"]];
    if (stage && views.every(([id]) => $(id))) {
      const bar = make("div", "nview");
      const group = make("div", "nview-tabs");
      group.setAttribute("role", "tablist");
      group.setAttribute("aria-label", "View");
      views.forEach(([id, text, tip]) => {
        const b = $(id);
        b.type = "button";
        b.removeAttribute("aria-label");
        b.title = tip;
        b.appendChild(make("span", null, text));
        group.appendChild(b);
      });
      bar.appendChild(group);
      if ($("zRender")) bar.appendChild($("zRender"));
      stage.appendChild(bar);
    }
    // the tools down the right, named
    name($("doorsBtn"), "Doors off");
    name($("undoBtn"), "Undo");
    name($("trashBtn"), "Delete");
    name($("zFit"), "Fit");

    // the strip of tools: the room, the style, the cabinets
    const ws = $("wsBtn");
    const row = ws && ws.closest(".wsrow");
    const gut = row && row.parentElement;
    if (ws) {
      [...ws.childNodes].forEach((n) => { if (n.nodeType === 3) n.remove(); });
      ws.append(make("span", "nlong", "Wall settings"), make("span", "nshort", "Settings"));
    }
    const head = (title, note, cls) => {
      const h = make("div", "nhead" + (cls ? " " + cls : ""));
      h.append(make("p", "nkick", title), make("p", "nnote", note));
      return h;
    };
    if (row && gut) {
      gut.insertBefore(head("Your room", "Drag the walls and corners to your room's shape, and tap a size to type it exactly."), row);
      const styles = $("styleRow");
      if (styles) {
        const box = make("div", "nstyle");
        box.appendChild(make("p", "nkick", "Cabinet style"));
        box.appendChild(styles);
        row.after(box);
        const look = { regular: ["With pulls", "With pulls (regular frameless)"], gola: ["Handleless", "Handleless (Gola channel)"] };
        [...styles.children].forEach((b) => {
          const l = look[b.dataset.s];
          if (!l) return;
          name(b, l[0], l[1]);
          b.title = l[1];
        });
      }
      const tabs = $("qTabs");
      if (tabs) gut.insertBefore(head("Add cabinets", "Pick a wall in the drawing (or it goes on wall A), then tap a cabinet to put it in the first open space.", "nadd"), tabs);
    }

    // what overlaps, in red words (the overlap part below fills it in)
    const clash = make("button", "nclash");
    clash.id = "nclash";
    clash.type = "button";
    clash.hidden = true;
    clash.append(make("span", "nclash-ic", "!"), make("span", "nclash-t"), make("span", "nclash-go", "Show me"));
    if (stage) stage.appendChild(clash);

    // On a wide screen his hint (what to do next) leaves the drawing for a
    // line under it, with his wall caption in the wall view: over the
    // drawing it covered the room's corner dots and measurements. On a phone
    // it stays at the foot of the drawing, where the room leaves space.
    const hint = $("hint");
    const caption = $("caption");
    const actbar = document.querySelector(".actbar");
    if (hint && stage && actbar) {
      const status = make("div", "nstatus");
      actbar.after(status);
      const homes = [[clash, stage, null], [hint, hint.parentNode, hint.nextSibling], [caption, caption && caption.parentNode, caption && caption.nextSibling]];
      const wide = window.matchMedia("(min-width: 900px)");
      const place = () => {
        homes.forEach(([node, home, next]) => {
          if (!node || !home) return;
          if (wide.matches) status.appendChild(node);
          else if (node.parentNode !== home) home.insertBefore(node, next && next.parentNode === home ? next : null);
        });
      };
      place();
      if (wide.addEventListener) wide.addEventListener("change", place);
    }
  } catch (e) {
    // his page changed: it stays as he made it
  }
  try { placeUndo(); resize(); } catch (e) {}
})();

/* ===== what a side can hold (12-08) =====
   The user found a wall cabinet floating in the air: added while the island
   was picked, it went on the island's front and hung at 57″ with nothing
   behind it (his code puts anything anywhere). What hangs (wall cabinets, a
   microwave, a mirror) needs a real wall; an island holds what stands at
   counter height, and a hood (island hoods are real), never a tall or a
   corner cabinet; an open side (no wall there) holds anything but what
   hangs. The parts below go by this: adding (here), moving, and what's
   marked red (the overlap part). */
const nbHangs = (c) => kindOf(c) === "wall" && appOf(c) !== "hood";
function nbSideTakes(r, i, c) {
  if (isIsl(i)) return (kindOf(c) === "base" && !shapeOf(c)) || appOf(c) === "hood";
  if (isOpen(r, i)) return !nbHangs(c);
  return true;
}
// why it can't go there, as "<name> <this>"
const nbNeeds = (c) => (shapeOf(c) ? "goes where two walls meet" : kindOf(c) === "tall" ? "stands against a wall" : "hangs on a wall");

(function sides() {
  try {
    if (![addCabinet, newCab, defaultWidth, gapsOn, levelOf, wipeCurrent, commit, flash, showReadout].every((f) => typeof f === "function")) return;
  } catch (e) {
    return;
  }
  // after his own line for the same change (and the overlap part's)
  const tellLater = (text) => setTimeout(() => {
    showReadout(text);
    clearTimeout(flash.tm);
    flash.tm = setTimeout(() => { if (!g) showReadout(null); }, 4500);
  }, 0);

  // the open stretches on a side for it, at its level(s), as his adding finds them
  function gapsFor(r, i, c) {
    const lv = levelOf(c);
    let gaps = gapsOn(r, i, lv[0]);
    if (lv.length > 1) {
      const hi = gapsOn(r, i, "high");
      gaps = gaps.map((gp) => { const h = hi.find((x) => x[1] > gp[0] && x[0] < gp[1]); return h ? [Math.max(gp[0], h[0]), Math.min(gp[1], h[1])] : null; }).filter(Boolean);
    }
    return gaps;
  }
  // the narrowest it can be (his size box's limits); a filler or panel fills anything
  const minW = (c) => (TYPES[c.type].pan || TYPES[c.type].top ? 0 : shapeOf(c) === "blind" ? 12 : shapeOf(c) ? c.D + 6 : 6);
  // the first real wall with room for it at its level(s)
  function wallFor(r, c) {
    const need = shapeOf(c) ? c.D + 6 : Math.max(minW(c), Math.min(c.W, 12));
    let first = -1;
    for (let i = 0; i < wallsOf(r).length; i++) {
      if (!nbSideTakes(r, i, c)) continue;
      if (first < 0) first = i;
      if (gapsFor(r, i, c).some((gp) => gp[1] - gp[0] >= need - 1e-6)) return i;
    }
    return first;
  }
  // His adding fills an open space up to 30″ exactly, however narrow: the
  // first space on the wall was taken even if it was a 4″ sliver (a 4″ tall
  // cabinet). Too narrow for it, the next space wide enough is used instead.
  function addTo(self, type, wi, atX, probe) {
    // (a corner cabinet keeps his rule: into the first space, or "Not enough room for a corner there")
    const r = room(), m = shapeOf(probe) ? 0 : minW(probe), gaps = gapsFor(r, wi, probe);
    if (m && gaps.length) {
      const gp = atX != null ? gaps.find((x) => atX >= x[0] - 1e-6 && atX <= x[1] + 1e-6) : gaps[0];
      if (gp && gp[1] - gp[0] < m - 1e-6 && gp[1] - gp[0] < probe.W) {
        const ok = atX == null && gaps.find((x) => x[1] - x[0] >= m - 1e-6);
        if (ok) return hisAdd.call(self, type, wi, ok[0]);
        closeSheet();
        flash(atX != null ? `Only ${fmt(gp[1] - gp[0])} there: too narrow for a cabinet (a filler fits)` : `No room on ${sideName(wi)}: the spaces left are under ${fmt(m)} (a filler fits)`);
        return;
      }
    }
    return atX != null ? hisAdd.call(self, type, wi, atX) : hisAdd.call(self, type, wi);
  }
  // added to a side that can't hold it (the island picked, a tap on its
  // strip, an open side): it goes on a wall instead, and a line says so
  const hisAdd = addCabinet;
  addCabinet = function (type, wi, atX) {
    let probe = null;
    try {
      probe = validWall(room(), wi) && TYPES[type] ? newCab(type, defaultWidth(type)) : null;
    } catch (e) {
      probe = null;
    }
    if (!probe) return hisAdd.apply(this, arguments);
    if (nbSideTakes(room(), wi, probe)) return addTo(this, type, wi, atX, probe);
    const r = room(), w = wallFor(r, probe), name = TYPES[type].name;
    if (w < 0) { closeSheet(); flash(`The ${name} ${nbNeeds(probe)}: draw a wall for it first`); return; }
    const n = cabsOf(r).length, out = addTo(this, type, w, null, probe);
    const c = cabsOf(r).length > n ? cabById(selCab) : null;
    if (c) tellLater(`${name} ${nbNeeds(probe)}, so #${cabNum(c)} went on ${sideName(c.wall)}`);
    return out;
  };
  // his "Move to which wall?" list: only the sides that can hold it
  const mv = $("moveW");
  if (mv && typeof mv.onclick === "function") {
    const hisMove = mv.onclick;
    mv.onclick = function () {
      const out = hisMove.apply(this, arguments);
      try {
        const r = room(), c = cabById(selCab);
        if (c && !opById(selOp)) $("moveList").querySelectorAll("button[data-w]").forEach((b) => { if (!nbSideTakes(r, +b.dataset.w, c)) b.remove(); });
      } catch (e) {}
      return out;
    };
  }
  // Start over (the user: "the island remains in a weird place"): his clears
  // the walls, cabinets, windows and doors, not the islands or a soffit.
  // Undo still brings it all back (his undo keeps both).
  const hisWipe = wipeCurrent;
  wipeCurrent = function () {
    const out = hisWipe.apply(this, arguments);
    try {
      const r = room();
      selIsl = null;
      if (islsOf(r).length || r.soffit) {
        r.islands = [];
        r.soffit = null;
        commit();
      }
    } catch (e) {}
    return out;
  };
  const cb = $("clearBtn");
  if (cb && cb.onclick === hisWipe) cb.onclick = () => wipeCurrent();
  // A new cabinet fits under the room's ceiling (his sizes are for a 96″
  // one: a tall one went through an 84″ ceiling): shorter, or lower if it's
  // already at its shortest
  const hisNew = newCab;
  newCab = function () {
    const c = hisNew.apply(this, arguments);
    try {
      const top = room().ceiling || 96, lo = c.elev || 0;
      if (lo + c.H > top) {
        c.H = Math.max(10, Math.round((top - lo) * 16) / 16);
        if (lo + c.H > top) c.elev = Math.max(0, top - c.H);
        if (!rowHeights(c).every((h) => h >= MIN_FRONT)) c.rows.forEach((rw) => { rw.h = null; });
      }
    } catch (e) {}
    return c;
  };
  // An island's length, typed: never shorter than its cabinets (his took
  // any number, and they hung past its end)
  if (typeof keyOk === "function" && typeof num === "function") {
    const hisKey = keyOk;
    keyOk = function () {
      try {
        const s = kp && kp.kind === "isl" ? islById(kp.i) : null;
        if (s) {
          const v = num(kp.str || "0") + (kp.frac || 0), on = [ISL + 2 * s.slot, ISL + 2 * s.slot + 1];
          const need = cabsOf(room()).filter((c) => on.includes(c.wall)).reduce((m, c) => Math.max(m, c.x + c.W), 0);
          if (isFinite(v) && v < need - 1e-6) {
            $("kErr").textContent = `Its cabinets take ${fmt(need)}: move or remove some to make it shorter.`;
            $("kErr").hidden = false;
            return;
          }
        }
      } catch (e) {}
      return hisKey.apply(this, arguments);
    };
  }
})();

// what other parts paint over his 3D, as the island's empty sides are
// (each adds {z, paint} items; what stands nearer is cut out of them)
const over3 = [];
/* ===== each room its own cabinets (12-20) =====
   The user: "when people go into the planner we ask them what are you
   designing… After they pick, the options they would have would be
   tailored to that room. So the furniture or other things would be
   dedicated for that room." His planner already knew a room's kind (his
   room-type buttons) and gave a vanity and a closet their own tabs; a
   laundry room, an office and a media wall got the kitchen's (a range, an
   oven, a microwave cabinet). Now each kind has its own list, in his strip
   of tabs (renderQuick) and in his "+" sheet on a wall (renderAddGrid):
     kitchen   appliances, base, wall, tall, panels (as his, no vanity or
               closet units)
     vanity    vanities, wall, tall, panels
     closet    closet towers, base (drawers, a dresser island), wall, panels
     laundry   a washer, a dryer, a stacked pair and a sink; base, wall,
               tall, panels (no kitchen appliances or their cabinets)
     office    a desk (drawers and a knee drawer), base, wall, tall (a shelf
               tower), panels
     ent       a TV, a beverage fridge, a bar sink; base, wall, tall,
               panels
     other     everything, as his
   The new pieces are his own kinds of thing (TYPES entries like his: an
   appliance is a steel box in his 3D and its letters in his plan); their
   fronts in his wall view and in his 3D (a screen, a glass door, a round
   door, painted on his steel box) and their icons are drawn here. The
   washer, dryer, TV and fridge aren't ours to make, so like his appliances
   they're left out of the price; the desk's drawers are cabinets and are
   priced. setKind() changes the room's kind in place, as his room-type
   buttons do (Undo keeps working). The room kinds' names read as the
   website's rooms ("Built-ins & bars" for his "Entertainment"). */
(function roomKits() {
  try {
    if (![renderQuick, renderAddGrid, appIcon, drawAppFront, room, golaRoom, draw].every((f) => typeof f === "function") || !TYPES || !QTAB_SETS) return;
  } catch (e) {
    return;
  }
  const NAMES = { vanity: "Bathroom", laundry: "Laundry room", office: "Home office", ent: "Built-ins & bars" };
  ROOM_TYPES.forEach((t) => { if (NAMES[t[0]]) t[1] = NAMES[t[0]]; });

  // the new pieces (never over his own)
  const add = (id, t) => { if (!TYPES[id]) TYPES[id] = t; };
  add("washer", { name: "Washer", kind: "base", app: "washer", abbr: "WASH", size: { W: 27, H: 38, D: 30, legs: 0, elev: 0 }, rows: [["door", null]] });
  add("dryer", { name: "Dryer", kind: "base", app: "dryer", abbr: "DRY", size: { W: 27, H: 38, D: 30, legs: 0, elev: 0 }, rows: [["door", null]] });
  add("wdstack", { name: "Stacked Washer & Dryer", kind: "tall", app: "wdstack", abbr: "W/D", size: { W: 27, H: 77, D: 30, legs: 0, elev: 0 }, rows: [["door", null]] });
  add("tv", { name: "TV", kind: "wall", app: "tv", abbr: "TV", size: { W: 57, H: 33, D: 2.5, legs: 0, elev: 36 }, rows: [["door", null]] });
  add("bev", { name: "Beverage Fridge", kind: "base", app: "bev", abbr: "BEV", size: { W: 24, H: 34.5, D: 24, legs: 0, elev: 0 }, rows: [["door", null]] });
  add("deskd", { name: "Desk Drawers", kind: "base", size: { W: 18, H: 29, D: 24, legs: 4, elev: 0 }, rows: [["drawer", 6], ["drawer", null], ["drawer", null]] });
  add("deskk", { name: "Desk Knee Drawer", kind: "base", size: { W: 30, H: 4, D: 24, legs: 0, elev: 25 }, rows: [["drawer", null]] });

  // his lists, by kind, without some (his sheet's take his appliance cabinets too)
  const gola = (t) => !TYPES[t].gola || golaRoom(room());
  const ofKind = (k, but = []) => TYPE_ORDER.filter((t) => TYPES[t].kind === k && !TYPES[t].app && gola(t) && !but.includes(t));
  const hisSheet = (k) => () => TYPE_ORDER.filter((t) => TYPES[t].kind === k && gola(t));
  const KITCHENISH = ["bmicro", "spice", "wmicro", "wfridge", "oven2", "oven1"];
  // each kind's tabs: [his tab key (his styles and his "+" sheet's), label,
  // the strip's list, the sheet's list if not the same]. The kitchen keeps
  // his lists exactly (the sheet's appliances are his: a sink or cooktop on
  // its own for an island); it only loses the vanity and closet units.
  const KITS = {
    kitchen: [
      ["app", "Appliances", () => QUICK_APPS.map((a) => a[0]), () => APP_ORDER],
      ["base", "Base", () => ofKind("base"), hisSheet("base")],
      ["wall", "Wall", () => ofKind("wall"), hisSheet("wall")],
      ["tall", "Tall", () => ofKind("tall"), hisSheet("tall")],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
    vanity: [
      ["van", "Vanity", () => [...VAN_ORDER, "sinkT"]],
      ["wall", "Wall", () => ["wall", "wall1", "wglass", "wopen", "wlift"]],
      ["tall", "Tall", () => ["tall1", "tall3", "tall"]],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
    closet: [
      ["closet", "Closet", () => CLOSET_ORDER],
      ["base", "Drawers", () => ["base4", "base3", "base2", "ddoor", "door", "bopen"]],
      ["wall", "Wall", () => ["wall", "wglass", "wopen", "wlift"]],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
    laundry: [
      ["app", "Washer & sink", () => ["washer", "dryer", "wdstack", "sink"], () => ["washer", "dryer", "wdstack", "sink", "sinkT"]],
      ["base", "Base", () => ofKind("base", KITCHENISH)],
      ["wall", "Wall", () => ofKind("wall", KITCHENISH)],
      ["tall", "Tall", () => ofKind("tall", KITCHENISH)],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
    office: [
      ["desk", "Desk", () => ["deskd", "deskk", "bopen"]],
      ["base", "Base", () => ofKind("base", [...KITCHENISH, "trash"])],
      ["wall", "Wall", () => ofKind("wall", KITCHENISH)],
      ["tall", "Tall", () => [...ofKind("tall", KITCHENISH), "cshelf"]],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
    ent: [
      ["app", "TV & bar", () => ["tv", "bev", "sink"], () => ["tv", "bev", "sink", "sinkT"]],
      ["base", "Base", () => ofKind("base", [...KITCHENISH, "trash"])],
      ["wall", "Wall", () => ofKind("wall", KITCHENISH)],
      ["tall", "Tall", () => [...ofKind("tall", KITCHENISH), "cshelf"]],
      ["panel", "Panels & fillers", () => PANEL_ORDER],
    ],
  };
  const kitOf = (r) => KITS[rtypeOf(r)] || null;
  // his draw() redraws the strip when the room's tabs change (qtabsFor)
  Object.keys(KITS).forEach((k) => { QTAB_SETS[k] = KITS[k].map((t) => t[0]); });
  QTAB_LABEL.desk = "Desk";

  // a button as his strip and sheet make them
  const SHORT = Object.fromEntries(QUICK_APPS);
  // (in his strip's appliances an oven cabinet has his oven's icon)
  const iconOf = (t, apps) => (TYPES[t].app ? appIcon(TYPES[t].app) : apps ? appIcon("oven") : TYPES[t].mw ? appIcon("microcab") : typeIcon(t));
  const button = (t, apps) => `<button type="button" data-t="${t}" title="${TYPES[t].name}">${iconOf(t, apps)}<span>${(apps && SHORT[t]) || TYPES[t].name}</span></button>`;

  // his strip of tabs, by the room's kind (his own for "other")
  // (two kinds can have the same tabs under other names: the kind shown is kept too)
  const hisQuick = renderQuick;
  let shown = "";
  renderQuick = function () {
    let r = null;
    try { r = room(); } catch (e) {}
    const kit = kitOf(r);
    if (!kit) {
      shown = "";
      return hisQuick.apply(this, arguments);
    }
    const row = $("appRow"), tabs = $("qTabs"), keys = kit.map((t) => t[0]);
    if (keys.join() !== quickSet || shown !== rtypeOf(r) || tabs.children.length !== keys.length) {
      quickSet = keys.join();
      shown = rtypeOf(r);
      tabs.innerHTML = kit.map(([g, label]) => `<button type="button" role="tab" data-g="${g}">${label}</button>`).join("");
    }
    if (!keys.includes(quickGrp)) quickGrp = keys[0];
    [...tabs.children].forEach((b) => { const on = b.dataset.g === quickGrp; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    const [, label, list] = kit.find((t) => t[0] === quickGrp);
    row.classList.toggle("cabs", quickGrp !== "app");
    row.setAttribute("aria-label", label);
    row.innerHTML = list().filter((t) => TYPES[t]).map((t) => button(t, quickGrp === "app")).join("");
    row.scrollLeft = 0;
  };

  // his draw() redraws the strip only when the tabs' keys change, and a
  // laundry room's are a kitchen's: a room of another kind (opened, or its
  // kind changed) gets its own strip here
  const hisDraw = draw;
  draw = function () {
    const out = hisDraw.apply(this, arguments);
    try {
      const r = room();
      if ((kitOf(r) ? rtypeOf(r) : "") !== shown) renderQuick();
    } catch (e) {}
    return out;
  };

  // his "+" sheet on a wall: his tabs that the kind has (windows and doors
  // always), and the kind's list in each; the desk's pieces under Base
  const hisGrid = renderAddGrid;
  renderAddGrid = function () {
    let r = null;
    try { r = room(); } catch (e) {}
    const kit = kitOf(r);
    if (!kit) return hisGrid.apply(this, arguments);
    const lists = {};
    kit.forEach(([g, , list, sheet]) => {
      const key = g === "desk" ? "base" : g;
      lists[key] = [...(lists[key] || []), ...(sheet || list)()];
    });
    const keys = [...Object.keys(lists), "open"];
    if (!keys.includes(addCat)) addCat = keys[0];
    const out = hisGrid.apply(this, arguments);
    [...$("addTabs").children].forEach((b) => { if (!keys.includes(b.dataset.cat)) b.remove(); });
    if (addCat !== "open" && lists[addCat]) $("addGrid").innerHTML = [...new Set(lists[addCat])].filter((t) => TYPES[t]).map((t) => button(t, false)).join("");
    // (his tabs' order is his: the kind's first tab is the one picked)
    return out;
  };

  // the new pieces' icons, as his appliances' are drawn
  const hisIcon = appIcon;
  appIcon = function (app) {
    const ink = 'stroke="var(--ink)" stroke-width="1.4" fill="none"';
    const st = 'fill="url(#ngSt)" stroke="var(--ink)" stroke-width="1.1" filter="url(#ngSh)"';
    const drum = (cy, r) => `<circle cx="27" cy="${cy}" r="${r}" fill="#9fb3bd" fill-opacity=".55" stroke="var(--ink)" stroke-width="1.4"/><circle cx="27" cy="${cy}" r="${r - 3.2}" ${ink}/>`;
    const m = {
      washer: `<rect x="10" y="8" width="34" height="40" rx="2" ${st}/><path d="M10 15h34" ${ink}/><circle cx="16" cy="11.5" r="1.4" fill="var(--ink)"/><rect x="31" y="10.5" width="9" height="2.2" fill="var(--ink)" opacity=".5"/>${drum(31.5, 11)}`,
      dryer: `<rect x="10" y="8" width="34" height="40" rx="2" ${st}/><path d="M10 15h34" ${ink}/><circle cx="16" cy="11.5" r="1.4" fill="var(--ink)"/><circle cx="21" cy="11.5" r="1.4" fill="var(--ink)"/>${drum(31.5, 10)}<path d="M22 31.5h10" stroke="var(--ink)" stroke-width="1.2"/>`,
      wdstack: `<rect x="13" y="3" width="28" height="48" rx="2" ${st}/><path d="M13 27h28M13 7.5h28M13 31.5h28" ${ink}/><circle cx="27" cy="17" r="7" fill="#9fb3bd" fill-opacity=".45" stroke="var(--ink)" stroke-width="1.2"/><circle cx="27" cy="41" r="7" fill="#9fb3bd" fill-opacity=".55" stroke="var(--ink)" stroke-width="1.2"/>`,
      tv: `<rect x="5" y="11" width="44" height="27" rx="1.5" fill="#1d2023" stroke="var(--ink)" stroke-width="1.4" filter="url(#ngSh)"/><path d="M9 14l14 0M9 14l0 8" stroke="#ffffff" stroke-opacity=".25" stroke-width="1.4"/><path d="M21 44h12M27 38v6" ${ink}/>`,
      bev: `<rect x="11" y="6" width="32" height="42" ${st}/><rect x="15" y="10" width="24" height="34" fill="#2a3237" fill-opacity=".85" stroke="var(--ink)" stroke-width="1"/><path d="M17 19h20M17 27h20M17 35h20" stroke="#c7d3d9" stroke-opacity=".7" stroke-width="1.2"/><path d="M40 14v26" stroke="var(--ink)" stroke-width="2"/>`,
    };
    if (!m[app]) return hisIcon.apply(this, arguments);
    try { iconDefs(); } catch (e) {}
    return `<svg viewBox="0 0 54 54" aria-hidden="true">${m[app]}</svg>`;
  };

  // and their fronts in his wall view (the plan shows their letters; his
  // 3D, a steel box as his appliances)
  const hisFront = drawAppFront;
  drawAppFront = function (c, l, rgt, t, b, s) {
    const a = appOf(c);
    if (!/^(washer|dryer|wdstack|tv|bev)$/.test(a || "")) return hisFront.apply(this, arguments);
    const w = rgt - l, h = b - t;
    const line = (x1, y1, x2, y2, color, lw) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const ring = (cx, cy, r, glass) => {
      ctx.fillStyle = "#d9dcde"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
      const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r * 0.78);
      g.addColorStop(0, glass ? "#7d929c" : "#8d989e"); g.addColorStop(1, glass ? "#2b3439" : "#3a4246");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = Math.max(1, r * 0.06); ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    };
    // a front-loader: its control strip, its door
    const machine = (top, bot, dryer) => {
      const hh = bot - top, panel = Math.min(hh * 0.16, 6 * s);
      steelFill(l, top, w, hh, C.ink);
      ctx.fillStyle = "rgba(0,0,0,.07)"; ctx.fillRect(l, top, w, panel);
      line(l, top + panel, rgt, top + panel, "rgba(0,0,0,.35)", 1);
      const k = Math.max(1.5, panel * 0.22);
      ctx.fillStyle = "#5b6166"; ctx.beginPath(); ctx.arc(l + w * 0.2, top + panel / 2, k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b3135"; ctx.fillRect(l + w * 0.55, top + panel * 0.35, w * 0.28, panel * 0.3);
      const r = Math.min(w * 0.36, (hh - panel) * 0.36);
      ring(l + w / 2, top + panel + (hh - panel) * 0.5, r, !dryer);
      if (dryer) line(l + w / 2 - r * 0.45, top + panel + (hh - panel) * 0.5, l + w / 2 + r * 0.45, top + panel + (hh - panel) * 0.5, "rgba(255,255,255,.4)", Math.max(1, r * 0.08));
    };
    if (a === "washer" || a === "dryer") machine(t, b, a === "dryer");
    else if (a === "wdstack") {
      const m = t + h / 2;
      machine(t, m, true);
      machine(m, b, false);
    } else if (a === "tv") {
      ctx.fillStyle = "#16191c"; ctx.fillRect(l, t, w, h);
      const bz = Math.max(1, 0.4 * s), g = ctx.createLinearGradient(l, t, rgt, b);
      g.addColorStop(0, "#2c3237"); g.addColorStop(0.45, "#15181b"); g.addColorStop(1, "#0d0f11");
      ctx.fillStyle = g; ctx.fillRect(l + bz, t + bz, w - 2 * bz, h - 2 * bz);
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.moveTo(l + bz, t + bz); ctx.lineTo(l + w * 0.42, t + bz); ctx.lineTo(l + w * 0.18, b - bz); ctx.lineTo(l + bz, b - bz); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(l + 0.5, t + 0.5, w - 1, h - 1);
    } else if (a === "bev") {
      steelFill(l, t, w, h, C.ink);
      const f = Math.max(2, 1.6 * s), toe = 3 * s;
      ctx.fillStyle = "#222a2f"; ctx.fillRect(l + f, t + f, w - 2 * f, h - f - toe);
      ctx.strokeStyle = "rgba(205,218,224,.55)"; ctx.lineWidth = Math.max(1, 0.35 * s);
      for (let k = 1; k <= 4; k++) { const y = t + f + ((h - f - toe) * k) / 5; ctx.beginPath(); ctx.moveTo(l + f + 1.5 * s, y); ctx.lineTo(rgt - f - 1.5 * s, y); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(l + f, t + f, (w - 2 * f) * 0.35, h - f - toe);
      ctx.fillStyle = "#1c1f22"; ctx.fillRect(l + 1.5 * s, b - toe + 0.6 * s, w - 3 * s, toe - 1.2 * s);
      steelBar(rgt - f - 1.6 * s, t + h * 0.12, rgt - f - 1.6 * s, t + h * 0.62, s);
    }
  };

  // their fronts in his 3D, on the front of his steel box (only when it
  // faces you)
  const FRONTS = /^(washer|dryer|wdstack|tv|bev)$/;
  over3.push((r, items) => {
    cabsOf(r).forEach((c) => {
      const a = appOf(c);
      if (!FRONTS.test(a || "") || !validWall(r, c.wall)) return;
      const f = wallFrame(r, c.wall), v = (c.out || 0) + c.D + 0.05, W = c.W;
      const at = (u, y, dv = 0) => proj3(f.A.x + f.d.x * (c.x + u) + f.n.x * (v + dv), y, f.A.y + f.d.y * (c.x + u) + f.n.y * (v + dv));
      const y0 = (c.elev || 0) + (c.legs || 0), y1 = (c.elev || 0) + c.H;
      const m = at(W / 2, (y0 + y1) / 2), ahead = at(W / 2, (y0 + y1) / 2, 10);
      if (!m || !ahead || !(m.w > 0) || !(ahead.w < m.w)) return;
      const q = [at(0, y0), at(W, y0), at(W, y1), at(0, y1)];
      if (q.some((p) => !p || !(p.w > 0))) return;
      const s = Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) / W; // px an inch, across
      const poly = (x, pts) => { x.beginPath(); pts.forEach((p, k) => (k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y))); x.closePath(); };
      const rect = (x, u0, u1, ya, yb) => poly(x, [at(u0, ya), at(u1, ya), at(u1, yb), at(u0, yb)]);
      const circle = (cu, cy, rad, a0 = 0, a1 = Math.PI * 2) => {
        const pts = [];
        for (let k = 0; k <= 32; k++) { const t = a0 + ((a1 - a0) * k) / 32; pts.push(at(cu + rad * Math.cos(t), cy + rad * Math.sin(t))); }
        return pts;
      };
      const line = (x, p1, p2, color, lw) => { x.strokeStyle = color; x.lineWidth = lw; x.beginPath(); x.moveTo(p1.x, p1.y); x.lineTo(p2.x, p2.y); x.stroke(); };
      const grad = (x, p1, p2, stops) => { const g = x.createLinearGradient(p1.x, p1.y, p2.x, p2.y); stops.forEach((c2, k) => g.addColorStop(k / (stops.length - 1), c2)); return g; };
      // a front-loader between two heights: its control strip, its door
      const machine = (x, ya, yb, dryer) => {
        const hh = yb - ya, panel = Math.min(hh * 0.16, 6);
        rect(x, 0, W, yb - panel, yb); x.fillStyle = "rgba(0,0,0,.08)"; x.fill();
        line(x, at(0, yb - panel), at(W, yb - panel), "rgba(0,0,0,.3)", Math.max(0.6, 0.12 * s));
        poly(x, circle(W * 0.2, yb - panel / 2, Math.max(0.6, panel * 0.2))); x.fillStyle = "#5b6166"; x.fill();
        rect(x, W * 0.55, W * 0.83, yb - panel * 0.65, yb - panel * 0.35); x.fillStyle = "#2b3135"; x.fill();
        const cy = ya + (hh - panel) / 2, rad = Math.min(W * 0.36, (hh - panel) * 0.36);
        poly(x, circle(W / 2, cy, rad)); x.fillStyle = "#d9dcde"; x.fill(); x.strokeStyle = "rgba(0,0,0,.45)"; x.lineWidth = Math.max(0.6, 0.1 * s); x.stroke();
        poly(x, circle(W / 2, cy, rad * 0.78));
        x.fillStyle = grad(x, at(W / 2 - rad * 0.5, cy + rad * 0.6), at(W / 2 + rad * 0.4, cy - rad * 0.5), dryer ? ["#8d989e", "#3a4246"] : ["#7d929c", "#2b3439"]);
        x.fill();
        const arc = circle(W / 2, cy, rad * 0.62, Math.PI * 0.55, Math.PI * 0.9);
        x.beginPath(); arc.forEach((p, k) => (k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
        x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = Math.max(0.8, rad * 0.06 * s); x.stroke();
        if (dryer) line(x, at(W / 2 - rad * 0.45, cy), at(W / 2 + rad * 0.45, cy), "rgba(255,255,255,.4)", Math.max(0.8, rad * 0.08 * s));
      };
      const paint = (x) => {
        if (a === "washer" || a === "dryer") machine(x, y0, y1, a === "dryer");
        else if (a === "wdstack") { machine(x, y0, (y0 + y1) / 2, false); machine(x, (y0 + y1) / 2, y1, true); }
        else if (a === "tv") {
          poly(x, q); x.fillStyle = "#16191c"; x.fill();
          const bz = 0.5;
          rect(x, bz, W - bz, y0 + bz, y1 - bz); x.fillStyle = grad(x, at(0, y1), at(W, y0), ["#2c3237", "#15181b", "#0d0f11"]); x.fill();
          poly(x, [at(bz, y1 - bz), at(W * 0.42, y1 - bz), at(W * 0.18, y0 + bz), at(bz, y0 + bz)]); x.fillStyle = "rgba(255,255,255,.06)"; x.fill();
        } else if (a === "bev") {
          const fr = 1.6, toe = 3, H = y1 - y0;
          rect(x, fr, W - fr, y0 + toe, y1 - fr); x.fillStyle = "rgba(30,37,42,.94)"; x.fill();
          for (let k = 1; k <= 4; k++) { const y = y1 - fr - ((H - fr - toe) * k) / 5; line(x, at(fr + 1.5, y), at(W - fr - 1.5, y), "rgba(205,218,224,.5)", Math.max(0.6, 0.3 * s)); }
          rect(x, fr, fr + (W - 2 * fr) * 0.35, y0 + toe, y1 - fr); x.fillStyle = "rgba(255,255,255,.07)"; x.fill();
          rect(x, 1.5, W - 1.5, y0 + 0.6, y0 + toe - 0.6); x.fillStyle = "#1c1f22"; x.fill();
          line(x, at(W - fr - 1.6, y0 + H * 0.38), at(W - fr - 1.6, y0 + H * 0.88), "#e3e7ea", Math.max(1, 0.9 * s));
        }
      };
      items.push({ z: (q[0].w + q[1].w + q[2].w + q[3].w) / 4, paint });
    });
  });

  window.renderQuick = renderQuick;

  // the room's kind, in place (Undo keeps working)
  window.noaheyeBridge.setKind = function (kind) {
    const r = room();
    if (!ROOM_TYPES.some((t) => t[0] === kind)) return false;
    if (rtypeOf(r) === kind) return true;
    pushUndo();
    r.rtype = kind;
    if (isAutoName(r.name)) r.name = autoName(kind, r);
    commit();
    try { renderQuick(); } catch (e) {}
    return true;
  };
  window.noaheyeBridge.kind = () => rtypeOf(room());
  try { renderQuick(); } catch (e) {}
})();
/* ===== the island (12-07) =====
   The user: "I dont get the island thing. Should I be able to add stuff or
   elements there". It is for that (a run standing free, cabinets on its
   front and its back), but a new island was a dashed line with a + in the
   plan, nothing in 3D, and its line said "tap the red strips", which don't
   show. Here:
     - its two sides are drawn where the cabinets will stand: a light block
       under them in the plan, "Front" and "Back" on the empty ones, the
       picked side tinted; on the 3D floor, the empty sides
     - a selected island takes what's added on its front (as a picked wall
       does), and the lines say so
   His functions are wrapped through their names; his code stays as it is.
   (Before the overlap part, so its marks are drawn over these.) */
(function islands() {
  if (typeof drawIslandsTop !== "function" || typeof addIsland !== "function" || typeof quickWall !== "function" || typeof draw !== "function" || typeof updateHint !== "function") return;
  const D = 24; // his strip: where base cabinets stand
  const sideOf = (s, back) => ISL + 2 * s.slot + (back ? 1 : 0);
  const used = (r, i) => cabsOf(r).some((c) => c.wall === i);
  const at = (f, u, v) => ({ x: f.A.x + f.d.x * u + f.n.x * v, y: f.A.y + f.d.y * u + f.n.y * v });
  const half = (r, i) => { const f = wallFrame(r, i); return [at(f, 0, 0), at(f, f.L, 0), at(f, f.L, D), at(f, 0, D)]; };
  const INK = "rgba(75,60,48,", ACC = "rgba(181,73,44,";
  function word(x, text, p, ang, size) {
    let a = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (a > Math.PI / 2 && a <= (3 * Math.PI) / 2) a -= Math.PI;
    x.save();
    x.translate(p.x, p.y);
    x.rotate(a);
    x.font = `600 ${size}px Montserrat, system-ui, sans-serif`;
    if ("letterSpacing" in x) x.letterSpacing = "0.14em";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = INK + ".62)";
    x.fillText(text, 0, 0);
    x.restore();
  }
  // the plan: under his line and the cabinets
  const hisTop = drawIslandsTop;
  drawIslandsTop = function () {
    try {
      const r = room();
      ctx.save();
      islsOf(r).forEach((s) => {
        const front = wallFrame(r, sideOf(s, false)), on = s.id === selIsl;
        [false, true].forEach((back) => {
          const i = sideOf(s, back), q = half(r, i), picked = sel === i && !selCab && !selOp;
          tracePath(q, true);
          ctx.fillStyle = picked ? ACC + ".14)" : INK + ".07)";
          ctx.fill();
          if (picked) { tracePath([q[3], q[2]], false); ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.stroke(); }
          if (!used(r, i) && D * view.s > 22) {
            const m = w2s(at(wallFrame(r, i), front.L / 2, D / 2));
            word(ctx, back ? "BACK" : "FRONT", m, s.ang, D * view.s > 60 ? 11 : 9.5);
          }
        });
        tracePath([at(front, 0, -D), at(front, front.L, -D), at(front, front.L, D), at(front, 0, D)], true);
        ctx.setLineDash(on ? [] : [6, 5]);
        ctx.lineWidth = on ? 2 : 1.25;
        ctx.strokeStyle = on ? C.accent : INK + ".45)";
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.restore();
    } catch (e) {}
    return hisTop.apply(this, arguments);
  };
  // 3D: the empty sides on the floor (his 3D draws nothing for them)
  const hisDraw = draw;
  draw = function () {
    const out = hisDraw.apply(this, arguments);
    try { if (tab === "3d" && proj3 && W) floor3(); } catch (e) {}
    return out;
  };
  // Drawn over his picture, so whatever stands nearer than a patch (the
  // island's own cabinets on its other side, a run in front) is cut out of
  // it: each patch goes on a sheet of its own, the nearer cabinets erased.
  let sheet = null;
  function hullOf(pts) {
    const P = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = [];
    P.forEach((p) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    P.slice().reverse().forEach((p) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const depth = (pts) => pts.reduce((a, p) => a + p.w, 0) / pts.length;
  function floor3() {
    const r = room(), items = [];
    islsOf(r).forEach((s) => {
      const empty = [false, true].map((back) => sideOf(s, back)).filter((i) => !used(r, i));
      empty.forEach((i) => {
        const pts = half(r, i).map((p) => proj3(p.x, 0.3, p.y));
        if (pts.some((p) => !p || !(p.w > 0))) return;
        items.push({ z: depth(pts), paint: (x) => {
          x.beginPath();
          pts.forEach((p, k) => (k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
          x.closePath();
          x.fillStyle = INK + ".12)";
          x.fill();
          x.setLineDash([6, 5]);
          x.lineWidth = 1.5;
          x.strokeStyle = INK + ".55)";
          x.stroke();
        } });
      });
      const c = empty.length === 2 && proj3(s.cx, 0.3, s.cy);
      if (c && c.w > 0) items.push({ z: c.w, paint: (x) => word(x, "ISLAND", c, 0, 11) });
    });
    over3.forEach((fn) => { try { fn(r, items); } catch (e) {} });
    if (!items.length) return;
    const boxes = [];
    cabsOf(r).forEach((c) => {
      if (!validWall(r, c.wall)) return;
      const pts = [];
      for (const y of [c.elev || 0, (c.elev || 0) + c.H]) for (const q of footprint(c)) pts.push(proj3(q.x, y, q.y));
      if (pts.every((p) => p && p.w > 0)) boxes.push({ z: depth(pts), h: hullOf(pts) });
    });
    // a door or window in the wall you look through stands in front too
    opsOf(r).forEach((o) => {
      if (!validWall(r, o.wall) || isIsl(o.wall)) return;
      const f = wallFrame(r, o.wall), pts = [];
      for (const [u, y] of [[o.x, o.sill], [o.x + o.W, o.sill], [o.x + o.W, o.sill + o.H], [o.x, o.sill + o.H]]) pts.push(proj3(f.A.x + f.d.x * u, y, f.A.y + f.d.y * u));
      if (pts.every((p) => p && p.w > 0)) boxes.push({ z: depth(pts), h: hullOf(pts) });
    });
    sheet = sheet || document.createElement("canvas");
    if (sheet.width !== cv.width || sheet.height !== cv.height) { sheet.width = cv.width; sheet.height = cv.height; }
    const x = sheet.getContext("2d");
    items.forEach((it) => {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.clearRect(0, 0, sheet.width, sheet.height);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      it.paint(x);
      x.setLineDash([]);
      x.globalCompositeOperation = "destination-out";
      x.fillStyle = "#000";
      boxes.forEach((b) => {
        if (b.z >= it.z) return;
        x.beginPath();
        b.h.forEach((p, k) => (k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
        x.closePath();
        x.fill();
      });
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(sheet, 0, 0);
      ctx.restore();
    });
    x.globalCompositeOperation = "source-over";
  }
  // a selected island takes what's added on its front
  const hisQuick = quickWall;
  quickWall = function () {
    const w = hisQuick.apply(this, arguments), s = sel < 0 && !selCab && !selOp && selIsl ? islById(selIsl) : null;
    return w >= 0 && s ? sideOf(s, false) : w;
  };
  // its lines
  const hisAdd = addIsland;
  addIsland = function () {
    const n = islsOf(room()).length, out = hisAdd.apply(this, arguments);
    try {
      const list = islsOf(room()), s = list[list.length - 1];
      if (list.length > n && s) flash(`Island added, ${fmt(s.L)} long. Drag it into place; the base cabinets you add now go on its front.`);
    } catch (e) {}
    return out;
  };
  const btn = $("islBtn");
  if (btn && btn.onclick === hisAdd) btn.onclick = () => addIsland();
  // now that it's drawn as a block, dragging the block moves it (his drag
  // took only its middle line; the rest panned the drawing); a tap on a
  // side still picks that side
  if (typeof moveOne === "function") {
    const hisMove = moveOne;
    moveOne = function (sp) {
      try {
        if (g && g.type === "strip" && isIsl(g.i) && tab === "top" && Math.hypot(sp.x - g.sp0.x, sp.y - g.sp0.y) >= 8) {
          const s = islOf(room(), g.i);
          if (s) g = { type: "isl", id: s.id, sp0: g.sp0, moved: false, c0: { x: s.cx, y: s.cy } };
        }
      } catch (e) {}
      return hisMove.apply(this, arguments);
    };
  }
  const hisHint = updateHint;
  updateHint = function () {
    const out = hisHint.apply(this, arguments);
    try {
      const t = $("hintText"), r = room();
      if (t && tab === "top" && design && !selCab && !selOp) {
        if (selIsl && islById(selIsl)) t.textContent = "Drag the island to move it. Base cabinets you add go on its front; tap its back to add there. Wall cabinets go on a wall.";
        else if (isIsl(sel) && validWall(r, sel)) t.textContent = `${sideName(sel, true)} is picked: base cabinets you add go there.`;
      }
    } catch (e) {}
    return out;
  };
})();

/* ===== nothing overlaps (12-07) =====
   The user found a fridge standing inside a 45° corner cabinet, and a window
   over the fridge, in a design sent from here ("bugs like these can throw
   away the customer"). His check (clashIds) only compares cabinets on the
   same wall at the same level: a corner cabinet reaching round onto the next
   wall, two runs meeting in a corner, an island pushed into a run, windows
   and doors were never seen, and a cabinet over the fridge was marked though
   it fits. Here:
     - the check is real: each thing's footprint in the plan (corner shapes,
       island sides, pulled-out ones) and its height; windows keep a foot in
       front of them clear at their height, a door its swing; nothing goes into a wall
     - his open stretches (occupied: what his adding, snapping, stretching
       and measuring go by) also count what comes into a wall's strip from
       another wall or an island, so a run's end takes the corner on both walls
     - after each change, whatever now overlaps something new is put right:
       a thing added or dragged slides to the nearest spot where it fits (a
       corner cabinet only into a corner); a new size, a typed number or a
       centering, or no spot free, takes the change back, and a line says why
     - what still overlaps (the room reshaped, an older design) is red and
       striped in every view, with a red line naming it
   His functions are replaced through their own names, so his code stays as
   it is; if one is missing, none of this is put in. */
(function noOverlaps() {
  try {
    const his = [clashIds, occupied, commit, pushUndo, draw, moveOne, askCenterSink, blindWarn, keyOk, alignHoods, wallFrame, cornerAtEnd, flash, updateHint, s2w, addCabinet, newCab];
    if (!his.every((f) => typeof f === "function")) return;
  } catch (e) {
    return;
  }

  const EPS = 1 / 16; // touching is fine, more than a sixteenth in is an overlap
  const REACH = 12; // in front of a window or door, this far out, nothing goes
  const RED = "#d92d20";

  // ── shapes in the plan (inches): convex pieces, plus a height ──
  function pieces(r, c) {
    const f = wallFrame(r, c.wall), ov = c.out || 0, sh = shapeOf(c), x = c.x, W = c.W, D = c.D;
    const P = (u, v) => ({ x: f.A.x + f.d.x * u + f.n.x * (v + ov), y: f.A.y + f.d.y * u + f.n.y * (v + ov) });
    const rect = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
    if (sh === "L" || sh === "diag") {
      const W2 = c.W2 || W;
      if (!cornerAtEnd(c, f.L)) return sh === "L" ? [rect(x, x + W, 0, D), rect(x, x + D, 0, W2)] : [[P(x, 0), P(x + W, 0), P(x + W, D), P(x + D, W2), P(x, W2)]];
      const e = x + W;
      return sh === "L" ? [rect(x, e, 0, D), rect(e - D, e, 0, W2)] : [[P(e, 0), P(x, 0), P(x, D), P(e - D, W2), P(e, W2)]];
    }
    return [rect(x, x + W, 0, D)];
  }
  function boxOf(pcs) {
    const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    pcs.forEach((pc) => pc.forEach((p) => { b.x0 = Math.min(b.x0, p.x); b.y0 = Math.min(b.y0, p.y); b.x1 = Math.max(b.x1, p.x); b.y1 = Math.max(b.y1, p.y); }));
    return b;
  }
  const strip = (f, u0, u1, v0, v1) => {
    const P = (u, v) => ({ x: f.A.x + f.d.x * u + f.n.x * v, y: f.A.y + f.d.y * u + f.n.y * v });
    return [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
  };
  function cabShape(r, c) {
    const pcs = pieces(r, c), lo = c.elev || 0;
    return { kind: "cab", it: c, top: !!TYPES[c.type].top, lo, hi: lo + c.H, pcs, box: boxOf(pcs) };
  }
  function opShape(r, o) {
    // a door swings into the room: its width in front of it stays clear
    const pcs = [strip(wallFrame(r, o.wall), o.x, o.x + o.W, -1, o.kind === "door" ? Math.max(REACH, o.W) : REACH)];
    return { kind: "op", it: o, lo: o.sill, hi: o.sill + o.H, pcs, box: boxOf(pcs) };
  }
  function wallShape(r, j) {
    const f = wallFrame(r, j), pcs = [strip(f, 0, f.L, -(r.thick || 4.5), 0)];
    return { kind: "wall", it: j, lo: -1e9, hi: 1e9, pcs, box: boxOf(pcs) };
  }

  // two convex pieces are apart if, across one of their edges, they overlap by a sixteenth or less
  function apart(a, b) {
    for (const poly of [a, b]) {
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        let nx = p.y - q.y, ny = q.x - p.x;
        const l = Math.hypot(nx, ny);
        if (l < 1e-9) continue;
        nx /= l;
        ny /= l;
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const s of a) { const d = s.x * nx + s.y * ny; if (d < a0) a0 = d; if (d > a1) a1 = d; }
        for (const s of b) { const d = s.x * nx + s.y * ny; if (d < b0) b0 = d; if (d > b1) b1 = d; }
        if (Math.min(a1, b1) - Math.max(a0, b0) <= EPS) return true;
      }
    }
    return false;
  }
  function touch(a, b) {
    // a sink or cooktop on its own sits in the counter, over its cabinet
    if (a.kind === "cab" && b.kind === "cab" && a.top !== b.top) return false;
    if (a.kind === "op" && b.kind === "op" && a.it.wall !== b.it.wall) return false;
    if (Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo) <= EPS) return false;
    const A = a.box, B = b.box;
    if (Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0) <= EPS || Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) <= EPS) return false;
    return a.pcs.some((p) => b.pcs.some((q) => !apart(p, q)));
  }

  function shapes(r) {
    const n = wallsOf(r).length;
    return {
      cabs: cabsOf(r).filter((c) => validWall(r, c.wall) && c.W > 0).map((c) => cabShape(r, c)),
      ops: opsOf(r).filter((o) => o.wall >= 0 && o.wall < n && o.W > 0).map((o) => opShape(r, o)),
      walls: wallsOf(r).map((_, j) => j).filter((j) => !isOpen(r, j)).map((j) => wallShape(r, j)),
    };
  }
  // every overlap in a room: { a, b } two cabinets, { a, op } a cabinet
  // over a window or door, { a, wall } a cabinet in a wall, { op, op2 };
  // and { a, side } a cabinet on a side that can't hold it (the sides part),
  // { a, fit } one past its side's end, the ceiling or into the soffit (his
  // ceiling, soffit and wall lengths change without moving anything: once
  // the real room's sizes are typed in, what no longer fits is shown)
  function fitOf(r, c) {
    const lo = c.elev || 0, so = r.soffit;
    if (c.x < -EPS || c.x + c.W > wallLen(r, c.wall) + EPS) return "end";
    if (lo + c.H > (r.ceiling || 96) + EPS) return "ceiling";
    if (so && so.on && !isIsl(c.wall) && kindOf(c) === "wall" && !TYPES[c.type].app && lo < so.H - EPS && lo + c.H > so.H + EPS) return "soffit";
    return null;
  }
  function clashesOf(r) {
    const s = shapes(r), out = [];
    s.cabs.forEach((A) => {
      if (!nbSideTakes(r, A.it.wall, A.it)) out.push({ a: A.it, side: A.it.wall });
      const fit = fitOf(r, A.it);
      if (fit) out.push({ a: A.it, fit });
    });
    // a window or door past its wall's end or the ceiling (a wall shortened, the ceiling lowered)
    s.ops.forEach((O) => {
      const o = O.it, fit = o.x < -EPS || o.x + o.W > wallLen(r, o.wall) + EPS ? "end" : o.sill + o.H > (r.ceiling || 96) + EPS ? "ceiling" : null;
      if (fit) out.push({ op: o, fit });
    });
    s.cabs.forEach((A, i) => {
      for (let j = i + 1; j < s.cabs.length; j++) if (touch(A, s.cabs[j])) out.push({ a: A.it, b: s.cabs[j].it });
      s.ops.forEach((O) => { if (touch(A, O)) out.push({ a: A.it, op: O.it }); });
      s.walls.forEach((Wl) => { if (Wl.it !== A.it.wall && touch(A, Wl)) out.push({ a: A.it, wall: Wl.it }); });
    });
    s.ops.forEach((O, i) => { for (let j = i + 1; j < s.ops.length; j++) if (touch(O, s.ops[j])) out.push({ op: O.it, op2: s.ops[j].it }); });
    return out;
  }
  const keyOf = (k) =>
    k.side != null ? "s" + k.a.id + "|" + k.side
      : k.fit ? "f" + (k.a || k.op).id + "|" + k.fit
      : k.b ? "c" + [k.a.id, k.b.id].sort().join("|") : k.a && k.op ? "o" + k.a.id + "|" + k.op.id : k.a ? "w" + k.a.id + "|" + k.wall : "p" + [k.op.id, k.op2.id].sort().join("|");

  clashIds = function () {
    const ids = new Set();
    clashesOf(room()).forEach((k) => { if (k.a) ids.add(k.a.id); if (k.b) ids.add(k.b.id); });
    return ids;
  };

  // ── his open stretches, with what comes into a wall's strip from elsewhere ──
  const hisOccupied = occupied;
  occupied = function (r, wi, level, skipId) {
    const out = hisOccupied.apply(this, arguments);
    if (level === "top" || !validWall(r, wi)) return out;
    const f = wallFrame(r, wi), depth = level === "high" ? KINDS.wall.D : KINDS.base.D;
    const seen = new Set(out.filter((o) => o[2]).map((o) => o[2].id));
    cabsOf(r).forEach((k) => {
      if (k.id === skipId || k.wall === wi || seen.has(k.id) || !validWall(r, k.wall) || !levelOf(k).includes(level)) return;
      let u0 = Infinity, u1 = -Infinity;
      pieces(r, k).forEach((pc) => {
        // the piece in this wall's terms (along, out), cut to the strip in front of it
        let poly = pc.map((p) => ({ u: (p.x - f.A.x) * f.d.x + (p.y - f.A.y) * f.d.y, v: (p.x - f.A.x) * f.n.x + (p.y - f.A.y) * f.n.y }));
        [[0, 1], [depth, -1]].forEach(([edge, sign]) => {
          const inside = (q) => sign * (q.v - edge) >= 0, next = [];
          poly.forEach((q, i) => {
            const p = poly[(i + poly.length - 1) % poly.length];
            if (inside(q)) {
              if (!inside(p)) next.push({ u: p.u + ((q.u - p.u) * (edge - p.v)) / (q.v - p.v), v: edge });
              next.push(q);
            } else if (inside(p)) next.push({ u: p.u + ((q.u - p.u) * (edge - p.v)) / (q.v - p.v), v: edge });
          });
          poly = next;
        });
        if (poly.length < 3) return;
        const vs = poly.map((q) => q.v);
        if (Math.max(...vs) - Math.min(...vs) <= EPS) return;
        poly.forEach((q) => { u0 = Math.min(u0, q.u); u1 = Math.max(u1, q.u); });
      });
      u0 = Math.max(0, u0);
      u1 = Math.min(f.L, u1);
      // drawn hatched in the wall view ("#n corner"), once for a tall one
      if (u1 - u0 > EPS) out.push([u0, u1, k, !(level === "high" && kindOf(k) === "tall")]);
    });
    return out.sort((a, b) => a[0] - b[0]);
  };

  // ── where a thing fits: the nearest spot along its wall clear of everything ──
  // (opsOnly: a window or door clear of the other windows and doors alone)
  function others(r, it, isOp, opsOnly) {
    const s = shapes(r);
    if (opsOnly) return s.ops.filter((O) => O.it !== it);
    return isOp ? s.cabs.concat(s.ops.filter((O) => O.it !== it)) : s.cabs.filter((B) => B.it !== it).concat(s.ops, s.walls.filter((Wl) => Wl.it !== it.wall));
  }
  const blocked = (r, it, isOp, obs) => {
    const me = isOp ? opShape(r, it) : cabShape(r, it);
    return obs.find((B) => touch(me, B)) || null;
  };
  function nearestFree(r, it, isOp, target, opsOnly) {
    const L = wallLen(r, it.wall);
    if (it.W > L + EPS) return null;
    const hi = Math.max(0, L - it.W), x0 = it.x, obs = others(r, it, isOp, opsOnly), sh = isOp ? null : shapeOf(it);
    let cands;
    // a corner cabinet only fits into a corner
    if (sh === "L" || sh === "diag") cands = [0, hi];
    else {
      const set = new Set([0, hi, clamp(target, 0, hi)]);
      const f = wallFrame(r, it.wall), along = (p) => (p.x - f.A.x) * f.d.x + (p.y - f.A.y) * f.d.y;
      obs.forEach((B) => {
        if (B.kind === "wall") return;
        let u0 = Infinity, u1 = -Infinity;
        B.pcs.forEach((pc) => pc.forEach((p) => { const u = along(p); u0 = Math.min(u0, u); u1 = Math.max(u1, u); }));
        set.add(u0 - it.W);
        set.add(u1);
      });
      for (let x = 0; x < hi; x += 0.5) set.add(x);
      cands = [...set].map((x) => clamp(Math.round(x * 16) / 16, 0, hi));
    }
    cands.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    let best = null;
    for (const x of cands) {
      it.x = x;
      if (!blocked(r, it, isOp, obs)) { best = x; break; }
    }
    it.x = x0;
    return best;
  }

  // ── names, for the lines that say what happened ──
  const cabName = (c) => `#${cabNum(c)} ${TYPES[c.type].name}`;
  const opName = (o) => (o.kind === "door" ? "the door" : "the window");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // a side that can't hold it: the island, or an open side
  const placeOf = (i) => (isIsl(i) ? "the island" : `${sideName(i)} (no wall there)`);
  function sentence(k) {
    if (k.side != null) return `${cabName(k.a)} ${nbNeeds(k.a)}: it can't stay on ${placeOf(k.side)}`;
    if (k.fit) return `${k.a ? cabName(k.a) : cap(opName(k.op))} ${inWay(k, k.a || k.op).replace(/^go/, "goes")}`;
    if (k.b) return `${cabName(k.a)} and ${cabName(k.b)} overlap`;
    if (k.a && k.op) return `${cabName(k.a)} ${k.op.kind === "door" ? "blocks" : "covers"} ${opName(k.op)} on ${sideName(k.op.wall)}`;
    if (k.a) return `${cabName(k.a)} goes into ${sideName(k.wall)}`;
    return `${k.op.kind === k.op2.kind ? `Two ${k.op.kind}s` : `${cap(opName(k.op))} and ${opName(k.op2)}`} overlap on ${sideName(k.op.wall)}`;
  }
  // what is in the way of it, in one overlap
  function inWay(k, it) {
    if (k.side != null) return "go on " + placeOf(k.side);
    if (k.fit === "end") return "go past the end of " + sideName((k.a || k.op).wall);
    if (k.fit === "ceiling") return `go past the ${fmt(room().ceiling)} ceiling`;
    if (k.fit) return "go into the soffit";
    if (k.b) return "overlap " + cabName(k.a === it ? k.b : k.a);
    if (k.a && k.op) return k.a === it ? (k.op.kind === "door" ? "block " : "cover ") + opName(k.op) : "be behind " + cabName(k.a);
    if (k.a) return "go into " + sideName(k.wall);
    { const o = k.op === it ? k.op2 : k.op; return "overlap " + (o.kind === it.kind ? "the other " + o.kind : opName(o)); }
  }
  function tell(text) {
    // after his own line for the same change, and a little longer
    setTimeout(() => {
      showReadout(text);
      clearTimeout(flash.tm);
      flash.tm = setTimeout(() => { if (!g) showReadout(null); }, 4500);
    }, 0);
  }

  // ── after each change: put right what it made overlap ──
  let pushes = 0, settledAt = 0, before = null, mode = null;
  const hisPush = pushUndo;
  pushUndo = function () {
    hisPush.apply(this, arguments);
    pushes += 1;
    before = undoStack[undoStack.length - 1];
  };
  const hisCommit = commit;
  commit = function () {
    // only a new change (Undo and a cancelled drag take their step off the stack)
    if (pushes !== settledAt && before && undoStack[undoStack.length - 1] === before) {
      settledAt = pushes;
      try { settle(JSON.parse(before)); } catch (e) {}
    }
    return hisCommit.apply(this, arguments);
  };
  const SIZE = ["W", "H", "D", "elev", "out", "W2"];
  const OSIZE = ["W", "H", "sill"];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function settle(prev) {
    const r = room();
    // the room itself changed shape: what overlaps is shown, not moved
    if (!same(prev.points, r.points) || prev.closed !== r.closed || prev.ceiling !== r.ceiling || !same(prev.openW || [], r.openW || [])) return;
    // his drawing centers each hood over its range or cooktop (alignHoods,
    // every frame): judge them where they will be (a hood added beside a
    // wall cabinet went over it once drawn)
    try { alignHoods(); } catch (e) {}
    const how = new Map(); // id: added, moved, sized or carried (on an island that moved)
    const oldC = new Map((prev.cabs || []).map((c) => [c.id, c]));
    const oldO = new Map((prev.openings || []).map((o) => [o.id, o]));
    cabsOf(r).forEach((c) => {
      const o = oldC.get(c.id);
      const k = !o ? "added" : SIZE.some((s) => (o[s] || 0) !== (c[s] || 0)) ? "sized" : o.wall !== c.wall || o.x !== c.x ? "moved" : null;
      if (k) how.set(c.id, k);
    });
    opsOf(r).forEach((o) => {
      const p = oldO.get(o.id);
      const k = !p ? "added" : OSIZE.some((s) => p[s] !== o[s]) ? "sized" : p.wall !== o.wall || p.x !== o.x ? "moved" : null;
      if (k) how.set(o.id, k);
    });
    const oldI = new Map((prev.islands || []).map((s) => [s.id, s]));
    islsOf(r).forEach((s) => {
      const p = oldI.get(s.id);
      if (p && ["cx", "cy", "ang", "L"].every((k) => p[k] === s[k])) return;
      cabsOf(r).forEach((c) => { if ((c.wall === ISL + 2 * s.slot || c.wall === ISL + 2 * s.slot + 1) && !how.has(c.id)) how.set(c.id, "carried"); });
    });
    // An island with nothing on it yet is drawn as the block its cabinets
    // will stand in (the island part): added or moved, that block mustn't
    // overlap a cabinet, cover a door or go into a wall either.
    for (const s of islsOf(r)) {
      const p = oldI.get(s.id), front = ISL + 2 * s.slot;
      if ((p && ["cx", "cy", "ang", "L"].every((k) => p[k] === s[k])) || cabsOf(r).some((c) => c.wall === front || c.wall === front + 1)) continue;
      const block = strip(wallFrame(r, front), 0, s.L, -24, 24), sh = shapes(r);
      const me = { kind: "cab", it: s, top: false, lo: 0, hi: 34.5, pcs: [block], box: boxOf([block]) };
      const hit = sh.cabs.concat(sh.ops, sh.walls).find((B) => touch(me, B));
      if (!hit) continue;
      r.islands = prev.islands || [];
      if (undoStack[undoStack.length - 1] === before) undoStack.pop();
      updateUndo();
      if (selIsl && !islById(selIsl)) selIsl = null;
      const why = hit.kind === "cab" ? "overlap " + cabName(hit.it) : hit.kind === "op" ? (hit.it.kind === "door" ? "block " : "cover ") + opName(hit.it) : "go into " + sideName(hit.it);
      tell(p ? `No room for the island there: it would ${why}. It's back where it was.` : `No room for an island in the middle: it would ${why}. Make the room bigger first.`);
      return;
    }
    if (!how.size) return;
    const was = new Set(clashesOf(prev).map(keyOf));
    const fresh = () => clashesOf(r).filter((k) => !was.has(keyOf(k)));
    const news = fresh();
    if (!news.length) return;
    // what was acted on, in each new overlap
    const acted = [];
    news.forEach((k) => [k.a, k.b, k.op, k.op2].forEach((it) => { if (it && how.has(it.id) && !acted.includes(it)) acted.push(it); }));
    if (!acted.length) return;
    const isOp = (it) => opsOf(r).includes(it);
    const lead = acted[0], kind = how.get(lead.id), first = news.find((k) => [k.a, k.b, k.op, k.op2].includes(lead));
    // The words: what it is now (once taken back it's no longer in the room);
    // its number and its neighbor's once it has slid or gone back (numbers
    // follow the run, so they changed while it sat in the wrong spot)
    const leadOp = isOp(lead);
    const what = leadOp ? "a " + OPDEF[lead.kind].name.toLowerCase() : "the " + TYPES[lead.type].name;
    const fix = (it) => (it && (cabById(it.id) || opById(it.id))) || it;
    const nameNow = () => (leadOp ? cap(opName(lead)) : cabName(fix(lead)));
    const whyNow = () => inWay({ ...first, a: fix(first.a), b: fix(first.b), op: fix(first.op), op2: fix(first.op2) }, fix(lead));
    const side = sideName(lead.wall), oldWall = (oldC.get(lead.id) || oldO.get(lead.id) || {}).wall;
    const takeBack = () => {
      r.cabs = prev.cabs || [];
      r.openings = prev.openings || [];
      r.islands = prev.islands || [];
      if (undoStack[undoStack.length - 1] === before) undoStack.pop();
      updateUndo();
      if (selCab && !cabById(selCab)) selCab = null;
      if (selOp && !opById(selOp)) selOp = null;
      if (selIsl && !islById(selIsl)) selIsl = null;
      if (!validWall(r, sel)) sel = -1;
    };
    // what that side can't hold goes back, however much room there is
    const bad = news.find((k) => k.side != null && how.has(k.a.id));
    if (bad) {
      const then = how.get(bad.a.id);
      takeBack();
      tell(`${TYPES[bad.a.type].name} ${nbNeeds(bad.a)}, so it can't go on ${placeOf(bad.side)}. ${then === "added" ? "Nothing was added." : "It's back where it was."}`);
      return;
    }
    // A window or door is part of the customer's room, put where theirs is
    // (12-09): moved or sized, it stays there and what's in front of it is
    // shown in red (the cabinet is what has to change); a new one still goes
    // to the nearest open space first, as its spot isn't chosen yet. One
    // window or door over another can't be, so that goes back as before.
    const inFront = (k) => k.a && k.op && !k.fit && k.side == null; // a cabinet in front of it
    const opsOnly = acted.every(isOp) && news.every(inFront);
    const put = acted.map((it) => [it, it.x]);
    // something added or dragged slides to the nearest spot where it fits
    // (a hood stays over its range, so a range takes its hood along)
    const slides = mode !== "exact" && (!opsOnly || kind === "added") && acted.every((it) => /^(added|moved)$/.test(how.get(it.id)) && (isOp(it) || !isHoodish(it)));
    if (slides) {
      let ok = true;
      for (const it of acted) {
        const x = nearestFree(r, it, isOp(it), it.x);
        if (x == null) { ok = false; break; }
        it.x = x;
      }
      // (the nearest open space can be right where it started: then it went back)
      const back = acted.every((it) => { const o = oldC.get(it.id) || oldO.get(it.id); return o && o.wall === it.wall && Math.abs(o.x - it.x) < 1e-9; });
      if (ok && !back) {
        alignHoods();
        if (!fresh().length) {
          tell(kind === "added" ? `${leadOp ? cap(OPDEF[lead.kind].name) : nameNow()} added on ${side}, in the nearest open space` : `${nameNow()} moved to the nearest open space: it can't ${whyNow()}`);
          return;
        }
      }
    }
    if (acted.every(isOp) && (opsOnly || kind === "added")) {
      put.forEach(([it, x]) => { it.x = x; });
      // a new one over another window or door: the nearest spot clear of those
      let ok = true;
      if (!opsOnly) {
        for (const it of acted) {
          const x = nearestFree(r, it, true, it.x, true);
          if (x == null) { ok = false; break; }
          it.x = x;
        }
      }
      if (ok && fresh().every(inFront)) {
        const k = fresh().find((c) => c.a && c.op);
        if (k) tell(`${cap(OPDEF[k.op.kind].name)} ${{ added: "added", moved: "moved", sized: "resized" }[kind] || "placed"}. ${cabName(k.a)} ${k.op.kind === "door" ? "blocks" : "covers"} it, shown in red.`);
        else if (!opsOnly) tell(`${cap(OPDEF[lead.kind].name)} added on ${side}, in the nearest open space`);
        return;
      }
    }
    // otherwise the change is taken back
    takeBack();
    const name = leadOp ? opName(lead) : nameNow(), why = whyNow(); // after a colon
    tell(
      kind === "added" ? `No room on ${side} for ${what}: it would ${why}`
        : kind === "carried" ? `No room for the island there: ${name} would ${why}`
        : kind === "moved" && oldWall !== lead.wall ? `No room on ${side} for ${name}: it would ${why}`
        : kind === "moved" ? `No room there: ${name} would ${why}. It's back where it was.`
        : `No room for that: ${name} would ${why}. Nothing changed.`,
    );
  }

  // a typed number, centering the sink and flipping the dishwasher mean that
  // spot or nothing (sliding elsewhere would undo what was asked)
  const exact = (fn) => function () {
    mode = "exact";
    try { return fn.apply(this, arguments); } finally { mode = null; }
  };
  keyOk = exact(keyOk);
  ["cabWin", "askYes", "dwFlip"].forEach((id) => { const b = $(id); if (b && typeof b.onclick === "function") b.onclick = exact(b.onclick); });
  // a cabinet taken back never asks about its window or its blind door
  const hisAsk = askCenterSink;
  askCenterSink = function (c) { if (c && !cabById(c.id)) return; return hisAsk.apply(this, arguments); };
  const hisBlind = blindWarn;
  blindWarn = function (c) { if (c && !cabById(c.id)) return false; return hisBlind.apply(this, arguments); };

  // The Over-Fridge cabinet goes over the fridge. His open stretches go by
  // levels, and the fridge is on the upper one too, so it was put beside it
  // ("That spot is already taken" right over it); it clears the fridge's top.
  const hisAdd = addCabinet;
  addCabinet = function (type, wi, atX) {
    const r = room();
    // (a fridge on an open side has no wall for it to hang on)
    const fridges = type === "wfridge" ? cabsOf(r).filter((k) => appOf(k) === "fridge" && validWall(r, k.wall) && !isIsl(k.wall) && !isOpen(r, k.wall)) : [];
    const under = atX != null ? fridges.find((k) => k.wall === wi && atX >= k.x - 1e-6 && atX <= k.x + k.W + 1e-6) : fridges.find((k) => k.wall === wi) || fridges[0];
    if (!under) return hisAdd.apply(this, arguments);
    const n = cabsOf(r).length;
    hisAdd.call(this, type, under.wall);
    let c = cabsOf(r).length > n ? cabById(selCab) : null;
    const fresh = !c;
    if (fresh) c = newCab(type, under.W);
    const keep = { wall: c.wall, x: c.x, W: c.W };
    Object.assign(c, { wall: under.wall, W: under.W, x: under.x });
    const obs = others(r, c, false);
    if (blocked(r, c, false, obs.filter((B) => B.it !== c))) {
      if (!fresh) Object.assign(c, keep);
      return;
    }
    if (fresh) {
      pushUndo();
      cabsOf(r).push(c);
      settledAt = pushes;
      selCab = c.id; selOp = null; selIsl = null; selDot = -1; armed = null;
      closeSheet();
    }
    sel = c.wall;
    commit();
    tell(`#${cabNum(c)} added over the refrigerator`);
  };

  // ── dragging onto another wall (12-07, the user: "I want to be able to
  // select and drag it where I want, currently I am limited to move it from a
  // single wall"). His drag slides a thing along its own wall; here it moves
  // to the wall or island side the pointer is clearly nearer to (a cabinet
  // keeps the depth it was picked up at, a window or door goes on room walls
  // only), and his drag goes on from there. Letting go settles it (above).
  // where it was picked up: its wall and spot, and the point held, along it and into it
  function grabOf(r, it, isOp, w, x0) {
    const f = wallFrame(r, it.wall), u = (w.x - f.A.x) * f.d.x + (w.y - f.A.y) * f.d.y, v = (w.x - f.A.x) * f.n.x + (w.y - f.A.y) * f.n.y;
    return { wall0: it.wall, x0, W0: it.W, frac: it.W ? clamp((u - x0) / it.W, 0, 1) : 0.5, depth: isOp ? 0 : clamp(v - (it.out || 0), 0, it.D) };
  }
  // the side a point (plan inches) is nearest to, for a thing picked up as grab says
  function sideFor(r, it, isOp, w, grab) {
    const sides = isOp ? wallsOf(r).map((_, i) => i).filter((i) => !isOpen(r, i)) : sidesOf(r).filter((i) => validWall(r, i) && nbSideTakes(r, i, it));
    const want = (isOp ? 0 : it.out || 0) + grab.depth;
    let best = null, cur = Infinity;
    sides.forEach((i) => {
      const f = wallFrame(r, i), u = (w.x - f.A.x) * f.d.x + (w.y - f.A.y) * f.d.y, v = (w.x - f.A.x) * f.n.x + (w.y - f.A.y) * f.n.y;
      const s = Math.abs(v - want) + Math.max(0, -u, u - f.L);
      if (i === it.wall) cur = s;
      if (!best || s < best.s) best = { i, u, s };
    });
    // its own wall wins unless another is clearly nearer
    if (!best || best.i === it.wall || best.s > cur - 6 || best.s > 30 || it.W > wallLen(r, best.i) + EPS) return null;
    return best;
  }
  function moveToSide(r, it, isOp, side, grab) {
    it.wall = side.i;
    const L = wallLen(r, side.i);
    if (isOp) it.W = Math.min(grab.W0, L);
    it.x = clamp(side.u - grab.frac * it.W, 0, Math.max(0, L - it.W));
    sel = it.wall;
    updateActions();
  }
  const hisMove = moveOne;
  moveOne = function (sp) {
    try {
      if (g && (g.type === "cab" || g.type === "op") && tab === "top") {
        const r = room(), op = g.type === "op", it = op ? opById(g.id) : cabById(g.id);
        if (it && !g.grab) g.grab = grabOf(r, it, op, s2w(g.sp0), g.x0 != null ? g.x0 : it.x);
        const side = it && g.moved ? sideFor(r, it, op, s2w(sp), g.grab) : null;
        if (side) {
          moveToSide(r, it, op, side, g.grab);
          // his drag goes on along the new wall, from here
          g.sp0 = sp;
          g.x0 = it.x;
        }
      }
    } catch (e) {}
    const out = hisMove.apply(this, arguments);
    // the line at the top: the wall when it changed, and what it's over
    try {
      if (g && g.moved && /^(cab|fcab|op)$/.test(g.type)) {
        const r = room(), op = g.type === "op", it = op ? opById(g.id) : cabById(g.id), ro = $("readout");
        if (it && g.grab && it.wall !== g.grab.wall0 && !ro.hidden) ro.textContent = `${sideName(it.wall, true)} · ${ro.textContent}`;
        const hit = it && blocked(r, it, op, others(r, it, op));
        if (hit && !ro.hidden) ro.textContent += hit.kind === "cab" ? ` · over #${cabNum(hit.it)}` : hit.kind === "op" ? ` · over ${opName(hit.it)}` : " · in the wall";
      }
    } catch (e) {}
    return out;
  };
  // a drag that's called off goes back to its own wall too
  if (typeof cancelGesture === "function") {
    const hisCancel = cancelGesture;
    cancelGesture = function () {
      try {
        if (g && g.grab && g.moved) {
          const it = g.type === "op" ? opById(g.id) : cabById(g.id);
          if (it) { it.wall = g.grab.wall0; it.W = g.grab.W0; }
          g.x0 = g.grab.x0;
        }
      } catch (e) {}
      return hisCancel.apply(this, arguments);
    };
  }
  // his hint for a selected cabinet says "along the wall"
  const hisHint = updateHint;
  updateHint = function () {
    const out = hisHint.apply(this, arguments);
    try {
      const t = $("hintText");
      if (t && tab === "top") t.textContent = t.textContent.replace(/^Drag (#\d+) along the wall\./, "Drag $1 along its wall or onto another one.").replace(/^Drag the (window|door) along the wall,/, "Drag the $1 along its wall or onto another one,");
      // in 3D, what can be done there now (point 3)
      if (t && tab === "3d" && design) {
        const r = room(), c = cabById(selCab), o = opById(selOp);
        t.textContent = c ? `Drag #${cabNum(c)} to move it, along its wall or onto another. Delete removes it. Drag elsewhere to turn the room.`
          : o ? `Drag the ${OPDEF[o.kind].name.toLowerCase()} along its wall or onto another. Delete removes it.`
          : sel >= 0 && validWall(r, sel) ? `${sideName(sel, true)} is picked: what you add now goes there. Drag to turn the room.`
          : "Tap a cabinet to change it, or a wall to add to it. Drag to turn the room.";
      }
    } catch (e) {}
    return out;
  };

  // ── what still overlaps: red and striped in every view, and named ──
  let stripes = null;
  function stripe() {
    if (stripes) return stripes;
    const s = document.createElement("canvas");
    s.width = s.height = 10;
    const x = s.getContext("2d");
    x.strokeStyle = "rgba(217,45,32,.6)";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-2, 12); x.lineTo(12, -2);
    x.moveTo(-2, 2); x.lineTo(2, -2);
    x.moveTo(8, 12); x.lineTo(12, 8);
    x.stroke();
    stripes = ctx.createPattern(s, "repeat");
    return stripes;
  }
  function hull(pts) {
    const P = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = [];
    P.forEach((p) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    P.slice().reverse().forEach((p) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const banner = $("nclash");
  let said = null;
  function name(list) {
    if (!banner) return;
    // not while something is being dragged: the line at the top says it, and letting go puts it right
    const busy = (g && g.moved && /^(cab|fcab|op|isl|edge)$/.test(g.type)) || (m3 && m3.moved);
    const text = list.length && !busy ? sentence(list[0]) + (list.length > 1 ? ` (and ${list.length - 1} more)` : "") : "";
    if (text === said) return;
    said = text;
    banner.hidden = !text;
    banner.querySelector(".nclash-t").textContent = text;
  }
  function showFirst() {
    const k = clashesOf(room())[0];
    if (!k) return;
    if (k.a) selectCab(k.a.id);
    else selectOp(k.op.id);
  }
  if (banner) banner.addEventListener("click", showFirst);
  // a cabinet's box on the screen, in 3D: the outline of each of its pieces
  function hulls3(r, c) {
    const out = [];
    for (const pc of pieces(r, c)) {
      const pts = [];
      for (const y of [c.elev || 0, (c.elev || 0) + c.H]) {
        for (const q of pc) {
          const p = proj3(q.x, y, q.y);
          if (!p || !(p.w > 0)) return null;
          pts.push(p);
        }
      }
      out.push(hull(pts));
    }
    return out;
  }
  const trace = (h) => { ctx.beginPath(); h.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); };
  // What's selected in 3D (the user: "one side gets red so I can barely see
  // that I selected it"): his thin edge lines, mostly under the fronts, get
  // a tint over the whole box, a strong outline and its name above it.
  // Point 3 adds a window or door (its pane) and a picked wall (the floor
  // strip along it, where base cabinets stand) the same way.
  const SEL = "#b5492c";
  function paintSelected3(r) {
    const c = cabById(selCab), o = opById(selOp);
    if (c) {
      const hs = validWall(r, c.wall) && hulls3(r, c);
      if (hs) mark3(hs, `#${cabNum(c)} ${TYPES[c.type].name} · ${fmt(c.W)}`);
    } else if (o) {
      const q = validWall(r, o.wall) && opQuad(r, o);
      if (q) mark3([hull(q)], `${OPDEF[o.kind].name} · ${fmt(o.W)}`);
    } else if (sel >= 0 && validWall(r, sel)) {
      const f = wallFrame(r, sel), pts = [];
      for (const [u, v] of [[0, 0], [f.L, 0], [f.L, 24], [0, 24]]) {
        const p = proj3(f.A.x + f.d.x * u + f.n.x * v, 0.3, f.A.y + f.d.y * u + f.n.y * v);
        if (!p || !(p.w > 0)) return;
        pts.push(p);
      }
      mark3([pts], `${sideName(sel, true)} · ${fmt(f.L)}`);
    }
  }
  function mark3(hs, text) {
    hs.forEach((h) => { trace(h); ctx.fillStyle = "rgba(181,73,44,.17)"; ctx.fill(); });
    ctx.save();
    ctx.shadowColor = "rgba(181,73,44,.55)";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = SEL;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    hs.forEach((h) => { trace(h); ctx.stroke(); });
    ctx.restore();
    // its name, just over it
    let top = Infinity, sx = 0, n = 0;
    hs.forEach((h) => h.forEach((p) => { top = Math.min(top, p.y); sx += p.x; n += 1; }));
    ctx.save();
    ctx.font = '600 13px "Hanken Grotesk", system-ui, sans-serif';
    const tw = ctx.measureText(text).width + 22, th = 26;
    const x = clamp(sx / n - tw / 2, 8, W - tw - 8), y = clamp(top - th - 10, 8, H - th - 8);
    ctx.shadowColor = "rgba(42,33,27,.25)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = "#4b3c30";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, tw, th, th / 2); else ctx.rect(x, y, tw, th);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + tw / 2, y + th / 2 + 0.5);
    ctx.restore();
  }
  function paint() {
    const r = room(), list = clashesOf(r);
    name(list);
    if (!W) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    try {
      if (list.length) paintClashes(r, list);
      if (tab === "3d" && proj3) paintSelected3(r);
    } finally {
      ctx.restore();
    }
  }
  function paintClashes(r, list) {
    const cabIds = new Set(), opIds = new Set();
    list.forEach((k) => { if (k.a) cabIds.add(k.a.id); if (k.b) cabIds.add(k.b.id); if (k.op) opIds.add(k.op.id); if (k.op2) opIds.add(k.op2.id); });
    const mark = () => {
      ctx.fillStyle = "rgba(217,45,32,.16)";
      ctx.fill();
      ctx.fillStyle = stripe();
      ctx.fill();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    if (tab === "top") {
      cabsOf(r).forEach((c) => { if (cabIds.has(c.id) && validWall(r, c.wall)) pieces(r, c).forEach((pc) => { tracePath(pc, true); mark(); }); });
      opsOf(r).forEach((o) => {
        if (!opIds.has(o.id)) return;
        const f = wallFrame(r, o.wall), a = w2s({ x: f.A.x + f.d.x * o.x, y: f.A.y + f.d.y * o.x }), b = w2s({ x: f.A.x + f.d.x * (o.x + o.W), y: f.A.y + f.d.y * (o.x + o.W) });
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
      });
    } else if (tab === "front") {
      frontRects.forEach((q) => { if (cabIds.has(q.id)) { ctx.beginPath(); ctx.rect(q.x, q.y, q.w, q.h); mark(); } });
      (typeof opRects !== "undefined" ? opRects : []).forEach((q) => { if (opIds.has(q.id)) { ctx.beginPath(); ctx.rect(q.x, q.y, q.w, q.h); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke(); } });
    } else if (tab === "3d" && proj3) {
      cabsOf(r).forEach((c) => {
        if (!cabIds.has(c.id) || !validWall(r, c.wall)) return;
        (hulls3(r, c) || []).forEach((h) => { trace(h); mark(); });
      });
      opsOf(r).forEach((o) => {
        const q = opIds.has(o.id) && validWall(r, o.wall) && opQuad(r, o);
        if (q) { trace(hull(q)); mark(); }
      });
    }
  }

  // ── In 3D as in the plan (the user: "add move or delete element while in
  // 3d form as well? Like we have in Plan") ──
  // The selected cabinet, window or door is dragged right in the 3D view,
  // along its wall or onto another (as point 4 in the plan); a tap on a
  // window or door picks it; a tap on a wall, or on the floor along a wall
  // or an island side, picks that side, so what's added goes there; Delete
  // works as in the plan. His orbit stays: a drag anywhere else turns the
  // room, and a cabinet that isn't selected is picked with a tap first.
  let m3 = null;
  // a square system, by elimination
  function solve(A, b) {
    const n = b.length, M = A.map((row, i) => row.concat(b[i]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let i = 0; i < n; i++) {
        if (i === c) continue;
        const k = M[i][c] / M[c][c];
        if (k) for (let j = c; j <= n; j++) M[i][j] -= k * M[c][j];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  }
  function inv3(m) {
    const [a, b, c, d, e, f, g3, h, i] = m;
    const A = e * i - f * h, B = -(d * i - f * g3), C = d * h - e * g3, det = a * A + b * B + c * C;
    if (Math.abs(det) < 1e-15) return null;
    return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g3) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g3) / det, (a * e - b * d) / det];
  }
  // The screen → a plane in the room. His proj3 is a perspective (in both
  // of his 3D drawings), so on a plane it's a homography: fit it on four
  // points of the plane, turn it round, and check each answer by projecting
  // it back (a point behind the eye, or past the horizon, is no answer).
  function planeMap(P0, eU, eV) {
    if (!proj3) return null;
    const A = [], b = [], size = 60;
    for (const [s, t] of [[0, 0], [size, 0], [0, size], [size, size]]) {
      const p = proj3(P0.x + eU.x * s + eV.x * t, P0.y + eU.y * s + eV.y * t, P0.z + eU.z * s + eV.z * t);
      if (!p || !isFinite(p.x) || !isFinite(p.y)) return null;
      A.push([s, t, 1, 0, 0, 0, -p.x * s, -p.x * t]); b.push(p.x);
      A.push([0, 0, 0, s, t, 1, -p.y * s, -p.y * t]); b.push(p.y);
    }
    const h = solve(A, b), I = h && inv3(h.concat(1));
    if (!I) return null;
    return (sp) => {
      const k = I[6] * sp.x + I[7] * sp.y + I[8];
      if (!k) return null;
      const s = (I[0] * sp.x + I[1] * sp.y + I[2]) / k, t = (I[3] * sp.x + I[4] * sp.y + I[5]) / k;
      const P = { x: P0.x + eU.x * s + eV.x * t, y: P0.y + eU.y * s + eV.y * t, z: P0.z + eU.z * s + eV.z * t }, q = proj3(P.x, P.y, P.z);
      if (!q || !(q.w > 0) || Math.hypot(q.x - sp.x, q.y - sp.y) > 2) return null;
      return { s, t, x: P.x, y: P.z };
    };
  }
  // level at height y (the answer's x, y are plan inches); upright along
  // side f at v from it (s along the side, t up)
  const flatAt = (y, at) => planeMap({ x: at.x, y, z: at.y }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
  const upright = (f, v) => planeMap({ x: f.A.x + f.n.x * v, y: 0, z: f.A.y + f.n.y * v }, { x: f.d.x, y: 0, z: f.d.y }, { x: 0, y: 1, z: 0 });
  const along = (f, w) => (w.x - f.A.x) * f.d.x + (w.y - f.A.y) * f.d.y;
  const across = (f, w) => (w.x - f.A.x) * f.n.x + (w.y - f.A.y) * f.n.y;
  function eyeOf() {
    const cm = cam3, cp = Math.cos(cm.pitch);
    return { x: cm.tx + cm.dist * cp * Math.sin(cm.yaw), y: cm.ty + cm.dist * Math.sin(cm.pitch), z: cm.tz + cm.dist * cp * Math.cos(cm.yaw) };
  }
  // a room wall seen from inside (his 3D makes the ones you look through see-through)
  function facing(r, i, eye) {
    const f = wallFrame(r, i);
    return (eye.x - f.A.x - f.d.x * f.L / 2) * f.n.x + (eye.z - f.A.y - f.d.y * f.L / 2) * f.n.y > 0;
  }
  function inside(h, q) {
    if (h.length < 3) return false;
    for (let k = 0; k < h.length; k++) {
      const a = h[k], b = h[(k + 1) % h.length];
      if ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x) < 0) return false;
    }
    return true;
  }
  // a window's or door's pane on the screen
  function opQuad(r, o) {
    const f = wallFrame(r, o.wall), pts = [];
    for (const [u, y] of [[o.x, o.sill], [o.x + o.W, o.sill], [o.x + o.W, o.sill + o.H], [o.x, o.sill + o.H]]) {
      const p = proj3(f.A.x + f.d.x * u + f.n.x * 0.5, y, f.A.y + f.d.y * u + f.n.y * 0.5);
      if (!p || !(p.w > 0)) return null;
      pts.push(p);
    }
    return pts;
  }
  function pickOp3(r, sp) {
    let best = null;
    opsOf(r).forEach((o) => {
      if (!validWall(r, o.wall) || isIsl(o.wall)) return;
      const q = opQuad(r, o);
      if (!q || !inside(hull(q), sp)) return;
      const z = q.reduce((a, p) => a + p.w, 0) / 4;
      if (!best || z < best.z) best = { o, z };
    });
    return best && best.o;
  }
  // the side a tap picks: the floor along a wall or an island side (the
  // strip base cabinets stand on), else a wall seen from inside
  function pickSide3(r, sp) {
    const fl = r.points.length ? flatAt(0, centroid(r.points)) : null, w = fl && fl(sp);
    if (w) {
      let best = null;
      sidesOf(r).filter((i) => validWall(r, i)).forEach((i) => {
        const f = wallFrame(r, i), u = along(f, w), v = across(f, w);
        if (u < -3 || u > f.L + 3 || v < -1 || v > 30) return;
        if (!best || v < best.v) best = { i, v };
      });
      if (best) return best.i;
    }
    const eye = eyeOf();
    let face = null;
    wallsOf(r).forEach((_, i) => {
      if (isOpen(r, i) || !facing(r, i, eye)) return;
      const f = wallFrame(r, i), pts = [];
      for (const [u, y] of [[0, 0], [f.L, 0], [f.L, r.ceiling], [0, r.ceiling]]) {
        const p = proj3(f.A.x + f.d.x * u, y, f.A.y + f.d.y * u);
        if (!p || !(p.w > 0)) return;
        pts.push(p);
      }
      if (!inside(hull(pts), sp)) return;
      const z = pts.reduce((a, p) => a + p.w, 0) / 4;
      if (!face || z < face.z) face = { i, z };
    });
    return face ? face.i : -1;
  }
  const itemOf = (k) => (k.op ? opById(k.id) : cabById(k.id));
  // A drag starts where the pointer is on it: on its front (a window's or
  // door's pane), else its top. Followed on a level plane at that height,
  // it can change walls; seen nearly edge-on, a level plane jumps, so then
  // it only slides along its own wall (on its front's plane).
  function begin3(e, sp, it, op) {
    const r = room(), f = wallFrame(r, it.wall), front = op ? 0.5 : (it.out || 0) + it.D;
    const y0 = op ? it.sill : it.elev || 0, y1 = y0 + it.H;
    const fm = upright(f, front), hit = fm && fm(sp);
    let y = op ? y0 + it.H / 2 : y1;
    if (hit && hit.s > it.x - 2 && hit.s < it.x + it.W + 2 && hit.t > y0 - 1 && hit.t < y1 + 1) y = clamp(hit.t, y0, y1);
    const at = { x: f.A.x + f.d.x * (it.x + it.W / 2) + f.n.x * front, y: f.A.y + f.d.y * (it.x + it.W / 2) + f.n.y * front };
    const lm = flatAt(y, at);
    let w = lm && lm(sp);
    if (w) {
      const wx = lm({ x: sp.x + 1, y: sp.y }), wy = lm({ x: sp.x, y: sp.y + 1 });
      if (!wx || !wy || Math.hypot(wx.x - w.x, wx.y - w.y) + Math.hypot(wy.x - w.x, wy.y - w.y) > 6) w = null;
    }
    if (!w && !hit) return false;
    const u = w ? along(f, w) : hit.s, frac = it.W ? clamp((u - it.x) / it.W, 0, 1) : 0.5;
    const grab = { wall0: it.wall, x0: it.x, W0: it.W, frac, depth: op ? 0 : it.D };
    // the plane's point at the start, less the point it stands for on the item
    const anchor = { x: f.A.x + f.d.x * (it.x + frac * it.W) + f.n.x * front, y: f.A.y + f.d.y * (it.x + frac * it.W) + f.n.y * front };
    m3 = { pid: e.pointerId, id: it.id, op, sp0: sp, moved: false, grab, y, at, flat: !!w, off: w ? { x: w.x - anchor.x, y: w.y - anchor.y } : null, front, u0: w ? null : hit.s, auto: cam3.auto };
    // the view holds still while dragging (his re-fits it when the bar under it changes)
    cam3.auto = false;
    return true;
  }
  function pxPerInch(r, it, op) {
    const f = wallFrame(r, it.wall), v = op ? 0.5 : (it.out || 0) + it.D, y = op ? it.sill : it.elev || 0;
    const a = proj3(f.A.x + f.d.x * it.x + f.n.x * v, y, f.A.y + f.d.y * it.x + f.n.y * v);
    const b = proj3(f.A.x + f.d.x * (it.x + it.W) + f.n.x * v, y, f.A.y + f.d.y * (it.x + it.W) + f.n.y * v);
    return a && b && a.w > 0 && b.w > 0 && it.W ? Math.hypot(b.x - a.x, b.y - a.y) / it.W : 1;
  }
  // along its wall, caught by the wall's ends and its neighbors' sides within
  // 12 pixels (his plan drag's rule), else on a quarter inch (a half for a
  // window or door)
  function slide(r, it, op, nx) {
    const L = wallLen(r, it.wall), cands = [0, L - it.W];
    if (!op) ["low", "high"].forEach((lv) => { if (levelOf(it).includes(lv)) occupied(r, it.wall, lv, it.id).forEach(([a, b]) => cands.push(b, a - it.W)); });
    let best = null, bd = Math.min(6, 12 / Math.max(0.2, pxPerInch(r, it, op)));
    cands.forEach((v) => { const d = Math.abs(v - nx); if (d < bd) { bd = d; best = v; } });
    const q = op ? 2 : 4;
    it.x = clamp(best != null ? best : Math.round(nx * q) / q, 0, Math.max(0, L - it.W));
  }
  function move3(sp) {
    const r = room(), it = itemOf(m3), op = m3.op;
    if (!it) return;
    if (!m3.moved) {
      if (Math.hypot(sp.x - m3.sp0.x, sp.y - m3.sp0.y) < 6) return;
      m3.moved = true;
      pushUndo();
    }
    if (m3.flat) {
      const lm = flatAt(m3.y, m3.at), h = lm && lm(sp);
      if (!h) return;
      const w = { x: h.x - m3.off.x, y: h.y - m3.off.y }, side = sideFor(r, it, op, w, m3.grab);
      if (side) moveToSide(r, it, op, side, m3.grab);
      else slide(r, it, op, along(wallFrame(r, it.wall), w) - m3.grab.frac * it.W);
    } else {
      const fm = upright(wallFrame(r, it.wall), m3.front), h = fm && fm(sp);
      if (!h) return;
      slide(r, it, op, m3.grab.x0 + h.s - m3.u0);
    }
    // the line at the top, as in the plan
    const L = wallLen(r, it.wall);
    let t = `${op ? "" : `#${cabNum(it)} · `}${fmt(it.x)} from the left · ${fmt(L - it.x - it.W)} from the right`;
    if (it.wall !== m3.grab.wall0) t = `${sideName(it.wall, true)} · ${t}`;
    const hit = blocked(r, it, op, others(r, it, op));
    if (hit) t += hit.kind === "cab" ? ` · over #${cabNum(hit.it)}` : hit.kind === "op" ? ` · over ${opName(hit.it)}` : " · in the wall";
    showReadout(t);
    draw();
  }
  function end3(cancel) {
    const k = m3;
    m3 = null;
    try { cv.releasePointerCapture(k.pid); } catch (e) {}
    cv.style.cursor = "";
    if (cam3) cam3.auto = k.auto;
    if (!k.moved) { draw(); return; }
    const it = itemOf(k);
    showReadout(null);
    if (cancel) {
      if (it) { it.wall = k.grab.wall0; it.W = k.grab.W0; it.x = k.grab.x0; sel = it.wall; }
      undoStack.pop();
      updateUndo();
    } else commit();
    updateActions();
    updateHint();
    draw();
  }
  const stage = $("stage");
  if (stage && cv) {
    // before his handlers (they'd start turning the room)
    stage.addEventListener("pointerdown", (e) => {
      if (m3) {
        // a second finger while dragging is left out
        if (e.pointerId !== m3.pid) { e.preventDefault(); e.stopPropagation(); }
        return;
      }
      if (tab !== "3d" || !design || e.target !== cv || ptrs.size || (e.pointerType === "mouse" && e.button !== 0)) return;
      try {
        const r = room(), sp = pos(e), c = cabById(selCab), o = opById(selOp);
        let ok = false;
        if (c && pick3(sp) === c.id) ok = begin3(e, sp, c, false);
        else if (o && !pick3(sp) && pickOp3(r, sp) === o) ok = begin3(e, sp, o, true);
        if (!ok) return;
      } catch (err) {
        m3 = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      // his: keyboard shortcuts keep working after a tap on the drawing
      try { if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur(); window.focus(); } catch (err) {}
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      cv.style.cursor = "grabbing";
    }, true);
    stage.addEventListener("pointermove", (e) => {
      if (!m3 || e.pointerId !== m3.pid) return;
      e.stopPropagation();
      try { move3(pos(e)); } catch (err) {}
    }, true);
    let tapped = false;
    const up3 = (e) => {
      // his tap (a press that didn't turn the room): seen here, acted on after him
      tapped = e.type === "pointerup" && tab === "3d" && design && !m3 && !!g && g.type === "orbit" && !g.moved && ptrs.size === 1 && ptrs.has(e.pointerId);
      if (!m3 || e.pointerId !== m3.pid) return;
      e.stopPropagation();
      try { end3(e.type === "pointercancel"); } catch (err) { m3 = null; }
    };
    stage.addEventListener("pointerup", up3, true);
    stage.addEventListener("pointercancel", up3, true);
    // his tap picks a cabinet; one that didn't, picks a window or door, else a wall
    stage.addEventListener("pointerup", (e) => {
      if (!tapped) return;
      tapped = false;
      if (tab !== "3d" || selCab) return;
      try {
        const r = room(), sp = pos(e), o = pickOp3(r, sp);
        if (o) { selectOp(o.id); return; }
        const i = pickSide3(r, sp);
        if (i >= 0) selectWall(i);
        else deselect();
      } catch (err) {}
    });
    // a hand over what can be dragged (after his, which clears the cursor)
    stage.addEventListener("pointermove", (e) => {
      if (m3 || tab !== "3d" || e.pointerType !== "mouse" || e.buttons || e.target !== cv) return;
      try {
        const sp = pos(e), id = pick3(sp);
        let on = !!selCab && id === selCab;
        if (!on && selOp && !id) { const o = pickOp3(room(), sp); on = !!o && o.id === selOp; }
        cv.style.cursor = on ? "grab" : "";
      } catch (err) {}
    });
    // Escape puts a drag back
    document.addEventListener("keydown", (e) => {
      if (!m3 || e.key !== "Escape") return;
      e.stopPropagation();
      try { end3(true); } catch (err) { m3 = null; }
    }, true);
  }
  // what's added goes on the picked wall, as the sidebar says: his
  // appliances, windows and doors always went on wall A
  const hisQuick = quickWall;
  quickWall = function () {
    const w = hisQuick.apply(this, arguments), r = room();
    return w >= 0 && sel >= 0 && validWall(r, sel) ? sel : w;
  };
  [["winBtn", "window"], ["doorBtn", "door"]].forEach(([id, kind]) => {
    const b = $(id);
    if (!b) return;
    b.onclick = () => {
      const w = hisQuick(), r = room();
      // (an island side isn't a wall: then his wall A)
      if (w >= 0) addOpening(kind, sel >= 0 && sel < wallsOf(r).length && !isOpen(r, sel) ? sel : w < wallsOf(r).length ? w : 0);
    };
  });
  const hisDraw = draw;
  draw = function () {
    const out = hisDraw.apply(this, arguments);
    try { paint(); } catch (e) {}
    return out;
  };

  window.noaheyeBridge.overlaps = () => clashesOf(room()).map(sentence);
  window.noaheyeBridge.showOverlap = showFirst;
  try { draw(); } catch (e) {}
})();

/* ===== the price (12-07) =====
   Tigran's email, points 5 and 17: a price that moves as they design, the
   box (plywood or melamine) and the doors' material changing it, his costs
   kept private. The website works it out on its server (lib/pricing.js,
   our estimates until his list): from here it gets each cabinet as parts
   (no prices: those never come into this page) and the two materials,
   which the room keeps (room.mat, so a design file carries them). On a wide
   screen they're picked in the sidebar too, under the style; the website's
   price, over the drawing, has them on every screen. */
(function pricing() {
  if (typeof save !== "function" || typeof refresh !== "function" || typeof rowHeights !== "function" || !window.noaheyeBridge) return;
  // The materials offered come from the website (its admin's price list,
  // through setChoices); these stand in until then, and the sidebar's block
  // waits for them.
  let BOX = [["plywood", "Plywood"], ["melamine", "Melamine"]];
  let DOORS = [["melamine", "Melamine"], ["painted", "Painted"], ["oak", "White oak"], ["walnut", "Walnut"]];
  let DEF = { box: "plywood", doors: "painted" };
  const pick = (list, v, d) => (list.some(([k]) => k === v) ? v : d);
  const mats = (r) => ({ box: pick(BOX, r && r.mat && r.mat.box, DEF.box), doors: pick(DOORS, r && r.mat && r.mat.doors, DEF.doors) });

  // whoever listens (the website) hears of each change, once per burst
  const ears = new Set();
  let tm = 0;
  const tellEars = () => {
    clearTimeout(tm);
    tm = setTimeout(() => ears.forEach((fn) => { try { fn(); } catch (e) {} }), 60);
  };
  const hisSave = save;
  save = function () {
    const out = hisSave.apply(this, arguments);
    tellEars();
    return out;
  };

  function setMaterials(m) {
    const r = room();
    if (!r) return;
    const cur = mats(r);
    r.mat = { box: pick(BOX, m && m.box, cur.box), doors: pick(DOORS, m && m.doors, cur.doors) };
    paintMats();
    save();
  }
  // each cabinet as parts; appliances (and a mirror) aren't ours to price,
  // a sink or cooktop cabinet is
  function priceInput() {
    const r = room(), items = [];
    cabsOf(r).forEach((c) => {
      const t = TYPES[c.type];
      if (!t || !validWall(r, c.wall) || (t.app && !/^(sink|cooktop)$/.test(t.app))) return;
      const hs = rowHeights(c);
      items.push({
        type: c.type,
        kind: t.kind,
        W: c.W,
        H: c.H,
        D: c.D,
        legs: c.legs || 0,
        shape: t.shape || null,
        pan: t.pan || null,
        gola: t.gola || 0,
        doors: doorsIn(c),
        rows: c.rows.map((row, i) => ({ k: row.k, h: Math.round((hs[i] || 0) * 100) / 100 })),
      });
    });
    const m = mats(r);
    return { items, box: m.box, doors: m.doors, style: golaRoom(r) ? "gola" : "regular" };
  }

  // the sidebar's block, under the style (a wide screen; hidden on a phone)
  let block = null;
  function paintMats() {
    if (!block) return;
    const m = mats(room());
    block.querySelectorAll("button[data-k]").forEach((b) => {
      const on = m[b.dataset.k] === b.dataset.v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
  }
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  // its buttons, for the materials offered now
  function fillMats() {
    if (!block) return;
    block.replaceChildren(make("p", "nkick", "Materials"));
    [["box", "Cabinet boxes", BOX], ["doors", "Doors and drawer fronts", DOORS]].forEach(([k, label, list]) => {
      const group = make("div", "nmat-row");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", label);
      group.appendChild(make("span", "nmat-l", label));
      const opts = make("div", "nmat-opts");
      list.forEach(([v, name]) => {
        const b = make("button", null, name);
        b.type = "button";
        b.dataset.k = k;
        b.dataset.v = v;
        opts.appendChild(b);
      });
      group.appendChild(opts);
      block.appendChild(group);
    });
    paintMats();
  }
  try {
    const style = document.querySelector(".nstyle");
    if (style) {
      block = make("div", "nmat");
      block.hidden = true;
      style.after(block);
      block.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-k]");
        if (b) setMaterials({ [b.dataset.k]: b.dataset.v });
      });
      fillMats();
    }
  } catch (e) {}

  // the website's list: { box: [{ value, label }], doors: [...], defaults }
  function setChoices(c) {
    const list = (a) => (Array.isArray(a) ? a.filter((x) => x && typeof x.value === "string" && x.value).map((x) => [x.value, String(x.label || x.value)]) : []);
    const box = list(c && c.box), doors = list(c && c.doors);
    if (!box.length || !doors.length) return;
    BOX = box;
    DOORS = doors;
    const d = (c && c.defaults) || {};
    DEF = { box: pick(BOX, d.box, BOX[0][0]), doors: pick(DOORS, d.doors, DOORS[0][0]) };
    try {
      fillMats();
      if (block) block.hidden = false;
    } catch (e) {}
    tellEars();
  }
  // a room opened, switched or started over: its own materials
  const hisRefresh = refresh;
  refresh = function () {
    const out = hisRefresh.apply(this, arguments);
    try { paintMats(); } catch (e) {}
    return out;
  };

  Object.assign(window.noaheyeBridge, {
    priceInput,
    materials: () => mats(room()),
    setMaterials,
    setChoices,
    onChange(fn) {
      ears.add(fn);
      return () => ears.delete(fn);
    },
  });
})();

/* ===== the doors' wood in the render (12-12) =====
   His Render paints every cabinet in one warm white with a wood grain over
   it (RENDER, read again at each render). The doors' material the customer
   picks now colors it: white oak and walnut as woods, melamine a plain
   white, painted his own. Only the render; his plain drawing keeps its
   colors. A material the website adds that isn't one of these shows his. */
(function woods() {
  if (typeof RENDER !== "object" || !window.noaheyeBridge || !window.noaheyeBridge.materials) return;
  const HIS = { cab: RENDER.cab, cabTall: RENDER.cabTall, cabFront: RENDER.cabFront, cabLine: RENDER.cabLine };
  const WOOD = {
    oak: { cab: "#d2b384", cabTall: "#c9a979", cabFront: "#dbbd8e", cabLine: "#a8885c" },
    walnut: { cab: "#76513a", cabTall: "#6d4a34", cabFront: "#7e573d", cabLine: "#4d3324" },
    melamine: { cab: "#ecebe8", cabTall: "#e5e4e0", cabFront: "#f4f3f0", cabLine: "#d2d0cb" },
  };
  let was = null;
  function paint() {
    const d = window.noaheyeBridge.materials().doors;
    Object.assign(RENDER, WOOD[d] || HIS);
    if (d !== was && tab === "3d" && render3D) draw();
    was = d;
  }
  // after each save (a material picked, a room opened) and once now
  const hisSave = save;
  save = function () {
    const out = hisSave.apply(this, arguments);
    try { paint(); } catch (e) {}
    return out;
  };
  try { paint(); } catch (e) {}
  window.noaheyeBridge.paintWood = paint;
})();

/* ===== the homepage's live planner (12-12) =====
   The homepage shows this designer in a frame (components/Home/PlannerLive,
   ?embed=1: planner-embed.js keeps its storage in memory, planner-site.css
   shows the drawing alone) and drives it with these, under embed:
     show(json)        opens the homepage's kitchen, in 3D, rendered
     build(k)          shows only its first k cabinets (its build, one by one)
     count()           how many it has
     frame(pad)        where the drawing goes: {l, t, r, b} px kept clear of
                       the frame's edges (12-13: the frame is the whole
                       section and the words take its left or its top);
                       every view is fitted inside, now and after
     look(yaw, pitch)  the 3D camera turned to there, the room fitted in view
     settle()          the camera as his 3D opens, fitted
     turn(dx, dy)      his own orbit (12-13, the user: turning was "weird,
                       its not like in the 3d platform"): a drag of dx, dy px
                       turns and tilts it at his rates about the same point,
                       the distance kept (it was fitted again at each step,
                       so the room grew and shrank as it turned)
     zoom(f)           nearer or farther (a pinch), as his two fingers do
     view(t)           "top", "front" or "3d"
     walls(), wall(i)  the walls with something on them; one of them, front on
     style(s)          "gola" or "regular"
   Its colors are the homepage section's (planner-site.css, html.nb-embed;
   the render's background here). Nothing here saves an undo step: the
   homepage's kitchen is a showpiece. */
(function embedded() {
  if (!document.documentElement.classList.contains("nb-embed") || !window.noaheyeBridge) return;
  try { RENDER.canvas = (getComputedStyle(document.documentElement).getPropertyValue("--canvas") || "").trim() || RENDER.canvas; } catch (e) {}
  let all = [];
  let pad = { l: 0, t: 0, r: 0, b: 0 };
  let fitDist = 0; // the distance the room was last fitted at (a pinch stays near it)
  const box = () => {
    const p = room().points;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    p.forEach((q) => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
    return { p, x0, y0, x1, y1 };
  };
  const quiet = () => {
    closeSheet();
    selCab = null; selOp = null; selIsl = null; selDot = -1; gapShow = null;
  };
  const used = () => sidesOf(room()).filter((i) => cabsOf(room()).some((c) => c.wall === i) || opsOf(room()).some((o) => o.wall === i));
  // the part of the frame the drawing has
  const area = () => {
    const l = Math.min(pad.l, W * 0.8), t = Math.min(pad.t, H * 0.8);
    return { l, t, w: Math.max(40, W - l - Math.min(pad.r, W * 0.8)), h: Math.max(40, H - t - Math.min(pad.b, H * 0.8)) };
  };

  // his fit3D, into the area (the room's floor, walls and ceiling corners
  // projected, the distance and the shift on screen worked out again)
  function fit3() {
    if (tab !== "3d" || !cam3 || !(W > 40 && H > 40)) return;
    const { p, x0, y0, x1, y1 } = box();
    if (!p.length) return;
    const T = room().thick || 4.5, hc = room().ceiling || 96, corners = [];
    p.forEach((q) => { corners.push({ x: q.x, y: 0, z: q.y }, { x: q.x, y: hc, z: q.y }); });
    [[x0 - T, y0 - T], [x1 + T, y0 - T], [x0 - T, y1 + T], [x1 + T, y1 + T]].forEach(([x, z]) => corners.push({ x, y: -2, z }));
    const a = area();
    const m = Math.min(28, a.w * 0.05, a.h * 0.05);
    const L = a.l + m, R = a.l + a.w - m, Tp = a.t + m, B = a.t + a.h - m;
    const at = (ps) => {
      cam3.sx = (L + R) / 2 - W / 2 - (Math.min(...ps.map((q) => q.x)) + Math.max(...ps.map((q) => q.x))) / 2;
      cam3.sy = (Tp + B) / 2 - H / 2 - (Math.min(...ps.map((q) => q.y)) + Math.max(...ps.map((q) => q.y))) / 2;
    };
    for (let k = 0; k < 8; k++) {
      const ps = corners.map((P) => proj3D(cam3, P));
      if (ps.some((q) => q.z <= 1)) { cam3.dist *= 1.4; continue; }
      const bx = Math.max(1, Math.max(...ps.map((q) => q.x)) - Math.min(...ps.map((q) => q.x)));
      const by = Math.max(1, Math.max(...ps.map((q) => q.y)) - Math.min(...ps.map((q) => q.y)));
      const kk = Math.min((R - L) / bx, (B - Tp) / by);
      at(ps);
      if (Math.abs(kk - 1) < 0.01) break;
      cam3.dist = clamp(cam3.dist / kk, 40, 3000);
    }
    at(corners.map((P) => proj3D(cam3, P)));
    cam3.fitW = W; cam3.fitH = H; cam3.fitR = usedGL; cam3.auto = false;
    fitDist = cam3.dist;
  }
  // his fit() for the plan, into the area (room left for the lengths outside the walls)
  function fitTop() {
    const { p, x0, y0, x1, y1 } = box();
    if (!p.length) return;
    const a = area();
    const m = Math.min(56, a.w * 0.12, a.h * 0.12);
    const bw = Math.max(x1 - x0, 36), bh = Math.max(y1 - y0, 36);
    view.s = clamp(Math.min((a.w - 2 * m) / bw, (a.h - 2 * m) / bh), MIN_S, MAX_S);
    view.ox = a.l + a.w / 2 - ((x0 + x1) / 2) * view.s;
    view.oy = a.t + a.h / 2 - ((y0 + y1) / 2) * view.s;
  }
  // his wall view lays the wall out for the whole frame; its zoom (fz) puts
  // it in the area, the height on its right and the length under it clear
  function fitFront() {
    const r = room(), i = frontIndex();
    if (i < 0) return;
    const L = wallLen(r, i), Hc = r.ceiling;
    if (!(L > 0 && Hc > 0)) return;
    const fb = $("frontbar").offsetHeight || 90;
    const top = fb + 30, right = 92, left = W > 600 ? right : 44, bottom = 64;
    const s0 = Math.max(0.05, Math.min((W - left - right) / L, (H - top - bottom) / Hc));
    const x0f = left + ((W - left - right) - L * s0) / 2, y0f = top + ((H - top - bottom) - Hc * s0) / 2;
    const a = area();
    // under the floor: the widths and the wall's length badge (≥ 52px on a phone's short stage)
    const ml = 24, mr = Math.min(96, a.w * 0.2), mt = 28, mb = Math.min(64, Math.max(52, a.h * 0.16));
    const aw = a.w - ml - mr, ah = a.h - mt - mb;
    const sc = Math.max(0.02, Math.min(aw / L, ah / Hc));
    const z = sc / s0;
    fz = { z, px: a.l + ml + (aw - L * sc) / 2 - x0f * z, py: a.t + mt + (ah - Hc * sc) / 2 - y0f * z };
  }
  const refit = () => {
    if (tab === "3d") fit3();
    else if (tab === "top") fitTop();
    else if (tab === "front") fitFront();
  };

  function show(json) {
    window.noaheyeBridge.open(json);
    all = room().cabs.slice();
    quiet();
    setTab("3d");
    render3D = true; photo3D = false;
    paintModes();
    draw();
  }
  function build(k) {
    room().cabs = all.slice(0, Math.max(0, Math.min(all.length, Math.round(k))));
    draw();
  }
  function frame(next) {
    pad = { l: +next.l || 0, t: +next.t || 0, r: +next.r || 0, b: +next.b || 0 };
    refit();
    draw();
  }
  function look(yaw, pitch) {
    if (tab !== "3d" || !(W > 40 && H > 40)) return;
    const { p, x0, y0, x1, y1 } = box();
    if (!p.length) return;
    cam3 = { yaw, pitch, dist: Math.max(x1 - x0, y1 - y0, 60) * 2, tx: (x0 + x1) / 2, tz: (y0 + y1) / 2, ty: room().ceiling * 0.3, sx: 0, sy: 0, auto: false };
    fit3();
    draw();
  }
  function settle() {
    if (tab !== "3d") return;
    look(-0.55, 0.62);
  }
  function turn(dx, dy) {
    if (tab !== "3d" || !cam3) return;
    cam3.auto = false;
    cam3.yaw -= dx * 0.008;
    cam3.pitch = clamp(cam3.pitch + dy * 0.006, 0.08, 1.45);
    draw();
  }
  function zoom(f) {
    if (tab !== "3d" || !cam3 || !(f > 0)) return;
    cam3.auto = false;
    const base = fitDist || cam3.dist;
    cam3.dist = clamp(cam3.dist * f, Math.max(40, base * 0.45), Math.min(3000, base * 1.8));
    draw();
  }
  // (not "view": that's his plan's own camera)
  function setView(t) {
    if (!/^(top|front|3d)$/.test(t)) return;
    const keep = tab === "3d" ? null : cam3;
    quiet();
    setTab(t);
    sel = -1;
    if (t === "3d") {
      render3D = true; photo3D = false; paintModes();
      if (keep && keep.fitW === W && keep.fitH === H) cam3 = keep; else if (cam3) fit3(); else settle();
    }
    if (t === "top") fitTop();
    if (t === "front") { const u = used(); if (u.length) frontGo(u[0]); fitFront(); }
    draw();
  }
  function wall(i) {
    if (tab !== "front" || !used().includes(i)) return;
    frontGo(i);
    fitFront();
    draw();
  }
  function style(s) {
    room().style = s === "gola" ? "gola" : "regular";
    paintStyle();
    draw();
  }

  // his own resize redraws first; the fit follows it
  window.addEventListener("resize", () => requestAnimationFrame(() => { refit(); draw(); }));

  window.noaheyeBridge.embed = {
    show,
    build,
    count: () => all.length,
    frame,
    look,
    settle,
    turn,
    zoom,
    view: setView,
    walls: () => used().map((i) => ({ i, name: sideName(i, true) })),
    wall,
    current: () => (tab === "front" ? frontIndex() : -1),
    style,
    // where the 3D camera is (for the tests)
    camera: () => (cam3 ? { yaw: cam3.yaw, pitch: cam3.pitch, dist: cam3.dist, sx: cam3.sx, sy: cam3.sy } : null),
  };
})();
/* ===== a lost WebGL context (12-18) =====
   His 3D view draws with WebGL (glInit keeps the context in GLX) and never
   looks whether the browser took it back. Browsers do: a tab put away for a
   while, the computer asleep, the graphics driver resetting, or a page with
   too many 3D views (the oldest one goes). Then the room went blank and
   stayed blank (the user, 12-18: "the 3d build is not showing up" after
   leaving the site). Now, the moment it's lost, his flat 3D draws the room
   (GLX false is his own "no WebGL"); if the browser doesn't give the
   context back soon, a fresh canvas takes the old one's place (his code
   finds it by its id every time) and his WebGL is made again on it (GLX
   null); if the browser gives no WebGL at all, the flat 3D stays. Coming
   back to the tab, or to the page with Back, it's drawn again. */
(function keepGL() {
  if (!$("gl")) return;
  let wait = 0;
  const redraw = () => requestAnimationFrame(() => { try { draw(); } catch (e) {} });
  const fresh = () => {
    clearTimeout(wait);
    wait = 0;
    const old = $("gl");
    if (!old || !(GLX === false && old.getContext("webgl") && old.getContext("webgl").isContextLost())) return;
    const next = old.cloneNode(false);
    old.replaceWith(next);
    watch(next);
    GLX = null;
    redraw();
  };
  const soon = () => {
    clearTimeout(wait);
    wait = setTimeout(() => { if (document.visibilityState === "visible") fresh(); }, 400);
  };
  function watch(cvs) {
    cvs.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // so the browser may give it back
      if (cvs !== $("gl")) return;
      GLX = false;
      redraw();
      soon();
    });
    cvs.addEventListener("webglcontextrestored", () => {
      if (cvs !== $("gl")) return;
      clearTimeout(wait);
      GLX = null;
      redraw();
    });
  }
  watch($("gl"));
  // a context found lost without its event (seen after a long sleep), or
  // one lost while the tab was away: put right on coming back
  const back = () => {
    if (document.visibilityState !== "visible") return;
    if (GLX && GLX.gl && GLX.gl.isContextLost && GLX.gl.isContextLost()) GLX = false;
    if (GLX === false) fresh();
    redraw();
  };
  document.addEventListener("visibilitychange", back);
  window.addEventListener("pageshow", back);
})();
/* ===== end of the website bridge ===== */
