// The pieces a visitor saved for later (the user's review of 12-22, point 5:
// "a heart to the navbar. So people if they like a furniture they can save
// for later"): kept in this browser only (no account), each piece once, with
// what was picked for it as its page's address says it (?size=22&color=
// walnut&doors=slab&qty=1), the newest first. The navbar's heart counts them
// and lists them (Shop/SavedDialog); a heart on each card and on each piece's
// page saves or lets go. Every tab sees a change (the storage event).

import { useSyncExternalStore } from "react";

const KEY = "noaheye-saved-v1";
const MOST = 40;
const EMPTY = [];
const subs = new Set();
let cache = null;

const valid = (x) => x && typeof x.id === "string" && typeof x.query === "string";

function read() {
  if (cache) return cache;
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(list) ? list.filter(valid) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(list) {
  cache = list.slice(0, MOST);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // private mode or full: kept for this page only
  }
  subs.forEach((f) => f());
}

function subscribe(f) {
  subs.add(f);
  const onStorage = (e) => {
    if (e.key !== KEY) return;
    cache = null;
    f();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

// [{ id, query, at }], newest first; none before the page is in the browser
export const useSaved = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const savedOf = (list, id) => list.find((x) => x.id === id) ?? null;

export function save(id, query) {
  write([{ id, query, at: Date.now() }, ...read().filter((x) => x.id !== id)]);
}

export function unsave(id) {
  write(read().filter((x) => x.id !== id));
}

// a saved piece follows what's picked on its page
export function follow(id, query) {
  const list = read();
  const at = list.findIndex((x) => x.id === id);
  if (at < 0 || list[at].query === query) return;
  write(list.map((x, i) => (i === at ? { ...x, query } : x)));
}
