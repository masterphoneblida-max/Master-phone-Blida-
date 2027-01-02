import { defineColours } from "../cinema360/palette";
import { rig, type Key, type V3 } from "../cinema360/rig";
import { car } from "./road";
import { at, TOTAL } from "./timeline";

/** Every set has its own plot of land; the joins are hidden in the lens, in steam and behind a wall of colour. */
export const A = -100;
export const B = 100;
export const C = 200;
export const D = 300;
export const E = 400;
export const F = 500;

/** Joins between takes. */
/** Out of the boiling glass, into the white shop. */
export const OUT_OF_GLASS = 46;
export const INTO_LENS = at(7.05);
export const OUT_OF_LENS = at(8.62);
export const INTO_STEAM = at(17.3);
export const ONTO_CHIP = at(20.84);
export const INTO_BLUE = at(43.76);

/** The point from which the emerald pieces line up. */
export const EYE: V3 = [E, 2, -73];
export const TICK: V3 = [E, 2.75, -80];
export const SHELF = -109;

/** Keeps the little car of the road in frame. */
const ride = (t: number, off: V3, look: V3, o: Partial<Key> = {}): Key => {
  const p = car(at(t));
  return {
    f: at(t),
    pos: [E + off[0], p.y + off[1], p.z + off[2]],
    look: [E + look[0], p.y + look[1], p.z + look[2]],
    ...o,
  };
};

