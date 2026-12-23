import { fmt } from "@/lib/shop/fields";

// A piece of their own (12-23; the user: "the couple of questions but this
// time its not entire rooms… but rather pieces. So they answer a few
// questions so we get a rough idea and we call them", then "Ok now lets
// work the shop form, just be creative"). What the form asks
// (Shop/CustomDialog) and the server takes (app/api/request, kind
// "custom"): which piece, its wood, the room it goes in and its size (or
// sized when we talk). The answers make one sentence, the shop banner's:
// "A walnut bench for the entryway, 60 inches long." Safe in the browser.

// `type` its drawing (Shop/pieceShapes), its usual size in inches, and how
// the sentence measures it: by its width or its height (`say`), in a word.
// The ids of the shop's own pieces are their addresses (lib/shop/defaults),
// so a piece's "Custom" size opens the form on it.
export const PIECES = [
  { id: "nightstand", name: "Nightstand", noun: "nightstand", type: "nightstand", W: 22, D: 17, H: 25, say: "W", word: "wide" },
  { id: "dresser", name: "Dresser", noun: "dresser", type: "dresser", W: 60, D: 19, H: 32, say: "W", word: "wide" },
  { id: "desk", name: "Desk", noun: "desk", type: "desk", W: 54, D: 24, H: 30, say: "W", word: "wide" },
  { id: "bookcase", name: "Bookcase", noun: "bookcase", type: "bookcase", W: 36, D: 13, H: 72, say: "H", word: "tall" },
  { id: "media-console", name: "Media console", noun: "media console", type: "console", W: 72, D: 18, H: 22, say: "W", word: "wide" },
  { id: "sideboard", name: "Sideboard", noun: "sideboard", type: "sideboard", W: 66, D: 18, H: 34, say: "W", word: "wide" },
  { id: "bar-cabinet", name: "Bar cabinet", noun: "bar cabinet", type: "bar", W: 36, D: 18, H: 64, say: "H", word: "tall" },
  { id: "bench", name: "Bench", noun: "bench", type: "bench", W: 60, D: 16, H: 18, say: "W", word: "long" },
  { id: "coffee-table", name: "Coffee table", noun: "coffee table", type: "table", W: 48, D: 24, H: 16, say: "W", word: "long" },
  { id: "shoe-cabinet", name: "Shoe cabinet", noun: "shoe cabinet", type: "cabinet", W: 40, D: 14, H: 36, say: "W", word: "wide" },
  { id: "vanity", name: "Vanity", noun: "vanity", type: "vanity", W: 48, D: 21, H: 20, say: "W", word: "wide" },
  { id: "other", name: "Something else", noun: "piece", type: "other", W: 36, D: 18, H: 30, say: "W", word: "wide" },
];

// the woods and paints (the shop's four, a color, or not sure yet); `word`
// as the sentence says it ("A walnut bench"; not sure: "A custom bench")
export const FINISHES = [
  { id: "oak", name: "White oak", word: "white oak", line: "Light, a fine grain" },
  { id: "walnut", name: "Walnut", word: "walnut", line: "Dark and warm" },
  { id: "black", name: "Black oak", word: "black oak", line: "Its grain still shows" },
  { id: "white", name: "Painted white", word: "painted white", line: "Any white" },
  { id: "painted", name: "Painted a color", word: "painted", line: "Any color you pick" },
  { id: "unsure", name: "Not sure yet", word: "custom", line: "We help you choose" },
];

// where it goes ("for the bedroom"; somewhere else: "for the home")
export const PLACES = [
  { id: "bedroom", name: "Bedroom", word: "bedroom" },
  { id: "living", name: "Living room", word: "living room" },
  { id: "dining", name: "Dining room", word: "dining room" },
  { id: "entryway", name: "Entryway", word: "entryway" },
  { id: "office", name: "Office", word: "office" },
  { id: "bathroom", name: "Bathroom", word: "bathroom" },
  { id: "kitchen", name: "Kitchen", word: "kitchen" },
  { id: "kids", name: "Kids' room", word: "kids' room" },
  { id: "other", name: "Somewhere else", word: "home" },
];

