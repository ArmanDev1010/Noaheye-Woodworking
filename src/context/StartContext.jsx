"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const StartContext = createContext(null);

// The "Start your project" dialog and the phone menu: whether each is
// open, and the one place that locks the page's scroll while either is
// (LeTara's rule: a second lock elsewhere fights this one).
// `openStart({ room })` opens the dialog with that room picked (the
// navbar's Services); `{ path: "questions" }` opens it on the questions
// instead of the choice (the hero's "Plan my cabinets" did until 12-06; it
// opens the choice now, the user: "it would open the 2 options").
//
// Even locked, an iPhone scrolls the page under the dialog to bring a field
// above its keyboard and leaves it there; once no field has focus, the page
// goes back to where it was (LeTara's fix).
export function StartProvider({ children }) {
  const [start, setStart] = useState(null); // null, or { room, path, at }
  const [menuOpen, setMenuOpen] = useState(false);
  // the shop's bag (Shop/BagDialog: null, or { at, added: the line just
  // added }), locked here too, and the saved pieces' (Shop/SavedDialog,
  // both from the navbar)
  const [bag, setBag] = useState(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const openBag = useCallback((added = null) => {
    setMenuOpen(false);
    setSavedOpen(false);
    setBag({ at: Date.now(), added });
  }, []);
  const closeBag = useCallback(() => setBag(null), []);

  const openStart = useCallback((preset = {}) => {
    setMenuOpen(false);
    setStart({ room: preset.room ?? null, path: preset.path ?? null, at: Date.now() });
  }, []);
  const closeStart = useCallback(() => setStart(null), []);

  // A piece of their own (the user's idea, 12-23: a few questions about one
  // piece, not a room, then we call): every way to it calls this, so they
  // all go to the same place: the shop hero's and the wide banner's "Design
  // your custom piece", the tile's "Get my price", a piece's "Custom" size
  // and its "Tell us what you need" (the user: "as if you would click on the
  // design your custom piece"). It opens the form (Shop/CustomDialog: null,
  // or { at, piece, name, wood, size }): a piece's page brings that piece,
  // its finish and the size picked, so it opens on the size.
  const [custom, setCustom] = useState(null);
  const openCustom = useCallback((preset = {}) => {
    setMenuOpen(false);
    setBag(null);
    setSavedOpen(false);
    setCustom({ at: Date.now(), piece: preset.piece ?? null, name: preset.name ?? null, wood: preset.wood ?? null, size: preset.size ?? null });
  }, []);
  const closeCustom = useCallback(() => setCustom(null), []);

  const locked = start !== null || menuOpen || bag !== null || savedOpen || custom !== null;
  useEffect(() => {
    if (!locked) return;
    const y = window.scrollY;
    let timer;
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.activeElement?.matches("input, textarea, select")) return;
        if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
      }, 350);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("focusout", settle);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusout", settle);
      document.body.style.overflow = "";
    };
  }, [locked]);

  const value = useMemo(
    () => ({ start, openStart, closeStart, custom, openCustom, closeCustom, menuOpen, setMenuOpen, bag, openBag, closeBag, savedOpen, setSavedOpen }),
    [start, openStart, closeStart, custom, openCustom, closeCustom, menuOpen, bag, openBag, closeBag, savedOpen],
  );
  return <StartContext.Provider value={value}>{children}</StartContext.Provider>;
}

export function useStartDialog() {
  const ctx = useContext(StartContext);
  if (!ctx) throw new Error("useStartDialog must be used inside StartProvider");
  return ctx;
}
