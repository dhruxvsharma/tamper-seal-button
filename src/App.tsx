import * as React from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { cn } from "@/lib/utils";

const REPO = "https://github.com/dhruxvsharma/tamper-seal-button";
const SOUND_KEY = "tamper-seal-sound";
const INSTALL = "pnpm add motion clsx tailwind-merge";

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
  github: (
    <path d="M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.2a2.8 2.8 0 0 0-.8-2.2c2.6-.3 5.3-1.3 5.3-5.8a4.5 4.5 0 0 0-1.2-3.1 4.2 4.2 0 0 0-.1-3.1s-1-.3-3.2 1.2a11 11 0 0 0-5.8 0C6.5 3.3 5.5 3.6 5.5 3.6a4.2 4.2 0 0 0-.1 3.1 4.5 4.5 0 0 0-1.2 3.1c0 4.5 2.7 5.5 5.3 5.8a2.8 2.8 0 0 0-.8 2.2V21" />
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.8rem] font-medium text-muted transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Toolbar({ sound, onSound }: { sound: boolean; onSound: (on: boolean) => void }) {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"));
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <div className="flex items-center gap-0.5 rounded-full border border-line bg-panel/80 p-0.5 backdrop-blur">
      <button type="button" aria-pressed={sound} onClick={() => onSound(!sound)} aria-label="Sound" className={cn(chip, "whitespace-nowrap", sound && "text-foreground")}>
        <Icon>{sound ? icons.soundOn : icons.soundOff}</Icon>
        <span aria-hidden className="hidden sm:inline">{sound ? "Sound on" : "Sound off"}</span>
      </button>
      <button type="button" onClick={() => setDark((value) => !value)} className={chip} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
        <Icon>{dark ? icons.sun : icons.moon}</Icon>
      </button>
      <a href={REPO} className={chip} aria-label="Source on GitHub">
        <Icon>{icons.github}</Icon>
      </a>
    </div>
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
    <div className="flex h-11 items-center justify-between gap-3 rounded-xl border border-line bg-panel pl-4 pr-1.5 font-mono text-[0.8rem]">
      <code className="truncate">
        <span className="select-none text-faint">$ </span>
        {INSTALL}
      </code>
      <button
        type="button"
        onClick={() => void navigator.clipboard?.writeText(INSTALL).then(() => setCopied(true))}
        className={cn(chip, "h-8 shrink-0 px-2.5 font-sans")}
        aria-label="Copy install command"
      >
        <Icon>{copied ? icons.check : icons.copy}</Icon>
        <span className="text-xs">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

/** A demo on its cutting mat, with a caption strip underneath. */
function Specimen({
  title,
  code,
  children,
  className,
  stage,
  aside,
}: {
  title: string;
  code?: string;
  children: React.ReactNode;
  className?: string;
  stage?: string;
  aside?: React.ReactNode;
}) {
  return (
    <figure className={cn("flex flex-col overflow-hidden rounded-2xl border border-line bg-panel", className)}>
      <div className={cn("mat flex flex-1 items-center justify-center px-8 py-14", stage)}>{children}</div>
      <figcaption className="flex min-h-12 items-center justify-between gap-4 border-t border-line px-4 py-2.5 text-sm">
        <span className="font-medium">{title}</span>
        {aside ?? (code ? <code className="truncate font-mono text-xs text-muted">{code}</code> : null)}
      </figcaption>
    </figure>
  );
}

const BEHAVIOUR: [string, string][] = [
  ["Peel", "Only the dog-eared corner is a handle. Hover lifts it a little; a click tugs it to show where to grab."],
  ["Tear", "Let go early and the label slaps back down. Past the tear point it rips free and the button wakes up."],
  ["Reseal", "Click the action and a fresh seal, with the next serial number, is pressed back on."],
  ["Keyboard", "Focus lifts the corner, Enter or Space peels, and Escape cancels a peel in progress."],
  ["Touch", "The corner tugs once as it scrolls into view, and peeling gives light haptic ticks."],
  ["Reduced motion", "The seal fades away and back instead of peeling, and the decoration is left out."],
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

  return (
    <div className="mx-auto flex max-w-6xl flex-col px-5 sm:px-8">
      <header className="sticky top-0 z-10 -mx-5 flex h-16 items-center justify-between gap-4 bg-background/85 px-5 backdrop-blur sm:-mx-8 sm:px-8">
        <a href="#" className="flex items-center gap-2.5 text-[0.95rem] font-semibold tracking-tight">
          <span aria-hidden className="grid size-6 place-items-center rounded-md bg-foreground text-background">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6h9l3 3v9H6z" />
              <path d="M15 6v3h3" />
            </svg>
          </span>
          TamperSealButton
        </a>
        <Toolbar sound={sound} onSound={toggleSound} />
      </header>

      <main className="flex flex-col gap-16 pb-14 pt-6 sm:gap-20 sm:pt-12">
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div className="rise flex flex-col gap-7">
            <h1 className="text-balance text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[3.25rem]">
              A dangerous button, sealed shut.
            </h1>
            <p className="max-w-[46ch] text-pretty text-[1.05rem] leading-relaxed text-muted">
              The action sits under a silver security label, like the ones on server racks and warranty
              screws. Grab the dog-eared corner and peel. Its adhesive side reads VOID, and past the
              tear point it rips free.
            </p>
            <div className="flex max-w-md flex-col gap-3">
              <Install />
              <p className="text-sm text-muted">
                One file, React 19 and Tailwind v4.{" "}
                <a href={`${REPO}#use-it-in-your-project`} className="font-medium text-foreground underline decoration-line decoration-1 underline-offset-4 transition-colors hover:decoration-foreground">
                  Setup notes
                </a>
              </p>
            </div>
          </div>

          <Specimen
            className="rise [animation-delay:90ms]"
            stage="min-h-72 sm:min-h-[23rem]"
            title="Default"
            aside={
              <ol aria-live="polite" className="flex min-w-0 items-center gap-3 font-mono text-xs text-muted">
                {log.length === 0 ? (
                  <li className="truncate">Drag the top-right corner</li>
                ) : (
                  log.map((line, index) => (
                    <li key={line.id} className={cn("flex shrink-0 items-center gap-1.5", index > 0 && "hidden opacity-50 sm:flex")}>
                      {index === 0 ? <span className="size-1.5 rounded-full bg-signal" /> : null}
                      {line.text}
                    </li>
                  ))
                )}
              </ol>
            }
          >
            <TamperSealButton
              sound={sound}
              className="h-12"
              onSealBreak={() => record("seal broken")}
              onClick={() => record("delete clicked")}
            >
              Delete project
            </TamperSealButton>
          </Specimen>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-xl font-semibold tracking-tight">Variations</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Specimen title="Stays open" code="resealAfter={0}">
              <TamperSealButton sound={sound} resealAfter={0} sealLabel="Break seal to deploy">
                Deploy to production
              </TamperSealButton>
            </Specimen>
            <Specimen title="Stubborn adhesive" code="tearThreshold={0.65}">
              <TamperSealButton sound={sound} tearThreshold={0.65} sealLabel="Authorized personnel only">
                Wipe database
              </TamperSealButton>
            </Specimen>
            <Specimen title="Compact" code='className="h-8"'>
              <TamperSealButton sound={sound} className="h-8" serial={1} sealLabel="Void if removed">
                Revoke keys
              </TamperSealButton>
            </Specimen>
          </div>
        </section>

        <section className="grid gap-12 border-t border-line pt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold tracking-tight">How it behaves</h2>
            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {BEHAVIOUR.map(([term, text]) => (
                <div key={term} className="flex flex-col gap-1.5">
                  <dt className="text-sm font-medium">{term}</dt>
                  <dd className="text-pretty text-sm leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold tracking-tight">Props</h2>
            <div className="overflow-x-auto rounded-xl border border-line bg-panel">
              <table className="w-full text-left font-mono text-[0.78rem]">
                <thead className="text-muted">
                  <tr className="border-b border-line font-sans text-xs">
                    <th className="px-4 py-2.5 font-medium">Prop</th>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Default</th>
                  </tr>
                </thead>
                <tbody>
                  {PROPS.map(([name, type, fallback]) => (
                    <tr key={name} className="border-b border-line last:border-0">
                      <td className="px-4 py-2.5">{name}</td>
                      <td className="px-4 py-2.5 text-muted">{type}</td>
                      <td className="px-4 py-2.5 text-muted">{fallback}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted">
              Any other <code className="font-mono text-[0.8rem] text-foreground">&lt;button&gt;</code> attribute passes
              through. The{" "}
              <a href={`${REPO}#props`} className="font-medium text-foreground underline decoration-line decoration-1 underline-offset-4 transition-colors hover:decoration-foreground">
                full table
              </a>{" "}
              is in the README.
            </p>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-3 border-t border-line py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <kbd>Enter</kbd> peels, <kbd>Esc</kbd> cancels.
        </p>
        <p>
          MIT licensed ·{" "}
          <a href={REPO} className="underline decoration-line decoration-1 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground">
            GitHub
          </a>{" "}
          ·{" "}
          <a href="https://github.com/shadcn-labs/evil-buttons/pull/52" className="underline decoration-line decoration-1 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground">
            Proposed for Evil Buttons
          </a>
        </p>
      </footer>
    </div>
  );
}
