# DESIGN.md: İslami bilik dizayn dili — "Şəbəkə"

Bu fayl portalın dizayn sistemini təsvir edir. Saytı genişləndirən insan və ya süni intellekt agenti bu qaydalara əməl etməlidir: dizayn dili bir faylda yazılıb ki, heç kim təxmin etməsin.

## Əsas obraz: şəbəkə pəncərəsi

İlham mənbəyi Şəki Xan sarayının **şəbəkə** pəncərələridir: qoz ağacından yığılmış ulduz-xaç toru və onun gözlərindəki rəngli şüşələr. Portalın bütün səthi bu fikirdən çıxır: **qoz çərçivə, gəc (suvaq) divar, şüşədən keçən işıq.**

- Ana səhifənin girişi canlı şəbəkə pəncərəsidir (`src/scripts/glass.ts`). İşıq mehrab tağının arxasından gəlir, kursor yaxınlaşanda şüşələr yanır və yavaş-yavaş sönür. Telefonda toxunuş işıq dalğası yaradır.
- Pəncərənin ortasında **mehrab tağı** dayanır: səhifənin adı, axtarış və iki əsas düymə onun içindədir.
- Qalan səhifələrdə eyni dil sakit formada təkrarlanır: qoz zolaq, zəif ulduz-xaç naxışı və alt kənarda **tağlar sırası** (`--taq`).

## Rənglər

Şüşə palitrası (rejimdən asılı deyil):

| Ad | Hex | Harada |
|---|---|---|
| qoz | `#2a1a12` | çərçivə, başlıq zolaqları, altbilik |
| gəc | `#eceee8` | açıq fon |
| lal | `#b8263d` | əsas vurğu (açıq rejim), möhürün mərkəzi |
| kəhrəba | `#e29a16` | işıq, ulduz işarələri, təsbeh |
| zümrüd | `#0e8460` | ikinci vurğu |
| səfir | `#2346b5` | şüşə, Siyər cildi |
| zər | `#c9952b` | nazik qızılı xətlər, çərçivələr |

Rejimlər (`data-theme`):

| Token | Gündüz / Çini (standart) | Gecə | Kağız |
|---|---|---|---|
| `--bg` | `#eceee8` | `#140d09` | `#efe6d2` |
| `--surface` | `#f7f8f4` | `#1e140e` | `#f8f2e4` |
| `--ink` | `#26180f` | `#f2e7d7` | `#2a1b0e` |
| `--accent` | `#a3233a` | `#f0b13a` | `#8f2a1c` |
| `--accent-2` | `#0b7451` | `#55c9a5` | `#2c6a4c` |

Bütün mətn rəngləri fonda ən azı 4.5:1 kontrast verir. Köhnə adlar (`--lajevard`, `--zeferan`, `--nar`, `--firuze`) uyğunluq üçün yeni tokenlərə bağlanıb; yeni kodda istifadə etməyin.

## Kolleksiya cildləri

Hər silsilə bir **əlyazma cildidir** və rejimdən asılı olmayaraq öz rənglərini saxlayır: `--cild-<ad>-bg/-ink/-acc`. Cildin üzündə qızılı qoşa çərçivə, künclərdə kiçik ulduzlar və ortada **şəmsə** (möhür) var. Yeni silsilə üçün bu üç token əlavə olunur.

## Möhür (şəmsə)

`src/lib/girih.ts` → `seal(seed)` və `src/components/Mohur.astro`. Hər səhifənin, fəslin və silsilənin adından öz həndəsi möhürü hesablanır: guşə sayı (8, 10, 12, 16), xarici kəmər, ulduz növü, ləçək forması və mərkəz adın özündən çıxır. Eyni ad həmişə eyni möhürü verir. Rənglər `--m0`, `--m1`, `--m2` ilə verilir. Altıguşəli ulduz qəsdən istifadə olunmur.

Silsilənin möhürü ana səhifədəki rəfdə, silsilələr siyahısında və silsilə səhifəsinin başlığında eynidir və səhifələr arasında "uçur" (`view-transition-name: cild-<id>`).

## Tipoqrafiya

- **Reem Kufi** (400–700): başlıqlar, illər, cild adları. Kufi xəttinin həndəsəsini daşıyan latın şrifti.
- **Readex Pro** (300–700): interfeys, menyu, düymələr, etiketlər.
- **Alegreya** (400–700, kursiv): oxu mətni, sitatlar, təsvirlər.
- **Amiri**: Quran və ərəb mətni (`lang="ar" dir="rtl"`).
- Bütün şriftlər Azərbaycan hərflərini (ə, ğ, ı, ö, ü, ç, ş) tam dəstəkləyir; yeni şrift seçəndə bunu yoxlayın.
- Sətir uzunluğu ən çox ~70 simvol.
- **Qadağalar:** böyük hərflə yazılmış etiketlər, Azərbaycanca mətndə monospace şrift, başlıqda tək sözü rəngləmək.

