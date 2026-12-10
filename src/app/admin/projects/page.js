import { redirect } from "next/navigation";
import AdminShell from "@/components/Admin/AdminShell";
import ProjectsEditor from "@/components/Admin/ProjectsEditor";
import { SEED_PROJECTS } from "@/data/projects";
import { isAdmin } from "@/lib/admin";
import { readProjects } from "@/lib/projects";
import { listVersions, storeKind } from "@/lib/store";

export const metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

// The website's projects, to change (Tigran's email, point 14: "add job
// photos"; the user, 12-10: "a section in the admin panel where he would be
// able to make those changes himself").
export default async function ProjectsAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/projects");
  let saved = { projects: SEED_PROJECTS, savedAt: null };
  let versions = [];
  let problem = null;
  try {
    saved = await readProjects();
    versions = await listVersions("projects");
  } catch (error) {
    console.error("[admin/projects] couldn't read the saved projects", error);
    problem = "The saved projects couldn't be read (the database didn't answer). These are the ones the website started with: don't save over yours until it's back.";
  }
  return (
    <AdminShell active="projects">
      <ProjectsEditor initial={saved.projects} savedAt={saved.savedAt} starting={SEED_PROJECTS} versions={versions} store={storeKind()} problem={problem} />
    </AdminShell>
  );
}
