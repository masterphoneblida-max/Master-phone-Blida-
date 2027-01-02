---
name: master-cinema-360
description: Direct and render a world-class cinematic Remotion montage for MASTER PHONE BLIDA from a talking phone video - one connected 3D world, a psychological Darija hook, spoken words that become objects, colour that follows the story, real sound design and strict quality control. Use for every new video, montage, reel, TikTok or edit in master-video-pro, even when the user only attaches a clip and says "montage" or "مونتاج".
---

# MASTER CINEMA 360

Eight engines, one film. Work in `master-video-pro/`. The owner is on an iPhone and
writes Darija: answer briefly in Arabic, do everything here, deliver a real
1080x1920 H.264 + AAC MP4, never code alone.

**Signature of the house:** one camera that never cuts, travelling through a world
built from what is said; lacquered objects in a bright studio; the pill-shaped
camera of the real phone as gates; the customer and the phone as two characters;
the shop's logo only at the end. Keep this signature, change everything else.

## 0. Before building

1. Look at the whole clip (contact sheet) and every usable product shot at full size. If a file, link or tool cannot be opened, say so before starting.
2. Transcribe with word times, in Darija as spoken. List the words you are unsure of and tell the owner at delivery. Cut silences with `scripts/prepare.py` and `scripts/cuts-FILM.json`; never change the voice or the order of ideas.
3. List what may not appear: customers' names, papers, screens, IMEI and serial stickers, prices and specifications that are not spoken. Cover stickers with a tracked label and check **every** frame that uses the footage.
4. Read `src/cinema360/films.ts` and `src/hook-engine/registry.ts`: everything there is used up.

## 1. STOP SCROLL ENGINE
Follow `PSYCHO_HOOK_ENGINE.md`. Frame 0 already shows an impossible event and a readable Darija question of 3 to 6 words taken from the meaning of the speech. Ten scenarios, one chosen, registered with `definePsychoHook`. The answer stays hidden until later.

## 2. SMART COLOR ENGINE
`defineColours(film, moods)` in `src/cinema360/palette.ts`. Measure the phone's own colours in the footage first; they decide the accents and are never regraded on the product.
Eight directions: champagne gold, titanium silver, ice blue, emerald green, glacier white, copper orange, midnight blue, cinematic teal. At least four per film, each with the feeling that justifies it. Black, purple and red worlds stop the render. Heat is copper, relief is teal or ice, doubt is titanium, trust is emerald, value is gold.

## 3. WORD TO WORLD ENGINE
Write a table: spoken word, second, what physically happens. At least six.
battery: energy that fills and drains. camera: fly through the lens. réseau: waves that reach or miss someone. price: drums or tags, question marks unless the price is spoken. fast / slow: vehicles on one road. fair: scales. strong: an engine. These are examples; invent from the sentence at hand, and do not reuse an event listed in `films.ts`.
The event starts on the word, not after it. A word that stands in the world is not written again in the running caption. One idea on screen at a time.

## 4. CINEMATIC 3D ENGINE
`src/cinema360/`: `rig.ts` (camera spline, `aim`, `track` for labels on 3D points, `spring`, `ease`), `stage.tsx` (`Stage`: studio light, reflecting floor, moving shadows, a real lens with optical motion blur and depth of field, heat shimmer, veil), `props.tsx` (`makeWord` for solid Arabic, `Plate`, `Rod`, `Box`, `Ball`, `Hand`, footage textures).
- Type: compare open-licence Arabic faces with the real words of the film before choosing, one heavy face and one companion, different from the last film (section Type in `HOOK_ENGINE.md`).
- Solid words: `node scripts/render-words.mjs words.json DIR FACE`, then `python3 scripts/trace-words.py DIR shapes.json [OLD.json]`.
- Put places on their own plots and join them where the picture is covered: lens, steam, a drop, a wall of colour. No hard cuts, no row of cards.
- About one new composition every 2 to 3 seconds; slow down when something must be read.
- Model the real phone from the footage (proportions, camera island, logo place) or show the footage itself. Parts that are not in the footage are schematic: say so at delivery.
- Words stay inside the picture: 60 px from the sides, 200 px from the top, nothing important in the lowest 300 px.
- `src/boukha/` is the worked example: read it for the method, not to copy it.

## 5. EMOTIONAL STORYTELLING
Question, the customer's problem, why it happens, how the phone answers it, honesty, one clear action. Each part opens the next one. No pressure, no claim beyond the recording.

## 6. REAL SOUND DESIGN
Look for real effects in this order: Openverse, Real SFX, Freesound, then vidIQ's library, then the sounds already in the project. Openverse and Freesound: keep only CC0 or CC BY and write author and link in `src/FILM/SOUNDS.md`. If a source is out of reach or shows no licence, say so at delivery. No music taken from a reference.
Put cues in `scripts/mix-FILM.py` with `fx_mix.py`: times come from the words, so each sound lands on its picture. The voice stays on top (ducking about 9 dB).

## 7. Render
Stills first, at every event and every join. Then `node scripts/render-long.mjs ID out/film.mp4 public/film/mix.wav` (parts, resumable, `--redo=from-to` for corrections).

## 8. QUALITY CONTROL
All of these, every time:
1. Add the film to `src/cinema360/films.ts`. Repeated worlds, joins, guide or colour order stop the render.
2. `npm run hook:check -- ID out/film.mp4` (or without the file, before the full render), then look at the 90 frames.
3. `npm run lint`.
4. `npm run cinema:check -- out/film.mp4 public/film/voice-clean.wav`, then look at the whole sheet and at frames from every scene in full size.
5. By eye: Arabic joined and in the right direction, no text over text, nothing cropped while it is being read, product undistorted, no IMEI or customer data in any frame, no number that was not spoken.
6. Fix and check again. Report what was not verified.

## 9. Deliver and save
Send the MP4 itself, with a few lines in Arabic: what is in it, which techniques were replaced by what, words to confirm. Commit code, fonts with their licences and generated shapes only. Customer footage, voice, mixes and rendered videos never go to GitHub.
