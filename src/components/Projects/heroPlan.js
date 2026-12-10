// What a job's page shows at its top (Projects/ProjectPhotos ProjectHero):
// its first photos side by side (from 700px) or one over another (a
// phone), as many as come closest to the band's shape, at most three side
// by side and two stacked. The band is about 1.9 times as wide as it's
// tall from 700px, 0.62 on a phone: one landscape photo fills a wide band,
// three portrait ones do, two landscape ones stacked fill a phone. When
// even the best is far off (a lone 9:16 photo on a wide band, a lone
// landscape one on a phone), the cover is shown whole in a frame over a
// blurred copy of itself instead of being cut down. The rest of the photos
// follow lower on the page. Used by the page (where the rest start) and the
// hero, so both agree.
const WIDE = 1.9;
const PHONE = 0.62;
const FAR = 0.55; // how far off (log of the shapes' ratio) before framing
const NEAR = 0.05; // one more photo only when it's clearly closer

function fit(photos, target, most, along) {
  let best = null;
  for (let k = 1; k <= Math.min(most, photos.length); k++) {
    const s = photos.slice(0, k);
    const a = along === "row" ? s.reduce((t, p) => t + p.w / p.h, 0) : 1 / s.reduce((t, p) => t + p.h / p.w, 0);
    const off = Math.log(a / target);
    if (!best || Math.abs(off) < Math.abs(best.off) - NEAR) best = { k, off };
  }
  if (!best) return { k: 0, framed: false };
  // too tall for the wide band, too wide for the phone's: framed
  const framed = along === "row" ? best.off < -FAR : best.off > FAR;
  return framed ? { k: 1, framed: true } : { k: best.k, framed: false };
}

export function heroPlan(photos) {
  return { wide: fit(photos, WIDE, 3, "row"), phone: fit(photos, PHONE, 2, "col") };
}
