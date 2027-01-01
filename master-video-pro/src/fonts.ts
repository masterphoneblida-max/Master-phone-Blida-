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
