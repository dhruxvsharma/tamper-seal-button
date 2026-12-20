import { useId, type ReactNode } from "react";
import { fold, points, type Point } from "./fold";

const useSvgId = () => useId().replace(/[^\w-]/g, "");

/**
 * A security label drawn in SVG, its top-right corner pulled to `tip`. The same silver stock and
 * red VOID print as the button's own seal, at any size. Goes inside an <svg>; children are what's
 * printed on the front. `k` scales the print on the back and the roll of the paper.
 */
export function SealArt({ w, h, r, tip, k = h / 42, children }: { w: number; h: number; r: number; tip: Point; k?: number; children?: ReactNode }) {
  const id = useSvgId();
  const f = fold(w, h, r, tip);
  const half = Math.hypot(f.tip.x - f.mid.x, f.tip.y - f.mid.y);
  const a = (f.angle * Math.PI) / 180;
  const roll = Math.min(half, 26 * k);
  const along = (d: number) => ({ x: f.mid.x + Math.cos(a) * d, y: f.mid.y + Math.sin(a) * d });
  const far = along(half);
  const near = along(roll);
  const cast = along(roll * 0.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fdfdfd" />
          <stop offset=".45" stopColor="#eef0f2" />
          <stop offset=".82" stopColor="#e0e3e7" />
          <stop offset="1" stopColor="#d0d5db" />
        </linearGradient>
        {/* Foil: broad soft bands of light lying across the label. */}
        <linearGradient id={`${id}s`} x1="0" y1="0" x2={w} y2={h * 1.2} gradientUnits="userSpaceOnUse">
          {[0.06, 0.2, 0.34, 0.52, 0.66, 0.8].map((o, i) => (
            <stop key={o} offset={o} stopColor="#fff" stopOpacity={i % 2 ? 0.85 : 0} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}b`} x1={f.mid.x} y1={f.mid.y} x2={far.x} y2={far.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".35" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#d3d8de" />
        </linearGradient>
        {/* The roll of the paper, just past the crease. */}
        <linearGradient id={`${id}r`} x1={f.mid.x} y1={f.mid.y} x2={near.x} y2={near.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4d535d" stopOpacity=".3" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".6" stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* And the shade it throws back on the part still stuck down. */}
        <linearGradient id={`${id}c`} x1={f.mid.x} y1={f.mid.y} x2={cast.x} y2={cast.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1d2128" stopOpacity=".3" />
          <stop offset="1" stopColor="#1d2128" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${id}v`} width={34 * k} height={19 * k} patternUnits="userSpaceOnUse" patternTransform={`translate(${f.tip.x} ${f.tip.y}) rotate(${f.angle * 2})`}>
          <g fill="#d8544d" fontFamily="Schibsted Grotesk, sans-serif" fontWeight="700" fontSize={5.8 * k} letterSpacing={0.9 * k}>
            <text x={2 * k} y={7 * k}>VOID</text>
            <text x={-15 * k} y={16.5 * k}>VOID</text>
            <text x={19 * k} y={16.5 * k}>VOID</text>
          </g>
        </pattern>
        <clipPath id={`${id}k`}>
          <polygon points={points(f.stuck)} />
        </clipPath>
        <clipPath id={`${id}p`}>
          <polygon points={points(f.flap)} />
        </clipPath>
        <filter id={`${id}d`} x="-40%" y="-60%" width="180%" height="260%">
          <feGaussianBlur stdDeviation={3.6 * k} />
        </filter>
      </defs>
      <polygon points={points(f.stuck)} fill="#000" opacity=".4" transform={`translate(0 ${0.9 * k})`} />
      <g clipPath={`url(#${id}k)`}>
        <rect width={w} height={h} rx={r} fill={`url(#${id}f)`} />
        <rect width={w} height={h} fill={`url(#${id}s)`} />
        {children}
        <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx={r - 0.5} fill="none" stroke="#fff" strokeOpacity=".8" />
        <rect width={w} height={h} fill={`url(#${id}c)`} />
      </g>
      <polygon points={points(f.flap)} fill="#000" opacity=".34" filter={`url(#${id}d)`} transform={`translate(${-1.5 * k} ${4.5 * k})`} />
      <g clipPath={`url(#${id}p)`}>
        <polygon points={points(f.flap)} fill={`url(#${id}b)`} />
        <polygon points={points(f.flap)} fill={`url(#${id}v)`} opacity=".62" />
        <polygon points={points(f.flap)} fill={`url(#${id}r)`} />
      </g>
      <polygon points={points(f.flap)} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth={Math.max(0.6, 0.5 * k)} />
    </g>
  );
}

/** Security microprint running round the inside edge of a label. */
export function Microprint({ w, h, r, inset, size, text }: { w: number; h: number; r: number; inset: number; size: number; text: string }) {
  const id = useSvgId();
  const d = inset;
  const q = Math.max(1, r - d);
  const path = `M${w - d - q} ${d}A${q} ${q} 0 0 1 ${w - d} ${d + q}V${h - d - q}A${q} ${q} 0 0 1 ${w - d - q} ${h - d}H${d + q}A${q} ${q} 0 0 1 ${d} ${h - d - q}V${d + q}A${q} ${q} 0 0 1 ${d + q} ${d}Z`;
  const length = 2 * (w - 2 * d - 2 * q) + 2 * (h - 2 * d - 2 * q) + 2 * Math.PI * q;
  const n = Math.max(1, Math.round(length / (text.length * size * 0.78)));
  return (
    <g fill="#59606b" fillOpacity=".62">
      <path id={id} d={path} fill="none" />
      <text fontFamily="Schibsted Grotesk, sans-serif" fontWeight="600" fontSize={size} dy={size * 0.36}>
        <textPath href={`#${id}`} textLength={length - size} lengthAdjust="spacing">
          {text.repeat(n)}
        </textPath>
      </text>
    </g>
  );
}

/** The padlock printed on every seal. */
export function Padlock({ x, y, size, color = "#3f4550" }: { x: number; y: number; size: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="9.2" width="16" height="11.8" rx="3.6" fill={color} fillOpacity=".22" />
      <path d="M7.6 9V7.4a4.4 4.4 0 0 1 8.8 0V9M12 14v2.6" />
    </g>
  );
}
