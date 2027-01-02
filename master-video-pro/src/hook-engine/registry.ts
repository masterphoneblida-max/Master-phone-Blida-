import { monolithHook } from "../monolith/hook-spec";
import { assertDistinct } from "./engine";

/** Every opening made with the engine. Add each new film here. */
export const HOOKS = [monolithHook];
assertDistinct(HOOKS);
