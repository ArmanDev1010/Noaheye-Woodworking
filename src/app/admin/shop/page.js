import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import ShopEditor from "@/components/Admin/ShopEditor";
import { isAdmin } from "@/lib/admin";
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
  try {
    saved = await readShop();
    versions = await listVersions("shop");
  } catch (error) {
    console.error("[admin/shop] couldn't read the saved shop", error);
    problem = "The saved shop couldn't be read (the database didn't answer). These are the starting pieces: don't save over yours until it's back.";
  }
  return (
    <AdminShell active="shop">
      <ShopEditor initial={saved.shop} savedAt={saved.savedAt} starting={starting} versions={versions} store={storeKind()} problem={problem} />
    </AdminShell>
  );
}
