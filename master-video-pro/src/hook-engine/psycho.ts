import { defineHook, type HookSpec } from "./engine";

/**
 * MASTER PSYCHO HOOK ENGINE
 * Built on the hook engine. Here the opening is a scene the viewer lives
 * through as the customer: a feeling, the thing that breaks it, and a question
 * that only the film answers. How to work with it: PSYCHO_HOOK_ENGINE.md
 */
export type Scenario = {
  /** The single trick the scene plays on the viewer. Ten scenarios, ten devices. */
  readonly device: string;
  readonly scene: string;
  readonly hook: string;
  /** How it reads to an Algerian customer scrolling fast. */
  readonly customer: string;
  /** 1 to 5 each. Noise counts against the scenario. */
  readonly stop: number;
  readonly link: number;
  readonly fresh: number;
  readonly clear: number;
  readonly noise: number;
};
export type PsychoSpec = Omit<HookSpec, "candidates" | "chosen" | "concept"> & {
  readonly scenarios: readonly Scenario[];
  /** The device of the chosen scenario. */
  readonly chosen: string;
  /** Feeling before, what breaks it, feeling after. */
  readonly arc: readonly [string, string, string];
  /** The colour of the air follows the feeling. */
  readonly moods: { readonly before: string; readonly after: string };
  /** What the viewer should be asking at 0.5 s and at 3 s. */
  readonly questions: readonly [string, string];
};
/** Relevance weighs double, noise is subtracted. */
export const score = (s: Scenario) =>
  s.stop + s.link * 2 + s.fresh + s.clear - s.noise;

export const definePsychoHook = (p: PsychoSpec) => {
  const fail = (why: string) => {
    throw new Error(`MASTER PSYCHO HOOK ENGINE (${p.film}): ${why}`);
  };
  if (new Set(p.scenarios.map((s) => s.device)).size < 10)
    fail("write 10 scenarios, each with a different device");
  const pick = p.scenarios.find((s) => s.device === p.chosen);
  if (!pick) return fail("the chosen device is not among the scenarios");
  if (p.scenarios.some((s) => score(s) > score(pick)))
    fail("another scenario scores higher than the chosen one");
  if (pick.link < 4) fail("the scene is not tied closely enough to the speech");
  if (pick.noise > 2) fail("the scene relies on noise");
  if (p.moods.before === p.moods.after)
    fail("the colour has to change with the feeling");
  const base = defineHook({
    ...p,
    concept: pick.device,
    chosen: pick.hook,
    candidates: p.scenarios.map((s) => ({
      text: s.hook,
      curiosity: s.stop,
      clarity: s.clear,
      visual: s.fresh,
    })),
  });
  return { ...p, ...base, scenario: pick };
};
