import { useState, type ReactNode } from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { away, CopyLine, REGISTRY, REPO, Section } from "./shared";

/* ------------------------------------------------------------------ in use */

function Use({ title, text, children, className }: { title: string; text: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={cn("flex min-w-0 flex-col p-5 sm:p-7", className)}>
      <div className="grid flex-1 place-items-center pb-6">{children}</div>
      <figcaption className="text-[0.87rem] leading-relaxed text-pretty text-muted">
        <span className="font-medium text-foreground">{title}.</span> {text}
      </figcaption>
    </figure>
  );
}

const Code = ({ children }: { children: ReactNode }) => <code className="font-mono text-[0.88em] whitespace-nowrap text-foreground">{children}</code>;

export function InUse({ sound }: { sound: boolean }) {
  return (
    <Section flush id="in-use" title="For the buttons that scare you" intro="These are all the real component. Go on, nothing here gets deleted.">
      <div className="grid bg-field max-md:divide-y max-md:divide-line md:grid-cols-2">
        <Use
          className="md:row-span-2 md:border-r md:border-line"
          title="A danger zone"
          text={
            <>
              The label asks for attention before the action does. <Code>resealAfter</Code> puts a fresh seal on once it’s been used.
            </>
          }
        >
          <div className="w-full">
            <p className="text-[1.1rem] leading-tight font-semibold tracking-[-0.02em]">Delete this workspace</p>
            <p className="mt-1.5 text-[0.9rem] leading-relaxed text-pretty text-muted">Everything in Northwind goes with it, and support can’t bring it back.</p>
            <dl className="my-5 divide-y divide-line border-y border-line text-[0.87rem]">
              {[
                ["Projects", "14"],
                ["Members", "3"],
                ["Files", "2,308"],
                ["Storage", "212 GB"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <TamperSealButton sound={sound} serial={2086} sealLabel="Break to delete" className="w-full">
              Delete workspace
            </TamperSealButton>
          </div>
        </Use>
        <Use
          className="md:border-b md:border-line"
          title="Production data"
          text={
            <>
              More glue for bigger mistakes. <Code>tearThreshold={"{0.65}"}</Code> asks for a longer pull.
            </>
          }
        >
          <div className="flex w-full flex-col gap-4">
            <p className="font-mono text-[0.82rem] leading-relaxed">
              <span className="text-accent">DROP TABLE</span> orders;
              <span className="mt-1 block text-subtle">1,204,118 rows on production</span>
            </p>
            <TamperSealButton sound={sound} serial={731} tearThreshold={0.65} sealLabel="Authorised only" className="w-full">
              Drop table
            </TamperSealButton>
          </div>
        </Use>
        <Use
          title="A small one"
          text={
            <>
              The seal follows the button’s height, so <Code>h-9</Code> just works.
            </>
          }
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-4">
            <p className="leading-snug">
              <span className="block font-medium">Studio iPad</span>
              <span className="text-[0.85rem] text-subtle">Last seen 2 minutes ago</span>
            </p>
            <TamperSealButton sound={sound} serial={58} sealLabel="Void if removed" className="h-9 min-w-48 text-[13px]">
              Wipe device
            </TamperSealButton>
          </div>
        </Use>
      </div>
    </Section>
  );
}

/* ----------------------------------------------------------------- install */

const RUN = { pnpm: "pnpm dlx", npm: "npx", yarn: "yarn dlx", bun: "bunx --bun" };
const ADD = { pnpm: "pnpm add", npm: "npm install", yarn: "yarn add", bun: "bun add" };
type Manager = keyof typeof RUN;

const USAGE = `import { TamperSealButton } from "@/components/tamper-seal-button";

<TamperSealButton onClick={() => deleteProject()}>
  Delete project
</TamperSealButton>`;

const PROPS: [name: string, type: string, def: string | null, text: string][] = [
  ["children", "ReactNode", '"Delete project"', "The action, revealed once the seal is off."],
  ["sealLabel", "string", '"Peel to unlock"', "What’s printed on the seal. Screen readers hear it too."],
  ["serial", "number", "4213", "The first seal’s number. Each new one counts up."],
  ["tearThreshold", "number", "0.4", "How much has to be lifted, from 0 to 1, for it to tear."],
  ["resealAfter", "number", "1600", "Milliseconds before a fresh seal goes on. 0 leaves it off."],
  ["onSealBreak", "() => void", null, "Called the moment the seal tears."],
  ["onClick", "MouseEventHandler", null, "Called only when the seal is off."],
  ["sound", "boolean", "false", "Crackle, rip and reseal, made in the browser."],
];

export function Install() {
  const [pm, setPm] = useState<Manager>(() => {
    const kept = localStorage.getItem("package-manager");
    return kept && kept in RUN ? (kept as Manager) : "pnpm";
  });
  const pick = (m: Manager) => {
    setPm(m);
    localStorage.setItem("package-manager", m);
  };
  return (
    <Section id="install" title="Add it to your project" intro="You need React 19 and Tailwind CSS 4. The component is one file, and it’s yours to change.">
      <div role="group" aria-label="Package manager" className="mb-2.5 flex gap-1">
        {(Object.keys(RUN) as Manager[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === pm}
            onClick={() => pick(m)}
            className={cn("h-8 rounded-[8px] px-3 text-[0.84rem] font-medium transition-colors", m === pm ? "bg-foreground/10 text-foreground" : "text-subtle hover:text-foreground")}
          >
            {m}
          </button>
        ))}
      </div>
      <CopyLine text={`${RUN[pm]} shadcn@latest add ${REGISTRY}`} />
      <pre className="mt-2.5 overflow-x-auto rounded-[11px] bg-field px-4 py-4 font-mono text-[0.78rem] leading-[1.7] text-muted shadow-[inset_0_0_0_1px_var(--line)]" tabIndex={0} aria-label="How to use it">
        <code>{USAGE}</code>
      </pre>
      <p className="mt-6 mb-2.5 text-[0.9rem] text-pretty text-muted">
        Without shadcn, copy{" "}
        <a className="link" href={`${REPO}/blob/main/src/components/tamper-seal-button.tsx`} {...away(REPO)}>
          tamper-seal-button.tsx
        </a>{" "}
        and add what it uses:
      </p>
      <CopyLine text={`${ADD[pm]} motion clsx tailwind-merge`} />

      <h3 id="props" className="mt-11 mb-3 text-[1.05rem] font-semibold tracking-[-0.02em]">
        Props
      </h3>
      <dl className="border-t border-line">
        {PROPS.map(([name, type, def, text]) => (
          <div key={name} className="grid gap-x-6 gap-y-1 border-b border-line py-2.5 md:grid-cols-[8.5rem_minmax(0,1fr)_auto] md:items-baseline">
            <dt className="font-mono text-[0.8rem]">{name}</dt>
            <dd className="text-[0.87rem] text-muted max-md:order-last">{text}</dd>
            <dd className="font-mono text-[0.75rem] text-subtle">
              {type}
              {def ? <span className="text-foreground"> = {def}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[0.87rem] text-subtle">Every other button attribute is passed straight through.</p>
    </Section>
  );
}

/* --------------------------------------------------------------- questions */

// The same questions and answers are in index.html's structured data. Change them together.
const QUESTIONS: [string, string][] = [
  [
    "Should I use this instead of a confirmation dialog?",
    "For a single clear action, yes. It keeps the check on the button itself, so people don’t learn to click through a pop-up. If you need to explain what will be lost, keep the dialog and put the seal on its button.",
  ],
  [
    "Does it work with a keyboard and a screen reader?",
    "Yes. Focusing the button lifts the corner, Enter or Space peels the seal, and a second press runs the action. Escape cancels a peel. Screen readers hear the action’s name and that it’s sealed.",
  ],
  [
    "What about touch screens and reduced motion?",
    "On touch, the corner tugs once when it scrolls into view to show where to pull, and peeling gives light vibration where the phone supports it. With reduced motion on, the seal fades away and back instead of peeling.",
  ],
  ["Does it work with Next.js?", "Yes. The file starts with “use client”, so it works in the App Router. It needs React 19 and Tailwind CSS 4."],
  ["Can I use it for something other than deleting?", "Yes. Both labels are yours to set. The dustbin icon is drawn inside the file, so swap it there for one that suits your action."],
  ["Is it free?", "Yes. It’s open source under the MIT licence, for personal and commercial work."],
];

export function Questions() {
  return (
    <Section id="questions" title="Good questions">
      <div className="border-t border-line">
        {QUESTIONS.map(([q, a]) => (
          <details key={q} className="border-b border-line">
            <summary className="flex items-center justify-between gap-6 py-3 text-[0.95rem] font-medium tracking-[-0.01em]">
              {q}
              <Icon name="plus" className="plus text-subtle" />
            </summary>
            <p className="max-w-[40rem] pb-4 text-[0.9rem] leading-relaxed text-pretty text-muted">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
