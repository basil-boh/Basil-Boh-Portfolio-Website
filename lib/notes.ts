import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content/notes");

/** Note sections, in the order they're shown. A note's frontmatter `sections` must use these names. */
export const SECTIONS = [
  "Data structures & algorithms",
  "Backend & distributed systems",
  "Compression",
  "Programming languages & runtimes",
  "AI, ML & LLMs",
  "Operating systems & concurrency",
  "Security & cryptography",
  "System design",
  "Essays",
] as const;

export type Section = (typeof SECTIONS)[number];

export type NoteMeta = {
  slug: string;
  id: string;
  title: string;
  date: string;
  readingTime: string;
  tags: string[];
  excerpt: string;
  /** First entry is the note's home section; the rest are cross-listings. */
  sections: Section[];
  /** Position within its section(s); lower comes first. */
  order: number;
};

export const sectionSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function readFile(slug: string): { meta: NoteMeta; content: string } | null {
  const fp = path.join(DIR, `${slug}.mdx`);
  if (!fs.existsSync(fp)) return null;
  const { data, content } = matter(fs.readFileSync(fp, "utf8"));
  const words = content.split(/\s+/).filter(Boolean).length;
  const raw: string[] = Array.isArray(data.sections) ? data.sections : data.section ? [data.section] : ["Essays"];
  const sections = raw.filter((s): s is Section => (SECTIONS as readonly string[]).includes(s));
  return {
    meta: {
      slug,
      id: data.id ?? "",
      title: data.title ?? slug,
      date: data.date ?? "",
      readingTime: data.readingTime ?? `${Math.max(1, Math.round(words / 220))} min`,
      tags: data.tags ?? [],
      excerpt: data.excerpt ?? "",
      sections: sections.length ? sections : ["Essays"],
      order: typeof data.order === "number" ? data.order : 999,
    },
    content,
  };
}

export function getNoteSlugs(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

/** All note metadata, newest first (date is "YYYY.MM"). */
export function getAllNotes(): NoteMeta[] {
  return getNoteSlugs()
    .map((s) => readFile(s)!.meta)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Notes grouped by section, in SECTIONS order. Cross-listed notes appear in each of their sections. */
export function getNotesBySection(): { section: Section; slug: string; notes: NoteMeta[] }[] {
  const all = getAllNotes();
  return SECTIONS.map((section) => ({
    section,
    slug: sectionSlug(section),
    notes: all
      .filter((n) => n.sections.includes(section))
      .sort((a, b) => a.order - b.order || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
  })).filter((g) => g.notes.length > 0);
}

export function getNote(slug: string) {
  return readFile(slug);
}
