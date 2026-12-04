# Yazı bələdçisi

Portal sahibinin öz istifadəsi üçün daxili qaydalar. Bu fayl saytda dərc olunmur.


## Yeni məqalə necə yazılır

Hər məqalə `src/content/meqaleler/` qovluğunda bir Markdown faylıdır. Faylın adı səhifənin ünvanı olur: `tovhid-haqqinda.md` faylı `/meqaleler/tovhid-haqqinda/` ünvanında açılır.

### Faylın başlığı

Faylın yuxarısında üç tire arasında məqalənin məlumatları yazılır:

```yaml
---
basliq: Məqalənin adı
tesvir: Bir-iki cümləlik qısa təsvir
tarix: 2026-12-03
kateqoriya: Əqidə
etiketler: [tövhid, iman]
menbeler: [quranenc]
---
```

`kateqoriya` bunlardan biri olmalıdır: Əqidə, Fiqh, Təfsir, Hədis, Siyər, Tarix, Fəlsəfə, Əxlaq, Portal. Səhv yazılsa, sayt qurulmur və xəta mesajı nəyin səhv olduğunu göstərir.

### Yazmaq üçün ən rahat yol

GitHub-da repo-nu açın, `src/content/meqaleler/` qovluğuna keçin, **Add file → Create new file** seçin. `docs/sablonlar/` qovluğundakı hazır şablonu köçürüb doldurun. **Commit changes** düyməsinə basandan bir neçə dəqiqə sonra məqalə saytda görünür.


## İstinadlar və bloklar

Portalın gücü məzmunun bir-birinə bağlı olmasındadır. Bunun üçün mətndə qoşa kvadrat mötərizə istifadə olunur.

### İstinadlar

| Yazılış | Nəticə |
|---|---|
| `[[Ənsar]]` | Lüğət termini. Üzərinə toxunanda izahı açılır. |
| `[[Ənsar\|ənsarın]]` | Eyni termin, amma mətndə “ənsarın” kimi görünür. |
| `[[@Xədicə]]` | Şəxsiyyət səhifəsinə link. |
| `[[#Mədinə]]` | Yer səhifəsinə və xəritəyə link. |
| `[[ayə:24:35]]` | Ayrı sətirdə yazılanda ayənin ərəb mətni göstərilir. |
| `[[hədis:id]]` | Hədis bazasındakı qeyd: mənbə və dərəcə nişanı ilə. |

Bazada olmayan bir ad yazılsa, mətndə qırıq xətlə göstərilir və sayt qurularkən xəbərdarlıq çıxır. Belə olanda adı `src/data/` qovluğundakı uyğun fayla əlavə edin.

### Bloklar

```markdown
:::rivayet{menbe="Mənbənin adı, cild, səhifə"}
Rəvayətin mətni.
:::

:::serh
Müəllifin öz şərhi.
:::

:::hasiye
Kənarda görünən qısa qeyd.
:::
```

Fəlsəfi qeydlərdə `:::iddia`, `:::etiraz` və `:::cavab` blokları münazirə quruluşu yaradır.

## Yeni sahələr

**Məqalələr** (`src/content/meqaleler/`): `muellif` sahəsinə müəllifin adını, `muellifNov` sahəsinə `muellif` (öz yazılarınız), `mutefekkir` (İslam mütəfəkkirləri) və ya `tedqiqatci` yazın. Məqalələr səhifəsində süzgəc bu sahəyə görə işləyir. `kateqoriya: Portal` olan yazılar Məqalələr siyahısına düşmür.

**Düşüncə dəftəri** (`src/content/qeydler/`): İslam fəlsəfəsinə dair şərhlər. `movzu` sahəsi: Varlıq, Bilik, Kəlam, Hikmət, Əxlaq, Məntiq, Nəfs, Təsəvvüf. `mutefekkirler` sahəsində şərhin bağlı olduğu filosofları sadalayın.
