// The page's side edges, shared by the navbar and every section, so the
// words always line up under the logo.
//   EDGE:  from the window's edge to the navbar's capsule: 12 / 16px on a
//          phone and a tablet, 32px from 1080, 48px from 1440 (12-05, the
//          user: round 3's 300px was too much, 20px too little)
//   FRAME: the capsule's width, 1840px at most
//   WRAP:  FRAME with the logo's inset in it (16 / 24px), so the words sit
//          28px from the edge on a phone, 56px from 1080, 72px from 1440
// A section: <div className={EDGE}><div className={WRAP}>…</div></div>
export const EDGE = "px-3 550:px-4 1080:px-8 1440:px-12";
export const FRAME = "mx-auto w-full max-w-[1840px]";
export const WRAP = `${FRAME} px-4 700:px-6`;

// A section's space above and below (12-12, the user: "The spacing is too
// much between the sections lets have it like Vista"): Vista's 96 / 112px.
// Neighbours of the same color would double it, so the homepage's sections
// take turns (white, night, stone).
export const SECTION = "py-24 700:py-28";
