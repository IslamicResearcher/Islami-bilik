// Ümumi hərəkət qatı: menyu, gecə/gündüz düyməsi və görünəndə üzə çıxan bloklar.
// Ana səhifəyə aid hərəkətlər home.ts-dədir. "Az hərəkət" ayarında hamısı sabitdir.
import { inView } from 'motion';
import { get, set, KEYS } from './store';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- Menyu: sürüşəndə fon alır, üstündə ulduzlu xətt gəzir ---------- */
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
  b.addEventListener('click', (e) => {
    const next = root.dataset.theme === 'gece' ? 'cini' : 'gece';
    const s = get<Record<string, unknown>>(KEYS.settings, {});
    s.theme = next;
    set(KEYS.settings, s);
    const apply = () => { root.classList.add('no-tr'); root.dataset.theme = next; };
    const done = () => requestAnimationFrame(() => root.classList.remove('no-tr', 'vt-theme'));
    const d = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!d.startViewTransition || reduce) { apply(); requestAnimationFrame(done); return; }
    // Yeni rəng düymədən dairə kimi yayılır
    const r = b.getBoundingClientRect();
    const x = (e as MouseEvent).clientX || r.left + r.width / 2;
    const y = (e as MouseEvent).clientY || r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt-theme');
    const vt = d.startViewTransition(apply);
    vt.ready.then(() => {
      const a = root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
      a.finished.finally(done);
    }).catch(done);
  });
});

/* ---------- Görünəndə üzə çıxan bloklar ---------- */
document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
  if (reduce) el.classList.add('is-in');
  else inView(el, () => { el.classList.add('is-in'); }, { amount: 0.15 });
});
