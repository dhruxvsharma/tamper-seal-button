import { useEffect, useRef, useState, type ComponentProps, type RefObject } from "react";
import { flushSync } from "react-dom";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { StarOnGitHub } from "@/components/star-on-github";
import { Notchbar, PanelCards, PanelGrid, PanelHeader, PanelSplit, type NavItem } from "@/components/notchbar/notchbar";
import "@/components/notchbar/notchbar.css";
import { cn } from "@/lib/utils";
import { Playground } from "@/playground";
import { InUse, Install, Questions } from "@/site/docs";
import { Engraving } from "@/site/engraving";
import { Footer } from "@/site/footer";
import { HowItWorks } from "@/site/how-it-works";
import { Icon } from "@/site/icons";
import { Maker } from "@/site/maker";
import { Mark } from "@/site/mark";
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

type SealState = "sealed" | "peeling" | "tearing" | "armed" | "fired";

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

const SAYS: Record<SealState, string> = {
  sealed: "Sealed. Pull the lifted corner.",
  peeling: "Keep pulling, or it sticks back down.",
  tearing: "And it’s off.",
  armed: "Unlocked. This press counts.",
  fired: "Done. A fresh seal is on its way.",
};

function Hero({ sound, state, button }: { sound: boolean; state: SealState; button: RefObject<HTMLButtonElement | null> }) {
  return (
    <section id="top" aria-labelledby="name">
      <div className="relative grid h-[clamp(340px,56svh,560px)] place-items-center pt-14">
        <Engraving mood={state === "sealed" ? "calm" : state === "peeling" ? "strained" : "broken"} at={0.56} />
        <div className="relative flex flex-col items-center">
          <TamperSealButton
            ref={button}
            sound={sound}
            className="h-16 w-[min(20rem,calc(100vw-2.5rem))] rounded-[18px] text-[18px] sm:h-[88px] sm:w-[30rem] sm:rounded-[24px] sm:text-[23px]"
          >
            Delete project
          </TamperSealButton>
          <p aria-live="polite" className="absolute top-full mt-7 text-center text-[0.95rem] whitespace-nowrap text-muted">
            <span key={state} className="line-in inline-block">
              {SAYS[state]}
            </span>
          </p>
        </div>
      </div>

      <div className={cn(wrap, "pb-16 sm:pb-20")}>
        <h1 id="name" className="-ml-[0.04em] text-[clamp(3.5rem,11.2vw,8.35rem)] leading-[0.9] font-semibold tracking-[-0.06em]">
          Tamper Seal Button
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_29rem] lg:gap-16">
          <div>
            <p className="max-w-[36rem] text-[1.2rem] leading-[1.5] tracking-[-0.01em] text-pretty text-muted">
              A React button for the things you can’t undo. The action sits under a security label, and nothing happens until someone peels it off.
            </p>
            <a href={X} {...away(X)} className="group mt-6 inline-flex items-center gap-3 text-[0.97rem]">
              <img src={FACE} alt="" width={40} height={40} className="size-10 rounded-full bg-well" />
              <span className="leading-snug">
                <span className="block font-medium">Designed and built by Dhruv Sharma</span>
                <span className="text-subtle transition-colors group-hover:text-foreground">@dhruxvsharma</span>
              </span>
            </a>
          </div>
          <div className="flex min-w-0 flex-col gap-2.5 lg:pt-1">
            <CopyLine solid text={`npx shadcn@latest add ${REGISTRY}`} shown="npx shadcn add tamper-seal-button" />
            <div className="grid grid-cols-2 gap-2.5">
              <a href="#playground" className="btn">
                Try the playground
              </a>
              <a href={REPO} {...away(REPO)} className="btn">
                <Icon name="github" /> Source
              </a>
            </div>
          </div>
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
      maxWidth={1120}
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
          <StarOnGitHub repo="dhruxvsharma/tamper-seal-button" mark={<Icon name="github" />} />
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
      <main>
        <Hero sound={sound} state={state} button={button} />
        <Section id="playground" title="Make it yours" intro="Change the words, the glue and the size, then copy the code.">
          <Playground sound={sound} onSound={toggleSound} />
        </Section>
        <HowItWorks />
        <InUse sound={sound} />
        <Install />
        <Questions />
        <Maker />
      </main>
      <Footer />
    </>
  );
}
