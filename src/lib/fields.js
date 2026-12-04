// The request form's rules, shared by the form and the API route (so the
// server turns away exactly what the form does).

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
const ZIP = /^\d{5}(-\d{4})?$/;

// What are we building (optional): the six builds, then "Other".
export const PROJECTS = ["Kitchen", "Vanity", "Closet", "Laundry", "TV wall", "Office", "Other"];

export const BEST_TIMES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "anytime", label: "Anytime" },
];

// The fields' problems, by field (empty when all's well).
export function check(values) {
  const errors = {};
  if (!String(values.name ?? "").trim()) errors.name = "Please enter your name.";
  const d = digitsOf(values.phone);
  if (d.length !== 10 || /^[01]/.test(d)) errors.phone = "Please enter a 10-digit phone number.";
  if (!EMAIL.test(String(values.email ?? "").trim())) errors.email = "Please enter a valid email.";
  if (!ZIP.test(String(values.zip ?? "").trim())) errors.zip = "Please enter your 5-digit ZIP code.";
  return errors;
}

// the order the form's fields come in, to find the first one to fix
export const FIELD_ORDER = ["name", "phone", "email", "zip"];
