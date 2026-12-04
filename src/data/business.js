// Noaheye's facts, in one place. `null` means not confirmed yet: it stays
// off the page and out of the schema, never guessed (LeTara's rule).
export const BUSINESS = {
  // His emails sign "Noaheye Woodworking"; his own page writes the name
  // "NoahEye" over "WOODWORKING" (the wordmark here).
  name: "Noaheye Woodworking",
  wordmark: "NoahEye",
  wordmarkSub: "Woodworking",
  // Instagram's handle is noaheyecorp ("Noaheye Corp"?): ask
  legalName: null,
  description:
    "Custom cabinets for kitchens, vanities, closets, laundry rooms, TV walls and offices. Design yours in 3D, then we measure for free and build it in our own CNC shop.",
  // his own welcome page: "12 years experience"
  yearsExperience: 12,
  // ten digits, e.g. "6263793238" (his cell texted Arman from that number;
  // confirm it's the one for customers before it goes on the page)
  phone: null,
  email: null,
  // where he works (Los Angeles?): ask
  area: null,
  instagram: "https://www.instagram.com/noaheyecorp",
  instagramHandle: "@noaheyecorp",
};

export const phoneDisplay = () => {
  const d = BUSINESS.phone;
  return d ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : null;
};

export const phoneHref = () => (BUSINESS.phone ? `tel:+1${BUSINESS.phone}` : null);
