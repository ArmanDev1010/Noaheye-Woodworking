// The admin's sign-in: one password (ADMIN_PASSWORD, set on the server;
// Tigran's), and once it's given a cookie that says so for two weeks,
// signed with a key made from the password (or ADMIN_SECRET if set), so
// changing the password signs everyone out. Web Crypto only, so the
// middleware (which guards /admin) and the routes share it.

export const COOKIE = "nh_admin";
const DAYS = 14;
const enc = new TextEncoder();

export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

const secret = () => process.env.ADMIN_SECRET || `pw:${process.env.ADMIN_PASSWORD || ""}`;
const key = () =>
  crypto.subtle.importKey("raw", enc.encode(`noaheye-admin|${secret()}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

const toB64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const fromB64u = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

// → { value, maxAge } for the cookie
export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + DAYS * 86400;
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(`v1.${exp}`));
  return { value: `v1.${exp}.${toB64u(sig)}`, maxAge: DAYS * 86400 };
}

export async function verifySession(token) {
  if (!adminConfigured() || typeof token !== "string" || token.length > 200) return false;
  const [v, exp, sig] = token.split(".");
  if (v !== "v1" || !/^\d{1,12}$/.test(exp || "") || Number(exp) < Date.now() / 1000 || !sig) return false;
  try {
    return await crypto.subtle.verify("HMAC", await key(), fromB64u(sig), enc.encode(`v1.${exp}`));
  } catch {
    return false;
  }
}

// the password typed against ADMIN_PASSWORD, in constant time
export async function passwordMatches(input) {
  const want = process.env.ADMIN_PASSWORD;
  if (!want || typeof input !== "string" || input.length > 500) return false;
  const hash = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  const [a, b] = await Promise.all([hash(input), hash(want)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export const cookieOptions = (req, maxAge) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: req.nextUrl.protocol === "https:",
  path: "/",
  maxAge,
});
