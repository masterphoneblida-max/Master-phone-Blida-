import { defineHook } from "../../hook-engine/engine";

const c = (
  text: string,
  curiosity: number,
  clarity: number,
  visual: number,
) => ({ text, curiosity, clarity, visual });

export const monolithHook = defineHook({
  film: "monolith",
  source:
    "Contradiction in the speech: a customer buys a phone, new or used, and finds three problems in it (weak network, heat, ordinary camera)",
  candidates: [
    c("شريت تليفون ولّا مشكل؟", 5, 5, 5),
    c("تليفون ولّا كانون؟", 4, 4, 5),
    c("تليفون جديد… ومورال طايح؟", 4, 4, 4),
    c("جديد… وديجا عيّان؟", 4, 4, 4),
    c("فيه 3 حوايج مخبّيين", 4, 4, 4),
    c("واش مخبّي هذا الكارطون؟", 4, 5, 3),
    c("علاش ندم من أول نهار؟", 4, 4, 3),
    c("التليفون شاعل… والريزو طافي", 3, 4, 4),
    c("تشري بعينيك ولّا بعقلك؟", 3, 4, 2),
    c("واش تفتّش قبل ما تشري؟", 3, 5, 2),
  ],
  chosen: "شريت تليفون ولّا مشكل؟",
  gap: "فيه 3 حوايج مخبّيين",
  answer: "أونر",
  concept: "trapdoor",
  palette: {
    name: "signal yellow on petrol",
    ground: "#07242B",
    signal: "#FFCF14",
    ink: "#0A1214",
  },
});
