const TAU = Math.PI * 2;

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
