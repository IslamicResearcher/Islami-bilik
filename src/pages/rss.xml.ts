// RSS lenti: portala əlavə olunan yazılar. Oxucu proqramları (Feedly, NetNewsWire və s.) bununla yenilikləri izləyir.
import type { APIRoute } from 'astro';
import { hamisi, SITE } from '../lib/site';

const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://islamicresearcher.github.io')).origin;
  const abs = (p: string) => new URL(p, origin).href;
  const items = (await hamisi())
    .filter((x) => x.nov !== 'Silsilə')
    .sort((a, b) => (b.tarix?.getTime() ?? 0) - (a.tarix?.getTime() ?? 0))
    .slice(0, 60);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.ad)}</title>
<link>${abs(import.meta.env.BASE_URL)}</link>
<description>${esc(SITE.tesvir)}</description>
<language>az</language>
<atom:link href="${abs(`${import.meta.env.BASE_URL}rss.xml`)}" rel="self" type="application/rss+xml" />
${items.map((x) => `<item>
<title>${esc(x.basliq)}</title>
<link>${abs(x.link)}</link>
<guid isPermaLink="true">${abs(x.link)}</guid>
${x.tesvir ? `<description>${esc(x.tesvir)}</description>` : ''}
${x.kateqoriya ? `<category>${esc(x.kateqoriya)}</category>` : ''}
${x.tarix ? `<pubDate>${x.tarix.toUTCString()}</pubDate>` : ''}
</item>`).join('\n')}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
