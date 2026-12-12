// Girih həndəsəsi: səkkizguşəli ulduz (xatəm), ulduz-xaç toru və möhürlər.
// Bütün naxışlar burada hesablanır: həm qurulma zamanı (SVG), həm brauzerdə (kətan, keçid).

export type Pt = [number, number];
const D = Math.PI / 180;
const f = (v: number) => +v.toFixed(2);

/** Ulduz-xaç torunda ulduzun iç (çökük) radiusunun xarici radiusa nisbəti: cos45° / cos22.5° */
export const KHATAM = Math.SQRT1_2 / Math.cos(22.5 * D);

/** n guşəli ulduz: xarici radius R, iç radius R·ratio, rot dərəcə ilə fırlanma */
export function starPts(cx: number, cy: number, R: number, n = 8, ratio = KHATAM, rot = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (180 / n) * i) * D;
    const r = i % 2 ? R * ratio : R;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}
export const toPath = (pts: Pt[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;

/** {n/k} ulduz çoxbucaqlısı: hər təpə k addım irəlidəkinə birləşir (açıq cizgilər) */
export function starPolygon(n: number, k: number, r: number, rot = -90) {
  const pts = Array.from({ length: n }, (_, i): Pt => [r * Math.cos((rot + (360 / n) * i) * D), r * Math.sin((rot + (360 / n) * i) * D)]);
  return pts.map((p, i) => { const q = pts[(i + k) % n]; return `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; }).join('');
}
export const circlePath = (r: number) => `M${f(r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(-r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(r)} 0`;

/* ---------- Toxumlu təsadüf: eyni ad həmişə eyni möhürü verir ---------- */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: number) {
  let a = seed || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- Möhür: hər fəsil və silsilə üçün öz şəmsəsi ---------- */
export interface Seal { fold: number; lines: { d: string; w: number; o: number; tone: 0 | 1 | 2 }[]; fills: { d: string; tone: 0 | 1 | 2 }[] }
export function seal(seed: string): Seal {
  // FNV-dən sonra əlavə qarışdırma: oxşar adlar da tam fərqli möhür versin
  let h = hash(seed); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  const r = rng(h >>> 0);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const fold = pick([8, 8, 10, 12, 12, 16]);
  const step = 360 / fold;
  const lines: Seal['lines'] = [];
  const fills: Seal['fills'] = [];
  const P = (rad: number, a: number): Pt => [rad * Math.cos(a * D), rad * Math.sin(a * D)];
  const ks = Array.from({ length: Math.max(1, Math.floor((fold - 1) / 2) - 1) }, (_, i) => i + 2);
  const dot = (x: number, y: number, rad: number) => `M${f(x + rad)} ${f(y)}A${f(rad)} ${f(rad)} 0 1 1 ${f(x - rad)} ${f(y)}A${f(rad)} ${f(rad)} 0 1 1 ${f(x + rad)} ${f(y)}Z`;
  const kite = (r1: number, r2: number, r3: number, a: number, w: number) => toPath([P(r1, a), P(r2, a + w), P(r3, a), P(r2, a - w)]);
  const leaf = (r1: number, r2: number, a: number, w: number) => {
    const [x1, y1] = P(r1, a), [x2, y2] = P(r2, a), m = (r1 + r2) / 2, [c1x, c1y] = P(m, a + w), [c2x, c2y] = P(m, a - w);
    return `M${f(x1)} ${f(y1)}Q${f(c1x)} ${f(c1y)} ${f(x2)} ${f(y2)}Q${f(c2x)} ${f(c2y)} ${f(x1)} ${f(y1)}Z`;
  };
  const rot0 = pick([-90, -90 + step / 2]);

  // 1. Xarici kəmər: tək, qoşa halqa və ya ləçəkli (tağvari) haşiyə
  const ring = pick(['tek', 'qosa', 'tag']);
  lines.push({ d: circlePath(96), w: 1, o: 0.5, tone: 0 });
  if (ring === 'qosa') lines.push({ d: circlePath(90), w: 0.7, o: 0.4, tone: 1 });
  if (ring === 'tag') {
    const n = fold * 2;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a1 = (360 / n) * i, a2 = (360 / n) * (i + 1), [x1, y1] = P(90, a1), [x2, y2] = P(90, a2), [cx, cy] = P(99, (a1 + a2) / 2);
      d += `M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`;
    }
    lines.push({ d, w: 0.9, o: 0.6, tone: 1 });
  }

  // 2. Əsas ulduz və onun içindəki ikinci ulduz
  const k1 = pick(ks);
  const R1 = ring === 'tek' ? 94 : 86;
  lines.push({ d: starPolygon(fold, k1, R1, rot0), w: 1.6, o: 1, tone: 0 });
  const second = pick(['ulduz', 'ulduz', 'cevre', 'yox']);
  const R2 = 52 + r() * 22;
  if (second === 'ulduz') lines.push({ d: starPolygon(fold, pick(ks), R2, rot0 + step / 2), w: 1.1, o: 0.75, tone: 1 });
  if (second === 'cevre') lines.push({ d: toPath(starPts(0, 0, R2, fold, 0.55 + r() * 0.25, rot0)), w: 1.1, o: 0.8, tone: 1 });
  const inner = 30 + r() * 14;
  lines.push({ d: circlePath(inner), w: 0.8, o: 0.45, tone: pick([0, 1]) as 0 | 1 });

  // 3. Ləçək halqası: uçurtma, yarpaq, dairə və ya romb
  const petal = pick(['ucurtma', 'yarpaq', 'dairə', 'romb']);
  const pr = inner + 12 + r() * 10;
  const len = 14 + r() * 16;
  const t2 = r() < 0.5;
  for (let i = 0; i < fold; i++) {
    const a = rot0 + step * i + (petal === 'dairə' ? 0 : step / 2);
    const tone = (t2 ? i % 2 : 0) as 0 | 1;
    if (petal === 'ucurtma') fills.push({ d: kite(pr, pr + len * 0.45, pr + len, a, step * 0.22), tone });
    else if (petal === 'yarpaq') fills.push({ d: leaf(pr, pr + len + 6, a, step * 0.18), tone });
    else if (petal === 'dairə') { const [x, y] = P(pr + len / 2, a); fills.push({ d: dot(x, y, 3 + r() * 3), tone }); }
    else fills.push({ d: kite(pr, pr + len / 2, pr + len, a, step * 0.32), tone });
  }
  // Xarici uclarda kiçik nöqtələr (bəzən)
  if (r() < 0.5) for (let i = 0; i < fold; i++) { const [x, y] = P(R1 + (ring === 'tek' ? -2 : 6), rot0 + step * i); fills.push({ d: dot(x, y, 2.4), tone: 0 }); }

  // 4. Mərkəz: ulduz, ləçəkli gül və ya iç-içə halqa
  const core = pick(['ulduz', 'gul', 'halqa']);
  const cr = Math.min(inner - 6, 22 + r() * 8);
  if (core === 'gul') for (let i = 0; i < fold; i++) fills.push({ d: leaf(3, cr, rot0 + step * i, step * 0.3), tone: 2 });
  else if (core === 'halqa') { fills.push({ d: dot(0, 0, cr * 0.42), tone: 2 }); lines.push({ d: circlePath(cr * 0.75), w: 1.4, o: 0.9, tone: 2 }); }
  else { for (let i = 0; i < fold; i++) fills.push({ d: kite(cr * 0.35, cr * 0.65, cr, rot0 + step * i, step * 0.3), tone: 2 }); }
  fills.push({ d: toPath(starPts(0, 0, cr * 0.32 + 4, fold / 2 >= 4 ? fold / 2 : fold, 0.5, rot0)), tone: 2 });
  return { fold, lines, fills };
}

/* ---------- Ulduz-xaç toru (kətan və şəbəkə üçün) ---------- */
export interface Piece { kind: 'ulduz' | 'xac'; cx: number; cy: number; pts: Pt[]; i: number; j: number }
const CROSS: Pt[] = (() => {
  const a = 0.5 - Math.SQRT1_2 / 2; // 0.146
  const b = Math.SQRT1_2 / 2;       // 0.354
  return [[0, -0.5], [a, -b], [a, -a], [b, -a], [0.5, 0], [b, a], [a, a], [a, b], [0, 0.5], [-a, b], [-a, a], [-b, a], [-0.5, 0], [-b, -a], [-a, -a], [-a, -b]];
})();
/** Ekranı tam örtən ulduz və xaç parçaları. s: tor addımı (px) */
export function tiling(W: number, H: number, s: number): Piece[] {
  const out: Piece[] = [];
  const cols = Math.ceil(W / s) + 1, rows = Math.ceil(H / s) + 1;
  const ox = (W - (cols - 1) * s) / 2, oy = (H - (rows - 1) * s) / 2;
  for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) {
    const cx = ox + i * s, cy = oy + j * s;
    out.push({ kind: 'ulduz', cx, cy, pts: starPts(cx, cy, s / 2), i, j });
    const xx = cx + s / 2, xy = cy + s / 2;
    out.push({ kind: 'xac', cx: xx, cy: xy, pts: CROSS.map(([x, y]) => [xx + x * s, xy + y * s] as Pt), i, j });
  }
  return out;
}

/* ---------- Səhifə keçidi: yeni səhifə ulduzlar torundan açılır ---------- */
/** Ulduzlar kliklənən nöqtədən dalğa ilə böyüyür. K+1 kadr üçün clip-path path() sətirləri qaytarır. */
export function bloomFrames(W: number, H: number, ox: number, oy: number, cell: number, K = 10): string[] {
  const centers: Pt[] = [];
  const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
  const x0 = (W - (cols - 1) * cell) / 2, y0 = (H - (rows - 1) * cell) / 2;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) centers.push([x0 + i * cell, y0 + j * cell]);
  const dist = centers.map(([x, y]) => Math.hypot(x - ox, y - oy));
  const dmax = Math.max(...dist, 1);
  const spread = 0.5; // dalğanın vaxt payı
  const ease = (p: number) => 1 - Math.pow(1 - p, 3);
  const Rmax = cell * 0.98;
  return Array.from({ length: K + 1 }, (_, k) => {
    const t = k / K;
    let d = '';
    centers.forEach(([x, y], n) => {
      const delay = (dist[n] / dmax) * spread;
      const p = ease(Math.min(1, Math.max(0, (t - delay) / (1 - spread))));
      const R = Math.max(0.01, p * Rmax);
      d += toPath(starPts(x, y, R, 8, KHATAM, 45 - 45 * p));
    });
    return `path('${d}')`;
  });
}
