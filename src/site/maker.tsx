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

/** Who made it: a certificate of authenticity, with an engraved border and a foil sticker. */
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
      <div className={cn(wrap, "py-20 sm:py-28")}>
        <div ref={card} onPointerMove={tilt} className="certificate relative overflow-hidden rounded-[24px] bg-field p-3 shadow-[inset_0_0_0_1px_var(--line)]">
          <div className="relative grid items-center gap-10 rounded-[14px] border border-line px-6 py-10 outline outline-offset-[3px] outline-line sm:px-12 sm:py-14 md:grid-cols-[minmax(0,1fr)_auto] lg:px-16">
            <div className="relative z-10">
              <div className="flex items-center gap-4">
                <img src={FACE} alt="Dhruv Sharma" width={72} height={72} loading="lazy" className="size-[72px] rounded-full bg-well" />
                <p className="text-[1.02rem] leading-snug text-muted">
                  A genuine, handmade
                  <br />
                  button by
                </p>
              </div>
              <h2 id="maker-title" className="mt-6 text-[clamp(2.7rem,6.6vw,4.9rem)] leading-[0.95] font-semibold tracking-[-0.055em]">
                Dhruv Sharma
              </h2>
              <p className="mt-5 max-w-[33rem] text-[1.1rem] leading-relaxed text-pretty text-muted">
                I’m a designer learning design engineering, with a soft spot for interfaces you can feel. I also edit video and create content. If you build something with this, I’d love to see it.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                {LINKS.map((m, i) => (
                  <a key={m.label} href={m.href} target="_blank" rel="me noopener noreferrer" className={cn("btn", i === 0 && "btn-solid")}>
                    <Icon name={m.icon} className="size-[15px]" />
                    {m.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-7 max-md:justify-between max-md:gap-4 md:flex-col">
              <div className="relative shrink-0">
                <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute top-1/2 left-1/2 w-[285%] max-w-none -translate-1/2" fill="none" style={{ stroke: "var(--engrave)" }}>
                  <path d={MEDALLION} strokeWidth=".22" />
                </svg>
                <Hologram className="relative size-[230px] -rotate-[8deg] max-lg:size-[190px] max-sm:size-[138px]" />
              </div>
              <div aria-hidden className="relative w-[190px] text-center max-sm:w-[120px]">
                <span className="block -rotate-[4deg] font-hand text-[3.2rem] leading-none font-medium max-sm:text-[2.5rem]">Dhruv</span>
                <span className="mt-1 block border-t border-foreground/25 pt-2 text-[0.9rem] text-subtle">Signed by the maker</span>
              </div>
            </div>
          </div>
        </div>

        <h3 className="mt-16 mb-6 text-[1.5rem] font-semibold tracking-[-0.03em]">More things I’ve made</h3>
        <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-3">
          {MORE.map((m) => (
            <li key={m.name}>
              <a href={m.href} {...away(m.href)} className="group block">
                <span className="block aspect-[1200/630] overflow-hidden rounded-[14px] bg-field shadow-[0_0_0_1px_var(--line)]">
                  <img
                    src={m.image}
                    alt=""
                    loading="lazy"
                    width={1200}
                    height={630}
                    className="size-full object-cover transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                  />
                </span>
                <span className="mt-3.5 flex items-center gap-1.5 font-semibold tracking-[-0.015em]">
                  {m.name}
                  <Icon name="out" className="size-3.5 text-subtle transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </span>
                <span className="mt-0.5 block text-[0.95rem] text-muted">{m.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
