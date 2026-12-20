import { useRef, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { medallion } from "./engraving";
import { Hologram } from "./hologram";
import { Icon, type IconName } from "./icons";
import { away, FACE, GITHUB, LINKEDIN, MORE, wrap, X } from "./shared";

const MEDALLION = medallion([
  [80, 16, 12, 14],
  [58, 12, 10, 12],
  [38, 9, 8, 10],
]);
const LINKS: { href: string; icon: IconName; label: string }[] = [
  { href: X, icon: "x", label: "Follow on X" },
  { href: LINKEDIN, icon: "linkedin", label: "LinkedIn" },
  { href: GITHUB, icon: "github", label: "GitHub" },
];

/** Who made it, beside a foil sticker that catches the light as you move over it. */
export function Maker() {
  const card = useRef<HTMLDivElement>(null);
  const tilt = (e: PointerEvent) => {
    const r = card.current!.getBoundingClientRect();
    const t = (((e.clientX - r.left) / r.width) * 2 + (e.clientY - r.top) / r.height) / 3;
    card.current!.style.setProperty("--tilt", t.toFixed(3));
  };
  return (
    <section id="maker" aria-labelledby="maker-title">
      <div className="perforation" aria-hidden />
      <div ref={card} onPointerMove={tilt} className={cn(wrap, "certificate relative flex items-center justify-between gap-8 overflow-hidden py-10 sm:pr-14")}>
        <div className="relative z-10 min-w-0">
          <div className="flex items-center gap-3.5">
            <img src={FACE} alt="Dhruv Sharma" width={52} height={52} loading="lazy" className="size-[52px] rounded-full bg-well" />
            <h2 id="maker-title" className="text-[1.75rem] leading-tight font-semibold tracking-[-0.038em]">
              Hi, I’m Dhruv Sharma
            </h2>
          </div>
          <p className="mt-4 max-w-[27rem] leading-relaxed text-pretty text-muted">
            I designed and built this button. I’m a designer learning design engineering, with a soft spot for interfaces you can feel. If you make something with it, I’d love to see it.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {LINKS.map((m, i) => (
              <a key={m.label} href={m.href} target="_blank" rel="me noopener noreferrer" className={cn("btn", i === 0 && "btn-solid")}>
                <Icon name={m.icon} className="size-3.5" />
                {m.label}
              </a>
            ))}
          </div>
        </div>
        <div className="relative shrink-0 max-sm:hidden">
          <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute top-1/2 left-1/2 w-[290%] max-w-none -translate-1/2" fill="none" style={{ stroke: "var(--engrave)" }}>
            <path d={MEDALLION} strokeWidth=".26" />
          </svg>
          <Hologram className="relative size-[158px] -rotate-[8deg]" />
        </div>
      </div>

      <div className={cn(wrap, "border-t border-line pt-7 pb-10")}>
        <h3 className="mb-4 text-[1.05rem] font-semibold tracking-[-0.02em]">More things I’ve made</h3>
        <ul className="grid gap-4 sm:grid-cols-3">
          {MORE.map((m) => (
            <li key={m.name}>
              <a href={m.href} {...away(m.href)} className="group block max-sm:flex max-sm:items-center max-sm:gap-4">
                <span className="block aspect-[1200/630] max-sm:w-[7.5rem] max-sm:shrink-0 overflow-hidden rounded-[11px] bg-field shadow-[0_0_0_1px_var(--line)]">
                  <img
                    src={m.image}
                    alt=""
                    loading="lazy"
                    width={1200}
                    height={630}
                    className="size-full object-cover transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                  />
                </span>
                <span className="block min-w-0">
                <span className="mt-2.5 flex items-center gap-1.5 text-[0.9rem] font-medium max-sm:mt-0">
                  {m.name}
                  <Icon name="out" className="size-3 text-subtle transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </span>
                <span className="block text-[0.85rem] text-muted">{m.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
