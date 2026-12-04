import { fold } from '../lib/text.mjs';

export type Hit = { url: string; title: string; excerpt: string };
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
let pf: any = null;
let failed = false;

async function load() {
  if (pf || failed) return pf;
  try {
    pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
    await pf.init();
  } catch { pf = null; failed = true; }
  return pf;
}

/** Həm yazıldığı kimi, həm də sadələşdirilmiş (ə→e, x→h…) formada axtarır */
export async function search(q: string, limit = 20): Promise<Hit[] | null> {
  const p = await load();
  if (!p) return null;
  const seen = new Map<string, Hit>();
  for (const v of [...new Set([q, fold(q)])]) {
    const res = await p.search(v);
    const data = await Promise.all(res.results.slice(0, limit).map((r: any) => r.data()));
    for (const d of data) {
      if (!seen.has(d.url)) seen.set(d.url, { url: d.url, title: (d.meta?.title || d.url).replace(/ \| İslami bilik$/, ''), excerpt: d.excerpt });
    }
  }
  return [...seen.values()];
}
