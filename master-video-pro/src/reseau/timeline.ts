import { makeTimeline } from "../lib/timeline";
import edl from "./edl.json";

export const FPS = 30;
export const END_FRAMES = 165;
export const { at, chapter, talkFrames } = makeTimeline(edl, "30.06 نشري", FPS);

/** [dark, middle, light] - one family per idea, so colour carries meaning. */
export const TONE = {
  gold: ["#14110D", "#B58C48", "#EFDDB2"],
  blue: ["#0C1C33", "#5B8DC6", "#CBE7F4"],
  crimson: ["#2A0A12", "#8A2339", "#F0C9C6"],
  pearl: ["#33363C", "#A9AEB8", "#F3F1EC"],
  emerald: ["#12332A", "#489471", "#CDEBD6"],
  copper: ["#33190C", "#C06C3C", "#F3D6BC"],
} as const;
export type Tone = keyof typeof TONE;
