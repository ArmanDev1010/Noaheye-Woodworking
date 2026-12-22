import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import ShopEditor from "@/components/Admin/ShopEditor";
import { isAdmin } from "@/lib/admin";
import { readProjects } from "@/lib/projects";
import { SERVICES } from "@/lib/projects/fields";
import { readShop, startingShop } from "@/lib/shop";
import { listVersions, storeKind } from "@/lib/store";

export const metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

// The shop's pieces, to change (12-22, with the shop: Tigran's point 6; since
// the user's review the same day, every piece is his to add and edit).
export default async function ShopAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/shop");
  const starting = startingShop();
  let saved = { shop: starting, savedAt: null };
  let versions = [];
  let problem = null;
  let projects = [];
  try {
    saved = await readShop();
    versions = await listVersions("shop");
    // the website's projects, to pick a piece's "Similar things we've built" from
    projects = (await readProjects()).projects.map((p) => ({
      id: p.id,
      title: p.title || "Untitled project",
      cover: p.photos[0]?.src ?? null,
      meta: [p.services.map((s) => SERVICES.find((x) => x.slug === s)?.one).filter(Boolean).join(" & "), p.place].filter(Boolean).join(", "),
      shown: Boolean(p.published && p.photos.length),
    }));
  } catch (error) {
    console.error("[admin/shop] couldn't read the saved shop", error);
    problem = "The saved shop couldn't be read (the database didn't answer). These are the starting pieces: don't save over yours until it's back.";
  }
  return (
    <AdminShell active="shop">
      <ShopEditor initial={saved.shop} savedAt={saved.savedAt} starting={starting} versions={versions} store={storeKind()} problem={problem} projects={projects} />
    </AdminShell>
  );
}
