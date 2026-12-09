import * as React from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";

function ThemeToggle() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"));
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <button
      type="button"
      onClick={() => setDark((value) => !value)}
      className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-black/5 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/5"
    >
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

const SOUND_KEY = "tamper-seal-sound";

function SoundToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-black/5 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/5"
    >
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}

function Demo({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-black/[0.07] bg-white/60 dark:border-white/[0.07] dark:bg-white/[0.02]">
      <div className="flex min-h-56 items-center justify-center px-6 py-14">{children}</div>
      <div className="flex items-baseline justify-between gap-4 border-t border-black/[0.07] px-5 py-3 text-sm dark:border-white/[0.07]">
        <span className="font-medium">{title}</span>
        <span className="text-neutral-500">{note}</span>
      </div>
    </section>
  );
}

export function App() {
  const [log, setLog] = React.useState<string[]>([]);
  const record = (line: string) => setLog((lines) => [line, ...lines].slice(0, 4));
  // Off until asked for, and remembered between visits.
  const [sound, setSound] = React.useState(() => localStorage.getItem(SOUND_KEY) === "on");
  const toggleSound = (on: boolean) => {
    setSound(on);
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  };

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-10 px-5 py-16 sm:py-24">
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">TamperSealButton</h1>
          <div className="flex items-center gap-2">
            <SoundToggle on={sound} onChange={toggleSound} />
            <ThemeToggle />
          </div>
        </div>
        <p className="text-pretty text-neutral-600 dark:text-neutral-400">
          A dangerous action behind a silver security label, like the ones on server racks and
          warranty screws. Grab the dog-eared corner and peel it off. Its adhesive side reads VOID,
          and past the tear point it rips free. Click the button and a fresh seal is pressed back on.
        </p>
      </header>

      <Demo title="Default" note="Drag the top-right corner">
        <TamperSealButton
          sound={sound}
          onSealBreak={() => record("Seal broken")}
          onClick={() => record("Delete project clicked")}
        >
          Delete project
        </TamperSealButton>
      </Demo>

      {log.length > 0 ? (
        <ol className="-mt-6 flex flex-col gap-1 font-mono text-xs text-neutral-500" aria-live="polite">
          {log.map((line, index) => (
            <li key={`${line}-${log.length - index}`}>→ {line}</li>
          ))}
        </ol>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Demo title="Stays open" note="resealAfter={0}">
          <TamperSealButton sound={sound} resealAfter={0} sealLabel="Break seal to deploy">Deploy to production</TamperSealButton>
        </Demo>
        <Demo title="Stubborn adhesive" note="tearThreshold={0.65}">
          <TamperSealButton sound={sound} tearThreshold={0.65} sealLabel="Authorized personnel only">Wipe database</TamperSealButton>
        </Demo>
      </div>

      <footer className="text-sm text-neutral-500">
        Keyboard: <kbd className="font-sans">Enter</kbd> peels the seal, <kbd className="font-sans">Escape</kbd>{" "}
        cancels a peel. Source and install notes in the{" "}
        <a className="underline underline-offset-4" href="https://github.com/dhruxvsharma/tamper-seal-button">
          GitHub repo
        </a>
        .
      </footer>
    </main>
  );
}
