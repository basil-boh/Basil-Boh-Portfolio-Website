import type { Metadata } from "next";
import Link from "next/link";
import { getNotesBySection } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Notes — Basil Boh",
  description: "Notes on data structures, distributed systems, runtimes, operating systems and system design.",
};

export default function NotesIndex() {
  const groups = getNotesBySection();

  return (
    <article className="sec intro">
      <nav className="side-nav" aria-label="Sections">
        <Link href="/" className="back">
          ← Home
        </Link>
        <ul>
          {groups.map((g) => (
            <li key={g.slug}>
              <a href={`#${g.slug}`}>{g.section}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        <h1>Notes</h1>
        <p className="muted">
          Things I've learned and wanted to understand properly, each with a diagram and a bit of code.
        </p>
        {groups.map((g) => (
          <section key={g.slug} id={g.slug} className="note-group">
            <h2>{g.section}</h2>
            <ul className="list">
              {g.notes.map((n) => (
                <li key={n.slug}>
                  <Link className="title" href={`/notes/${n.slug}`}>
                    {n.title}
                  </Link>
                  <div className="desc">{n.excerpt}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