// inches each way, and how long "something else" may be said
export const LIMITS = { W: [10, 144], D: [8, 36], H: [10, 108], other: 60 };
export const DIMS = [
  { key: "W", name: "Width", hint: "Side to side" },
  { key: "D", name: "Depth", hint: "Front to back" },
  { key: "H", name: "Height", hint: "Floor to top" },
];

export const pieceOf = (id) => PIECES.find((p) => p.id === id) ?? null;
export const finishOf = (id) => FINISHES.find((f) => f.id === id) ?? null;
export const placeOf = (id) => PLACES.find((r) => r.id === id) ?? null;

// a typed size, to the quarter inch, or null
export function inches(v) {
  const n = Number(String(v ?? "").trim().replace(/[″"]|in(ches)?$/i, ""));
  return Number.isFinite(n) && String(v ?? "").trim() !== "" ? Math.round(n * 4) / 4 : null;
}

// a size that's out of bounds → what to say, per dimension
export function checkSize(size) {
  const errors = {};
  for (const { key, name } of DIMS) {
    const v = inches(size?.[key]);
    const [lo, hi] = LIMITS[key];
    if (v == null) errors[key] = `${name}: type it in inches.`;
    else if (v < lo || v > hi) errors[key] = `${name}: between ${lo} and ${hi} inches.`;
  }
  return errors;
}

// what "something else" is called, as they wrote it
export const otherOf = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, LIMITS.other);

// what they typed, as the sentence's noun: "A window seat." reads "window
// seat" ("A walnut window seat…"); its first letter small, as it starts
// their line, unless it came after an article (the Murphy bed) or is a
// word in capitals (TV)
const nounOf = (v) => {
  const t = otherOf(v).replace(/[.!?]+$/, "");
  const bare = t.replace(/^(a|an|the|one|some)\s+/i, "");
  return bare !== t || /^[A-Z]{2}/.test(bare) ? bare : bare.charAt(0).toLowerCase() + bare.slice(1);
};

// the sentence's four blanks (null where not answered) and, once all are,
// the sentence. `size` { W, D, H } or null (sized when we talk).
export function sentenceOf({ piece, other, wood, room, size, sized }) {
  const p = pieceOf(piece);
  const noun = p ? (p.id === "other" ? nounOf(other) || null : p.noun) : null;
  const words = {
    wood: finishOf(wood)?.word ?? null,
    piece: noun,
    room: placeOf(room)?.word ?? null,
    size: !sized ? null : size && p ? `${fmt(inches(size[p.say]))} inches ${p.word}` : "sized when we talk",
  };
  const done = Object.values(words).every(Boolean);
  return { words, text: done ? `A ${words.wood} ${words.piece} for the ${words.room}, ${words.size}.` : null };
}

// A request for one, as the server takes it: the answers checked, in words
// for the lead and the email → { errors, custom }
export function checkCustom(body) {
  const errors = {};
  const p = pieceOf(body?.piece);
  const other = p?.id === "other" ? otherOf(body?.other) : "";
  if (!p) errors.piece = "Pick a piece.";
  else if (p.id === "other" && !other) errors.other = "Say what it is.";
  const f = finishOf(body?.wood);
  if (!f) errors.wood = "Pick a wood or paint.";
  const r = placeOf(body?.room);
  if (!r) errors.room = "Pick a room.";
  let size = null;
  if (body?.size != null) {
    const bad = checkSize(body.size);
    if (Object.keys(bad).length) Object.assign(errors, bad);
    else size = { W: inches(body.size.W), D: inches(body.size.D), H: inches(body.size.H) };
  }
  if (Object.keys(errors).length) return { errors, custom: null };
  const { text } = sentenceOf({ piece: p.id, other, wood: f.id, room: r.id, size, sized: true });
  return {
    errors,
    custom: {
      piece: p.id,
      pieceName: p.id === "other" ? other : p.name,
      wood: f.id,
      woodName: f.name,
      room: r.id,
      roomName: r.name,
      size,
      sentence: text,
    },
  };
}

// a size in words: "60 W × 16 D × 18 H in"
export const sizeWords = (s) => (s ? `${fmt(s.W)} W \u00d7 ${fmt(s.D)} D \u00d7 ${fmt(s.H)} H in` : "Not sure yet: sized when you talk");
