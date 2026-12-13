import type { ReactNode } from "react";
import { site, about, projects, experience, education, hackathons, type Project } from "@/content/site";
import { projectBodies } from "@/content/details";
import { blocksToMarkdown, projectSlug, titleCase } from "@/lib/content";
import type { NoteMeta } from "@/lib/notes";
import { BANNER, BANNER_SMALL } from "./banner";
import { Linkify, Markdown } from "./text";
import { setMode } from "@/lib/mode";

// Lowercase for the terminal look, but keep acronyms like AI readable.
const ACRONYMS = /\b(ai|llm|rag|api|sgx|nus|fx)(s?)\b/g;
function lc(text: string): string {
  return text.toLowerCase().replace(ACRONYMS, (_, w: string, plural: string) => w.toUpperCase() + plural);
}


export type Note = NoteMeta & { body: string };

export type Ctx = {
  args: string[];
  cwd: string[];
  setCwd: (cwd: string[]) => void;
  run: (line: string) => void;
  clear: () => void;
  history: string[];
  notes: Note[];
};

type Command = {
  desc: string;
  hidden?: boolean;
  /** What tab completes in the argument position. */
  complete?: "path" | "project" | "note" | "command";
  exec: (ctx: Ctx) => ReactNode;
};

export const HOST = "basil-boh";

/* ------------------------------------------------------------------ */
/* small output atoms                                                  */
/* ------------------------------------------------------------------ */

/** A command name you can click instead of type. */
export function Run({ cmd, ctx, children }: { cmd: string; ctx: Pick<Ctx, "run">; children?: ReactNode }) {
  return (
    <button type="button" className="run" onClick={() => ctx.run(cmd)}>
      {children ?? cmd}
    </button>
  );
}

function Hint({ ctx, cmds }: { ctx: Ctx; cmds: string[] }) {
  return (
    <div className="c-dim">
      {"Try "}
      {cmds.map((c, i) => (
        <span key={c}>
          {i > 0 && (i === cmds.length - 1 ? " or " : ", ")}'<Run cmd={c} ctx={ctx} />'
        </span>
      ))}
      .
    </div>
  );
}

const err = (msg: string) => <div className="c-err">{msg}</div>;
const pad = (s: string, n: number) => s.padEnd(n, " ");
const two = (n: number) => String(n).padStart(2, "0");

