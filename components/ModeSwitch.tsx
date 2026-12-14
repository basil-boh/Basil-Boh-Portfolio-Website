"use client";

import { usePathname, useRouter } from "next/navigation";
import { setMode } from "@/lib/mode";

/** Flips the site into terminal mode. */
export default function ModeSwitch() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <button
      type="button"
      className="term-btn"
      onClick={() => {
        setMode("terminal");
        if (pathname !== "/") router.push("/");
      }}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
        <path d="M4.5 6.5l2 1.75-2 1.75" />
        <path d="M8 10.5h3.5" />
      </svg>
      <span className="term-btn-label">terminal mode</span>
    </button>
  );
}
