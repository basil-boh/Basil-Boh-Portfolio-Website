import { cookies } from "next/headers";
import { JetBrains_Mono } from "next/font/google";
import Terminal from "@/components/terminal/Terminal";
import ModeShell from "@/components/ModeShell";
import SiteChrome from "@/components/SiteChrome";
import SimpleHome from "@/components/SimpleHome";
import { getNote, getNotesBySection } from "@/lib/notes";
import { MODE_COOKIE } from "@/lib/mode";
import "@/components/terminal/terminal.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono" });

// Terminal mode is the default; the plain site shows once a visitor has switched to it.
export default async function Home() {
  const mode = (await cookies()).get(MODE_COOKIE)?.value === "simple" ? "simple" : "terminal";
  // Section order, each note once (under its home section), so `read <n>` matches the `notes` listing.
  const seen = new Set<string>();
  const notes = getNotesBySection()
    .flatMap((g) => g.notes.filter((n) => n.sections[0] === g.section))
    .filter((n) => !seen.has(n.slug) && seen.add(n.slug))
    .map((meta) => ({ ...meta, body: getNote(meta.slug)!.content }));
  return (
    <ModeShell
      initial={mode}
      terminal={
        <div className={mono.variable}>
          <Terminal notes={notes} />
        </div>
      }
      simple={
        <SiteChrome>
          <SimpleHome />
        </SiteChrome>
      }
    />
  );
}
