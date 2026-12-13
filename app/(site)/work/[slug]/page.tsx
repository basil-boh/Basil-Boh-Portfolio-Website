import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { projects } from "@/content/site";
import {
  blocksToMarkdown,
  getProject,
  projectSlug,
  sentence,
  titleCase,
} from "@/lib/content";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: projectSlug(p) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const found = getProject((await params).slug);
  return {
    title: found
      ? `${titleCase(found.project.title)} — Basil Boh`
      : "Not found",
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const found = getProject((await params).slug);
  if (!found) notFound();
  const { project: p, body } = found;

  return (
    <article className="sec intro">
      <div>
        <Link href="/" className="back">← Back</Link>
      </div>
      <div>
        <h1>{titleCase(p.title)}</h1>
        <p className="muted">
          {p.year} · {p.role} · {p.stack.join(", ")}
        </p>

        <p>{p.blurb}</p>

        {(p.repo || p.href || p.deck) && (
          <p>
            {[
              p.repo && (
                <a key="repo" href={p.repo}>
                  Source on GitHub
                </a>
              ),
              p.href && (
                <a key="live" href={p.href}>
                  Live site
                </a>
              ),
              p.deck && (
                <a key="deck" href={p.deck.src}>
                  Slides
                </a>
              ),
            ]
              .filter(Boolean)
              .flatMap((el, i) => (i ? [" · ", el] : [el]))}
          </p>
        )}

        {p.demo ? (
          <figure>
            <video
              src={p.demo.src}
              poster={p.demo.poster}
              controls
              muted
              playsInline
              width={p.demo.w}
              height={p.demo.h}
              style={{ maxHeight: 560 }}
            />
          </figure>
        ) : (
          p.cover && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.cover.src}
                alt={p.cover.alt}
                width={p.cover.w}
                height={p.cover.h}
              />
            </figure>
          )
        )}

        {body.length > 0 && (
          <div
            dangerouslySetInnerHTML={{
              __html: marked.parse(blocksToMarkdown(body)) as string,
            }}
          />
        )}

        {p.shots && p.shots.length > 0 && (
          <>
            <h3>Screenshots</h3>
            {p.shots.map((s) => (
              <figure key={s.src}>
                <a href={s.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.src}
                    alt={s.alt}
                    width={s.w}
                    height={s.h}
                    loading="lazy"
                  />
                </a>
                <figcaption>{sentence(s.caption)}</figcaption>
              </figure>
            ))}
          </>
        )}
      </div>
    </article>
  );
}
