/** MASTER CINEMA 360: what each film already used, so the next one cannot repeat it. */
export type Film = {
  readonly film: string;
  /** What leads the eye through the whole film. */
  readonly guide: string;
  /** The places the camera travels through, in order. */
  readonly worlds: readonly string[];
  /** How two places are joined without a cut. */
  readonly joins: readonly string[];
  /** Colour directions in order of the story. */
  readonly colours: readonly string[];
  /** WORD TO WORLD: what was said -> what happens. Only words that are really in the recording. */
  readonly words: Readonly<Record<string, string>>;
};

export const FILMS: readonly Film[] = [
  {
    film: "Boukha",
    guide: "the phone that runs ahead of the camera and comes back to the hand",
    worlds: [
      "glass phone that boils under ice",
      "white shop floor with pill gates",
      "corridor of closed boxes",
      "inside a lens",
      "desert of melting phones",
      "exploded phone",
      "vapour chamber",
      "chip that becomes an engine",
      "ten minute road",
      "balance",
      "tick made of scattered pieces",
      "counter that hides the price",
      "three windows",
      "comment sky and keyboard",
    ],
    joins: [
      "through the boiling glass",
      "through the camera lens",
      "through steam",
      "drop lands on the chip",
      "into the blue of the phone",
    ],
    colours: [
      "cinematic teal",
      "glacier white",
      "titanium silver",
      "ice blue",
      "midnight blue",
      "copper orange",
      "cinematic teal",
      "titanium silver",
      "copper orange",
      "champagne gold",
      "glacier white",
      "emerald green",
      "champagne gold",
      "ice blue",
      "glacier white",
    ],
    words: {
      "ما يتباعش": "the word lands like a block in front of the phone",
      "بلا شرح": "closed boxes with question marks fall like dominoes",
      الكاميرا: "the camera flies through the lens",
      السخانة: "phones soften and hang over their plinths",
      البوخة: "liquid boils, rises as steam, comes back as drops",
      "موتور بلا رادياتور":
        "the chip grows pistons, the radiator is only an outline",
      "العشر دقايق": "a road with ten posts, then the drop",
      "ما ظلمناش": "phone and customer balance on the scales",
      "تبيع الصح": "the word is knocked over, its pieces line up as a tick",
      السعر: "drums spin and stop on question marks",
      "trois couleurs": "three windows with the real footage",
      مهتم: "four keys are pressed and the word flies off as a comment",
    },
  },
];

const fail = (why: string) => {
  throw new Error(`MASTER CINEMA 360: ${why}`);
};
/** Runs when the project loads: a film that repeats an earlier one does not render. */
export const assertNewFilms = (films: readonly Film[] = FILMS) => {
  films.forEach((a, i) => {
    if (a.worlds.length < 5)
      fail(`${a.film}: a connected world needs at least 5 places`);
    if (Object.keys(a.words).length < 6)
      fail(`${a.film}: turn at least 6 spoken words into events`);
    if (new Set(a.colours).size < 4)
      fail(`${a.film}: use at least 4 colour directions`);
    for (const b of films.slice(0, i)) {
      const same = a.worlds.filter((w) => b.worlds.includes(w));
      if (same.length)
        fail(`${a.film} repeats the world "${same[0]}" of ${b.film}`);
      if (a.guide === b.guide) fail(`${a.film} repeats the guide of ${b.film}`);
      if (a.joins.every((j) => b.joins.includes(j)))
        fail(`${a.film} has the same joins as ${b.film}`);
      if (a.colours.slice(0, 4).join() === b.colours.slice(0, 4).join())
        fail(`${a.film} starts with the colour order of ${b.film}`);
    }
  });
};
assertNewFilms();
