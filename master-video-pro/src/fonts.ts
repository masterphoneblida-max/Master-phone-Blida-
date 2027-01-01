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
