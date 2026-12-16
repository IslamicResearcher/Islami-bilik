import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const KATEQORIYA = ['Əqidə', 'Fiqh', 'Təfsir', 'Hədis', 'Siyər', 'Tarix', 'Fəlsəfə', 'Əxlaq', 'Portal'] as const;

const sual = z.object({
  sual: z.string(),
  cavablar: z.array(z.string()).min(2),
  dogru: z.number().int().min(0),
});

const md = (dir: string) => glob({ pattern: '**/*.md', base: `./src/content/${dir}` });

const meqaleler = defineCollection({
  loader: md('meqaleler'),
  schema: z.object({
    basliq: z.string(),
    tesvir: z.string(),
    tarix: z.coerce.date(),
    yenilenme: z.coerce.date().optional(),
    kateqoriya: z.enum(KATEQORIYA),
    muellif: z.string().default('Portal müəllifi'),
    muellifNov: z.enum(['muellif', 'mutefekkir', 'tedqiqatci']).default('muellif'),
    etiketler: z.array(z.string()).default([]),
    menbeler: z.array(z.string()).default([]),
    numune: z.boolean().default(false),
    suallar: z.array(sual).default([]),
  }),
});

const kitablar = defineCollection({
  loader: md('kitablar'),
  schema: z.object({
    basliq: z.string(),
    muellif: z.string(),
    tesvir: z.string(),
    kateqoriya: z.enum(KATEQORIYA),
    lisenziya: z.string(),
    tarix: z.coerce.date(),
    numune: z.boolean().default(false),
  }),
});

const fesiller = defineCollection({
  loader: md('fesiller'),
  schema: z.object({
    basliq: z.string(),
    sira: z.number().int(),
    kitab: z.string().optional(),
    silsile: z.string().optional(),
    sitat: z.string().optional(),
    il: z.number().int().optional(),
    hicri: z.number().int().optional(),
    dovr: z.string().optional(),
    tamMetn: z.boolean().default(true),
    numune: z.boolean().default(false),
    suallar: z.array(sual).default([]),
  }),
});

const silsileler = defineCollection({
  loader: md('silsileler'),
  schema: z.object({
    basliq: z.string(),
    altbasliq: z.string(),
    sitat: z.string().optional(),
    tesvir: z.string(),
    vurgu: z.enum(['siyer', 'cahiliyye', 'felsefe', 'tefsir', 'nubuvvet', 'exlaq']),
    kateqoriya: z.enum(KATEQORIYA).optional(),
    sira: z.number().int(),
    umumiFesil: z.number().int().optional(),
    dovrler: z.array(z.string()).default([]),
    aletler: z.array(z.enum(['fesiller', 'xerite', 'lugat', 'xronologiya', 'sexsler', 'fleskartlar'])),
    xerite: z.object({
      basliq: z.string(),
      yerler: z.array(z.string()),
      yollar: z.array(z.object({ ad: z.string(), noqteler: z.array(z.string()), nov: z.enum(['ticaret', 'mektub']) })).default([]),
    }).optional(),
  }),
});

const qeydler = defineCollection({
  loader: md('qeydler'),
  schema: z.object({
    basliq: z.string(),
    tesvir: z.string(),
    tarix: z.coerce.date(),
    yetkinlik: z.enum(['toxum', 'fidan', 'agac']),
    movzu: z.enum(['Varlıq', 'Bilik', 'Kəlam', 'Hikmət', 'Əxlaq', 'Məntiq', 'Nəfs', 'Təsəvvüf']).optional(),
    mutefekkirler: z.array(z.string()).default([]),
    nov: z.enum(['qeyd', 'sual']).default('qeyd'),
    elaqeli: z.array(z.string()).default([]),
    numune: z.boolean().default(false),
  }),
});

const yollar = defineCollection({
  loader: md('yollar'),
  schema: z.object({
    basliq: z.string(),
    tesvir: z.string(),
    addimlar: z.array(z.object({ basliq: z.string(), link: z.string(), nov: z.string() })),
  }),
});

const data = (f: string) => file(`./src/data/${f}`);

const lugat = defineCollection({
  loader: data('lugat.json'),
  schema: z.object({ termin: z.string(), ereb: z.string().optional(), transliterasiya: z.string().optional(), izah: z.string(), variantlar: z.array(z.string()).default([]), silsile: z.array(z.string()).default([]), menbe: z.string().optional() }),
});
const tarixNoqte = z.object({ miladi: z.number().optional(), hicri: z.number().optional(), qeyd: z.string().optional() });
const sexsiyyetler = defineCollection({
  loader: data('sexsiyyetler.json'),
  schema: z.object({ ad: z.string(), ereb: z.string().optional(), variantlar: z.array(z.string()).default([]), rollar: z.array(z.string()).default([]), qisa: z.string(), dogum: tarixNoqte.optional(), vefat: tarixNoqte.optional() }),
});
const yerler = defineCollection({
  loader: data('yerler.json'),
  schema: z.object({ ad: z.string(), ereb: z.string().optional(), variantlar: z.array(z.string()).default([]), x: z.number(), y: z.number(), bolge: z.string(), qisa: z.string() }),
});
const hadiseler = defineCollection({
  loader: data('hadiseler.json'),
  schema: z.object({ basliq: z.string(), miladi: z.number(), hicri: z.number().optional(), hicriAy: z.number().optional(), hicriGun: z.number().optional(), qeyd: z.string().optional(), yer: z.string().optional(), sexsler: z.array(z.string()).default([]), silsile: z.string().optional(), fesil: z.string().optional() }),
});
const menbeler = defineCollection({
  loader: data('menbeler.json'),
  schema: z.object({ basliq: z.string(), muellif: z.string(), nesr: z.string().optional(), il: z.number().optional(), url: z.string().optional() }),
});

export const collections = { meqaleler, kitablar, fesiller, silsileler, qeydler, yollar, lugat, sexsiyyetler, yerler, hadiseler, menbeler };
