import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import LeadView from "@/components/Admin/LeadView";
import { isAdmin } from "@/lib/admin";
import { isLeadId } from "@/lib/lead-fields";
import { listLeads, readLead } from "@/lib/lead-store";

export const metadata = { title: "Lead" };
export const dynamic = "force-dynamic";

// One lead: what the request email's link opens (12-11).
export default async function LeadPage({ params }) {
  const { id } = await params;
  if (!(await isAdmin())) redirect(`/admin/login?next=${encodeURIComponent(`/admin/leads/${id}`)}`);
  let lead = null;
  let others = [];
  let problem = null;
  try {
    lead = isLeadId(id) ? await readLead(id) : null;
    // other requests from the same phone number
    if (lead?.phone) others = (await listLeads()).filter((r) => r.id !== lead.id && r.phone === lead.phone).slice(0, 8);
  } catch (error) {
    console.error("[admin/leads] couldn't read a lead", error);
    problem = "This lead couldn't be read just now (the database didn't answer). Try again in a moment.";
  }
  return (
    <AdminShell active="leads">
      {lead ? (
        <LeadView lead={lead} others={others} />
      ) : (
        <div className="mx-auto max-w-[520px] py-12 text-center">
          <h1 className="font-display text-[26px] font-bold text-ink">{problem ? "Not available right now" : "This lead isn't here"}</h1>
          <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{problem ?? "It may have been deleted, or the link is cut short."}</p>
          <Link href="/admin/leads" className="btn btn-bark btn-sm mt-6">
            All leads
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
