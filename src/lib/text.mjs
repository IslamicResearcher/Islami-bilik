// Azərbaycan dilinə uyğun mətn normallaşdırması.
// Axtarış və link (slug) yaratmaq üçün eyni qaydalar istifadə olunur.
const MAP = {
  'ə': 'e', 'Ə': 'e', 'ı': 'i', 'I': 'i', 'İ': 'i', 'ğ': 'g', 'Ğ': 'g',
  'ö': 'o', 'Ö': 'o', 'ü': 'u', 'Ü': 'u', 'ç': 'c', 'Ç': 'c', 'ş': 's', 'Ş': 's',
};
const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;

export function fold(input = '') {
  let s = String(input).replace(/[əƏıIİğĞöÖüÜçÇşŞ]/g, (c) => MAP[c] ?? c);
  s = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  s = s.replace(ARABIC_MARKS, '');
  // Transliterasiya fərqləri: x/kh/h, q/k, w/v kimi yaxın səslər
  return s;
}

/** Axtarış üçün daha geniş normallaşdırma: Xədicə ~ Hatice ~ Khadija */
export function loose(input = '') {
  return fold(input)
    .replace(/kh/g, 'x').replace(/h/g, 'x').replace(/q/g, 'k').replace(/w/g, 'v')
    .replace(/[ey]/g, 'e').replace(/ou/g, 'u').replace(/(.)\1+/g, '$1');
}

export function slugify(input = '') {
  return fold(input).replace(/[^a-z0-9؀-ۿ]+/g, '-').replace(/^-+|-+$/g, '');
}

export function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
