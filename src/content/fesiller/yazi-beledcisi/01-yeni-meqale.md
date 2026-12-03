---
basliq: Yeni məqalə necə yazılır
sira: 1
kitab: yazi-beledcisi
---

Hər məqalə `src/content/meqaleler/` qovluğunda bir Markdown faylıdır. Faylın adı səhifənin ünvanı olur: `tovhid-haqqinda.md` faylı `/meqaleler/tovhid-haqqinda/` ünvanında açılır.

## Faylın başlığı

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

## Yazmaq üçün ən rahat yol

GitHub-da repo-nu açın, `src/content/meqaleler/` qovluğuna keçin, **Add file → Create new file** seçin. `docs/sablonlar/` qovluğundakı hazır şablonu köçürüb doldurun. **Commit changes** düyməsinə basandan bir neçə dəqiqə sonra məqalə saytda görünür.
