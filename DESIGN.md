# DESIGN.md: İslami bilik dizayn dili

Bu fayl portalın dizayn sistemini təsvir edir. Saytı genişləndirən insan və ya süni intellekt agenti bu qaydalara əməl etməlidir. (Fikir Refero Styles-in `DESIGN.md` yanaşmasından götürülüb: dizayn dili bir faylda yazılır ki, agent təxmin etməsin.)

## Əsas obraz: mişkat (nur taxçası)

Portalın yadda qalan yeganə elementi **mehrab tağıdır**. Bu, Nur surəsinin 35-ci ayəsindəki “mişkat” obrazından gəlir. Tağ ana səhifədə bir dəfə çəkilir (səhifə açılanda xətt animasiyası), loqoda və ikonlarda təkrarlanır. Başqa yerlərdə bəzək azdır.

## Rejimlər

| Token | Kağız (standart, açıq) | Gecə (tünd) | Gündüz (ağ) |
|---|---|---|---|
| `--bg` | `#f2e9d6` | `#13203a` | `#fbfaf6` |
| `--surface` | `#fbf5e8` | `#1a2a48` | `#ffffff` |
| `--ink` | `#2a1c10` | `#f1e9d6` | `#1b2233` |
| `--muted` | `#5e4b38` | `#c4baa5` | `#4c5466` |
| `--accent` | `#7b3f1c` | `#e3b95a` | `#6f520d` |

Gecə rejimi “Siyər-i Nəbi”, Kağız rejimi “Cahiliyyə” tətbiqlərindən gəlir. Bütün mətn rəngləri fonda ən azı 4.5:1 kontrast verir.

## Kolleksiya cildləri

Hər silsilə bir **cild**dir və rejimdən asılı olmayaraq öz rənglərini saxlayır, eynilə kitab üzü kimi:

- Siyər: tünd göy `#14213a` və qızılı `#e0b553`
- Cahiliyyə: krem `#f2e9d6` və terrakota `#8f3f22`
- Fəlsəfə: tünd yaşıl `#12302a` və açıq yaşıl `#8fcfa8`

Yeni silsilə üçün `--cild-<ad>-bg/-ink/-acc` tokenləri və `--c-<ad>` vurğu rəngi əlavə olunur.

## Tipoqrafiya

- **Cormorant Garamond** (500, 600): başlıqlar, illər, sitatlar. İllər köhnə üslublu rəqəmlərlə (`oldstyle-nums`).
- **Source Serif 4** (400, 600): əsas mətn və interfeys.
- **Amiri**: ərəb mətni (`lang="ar" dir="rtl"`).
- Miqyas 1.25, əsas ölçü 17px, sətir uzunluğu ən çox 38rem (~70 simvol).
- **Qadağalar:** böyük hərflə yazılmış etiketlər, Azərbaycanca mətndə monospace şrift, başlıqda tək sözü rəngləmək.

## Quruluş

- Oxu səhifəsi: mətn sütunu ortada, geniş ekranda (≥1180px) sağda haşiyə sütunu (15rem). Telefonda haşiyələr mətnin içinə düşür.
- Siyahılar kart yox, xətlərlə ayrılmış sətirlərdir. Kart yalnız müstəqil obyektlər üçündür (cild, günün virdi).
- Ardıcıllıq olan yerdə nömrə (fəsillər, yollar), olmayan yerdə yox.
- Mobil: aşağıda 5 bölməli naviqasiya paneli, toxunma sahələri ən azı 44px.

## Bloklar

| Blok | Görünüş | Məna |
|---|---|---|
| Rəvayət | sol qızılı xətt | nəql, mənbə mütləqdir |
| Şərh | qırıq çərçivə | müəllifin izahı |
| Fəlsəfi fikir | sol yaşıl xətt | şəxsi düşüncə |
| Haşiyə | kənar sütun | əlavə qeyd |
| İddia → Etiraz → Cavab | pilləli girinti | kəlam üslubunda münazirə |

## Hərəkət

Yalnız bir orkestrləşdirilmiş an var: ana səhifədə tağın çəkilməsi. Qalan hərəkətlər istifadəçinin əməlinə cavabdır (kartın çevrilməsi, izahın açılması). `prefers-reduced-motion` hamısını söndürür.
