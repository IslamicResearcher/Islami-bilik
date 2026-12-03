export const HICRI_AYLAR = ['Məhərrəm', 'Səfər', 'Rəbiüləvvəl', 'Rəbiülaxır', 'Cəmadiyələvvəl', 'Cəmadiyəlaxır', 'Rəcəb', 'Şaban', 'Ramazan', 'Şəvval', 'Zilqədə', 'Zilhiccə'];
const AYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

/** Miladi tarixi hicri tarixə çevirir (Ümmül-Qura təqvimi, brauzerin öz imkanı ilə) */
export function toHijri(date: Date) {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatToParts(date);
    const n = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const y = n('year'), m = n('month'), d = n('day');
    if (!y || !m || !d) return null;
    return { y, m, d };
  } catch { return null; }
}

export function hijriText(date: Date) {
  const h = toHijri(date);
  return h ? `${h.d} ${HICRI_AYLAR[h.m - 1]} ${h.y}` : '';
}

export function miladiText(date: Date) {
  return `${date.getUTCDate()} ${AYLAR[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Hicri tarixi miladi tarixə çevirir: təxmini tarixdən başlayıb dəqiq günü axtarır */
export function fromHijri(y: number, m: number, d: number) {
  const epoch = Date.UTC(622, 6, 16);
  const approx = epoch + ((y - 1) * 354.367 + (m - 1) * 29.53 + (d - 1)) * 86400000;
  for (let off = -45; off <= 45; off++) {
    const t = new Date(approx + off * 86400000);
    const h = toHijri(t);
    if (h && h.y === y && h.m === m && h.d === d) return t;
  }
  return null;
}
