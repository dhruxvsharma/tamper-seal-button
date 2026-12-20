import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { fold, reach, tipFor, type Point } from "./fold";
import { Icon } from "./icons";
import { Microprint, Padlock, SealArt } from "./seal-art";
import { away, GITHUB, LINKEDIN, MORE, REGISTRY, REPO, useWidth, wrap, X } from "./shared";

/** A barcode, as bar and gap widths in turn. */
const BARS = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 4, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 4, 1, 2];
const BAR_X = BARS.map((_, i) => BARS.slice(0, i).reduce((a, b) => a + b, 0));
const BAR_W = BARS.reduce((a, b) => a + b, 0);

/**
 * The biggest seal on the page, the full width of the footer. It peels too: pull the corner, or
 * press it. Past 40% it tears off and shows what's underneath, then a new one goes on.
 */
function FooterSeal() {
  const [box, w] = useWidth<HTMLDivElement>(1120);
  const small = w < 640;
  const h = small ? 190 : Math.round(Math.min(290, Math.max(240, w * 0.255)));
  const r = small ? 22 : 34;
  const rest: Point = { x: w - (small ? 40 : 66), y: small ? 36 : 58 };
  const peek: Point = { x: w - (small ? 52 : 92), y: small ? 48 : 82 };
  const still = useReducedMotion();
  const [tip, setTip] = useState<Point | null>(null);
  const [torn, setTorn] = useState(false);
  const [roll, setRoll] = useState(0);
  const at = tip ?? rest;
  const tipRef = useRef<Point>(at);
  tipRef.current = at;
  const drag = useRef<{ x: number; y: number; from: Point; moved: boolean } | null>(null);
  const tapped = useRef(false);
  const run = useRef<{ stop: () => void } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const under = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      run.current?.stop();
      window.clearTimeout(timer.current);
    },
    [],
  );
  // A new width means a new fold: lay the corner back at rest.
  useEffect(() => setTip(null), [w]);

  const go = (to: Point, then?: () => void) => {
    run.current?.stop();
    const from = tipRef.current;
    run.current = animate(0, 1, {
      ...(then ? { duration: 0.75, ease: [0.45, 0, 0.3, 1] as const } : { type: "spring" as const, stiffness: 300, damping: 24 }),
      onUpdate: (t) => setTip(reach(w, h, { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t })),
      onComplete: then,
    });
  };
  const tear = () => {
    run.current?.stop();
    drag.current = null;
    setTorn(true);
    window.clearTimeout(timer.current);
    const reseal = () => {
      // Don't cover a link someone's on.
      if (under.current?.matches(":hover, :focus-within")) return void (timer.current = window.setTimeout(reseal, 1500));
      setTip(null);
      setRoll((n) => n + 1);
      setTorn(false);
    };
    timer.current = window.setTimeout(reseal, 7000);
  };

  const word = w * (small ? 0.152 : 0.142);
  const margin = small ? 26 : 42;
  const bar = small ? 0.95 : 1.65;
  return (
    <div ref={box} className="relative" style={{ height: h }}>
      <div
        ref={under}
        inert={!torn}
        className="absolute inset-0 flex flex-col items-center justify-center bg-[linear-gradient(#232429,#131417)] px-5 text-center text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),0_0_0_1px_#000]"
        style={{ borderRadius: r }}
      >
        <p className="text-[clamp(1.5rem,4vw,2.8rem)] leading-tight font-semibold tracking-[-0.04em]">Well, it’s void now.</p>
        <p className="mt-1.5 text-white/70 max-sm:text-[0.93rem]">You’ve come this far. Leave a star on your way out?</p>
        <div className="mt-5 flex gap-2.5 max-sm:mt-4">
          <a href={REPO} {...away(REPO)} className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-white px-4 text-[0.93rem] font-medium text-black transition-[background-color] hover:bg-white/85">
            <Icon name="star" /> Star on GitHub
          </a>
          <a href={X} {...away(X)} className="inline-flex h-11 items-center gap-2 rounded-[11px] px-4 text-[0.93rem] font-medium shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22)] transition-[background-color] hover:bg-white/10">
            <Icon name="x" className="size-[15px]" /> Say hi
          </a>
        </div>
      </div>

      <motion.svg
        key={roll}
        aria-hidden
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="pointer-events-none absolute inset-0 overflow-visible select-none"
        style={{ transformOrigin: "0% 100%" }}
        initial={roll === 0 ? false : still ? { opacity: 0 } : { opacity: 0, y: -40, rotate: -1.5 }}
        animate={torn ? (still ? { opacity: 0 } : { opacity: 0, x: -w * 0.2, y: h * 1.1, rotate: -16 }) : { opacity: 1, x: 0, y: 0, rotate: 0 }}
        transition={torn ? { duration: 0.75, ease: [0.35, 0, 0.75, 0.6] } : { type: "spring", stiffness: 380, damping: 28 }}
      >
        <SealArt w={w} h={h} r={r} tip={at} k={small ? 2.1 : 3.4}>
          <Microprint w={w} h={h} r={r} inset={small ? 8 : 13} size={small ? 5 : 8} text="SECURITY SEAL · VOID IF REMOVED · " />
          <Padlock x={margin - 3} y={small ? 24 : 38} size={small ? 26 : 38} />
          <text x={w / 2} y={h * (small ? 0.62 : 0.685)} textAnchor="middle" fill="#17191d" fontSize={word} fontWeight="650" letterSpacing={-word * 0.058}>
            Tamper Seal
          </text>
          <text x={margin} y={h - margin + 4} fill="#4a515c" fontSize={small ? 11.5 : 15} fontWeight="500">
            {small ? "Made by Dhruv Sharma" : "Made by Dhruv Sharma. Pull the corner to open."}
          </text>
          <g transform={`translate(${w - margin - BAR_W * bar} ${h - margin - (small ? 10 : 16)})`} fill="#23262c">
            {BARS.map((b, i) => (i % 2 ? null : <rect key={i} x={BAR_X[i] * bar} width={b * bar} height={small ? 14 : 22} />))}
          </g>
        </SealArt>
      </motion.svg>

      {/* The handle: the part of the corner you can take hold of. */}
      {torn ? null : (
        <button
          type="button"
          aria-label="Peel the footer seal"
          className="absolute cursor-grab touch-none !rounded-full active:cursor-grabbing"
          style={{ top: 0, right: 0, width: small ? 84 : 112, height: small ? 84 : 112 }}
          onPointerEnter={(e) => e.pointerType === "mouse" && !drag.current && go(peek)}
          onPointerLeave={() => !drag.current && go(rest)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(peek)}
          onBlur={() => !drag.current && go(rest)}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            run.current?.stop();
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, from: tipRef.current, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = e.clientX - d.x;
            const dy = e.clientY - d.y;
            if (Math.hypot(dx, dy) > 5) d.moved = true;
            const next = reach(w, h, { x: d.from.x + dx, y: d.from.y + dy });
            setTip(next);
            tipRef.current = next;
            if (fold(w, h, r, next).lifted >= 0.75) tear();
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            tapped.current = !!d && !d.moved;
            if (!d?.moved) return;
            if (fold(w, h, r, tipRef.current).lifted >= 0.4) tear();
            else go(rest);
          }}
          onPointerCancel={() => {
            drag.current = null;
            go(rest);
          }}
          onClick={(e) => {
            // A press without a pull, or the keyboard: peel it for them.
            if (e.detail !== 0 && !tapped.current) return;
            if (still) tear();
            else go(tipFor(w, h, r, 0.46), tear);
          }}
        />
      )}
    </div>
  );
}

