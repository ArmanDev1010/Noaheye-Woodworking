import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin";
import { saveProjects } from "@/lib/projects";
import { checkProjects } from "@/lib/projects/fields";
import { listVersions, NoStore, readVersion } from "@/lib/store";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

// GET ?version=12: an earlier save, to load into the editor and save again
export async function GET(req) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("version"));
  const value = await readVersion("projects", id);
  if (!value) return NextResponse.json({ error: "That version isn't there anymore." }, { status: 404 });
  return NextResponse.json({ projects: checkProjects(value).projects }, { headers: NO_STORE });
}

// PUT { projects }: saves the list; the website shows it from then on
export async function PUT(req) {
  const denied = await guardAdmin(req, { change: true });
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  try {
    const saved = await saveProjects(body?.projects);
    if (saved.errors) return NextResponse.json({ error: "Some projects need fixing.", errors: saved.errors }, { status: 400 });
    return NextResponse.json({ ...saved, versions: await listVersions("projects") }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof NoStore) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("[admin/projects] save failed", error);
    return NextResponse.json({ error: "The projects couldn't be saved. Try again in a moment." }, { status: 500 });
  }
}
