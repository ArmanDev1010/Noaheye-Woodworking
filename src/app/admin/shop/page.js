import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import ShopEditor from "@/components/Admin/ShopEditor";
import { isAdmin } from "@/lib/admin";
import { readShop } from "@/lib/shop";
import { DEFAULT_SHOP } from "@/lib/shop/fields";
import { listVersions, storeKind } from "@/lib/store";

export const metadata = { title: "Shop prices" };
export const dynamic = "force-dynamic";

// The shop's prices, to change (12-22, with the shop: Tigran's point 6).
export default async function ShopPricesPage() {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/shop");
  let saved = { shop: DEFAULT_SHOP, savedAt: null };
  let versions = [];
  let problem = null;
  try {
    saved = await readShop();
    versions = await listVersions("shop");
  } catch (error) {
    console.error("[admin/shop] couldn't read the saved prices", error);
    problem = "The saved prices couldn't be read (the database didn't answer). These are the starting prices: don't save over yours until it's back.";
  }
  return (
    <AdminShell active="shop">
      <ShopEditor initial={saved.shop} savedAt={saved.savedAt} starting={DEFAULT_SHOP} versions={versions} store={storeKind()} problem={problem} />
    </AdminShell>
  );
}
