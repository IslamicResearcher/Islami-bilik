---
basliq: İstinadlar və bloklar
sira: 2
kitab: yazi-beledcisi
suallar:
  - sual: Lüğətdəki bir terminə link vermək üçün necə yazılır?
    cavablar: ["[[Ənsar]]", "(Ənsar)", "#Ənsar"]
    dogru: 0
  - sual: Rəvayət blokunda mənbə göstərilməsə nə olur?
    cavablar: ["Heç nə olmur", "Mətndə “[MƏNBƏ LAZIMDIR]” qeydi görünür", "Səhifə silinir"]
    dogru: 1
---

Portalın gücü məzmunun bir-birinə bağlı olmasındadır. Bunun üçün mətndə qoşa kvadrat mötərizə istifadə olunur.

## İstinadlar

| Yazılış | Nəticə |
|---|---|
| `[[Ənsar]]` | Lüğət termini. Üzərinə toxunanda izahı açılır. |
| `[[Ənsar\|ənsarın]]` | Eyni termin, amma mətndə “ənsarın” kimi görünür. |
| `[[@Xədicə]]` | Şəxsiyyət səhifəsinə link. |
| `[[#Mədinə]]` | Yer səhifəsinə və xəritəyə link. |
| `[[ayə:24:35]]` | Ayrı sətirdə yazılanda ayənin ərəb mətni göstərilir. |
| `[[hədis:id]]` | Hədis bazasındakı qeyd: mənbə və dərəcə nişanı ilə. |

Bazada olmayan bir ad yazılsa, mətndə qırıq xətlə göstərilir və sayt qurularkən xəbərdarlıq çıxır. Belə olanda adı `src/data/` qovluğundakı uyğun fayla əlavə edin.

## Bloklar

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
