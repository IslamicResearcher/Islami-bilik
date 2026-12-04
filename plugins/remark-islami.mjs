// İslami bilik Markdown genişləndirmələri:
//  [[Termin]] [[@Şəxs]] [[#Yer]] [[ayə:2:255]] [[hədis:id]]
//  :::rivayet{menbe="..."} :::serh :::hasiye :::iddia :::etiraz :::cavab :::numune
import { visit, SKIP } from 'unist-util-visit';
import { resolve, loadData, TOKEN } from '../src/lib/refs.mjs';
import { esc } from '../src/lib/text.mjs';

const BLOCKS = {
  rivayet: { tag: 'aside', label: 'Rəvayət' },
  serh: { tag: 'aside', label: 'Müəllifin şərhi' },
  hasiye: { tag: 'aside', label: 'Haşiyə' },
  fikir: { tag: 'aside', label: 'Fəlsəfi fikir' },
  iddia: { tag: 'section', label: 'İddia' },
  etiraz: { tag: 'section', label: 'Etiraz: əgər desələr…' },
  cavab: { tag: 'section', label: 'Cavab: deyərəm…' },
  numune: { tag: 'aside', label: 'Nümunə mətn' },
};

const DERECE = { sehih: 'Səhih', hesen: 'Həsən', zeif: 'Zəif', movzu: 'Mövzu' };

function warn(file, msg) {
  console.warn(`\x1b[33m[islami-bilik]\x1b[0m ${file?.path ? file.path.split('/src/')[1] + ': ' : ''}${msg}`);
}

function ayahHtml(r, base, block) {
  const { quran, meal } = loadData();
  const ch = quran[r.surah - 1];
  if (!ch || r.from < 1 || r.to > ch.total_verses || r.to < r.from) return null;
  const ref = `${ch.transliteration} (${r.surah}), ayə ${r.from}${r.to !== r.from ? '–' + r.to : ''}`;
  if (!block) {
    const title = meal.sureler[r.surah - 1].slice(r.from - 1, r.to).join(' ');
    return `<a class="ayah-ref" href="https://quran.com/${r.surah}/${r.from}" rel="noopener" lang="az" title="${esc(title)}">${esc(r.display || ref)}</a>`;
  }
  const verses = ch.verses.slice(r.from - 1, r.to)
    .map((v) => `${esc(v.text)} <span class="ayah-no">﴿${v.id.toLocaleString('ar-EG')}﴾</span>`).join(' ');
  const az = meal.sureler[r.surah - 1].slice(r.from - 1, r.to)
    .map((t, i) => `${esc(t)}${r.to !== r.from ? ` <span class="ayah-no-az">(${r.from + i})</span>` : ''}`).join(' ');
  return `<figure class="ayah"><blockquote lang="ar" dir="rtl">${verses}</blockquote>`
    + `<p class="ayah-az" lang="az">${az}</p>`
    + `<figcaption><span class="ayah-src">${esc(ref)}</span>`
    + `<span class="ayah-meal">Məal: Z. Bünyadov və V. Məmmədəliyev</span></figcaption></figure>`;
}

function hedisHtml(r, base) {
  const h = r.item;
  const dr = DERECE[h.derece] || 'Dərəcəsi göstərilməyib';
  const isnad = (h.isnad || []).length
    ? `<details class="isnad"><summary>İsnad zənciri</summary><ol>${h.isnad.map((n) => `<li>${esc(n)}</li>`).join('')}</ol></details>` : '';
  return `<figure class="hedis">`
    + (h.metn_ereb ? `<blockquote lang="ar" dir="rtl">${esc(h.metn_ereb)}</blockquote>` : '')
    + (h.metn_az ? `<p class="hedis-az">${esc(h.metn_az)}</p>` : '')
    + `<figcaption><span class="derece derece-${esc(h.derece || 'yox')}">${dr}</span> ${esc(h.menbe)}${h.nomre ? ', №' + esc(h.nomre) : ''}</figcaption>${isnad}</figure>`;
}

