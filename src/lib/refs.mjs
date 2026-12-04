// Bilik toru: [[...]] istinadlarını tapır və bazalardakı qeydlərə bağlayır.
import fs from 'node:fs';
import path from 'node:path';
import { fold } from './text.mjs';

const root = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));

let cache = null;
export function loadData() {
  if (cache) return cache;
  const lugat = readJson('src/data/lugat.json');
  const sexs = readJson('src/data/sexsiyyetler.json');
  const yer = readJson('src/data/yerler.json');
  const hedis = readJson('src/data/hedisler.json');
  const quran = readJson('node_modules/quran-json/dist/quran.json');
  const meal = readJson('src/data/meal-az.json');
  const index = (items, nameKey) => {
    const m = new Map();
    for (const it of items) {
      for (const n of [it[nameKey], it.id, ...(it.variantlar || [])]) if (n) m.set(fold(n), it);
    }
    return m;
  };
  cache = {
    lugat, sexs, yer, hedis, quran, meal,
    idx: { lugat: index(lugat, 'termin'), sexs: index(sexs, 'ad'), yer: index(yer, 'ad') },
  };
  return cache;
}

export const TOKEN = /\[\[([^\]\n]+)\]\]/g;

/** Bir istinadı təhlil edir: [[Ənsar]], [[@Xədicə]], [[#Mədinə]], [[ayə:2:255]], [[hədis:id]], [[Ad|görünən mətn]] */
export function resolve(raw) {
  const d = loadData();
  let [target, display] = raw.split('|').map((s) => s.trim());
  const ayah = target.match(/^(?:ayə|aye|ayet):(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/i);
  if (ayah) return { kind: 'ayah', surah: +ayah[1], from: +ayah[2], to: +(ayah[3] || ayah[2]), display };
  const hd = target.match(/^(?:hədis|hedis):(.+)$/i);
  if (hd) {
    const item = d.hedis.find((h) => h.id === hd[1].trim());
    return { kind: 'hedis', id: hd[1].trim(), item, display: display || hd[1].trim() };
  }
  if (target.startsWith('@')) {
    const name = target.slice(1).trim();
    return { kind: 'sexs', item: d.idx.sexs.get(fold(name)), display: display || name };
  }
  if (target.startsWith('#')) {
    const name = target.slice(1).trim();
    return { kind: 'yer', item: d.idx.yer.get(fold(name)), display: display || name };
  }
  return { kind: 'lugat', item: d.idx.lugat.get(fold(target)), display: display || target };
}

/** Mətnin içindəki bütün istinadları qaytarır (geri bağlantılar üçün). */
export function extractRefs(body = '') {
  const out = [];
  for (const m of body.matchAll(TOKEN)) {
    const r = resolve(m[1]);
    if (r.item && ['lugat', 'sexs', 'yer'].includes(r.kind)) out.push({ kind: r.kind, id: r.item.id });
  }
  return out;
}
