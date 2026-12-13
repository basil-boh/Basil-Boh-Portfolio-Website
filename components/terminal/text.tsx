import { Fragment, type ReactNode } from "react";

const LINK = /(https?:\/\/[^\s)<>\]]+|[\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

/** Turns bare URLs and email addresses into links; everything else stays text. */
export function Linkify({ text }: { text: string }) {
  const parts = text.split(LINK);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const href = part.includes("@") && !part.startsWith("http") ? `mailto:${part}` : part;
        return (
          <a key={i} href={href} target="_blank" rel="noreferrer">
            {part}
          </a>
        );
      })}
    </>
  );
}

/**
 * Markdown printed raw, the way `cat README.md` would — but with headings,
 * fences and quotes tinted so a long note stays scannable.
 */
export function Markdown({ src }: { src: string }) {
  const lines = src.replace(/^\n+|\n+$/g, "").split("\n");
  let fenced = false;
  const out: ReactNode[] = lines.map((line, i) => {
    let cls: string | undefined;
    if (line.trimStart().startsWith("```")) {
      fenced = !fenced;
      cls = "c-dim";
    } else if (fenced) cls = "c-warn";
    else if (/^#{1,6}\s/.test(line)) cls = "c-accent b";
    else if (line.startsWith(">")) cls = "c-dim";
    else {
      const img = /^!\[(.*)\]\((\S+)\)$/.exec(line.trim());
      if (img)
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} className="shot diagram" src={img[2]} alt={img[1]} loading="lazy" />
        );
    }
    return (
      <div key={i} className={cls}>
        {fenced || cls === "c-dim" ? line || " " : <Linkify text={line || " "} />}
      </div>
    );
  });
  return <div className="out">{out}</div>;
}