function openUrl(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

const social = (label: string) => site.socials.find((s) => s.label === label)!;

/* ------------------------------------------------------------------ */
/* lookups                                                             */
/* ------------------------------------------------------------------ */

/** Accepts a slug, a list number ("3" / "03") or a prefix that is unambiguous. */
function pick<T>(items: T[], key: (t: T) => string, q: string | undefined): T | null | "ambiguous" {
  if (!q) return null;
  const s = q.toLowerCase().replace(/\.md$/, "");
  if (/^\d+$/.test(s)) return items[Number(s) - 1] ?? null;
  const exact = items.find((t) => key(t) === s);
  if (exact) return exact;
  const hits = items.filter((t) => key(t).startsWith(s));
  return hits.length === 1 ? hits[0] : hits.length > 1 ? "ambiguous" : null;
}

/* ------------------------------------------------------------------ */
/* views                                                               */
/* ------------------------------------------------------------------ */

export function BannerView({ ctx }: { ctx: Pick<Ctx, "run"> }) {
  return (
    <div>
      <pre className="banner banner-lg">{BANNER}</pre>
      <pre className="banner banner-sm">{BANNER_SMALL}</pre>
      <br />
      <div>
        {lc(site.name)} — {lc(site.role)} · {lc(site.location)}
      </div>
      <br />
      <div>
        Type '<Run cmd="help" ctx={ctx} />' to see the list of available commands.
      </div>
      <div>
        Type '<Run cmd="summary" ctx={ctx} />' to display my summary.
      </div>
      <div>
        Type '<Run cmd="exit" ctx={ctx} />' to go back to the normal site.
      </div>
    </div>
  );
}

function ProjectView({ p, ctx }: { p: Project; ctx: Ctx }) {
  const i = projects.indexOf(p);
  const next = projects[i + 1];
  const body = projectBodies[p.id] ?? [];
  const w = Math.max(...p.metrics.map((m) => m.value.length));
  return (
    <div className="out">
      <div>
        <span className="c-accent b">{p.title}</span>
        <span className="c-dim">
          {"  ·  "}
          {p.year} · {p.role}
        </span>
      </div>
      <br />
      <div>{p.blurb}</div>
      <br />
      {p.metrics.map((m) => (
        <div key={m.label}>
          {"  "}
          <span className="c-ok b">{pad(m.value, w)}</span>
          {"  "}
          <span className="c-dim">{lc(m.label)}</span>
        </div>
      ))}
      <br />
      <div>
        <span className="c-dim">stack </span> {p.stack.join(" · ")}
      </div>
      {p.repo && (
        <div>
          <span className="c-dim">repo  </span> <Linkify text={p.repo} />
        </div>
      )}
      {p.href && (
        <div>
          <span className="c-dim">live  </span> <Linkify text={p.href} />
        </div>
      )}
      {p.deck && (
        <div>
          <span className="c-dim">deck  </span>{" "}
          <a href={p.deck.src} target="_blank" rel="noreferrer">
            {p.deck.title}
          </a>
        </div>
      )}
      {p.demo && (
        <div>
          <span className="c-dim">demo  </span>{" "}
          <a href={p.demo.src} target="_blank" rel="noreferrer">
            {lc(p.demo.caption)}
          </a>
        </div>
      )}
      {p.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="shot" src={p.cover.src} alt={p.cover.alt} width={p.cover.w} height={p.cover.h} loading="lazy" />
      )}
      {body.length > 0 && (
        <>
          <br />
          <Markdown src={blocksToMarkdown(body)} />
        </>
      )}
      {p.shots && p.shots.length > 0 && (
        <>
          <br />
          <div className="c-dim">screenshots ({p.shots.length}) — click to open full size</div>
          <div className="thumbs">
            {p.shots.map((s) => (
              <a key={s.src} href={s.src} target="_blank" rel="noreferrer" title={s.caption}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" />
              </a>
            ))}
          </div>
        </>
      )}
      <br />
      <div className="c-dim">
        {next ? (
          <>
            next → <Run cmd={`project ${projectSlug(next)}`} ctx={ctx} />
          </>
        ) : (
          <>
            back to <Run cmd="projects" ctx={ctx} />
          </>
        )}
      </div>
    </div>
  );
}

function NoteView({ n, ctx }: { n: Note; ctx: Ctx }) {
  const i = ctx.notes.indexOf(n);
  const next = ctx.notes[i + 1];
  return (
    <div className="out">
      <div className="c-accent b"># {n.title}</div>
      <div className="c-dim">
        {n.sections.join(" · ")} · {n.readingTime} read
      </div>
      <br />
      <Markdown src={n.body} />
      <br />
      <div className="c-dim">
        {next ? (
          <>
            next → <Run cmd={`read ${next.slug}`} ctx={ctx} />
          </>
        ) : (
          <>
            back to <Run cmd="notes" ctx={ctx} />
          </>
        )}
      </div>
    </div>
  );
}

function ProjectList({ ctx }: { ctx: Ctx }) {
  const w = Math.max(...projects.map((p) => projectSlug(p).length));
  return (
    <div className="out">
      {projects.map((p, i) => (
        <div key={p.id} className="li">
          <span className="li-main" style={{ minWidth: `${w + 6}ch` }}>
            <span className="c-dim">{two(i + 1)}</span>
            {"  "}
            <Run cmd={`project ${projectSlug(p)}`} ctx={ctx}>
              {projectSlug(p)}
            </Run>
          </span>
          <span className="li-meta">
            <span className="c-dim">{p.year}</span>
            {"  "}
            {p.metrics[0].value} <span className="c-dim">{lc(p.metrics[0].label)}</span>
          </span>
        </div>
      ))}
      <br />
      <div className="c-dim">Type 'project &lt;name|number&gt;' for details — or click one.</div>
    </div>
  );
}

