// Tigran's admin: signed in only (middleware.js, lib/admin), never indexed.
// /admin lists what can be changed (Projects, Prices); requests and the rest
// of his email's point 14 join it later.
export const metadata = {
  title: { default: "Admin | Noaheye", template: "%s | Noaheye admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <div className="min-h-[100svh] bg-stone">{children}</div>;
}
