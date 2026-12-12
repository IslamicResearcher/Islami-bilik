// Açıq məzmun API-si (statik JSON): lüğət terminləri.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { url } from '../../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://islamicresearcher.github.io')).origin;
  const list = (await getCollection('lugat')).map((l) => ({
    id: l.id, termin: l.data.termin, ereb: l.data.ereb ?? null, transliterasiya: l.data.transliterasiya ?? null,
    izah: l.data.izah, silsile: l.data.silsile, link: new URL(url(`lugat/#${l.id}`), origin).href,
  }));
  return new Response(JSON.stringify({ say: list.length, terminler: list }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
