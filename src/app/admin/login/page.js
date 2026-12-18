import { redirect } from "next/navigation";
import LoginForm from "@/components/Admin/LoginForm";
import Logo from "@/components/UI/Logo";
import { isAdmin } from "@/lib/admin";
import { adminConfigured } from "@/lib/admin-session";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

// where to go once signed in: only somewhere in the admin
const nextOf = (v) => (typeof v === "string" && /^\/admin(\/|$|\?)/.test(v) && !v.startsWith("//") ? v : "/admin");

export default async function LoginPage({ searchParams }) {
  const next = nextOf((await searchParams)?.next);
  if (await isAdmin()) redirect(next);
  return (
    <main className="grid min-h-[100svh] place-items-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <Logo className="mx-auto h-[44px] w-auto text-bark [--logo-accent:#b08d5e]" title="Noaheye Woodworking" />
        <div className="mt-8 rounded-[22px] border border-line bg-paper px-6 pb-7 pt-6 shadow-[0_12px_40px_-24px_rgb(42_33_27/0.35)] 550:px-8">
          <p className="font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">Admin</p>
          <h1 className="mt-1.5 font-display text-[26px] font-bold leading-tight text-ink">Sign in</h1>
          <LoginForm next={next} configured={adminConfigured()} />
        </div>
      </div>
    </main>
  );
}
