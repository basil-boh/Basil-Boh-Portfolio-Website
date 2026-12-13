"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { BannerView, HOST, commonPrefix, completions, execute, fmtPath, isCommand, parse, type Note } from "./commands";

type Entry = {
  id: number;
  /** Absent for output that wasn't typed (the welcome banner). */
  prompt?: { cwd: string[]; line: string };
  out: ReactNode;
};

const HISTORY_KEY = "term-history";

function Prompt({ cwd }: { cwd: string[] }) {
  return (
    <span className="prompt">
      <span className="p-user">guest</span>
      <span className="p-sym">@</span>
      <span className="p-host">{HOST}</span>
      <span className="p-sym">:$</span> <span className="p-path">{fmtPath(cwd)}</span>
    </span>
  );
}

export default function Terminal({ notes }: { notes: Note[] }) {
  // Clicks inside the banner go through a ref so it can be rendered on the server, before `run` exists.
  const runRef = useRef<(line: string) => void>(() => {});
  const [entries, setEntries] = useState<Entry[]>(() => [
    { id: 0, out: <BannerView ctx={{ run: (l) => runRef.current(l) }} /> },
  ]);
  const [line, setLine] = useState("");
  const [cwd, setCwd] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  // Commands run from clicks read these, so they must never be stale.
  const cwdRef = useRef(cwd);
  const historyRef = useRef(history);
  cwdRef.current = cwd;
  historyRef.current = history;

  const push = useCallback((e: Omit<Entry, "id">) => {
    setEntries((xs) => [...xs, { ...e, id: nextId.current++ }]);
  }, []);

  const run = useCallback(
    (raw: string) => {
      const text = raw.trim();
      const at = cwdRef.current;
      let cleared = false;
      const nextHistory = text ? [...historyRef.current, text].slice(-200) : historyRef.current;
      const out = execute(text, {
        cwd: at,
        setCwd: (c) => {
          cwdRef.current = c;
          setCwd(c);
        },
        run,
        clear: () => {
          cleared = true;
        },
        history: nextHistory,
        notes,
      });
      if (text) {
        historyRef.current = nextHistory;
        setHistory(nextHistory);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
        } catch {}
      }
      setHistIdx(null);
      setLine("");
      if (cleared) setEntries([]);
      else push({ prompt: { cwd: at, line: raw }, out });
      inputRef.current?.focus({ preventScroll: true });
    },
    [notes, push],
  );
  runRef.current = run;

  // Boot: saved history, and an optional ?cmd= deep link (e.g. /terminal?cmd=projects).
  const booted = useRef(false);
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
      if (Array.isArray(saved)) {
        historyRef.current = saved;
        setHistory(saved);
      }
    } catch {}
    const cmd = new URLSearchParams(window.location.search).get("cmd");
    if (cmd) {
      window.history.replaceState(null, "", window.location.pathname);
      run(cmd);
    }
    // Don't throw a keyboard over the banner on phones.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [run]);

  // Short output: stick to the bottom. Long output (a note, a project): show it from its first line.
  useLayoutEffect(() => {
    const el = lastRef.current;
    const root = rootRef.current;
    if (!el || !root) return;
    if (el.offsetHeight > root.clientHeight * 0.8) el.scrollIntoView({ block: "start" });
    else inputRef.current?.scrollIntoView({ block: "nearest" });
  }, [entries]);

  const complete = () => {
    const { token, options } = completions(line, cwd, notes);
    if (!options.length) return;
    const head = line.slice(0, line.length - token.length);
    if (options.length === 1) {
      const opt = options[0];
      setLine(head + opt + (opt.endsWith(" ") || opt.endsWith("/") ? "" : " "));
      return;
    }
    const prefix = commonPrefix(options);
    if (prefix.length > token.length) {
      setLine(head + prefix);
      return;
    }
    // Nothing more to fill in: list the candidates, like bash on a double tab.
    push({
      prompt: { cwd, line },
      out: (
        <div className="grid">
          {options.map((o) => (
            <div key={o}>{o.trim()}</div>
          ))}
        </div>
      ),
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      run(line);
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(i);
      setLine(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const i = histIdx + 1;
      if (i >= history.length) {
        setHistIdx(null);
        setLine("");
      } else {
        setHistIdx(i);
        setLine(history[i]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setEntries([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
      // Leave copy alone when text is selected.
      if (window.getSelection()?.toString()) return;
      e.preventDefault();
      push({ prompt: { cwd, line: `${line}^C` }, out: null });
      setLine("");
      setHistIdx(null);
    }
  };

  const name = parse(line).name;
  const state = !line.trim() ? "" : isCommand(name) ? "valid" : "invalid";

  return (
    <div
      ref={rootRef}
      className="term"
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("a, button") || window.getSelection()?.toString()) return;
        inputRef.current?.focus({ preventScroll: true });
      }}
    >
      {entries.map((en, i) => (
        <div key={en.id} className="entry" ref={i === entries.length - 1 ? lastRef : undefined}>
          {en.prompt && (
            <div className="prompt-line">
              <Prompt cwd={en.prompt.cwd} />
              <span className="out">{en.prompt.line}</span>
            </div>
          )}
          {en.out}
        </div>
      ))}
      <div className="prompt-line">
        <label htmlFor="cmd" className="prompt">
          <Prompt cwd={cwd} />
        </label>
        <input
          id="cmd"
          ref={inputRef}
          className={`cmd-input ${state}`}
          value={line}
          onChange={(e) => {
            setLine(e.target.value);
            setHistIdx(null);
          }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="Terminal command"
        />
      </div>
    </div>
  );
}
