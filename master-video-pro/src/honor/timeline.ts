import edl from "./edl.json";

export const FPS = 30;
export const CLIPS = edl;
export const TALK_FRAMES = Math.max(...edl.map((c) => c.from + c.frames));
export const END_FRAMES = 105;

/** Timeline frame at which a moment of the original video (seconds) plays. */
export const at = (src: number) => {
  const clip = edl.find((c) => src >= c.src && src < c.src + c.frames / FPS);
  if (!clip) throw new Error(`Source time ${src} was cut out of the edit`);
  return clip.from + Math.round((src - clip.src) * FPS);
};

export const chapter = (name: string) => {
  const clips = edl.filter((c) => c.chapter === name);
  const last = clips[clips.length - 1];
  return { from: clips[0].from, to: last.from + last.frames };
};

// One line per caption: "<second in original video> word ..."; "_" is a space.
const SCRIPT = `
0.30 بسم 0.55 الله 0.85 اليوم 1.05 عندنا 1.35 إيشانج 1.70 شباب
2.00 تابعوا 2.25 معنا 2.42 خوتي 2.70 حتى 2.86 للدقيقة 3.20 التالية
3.60 الماجيك_6_برو 4.30 مع 4.45 الماجيك_8_برو
5.38 في 5.46 النسخة 5.74 العالمية
8.40 أستاذ 8.80 سامير 9.25 حب 9.60 يخلّي 9.90 البصمة 10.20 تاعو
10.54 على_كل_حال 11.30 هنا 11.50 في 11.60 الحانوت
12.20 كيما_العوايد 12.90 كي 13.10 نديرو 13.50 سيرفيس 14.00 إيشانج
16.20 طلع 16.50 من 16.70 الماجيك_6_برو 17.60 للماجيك_8_برو
24.30 دوك 24.60 يعطيكم 24.90 الرأي 25.20 تاعو
26.24 في_كلش 26.80 في_السعر 27.42 في_المعاملة
28.30 في_الإيشانج 29.12 وش_حب
36.28 وفي 36.50 نفس 36.70 الوقت 36.98 نسكن 37.24 في 37.36 البليدة
38.44 ودايمًا 39.22 نشوف 39.50 لاباج 39.90 تاع 40.20 خونا 40.60 أمين
41.75 ماستر_فون
45.90 أول 46.24 مرة 46.60 والثانية
47.70 وقررت 48.20 باش 48.42 نروح 48.60 عندهم
49.86 ونشري 50.30 هاتف 50.68 من_عندهم
51.50 شريت 52.00 هاتف 53.45 أونور 53.90 ماجيك_6
64.20 رحت 64.48 ليه 65.36 شريت 65.68 ماجيك 66.80 8_برو
67.60 في 67.80 النسخة 68.18 العالمية
71.20 هو 71.50 حب 71.80 يبدّلو 72.20 باسكو 72.70 النسخة 73.05 الصينية 73.60 ما_ساعداتوش
75.50 ما_يحملش 76.28 الشينوية
77.10 وما_يحبش 77.54 يشوف 78.06 الكلافيي 78.70 بالشينوية
83.70 عجباتو 84.17 النسخة 84.49 العالمية 85.05 في 85.15 الماجيك_8_برو
91.40 الله 91.62 يسلمك 92.06 ربي 92.28 يبارك 92.50 فيكم
92.85 وانتوما 93.20 يعني 93.52 ما_شاء_الله 94.48 معاملة 94.98 طيبة
95.76 وننصح 96.50 أي 96.66 إنسان 97.05 يعني 97.28 الحق
97.60 اللي 97.76 يكون 97.98 قريب 98.26 وإلا_بعيد 99.46 ويحب 99.90 يجي 100.46 يزور
101.65 وما_يخافش 102.30 وما_يخممش 103.00 ويغمّض 103.40 عينو
104.10 والله 104.50 يسلمكم 105.10 ويعطيكم 105.60 الصحة
106.08 وكثّر 106.50 خيركم 107.00 على 107.20 الهدية
108.50 الـAirPod؟ 109.60 إيه 109.90 عطينالو 110.50 AirPod 111.00 معاه
135.00 شرفتنا 135.54 في 135.62 ولاية 136.54 البليدة 137.04 مدينة 137.42 الورود
138.24 تحياتنا 138.88 لك
159.10 تحياتنا 159.50 خوتي 159.80 الأعزاء
160.10 اللي 160.24 سمعتونا 160.50 حتى 160.70 للدقيقة 161.08 التالية
`;

export type Word = { readonly text: string; readonly from: number };
export type Page = {
  readonly words: Word[];
  readonly from: number;
  readonly to: number;
};

const pages = SCRIPT.trim()
  .split("\n")
  .map((line) =>
    [...line.matchAll(/(\d+\.\d+) (\S+)/g)].map((m) => ({
      text: m[2].replaceAll("_", " "),
      from: at(Number(m[1])),
    })),
  )
  .sort((a, b) => a[0].from - b[0].from);

export const PAGES: Page[] = pages.map((words, i) => {
  const from = words[0].from - 2;
  const next = pages[i + 1] ? pages[i + 1][0].from - 2 : TALK_FRAMES;
  return {
    words,
    from,
    to: Math.min(next, words[words.length - 1].from + 36),
  };
});
