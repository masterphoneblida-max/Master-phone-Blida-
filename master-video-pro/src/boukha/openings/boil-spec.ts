import { definePsychoHook, type Scenario } from "../../hook-engine/psycho";

const s = (
  device: string,
  hook: string,
  scene: string,
  customer: string,
  [stop, link, fresh, clear, noise]: readonly [
    number,
    number,
    number,
    number,
    number,
  ],
): Scenario => ({
  device,
  hook,
  scene,
  customer,
  stop,
  link,
  fresh,
  clear,
  noise,
});

/** Second opening of the Boukha film: the phone as a glass vessel that boils inside and freezes outside. */
export const boilHook = definePsychoHook({
  film: "boukha (OnePlus Ace 5), second opening",
  source:
    "The surprise of the speech: this phone keeps cool with steam, so something boils in order to cool",
  scenarios: [
    s(
      "glass phone that boils under ice",
      "كيفاه يغلي وهو بارد؟",
      "The phone is made of glass: liquid boils inside while ice grows on the outside",
      "Two things that cannot be true together, seen in one look",
      [5, 5, 5, 5, 1],
    ),
    s(
      "ice cube that will not melt",
      "علاش الثلج ما ذابش؟",
      "An ice cube sits on a phone under load and stays whole",
      "Clear, but promises a test that was never filmed",
      [4, 3, 4, 5, 1],
    ),
    s(
      "racer without water",
      "يجري بزاف، وشكون يبرّدو؟",
      "A phone runs on a track, sweat drops fly off it",
      "Funny, slower to read",
      [4, 4, 4, 3, 2],
    ),
    s(
      "egg on the phone",
      "تليفونك ولّا مقلاة؟",
      "An egg starts to fry on an unbranded phone",
      "Known joke, seen many times",
      [4, 4, 2, 5, 2],
    ),
    s(
      "phone with a fever",
      "تليفونك فيه السخانة؟",
      "A thermometer leans on an unbranded phone and climbs",
      "True to the speech, mild picture",
      [3, 5, 3, 5, 1],
    ),
    s(
      "glove for a phone",
      "علاش تشدّو بالقنديل؟",
      "An oven glove reaches for a ringing phone",
      "Good gag, the film cannot pay it off",
      [4, 3, 4, 3, 2],
    ),
    s(
      "power that leaks away",
      "وين راحت القوة؟",
      "The word of power drips out of a phone after ten minutes",
      "Right topic, abstract picture",
      [3, 5, 4, 3, 2],
    ),
    s(
      "engine under the glass",
      "واش راه داير تحت الزجاج؟",
      "The glass is lifted like a car bonnet",
      "Curious, says nothing about the surprise",
      [4, 4, 3, 4, 2],
    ),
    s(
      "seller with closed mouth",
      "علاش ما شرحلكش البايع؟",
      "A box speaks in place of the seller",
      "Touches a real pain, accuses other shops",
      [4, 4, 3, 4, 2],
    ),
    s(
      "ten minutes and a question",
      "واش يصرا بعد عشر دقايق؟",
      "A clock races to ten minutes and the picture freezes",
      "Strong question, a clock is a weak picture",
      [4, 5, 3, 4, 1],
    ),
  ],
  chosen: "glass phone that boils under ice",
  gap: "ما يتباعش حتى يتفهم",
  answer: "تبريد بالبوخة",
  arc: [
    "sure that boiling means hot",
    "ice grows on the boiling phone",
    "has to know how both can be true",
  ],
  moods: { before: "#8FE8D8", after: "#F3F7FA" },
  questions: ["كيفاه يغلي وما يسخنش؟", "واش لازم يتفهم فيه؟"],
  palette: {
    name: "fresh mint and boiling amber",
    ground: "#7FDCCB",
    signal: "#8FE8D8",
    ink: "#06343A",
  },
});
