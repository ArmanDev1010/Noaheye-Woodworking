import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import LeadsList from "@/components/Admin/LeadsList";
import { isAdmin } from "@/lib/admin";
import { listLeads } from "@/lib/lead-store";
import { storeKind } from "@/lib/store";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

// Every request from the website (Tigran's email, point 14; lib/lead-store).
export default async function LeadsPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/leads");
  const status = (await searchParams)?.status;
  let rows = [];
  let problem = null;
  try {
    rows = await listLeads();
  } catch (error) {
    console.error("[admin/leads] couldn't read the leads", error);
    problem = "The leads couldn't be read just now (the database didn't answer). Try again in a moment; requests still come by email.";
  }
  return (
    <AdminShell active="leads">
      <LeadsList rows={rows} store={storeKind()} problem={problem} initialStatus={typeof status === "string" ? status : "all"} />
    </AdminShell>
  );
}
