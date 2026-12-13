"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MODE_EVENT, type Mode } from "@/lib/mode";

/** Holds both faces of the home page and shows one, swapping in place when the mode changes. */
export default function ModeShell({
  initial,
  terminal,
  simple,
}: {
  initial: Mode;
  terminal: ReactNode;
  simple: ReactNode;
}) {
  const [mode, setMode] = useState(initial);

  useEffect(() => {
    const onMode = (e: Event) => {
      setMode((e as CustomEvent<Mode>).detail);
      window.scrollTo(0, 0);
    };
    window.addEventListener(MODE_EVENT, onMode);
    return () => window.removeEventListener(MODE_EVENT, onMode);
  }, []);

  return <>{mode === "terminal" ? terminal : simple}</>;
}
