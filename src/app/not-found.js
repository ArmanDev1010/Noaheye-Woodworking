import Link from "next/link";
import Navbar from "@/components/Navbar";
import StartDialog from "@/components/Start/StartDialog";
import Logo from "@/components/UI/Logo";
import { StartProvider } from "@/context/StartContext";

export const metadata = { title: "Being built" };

// A page that isn't there, and the pages not built yet (the navbar's
// Projects, round 3): the saw, a line, the way home.
export default function NotFound() {
  return (
    <StartProvider>
      <Navbar />
      <main className="grid min-h-[calc(100*var(--svh))] place-items-center px-4 pb-16 pt-[120px]">
        <div className="text-center">
          <Logo mark className="pointer-events-none mx-auto h-24 w-24 animate-[spin_9s_linear_infinite] text-bark/80 motion-reduce:animate-[spin_30s_linear_infinite]" />
          <p className="pointer-events-none mt-8 font-display text-[11.5px] font-semibold uppercase tracking-[0.24em] text-oak-deep">On the workbench</p>
          <h1 className="pointer-events-none mt-3 font-display text-[32px] font-bold leading-tight text-ink 550:text-[40px]">This page is still being built.</h1>
          <p className="pointer-events-none mx-auto mt-3 max-w-[28em] text-[16.5px] text-muted">Come back soon, or start your project now.</p>
          <Link href="/" className="btn btn-bark mt-8">
            Back home
          </Link>
        </div>
      </main>
      <StartDialog />
    </StartProvider>
  );
}
