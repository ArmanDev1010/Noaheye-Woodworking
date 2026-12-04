import Navbar from "@/components/Navbar";
import StartDialog from "@/components/Start/StartDialog";
import { StartProvider } from "@/context/StartContext";
import { JsonLd, buildBusinessSchema } from "@/lib/seo";

// Every page of the site: the navbar and the "Start your project" dialog
// (mounted once, here). No footer for now (round 3, the user: wipe the
// rest and keep only what's important while the design is settled).
export default function SiteLayout({ children }) {
  return (
    <StartProvider>
      <Navbar />
      <main>{children}</main>
      <StartDialog />
      <JsonLd data={buildBusinessSchema()} />
    </StartProvider>
  );
}
