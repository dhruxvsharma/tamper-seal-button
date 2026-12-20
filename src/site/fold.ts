// The geometry of a label with its top-right corner pulled: folding a rounded rectangle along a line.
export type Point = { x: number; y: number };

function roundedRect(w: number, h: number, r: number, steps = 8): Point[] {
  const corners: [number, number, number][] = [
    [w - r, r, -90],
    [w - r, h - r, 0],
    [r, h - r, 90],
    [r, r, 180],
  ];
  return corners.flatMap(([cx, cy, from]) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((from + (90 * i) / steps) * Math.PI) / 180;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    }),
  );
}

/** The part of a shape on the positive side of a line. */
function clip(points: Point[], side: (p: Point) => number): Point[] {
  const out: Point[] = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const da = side(a);
    const db = side(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  });
  return out;
}

const area = (points: Point[]) =>
  Math.abs(
    points.reduce((sum, a, i) => {
      const b = points[(i + 1) % points.length];
      return sum + a.x * b.y - b.x * a.y;
    }, 0),
  ) / 2;

export type Fold = { stuck: Point[]; flap: Point[]; lifted: number; mid: Point; tip: Point; angle: number };

/** Folds a w × h label so that its top-right corner lands on `tip`. */
export function fold(w: number, h: number, r: number, tip: Point): Fold {
  const shape = roundedRect(w, h, r);
  const dx = tip.x - w;
  const dy = tip.y;
  const len = Math.hypot(dx, dy) || 1;
  // The crease is halfway between where the corner was and where it is now, square to the pull.
  const n = { x: dx / len, y: dy / len };
  const mid = { x: w + dx / 2, y: dy / 2 };
  const side = (p: Point) => (p.x - mid.x) * n.x + (p.y - mid.y) * n.y;
  const up = clip(shape, (p) => -side(p));
  const flap = up.map((p) => {
    const d = side(p);
    return { x: p.x - 2 * d * n.x, y: p.y - 2 * d * n.y };
  });
  return { stuck: clip(shape, side), flap, lifted: area(up) / area(shape), mid, tip, angle: (Math.atan2(n.y, n.x) * 180) / Math.PI };
}

/** Paper doesn't stretch: the corner stays within reach of the edge that's still stuck down. */
export function reach(w: number, h: number, tip: Point): Point {
  let { x, y } = tip;
  for (const [oy, max] of [
    [0, w - 2],
    [h, Math.hypot(w, h) - 2],
  ]) {
    const d = Math.hypot(x, y - oy);
    if (d > max) {
      x = (x * max) / d;
      y = oy + ((y - oy) * max) / d;
    }
  }
  return { x: Math.min(x, w - 3), y: Math.max(y, 3) };
}

/** Where the corner is along an ordinary pull, down and to the left, `t` running from 0 to 1. */
const pull = (w: number, h: number, t: number): Point => ({
  x: w - 2 * w * t,
  y: h * (0.12 + 2.1 * Math.sin(Math.min(1, t * 1.35) * 1.45)),
});

/** The corner position that has lifted this share of the label. */
export function tipFor(w: number, h: number, r: number, share: number): Point {
  let lo = 0.02;
  let hi = 1;
  for (let i = 0; i < 22; i++) {
    const t = (lo + hi) / 2;
    if (fold(w, h, r, pull(w, h, t)).lifted < share) lo = t;
    else hi = t;
  }
  return pull(w, h, lo);
}

export const points = (list: Point[]) => list.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
