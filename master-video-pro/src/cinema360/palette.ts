import * as THREE from "three";

/** SMART COLOR ENGINE: the eight directions a film may be lit in. */
export const DIRECTIONS = {
  "champagne gold": ["#F6EBD6", "#E3C48D", "#9C7434"],
  "titanium silver": ["#E9EBEE", "#AEB4BC", "#555C66"],
  "ice blue": ["#E6F0FA", "#A9C3E8", "#4E74AE"],
  "emerald green": ["#DDF1E7", "#2FA37A", "#0B5A43"],
  "glacier white": ["#FBFCFD", "#DCE6EE", "#8FA3B5"],
  "copper orange": ["#F9DCC2", "#D9793A", "#7E3715"],
  "midnight blue": ["#8FA9D6", "#1F3A70", "#0B1833"],
  "cinematic teal": ["#D3ECEC", "#3E9AA0", "#0F4A52"],
} as const;
export type Direction = keyof typeof DIRECTIONS;

/** The light of one moment. All colours are sRGB hex. */
export type Mood = {
  readonly f: number;
  readonly direction: Direction;
  /** Why the colour changes here: the feeling of the sentence. */
  readonly feeling: string;
  readonly sky: string;
  readonly horizon: string;
  readonly ground: string;
  readonly light: string;
  readonly power?: number;
  readonly fill?: number;
  readonly env?: number;
  readonly fog?: readonly [number, number];
  readonly ink: string;
};
export type Air = Omit<Mood, "f" | "direction" | "feeling" | "ink"> & {
  readonly ink: string;
};

const mix = (a: string, b: string, t: number) =>
  `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;

/** The colour script of a film, checked when the project loads. */
export const defineColours = (film: string, moods: readonly Mood[]) => {
  const fail = (why: string) => {
    throw new Error(`SMART COLOR ENGINE (${film}): ${why}`);
  };
  if (new Set(moods.map((m) => m.direction)).size < 4)
    fail("use at least four colour directions, they follow the story");
  for (const m of moods) {
    const hsl = { h: 0, s: 0, l: 0 };
    new THREE.Color(m.horizon).getHSL(hsl, THREE.SRGBColorSpace);
    if (hsl.l < 0.07) fail(`frame ${m.f}: no black worlds`);
    if (hsl.s > 0.35 && hsl.h > 0.73 && hsl.h < 0.97 && hsl.l < 0.8)
      fail(`frame ${m.f}: no purple worlds`);
    if (hsl.s > 0.55 && (hsl.h > 0.97 || hsl.h < 0.025))
      fail(`frame ${m.f}: no red worlds`);
  }
  return (f: number): Required<Air> => {
    let i = 0;
    while (i + 2 < moods.length && f >= moods[i + 1].f) i++;
    const a = moods[i];
    const b = moods[i + 1];
    const u = Math.min(1, Math.max(0, (f - a.f) / (b.f - a.f)));
    const t = u * u * (3 - 2 * u);
    const n = (x = 1, y = 1) => x + (y - x) * t;
    const [fa, fb] = [a.fog ?? [14, 46], b.fog ?? [14, 46]];
    return {
      sky: mix(a.sky, b.sky, t),
      horizon: mix(a.horizon, b.horizon, t),
      ground: mix(a.ground, b.ground, t),
      light: mix(a.light, b.light, t),
      power: n(a.power ?? 2.6, b.power ?? 2.6),
      fill: n(a.fill ?? 0.55, b.fill ?? 0.55),
      env: n(a.env ?? 0.6, b.env ?? 0.6),
      fog: [n(fa[0], fb[0]), n(fa[1], fb[1])],
      ink: t < 0.5 ? a.ink : b.ink,
    };
  };
};
