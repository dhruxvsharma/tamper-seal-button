import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";

export const SITE = "https://tamper-seal-button.vercel.app";
export const REPO = "https://github.com/dhruxvsharma/tamper-seal-button";
export const REGISTRY = `${SITE}/r/tamper-seal-button.json`;
export const GITHUB = "https://github.com/dhruxvsharma";
export const X = "https://x.com/dhruxvsharma";
export const LINKEDIN = "https://www.linkedin.com/in/dhruxvsharma/";
export const FACE = "https://github.com/dhruxvsharma.png?size=240";

/** Other things I've made, with their link-preview pictures. */
export const MORE = [
  { name: "Bubble Wrap Button", href: "https://bubble-wrap-button.vercel.app", image: "https://bubble-wrap-button.vercel.app/og.png?v=2", focus: "84% 47%", text: "Pop a few bubbles before it will press." },
  { name: "Safety Match", href: "https://safety-match.vercel.app", image: "https://safety-match.vercel.app/og.png", focus: "92% 45%", text: "Strike it along the box to light it." },
  { name: "Notchbar", href: "https://notchbar-kappa.vercel.app", image: "https://notchbar-kappa.vercel.app/og.png", focus: "100% 60%", text: "The navbar at the top of this page." },
];

/** Links that leave the page open in a new tab; anchors within it stay put. */
export const away = (href: string) => (/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

export const wrap = "px-5 sm:px-7";

export function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return [copied, copy] as const;
}

export function useWidth<T extends HTMLElement>(initial: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current!;
    const read = () => setWidth(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export const heading = "text-[1.5rem] leading-tight font-semibold tracking-[-0.032em]";

/** `flush` content runs the full width of the strip, edge to edge. */
export function Section({ id, title, intro, flush, children }: { id: string; title: string; intro?: ReactNode; flush?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <div className="perforation" aria-hidden />
      <div className={cn(wrap, "pt-10 pb-6")}>
        <h2 id={`${id}-title`} className={heading}>
          {title}
        </h2>
        {intro ? <p className="mt-1.5 text-pretty text-muted">{intro}</p> : null}
      </div>
      <div className={flush ? "border-t border-line" : cn(wrap, "pb-11")}>{children}</div>
    </section>
  );
}

/** A command that copies itself when you press it. */
export function CopyLine({ text, shown, solid }: { text: string; shown?: ReactNode; solid?: boolean }) {
  const [copied, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(text)} className={cn("btn w-full min-w-0 !justify-between text-left", solid && "btn-solid")}>
      <span className="min-w-0 truncate font-mono text-[0.78rem]">{shown ?? text}</span>
      <span className={cn("inline-flex items-center gap-1.5 text-[0.82rem]", !solid && "text-muted")}>
        <span key={String(copied)} className="swap-in">
          <Icon name={copied ? "check" : "copy"} />
        </span>
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </span>
    </button>
  );
}
