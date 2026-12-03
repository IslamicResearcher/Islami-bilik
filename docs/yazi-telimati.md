# Yazı təlimatı

## 1. GitHub-dan yazmaq (ən sadə yol)

1. Repo-da uyğun qovluğu açın (məsələn `src/content/meqaleler/`).
2. **Add file → Create new file** seçin.
3. Faylın adını kiçik latın hərfləri və tire ilə yazın: `tovhid-haqqinda.md`. Bu ad səhifənin ünvanı olacaq.
4. `docs/sablonlar/` qovluğundan uyğun şablonu köçürüb doldurun.
5. **Commit changes** basın. 2–3 dəqiqə sonra səhifə saytda görünür. Yayım vəziyyəti repo-nun **Actions** bölməsində görünür.

## 2. İstinadlar

| Yazılış | Nəticə |
|---|---|
| `[[Ənsar]]` | lüğət termini, toxunanda izah açılır |
| `[[Ənsar\|ənsarın]]` | eyni termin, fərqli görünən mətn |
| `[[@Xədicə]]` | şəxsiyyət səhifəsi |
| `[[#Mədinə]]` | yer səhifəsi və xəritə |
| `[[ayə:2:255]]` | ayrı sətirdə: ərəb mətni bloku; cümlə içində: istinad linki |
| `[[ayə:2:255-257]]` | bir neçə ayə |
| `[[hədis:id]]` | `src/data/hedisler.json`-dakı hədis |

Bazada olmayan ad qırıq xətlə göstərilir və build zamanı xəbərdarlıq çıxır. Belə olanda uyğun JSON faylına qeyd əlavə edin.

## 3. Bloklar

```markdown
:::rivayet{menbe="Buxari, Bədül-vəhy, 1"}
Rəvayət mətni.
:::

:::serh
Müəllifin şərhi.
:::

:::hasiye
Kənar qeyd.
:::

:::fikir
Fəlsəfi fikir.
:::

:::iddia
...
:::

:::etiraz
...
:::

:::cavab
...
:::
```

Kənar qeyd üçün adi Markdown qeydi də olar: `mətn[^1]` və səhifənin sonunda `[^1]: qeydin mətni`.

## 4. Fəsil sonu sualları

Fəslin və ya məqalənin başlığına əlavə edin:

```yaml
suallar:
  - sual: Sualın mətni?
    cavablar: ["Birinci", "İkinci", "Üçüncü"]
    dogru: 1   # 0-dan sayılır: 1 = "İkinci"
```

## 5. Hədis əlavə etmək (`src/data/hedisler.json`)

```json
{ "id": "buxari-1", "menbe": "Səhih əl-Buxari", "nomre": "1", "derece": "sehih",
  "metn_ereb": "...", "metn_az": "...", "isnad": ["ravi 1", "ravi 2"] }
```

`derece`: `sehih`, `hesen`, `zeif` və ya `movzu`.

## 6. Şərhləri aktiv etmək (bir dəfəlik)

1. Repo-da **Settings → General → Features** bölməsində **Discussions** işarələyin.
2. https://github.com/apps/giscus ünvanından Giscus tətbiqini bu repo üçün quraşdırın.
3. Discussions-da “Şərhlər” adlı kateqoriya yaradın (növü: Announcement).
4. https://giscus.app saytında repo-nu yazın, “Şərhlər” kateqoriyasını seçin, səhifədə göstərilən `data-repo-id` və `data-category-id` dəyərlərini `src/lib/site.ts` faylındakı `giscus` bölməsinə yazın.
