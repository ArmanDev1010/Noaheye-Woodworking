import { redirect } from "next/navigation";
import AdminHome from "@/components/Admin/AdminHome";
import AdminShell from "@/components/Admin/AdminShell";
import { SAMPLE_KITCHEN } from "@/data/sampleKitchen";
import { isAdmin } from "@/lib/admin";
import { STATUSES } from "@/lib/lead-fields";
import { listLeads } from "@/lib/lead-store";
import { readPrices } from "@/lib/prices";
import { estimate, money } from "@/lib/pricing/estimate";
import { readProjects } from "@/lib/projects";
import { readShop } from "@/lib/shop";
import { dollars, fromPrice } from "@/lib/shop/fields";
import { SHOP_PIECES } from "@/data/shop";
import { storeKind } from "@/lib/store";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

// The admin's first page: what can be changed, with what each holds now.
export default async function AdminHomePage() {
  if (!(await isAdmin())) redirect("/admin/login");
  let leads = null;
  let projects = null;
  let prices = null;
  let shop = null;
  let problem = null;
  try {
    const rows = await listLeads();
    leads = {
      total: rows.length,
      counts: Object.fromEntries(STATUSES.map((s) => [s.id, rows.filter((r) => r.status === s.id).length])),
      latest: rows[0] ? { name: rows[0].name, at: rows[0].createdAt } : null,
    };
  } catch (error) {
    console.error("[admin] couldn't read the leads", error);
  }
  try {
    const [p, q, s] = await Promise.all([readProjects(), readPrices(), readShop()]);
    const offered = SHOP_PIECES.filter((x) => s.shop.pieces[x.slug]?.on !== false);
    const lows = offered.map((x) => fromPrice(s.shop, x.slug)).filter((n) => n != null);
    shop = {
      pieces: SHOP_PIECES.map((x) => ({ slug: x.slug, name: x.name, on: s.shop.pieces[x.slug]?.on !== false })),
      offered: offered.length,
      from: lows.length ? dollars(Math.min(...lows)) : null,
      savedAt: s.savedAt,
    };
    projects = {
      shown: p.projects.filter((x) => x.published && x.photos.length).length,
      hidden: p.projects.filter((x) => !x.published).length,
      toCheck: p.projects.filter((x) => x.check).length,
      covers: p.projects.filter((x) => x.published && x.photos.length).map((x) => ({ src: x.photos[0].src })),
      savedAt: p.savedAt,
    };
    const P = q.prices;
    const box = P.boxes.find((m) => m.id === P.defaults.box);
    const doors = P.fronts.find((m) => m.id === P.defaults.doors);
    const e = estimate({ items: SAMPLE_KITCHEN.items, box: P.defaults.box, doors: P.defaults.doors, style: "regular" }, P);
    prices = {
      materials: P.boxes.filter((m) => m.on).length + P.fronts.filter((m) => m.on).length,
      sample: e.count
        ? {
            title: SAMPLE_KITCHEN.title,
            low: money(e.low),
            high: money(e.high),
            with: [box && `${box.name} boxes`, doors && `${doors.name} doors`].filter(Boolean).join(", ").toLowerCase().replace(/^./, (c) => c.toUpperCase()),
          }
        : null,
      savedAt: q.savedAt,
    };
  } catch (error) {
    console.error("[admin] couldn't read what's saved", error);
    problem = "What's saved couldn't be read just now (the database didn't answer). Each part still opens; check there before saving.";
  }
  return (
    <AdminShell active="home">
      <AdminHome leads={leads} projects={projects} prices={prices} shop={shop} store={storeKind()} problem={problem} />
    </AdminShell>
  );
}
