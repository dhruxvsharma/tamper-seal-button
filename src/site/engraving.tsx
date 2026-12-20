import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type EngravingMood = "calm" | "strained" | "broken";

const TAU = Math.PI * 2;

/**
 * The fine line work printed on banknotes and security labels: sine curves, each a step out of phase
 * with the next, woven into ribbons. It drifts slowly. While the seal is being pulled it tightens,
 * and when the seal tears a red ripple runs out through it from the middle.
 */
export function Engraving({ mood = "calm", className, at = 0.5 }: { mood?: EngravingMood; className?: string; at?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef<EngravingMood>(mood);
  const brokeAt = useRef(-1e9);

  useEffect(() => {
    if (mood === "broken" && moodRef.current !== "broken") brokeAt.current = performance.now();
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = false;
    let strain = 0;
    let line = "";
    let hot = "";

    const ribbons = (t: number, ring: number, heat: number) => {
      const cx = w / 2;
      const cy = h * at;
      const step = 7;
      // Tighter waves on narrow screens, so they still read as weave.
      const s = Math.min(1, Math.max(0.5, w / 1200));
      const ribbon = (n: number, wave: number, swell: number, size: number, shift: number, speed: number) => {
        for (let i = 0; i < n; i++) {
          const phase = (i / n) * TAU;
          const depth = 0.82 + 0.18 * Math.sin(phase * 3 + t * 0.2);
          ctx.beginPath();
          for (let x = -step; x <= w + step; x += step) {
            const u = x - cx;
            const body = (0.56 + 0.44 * Math.cos((u / swell) * TAU + shift)) * size * (1 - strain * 0.24 * Math.exp(-((u / 420) ** 2)));
            const kick = heat > 0 ? heat * 34 * Math.exp(-(((Math.abs(u) - ring) / 90) ** 2)) * Math.sin(u / 24 + phase) : 0;
            const y = cy + body * Math.sin((u / wave) * TAU + phase + t * speed) * depth + kick;
            if (x < 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      };
      ribbon(34, 760 * s, 1460 * s, h * 0.43, 0, 0.11);
      ribbon(20, 380 * s, 730 * s, h * 0.2, Math.PI, -0.16);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = reduced ? 0 : now / 1000;
      strain += ((moodRef.current === "strained" ? 1 : 0) - strain) * 0.07;
      // A frame can be stamped a moment before the tear that asked for it.
      const age = Math.max(0, (now - brokeAt.current) / 1000);
      const ring = age * 620;
      const heat = reduced ? 0 : Math.max(0, 1 - age / 2.3);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = line;
      ribbons(t, ring, heat);
      if (heat < 0.01) return;
      const g = ctx.createRadialGradient(w / 2, h * at, Math.max(0, ring - 190), w / 2, h * at, ring + 150);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.55, hot);
      g.addColorStop(1, "transparent");
      ctx.globalAlpha = heat;
      ctx.lineWidth = 1;
      ctx.strokeStyle = g;
      ribbons(t, ring, heat);
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const colours = () => {
      const style = getComputedStyle(canvas);
      line = style.getPropertyValue("--engrave").trim();
      hot = style.getPropertyValue("--engrave-hot").trim();
      draw(performance.now());
    };
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      colours();
    });
    ro.observe(canvas);
    const theme = new MutationObserver(colours);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    // Only runs while it's on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !reduced) frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      theme.disconnect();
    };
  }, [at]);

  return <canvas ref={ref} aria-hidden className={cn("engraving pointer-events-none absolute inset-0 size-full", className)} />;
}

/**
 * An engraved medallion: rings of petalled curves, each turned a step from the last so they cross
 * into a lattice. One path in a 200 × 200 box.
 */
export function medallion(rings: [radius: number, depth: number, petals: number, turns: number][]) {
  let out = "";
  for (const [radius, depth, petals, turns] of rings)
    for (let k = 0; k < turns; k++)
      for (let i = 0; i <= 240; i++) {
        const a = (i / 240) * TAU;
        const r = radius + depth * Math.sin(petals * a + (k / turns) * TAU);
        out += `${i ? "L" : "M"}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
      }
  return out;
}

/** A spirograph rosette, the medallion on a certificate, as one SVG path in a 200 × 200 box. */
export function rosette(R: number, r: number, d: number, turns: number, size = 92) {
  const scale = size / (Math.abs(R - r) + d);
  let out = "";
  for (let i = 0; i <= turns * 120; i++) {
    const a = (i / 120) * TAU;
    const x = 100 + scale * ((R - r) * Math.cos(a) + d * Math.cos(((R - r) / r) * a));
    const y = 100 + scale * ((R - r) * Math.sin(a) - d * Math.sin(((R - r) / r) * a));
    out += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return out;
}
