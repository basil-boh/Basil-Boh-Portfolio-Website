import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { getNote, getNoteSlugs, getNotesBySection, sectionSlug } from "@/lib/notes";
import { noteDate } from "@/lib/content";

export function generateStaticParams() {
  return getNoteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const note = getNote((await params).slug);
  return {
    title: note ? `${note.meta.title} — Basil Boh` : "Not found",
    description: note?.meta.excerpt,
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const home = note.meta.sections[0];
  const siblings = getNotesBySection().find((g) => g.section === home)?.notes ?? [];
  const i = siblings.findIndex((n) => n.slug === slug);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];

  return (
    <article className="sec intro">
      <nav className="side-nav" aria-label={home}>
        <Link href="/notes" className="back">
          ← All notes
        </Link>
        <div className="side-label">
          <Link href={`/notes#${sectionSlug(home)}`}>{home}</Link>
        </div>
        <ul>
          {siblings.map((n) => (
            <li key={n.slug}>
              {n.slug === slug ? (
                <span className="current" aria-current="page">
                  {n.title}
                </span>
              ) : (
                <Link href={`/notes/${n.slug}`}>{n.title}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="prose">
        <h1>{note.meta.title}</h1>
        <p className="muted">
          {noteDate(note.meta.date)} · {note.meta.readingTime} read
          {note.meta.sections.length > 1 && <> · also in {note.meta.sections.slice(1).join(", ")}</>}
        </p>
        <div dangerouslySetInnerHTML={{ __html: marked.parse(note.content) as string }} />
        {(prev || next) && (
          <nav className="pager" aria-label="More in this section">
            <span>{prev && <Link href={`/notes/${prev.slug}`}>← {prev.title}</Link>}</span>
            <span>{next && <Link href={`/notes/${next.slug}`}>{next.title} →</Link>}</span>
          </nav>
        )}
      </div>
    </article>
  );
}
