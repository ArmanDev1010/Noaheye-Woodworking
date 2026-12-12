/* ===== the homepage's copy of the designer (12-12) =====
   Put at the top of the page by scripts/import-planner.mjs, before the
   designer's own script. Only with ?embed=1 (the homepage's live planner,
   components/Home/PlannerLive): the page is marked (planner-site.css then
   hides everything but the drawing) and its storage is kept in memory, so
   the homepage's kitchen never takes the place of the room a visitor drew
   at /design (same site, same localStorage key). */
(function () {
  if (!/[?&]embed=1(&|$)/.test(location.search)) return;
  document.documentElement.classList.add("nb-embed");
  var mem = Object.create(null);
  var store = {
    getItem: function (k) { return k in mem ? mem[k] : null; },
    setItem: function (k, v) { mem[k] = String(v); },
    removeItem: function (k) { delete mem[k]; },
    clear: function () { mem = Object.create(null); },
    key: function (i) { return Object.keys(mem)[i] || null; },
    get length() { return Object.keys(mem).length; },
  };
  try {
    Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return store; } });
  } catch (e) {}
})();
