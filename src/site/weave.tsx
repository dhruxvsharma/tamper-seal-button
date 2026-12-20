import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const GAP = 13;
const MARK = 3.6;
/** Strokes are drawn together in this many shades, rather than one at a time. */
const SHADES = 40;

/**
 * The woven print inside a security envelope: short strokes leaning left and right in turn. Soft
 * light drifts across it, strokes near the pointer turn to face it, and a torn seal (`broken`)
 * sends one ripple out from the middle. It thins out behind the button and the words.
 * `scale` draws the whole thing larger, for the link preview.
 */
export function Weave({ broken = false, scale = 1, className }: { broken?: boolean; scale?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const brokeAt = useRef(-1e9);
  useEffect(() => {
    if (broken) brokeAt.current = performance.now();
  }, [broken]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = false;
    let colour = "";
    // The pointer, followed softly; `near` is how present it is, from 0 to 1.
    const at = { x: 0, y: 0, tx: 0, ty: 0, near: 0, on: 0 };

    const draw = (now: number) => {
      const t = reduced ? 8 : now / 1000;
      at.x += (at.tx - at.x) * 0.14;
      at.y += (at.ty - at.y) * 0.14;
      at.near += (at.on - at.near) * 0.08;
      const age = Math.max(0, (now - brokeAt.current) / 1000);
      const heat = reduced ? 0 : Math.max(0, 1 - age / 1.5);
      const ring = age * 430;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";
      const cols = Math.ceil(w / GAP);
      const rows = Math.ceil(h / GAP);
      const ox = (w - (cols - 1) * GAP) / 2;
      const oy = (h - (rows - 1) * GAP) / 2;
      const shades: Path2D[] = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = ox + c * GAP;
          const y = oy + r * GAP;
          const dx = x - w / 2;
          const dy = y - h / 2;
          let angle = (c + r) % 2 ? Math.PI / 4 : -Math.PI / 4;
          const light = 0.5 + 0.5 * Math.sin(x * 0.011 + y * 0.017 - t * 0.42) * Math.cos(x * 0.006 - y * 0.013 + t * 0.27);
          const clear = 1 - Math.exp(-((dx / 225) ** 4) - ((dy / 78) ** 4));
          let alpha = (0.08 + 0.3 * light * light) * clear;
          let size = MARK;
          if (at.near > 0.01) {
            const px = at.x - x;
            const py = at.y - y;
            const pull = at.near * Math.exp(-(px * px + py * py) / 7200);
            // The short way round: a stroke looks the same turned by half a circle.
            let turn = Math.atan2(py, px) - angle;
            turn -= Math.PI * Math.round(turn / Math.PI);
            angle += turn * pull;
            alpha += 0.34 * pull * clear;
          }
          if (heat > 0) {
            const wave = heat * Math.exp(-(((Math.hypot(dx, dy * 1.3) - ring) / 42) ** 2));
            angle += wave * Math.PI;
            alpha += 0.55 * wave;
            size += 1.6 * wave;
          }
          if (alpha < 0.012) continue;
          const ux = Math.cos(angle) * size;
          const uy = Math.sin(angle) * size;
          const path = (shades[Math.ceil(Math.min(0.9, alpha) * SHADES)] ??= new Path2D());
          path.moveTo(x - ux, y - uy);
          path.lineTo(x + ux, y + uy);
        }
      shades.forEach((path, i) => {
        ctx.globalAlpha = i / SHADES;
        ctx.stroke(path);
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const paint = () => {
      colour = getComputedStyle(canvas).color;
      draw(performance.now());
    };
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth / scale;
      h = canvas.clientHeight / scale;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      paint();
    });
    ro.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    // Only runs while it's on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !reduced) frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const sheet = canvas.parentElement!;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      at.tx = (e.clientX - box.left) / scale;
      at.ty = (e.clientY - box.top) / scale;
      if (at.near < 0.02) {
        at.x = at.tx;
        at.y = at.ty;
      }
      at.on = 1;
    };
    const leave = () => {
      at.on = 0;
    };
    sheet.addEventListener("pointermove", move);
    sheet.addEventListener("pointerleave", leave);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      theme.disconnect();
      sheet.removeEventListener("pointermove", move);
      sheet.removeEventListener("pointerleave", leave);
    };
  }, [scale]);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 w-full text-foreground", className)} />;
}
