import { boukhaHook } from "../boukha/hook";
import { boilHook } from "../boukha/openings/boil-spec";
import { smileHook } from "../monolith/openings/smile-spec";
import { monolithHook } from "../monolith/openings/trapdoor-spec";
import { assertDistinct } from "./engine";

/** Every opening made with the engines. Add each new one here. */
export const HOOKS = [monolithHook, smileHook, boukhaHook, boilHook];
assertDistinct(HOOKS);
