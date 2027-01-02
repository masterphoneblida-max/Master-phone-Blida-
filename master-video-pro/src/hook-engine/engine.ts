/**
 * MASTER HOOK ENGINE
 * The first three seconds of a film, as rules that are checked and not only
 * remembered. A film describes its opening with `defineHook`; anything that
 * breaks a rule stops the render with a message that says what to fix.
 * How to work with it: HOOK_ENGINE.md
 */
export const HOOK_FPS = 30;
export const HOOK_FRAMES = 90;
/** grab: readable on frame 0. twist: the unexpected shot. gap: the open question. */
export const BEATS = {
  grab: [0, 15],
  twist: [15, 45],
  gap: [45, 90],
} as const;

export type Candidate = {
  readonly text: string;
  /** 1 to 5, judged against the other candidates of the same film. */
  readonly curiosity: number;
  readonly clarity: number;
  readonly visual: number;
};
export type HookSpec = {
  readonly film: string;
  /** What in the recording the hook is built on: fact, surprise or contradiction. */
  readonly source: string;
  /** Ten different written hooks; the best total is the one on screen. */
  readonly candidates: readonly Candidate[];
  readonly chosen: string;
  /** The second line, which opens the gap. It must not give the answer. */
  readonly gap: string;
  /** What the video answers later. Never shown in the opening. */
  readonly answer: string;
  /** One-word picture idea, e.g. "trapdoor". Used once, ever. */
  readonly concept: string;
  readonly palette: {
    readonly name: string;
    readonly ground: string;
    readonly signal: string;
    readonly ink: string;
  };
};

const WORN = [
  "لن تصدق",
  "ما راكش حاب تصدق",
  "شوف للآخر",
  "قبل فوات الأوان",
  "صدمة",
  "خطير",
  "سر لا يعرفه",
];
const words = (s: string) =>
  s
    .replace(/[؟?!…،.]/g, " ")
    .trim()
    .split(/\s+/);
export const total = (c: Candidate) => c.curiosity + c.clarity + c.visual;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

export const defineHook = (h: HookSpec): HookSpec => {
  const fail = (why: string) => {
    throw new Error(`MASTER HOOK ENGINE (${h.film}): ${why}`);
  };
  const n = words(h.chosen).length;
  if (n < 3 || n > 6) fail(`the hook has ${n} words, it needs 3 to 6`);
  if (new Set(h.candidates.map((c) => c.text)).size < 10)
    fail("write 10 different hooks before choosing one");
  const pick = h.candidates.find((c) => c.text === h.chosen);
  if (!pick) return fail("the chosen hook is not one of the candidates");
  if (h.candidates.some((c) => total(c) > total(pick)))
    fail("a candidate scores higher than the chosen hook");
  for (const text of [h.chosen, h.gap]) {
    const worn = WORN.find((w) => text.includes(w));
    if (worn) fail(`worn-out phrase "${worn}"`);
    if (h.answer && text.includes(h.answer))
      fail("the opening gives the answer");
  }
  if (contrast(h.palette.signal, h.palette.ink) < 7)
    fail("text and its background need a contrast of 7:1 or more");
  return h;
};

/** Every film opens differently: no concept or palette is used twice. */
export const assertDistinct = (
  hooks: readonly Pick<HookSpec, "film" | "concept" | "palette">[],
) => {
  const seen = new Map<string, string>();
  for (const h of hooks)
    for (const key of [
      `concept ${h.concept}`,
      `palette ${h.palette.name}`,
      `signal ${h.palette.signal}`,
    ]) {
      const other = seen.get(key);
      if (other)
        throw new Error(
          `MASTER HOOK ENGINE: ${h.film} repeats the ${key} of ${other}`,
        );
      seen.set(key, h.film);
    }
};
