import { projects, type Project } from "@/content/site";
import { projectBodies, type Block } from "@/content/details";

export type { Block };

/** URL-safe slug from a human title. Deterministic, no stored slugs needed. */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const projectSlug = (p: Project) => slugify(p.title);

export function getProject(slug: string) {
  const i = projects.findIndex((p) => projectSlug(p) === slug);
  if (i === -1) return null;
  return {
    project: projects[i],
    body: projectBodies[projects[i].id] ?? [],
    prev: projects[i - 1] ?? null,
    next: projects[i + 1] ?? null,
  };
}

/* ---- turning the ALL-CAPS content into normal text ---- */

const KEEP_UPPER = new Set(["AI", "NUS", "HDB", "MNIST", "CNN", "ETL", "RAG", "LLM", "SG", "FX", "SGX"]);
const SPECIAL: Record<string, string> = {
  SPATIALREHAB: "SpatialRehab",
  GRABMAPS: "GrabMaps",
  "SUB-MS": "Sub-ms",
  HACKSPRINT: "HackSprint",
  JPMORGAN: "JPMorgan",
  JPMORGANCHASE: "JPMorganChase",
};
const SMALL = new Set(["of", "and", "at", "the", "for"]);

/** "NUS HACK&ROLL" -> "NUS Hack&Roll" */
export function titleCase(s: string): string {
  return s
    .split(" ")
    .map((w, i) => {
      if (SPECIAL[w]) return SPECIAL[w];
      if (i > 0 && SMALL.has(w.toLowerCase())) return w.toLowerCase();
      const bare = w.replace(/[^A-Za-z]/g, "");
      if (KEEP_UPPER.has(bare)) return w;
      return w.toLowerCase().replace(/(^|[&@(-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
    })
    .join(" ");
}

/** "AUG 2026 — NOW" -> "Aug 2026 – now" */
export function period(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g, (m) => m[0].toUpperCase() + m.slice(1))
    .replace("—", "–");
}

/** "1ST / 126" -> "1st of 126", "2ND PLACE" -> "2nd place" */
export function result(s: string): string {
  return s.toLowerCase().replace(" / ", " of ");
}

/** "THE VERDICT — TRIPWIRES" -> "The verdict — tripwires" */
export function sentence(s: string): string {
  const t = s.toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** "2026.04" -> "Apr 2026" */
export function noteDate(s: string): string {
  const [y, m] = s.split(".");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return m ? `${months[Number(m) - 1]} ${y}` : s;
}

export function firstSentence(s: string): string {
  return s.split(/(?<=[.!?])\s/)[0];
}

export function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.t) {
        case "h":
          return `### ${b.text}`;
        case "p":
          return b.text;
        case "ul":
          return b.items.map((i) => `- ${i}`).join("\n");
        case "code":
          return "```\n" + b.code + "\n```";
        case "quote":
          return `> ${b.text}`;
      }
    })
    .join("\n\n");
}
