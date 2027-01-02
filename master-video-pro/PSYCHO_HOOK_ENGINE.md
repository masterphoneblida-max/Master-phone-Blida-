# MASTER PSYCHO HOOK ENGINE

Three seconds the viewer lives through as the customer. Built on the rules in
`HOOK_ENGINE.md`; this adds the feeling, the customer's eyes and the open loop.

## Before building

1. Read the transcript and name the feeling in it: what does the customer want, and what breaks it?
2. Write the arc in three words: feeling before, what breaks it, feeling after.
3. Invent 10 scenarios, each with a **different device** (the one trick it plays). Changing the words or the colour is not a new scenario.
4. Read each one as an Algerian customer scrolling TikTok or Instagram with the sound off. Score 1 to 5: `stop`, `link` (to the speech, counts double), `fresh`, `clear`, and `noise`, which is subtracted. The best score wins, not the loudest idea.
5. Put it in `src/FILM/openings/NAME-spec.ts` with `definePsychoHook(...)` and add it to `src/hook-engine/registry.ts`.

## The three seconds (30 fps)

| Frames | What happens | The viewer asks |
| --- | --- | --- |
| 0-14 | One impossible thing is already happening. Huge hook in Darija, 3 to 6 words, on frame 0. | واش راه يصرا هنا؟ |
| 15-44 | Cut into the customer's own eyes: their hands, their phone. The feeling breaks as a physical event, on a spoken word. | علاش؟ |
| 45-89 | A move nobody expects turns the event into a question. The answer is there but hidden; the way to it is the door into the film. | لازم نكمل |

## Rules

- Words are events: a word does what it says (falls, turns off, breaks).
- Colour follows the feeling: one air before, another after (`moods`).
- Sound follows the feeling too: tension, surprise, then quiet and curiosity. The voice stays untouched and on top.
- No logo, model name or specification. Nothing negative is shown on the real product: use an unbranded phone.
- No invented prices, events or claims. The scene is a metaphor for something said in the recording.
- No device, palette or signal colour is used twice; the engine stops the render if one is.

## Check

`npm run hook:check -- COMPOSITION`, then look at all 90 frames in
`out/hook-COMPOSITION/sheet.png`: is the hook readable on frame 0, is the event
understood without sound, is the answer still hidden at frame 89?

## Parts to reuse

- `src/hook-engine/psycho-kit.tsx`: `Customer` (bust without identity: gaze, eyelids, bow, phone that turns), `Smile` (solid object that can fall or flip)
- `src/monolith/openings/smile.tsx`: shop shelves, first-person glass counter with cracks and lights that go out
- `turn` in `src/monolith/film.tsx`: a phone turns its screen and becomes the next scene

These parts may return in another role. The scenario may not.
