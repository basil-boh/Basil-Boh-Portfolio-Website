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
      <span className="term-btn-prompt" aria-hidden="true">
        &gt;_
      </span>
      Terminal mode
    </button>
  );
}
