import * as React from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { cn } from "@/lib/utils";
import { Playground } from "@/playground";

const REPO = "https://github.com/dhruxvsharma/tamper-seal-button";
const SOUND_KEY = "tamper-seal-sound";
const INSTALL = "npx shadcn@latest add https://tamper-seal-button.vercel.app/r/tamper-seal-button.json";

/* Icons: one 24px grid, 1.5 stroke, round caps. */
function Icon({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4", className)}
    >
      {children}
    </svg>
  );
}

const icons = {
  soundOn: (
    <>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  soundOff: (
    <>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path d="m16 10 4 4m0-4-4 4" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3.5v1.5M12 19v1.5M3.5 12H5M19 12h1.5M6 6l1 1M17 17l1 1M6 18l1-1M17 7l1-1" />
    </>
  ),
  moon: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
};

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[0.8rem] font-medium text-muted transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const link =
  "font-medium text-foreground underline decoration-line decoration-1 underline-offset-4 transition-colors hover:decoration-foreground";

/** A note in the inspector's red marker, with a hand-drawn arrow. */
function Note({
  children,
  arrow,
  className,
  textClassName,
  arrowClassName,
  delay = 0.5,
}: {
  children: React.ReactNode;
  arrow: string;
  className?: string;
  textClassName?: string;
  arrowClassName?: string;
  delay?: number;
}) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute text-ink", className)} style={{ "--delay": `${delay}s` } as React.CSSProperties}>
      <span className={cn("scrawl block whitespace-nowrap font-hand text-[1.35rem] leading-none", textClassName)}>{children}</span>
      <svg viewBox="0 0 80 60" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={cn("draw absolute h-[60px] w-[80px]", arrowClassName)} style={{ "--delay": `${delay + 0.25}s` } as React.CSSProperties}>
        <path pathLength={1} d={arrow} />
      </svg>
    </div>
  );
}

/** A dimension line with end ticks, labelled in the middle. */
function Dimension({ label, className }: { label: string; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute flex items-center gap-2 text-faint", className)}>
      <span className="h-2.5 w-px bg-current" />
      <span className="h-px flex-1 bg-current opacity-60" />
      <span className="font-mono text-[0.68rem] tabular-nums tracking-wide">{label}</span>
      <span className="h-px flex-1 bg-current opacity-60" />
      <span className="h-2.5 w-px bg-current" />
    </div>
  );
}

function Toolbar({ sound, onSound }: { sound: boolean; onSound: (on: boolean) => void }) {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"));
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <div className="flex items-center gap-0.5">
      <button type="button" aria-pressed={sound} aria-label="Sound effects" onClick={() => onSound(!sound)} className={cn(chip, "whitespace-nowrap", sound && "text-foreground")}>
        <Icon>{sound ? icons.soundOn : icons.soundOff}</Icon>
        <span aria-hidden className="hidden sm:inline">
          {sound ? "Sound on" : "Sound off"}
        </span>
      </button>
      <button type="button" onClick={() => setDark((value) => !value)} className={chip} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
        <Icon>{dark ? icons.sun : icons.moon}</Icon>
      </button>
      <StarButton />
    </div>
  );
}

