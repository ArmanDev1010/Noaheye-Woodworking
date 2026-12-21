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
  // jobs he has finished, as the site says it (/projects, the homepage's
  // hero): 60 real jobs are in the photos he sent (12-20), so "60+"; the
  // Projects page shows a few of them. His to check.
  projectsDone: "60+",
  // Tigran's email, 12-05: "please use (747) 217-3060 everywhere on the
  // site" (the user, 12-06: do it). It was (626) 379-3238. Calls and
  // texts (his point 8: "add a text button next to the call button").
  phone: "7472173060",
  // his business email (the user, 12-21: "The email Tiko gave me already"):
  // in the business schema, and where requests go unless RECEIVER_EMAIL
  // says otherwise (lib/mail; sent only once DELIVER is on)
  email: "noaheyecorp@gmail.com",
  // the user, 12-04: "we serve Los Angeles and surrounding places" (the
  // shop's own address isn't known yet)
  area: "Los Angeles",
  // the user, 12-10: "https://www.instagram.com/noaheyecorp/" (his point 13)
  instagram: "https://www.instagram.com/noaheyecorp/",
  instagramHandle: "@noaheyecorp",
};

export const phoneDisplay = () => {
  const d = BUSINESS.phone;
  return d ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : null;
};

export const phoneHref = () => (BUSINESS.phone ? `tel:+1${BUSINESS.phone}` : null);

// A text to the same number. The message starts for them; iPhones read the
// body after "&", Android after "?", so both are given.
export const TEXT_START = "Hi Noaheye, I'd like to ask about custom cabinets.";
export const smsHref = (body = TEXT_START) =>
  BUSINESS.phone ? `sms:+1${BUSINESS.phone}${body ? `?&body=${encodeURIComponent(body)}` : ""}` : null;
