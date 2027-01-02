import { definePsychoHook, type Scenario } from "../hook-engine/psycho";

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

export const boukhaHook = definePsychoHook({
  film: "boukha (OnePlus Ace 5)",
  source:
    "First sentence of the speech: this phone is not sold until it is understood",
  scenarios: [
    s(
      "runaway phone",
      "علاش هرب من اللي يشريه؟",
      "A hand closes on the phone to buy it; the phone slips away and the hand grabs air",
      "I have the money and it does not want me: why?",
      [5, 5, 5, 5, 1],
    ),
    s(
      "refused money",
      "علاش رجّعلو دراهمو؟",
      "Coins placed on the counter roll back to the customer one by one",
      "Strange and true to the speech, slower to read",
      [4, 4, 4, 4, 1],
    ),
    s(
      "price tag that hides",
      "وين راح السعر؟",
      "The tag turns its back every time the camera comes near",
      "A real irritation, but it is the end of the film, not the start",
      [4, 4, 4, 4, 2],
    ),
    s(
      "sold sign that melts",
      "علاش ذابت «مباع»؟",
      "The word SOLD goes soft and drips from the shelf",
      "Good picture, gives the heat topic away",
      [4, 3, 4, 3, 2],
    ),
    s(
      "locked box",
      "شكون سكّر عليه؟",
      "A box tied with a chain on an empty floor",
      "Already used in the shop's older cards",
      [3, 4, 2, 4, 1],
    ),
    s(
      "engine in the pocket",
      "واش راه يغلي فجيبك؟",
      "A pocket vibrates and smokes, an engine climbs out",
      "Funny, a little frightening",
      [5, 3, 4, 4, 3],
    ),
    s(
      "phone interviews you",
      "تفهمو ولا تشريه برك؟",
      "The phone sits at a desk and the customer on the small chair",
      "Clever, needs reading",
      [3, 4, 4, 3, 1],
    ),
    s(
      "ten minute clock",
      "واش يصرا بعد عشر دقايق؟",
      "A clock runs, at ten everything falls off the table",
      "Strong question, explained later by the road",
      [4, 4, 3, 5, 2],
    ),
    s(
      "queue of boxes",
      "علاش كامل ساكتين؟",
      "A hundred closed boxes, none of them says what it is",
      "Good mood, no person in it",
      [3, 4, 3, 3, 1],
    ),
    s(
      "seller says no",
      "قالو لا… علاش؟",
      "A counter bell rings, a shutter comes down in front of the customer",
      "Close, but it makes the shop look unfriendly",
      [4, 3, 3, 5, 2],
    ),
  ],
  chosen: "runaway phone",
  gap: "ما يتباعش حتى يتفهم",
  answer: "تبريد بالبوخة",
  arc: [
    "sure of the purchase",
    "the phone refuses the hand",
    "needs to know why",
  ],
  moods: { before: "#F3F7FA", after: "#DFE3E7" },
  questions: ["علاش هرب؟", "واش لازم يتفهم فيه؟"],
  palette: {
    name: "glacier white and lacquer emerald",
    ground: "#F3F7FA",
    signal: "#F3F7FA",
    ink: "#0E2A5E",
  },
});
