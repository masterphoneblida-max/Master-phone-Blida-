import { makeTimeline } from "../lib/timeline";
import edl from "./edl.json";

export const END_FRAMES = 84;
/**
 * The running line, word for word, in seconds of the original recording. Where
 * the words themselves stand in the world as objects they are not written twice:
 * 0.30 تليفون هذا 0.92 ما يتباعش 1.44 حتى يتفهم, 3.60 بلا شرح 4.20 راك ظالمهم,
 * 41.35 gold 41.84 noir 42.48 وحتى 42.74 bleu clair
 */
const SCRIPT = `
2.58 خاطر 2.70 كاين 2.84 ماركات 3.24 تبيعهم
5.10 وما_نيش 5.50 نبدالك 6.26 على 6.44 الكاميرا
7.24 الحاجة 7.45 اللولى 7.80 اللي 7.95 تهم 8.20 الكليون
8.80 هاد 9.03 التليفون 9.53 يسخن 9.91 ولا_لا؟
10.61 وهاذي 10.95 السخانة 11.41 ما_رحمت 11.91 حتى 12.21 تليفون
12.98 الوان_بلس 13.70 جا_فيه 14.20 نظام 14.52 تبريد 14.94 بالبوخة
15.78 شوف 16.05 باش 16.22 تفهمني 16.60 مليح 17.02 ونبسطلك
17.78 هاذي 18.02 واش_معناتها؟
18.76 كيفاه 19.22 نقدر 19.58 نوصللك 20.08 المعلومة
20.86 تبع 21.22 معايا 21.48 المعالج 22.08 القاوي 22.50 بلا 22.70 تبريد
23.18 كيما 23.45 موتور 23.94 قاوي 24.24 بلا 24.50 رادياتور
25.39 يبانلك 25.83 مليح 26.03 في 26.11 العشر 26.50 دقايق 26.81 اللولا
27.47 ومن_بعد 27.85 يبدا 28.15 يطيح
28.72 وفي 28.90 النهاية 29.64 ما_ظلمناش 30.22 الهاتف
30.72 وما_ظلمناش 31.36 الكليون
32.08 والفكرة 32.70 ماشي 32.96 المهم 33.44 تبيع
34.02 الفكرة 34.54 كيفاه 35.02 تبيع 35.36 الصح
36.20 هاذي 36.54 علاه 36.84 ما_قلناش 37.38 السعر 37.92 من 38.10 اللول
39.90 راه 40.08 عندنا 40.30 فيه 40.56 trois_couleurs
43.84 هاذا 44.12 خوتي 44.52 اللي 44.70 راهو 44.92 أنتيريسي 45.40 بيه
45.92 يبعثلنا 46.30 في 46.62 التعليقات
47.36 كلمة 47.80 «مهتم»
48.26 يوصلو 48.56 السعر
48.98 هذاك 49.30 النار
49.62 يعني 49.86 سعر 50.14 جديد 50.52 كامل 50.80 في 50.92 السوق
`;
const line = makeTimeline(edl, SCRIPT, 30);
export const { talkFrames } = line;
/** Frame of a moment of the recording; a moment inside a removed pause becomes the cut itself. */
export const at = (t: number) => {
  const next = edl.find((c) => t < c.src + c.frames / 30);
  return line.at(next ? Math.max(t, next.src) : t);
};
export const TOTAL = talkFrames + END_FRAMES;
/** A phrase leaves as soon as its last word is standing in the world. */
const ENDS: [number, number][] = [
  [2.58, 3.58],
  [39.9, 40.95],
  [23.18, 25.1],
  [34.02, 35.3],
];
export const pages = line.pages.map((p) => {
  const end = ENDS.find(([t]) => Math.abs(at(t) - 1 - p.from) < 2);
  return end ? { ...p, to: Math.min(p.to, at(end[1])) } : p;
});
