// Şəbəkə pəncərəsi: ulduz-xaç torunun şüşələri kətanda çəkilir.
// Kursor (və ya toxunuş) günəş kimi yaxın şüşələri işıqlandırır; işıq yavaş-yavaş sönür.
// Səhifə açılanda mehrabın təpəsindən bir işıq dalğası keçir. "Az hərəkət" ayarında yalnız sabit şəkil çəkilir.
import { tiling, type Piece } from '../lib/girih';

type RGB = [number, number, number];
const hex = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// Şüşə rəngləri: kəhrəba, lal, zümrüd, səfir, firuzə, şəffaf
const GLASS = ['#e29a16', '#b8263d', '#0e8460', '#2346b5', '#1c9c96', '#efe2c4'].map(hex);

interface Cell { p: Piece; c: number; base: number; heat: number }

export function glass(canvas: HTMLCanvasElement, opts: { origin?: () => [number, number] } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  let W = 0, H = 0, dpr = 1, s = 60;
  let cells: Cell[] = [];
  let lattice: HTMLCanvasElement | null = null;
  let dark = false;
  let raf = 0, visible = true;
  let pointer: [number, number] | null = null;
  let lastMove = 0;
  let wave: { x: number; y: number; t0: number } | null = null;

  const pick = (p: Piece) => {
    const { i, j } = p;
    if (p.kind === 'ulduz') {
      if ((i * 3 + j * 5) % 7 === 0) return 5;
      return (i + j) % 2 === 0 ? 0 : 1;
    }
    if ((i + 2 * j) % 5 === 0) return 4;
    return (i + j) % 3 === 0 ? 2 : 3;
  };

  function build() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    s = Math.max(44, Math.min(82, Math.round(W / 17)));
    dark = root.dataset.theme === 'gece';
    // İşıq mehrabın arxasından gəlir: mərkəzə yaxın şüşələr daha parlaqdır
    const o = opts.origin?.() ?? [W / 2, H * 0.2];
    const reach = Math.max(W, H) * 0.62;
    cells = tiling(W, H, s).map((p) => {
      const g = Math.max(0, 1 - Math.hypot(p.cx - o[0], (p.cy - o[1]) * 1.25) / reach);
      return { p, c: pick(p), base: (dark ? 0.02 : 0.05) + g * g * (dark ? 0.3 : 0.5), heat: 0 };
    });
    // Tor xətləri bir dəfə ayrıca kətanda çəkilir
    lattice = document.createElement('canvas');
    lattice.width = canvas.width; lattice.height = canvas.height;
    const lc = lattice.getContext('2d')!;
    lc.scale(dpr, dpr);
    lc.lineJoin = 'round';
    lc.strokeStyle = dark ? '#0d0806' : '#24160f';
    lc.lineWidth = Math.max(3, s * 0.085);
    for (const c of cells) {
      if (c.p.kind !== 'ulduz') continue;
      lc.beginPath();
      c.p.pts.forEach(([x, y], k) => (k ? lc.lineTo(x, y) : lc.moveTo(x, y)));
      lc.closePath();
      lc.stroke();
    }
    // Xətlərin üstündə nazik zər haşiyə
    lc.strokeStyle = dark ? 'rgba(201,149,43,0.22)' : 'rgba(201,149,43,0.28)';
    lc.lineWidth = 0.8;
    for (const c of cells) {
      if (c.p.kind !== 'ulduz') continue;
      lc.beginPath();
      c.p.pts.forEach(([x, y], k) => (k ? lc.lineTo(x, y) : lc.moveTo(x, y)));
      lc.closePath();
      lc.stroke();
    }
  }

  const unlitMix = () => (dark ? hex('#0c0705') : hex('#2a1a12'));
  const litMix = hex('#fff3d6');

  function draw(now: number) {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = dark ? '#0c0705' : '#2a1a12';
    ctx!.fillRect(0, 0, W, H);
    const dim = unlitMix();
    const R = s * 3.4;
    let active = false;
    for (const c of cells) {
      // İşıq dalğası
      if (wave) {
        const t = (now - wave.t0) / 1700;
        const d = Math.hypot(c.p.cx - wave.x, c.p.cy - wave.y) / Math.hypot(W, H);
        const band = 1 - Math.abs(d - t * 1.15) / 0.09;
        if (band > 0) c.heat = Math.max(c.heat, band * 0.95);
      }
      // Kursor işığı
      if (pointer) {
        const d = Math.hypot(c.p.cx - pointer[0], c.p.cy - pointer[1]);
        if (d < R) c.heat = Math.max(c.heat, Math.pow(1 - d / R, 1.6));
      }
      const h = Math.min(1, c.base + c.heat);
      const g = GLASS[c.c];
      const unlit = mix(g, dim, c.c === 5 ? 0.74 : dark ? 0.8 : 0.66);
      const lit = mix(g, litMix, c.c === 5 ? 0.5 : 0.18);
      ctx!.fillStyle = css(mix(unlit, lit, h));
      ctx!.beginPath();
      c.p.pts.forEach(([x, y], k) => (k ? ctx!.lineTo(x, y) : ctx!.moveTo(x, y)));
      ctx!.closePath();
      ctx!.fill();
      if (c.heat > 0.004) { c.heat *= 0.955; active = true; } else c.heat = 0;
    }
    // Parlaq işıq ləkəsi (şüşədən düşən işıq)
    if (pointer) {
      const gr = ctx!.createRadialGradient(pointer[0], pointer[1], 0, pointer[0], pointer[1], R * 1.2);
      gr.addColorStop(0, dark ? 'rgba(255,214,140,0.22)' : 'rgba(255,240,210,0.25)');
      gr.addColorStop(1, 'rgba(255,240,210,0)');
      ctx!.fillStyle = gr;
      ctx!.fillRect(0, 0, W, H);
    }
    if (lattice) { ctx!.setTransform(1, 0, 0, 1, 0, 0); ctx!.drawImage(lattice, 0, 0); }
    if (wave && now - wave.t0 > 1900) wave = null;
    if (pointer && now - lastMove > 140) pointer = null;
    return active || Boolean(wave) || Boolean(pointer);
  }

  function loop(now: number) {
    const more = draw(now);
    raf = more && visible ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { if (!raf && visible && !reduce) raf = requestAnimationFrame(loop); };

  build();
  if (reduce) { draw(performance.now()); }
  else {
    const o = opts.origin?.() ?? [W / 2, H * 0.2];
    wave = { x: o[0], y: o[1], t0: performance.now() + 250 };
    kick();
  }

  const host = canvas.parentElement!;
  if (!reduce) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      pointer = [e.clientX - r.left, e.clientY - r.top];
      lastMove = performance.now();
      kick();
    }, { passive: true });
    host.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      const r = canvas.getBoundingClientRect();
      wave = { x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() };
      kick();
    }, { passive: true });
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(canvas);
  let rt: number | undefined;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => { const w = canvas.getBoundingClientRect().width; if (Math.abs(w - W) > 2) { build(); draw(performance.now()); } }, 180);
  });
  new MutationObserver(() => { build(); draw(performance.now()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
