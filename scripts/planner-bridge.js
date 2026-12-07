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
     open(json)       opens a design file the website emailed (design.json)
     startOver()      the designer's own "erase drawing" (Undo brings it back)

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
      const homes = [[hint, hint.parentNode, hint.nextSibling], [caption, caption && caption.parentNode, caption && caption.nextSibling]];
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
/* ===== end of the website bridge ===== */
