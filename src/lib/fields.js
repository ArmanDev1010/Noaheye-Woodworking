// The forms' rules, shared by the forms and the API route (so the server
// turns away exactly what the forms do).

export const digitsOf = (v) => String(v ?? "").replace(/\D/g, "");

// "8185550123" -> "(818) 555-0123", as it's typed; a pasted +1 is dropped.
export function shapePhone(raw) {
  let d = digitsOf(raw);
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export const formatPhone = (digits) => shapePhone(digits);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// a California ZIP code (90001 to 96162)
export function isCaZip(v) {
  const m = /^(\d{5})(-\d{4})?$/.exec(String(v ?? "").trim());
  if (!m) return false;
  const n = Number(m[1]);
  return n >= 90001 && n <= 96162;
}

export const BEST_TIMES = [
  { value: "morning", label: "Morning", hint: "9 to noon" },
  { value: "afternoon", label: "Afternoon", hint: "noon to 5" },
  { value: "evening", label: "Evening", hint: "5 to 8 p.m." },
  { value: "anytime", label: "Anytime", hint: "during the day" },
];

// The questions' ZIP alone (12-16: no city asked; the server names the
// town from it, lib/zip-towns).
export function checkZip(values) {
  return isCaZip(values.zip) ? {} : { zip: "Please enter a California ZIP code." };
}

// Where the project is: a city and a California ZIP (the 3D planner's send).
export function checkPlace(values) {
  const errors = {};
  if (!String(values.city ?? "").trim()) errors.city = "Please enter your city.";
  if (!isCaZip(values.zip)) errors.zip = "Please enter a California ZIP code.";
  return errors;
}

// How to reach them: a name, a 10-digit phone, an email.
export function checkContact(values) {
  const errors = {};
  if (!String(values.name ?? "").trim()) errors.name = "Please enter your name.";
  const d = digitsOf(values.phone);
  if (d.length !== 10 || /^[01]/.test(d)) errors.phone = "Please enter a 10-digit phone number.";
  if (!EMAIL.test(String(values.email ?? "").trim())) errors.email = "Please enter a valid email.";
  return errors;
}