const takes: Key[][] = [
  // 0. The glass phone that boils under ice, and straight through its glass
  [
    {
      f: 0,
      pos: [A - 0.12, 1.84, 5.02],
      look: [A, 1.68, 0],
      iris: 0.006,
      focus: [A, 1.5, 0.15],
    },
    {
      f: 13,
      pos: [A + 0.06, 1.8, 4.84],
      look: [A, 1.68, 0],
      iris: 0.006,
      focus: [A, 1.5, 0.15],
    },
    {
      f: 26,
      pos: [A + 1.15, 1.7, 3.1],
      look: [A + 0.02, 1.68, 0],
      roll: -0.05,
      iris: 0.012,
      focus: [A + 0.1, 1.5, 0.1],
    },
    {
      f: 36,
      pos: [A + 0.4, 1.5, 1.55],
      look: [A + 0.06, 1.55, 0],
      roll: 0.03,
    },
    { f: OUT_OF_GLASS, pos: [A + 0.05, 1.6, 0.3], look: [A + 0.05, 1.62, -1] },
  ],
  // 1. The chase, the closed boxes, up the back of the phone and into its lens
  [
    {
      f: OUT_OF_GLASS,
      pos: [0.14, 2, -0.3],
      look: [0, 1.3, -8.3],
      roll: -0.03,
    },
    { f: 62, pos: [-0.16, 1.95, -2.1], look: [0, 1.2, -9.8], roll: 0.02 },
    { f: 82, pos: [0.1, 2.4, -9], look: [0, 1.2, -16] },
    {
      f: 108,
      pos: [-0.2, 1.95, -11.6],
      look: [0, 1.35, -17.5],
      iris: 0.008,
      focus: [0, 1, -16.6],
    },
    { f: 128, pos: [0.2, 2.3, -15.9], look: [0, 1.35, -22], roll: 0.03 },
    { f: 150, pos: [-0.4, 2.6, -20.2], look: [0, 1.15, -27] },
    {
      f: 168,
      pos: [0.5, 0.75, -24.6],
      look: [0.05, 1.1, -27],
      iris: 0.03,
      focus: [0.1, 1.1, -26.95],
    },
    {
      f: 192,
      pos: [0.42, 1.95, -25.55],
      look: [0.06, 1.86, -27],
      iris: 0.02,
      focus: [0, 1.86, -26.95],
    },
    {
      f: INTO_LENS - 4,
      pos: [-0.2, 1.98, -26.45],
      look: [-0.294, 1.97, -27],
      iris: 0.006,
      focus: [-0.294, 1.97, -26.88],
    },
    { f: INTO_LENS, pos: [-0.294, 1.97, -26.86], look: [-0.294, 1.97, -27.5] },
  ],
  // 2. Inside the lens
  [
    { f: INTO_LENS, pos: [B, 0, 2.5], look: [B, 0, -6], roll: 0, fov: 60 },
    {
      f: at(7.6),
      pos: [B + 0.15, 0.1, -3.4],
      look: [B, 0, -14],
      roll: 0.12,
      fov: 56,
    },
    {
      f: at(8.15),
      pos: [B - 0.1, -0.1, -9.6],
      look: [B, 0, -22],
      roll: 0.2,
      fov: 52,
    },
    {
      f: OUT_OF_LENS,
      pos: [B, 0, -19],
      look: [B, 0, -30],
      roll: 0.35,
      fov: 60,
    },
  ],
  // 3. The hot land, then the cold front and the phone that opens
  [
    { f: OUT_OF_LENS, pos: [C, 1.5, 6], look: [C, 1.7, -4], fov: 60 },
    {
      f: at(9.55),
      pos: [C + 0.3, 1.35, 4],
      look: [C, 1.75, -4],
      iris: 0.01,
      focus: [C, 1.3, -1.5],
    },
    { f: at(10.3), pos: [C - 0.4, 2.2, 0], look: [C + 0.1, 1.6, -7] },
    { f: at(11.1), pos: [C + 0.45, 2.1, -1.2], look: [C, 1.95, -9] },
    {
      f: at(11.9),
      pos: [C + 0.35, 2.1, -3.7],
      look: [C - 0.3, 1.45, -9],
      iris: 0.012,
      focus: [C - 0.9, 1.1, -7.6],
    },
    { f: at(12.5), pos: [C + 0.1, 2.2, -8], look: [C, 1.3, -16] },
    {
      f: at(13.5),
      pos: [C - 0.3, 1.5, -11.6],
      look: [C, 1.25, -16],
      iris: 0.014,
      focus: [C, 1.1, -16],
    },
    { f: at(14.2), pos: [C + 2.5, 1.9, -12.6], look: [C, 1.35, -16] },
    { f: at(14.95), pos: [C + 4, 2.2, -14.2], look: [C + 0.05, 1.5, -15.9] },
    {
      f: at(15.9),
      pos: [C + 3.9, 1.5, -15],
      look: [C, 1.45, -15.8],
      iris: 0.014,
      focus: [C + 0.4, 1.3, -15.6],
    },
    {
      f: at(16.7),
      pos: [C + 2, 1.35, -15.3],
      look: [C - 0.2, 1.3, -15.4],
      iris: 0.02,
      focus: [C, 1.3, -15.4],
    },
    { f: INTO_STEAM, pos: [C + 0.5, 1.3, -15.38], look: [C - 1, 1.25, -15.4] },
  ],
  // 4. Inside the cooling chamber
  [
    { f: INTO_STEAM, pos: [D - 0.6, 1.5, 4], look: [D, 1.6, 0], fov: 50 },
    {
      f: at(18.1),
      pos: [D + 0.35, 1.65, 6.4],
      look: [D, 1.75, 0],
      iris: 0.02,
      focus: [D, 1.5, 0],
    },
    {
      f: at(19.2),
      pos: [D + 0.9, 1.9, 6.5],
      look: [D + 0.1, 1.75, 0],
      iris: 0.02,
      focus: [D, 1.7, 0],
    },
    {
      f: at(20.1),
      pos: [D + 1.3, 1.5, 4.9],
      look: [D + 0.75, 1.3, 0],
      iris: 0.02,
      focus: [D + 0.95, 1.2, 0],
    },
    { f: ONTO_CHIP, pos: [D + 1, 0.75, 1.5], look: [D + 1, 0.1, 0] },
  ],
  // 5. Chip, engine, the road that drops, the balance, the pieces, the price, the three colours
  [
    { f: ONTO_CHIP, pos: [E + 0.3, 3.4, 2.4], look: [E, 0.3, 0] },
    {
      f: at(21.6),
      pos: [E - 0.45, 3, 3.3],
      look: [E, 0.5, 0],
      iris: 0.016,
      focus: [E, 0.4, 0.3],
    },
    { f: at(22.5), pos: [E - 1.1, 1.9, 4.5], look: [E, 1, 0] },
    { f: at(23.3), pos: [E + 0.3, 1.5, 5.4], look: [E, 1.5, 0] },
    { f: at(24), pos: [E + 0.9, 1.7, 5.5], look: [E, 1.6, 0], roll: 0.015 },
    { f: at(24.7), pos: [E + 1.2, 2, 5.4], look: [E, 1.75, 0] },
    ride(25.25, [1.8, 1.9, 5], [-0.2, 0.9, -2]),
    ride(25.55, [1.8, 1.9, 5.5], [-0.35, 0.95, -3]),
    ride(25.9, [1.7, 1.8, 5.6], [-0.35, 1.1, -4]),
    ride(26.7, [1.6, 1.8, 5.8], [-0.3, 1.15, -5]),
    ride(27.4, [1.3, 1.7, 6], [-0.2, 1.05, -5]),
    ride(27.95, [1.5, 2, 5.6], [0, -0.1, -4], { roll: -0.06 }),
    ride(28.4, [1, 2.2, 5.4], [0, 0.7, -3], { roll: 0.04 }),
    { f: at(29.15), pos: [E - 0.5, 2.3, -45.5], look: [E, 2.05, -56] },
    {
      f: at(30.2),
      pos: [E - 0.8, 2.1, -47.9],
      look: [E, 2.05, -56],
      iris: 0.01,
    },
    {
      f: at(31.4),
      pos: [E + 0.8, 2.15, -48.2],
      look: [E, 2.05, -56],
      iris: 0.01,
    },
    {
      f: at(31.72),
      pos: [E + 1.05, 2.2, -48.5],
      look: [E, 2, -56],
      iris: 0.01,
    },
    { f: at(32.2), pos: [E + 2.3, 3.1, -56.5], look: [E + 0.2, 1.5, -66.5] },
    { f: at(33), pos: [E + 1.1, 2, -61], look: [E, 1.35, -67] },
    { f: at(34), pos: [E + 2.9, 3.6, -67.5], look: [E, 2.3, -79] },
    { f: at(34.8), pos: [E + 1.7, 2.9, -71.3], look: [E, 2.3, -80] },
    { f: at(35.36), pos: EYE, look: [E, 2.1, -80] },
    { f: at(35.72), pos: [E, 2, -73.25], look: [E, 2.05, -80] },
    { f: at(36.5), pos: [E - 0.1, 2.3, -84], look: [E, 1.9, -94] },
    {
      f: at(37.4),
      pos: [E - 0.8, 2, -88.3],
      look: [E, 1.85, -95],
      iris: 0.012,
    },
    { f: at(38.3), pos: [E + 0.5, 2, -88.8], look: [E, 1.85, -95], iris: 0.01 },
    { f: at(38.68), pos: [E + 0.55, 2.3, -89.2], look: [E, 1.85, -95] },
    { f: at(39), pos: [E + 0.5, 3.7, -92.3], look: [E, 2, SHELF + 2] },
    { f: at(40.2), pos: [E + 0.15, 2.3, SHELF + 11.6], look: [E, 1.9, SHELF] },
    {
      f: at(40.95),
      pos: [E - 0.35, 2.05, SHELF + 10.4],
      look: [E - 0.35, 1.85, SHELF],
    },
    {
      f: at(41.4),
      pos: [E - 1.75, 1.95, SHELF + 5.3],
      look: [E - 1.78, 1.85, SHELF],
    },
    { f: at(41.9), pos: [E - 0.15, 1.95, SHELF + 5.2], look: [E, 1.85, SHELF] },
    {
      f: at(42.3),
      pos: [E + 0.1, 1.95, SHELF + 5.2],
      look: [E + 0.05, 1.85, SHELF],
    },
    {
      f: at(42.8),
      pos: [E + 1.7, 1.95, SHELF + 5.1],
      look: [E + 1.75, 1.85, SHELF],
    },
    {
      f: at(43.2),
      pos: [E + 1.78, 2, SHELF + 4],
      look: [E + 1.78, 1.95, SHELF],
    },
    {
      f: INTO_BLUE,
      pos: [E + 1.78, 2.15, SHELF + 0.5],
      look: [E + 1.78, 2.15, SHELF - 2],
    },
  ],
  // 6. Comments, the word, the phone that comes back by itself, the signature
  [
    { f: INTO_BLUE, pos: [F, 2, 9], look: [F, 1.9, 0] },
    { f: at(44.9), pos: [F + 0.5, 2.1, 5.9], look: [F, 1.9, 0] },
    { f: at(46.6), pos: [F - 0.3, 1.9, 5.4], look: [F, 1.75, 0], iris: 0.01 },
    {
      f: at(47.4),
      pos: [F - 0.15, 1.9, 3.9],
      look: [F, 1.1, -0.2],
      iris: 0.01,
      focus: [F, 0.5, 0.6],
    },
    {
      f: at(48.1),
      pos: [F + 0.1, 1.75, 3.6],
      look: [F, 1.15, -0.6],
      iris: 0.008,
      focus: [F, 0.8, 0.2],
    },
    { f: at(48.75), pos: [F + 0.1, 1.9, 0], look: [F, 1.55, -8] },
    {
      f: at(49.5),
      pos: [F - 0.5, 1.9, -3.2],
      look: [F, 1.5, -8.4],
      iris: 0.01,
    },
    {
      f: at(50.6),
      pos: [F + 0.4, 1.95, -2.9],
      look: [F, 1.68, -8.4],
      iris: 0.01,
    },
    { f: at(51.15), pos: [F + 0.25, 1.95, -2.4], look: [F, 1.9, -8.4] },
    { f: TOTAL - 50, pos: [F, 2, -1.3], look: [F, 2.12, -8.4] },
    { f: TOTAL, pos: [F - 0.06, 2, -1.15], look: [F, 2.12, -8.4] },
  ],
];
export const shot = rig(takes);

