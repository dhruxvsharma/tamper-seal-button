import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { tipFor } from "./fold";
import { Microprint, Padlock, SealArt } from "./seal-art";
import { Section } from "./shared";

const ART = { w: 560, h: 98, r: 25 };
/** A corner that's as good as flat. */
const FLAT = 0.012;
const ZONES = [
  { from: 0, to: 0.4, label: "Under 40% lifted", title: "It sticks back down", text: "Let go before the tear point and the label lies flat again. A slip or a stray click never gets further than this." },
  { from: 0.4, to: 0.75, label: "40 to 75% lifted", title: "It tears off", text: "Let go past the tear point and the seal comes away. The button underneath wakes up, ready to press." },
  { from: 0.75, to: 1, label: "Over 75% lifted", title: "It tears by itself", text: "Keep pulling and you don’t even have to let go. There isn’t enough glue left to hold on." },
];

/** A peel you can drive by hand: lift it, let go, and it does what the button would. */
export function HowItWorks() {
  const [share, setShare] = useState(0.26);
  const [torn, setTorn] = useState(false);
  const [serial, setSerial] = useState(4213);
  const still = useReducedMotion();
  const timer = useRef<number | undefined>(undefined);
  const run = useRef<{ stop: () => void } | null>(null);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      run.current?.stop();
    },
    [],
  );

  const tear = () => {
    setTorn(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTorn(false);
      setSerial((n) => n + 1);
      setShare(FLAT);
    }, 1900);
  };
  const move = (next: number) => {
    if (torn) return;
    run.current?.stop();
    setShare(Math.max(FLAT, next));
    if (next >= 0.75) tear();
  };
  const release = () => {
    if (torn) return;
    if (share >= 0.4) return tear();
    run.current = animate(share, FLAT, { type: "spring", stiffness: 420, damping: 30, onUpdate: (v) => setShare(Math.max(FLAT, v)) });
  };

  const at = ZONES.findIndex((z) => share < z.to);
  return (
    <Section id="how" title="Pull, and see when it gives" intro="Drag the handle to lift the seal, then let go. What happens next depends on how far you got.">
      <div className="overflow-hidden rounded-[20px] bg-field shadow-[inset_0_0_0_1px_var(--line)]">
        <div className="grid place-items-center px-5 pt-14 pb-2 sm:px-10 sm:pt-16">
          <svg
            viewBox={`-20 -14 ${ART.w + 40} ${ART.h + 130}`}
            className="w-full max-w-[680px] overflow-visible"
            role="img"
            aria-label={torn ? "The seal has torn off" : `The seal, ${Math.round(share * 100)} percent lifted`}
          >
            <defs>
              <linearGradient id="how-btn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#34353a" />
                <stop offset="1" stopColor="#141518" />
              </linearGradient>
            </defs>
            <rect x="-7" y="-7" width={ART.w + 14} height={ART.h + 14} rx={ART.r + 7} fill="url(#how-btn)" stroke="#000" />
            <rect x="-6" y="-6" width={ART.w + 12} height={ART.h + 12} rx={ART.r + 6} fill="none" stroke="#fff" strokeOpacity=".13" />
            <text x={ART.w / 2} y={ART.h / 2 + 10} textAnchor="middle" fill="#f4f4f5" fontSize="29" fontWeight="500" letterSpacing="-.4" style={{ opacity: torn ? 1 : 0.4, transition: "opacity 300ms ease" }}>
              Delete project
            </text>
            <motion.g
              key={serial}
              initial={serial === 4213 || still ? false : { opacity: 0, y: -26, scale: 1.04 }}
              animate={torn ? (still ? { opacity: 0 } : { opacity: 0, x: -150, y: 120, rotate: -24 }) : { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
              transition={torn ? { duration: 0.62, ease: [0.3, 0, 0.7, 0.6] } : { type: "spring", stiffness: 520, damping: 32 }}
            >
              <SealArt {...ART} tip={tipFor(ART.w, ART.h, ART.r, share)}>
                <Microprint {...ART} inset={7} size={5.4} text="SECURITY SEAL · VOID IF REMOVED · " />
                <Padlock x={30} y={31} size={36} />
                <text x="84" y={ART.h / 2 + 10} fill="#191b20" fontSize="30" fontWeight="600" letterSpacing="-.6">
                  Peel to unlock
                </text>
                <text x={ART.w - 84} y={ART.h / 2 + 8} textAnchor="middle" fill="#3f4550" fontSize="20" fontFamily="JetBrains Mono, monospace">
                  {serial}
                </text>
              </SealArt>
            </motion.g>
          </svg>
        </div>

        <div className="relative mx-5 sm:mx-10">
          <div aria-hidden className="absolute inset-x-[13px] top-1/2 flex h-2.5 -translate-y-1/2 gap-1">
            {ZONES.map((z, i) => (
              <span key={z.title} className="relative overflow-hidden rounded-full bg-foreground/[0.12]" style={{ width: `${(z.to - z.from) * 100}%` }}>
                <span
                  className={cn("absolute inset-y-0 left-0 rounded-full", i === 0 ? "bg-foreground/60" : "bg-accent")}
                  style={{ width: `${Math.min(1, Math.max(0, (share - z.from) / (z.to - z.from))) * 100}%` }}
                />
              </span>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(share * 100)}
            aria-label="How far the seal is lifted"
            aria-valuetext={`${Math.round(share * 100)} percent lifted`}
            onChange={(e) => move(Number(e.target.value) / 100)}
            onPointerUp={release}
            className="scrub relative block"
          />
        </div>

        <ol className="mt-5 grid border-t border-line max-md:divide-y max-md:divide-line md:grid-cols-[40fr_35fr_25fr] md:divide-x md:divide-line">
          {ZONES.map((z, i) => (
            <li key={z.title} className={cn("px-5 py-6 transition-colors duration-300 sm:px-10 md:px-7 md:first:pl-10", i === at && "bg-well")}>
              <p className={cn("text-[0.9rem] transition-colors duration-300", i === at ? "text-accent" : "text-subtle")}>{z.label}</p>
              <h3 className="mt-1.5 text-[1.12rem] font-semibold tracking-[-0.02em]">{z.title}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-pretty text-muted">{z.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