function NoteList({ ctx }: { ctx: Ctx }) {
  // ctx.notes is already in section order; group consecutive runs by home section.
  const groups: { section: string; items: { n: Note; i: number }[] }[] = [];
  ctx.notes.forEach((n, i) => {
    const sec = n.sections[0];
    if (groups.at(-1)?.section !== sec) groups.push({ section: sec, items: [] });
    groups.at(-1)!.items.push({ n, i });
  });
  return (
    <div className="out">
      {groups.map((g, gi) => (
        <div key={g.section}>
          {gi > 0 && <br />}
          <div className="c-accent b">## {g.section}</div>
          {g.items.map(({ n, i }) => (
            <div key={n.slug} className="li">
              <span className="c-dim">{two(i + 1)}</span>{"  "}
              <Run cmd={`read ${n.slug}`} ctx={ctx}>
                {n.title}
              </Run>
              {n.sections.length > 1 && <span className="c-dim"> (also: {n.sections.slice(1).join(", ")})</span>}
            </div>
          ))}
        </div>
      ))}
      <br />
      <div className="c-dim">Type 'read &lt;name|number&gt;' to read one — or click it.</div>
    </div>
  );
}

function ExperienceView() {
  return (
    <div className="out">
      {experience.map((e, i) => (
        <div key={e.org}>
          {i > 0 && <br />}
          <div>
            <span className="c-accent b">{e.org}</span> <span className="c-dim">—</span> {e.role}
          </div>
          <div className="c-dim">
            {[e.period, e.location].filter(Boolean).join(" · ")}
          </div>
          {e.points.map((pt) => (
            <div key={pt}>
              {"  • "}
              {pt}
            </div>
          ))}
          {e.metrics && (
            <div>
              {"  "}
              {e.metrics.map((m, j) => (
                <span key={m.label}>
                  {j > 0 && <span className="c-dim"> · </span>}
                  <span className="c-ok b">{m.value}</span> <span className="c-dim">{lc(m.label)}</span>
                </span>
              ))}
            </div>
          )}
          {e.stack.length > 0 && (
            <div className="c-dim">
              {"  "}stack: {e.stack.join(", ")}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function HackathonView({ ctx }: { ctx: Ctx }) {
  return (
    <div className="out">
      {hackathons.map((h, i) => {
        const p = projects.find((pr) => pr.title.toLowerCase() === h.project.toLowerCase());
        return (
          <div key={h.id}>
            {i > 0 && <br />}
            <div>
              <span className={h.isWin ? "c-ok b" : "c-warn b"}>[{h.result}]</span>{" "}
              <span className="c-accent b">{h.event}</span> <span className="c-dim">—</span>{" "}
              {p ? (
                <Run cmd={`project ${projectSlug(p)}`} ctx={ctx}>
                  {h.project}
                </Run>
              ) : (
                h.project
              )}
            </div>
            <div className="c-dim">
              {h.date} · {h.location}
            </div>
            <div>{h.desc}</div>
            <div className="c-dim">stack: {h.stack.join(", ")}</div>
            {h.href && <Linkify text={h.href} />}
          </div>
        );
      })}
    </div>
  );
}

function EducationView() {
  return (
    <div className="out">
      {education.map((e, i) => (
        <div key={e.org}>
          {i > 0 && <br />}
          <div className="c-accent b">{e.org}</div>
          <div>
            {e.qualification} <span className="c-dim">· {e.period}</span>
          </div>
          <div>{e.detail}</div>
        </div>
      ))}
    </div>
  );
}

function AboutView({ ctx }: { ctx: Ctx }) {
  return (
    <div className="out">
      <div className="c-accent b">{about.heading}</div>
      <br />
      {about.body.map((p) => (
        <div key={p} style={{ marginBottom: "0.75em" }}>
          {p}
        </div>
      ))}
      <div>More about me:</div>
      <div>
        '<Run cmd="summary" ctx={ctx} />' — the short version.
      </div>
      <div>
        '<Run cmd="experience" ctx={ctx} />' — where I've worked.
      </div>
      <div>
        '<Run cmd="skills" ctx={ctx} />' — what I'm good at.
      </div>
    </div>
  );
}

const cap = titleCase;

function SummaryView({ ctx }: { ctx: Ctx }) {
  const wins = hackathons.filter((h) => h.isWin);
  const next = experience.filter((e) => e.incoming);
  const last = experience.find((e) => !e.incoming)!;
  return (
    <div className="out">
      <div>
        <span className="c-accent b">{site.name}</span> <span className="c-dim">—</span> {site.role}
      </div>
      <div className="c-dim">
        {site.location} · {lc(site.status)}
      </div>
      <br />
      <div>{site.tagline}</div>
      <br />
      <div className="rows">
        {next.length > 0 && (
          <>
            <span className="c-dim">next</span>
            <span>
              {[...next]
                .reverse()
                .map((e) => `${cap(e.org)} (${cap(e.period)})`)
                .join(" → ")}
            </span>
          </>
        )}
        <span className="c-dim">last</span>
        <span>
          {last.role} @ {cap(last.org)}
        </span>
        <span className="c-dim">study</span>
        <span>
          {education[0].qualification} @ NUS, {education[0].period.split("— ")[1]}
        </span>
        <span className="c-dim">wins</span>
        <span>{wins.map((h) => `${h.result} ${cap(h.event)}`).join(" · ")}</span>
        <span className="c-dim">focus</span>
        <span>{lc(site.keywords.join(" · "))}</span>
      </div>
      <br />
      <Hint ctx={ctx} cmds={["projects", "experience", "hackathons", "contact"]} />
    </div>
  );
}

function SkillsView() {
  return (
    <div className="out">
      {about.axes.map((a, i) => (
        <div key={a.tag}>
          {i > 0 && <br />}
          <div>
            <span className="c-dim">{a.tag}</span> <span className="c-accent b">{a.title}</span>
          </div>
          <div>{a.desc}</div>
          <div className="c-ok">{a.stack.join(" · ")}</div>
        </div>
      ))}
    </div>
  );
}

function ContactView() {
  const w = Math.max(...site.socials.map((s) => s.label.length));
  return (
    <div className="out">
      {site.socials.map((s) => (
        <div key={s.label}>
          <span className="c-dim">{pad(lc(s.label), w)}</span>
          {"  "}
          <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            {s.handle}
          </a>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* virtual filesystem                                                  */
/* ------------------------------------------------------------------ */

type FsNode = { dir: true; children: Record<string, FsNode> } | { dir: false; cmd: string };

export function buildFs(notes: Note[]): FsNode {
  const file = (cmd: string): FsNode => ({ dir: false, cmd });
  return {
    dir: true,
    children: {
      "about.txt": file("about"),
      "contact.txt": file("contact"),
      "education.txt": file("education"),
      "experience.txt": file("experience"),
      "hackathons.txt": file("hackathons"),
      "skills.txt": file("skills"),
      "summary.txt": file("summary"),
      projects: {
        dir: true,
        children: Object.fromEntries(projects.map((p) => [`${projectSlug(p)}.md`, file(`project ${projectSlug(p)}`)])),
      },
      notes: {
        dir: true,
        children: Object.fromEntries(notes.map((n) => [`${n.slug}.md`, file(`read ${n.slug}`)])),
      },
    },
  };
}

/** Resolves a path against cwd into segments from ~. */
export function resolve(cwd: string[], path: string | undefined): string[] {
  if (!path || path === "~") return [];
  let segs = path.startsWith("/") || path.startsWith("~") ? [] : [...cwd];
  for (const part of path.replace(/^~\/?/, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") segs.pop();
    else segs = [...segs, part];
  }
  return segs;
}

export function lookup(root: FsNode, segs: string[]): FsNode | null {
  let node: FsNode | undefined = root;
  for (const s of segs) {
    if (!node?.dir) return null;
    node = node.children[s];
  }
  return node ?? null;
}

export const fmtPath = (cwd: string[]) => (cwd.length ? `~/${cwd.join("/")}` : "~");

function Listing({ node, ctx, base }: { node: Extract<FsNode, { dir: true }>; ctx: Ctx; base: string }) {
  const names = Object.keys(node.children).sort((a, b) => {
    const da = node.children[a].dir ? 0 : 1;
    const db = node.children[b].dir ? 0 : 1;
    return da - db || a.localeCompare(b);
  });
  const long = names.some((n) => n.length > 22);
  return (
    <div className={long ? "out" : "grid"}>
      {names.map((n) => {
        const child = node.children[n];
        const cmd = child.dir ? `cd ${base}${n}` : child.cmd;
        return (
          <div key={n}>
            <Run cmd={cmd} ctx={ctx}>
              <span className={child.dir ? "c-user b" : "c-fg"}>
                {n}
                {child.dir ? "/" : ""}
              </span>
            </Run>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* registry                                                            */
/* ------------------------------------------------------------------ */

const leave = () => {
  // Deferred so this command's output renders before the terminal unmounts.
  setTimeout(() => setMode("simple"), 250);
  return <div>Leaving terminal mode...</div>;
};

export const COMMANDS: Record<string, Command> = {
  about: { desc: "who I am", exec: (ctx) => <AboutView ctx={ctx} /> },
  banner: { desc: "print the banner", exec: (ctx) => <BannerView ctx={ctx} /> },
  cat: {
    desc: "print a file",
    complete: "path",
    exec: (ctx) => {
      const target = ctx.args[0];
      if (!target) return err("usage: cat <file>");
      const node = lookup(buildFs(ctx.notes), resolve(ctx.cwd, target));
      if (!node) return err(`cat: ${target}: No such file or directory`);
      if (node.dir) return err(`cat: ${target}: Is a directory`);
      return runLine(node.cmd, ctx);
    },
  },
  cd: {
    desc: "change directory",
    complete: "path",
    exec: (ctx) => {
      const target = ctx.args[0];
      const segs = resolve(ctx.cwd, target);
      const node = lookup(buildFs(ctx.notes), segs);
      if (!node) {
        if (target && COMMANDS[target]) return err(`cd: ${target}: Permission denied`);
        return err(`cd: ${target}: No such file or directory`);
      }
      if (!node.dir) return err(`cd: ${target}: Not a directory`);
      ctx.setCwd(segs);
      return null;
    },
  },
  clear: {
    desc: "clear the terminal",
    exec: (ctx) => {
      ctx.clear();
      return null;
    },
  },
  contact: { desc: "how to reach me", exec: () => <ContactView /> },
  date: { desc: "print the date", exec: () => <div>{new Date().toString()}</div> },
  echo: { desc: "print text", exec: (ctx) => <div className="out">{ctx.args.join(" ")}</div> },
  education: { desc: "where I studied", exec: () => <EducationView /> },
  email: {
    desc: "send me an email",
    exec: () => {
      openUrl(`mailto:${site.email}`);
      return (
        <div>
          Opening mailto:<Linkify text={site.email} />
          ...
        </div>
      );
    },
  },
  exit: { desc: "back to the normal site", exec: leave },
  experience: { desc: "where I've worked", exec: () => <ExperienceView /> },
  github: {
    desc: "open my GitHub",
    exec: () => {
      openUrl(social("GITHUB").href);
      return <div>Opening GitHub...</div>;
    },
  },
  hackathons: { desc: "hackathon wins + builds", exec: (ctx) => <HackathonView ctx={ctx} /> },
  help: {
    desc: "list commands",
    complete: "command",
    exec: (ctx) => {
      const q = ctx.args[0];
      if (q) {
        const c = COMMANDS[q];
        return c && !c.hidden ? (
          <div>
            <span className="c-ok">{q}</span> — {c.desc}
          </div>
        ) : (
          err(`help: no help topics match '${q}'`)
        );
      }
      const names = Object.keys(COMMANDS)
        .filter((k) => !COMMANDS[k].hidden)
        .sort();
      return (
        <div>
          <div>Welcome! Here are all the available commands:</div>
          <br />
          <div className="grid">
            {names.map((n) => (
              <div key={n} title={COMMANDS[n].desc}>
                <Run cmd={n} ctx={ctx} />
              </div>
            ))}
          </div>
          <br />
          <div>
            <span className="c-dim">[tab]</span>: trigger completion.
          </div>
          <div>
            <span className="c-dim">[↑]/[↓]</span>: scroll through history.
          </div>
          <div>
            <span className="c-dim">[ctrl+l]</span>/clear: clear terminal.
          </div>
          <div>
            <span className="c-dim">help &lt;command&gt;</span>: what a command does.
          </div>
          <br />
          <div>
            Type '<Run cmd="summary" ctx={ctx} />' to display my summary, or '<Run cmd="exit" ctx={ctx} />' to
            go back to the normal site.
          </div>
        </div>
      );
    },
  },
  history: {
    desc: "commands you've run",
    exec: (ctx) => (
      <div className="out">
        {ctx.history.map((h, i) => (
          <div key={i}>
            <span className="c-dim">{String(i + 1).padStart(4, " ")}  </span>
            {h}
          </div>
        ))}
      </div>
    ),
  },
  linkedin: {
    desc: "open my LinkedIn",
    exec: () => {
      openUrl(social("LINKEDIN").href);
      return <div>Opening LinkedIn...</div>;
    },
  },
  ls: {
    desc: "list files",
    complete: "path",
    exec: (ctx) => {
      const target = ctx.args[0];
      const segs = target ? resolve(ctx.cwd, target) : ctx.cwd;
      const node = lookup(buildFs(ctx.notes), segs);
      if (!node) return err(`ls: ${target}: No such file or directory`);
      if (!node.dir) return <div>{target}</div>;
      // Click-to-run paths are absolute, so they still work after a later cd.
      return <Listing node={node} ctx={ctx} base={segs.length ? `${fmtPath(segs)}/` : "~/"} />;
    },
  },
  notes: { desc: "things I've written", exec: (ctx) => <NoteList ctx={ctx} /> },
  project: {
    desc: "details on one project",
    complete: "project",
    exec: (ctx) => {
      if (!ctx.args[0]) return err("usage: project <name|number> — try 'projects' for the list");
      const p = pick(projects, projectSlug, ctx.args[0]);
      if (p === "ambiguous") return err(`project: '${ctx.args[0]}' is ambiguous — press [tab] to see matches`);
      if (!p) return err(`project: ${ctx.args[0]}: not found — try 'projects'`);
      return <ProjectView p={p} ctx={ctx} />;
    },
  },
  projects: { desc: "things I've built", exec: (ctx) => <ProjectList ctx={ctx} /> },
  pwd: {
    desc: "print working directory",
    exec: (ctx) => <div>/home/guest{ctx.cwd.length ? `/${ctx.cwd.join("/")}` : ""}</div>,
  },
  read: {
    desc: "read a note",
    complete: "note",
    exec: (ctx) => {
      if (!ctx.args[0]) return err("usage: read <name|number> — try 'notes' for the list");
      const n = pick(ctx.notes, (x) => x.slug, ctx.args[0]);
      if (n === "ambiguous") return err(`read: '${ctx.args[0]}' is ambiguous — press [tab] to see matches`);
      if (!n) return err(`read: ${ctx.args[0]}: not found — try 'notes'`);
      return <NoteView n={n} ctx={ctx} />;
    },
  },
  skills: { desc: "what I'm good at", exec: () => <SkillsView /> },
  sudo: {
    desc: "you know what this does",
    exec: () => err("guest is not in the sudoers file. This incident will be reported."),
  },
  summary: { desc: "the short version", exec: (ctx) => <SummaryView ctx={ctx} /> },
  whoami: {
    desc: "who are you?",
    exec: (ctx) => (
      <div>
        guest — but you're probably looking for '<Run cmd="about" ctx={ctx} />'.
      </div>
    ),
  },

  // valid, but not listed
  gui: { desc: "", hidden: true, exec: leave },
  rm: { desc: "", hidden: true, exec: () => err("rm: permission denied: this portfolio is read-only") },
  vim: { desc: "", hidden: true, exec: () => <div>Opening vim... just kidding, you'd never get out.</div> },
  ll: { desc: "", hidden: true, exec: (ctx) => COMMANDS.ls.exec(ctx) },
};

export function parse(line: string): { name: string; args: string[] } {
  const [name = "", ...args] = line.trim().split(/\s+/);
  return { name: name.toLowerCase(), args };
}

export const isCommand = (name: string) => Object.prototype.hasOwnProperty.call(COMMANDS, name);

/** Runs a line inside another command's output (used by `cat`). */
function runLine(line: string, ctx: Ctx): ReactNode {
  const { name, args } = parse(line);
  return COMMANDS[name].exec({ ...ctx, args });
}

export function execute(line: string, ctx: Omit<Ctx, "args">): ReactNode {
  const { name, args } = parse(line);
  if (!name) return null;
  if (!isCommand(name)) return err(`command not found: ${name}. Type 'help' for the list.`);
  return COMMANDS[name].exec({ ...ctx, args });
}

/* ------------------------------------------------------------------ */
/* tab completion                                                      */
/* ------------------------------------------------------------------ */

export function completions(line: string, cwd: string[], notes: Note[]): { token: string; options: string[] } {
  const words = line.split(/\s+/);
  const token = words[words.length - 1];
  if (words.length === 1) {
    const options = Object.keys(COMMANDS)
      .filter((k) => !COMMANDS[k].hidden && k.startsWith(token.toLowerCase()))
      .map((k) => `${k} `);
    return { token, options };
  }
  const kind = COMMANDS[words[0].toLowerCase()]?.complete;
  const t = token.toLowerCase();
  if (kind === "project") return { token, options: projects.map(projectSlug).filter((s) => s.startsWith(t)) };
  if (kind === "note") return { token, options: notes.map((n) => n.slug).filter((s) => s.startsWith(t)) };
  if (kind === "command")
    return { token, options: Object.keys(COMMANDS).filter((k) => !COMMANDS[k].hidden && k.startsWith(t)) };
  if (kind === "path") {
    const slash = token.lastIndexOf("/");
    const dirPart = slash >= 0 ? token.slice(0, slash + 1) : "";
    const base = token.slice(slash + 1);
    const node = lookup(buildFs(notes), resolve(cwd, dirPart || "."));
    if (!node?.dir) return { token, options: [] };
    const options = Object.keys(node.children)
      .filter((n) => n.startsWith(base))
      .map((n) => dirPart + n + (node.children[n].dir ? "/" : ""));
    return { token, options };
  }
  return { token, options: [] };
}

export function commonPrefix(xs: string[]): string {
  if (!xs.length) return "";
  let p = xs[0];
  for (const x of xs) while (!x.startsWith(p)) p = p.slice(0, -1);
  return p;
}