const INK = "#10294F";
const PAPER = "#F4F8FB";
const mint = {
  sky: "#A5F0E2",
  horizon: "#8FE8D8",
  ground: "#63CDBB",
  light: "#FFFDF2",
  ink: "#06343A",
};
const glacier = {
  sky: "#DCE7F2",
  horizon: "#F3F7FA",
  ground: "#DDE6EE",
  light: "#FFFFFF",
  ink: INK,
};
const titanium = {
  sky: "#B9C2CC",
  horizon: "#DFE3E7",
  ground: "#B7BEC6",
  light: "#FFFFFF",
  ink: INK,
};
const night = {
  sky: "#1D3767",
  horizon: "#16294F",
  ground: "#22417A",
  light: "#CFE0FF",
  ink: PAPER,
};
const copper = {
  sky: "#F3C79A",
  horizon: "#EBA468",
  ground: "#C9733A",
  light: "#FFE2BE",
  ink: "#4A1E08",
};
const teal = {
  sky: "#BFE0E4",
  horizon: "#9CCDD3",
  ground: "#5FA3AC",
  light: "#F2FFFF",
  ink: "#0B3B43",
};
const gold = {
  sky: "#F4E4C6",
  horizon: "#F7EBD3",
  ground: "#DDBF8A",
  light: "#FFF3DA",
  ink: "#4B340D",
};
const emerald = {
  sky: "#9FD5BF",
  horizon: "#CFEBDF",
  ground: "#4FAE8B",
  light: "#FAFFF6",
  ink: "#07402E",
};
const ice = {
  sky: "#BCD0EE",
  horizon: "#DFE9F7",
  ground: "#A9C0E4",
  light: "#FFFFFF",
  ink: INK,
};

