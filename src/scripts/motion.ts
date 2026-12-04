// Hərəkət qatı: Motion kitabxanası ilə sürüşməyə bağlı və görünəndə başlayan animasiyalar.
// Bütün effektlər "az hərəkət" ayarında söndürülür; məzmun JS olmadan da tam görünür.
import { animate, scroll, inView, stagger } from 'motion';
import { get, set, KEYS } from './store';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const EASE_IN: [number, number, number, number] = [0.05, 0.7, 0.1, 1];

/* ---------- Menyu: sürüşəndə şüşə fon, üstündə gəzən işarə ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
const nav = document.querySelector<HTMLElement>('[data-nav]');
const ind = document.querySelector<HTMLElement>('[data-nav-ind]');
if (nav && ind) {
  const move = (a: HTMLElement | null) => {
    if (!a) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.width = `${a.offsetWidth}px`;
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  nav.querySelectorAll<HTMLElement>('a').forEach((a) => {
    a.addEventListener('mouseenter', () => move(a));
    a.addEventListener('focus', () => move(a));
  });
  nav.addEventListener('mouseleave', () => move(null));
}

/* ---------- Gecə / gündüz düyməsi ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
  b.addEventListener('click', () => {
    const next = root.dataset.theme === 'gece' ? 'cini' : 'gece';
    const s = get<Record<string, unknown>>(KEYS.settings, {});
    s.theme = next;
    set(KEYS.settings, s);
    const apply = () => { root.dataset.theme = next; };
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (d.startViewTransition && !reduce) d.startViewTransition(apply); else apply();
  });
});

if (!reduce) {
  /* ---------- Giriş: rozetka sürüşdükcə fırlanır və uzaqlaşır ---------- */
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const art = document.querySelector<HTMLElement>('[data-hero-art]');
  if (hero && art) {
    scroll(animate(art, { rotate: [0, 35], scale: [1, 1.18], opacity: [1, 0.25] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
    const ros = art.querySelector<HTMLElement>('[data-rosette]');
    if (ros && window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        animate(ros, { x: x * -22, y: y * -22 }, { type: 'spring', stiffness: 60, damping: 18 });
      });
    }
  }

  /* ---------- Rəf: şaquli sürüşmə cildləri üfüqi aparır ---------- */
  const hs = document.querySelector<HTMLElement>('[data-hs]');
  const track = document.querySelector<HTMLElement>('[data-hs-track]');
  const bar = document.querySelector<HTMLElement>('[data-hs-bar]');
  const cur = document.querySelector<HTMLElement>('[data-hs-cur]');
  if (hs && track && window.matchMedia('(min-width: 900px)').matches) {
    hs.classList.add('is-pinned');
    const n = track.children.length;
    let dist = 0;
    const measure = () => { dist = Math.max(0, track.scrollWidth - document.documentElement.clientWidth + 48); };
    measure();
    window.addEventListener('resize', measure);
    scroll((p: number) => {
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar) bar.style.transform = `scaleX(${Math.max(1 / n, p)})`;
      if (cur) cur.textContent = String(Math.min(n, Math.floor(p * n * 0.999) + 1));
    }, { target: hs, offset: ['start start', 'end end'] });
  } else if (hs && track) {
    const vp = hs.querySelector<HTMLElement>('.hs-viewport');
    const n = track.children.length;
    vp?.addEventListener('scroll', () => {
      const p = vp.scrollLeft / Math.max(1, vp.scrollWidth - vp.clientWidth);
      if (bar) bar.style.transform = `scaleX(${Math.max(1 / n, p)})`;
      if (cur) cur.textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1));
    }, { passive: true });
  }

  /* ---------- Nur ayəsi: işıq mətnin üstündən keçir ---------- */
  const nur = document.querySelector<HTMLElement>('[data-nur]');
  const nurText = document.querySelector<HTMLElement>('[data-nur-text]');
  if (nur && nurText) {
    scroll((p: number) => nurText.style.setProperty('--p', String(1.25 - p * 1.5)), { target: nur, offset: ['start end', 'end start'] });
  }

  /* ---------- Kaşı divarı: mərkəzdən çölə doğru düzülür ---------- */
  const tiles = document.querySelector<HTMLElement>('[data-tiles]');
  if (tiles) {
    const items = tiles.querySelectorAll<HTMLElement>('.tile');
    items.forEach((t) => { t.style.opacity = '0'; });
    inView(tiles, () => {
      animate(items, { opacity: [0, 1], scale: [0.92, 1], y: [24, 0] }, { duration: 0.7, delay: stagger(0.06, { from: 'center' }), ease: EASE_IN });
    }, { amount: 0.2 });
  }

  /* ---------- Zaman xətti: almazlar ardıcıl yanır ---------- */
  const strip = document.querySelector<HTMLElement>('[data-strip]');
  if (strip) {
    const lis = strip.querySelectorAll<HTMLElement>('li');
    lis.forEach((l) => { l.style.opacity = '0'; });
    inView(strip, () => { animate(lis, { opacity: [0, 1], x: [-20, 0] }, { duration: 0.6, delay: stagger(0.08), ease: EASE_IN }); }, { amount: 0.3 });
  }

  /* ---------- Rəqəmlər sayılaraq artır ---------- */
  document.querySelectorAll<HTMLElement>('[data-countup]').forEach((el) => {
    const to = Number(el.dataset.countup || 0);
    inView(el, () => { animate(0, to, { duration: 1.2, ease: [0.2, 0, 0, 1], onUpdate: (v) => { el.textContent = String(Math.round(v)); } }); });
  });

  /* ---------- Ümumi: görünəndə üzə çıxan bloklar ---------- */
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    inView(el, () => { el.classList.add('is-in'); }, { amount: 0.15 });
  });
} else {
  document.querySelector('[data-nur-text]')?.classList.add('is-static');
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-in'));
}
