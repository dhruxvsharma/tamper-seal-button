import { useEffect, useRef, useState, type ComponentProps, type RefObject } from "react";
import { flushSync } from "react-dom";
import { StarOnGitHub } from "@/components/star-on-github";
import { Notchbar, PanelCards, PanelGrid, PanelHeader, PanelSplit, type NavItem } from "@/components/notchbar/notchbar";
import "@/components/notchbar/notchbar.css";
import { cn } from "@/lib/utils";
import { Playground } from "@/playground";
import { InUse, Install, Questions } from "@/site/docs";
import { Footer } from "@/site/footer";
import { HowItWorks } from "@/site/how-it-works";
import { Icon } from "@/site/icons";
import { Maker } from "@/site/maker";
import { Mark } from "@/site/mark";
import { Specimen, type SealState } from "@/site/specimen";
import { away, CopyLine, FACE, LINKEDIN, MORE, REGISTRY, REPO, Section, wrap, X } from "@/site/shared";

const SOUND_KEY = "tamper-seal-sound";

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const apply = (next: boolean) => {
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  const toggle = () => {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(!dark);
    document.startViewTransition(() => flushSync(() => apply(!dark)));
  };
  return [dark, toggle] as const;
}

/** The button's own state, read from its data-state as it changes. */
function useSealState(ref: RefObject<HTMLButtonElement | null>) {
  const [state, setState] = useState<SealState>("sealed");
  useEffect(() => {
    const el = ref.current!;
    const read = () => setState((el.dataset.state as SealState) ?? "sealed");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-state"] });
    return () => mo.disconnect();
  }, [ref]);
  return state;
}

/* ------------------------------------------------------------------- hero */

function Hero({ sound, state, button }: { sound: boolean; state: SealState; button: RefObject<HTMLButtonElement | null> }) {
  return (
    <section id="top" aria-labelledby="name">
      <Specimen sound={sound} state={state} button={button} />
      <div className={cn(wrap, "grid gap-x-10 gap-y-7 border-t border-line py-8 sm:py-9 md:grid-cols-[minmax(0,1fr)_19.5rem]")}>
        <div>
          <h1 id="name" className="text-[2.15rem] leading-[1.05] font-semibold tracking-[-0.04em] sm:text-[2.5rem]">
            Tamper Seal Button
          </h1>
          <p className="mt-3 max-w-[27rem] leading-relaxed text-pretty text-muted">
            A React button for the things you can’t undo. The action sits under a security label, and nothing happens until someone peels it off.
          </p>
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-5 md:pt-1.5">
          <div className="flex flex-col gap-2">
            <CopyLine solid text={`npx shadcn@latest add ${REGISTRY}`} shown="npx shadcn add tamper-seal…" />
            <div className="grid grid-cols-2 gap-2">
              <a href="#playground" className="btn">
                Playground
              </a>
              <a href={REPO} {...away(REPO)} className="btn">
                <Icon name="github" /> Source
              </a>
            </div>
          </div>
          <a href={X} {...away(X)} className="group flex items-center gap-2.5 text-[0.88rem]">
            <img src={FACE} alt="" width={28} height={28} className="size-7 rounded-full bg-well" />
            <span>
              Made by <span className="font-medium">Dhruv Sharma</span> <span className="text-subtle transition-colors group-hover:text-foreground">@dhruxvsharma</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ navbar */

function SiteLink(props: ComponentProps<"a"> & { href: string }) {
  return <a {...props} {...away(props.href)} />;
}

const NAV: NavItem[] = [
  { label: "Playground", href: "#playground" },
  { label: "How it works", href: "#how" },
  { label: "Install", href: "#install" },
  { label: "About me", href: "#maker" },
  {
    label: "More",
    width: "35rem",
    panel: () => (
      <PanelSplit
        leftWidth="20rem"
        left={
          <>
            <PanelHeader title="More from Dhruv" />
            <PanelCards
              items={MORE.map((m) => ({
                href: m.href,
                title: m.name,
                text: m.text,
                icon: <img src={m.image} alt="" style={{ objectPosition: m.focus, transformOrigin: m.focus }} />,
              }))}
            />
          </>
        }
        right={
          <PanelGrid
            title="Elsewhere"
            links={[
              { href: REPO, label: "Source", icon: <Icon name="github" className="size-3" /> },
              { href: REGISTRY, label: "Registry", icon: <Icon name="box" className="size-3" /> },
              { href: `${REPO}/issues`, label: "Issues", icon: <Icon name="issue" className="size-3" /> },
              { href: X, label: "X", icon: <Icon name="x" className="size-3" /> },
              { href: LINKEDIN, label: "LinkedIn", icon: <Icon name="linkedin" className="size-3" /> },
            ]}
          />
        }
      />
    ),
    mobile: [...MORE.map((m) => ({ label: m.name, href: m.href })), { label: "Dhruv on X", href: X }, { label: "Source on GitHub", href: REPO }],
  },
];

/** Notchbar, my navbar. The mark's corner comes up along with the seal in the hero. */
function SiteNav({ open, sound, onSound }: { open: boolean; sound: boolean; onSound: (on: boolean) => void }) {
  const [dark, toggle] = useTheme();
  return (
    <Notchbar
      className="site-nav"
      brand={{ name: "Tamper Seal", href: "#top", label: "Tamper Seal Button, back to the top", mark: <Mark open={open} className="nb-site-mark" /> }}
      items={NAV}
      linkComponent={SiteLink}
      accent="var(--accent)"
      maxWidth={796}
      extra={
        <>
          <button type="button" aria-pressed={sound} onClick={() => onSound(!sound)} aria-label="Sound" title={sound ? "Sound is on" : "Sound is off"} className="nb-icon-btn">
            <span key={String(sound)} className="swap-in">
              <Icon name={sound ? "soundOn" : "soundOff"} />
            </span>
          </button>
          <button type="button" onClick={toggle} aria-label={dark ? "Switch to light" : "Switch to dark"} className="nb-icon-btn">
            <span key={String(dark)} className="swap-in">
              <Icon name={dark ? "sun" : "moon"} />
            </span>
          </button>
          <StarOnGitHub label="Star" repo="dhruxvsharma/tamper-seal-button" mark={<Icon name="github" />} />
        </>
      }
    />
  );
}

/* -------------------------------------------------------------------- page */

export function App() {
  // Off until asked for, and remembered between visits.
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) === "on");
  const toggleSound = (on: boolean) => {
    setSound(on);
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  };
  const button = useRef<HTMLButtonElement>(null);
  const state = useSealState(button);
  return (
    <>
      <SiteNav open={state !== "sealed"} sound={sound} onSound={toggleSound} />
      <div className="strip">
        <main>
        <Hero sound={sound} state={state} button={button} />
        <Section flush id="playground" title="Make it yours" intro="Change the words, the glue and the size, then copy the code.">
          <Playground sound={sound} onSound={toggleSound} />
        </Section>
        <HowItWorks />
        <InUse sound={sound} />
        <Install />
        <Questions />
        <Maker />
      </main>
      <Footer />
      </div>
    </>
  );
}