export const air = defineColours("boukha", [
  {
    f: 0,
    direction: "cinematic teal",
    feeling: "fresh mint around a boiling phone: this cannot be",
    ...mint,
    power: 2.7,
    fog: [9, 34],
  },
  {
    f: OUT_OF_GLASS - 1,
    direction: "cinematic teal",
    feeling: "up to the glass",
    ...mint,
    power: 2.7,
    fog: [9, 34],
  },
  {
    f: OUT_OF_GLASS,
    direction: "glacier white",
    feeling: "clean shop, nobody explains",
    ...glacier,
    power: 2.9,
  },
  {
    f: at(2.9),
    direction: "glacier white",
    feeling: "the chase",
    ...glacier,
    power: 2.9,
  },
  {
    f: at(3.8),
    direction: "titanium silver",
    feeling: "sold without a word: cold, all the same",
    ...titanium,
  },
  {
    f: at(5.3),
    direction: "titanium silver",
    feeling: "still cold",
    ...titanium,
  },
  {
    f: at(6),
    direction: "ice blue",
    feeling: "close to the real phone",
    ...ice,
  },
  {
    f: INTO_LENS - 1,
    direction: "ice blue",
    feeling: "up to the glass",
    ...ice,
  },
  {
    f: INTO_LENS,
    direction: "midnight blue",
    feeling: "curiosity, inside the lens",
    ...night,
    fill: 0.9,
    env: 0.9,
    fog: [6, 26],
  },
  {
    f: OUT_OF_LENS - 1,
    direction: "midnight blue",
    feeling: "curiosity",
    ...night,
    fill: 0.9,
    env: 0.9,
    fog: [6, 26],
  },
  {
    f: OUT_OF_LENS,
    direction: "copper orange",
    feeling: "the heat question",
    ...copper,
    fog: [9, 42],
  },
  {
    f: at(12.6),
    direction: "copper orange",
    feeling: "no phone is spared",
    ...copper,
    fog: [9, 42],
  },
  { f: at(13.7), direction: "cinematic teal", feeling: "relief", ...teal },
  {
    f: INTO_STEAM,
    direction: "cinematic teal",
    feeling: "understanding",
    ...teal,
  },
  {
    f: INTO_STEAM + 1,
    direction: "cinematic teal",
    feeling: "inside the chamber",
    ...teal,
    ground: "#2E7F88",
    fog: [8, 30],
  },
  {
    f: ONTO_CHIP - 1,
    direction: "cinematic teal",
    feeling: "inside the chamber",
    ...teal,
    ground: "#2E7F88",
    fog: [8, 30],
  },
  {
    f: ONTO_CHIP,
    direction: "titanium silver",
    feeling: "power, hard and mechanical",
    ...titanium,
  },
  {
    f: at(22.6),
    direction: "titanium silver",
    feeling: "power without cooling",
    ...titanium,
  },
  {
    f: at(23.6),
    direction: "copper orange",
    feeling: "it overheats",
    ...titanium,
    horizon: "#EFC9A6",
    ground: "#B98E6E",
    sky: "#C9BDB4",
  },
  {
    f: at(25.4),
    direction: "champagne gold",
    feeling: "ten good minutes",
    ...gold,
    fog: [14, 52],
  },
  {
    f: at(27.4),
    direction: "champagne gold",
    feeling: "still good",
    ...gold,
    fog: [14, 52],
  },
  {
    f: at(28.4),
    direction: "titanium silver",
    feeling: "the drop",
    ...titanium,
    horizon: "#C6CFD9",
    sky: "#8FA0B4",
  },
  {
    f: at(29.7),
    direction: "glacier white",
    feeling: "fairness, calm",
    ...glacier,
    ground: "#E7DFCF",
  },
  {
    f: at(31.9),
    direction: "glacier white",
    feeling: "calm",
    ...glacier,
    ground: "#E7DFCF",
  },
  {
    f: at(34),
    direction: "emerald green",
    feeling: "the right way",
    ...emerald,
  },
  { f: at(35.9), direction: "emerald green", feeling: "trust", ...emerald },
  { f: at(37.1), direction: "champagne gold", feeling: "value", ...gold },
  { f: at(39.3), direction: "champagne gold", feeling: "value", ...gold },
  {
    f: at(40.3),
    direction: "glacier white",
    feeling: "a clean shelf",
    ...glacier,
  },
  {
    f: at(41),
    direction: "glacier white",
    feeling: "a clean shelf",
    ...glacier,
  },
  { f: at(41.35), direction: "champagne gold", feeling: "gold", ...gold },
  { f: at(41.6), direction: "champagne gold", feeling: "gold", ...gold },
  {
    f: at(41.9),
    direction: "midnight blue",
    feeling: "noir",
    ...night,
    horizon: "#3C5786",
    sky: "#22407A",
    ground: "#2C4A80",
  },
  {
    f: at(42.4),
    direction: "midnight blue",
    feeling: "noir",
    ...night,
    horizon: "#3C5786",
    sky: "#22407A",
    ground: "#2C4A80",
  },
  { f: at(42.8), direction: "ice blue", feeling: "bleu clair", ...ice },
  { f: at(47.2), direction: "ice blue", feeling: "conversation", ...ice },
  {
    f: at(48.9),
    direction: "glacier white",
    feeling: "the phone comes back",
    ...glacier,
  },
  {
    f: at(49.9),
    direction: "champagne gold",
    feeling: "a hot price, kept secret",
    ...gold,
    horizon: "#F8EBD6",
    ground: "#E6C99A",
  },
  {
    f: TOTAL - 70,
    direction: "glacier white",
    feeling: "signature",
    ...glacier,
    ground: "#D5E0EC",
  },
  {
    f: TOTAL,
    direction: "glacier white",
    feeling: "signature",
    ...glacier,
    ground: "#D5E0EC",
  },
]);
