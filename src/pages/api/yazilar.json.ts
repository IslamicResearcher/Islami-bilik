// Açıq məzmun API-si (statik JSON): bütün yazıların siyahısı. Mətnin özü yox, başlıq, təsvir və link verilir.
import type { APIRoute } from 'astro';
import { hamisi } from '../../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://islamicresearcher.github.io')).origin;
  const list = (await hamisi()).map((x) => ({
    id: x.id, nov: x.nov, basliq: x.basliq, tesvir: x.tesvir ?? null, kateqoriya: x.kateqoriya ?? null,
    tarix: x.tarix ? x.tarix.toISOString().slice(0, 10) : null, link: new URL(x.link, origin).href,
  }));
  return new Response(JSON.stringify({ say: list.length, yazilar: list }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
