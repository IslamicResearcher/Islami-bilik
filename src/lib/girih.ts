// Girih həndəsəsi: səkkizguşəli ulduz (Rub əl-Hizb), aypara, səkkizbucaqlı tor və möhürlər.
// Xaç və altıguşəli ulduz yaradan fiqurlar qəsdən yoxdur.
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

/** Aypara (hilal): radiusu r olan dairədən, açılış istiqamətinə (rot, dərəcə) d qədər sürüşmüş r2 dairəsi çıxılır */
export function hilal(cx: number, cy: number, r: number, rot = 0, d = r * 0.36, r2 = r * 0.84) {
  const x = (d * d + r * r - r2 * r2) / (2 * d);
  const y = Math.sqrt(Math.max(0, r * r - x * x));
  const c = Math.cos(rot * D), sn = Math.sin(rot * D);
  const T = (px: number, py: number) => `${f(cx + px * c - py * sn)} ${f(cy + px * sn + py * c)}`;
  const big = x - d > 0 ? 1 : 0;
  return `M${T(x, -y)}A${f(r)} ${f(r)} 0 1 0 ${T(x, y)}A${f(r2)} ${f(r2)} 0 ${big} 1 ${T(x, -y)}Z`;
}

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
  // Yalnız təhlükəsiz {n/k} ulduzları: {12/4} (altıguşəli ulduzlar) və {10/4} (beşguşəli ulduzlar) çıxarılıb
  const ks = ({ 8: [2, 3], 10: [2, 3], 12: [2, 3, 5], 16: [2, 3, 4, 5, 6] } as Record<number, number[]>)[fold];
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

  // 4. Mərkəz: aypara və ulduz, ləçəkli gül, iç-içə halqa və ya ulduz
  const core = pick(['hilal', 'hilal', 'ulduz', 'gul', 'halqa']);
  const cr = Math.min(inner - 6, 22 + r() * 8);
  if (core === 'hilal') {
    // Aypara ilə səkkizguşəli ulduz (Azərbaycan bayrağındakı kimi)
    const hr = cr * 0.95;
    fills.push({ d: hilal(-hr * 0.12, 0, hr, 0), tone: 2 });
    fills.push({ d: toPath(starPts(hr * 0.5, 0, hr * 0.3, 8, KHATAM, 0)), tone: 2 });
    return { fold, lines, fills };
  }
  if (core === 'gul') for (let i = 0; i < fold; i++) fills.push({ d: leaf(3, cr, rot0 + step * i, step * 0.3), tone: 2 });
  else if (core === 'halqa') { fills.push({ d: dot(0, 0, cr * 0.42), tone: 2 }); lines.push({ d: circlePath(cr * 0.75), w: 1.4, o: 0.9, tone: 2 }); }
  else { for (let i = 0; i < fold; i++) fills.push({ d: kite(cr * 0.35, cr * 0.65, cr, rot0 + step * i, step * 0.3), tone: 2 }); }
  // Mərkəzdə həmişə səkkizguşəli ulduz (Rub əl-Hizb)
  fills.push({ d: toPath(starPts(0, 0, cr * 0.32 + 4, 8, KHATAM, rot0)), tone: 2 });
  return { fold, lines, fills };
}

/* ---------- Səkkizbucaqlı tor: hər gözdə Rub əl-Hizb ulduzu, aralarda kiçik romb ---------- */
// Səkkizbucaqlılar düz tərəfləri ilə bir-birinə söykənir, künclərdəki boşluqlar romb olur.
// Bu düzülüşdə xaç şəkilli boşluq yaranmır (köhnə ulduz-xaç torundan fərqli olaraq).
export interface Piece { kind: 'ulduz' | 'yelken' | 'romb'; cx: number; cy: number; pts: Pt[]; i: number; j: number; k: number }
export interface Cell8 { cx: number; cy: number; oct: Pt[]; star: Pt[]; sqA: Pt[]; sqB: Pt[]; i: number; j: number }
const RO = 0.5 / Math.cos(22.5 * D); // səkkizbucaqlının xarici radiusu (addım = 1)
const RS = 0.42;                     // ulduzun uclarının radiusu: uclar tərəflərə toxunmur
export function octCells(W: number, H: number, s: number): Cell8[] {
  const out: Cell8[] = [];
  const cols = Math.ceil(W / s) + 1, rows = Math.ceil(H / s) + 1;
  const ox = (W - (cols - 1) * s) / 2, oy = (H - (rows - 1) * s) / 2;
  const P = (cx: number, cy: number, rad: number, a: number): Pt => [cx + rad * Math.cos(a * D), cy + rad * Math.sin(a * D)];
  for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) {
    const cx = ox + i * s, cy = oy + j * s;
    out.push({
      cx, cy, i, j,
      oct: Array.from({ length: 8 }, (_, k) => P(cx, cy, RO * s, 22.5 + 45 * k)),
      star: starPts(cx, cy, RS * s, 8, KHATAM, 0),
      sqA: [0, 90, 180, 270].map((a) => P(cx, cy, RS * s, a)),
      sqB: [45, 135, 225, 315].map((a) => P(cx, cy, RS * s, a)),
    });
  }
  return out;
}
/** Kətanda rənglənən şüşə parçaları: ulduz, onu əhatə edən 8 yelkən və künclərdəki romblar */
export function tiling(W: number, H: number, s: number): Piece[] {
  const out: Piece[] = [];
  const ri = RS * KHATAM;
  for (const c of octCells(W, H, s)) {
    const { cx, cy, i, j } = c;
    const P = (rad: number, a: number): Pt => [cx + rad * s * Math.cos(a * D), cy + rad * s * Math.sin(a * D)];
    out.push({ kind: 'ulduz', cx, cy, pts: c.star, i, j, k: 0 });
    for (let k = 0; k < 8; k++) {
      const a = 45 * k;
      const pts: Pt[] = [P(ri, a - 22.5), P(RO, a - 22.5), P(RO, a + 22.5), P(ri, a + 22.5), P(RS, a)];
      const [mx, my] = P((RO + RS) / 2, a);
      out.push({ kind: 'yelken', cx: mx, cy: my, pts, i, j, k });
    }
    const rx = cx + s / 2, ry = cy + s / 2, q = s * (1 - Math.SQRT1_2);
    out.push({ kind: 'romb', cx: rx, cy: ry, pts: [[rx, ry - q], [rx + q, ry], [rx, ry + q], [rx - q, ry]], i, j, k: 0 });
  }
  return out;
}