/** The repo's star count, fetched once per visit; null until known or if GitHub won't say. */
function useStars() {
  const [stars, setStars] = React.useState<number | null>(() => {
    const cached = sessionStorage.getItem("tamper-seal-stars");
    return cached ? Number(cached) : null;
  });
  React.useEffect(() => {
    if (stars !== null) return;
    const controller = new AbortController();
    fetch("https://api.github.com/repos/dhruxvsharma/tamper-seal-button", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((repo: { stargazers_count?: number } | null) => {
        if (typeof repo?.stargazers_count !== "number") return;
        sessionStorage.setItem("tamper-seal-stars", String(repo.stargazers_count));
        setStars(repo.stargazers_count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [stars]);
  return stars;
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function StarButton() {
  const stars = useStars();
  return (
    <a
      href={REPO}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={stars ? `Star on GitHub, ${stars} stars` : "Star on GitHub"}
      className="group/star ml-1 inline-flex h-8 items-center overflow-hidden rounded-md border border-line bg-panel text-[0.8rem] font-medium shadow-[0_1px_0_var(--line)] transition-colors hover:border-foreground/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex h-full items-center gap-1.5 px-2.5">
        <Pika name="github" />
        <span className="hidden sm:inline">Star</span>
      </span>
      {/* No count until the first star: "0" reads as a verdict. */}
      {stars ? (
        <span className="flex h-full items-center gap-1 border-l border-line px-2.5 font-mono text-xs tabular-nums text-muted transition-colors group-hover/star:text-foreground">
          <span className="text-ink transition-transform duration-300 ease-out group-hover/star:-rotate-12 group-hover/star:scale-110 [&_svg]:size-3.5 [&_svg]:fill-current">
            <Pika name="star" />
          </span>
          {compact.format(stars)}
        </span>
      ) : null}
    </a>
  );
}

function Install() {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);
  return (
    <div className="flex h-11 items-center justify-between gap-3 rounded-lg border border-line bg-panel pl-4 pr-1.5 font-mono text-[0.76rem]">
      <code className="truncate" title={INSTALL}>
        <span className="select-none text-faint">$ </span>
        npx shadcn add <span className="text-muted">…/tamper-seal-button.json</span>
      </code>
      <button
        type="button"
        onClick={() => void navigator.clipboard?.writeText(INSTALL).then(() => setCopied(true))}
        className={cn(chip, "shrink-0 font-sans")}
        aria-label="Copy install command"
      >
        <Icon>{copied ? icons.check : icons.copy}</Icon>
        <span className="text-xs">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

/** Tracks an element's width, for the live dimension line. */
function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(Math.round(el.offsetWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A variation in its own cell of the sheet. */
function Cell({ fig, code, title, note, children }: { fig: string; code: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <figure className="blueprint relative flex min-h-60 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 font-mono text-[0.68rem] uppercase tracking-wider text-faint">
        <span>Fig. {fig}</span>
        <span className="truncate normal-case tracking-normal">{code}</span>
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-10">{children}</div>
      <figcaption className="flex flex-col gap-0.5 px-4 pb-4 text-sm">
        <span className="font-medium">{title}</span>
        <span className="text-muted">{note}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Pikaicons (free stroke set, MIT, pikaicons.com), inlined: tag, lock-open, refresh,
 * keyboard-wireless, phone, pause-circle, x-com, linkedin, github, git-branch, shield-check and star.
 */
const pika = {
  peel: [
    "m18.19 8.29-2.42-2.42c-1.11-1.11-1.67-1.67-2.32-2.05-.58-.34-1.21-.59-1.87-.72-.74-.15-1.53-.11-3.1-.03l-.82.05c-1.53.08-2.29.12-2.88.43-.52.28-.95.71-1.23 1.23-.31.59-.35 1.35-.43 2.88l-.05.82c-.08 1.57-.12 2.36.03 3.1.13.66.38 1.29.72 1.87.38.65.94 1.21 2.05 2.32l2.42 2.42c1.32 1.32 1.98 1.98 2.68 2.34 1.43.72 3.12.72 4.54 0 .71-.36 1.37-1.02 2.68-2.34 1.32-1.31 1.98-1.97 2.34-2.68.72-1.42.72-3.11 0-4.54-.36-.7-1.02-1.36-2.34-2.68",
    "M9.49 8.49c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1",
    "M8.51 8.51h.02",
  ],
  tear: [
    "M4.14 15.5c-.15-2-.23-3 .02-3.8.34-1.06 1.07-1.91 2.03-2.36.07-.04.15-.07.24-.1C7.11 9 8.03 9 9.7 9h4.6c1.67 0 2.59 0 3.27.24.09.03.17.06.24.1.96.45 1.69 1.3 2.03 2.36.25.8.17 1.8.02 3.8-.14 1.72-.2 2.58-.51 3.26-.41.9-1.12 1.6-1.99 1.97-.65.27-1.45.27-3.06.27H9.7c-1.61 0-2.41 0-3.06-.27-.87-.37-1.58-1.07-1.99-1.97-.31-.68-.37-1.54-.51-3.26",
    "M12.93 14c0 .55-.42 1-.93 1s-.93-.45-.93-1 .42-1 .93-1 .93.45.93 1",
    "M12 17v-2M6.43 9.24V9c0-3.31 2.49-6 5.57-6 .65 0 1.28.12 1.86.34",
  ],
  reseal: [
    "M17.5 2.47c.51 1.19.86 2.44 1.05 3.73.03.22-.09.43-.3.51-.06.03-.12.05-.18.07M6.5 21.52c-.51-1.19-.86-2.44-1.05-3.72-.03-.22.09-.44.3-.52.06-.02.12-.05.18-.07m8.57-9.54c1.22-.15 2.42-.45 3.57-.89m0 0c-.57-.66-1.26-1.25-2.07-1.71C12.17 2.86 7.28 4.17 5.07 8c-1.01 1.75-1.28 3.74-.91 5.58m15.75-2.79c.27 1.73-.03 3.57-.98 5.21-2.21 3.82-7.1 5.13-10.93 2.92-.8-.46-1.5-1.04-2.07-1.71m3.57-.88c-1.22.14-2.42.44-3.57.88",
  ],
  keyboard: [
    "M2 11.4c0-2.24 0-3.36.44-4.22.38-.75.99-1.36 1.74-1.74C5.04 5 6.16 5 8.4 5h7.2c2.24 0 3.36 0 4.22.44.75.38 1.36.99 1.74 1.74.44.86.44 1.98.44 4.22v1.2c0 2.24 0 3.36-.44 4.22-.38.75-.99 1.36-1.74 1.74-.86.44-1.98.44-4.22.44H8.4c-2.24 0-3.36 0-4.22-.44-.75-.38-1.36-.99-1.74-1.74C2 15.96 2 14.84 2 12.6z",
    "M16 15H8M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01",
  ],
  touch: [
    "M12 19h.01m-.61 3h1.2c2.24 0 3.36 0 4.22-.44.75-.38 1.36-.99 1.74-1.74.44-.86.44-1.98.44-4.22V8.4c0-2.24 0-3.36-.44-4.22-.38-.75-.99-1.36-1.74-1.74C15.96 2 14.84 2 12.6 2h-1.2c-2.24 0-3.36 0-4.22.44-.75.38-1.36.99-1.74 1.74C5 5.04 5 6.16 5 8.4v7.2c0 2.24 0 3.36.44 4.22.38.75.99 1.36 1.74 1.74.86.44 1.98.44 4.22.44",
  ],
  x: [
    "M7.31 3H5.62c-.75 0-1.13 0-1.33.16-.17.13-.28.34-.29.56-.01.26.21.56.64 1.17l6.04 8.53 4.65 6.57c.26.37.4.55.57.69.15.12.32.2.5.26.21.06.44.06.89.06h1.69c.75 0 1.12 0 1.33-.16.17-.13.28-.34.29-.56.01-.26-.21-.56-.64-1.17l-6.38-9-4.31-6.1c-.27-.37-.4-.55-.57-.69-.15-.12-.32-.2-.5-.26C7.99 3 7.76 3 7.31 3",
    "m19.8 3-6.22 7.11M4.05 21l6.63-7.58",
  ],
  linkedin: [
    "M3 11c0-2.8 0-4.2.54-5.27.48-.94 1.25-1.71 2.19-2.19C6.8 3 8.2 3 11 3h2c2.8 0 4.2 0 5.27.54.94.48 1.71 1.25 2.19 2.19C21 6.8 21 8.2 21 11v2c0 2.8 0 4.2-.54 5.27-.48.94-1.25 1.71-2.19 2.19C17.2 21 15.8 21 13 21h-2c-2.8 0-4.2 0-5.27-.54-.94-.48-1.71-1.25-2.19-2.19C3 17.2 3 15.8 3 13z",
    "M17 17v-3.5c0-1.38-1.12-2.5-2.5-2.5S12 12.12 12 13.5m0 0V17m0-3.5v-3m-4 0V17M8 7v.01",
  ],
  github: [
    "M19 9.75c0 3-1.95 5.25-7 5.25s-7-2.25-7-5.25c-.02-1.04.21-2.07.68-3-.34-1.47-.21-3.28.52-3.64s2.27.3 3.54 1.15c.75-.13 1.5-.2 2.26-.2.76-.01 1.51.05 2.26.18 1.27-.85 2.88-1.48 3.54-1.15s.86 2.17.52 3.64c.47.93.71 1.97.68 3.02",
    "M10 15c-.65.7-1.01 1.62-1 2.58V21",
    "M14 15c.65.7 1.01 1.62 1 2.58V21m-6-1.95c-.89.36-1.86.48-2.82.36-1.52-.52-1.12-1.9-1.9-2.47-.37-.27-.82-.42-1.28-.44",
  ],
  pr: [
    "M21 5.5c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3 3 1.34 3 3",
    "M9 18.5c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3 3 1.34 3 3",
    "M6 15.5V3m9 2.5c-4.97 0-9 4.03-9 9",
  ],
  license: [
    "m9.13 12.02 2.01 2c.98-1.72 2.36-3.17 3.99-4.29m-4.25-7.36L5.49 4.31c-1.14.42-1.93 1.49-1.97 2.71l-.13 3.31c-.16 4.1 1.98 7.95 5.54 9.98l1.52.86c.9.52 2.01.53 2.92.04l1.49-.81c3.81-2.07 6.06-6.19 5.72-10.52l-.22-2.95c-.09-1.17-.87-2.19-1.98-2.59l-5.46-1.97c-.66-.24-1.38-.24-2.04 0",
  ],
  star: [
    "M9.15 6.25c.84-1.77 1.26-2.65 1.81-2.97.64-.37 1.44-.37 2.08 0 .55.32.97 1.2 1.81 2.97.25.52.37.78.55.99.21.24.48.44.77.56.26.11.54.14 1.12.22 1.94.25 2.91.38 3.38.81.55.49.8 1.25.64 1.97-.13.62-.84 1.3-2.26 2.64-.42.4-.63.6-.77.83-.17.28-.27.59-.3.91-.02.27.03.56.14 1.13.36 1.92.53 2.88.28 3.46-.3.68-.94 1.15-1.68 1.22-.64.07-1.5-.4-3.21-1.33-.51-.28-.77-.42-1.03-.48q-.48-.105-.96 0c-.26.06-.52.2-1.03.48-1.72.93-2.57 1.4-3.21 1.33-.74-.07-1.38-.54-1.68-1.22-.25-.58-.08-1.54.28-3.46.11-.57.16-.86.14-1.13-.03-.32-.13-.63-.3-.91-.14-.23-.35-.43-.77-.83-1.42-1.34-2.13-2.02-2.26-2.64-.16-.72.08-1.48.64-1.97.47-.43 1.44-.56 3.38-.81.57-.08.86-.11 1.11-.22.3-.12.57-.32.78-.56.17-.21.3-.47.55-.99",
  ],
  still: [
    "M12 21.15c5.05 0 9.15-4.1 9.15-9.15S17.05 2.85 12 2.85 2.85 6.95 2.85 12s4.1 9.15 9.15 9.15",
    "M9.5 9v6m5-6v6",
  ],
};

/** An icon link whose name shows in a tooltip on hover and keyboard focus. */
function IconLink({ href, label, icon, rel, align = "center" }: { href: string; label: string; icon: keyof typeof pika; rel?: string; align?: "center" | "end" }) {
  return (
    <a
      href={href}
      target="_blank"
      rel={cn("noopener noreferrer", rel)}
      aria-label={label}
      className="group/tip relative grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Pika name={icon} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-full z-10 mb-2 translate-y-1 whitespace-nowrap rounded-md border border-line bg-panel px-2 py-1 text-xs font-medium text-foreground opacity-0 shadow-[0_6px_16px_-4px_oklch(0_0_0/0.25)] transition-[opacity,translate] duration-150 ease-out group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-visible/tip:translate-y-0 group-focus-visible/tip:opacity-100",
          align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
        )}
      >
        {label}
      </span>
    </a>
  );
}

function Pika({ name }: { name: keyof typeof pika }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-4">
      {pika[name].map((d) => (
        <path key={d} d={d} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

const BEHAVIOUR: [keyof typeof pika, string, string][] = [
  ["peel", "Peel", "Grab the dog-eared corner. Hovering lifts it a little, and a click tugs it to show you where to hold."],
  ["tear", "Tear", "Let go early and the seal sticks back down. Pull past the tear point and it rips free."],
  ["reseal", "Reseal", "Use the action and a fresh seal, with the next serial number, presses back on."],
  ["keyboard", "Keyboard", "Focus lifts the corner. Enter or Space peels it, and Escape puts it back."],
  ["touch", "Touch", "The corner tugs once when it scrolls into view, and peeling gives light haptic ticks."],
  ["still", "Reduced motion", "The seal fades out and back in instead of peeling, without the extra effects."],
];

const PROPS: [string, string, string][] = [
  ["sealLabel", "string", '"Peel to unlock"'],
  ["serial", "number", "4213"],
  ["tearThreshold", "number", "0.4"],
  ["resealAfter", "number", "1600"],
  ["sound", "boolean", "false"],
  ["onSealBreak", "() => void", "–"],
];

export function App() {
  const [log, setLog] = React.useState<{ id: number; text: string }[]>([]);
  const nextId = React.useRef(0);
  const record = (text: string) => setLog((lines) => [{ id: nextId.current++, text }, ...lines].slice(0, 3));
  // Off until asked for, and remembered between visits.
  const [sound, setSound] = React.useState(() => localStorage.getItem(SOUND_KEY) === "on");
  const toggleSound = (on: boolean) => {
    setSound(on);
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  };
  const [specimen, width] = useWidth<HTMLSpanElement>();

  return (
    // The rules run past the rails to the window's edges; clip them so the page never scrolls sideways.
    <div className="overflow-x-clip">
    <div className="relative mx-auto min-h-dvh max-w-[56rem] border-x border-line">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-line bg-background/85 px-4 backdrop-blur sm:px-6">
        <a href="#" className="flex items-center gap-2.5" aria-label="Tamper Seal Button, back to top">
          <img src="/favicon.svg" alt="" className="size-7 rounded-[7px]" />
          <span className="font-mono text-[0.8rem] font-medium tracking-normal">
            <span className="text-faint">&lt;</span>TamperSealButton<span className="text-faint"> /&gt;</span>
          </span>
        </a>
        <Toolbar sound={sound} onSound={toggleSound} />
      </header>

      {/* Fig. 1: the specimen, measured and annotated. */}
      <section className="blueprint relative flex h-[26rem] flex-col sm:h-[30rem]">
        <div className="flex items-center justify-between px-4 pt-3.5 font-mono text-[0.68rem] uppercase tracking-wider text-faint sm:px-6">
          <span>Fig. 1 · Live specimen</span>
          <span className="tabular-nums">Serial 4213</span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <span ref={specimen} className="relative inline-flex">
            {width > 0 ? <Dimension label={`${width} px`} className="-bottom-10 inset-x-0" /> : null}
            <Note
              className="-top-[4.75rem] right-8 sm:hidden"
              textClassName="-rotate-2"
              arrowClassName="left-full -ml-6 top-8"
              arrow="M20 4 C 34 12, 46 24, 54 38 M54 38 L 45 35 M54 38 L 56 29"
            >
              grab this corner
            </Note>
            <Note
              className="-top-[5.5rem] left-[calc(100%-1.5rem)] hidden sm:block"
              textClassName="translate-x-6 -rotate-3"
              arrowClassName="-left-3 top-3"
              arrow="M30 6 C 22 18, 14 26, 8 40 M8 40 L 6 31 M8 40 L 16 35"
            >
              grab this corner
            </Note>
            <Note
              className="top-[calc(100%-0.5rem)] right-[calc(100%+0.75rem)] hidden sm:block"
              textClassName="translate-y-11 -translate-x-6 rotate-2"
              arrowClassName="right-0 -top-3"
              arrow="M12 50 C 30 46, 52 34, 70 16 M70 16 L 61 18 M70 16 L 69 25"
              delay={0.9}
            >
              turn sound on, pull slowly
            </Note>
            <TamperSealButton
              sound={sound}
              className="h-12"
              onSealBreak={() => record("seal torn off")}
              onClick={() => record("Delete project pressed")}
            >
              Delete project
            </TamperSealButton>
          </span>
        </div>

        <div className="flex min-h-11 items-center justify-between gap-4 px-4 pb-3.5 font-mono text-[0.72rem] text-faint sm:px-6">
          <ol aria-live="polite" className="flex min-w-0 items-center gap-4">
            {log.length === 0 ? (
              <li>› sealed. peel the corner to unlock</li>
            ) : (
              log.map((line, index) => (
                <li key={line.id} className={cn("shrink-0", index === 0 ? "text-foreground" : "hidden opacity-60 sm:block")}>
                  › {line.text}
                </li>
              ))
            )}
          </ol>
          <span className="hidden shrink-0 sm:inline">tears at 40% lifted</span>
        </div>
      </section>

      <div className="rule hatch" />

      <section className="rule grid grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:gap-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-[2.3rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:whitespace-nowrap sm:text-[2.75rem]">
              Tamper Seal Button
            </h1>
            <p className="text-balance text-lg text-foreground/80">For the button nobody should press by accident.</p>
          </div>
          <p className="max-w-[54ch] text-pretty leading-relaxed text-muted">
            Your riskiest action sits under a tamper-evident label, the kind on server racks and warranty screws.
            Peel the corner to unlock it. Let go too early and it sticks back down. Use it, and a fresh seal goes back on.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3">
          <Install />
          <div className="flex items-center justify-between text-sm text-muted">
            <span>shadcn CLI · or copy one file</span>
            <a target="_blank" rel="noopener noreferrer" href={`${REPO}#use-it-in-your-project`} className="inline-flex items-center gap-1 font-medium text-foreground hover:underline hover:underline-offset-4">
              Setup guide <Icon className="size-3.5">{icons.arrow}</Icon>
            </a>
          </div>
        </div>
      </section>

      <div className="rule hatch" />

      <section className="rule">
        <h2 className="border-b border-line px-4 py-3 font-mono text-[0.72rem] uppercase tracking-wider text-muted sm:px-6">Variants</h2>
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          <Cell fig="2" code="resealAfter={0}" title="Stays open" note="Once torn, no new seal comes back.">
            <TamperSealButton sound={sound} resealAfter={0} sealLabel="Break seal to deploy">
              Deploy to production
            </TamperSealButton>
          </Cell>
          <Cell fig="3" code="tearThreshold={0.65}" title="Stubborn adhesive" note="Has to be peeled further before it gives.">
            <TamperSealButton sound={sound} tearThreshold={0.65} sealLabel="Authorized only">
              Wipe database
            </TamperSealButton>
          </Cell>
          <Cell fig="4" code='className="h-8"' title="Compact" note="The seal scales with the button's height.">
            <TamperSealButton sound={sound} className="h-8" serial={1} sealLabel="Void if removed">
              Revoke keys
            </TamperSealButton>
          </Cell>
        </div>
      </section>

      <div className="rule hatch" />

      <section className="rule" aria-labelledby="playground">
        <h2 id="playground" className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[0.72rem] uppercase tracking-wider text-muted sm:px-6">
          Playground
          <span className="normal-case tracking-normal text-faint">tweak it, then copy the code</span>
        </h2>
        <Playground sound={sound} onSound={toggleSound} />
      </section>

      <div className="rule hatch" />

      <section className="rule grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="border-b border-line md:border-b-0 md:border-r">
          <h2 className="border-b border-line px-4 py-3 font-mono text-[0.72rem] uppercase tracking-wider text-muted sm:px-6">How it behaves</h2>
          <dl className="grid gap-x-8 gap-y-5 px-4 py-6 sm:grid-cols-2 sm:px-6">
            {BEHAVIOUR.map(([icon, term, text]) => (
              <div key={term} className="flex flex-col gap-1.5">
                <dt className="flex items-center gap-2.5 text-sm font-medium">
                  <span className="grid size-7 shrink-0 place-items-center rounded-md border border-line bg-panel text-muted shadow-[0_1px_0_var(--line)]">
                    <Pika name={icon} />
                  </span>
                  {term}
                </dt>
                <dd className="text-pretty text-sm leading-relaxed text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="border-b border-line px-4 py-3 font-mono text-[0.72rem] uppercase tracking-wider text-muted sm:px-6">Props</h2>
          <table className="w-full whitespace-nowrap text-left font-mono text-[0.74rem]">
            <tbody>
              {PROPS.map(([name, type, fallback]) => (
                <tr key={name} className="border-b border-line">
                  <td className="py-2.5 pl-4 pr-2 sm:pl-6">{name}</td>
                  <td className="px-2 py-2.5 text-muted">{type}</td>
                  <td className="py-2.5 pl-2 pr-4 text-right text-faint sm:pr-6">{fallback}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-4 text-sm text-muted sm:px-6">
            Any other <code className="font-mono text-[0.8rem] text-foreground">&lt;button&gt;</code> attribute is passed through.{" "}
            <a target="_blank" rel="noopener noreferrer" href={`${REPO}#props`} className={link}>
              See all props
            </a>
          </p>
        </div>
      </section>

      <div className="rule hatch" />

      <footer className="rule flex flex-col gap-3 px-4 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between sm:px-6">
        <p className="flex shrink-0 flex-wrap items-center gap-x-1.5 gap-y-1">
          <kbd>Enter</kbd> to peel <span className="text-faint">·</span> <kbd>Esc</kbd> to cancel
        </p>
        <div className="flex items-center justify-between gap-4 md:justify-end">
          <span>
            Made by{" "}
            <a href="https://x.com/Dhruxvsharma" target="_blank" rel="me author noopener noreferrer" className="font-medium text-foreground transition-colors hover:underline hover:underline-offset-4">
              Dhruv Sharma
            </a>
          </span>
          <nav aria-label="Links" className="flex items-center gap-0.5">
            <IconLink href="https://x.com/Dhruxvsharma" rel="me" label="Dhruv on X" icon="x" />
            <IconLink href="https://www.linkedin.com/in/dhruxvsharma/" rel="me" label="Dhruv on LinkedIn" icon="linkedin" />
            <span aria-hidden className="mx-1.5 h-4 w-px bg-line" />
            <IconLink href={REPO} label="Source on GitHub" icon="github" />
            <IconLink href="https://github.com/shadcn-labs/evil-buttons/pull/52" label="Proposed for Evil Buttons" icon="pr" />
            <IconLink href={`${REPO}/blob/main/LICENSE`} rel="license" label="MIT licensed" icon="license" align="end" />
          </nav>
        </div>
      </footer>

      {/* Crosses where the header rule meets the rails. */}
      <span aria-hidden className="cross left-0 top-14 hidden min-[58rem]:block" />
      <span aria-hidden className="cross left-full top-14 hidden min-[58rem]:block" />
    </div>
    </div>
  );
}
