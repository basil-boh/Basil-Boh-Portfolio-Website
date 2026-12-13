import ProjectList from "./ProjectList";
import Link from "next/link";
import {
  site,
  about,
  projects,
  experience,
  hackathons,
  education,
} from "@/content/site";
import { getNotesBySection } from "@/lib/notes";
import {
  firstSentence,
  period,
  projectSlug,
  result,
  titleCase,
} from "@/lib/content";

const link = (label: string) =>
  site.socials.find((s) => s.label === label)!.href;
const upper = (s: string) =>
  (s.charAt(0).toUpperCase() + s.slice(1)).replace(/\bai\b/g, "AI");

/** The plain, single-column version of the home page. */
const featuredProjects = [
  "HDB RESALE PRICE MODEL",
  "MNIST DIGIT CNN",
  "PORTFOLIO RISK ANALYTICS",
  "ETL PIPELINE",
];

export default function SimpleHome() {
  const noteGroups = getNotesBySection();
  // Featured projects lead, in this order; everything else follows as listed in content/site.ts.
  const featured = featuredProjects
    .map((t) => projects.find((p) => p.title === t))
    .filter((p): p is (typeof projects)[number] => Boolean(p));
  const orderedProjects = [...featured, ...projects.filter((p) => !featured.includes(p))];
  const [lede, ...rest] = about.body;

  return (
    <>
      <section className="sec intro home">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="photo"
            src={site.photo}
            alt="Basil Boh"
            width={200}
            height={200}
          />
          <h1>Basil Boh</h1>
          <div className="muted">Backend engineer, Singapore</div>
        </div>
        <div>
          <p className="lede">{lede}</p>
          {rest.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <ul className="contact">
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <a href={link("GITHUB")}>GitHub</a>
            </li>
            <li>
              <a href={link("LINKEDIN")}>LinkedIn</a>
            </li>
          </ul>
        </div>
      </section>

      <section className="sec">
        <h2>Projects</h2>
        <div>
          <ProjectList
            items={orderedProjects.map((p) => ({
              id: String(p.id),
              href: `/work/${projectSlug(p)}`,
              title: titleCase(p.title),
              year: String(p.year),
              meta: `${p.role} · ${p.stack.slice(0, 3).join(", ")}`,
              desc: firstSentence(p.blurb),
            }))}
          />
        </div>
      </section>

      <section className="sec">
        <h2>Experience</h2>
        <ul className="list">
          {experience.map((e) => (
            <li key={e.org + e.role} className="exp">
              {e.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="logo"
                  src={e.logo.src}
                  alt={e.logo.alt}
                  width={e.logo.w}
                  height={e.logo.h}
                />
              ) : (
                <span className="logo logo-blank" aria-hidden="true">
                  {titleCase(e.org).charAt(0)}
                </span>
              )}
              <div>
                <div className="row">
                  <span className="title">{titleCase(e.org)}</span>
                  <span className="muted">{period(e.period)}</span>
                </div>
                <div className="meta">{e.role}</div>
                {e.points.length > 0 && (
                  <ul className="points">
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="sec">
        <h2>Hackathons</h2>
        <div>
          <div className="results">
            {hackathons.map((h) => {
              const p = projects.find(
                (x) => x.title.toLowerCase() === h.project.toLowerCase(),
              );
              return [
                <span
                  key={`${h.id}-r`}
                  className={`badge ${h.isWin ? "win" : "other"}`}
                >
                  {upper(result(h.result))}
                </span>,
                <span key={`${h.id}-w`}>
                  <span className="title">{titleCase(h.event)}</span>
                  <span className="muted">
                    {" · "}
                    {p ? (
                      <Link className="muted" href={`/work/${projectSlug(p)}`}>
                        {h.project}
                      </Link>
                    ) : (
                      h.project
                    )}
                  </span>
                </span>,
                <span key={`${h.id}-d`} className="when">
                  {period(h.date)}
                </span>,
              ];
            })}
          </div>
        </div>
      </section>

      <section className="sec">
        <h2>Education</h2>
        <ul className="list">
          {education.map((e) => (
            <li key={e.org}>
              <div className="row">
                <span className="title">{titleCase(e.org)}</span>
                <span className="muted">{period(e.period)}</span>
              </div>
              <div className="meta">{e.qualification}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="sec">
        <h2>Notes</h2>
        <div>
          {noteGroups.map((g) => (
            <details key={g.slug} className="note-cat">
              <summary>
                <span>{g.section}</span>
                <span className="muted">{g.notes.length}</span>
              </summary>
              <ul>
                {g.notes.map((n) => (
                  <li key={n.slug}>
                    <Link href={`/notes/${n.slug}`}>{n.title}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <p className="more">
            <Link href="/notes">All notes →</Link>
          </p>
        </div>
      </section>
    </>
  );
}