const COLUMNS: [string, [string, string][]][] = [
  ["This button", [["Playground", "#playground"], ["How it works", "#how"], ["Install", "#install"], ["Props", "#props"], ["Questions", "#questions"]]],
  ["Code", [["Source on GitHub", REPO], ["Report an issue", `${REPO}/issues`], ["Registry file", REGISTRY], ["MIT licence", `${REPO}/blob/main/LICENSE`]]],
  ["More from Dhruv", MORE.map((m): [string, string] => [m.name, m.href])],
  ["Dhruv Sharma", [["X", X], ["LinkedIn", LINKEDIN], ["GitHub", GITHUB]]],
];

export function Footer() {
  return (
    // The big seal falls off the end of the page when it tears; don't let the page grow to fit it.
    <footer className="overflow-clip">
      <div className="perforation" aria-hidden />
      <div className={cn(wrap, "pt-16 pb-8 sm:pt-20")}>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {COLUMNS.map(([title, links]) => (
            <div key={title}>
              <h3 className="text-[0.97rem] font-semibold tracking-[-0.01em]">{title}</h3>
              <ul className="mt-3">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} {...away(href)} className="inline-block py-1.5 text-[0.97rem] text-muted transition-colors hover:text-foreground">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-16 sm:mt-20">
          <FooterSeal />
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.93rem] text-subtle">
          <p>
            © 2026{" "}
            <a href={X} {...away(X)} className="link">
              Dhruv Sharma
            </a>
          </p>
          <a href="#top" className="inline-flex items-center gap-1.5 py-1.5 transition-colors hover:text-foreground">
            Back to top <Icon name="up" className="size-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