## Simvollar

| Simvol | Harada | Məna |
|---|---|---|
| Səkkizguşəli ulduz (xatəm) | işarələr, siyahı nöqtələri, `hr`, keçid | portalın əsas işarəsi |
| Mehrab tağı | ana səhifə girişi, loqo, ikon | istiqamət, nur taxçası |
| Tağlar sırası | zolaqların alt kənarı, altbilik, mobil menyu | suvaq arkada |
| Zəncir | rəvayət və hədis bloklarının kənarı, xronologiya | isnad, nəql zənciri |
| Mişkat çırağı | Nur ayəsi | Nur 24:35 |
| Təsbeh (33 dənə) | oxu səhifəsinin yuxarısı | oxu irəliləyişi |
| Səkkiz qapı | ana səhifədə mövzular | mövzuların ulduz guşələri |

## Quruluş

- Oxu səhifəsi: sərlövhə zolağı (cildin rəngi, sağda möhür), mətn sütunu ortada, geniş ekranda (≥1180px) sağda haşiyə sütunu. Telefonda haşiyələr mətnin içinə düşür.
- Siyahılar xətlərlə ayrılmış sətirlərdir. Kart yalnız müstəqil obyektlər üçündür (cild, günün virdi, məzmun kartı).
- Ardıcıllıq olan yerdə nömrə (fəsillər, yollar, son əlavələr), olmayan yerdə yox.
- Künclər: düymələr kəsik künclüdür (`corner-shape: bevel`, dəstəkləməyən brauzerdə yumru), qalan səthlər 6px.
- Mobil: aşağıda tağlı qoz paneldə 5 bölməli naviqasiya, toxunma sahələri ən azı 44px.

## Bloklar

| Blok | Görünüş | Məna |
|---|---|---|
| Ayə | qoz lövhə, qızılı qoşa çərçivə, ulduzlu ayırıcı | Quran ayəsi və məalı |
| Rəvayət / hədis | kənarda zəncir | nəql, mənbə mütləqdir |
| Şərh | qırıq çərçivə | müəllifin izahı |
| Fəlsəfi fikir | sol yaşıl xətt | şəxsi düşüncə |
| Haşiyə | kənar sütun | əlavə qeyd |
| İddia → Etiraz → Cavab | pilləli girinti | kəlam üslubunda münazirə |

## Hərəkət

Hərəkət şəxsiyyəti: **sakit və təntənəli**. Girişlər yavaşlayaraq dayanır (`--e-enter`), çıxışlar sürətlənərək gedir (`--e-exit`), ekranda qalan hərəkət yumşaqdır (`--e-calm`).

- **Səhifə keçidi — "girih açılışı":** yeni səhifə kliklənən nöqtədən dalğa kimi böyüyən ulduzlar torunun içindən açılır (View Transitions + `clip-path: path()`, `Base.astro`). Dəstəkləməyən brauzerdə sadə solma.
- **Rejim dəyişməsi:** yeni rəng düymədən dairə kimi yayılır.
- **Orkestrləşdirilmiş an:** ana səhifə açılanda tağ çəkilir, ulduz yerinə oturur, mehrabın təpəsindən şüşələrə işıq dalğası keçir.
- **Sürüşməyə bağlı:** Nur ayəsində çıraq yanır və işıq mətnin üstündən sağdan sola keçir; xronologiya zənciri dolur; oxu səhifəsində təsbeh dənələri bir-bir yanır.
- Qalan hərəkətlər istifadəçinin əməlinə cavabdır (cildin açılması, qapının yanması, kartın çevrilməsi).
- `prefers-reduced-motion` bütün bunları söndürür: şəbəkə bir dəfə sabit çəkilir, keçidlər ani olur.

## "Arxa tərəf" (statik)

Sayt GitHub Pages-də statik işləyir, ayrıca server yoxdur:

- `rss.xml`: yeni yazılar üçün RSS lenti.
- `api/yazilar.json`, `api/lugat.json`: açıq məzmun API-si (qurulma zamanı yaranır).
- `sw.js`: oflayn oxu. Səhifələr əvvəl şəbəkədən, olmasa yaddaşdan, o da olmasa `oflayn/` səhifəsindən açılır.
- Şəxsi məlumat (əlfəcin, qeyd, irəliləyiş) yalnız brauzerin `localStorage`-ındadır.
