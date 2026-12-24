/**
 * The ornament around the tajweed mushaf's pages, computed as SVG paths. It is our own drawing (a waving vine with
 * eight-petalled flowers and buds, and eight-pointed stars in the corners), not traced from any printed mushaf.
 * (No imports on purpose, so this file can be unit-tested with plain Node.)
 */

export interface FramePaths {
  vine: string;
  leaves: string;
  flowers: string;
  buds: string;
  centres: string;
  stars: string;
}

const n = (v: number) => (Math.round(v * 100) / 100).toString();
const pt = (x: number, y: number) => `${n(x)} ${n(y)}`;

const circle = (x: number, y: number, r: number) => `M${pt(x - r, y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

/** `count` pointed petals around a point. */
function flower(x: number, y: number, r: number, count: number, turn = 0): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = turn + (i * 2 * Math.PI) / count;
    const side = Math.PI / count;
    const at = (angle: number, dist: number) => pt(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist);
    d += `M${pt(x, y)}Q${at(a - side * 1.25, r * 0.78)} ${at(a, r)}Q${at(a + side * 1.25, r * 0.78)} ${pt(x, y)}Z`;
  }
  return d;
}

/** A slim leaf from a point, `len` long in the direction `angle`. */
function leaf(x: number, y: number, len: number, angle: number): string {
  const at = (a: number, dist: number) => pt(x + Math.cos(a) * dist, y + Math.sin(a) * dist);
  return `M${pt(x, y)}Q${at(angle - 0.6, len * 0.62)} ${at(angle, len)}Q${at(angle + 0.6, len * 0.62)} ${pt(x, y)}Z`;
}

/** An eight-pointed star. */
function star(x: number, y: number, r: number): string {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const dist = i % 2 ? r * 0.74 : r;
    d += `${i ? 'L' : 'M'}${pt(x + Math.cos(a) * dist, y + Math.sin(a) * dist)}`;
  }
  return `${d}Z`;
}

/** The ornament for a `width` × `height` page whose decorated band is `band` thick. */
export function framePaths(width: number, height: number, band: number): FramePaths {
  const out: FramePaths = { vine: '', leaves: '', flowers: '', buds: '', centres: '', stars: '' };
  const half = band / 2;

  // A side runs from corner square to corner square; (ux, uy) points along it.
  const side = (x0: number, y0: number, ux: number, uy: number, length: number) => {
    const steps = Math.max(2, 2 * Math.round(length / (band * 2.1)));
    const step = length / steps;
    const at = (along: number, across: number): [number, number] => [x0 + ux * along - uy * across, y0 + uy * along + ux * across];
    const p = (along: number, across: number) => pt(...at(along, across));
    const direction = Math.atan2(uy, ux);
    out.vine += `M${p(0, 0)}`;
    for (let i = 0; i < steps; i++) {
      const up = i % 2 ? -1 : 1;
      const start = i * step;
      out.vine += `Q${p(start + step / 2, up * band * 0.62)} ${p(start + step, 0)}`;
      const [cx, cy] = at(start + step / 2, -up * band * 0.04);
      if (i % 2) {
        out.buds += flower(cx, cy, band * 0.27, 5, direction);
        out.centres += circle(cx, cy, band * 0.07);
      } else {
        out.flowers += flower(cx, cy, band * 0.36, 8, direction);
        out.centres += circle(cx, cy, band * 0.1);
      }
      const [lx, ly] = at(start + step, 0);
      if (i < steps - 1) {
        out.leaves += leaf(lx, ly, band * 0.36, direction + up * 1.15) + leaf(lx, ly, band * 0.36, direction + Math.PI + up * 1.15);
      }
    }
  };
  side(band, half, 1, 0, width - 2 * band);
  side(band, height - half, 1, 0, width - 2 * band);
  side(half, band, 0, 1, height - 2 * band);
  side(width - half, band, 0, 1, height - 2 * band);

  for (const [x, y] of [[half, half], [width - half, half], [half, height - half], [width - half, height - half]]) {
    out.stars += star(x, y, half * 0.86);
    out.flowers += flower(x, y, half * 0.52, 8);
    out.centres += circle(x, y, half * 0.14);
  }
  return out;
}

/** The outline of a surah banner: a bar whose ends come to a soft point. */
export function bannerPath(width: number, height: number, inset = 0): string {
  const l = inset, r = width - inset, t = inset, b = height - inset, m = height / 2, e = height * 0.3;
  return `M${pt(l, m)}Q${pt(l + e * 0.9, m - (m - t) * 0.35)} ${pt(l + e, t)}L${pt(r - e, t)}Q${pt(r - e * 0.9, m - (m - t) * 0.35)} ${pt(r, m)}Q${pt(r - e * 0.9, m + (b - m) * 0.35)} ${pt(r - e, b)}L${pt(l + e, b)}Q${pt(l + e * 0.9, m + (b - m) * 0.35)} ${pt(l, m)}Z`;
}

/** A hexagon standing on a corner, for the ayah numbers. */
export function hexagonPath(size: number, inset = 0): string {
  const c = size / 2, r = c - inset;
  return `${Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 3; return `${i ? 'L' : 'M'}${pt(c + Math.cos(a) * r, c + Math.sin(a) * r)}`; }).join('')}Z`;
}