function inlineHtml(r, base, file) {
  const label = esc(r.display);
  if (r.kind === 'ayah') return ayahHtml(r, base, false) || miss(r, file, 'Ayə tapılmadı');
  if (r.kind === 'hedis') return r.item ? `<a class="xref xref-hedis" href="${base}/menbeler/#hedis-${esc(r.id)}">${label}</a>` : miss(r, file, 'Hədis bazada yoxdur');
  if (!r.item) return miss(r, file, r.kind === 'sexs' ? 'Şəxs bazada yoxdur' : r.kind === 'yer' ? 'Yer bazada yoxdur' : 'Termin lüğətdə yoxdur');
  if (r.kind === 'lugat') {
    return `<a class="term" href="${base}/lugat/#${r.item.id}" data-term="${esc(r.item.termin)}" data-def="${esc(r.item.izah)}"${r.item.ereb ? ` data-ar="${esc(r.item.ereb)}"` : ''}>${label}</a>`;
  }
  const path = r.kind === 'sexs' ? 'sexsiyyetler' : 'yerler';
  return `<a class="xref xref-${r.kind}" href="${base}/${path}/${r.item.id}/">${label}</a>`;
}

function miss(r, file, why) {
  warn(file, `${why}: "${r.display}"`);
  return `<span class="xref-missing" title="${esc(why)}">${esc(r.display)}</span>`;
}

export default function remarkIslami(opts = {}) {
  const base = opts.base || '';
  return (tree, file) => {
    // 0) Tanınmayan ":söz" (məsələn "saat 12:30", "[[ayə:24:35]]") adi mətnə qaytarılır
    visit(tree, (node, i, parent) => {
      if (!parent || !['containerDirective', 'leafDirective', 'textDirective'].includes(node.type)) return;
      if (node.type !== 'textDirective' && BLOCKS[node.name]) return;
      const text = { type: 'text', value: `:${node.name}` };
      parent.children.splice(i, 1, text, ...(node.children || []));
      return [SKIP, i];
    });
    visit(tree, (node) => {
      if (!node.children) return;
      const merged = [];
      for (const c of node.children) {
        const prev = merged[merged.length - 1];
        if (prev && prev.type === 'text' && c.type === 'text') prev.value += c.value; else merged.push(c);
      }
      node.children = merged;
    });

    // 1) Paraqrafda tək duran ayə və ya hədis istinadı blok kimi göstərilir
    visit(tree, 'paragraph', (node, i, parent) => {
      if (node.children.length !== 1 || node.children[0].type !== 'text') return;
      const m = node.children[0].value.trim().match(/^\[\[([^\]]+)\]\]$/);
      if (!m) return;
      const r = resolve(m[1]);
      let html = null;
      if (r.kind === 'ayah') html = ayahHtml(r, base, true);
      if (r.kind === 'hedis' && r.item) html = hedisHtml(r, base);
      if (html) { parent.children[i] = { type: 'html', value: html }; return SKIP; }
    });

    // 2) Mətn içindəki istinadlar
    visit(tree, 'text', (node, i, parent) => {
      if (!node.value.includes('[[') || !parent) return;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(TOKEN)) {
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
        parts.push({ type: 'html', value: inlineHtml(resolve(m[1]), base, file) });
        last = m.index + m[0].length;
      }
      if (!parts.length) return;
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(i, 1, ...parts);
      return [SKIP, i + parts.length];
    });

    // 3) Bloklar (directive)
    visit(tree, (node, i, parent) => {
      if (!['containerDirective', 'leafDirective', 'textDirective'].includes(node.type)) return;
      const spec = BLOCKS[node.name];
      if (!spec) return;
      const attrs = node.attributes || {};
      node.data = node.data || {};
      node.data.hName = spec.tag;
      node.data.hProperties = { className: ['blok', `blok-${node.name}`], 'data-label': spec.label };
      if (node.name === 'rivayet') {
        const src = attrs.menbe || attrs.mənbə;
        if (!src) warn(file, 'Rəvayət blokunda mənbə göstərilməyib');
        node.children.push({
          type: 'paragraph',
          data: { hProperties: { className: ['blok-menbe'] } },
          children: [{ type: 'text', value: src ? `Mənbə: ${src}` : '[MƏNBƏ LAZIMDIR]' }],
        });
      }
    });
  };
}
