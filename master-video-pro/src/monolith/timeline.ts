import { makeTimeline } from "../lib/timeline";
import edl from "./edl.json";

export const FPS = 30;
export const END_FRAMES = 140;
export const { at, chapter, talkFrames } = makeTimeline(edl, "0.06 أكثر", FPS);
