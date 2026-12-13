"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { setMode } from "@/lib/mode";

/** Flips the site into terminal mode. */
export default function ModeSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const [on, setOn] = useState(false);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="switch"
      onClick={() => {
        setOn(true);
        // Let the knob finish sliding before the page changes.
        setTimeout(() => {
          setMode("terminal");
          if (pathname !== "/") router.push("/");
        }, 180);
      }}
    >
      <span className="switch-track">
        <span className="switch-knob" />
      </span>
      Terminal mode
    </button>
  );
}
