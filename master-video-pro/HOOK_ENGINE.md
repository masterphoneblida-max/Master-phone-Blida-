# MASTER HOOK ENGINE

This file is used automatically for every new video (see `CLAUDE.md`). New videos use `PSYCHO_HOOK_ENGINE.md`, which adds a customer scene on top of these rules.

The system for the first three seconds of every MASTER PHONE BLIDA video. Each
video gets a new opening; the rules stay the same.

## Steps for a new video

1. Read the transcript. Find its strongest fact, surprise or contradiction (`source`).
2. Write 10 different hooks in Algerian Darija, 3 to 6 words each. Score curiosity, clarity and visual strength from 1 to 5. The best total wins.
3. Choose a picture that *acts out* the hook (`concept`) and a palette that suits the subject. Neither may appear in `src/hook-engine/registry.ts` already.
4. Put this in `src/FILM/openings/NAME-spec.ts` with `defineHook(...)` and add it to the registry.
5. Build the scene in `src/FILM/openings/NAME.tsx` on the three beats below.
6. Add the sounds of the hook to the film's mix script, one per visible event.
7. Run `npm run hook:check -- COMPOSITION`, then look at all 90 frames in `out/hook-COMPOSITION/sheet.png`.

## The three beats (30 fps)

| Frames | Beat | Must do |
| --- | --- | --- |
| 0-14 | grab | The strongest picture and the whole hook, large and sharp on frame 0. No intro, black frame or logo. |
| 15-44 | twist | An unexpected shot that acts out the meaning, with a camera move and a synced sound. |
| 45-89 | gap | A question left open, then a smooth move into the film. |

## Rules

- The opening works without sound, and never shows the answer.
- Nothing invented: every claim in the hook must be said in the recording.
- The voice track is not moved, cut or repeated; the hook replaces pictures only.
- No worn-out phrases, no false drama. No default to red and purple.
- Unbranded phone for anything negative; the real product appears only as itself.
- Frames from 90 on stay as they were when only the opening is redone.

`engine.ts` stops the render when a film breaks the rules on word count, ten
candidates, best score, contrast, worn-out phrases, or repeats a concept or palette.

## Type

- The typeface is chosen for the film, not taken from the last one. Render the real words of the hook in several open-licence Arabic faces side by side, then choose. Look at confusable letters (غ and ف, ت and ن) and at closed counters in the heaviest weight.
- One heavy face for the solid words, one companion for the running line. Files and licences live in `public/fonts`.
- Words of one row share a line: `y` in `shapes.json` is the centre of a word above its line. Tails must stay above the floor.
- To change the face of a finished film without touching its layout: `render-words.mjs WORDS.json DIR FACE`, then `trace-words.py DIR shapes.json OLD.json`. Every word keeps its old width.
- Used so far: Cairo, Alexandria with Amiri, El Messiri with Plex, Rubik with Readex, Alexandria with Zain.

## Parts to reuse

- `src/hook-engine/kit.tsx`: `useTextTexture` (words printed on any surface, always fitted to its width), `Veil` (cloth over a hidden thing)
- `src/boukha/openings/Boil.tsx`: `Swarm` (hundreds of small things in one draw), `SnowOn` (snow on the upper edges of a word), frost painted on glass, ice crystals around an outline, bubbles that race past the lens
- `src/monolith/world.tsx`: camera, light, person, 3D words. `film.tsx`: easing, shakes, and the `gate` transition out of a hook

## Openings used so far

| Film | Hook | Concept | Palette |
| --- | --- | --- | --- |
| monolith (HONOR 200 Pro) | شريت تليفون ولّا مشكل؟ | Phone screen is a trapdoor; three veiled things below | signal yellow on petrol |
| monolith (HONOR 200 Pro), psycho | علاش طاحت الضحكة؟ | The smile falls off the customer's face and returns upside down | tangerine joy to ice doubt |
| boukha (OnePlus Ace 5), first version | علاش هرب من اللي يشريه؟ | The phone slips out of the buyer's hand | glacier white and lacquer emerald |
| boukha (OnePlus Ace 5) | كيفاه يغلي وهو بارد؟ | A glass phone boils inside while ice grows outside; the camera dives through it | fresh mint and boiling amber |
