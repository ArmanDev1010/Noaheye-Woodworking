// Noaheye's facts, in one place. `null` means not confirmed yet: it stays
// off the page and out of the schema, never guessed (LeTara's rule).
export const BUSINESS = {
  // his Instagram's name: "Noaheye woodworking"; his logo: NOAHEYE over
  // WOODWORKING (data/logo.json)
  name: "Noaheye Woodworking",
  // Instagram's handle is noaheyecorp ("Noaheye Corp"?): ask
  legalName: null,
  description:
    "Custom cabinets for kitchens, closets, vanities, laundry rooms, TV walls and home offices, cut on our CNC and built in our Los Angeles shop. Free in-home measure.",
  // his own welcome page: "12 years experience"
  yearsExperience: 12,
  // Tigran's email, 12-05: "please use (747) 217-3060 everywhere on the
  // site" (the user, 12-06: do it). It was (626) 379-3238.
  phone: "7472173060",
  email: null,
  // the user, 12-04: "we serve Los Angeles and surrounding places" (the
  // shop's own address isn't known yet)
  area: "Los Angeles",
  instagram: "https://www.instagram.com/noaheyecorp",
};

export const phoneDisplay = () => {
  const d = BUSINESS.phone;
  return d ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : null;
};

export const phoneHref = () => (BUSINESS.phone ? `tel:+1${BUSINESS.phone}` : null);
