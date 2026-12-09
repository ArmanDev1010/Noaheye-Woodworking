import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import PricesEditor from "@/components/Admin/PricesEditor";
import { SAMPLE_KITCHEN } from "@/data/sampleKitchen";
import { isAdmin } from "@/lib/admin";
import { readPrices } from "@/lib/prices";
import { DEFAULT_PRICES } from "@/lib/pricing/defaults";
import { listVersions, storeKind } from "@/lib/store";

export const metadata = { title: "Prices" };
export const dynamic = "force-dynamic";

// The planner's price list, to change (Tigran's email, point 14: "change
// prices"). The rates reach this page only once he's signed in.
export default async function PricesPage() {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/prices");
  let saved = { prices: DEFAULT_PRICES, savedAt: null };
  let versions = [];
  let problem = null;
  try {
    saved = await readPrices();
    versions = await listVersions("prices");
  } catch (error) {
    console.error("[admin/prices] couldn't read the saved prices", error);
    problem = "The saved prices couldn't be read (the database didn't answer). These are the starting estimates: don't save over your prices until it's back.";
  }
  return (
    <AdminShell active="prices">
      <PricesEditor
        initial={saved.prices}
        savedAt={saved.savedAt}
        starting={DEFAULT_PRICES}
        versions={versions}
        sample={SAMPLE_KITCHEN}
        store={storeKind()}
        problem={problem}
      />
    </AdminShell>
  );
}
