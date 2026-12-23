// The shop's bag (12-23, the shop as a store; the user: "feel like a
// e-commerce store"): the pieces a visitor means to order, each as it was
// picked (its page's address without the count: ?size=22&color=walnut) and
// how many. Kept in this browser only, as the saved pieces are (lib/saved);
// every tab sees a change. The same piece picked the same way is one line
// with its count added up. Sent as one order (Shop/BagDialog); nothing is
// charged online.

import { useSyncExternalStore } from "react";
import { QTY_MAX } from "@/lib/shop/fields";

const KEY = "noaheye-bag-v1";
const MOST = 12; // lines
const EMPTY = [];
const subs = new Set();
let cache = null;

const valid = (x) => x && typeof x.id === "string" && typeof x.query === "string" && Number.isInteger(x.qty) && x.qty >= 1;
export const lineKey = (id, query) => `${id}?${query}`;
// a page's query without its count: the line's picks
export const picksQuery = (query) => {
  const q = new URLSearchParams(query);
  q.delete("qty");
  return q.toString();
};

function read() {
  if (cache) return cache;
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(list) ? list.filter(valid).map((x) => ({ ...x, qty: Math.min(QTY_MAX, x.qty) })) : EMPTY;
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

// [{ key, id, query, qty, at }], the newest first; none before the page is in the browser
export const useBag = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const bagCount = (list) => list.reduce((n, x) => n + x.qty, 0);

// adds a piece as picked: { added, qty } (qty the line's count now; at most
// QTY_MAX of one line, MOST lines)
export function addToBag(id, query, qty = 1) {
  const picks = picksQuery(query);
  const key = lineKey(id, picks);
  const list = read();
  const had = list.find((x) => x.key === key);
  const now = Math.min(QTY_MAX, (had?.qty ?? 0) + qty);
  if (!had && list.length >= MOST) return { added: 0, qty: 0, full: true };
  write([{ key, id, query: picks, qty: now, at: Date.now() }, ...list.filter((x) => x.key !== key)]);
  return { added: now - (had?.qty ?? 0), qty: now, full: false };
}

export function setBagQty(key, qty) {
  const n = Math.max(1, Math.min(QTY_MAX, qty));
  write(read().map((x) => (x.key === key ? { ...x, qty: n } : x)));
}

export function removeFromBag(key) {
  write(read().filter((x) => x.key !== key));
}

export function emptyBag() {
  write([]);
}
