// Ana səhifənin hərəkətləri: şüşə pəncərə, cild rəfi, səkkiz qapı, çıraq və zəncir.
// Hamısı "az hərəkət" ayarında sabit vəziyyətə keçir; məzmun JS olmadan da tam görünür.
import { animate, scroll, inView } from 'motion';
import { glass } from './glass';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(pointer: fine)').matches;

/* ---------- Şəbəkə pəncərəsi ---------- */
const canvas = document.querySelector<HTMLCanvasElement>('[data-glass]');
const niche = document.querySelector<HTMLElement>('[data-niche]');
if (canvas) {
  glass(canvas, {
    origin: () => {
      const c = canvas.getBoundingClientRect();
      const n = niche?.getBoundingClientRect();
      return n ? [n.left - c.left + n.width / 2, n.top - c.top] : [c.width / 2, c.height * 0.2];
    },
  });
}

/* ---------- Giriş: mehrab sürüşəndə bir az geri çəkilir ---------- */
const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero && niche && !reduce) {
  scroll(animate(niche, { y: [0, 90], opacity: [1, 0.35] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
  if (canvas) scroll(animate(canvas, { y: [0, -60], scale: [1, 1.06] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
}

/* ---------- Rəf: üzərinə gəlinən cild açılır ---------- */
const spines = document.querySelector<HTMLElement>('[data-spines]');
if (spines) {
  const items = [...spines.querySelectorAll<HTMLElement>('.spine')];
  const open = (li: HTMLElement) => {
    if (li.classList.contains('is-open')) return;
    items.forEach((x) => x.classList.toggle('is-open', x === li));
  };
  items.forEach((li) => {
    if (fine) li.addEventListener('pointerenter', () => open(li));
    li.addEventListener('focusin', () => open(li));
  });
}

/* ---------- Səkkiz qapı: bölmə görünəndə qapılar aralanır (toxunuşlu ekranda açılır) ---------- */
const facade = document.querySelector<HTMLElement>('[data-doors]');
if (facade) {
  if (reduce) facade.classList.add('is-in', 'is-static');
  // Bölməyə gələndə qapılar açılır, başqa bölməyə keçəndə bağlanır, qayıdanda yenidən açılır
  else inView(facade, () => { facade.classList.add('is-in'); return () => facade.classList.remove('is-in'); }, { amount: 0.35 });
}

/* ---------- Nur ayəsi: çıraq yanır, işıq mətnin üstündən sağdan sola keçir ---------- */
const nur = document.querySelector<HTMLElement>('[data-nur]');
const nurText = document.querySelector<HTMLElement>('[data-nur-text]');
if (nur && nurText) {
  if (reduce) {
    nurText.classList.add('is-static');
    nur.style.setProperty('--p', '1');
  } else {
    scroll((p: number) => {
      const lamp = Math.min(1, Math.max(0, (p - 0.15) / 0.35));
      nur.style.setProperty('--p', lamp.toFixed(3));
      nurText.style.setProperty('--q', (-0.2 + p * 1.6).toFixed(3));
    }, { target: nur, offset: ['start end', 'end start'] });
  }
}

/* ---------- Zəncir: sürüşdükcə halqalar dolur ---------- */
const chain = document.querySelector<HTMLElement>('[data-chain]');
const fill = document.querySelector<HTMLElement>('[data-chain-fill]');
if (chain && fill && !reduce) {
  scroll((p: number) => fill.style.setProperty('--chain', Math.min(1, p * 1.25).toFixed(3)), { target: chain, offset: ['start end', 'end 0.6'] });
}

/* ---------- Rəqəmlər sayılaraq artır ---------- */
if (!reduce) {
  document.querySelectorAll<HTMLElement>('[data-countup]').forEach((el) => {
    const to = Number(el.dataset.countup || 0);
    if (!to) return;
    inView(el, () => {
      animate(0, to, { duration: 1.1, ease: [0.2, 0, 0, 1], onUpdate: (v) => { el.textContent = String(Math.round(v)); } });
    });
  });
}
