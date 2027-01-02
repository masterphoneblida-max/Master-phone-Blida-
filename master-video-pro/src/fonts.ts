import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = "MasterInter";

loadFont({
  family: FONT,
  url: staticFile("fonts/InterDisplay-Black.otf"),
  weight: "900",
});
loadFont({
  family: FONT,
  url: staticFile("fonts/InterDisplay-SemiBold.otf"),
  weight: "600",
});

export const CAIRO = "MasterCairo";
const AR =
  "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC";
for (const weight of ["700", "900"] as const) {
  loadFont({
    family: CAIRO,
    url: staticFile(`fonts/cairo-arabic-${weight}-normal.woff2`),
    weight,
    unicodeRange: AR,
  });
  loadFont({
    family: CAIRO,
    url: staticFile(`fonts/cairo-latin-${weight}-normal.woff2`),
    weight,
    unicodeRange: "U+0000-00FF, U+2000-200B, U+2012-206F",
  });
}

/** Alexandria: wide modern display. Amiri: classic serif for contrast. */
export const ALEX = "MasterAlex";
export const AMIRI = "MasterAmiri";
const LATIN = "U+0000-00FF, U+2000-200B, U+2012-206F";
for (const [family, file, weight] of [
  [ALEX, "alexandria", "300"],
  [ALEX, "alexandria", "900"],
  [AMIRI, "amiri", "700"],
]) {
  for (const [set, unicodeRange] of [
    ["arabic", AR],
    ["latin", LATIN],
  ]) {
    loadFont({
      family,
      url: staticFile(`fonts/${file}-${set}-${weight}-normal.woff2`),
      weight,
      unicodeRange,
    });
  }
}

/** El Messiri: cinematic title face. Plex: quiet companion for the running line. */
export const TITLE = "MasterMessiri";
export const PLEX = "MasterPlex";
for (const [family, file, weight] of [
  [TITLE, "el-messiri", "700"],
  [PLEX, "plex", "300"],
  [PLEX, "plex", "500"],
]) {
  for (const [set, unicodeRange] of [
    ["arabic", AR],
    ["latin", LATIN],
  ]) {
    loadFont({
      family,
      url: staticFile(`fonts/${file}-${set}-${weight}-normal.woff2`),
      weight,
      unicodeRange,
    });
  }
}

/** Rubik: round and heavy, cut in 3D. Readex: light companion for captions and labels. */
export const RUBIK = "MasterRubik";
export const READEX = "MasterReadex";
for (const [family, file, weight] of [
  [RUBIK, "rubik", "900"],
  [READEX, "readex-pro", "300"],
  [READEX, "readex-pro", "600"],
]) {
  for (const [set, unicodeRange] of [
    ["arabic", AR],
    ["latin", LATIN],
  ]) {
    loadFont({
      family,
      url: staticFile(`fonts/${file}-${set}-${weight}-normal.woff2`),
      weight,
      unicodeRange,
    });
  }
}

/** Zain: warm, open Arabic for running lines and labels, companion of Alexandria. */
export const ZAIN = "MasterZain";
for (const weight of ["800", "900"]) {
  for (const [set, unicodeRange] of [
    ["arabic", AR],
    ["latin", LATIN],
  ]) {
    loadFont({
      family: ZAIN,
      url: staticFile(`fonts/zain-${set}-${weight}-normal.woff2`),
      weight,
      unicodeRange,
    });
  }
}
