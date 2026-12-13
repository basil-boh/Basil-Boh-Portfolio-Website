"use client";

import Link from "next/link";
import { useState } from "react";

export type ProjectItem = {
  id: string;
  href: string;
  title: string;
  year: string;
  meta: string;
  desc: string;
};

const PAGE = 4;

export default function ProjectList({ items }: { items: ProjectItem[] }) {
  const [shown, setShown] = useState(PAGE);
  const left = items.length - shown;

  return (
    <>
      <ul className="list">
        {items.slice(0, shown).map((p) => (
          <li key={p.id}>
            <div className="row">
              <Link className="title" href={p.href}>
                {p.title}
              </Link>
              <span className="muted">{p.year}</span>
            </div>
            <div className="meta">{p.meta}</div>
            <div className="desc">{p.desc}</div>
          </li>
        ))}
      </ul>
      {left > 0 && (
        <button type="button" className="more-btn" onClick={() => setShown((n) => n + PAGE)}>
          Show {Math.min(PAGE, left)} more ({left} left)
        </button>
      )}
    </>
  );
}
