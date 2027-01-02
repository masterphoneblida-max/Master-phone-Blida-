# MASTER VIDEO PRO

Remotion video studio for MASTER PHONE BLIDA, run from Claude Code cloud sessions.

- `npm ci` - install (needed in each new cloud session)
- `npm run render` - render `out/master-phone-blida.mp4` (1080x1920, 5 s, 30 fps, H.264)
- `npm run lint` - lint and type-check

Composition: `src/MasterPhoneBlida.tsx`. Put photos, clips and audio in `public/`.
Rendered videos in `out/` are not committed.

## MASTER CINEMA 360

The full method for new videos, kept as a Claude Code skill in
`../.claude/skills/master-cinema-360/SKILL.md` and used for every new montage.
Engine: `src/cinema360/` (camera, lens, colour script, solid Arabic words, hand).
`src/cinema360/films.ts` records what each film used and stops the render when a
later film repeats it. `npm run cinema:check -- out/film.mp4` checks a finished file.

## MASTER PSYCHO HOOK ENGINE

The default opening for new videos: a scene lived through the eyes of the customer. See `PSYCHO_HOOK_ENGINE.md`.
The HONOR 200 Pro film has two openings in `src/monolith/openings/`: `smile` (in use) and `trapdoor`. To switch, change the `Hook` import in `src/monolith/scenes.tsx` and the last call of the openings in `scripts/mix-monolith.py`; `trapdoor` enters the film with the `gate` move, `smile` with `turn`.

## MASTER HOOK ENGINE

Every new video gets its own three-second opening: see `HOOK_ENGINE.md`. Check one with `npm run hook:check -- Monolith` or, from a finished film, `npm run hook:check -- Boukha out/boukha.mp4`.

## Honor testimonial montage

- `python3 scripts/prepare.py SOURCE.mp4 honor` - cut list, voice track and sound effects (needs numpy and FFmpeg)
- `npm run render:honor` - render `out/honor-magic-8-pro.mp4`
- Captions: `src/honor/timeline.ts`. Graphics: `src/honor/graphics.tsx`. End-card price: `price` prop in `src/Root.tsx`.
- Needs `public/honor/footage.mp4` (source converted to 1080x1920, 30 fps). Customer footage and audio are not committed.

## Magic 6 Pro board montage

One camera travels over a board of 11 stations, one per idea in the speech.

- `python3 scripts/prepare.py SOURCE.mp4 magic6` - voice track from `scripts/cuts-magic6.json`
- `npm run render:magic6` - render `out/honor-magic-6-pro.mp4`
- Captions, stations and word timings: `src/magic6/timeline.ts`. Camera moves: `camera.ts`. Scenes: `stations.tsx`.
- Needs, in `public/magic6/` (not committed): clips `cam`, `screen`, `hold`, `back`, `about` (`.mp4` plus a `.jpg` still each) and the phone textures `back-clean.png`, `back-label.png`.

## Testimony 3D film

One camera flies through 14 three.js sets behind a red ribbon that ends in the shop logo.

- `python3 scripts/prepare.py SOURCE.mp4 testimony` - voice track from `scripts/cuts-testimony.json`
- `python3 scripts/mix-testimony.py` - places the sound effects on the cues and ducks them under the voice
- `npm run render:testimony` - render `out/testimony.mp4` (about 12 minutes on a 4-core cloud session)
- Captions, word timings and set positions: `src/testimony/timeline.ts`. Camera: `camera.ts`. Sets: `sets.tsx`. Materials, phones, 3D lettering: `kit3d.tsx`.
- New 3D words: edit `src/testimony/words.json`, then run `scripts/render-words.mjs` and `scripts/trace-shapes.py` to refresh `shapes.json` (the logo outline comes from the shop's logo video).
- Needs, in `public/testimony/` (not committed): phone backs `honor.png`, `oneplus.png`, logo phones `logo-phones.png`, footage frames `honor/0001.jpg` to `0240.jpg`, and the library effects in `sfx/`.

## Reseau paper and studio film

A cut-paper magazine collage mixed with a three.js product studio. Each idea gets its own colour family (`TONE` in `src/reseau/timeline.ts`) and its own object.

- `python3 scripts/prepare.py SOURCE.mp4 reseau` - voice track from `scripts/cuts-reseau.json`; then clean it into `public/reseau/voice-clean.wav` (`highpass=f=75,afftdn=nr=9`)
- `python3 scripts/reseau-assets.py WORK_DIR`, then `node scripts/render-box.mjs` - paper, cutouts, phone back and box textures
- `python3 scripts/mix-reseau.py` - places the sound effects and ducks them under the voice (`fx_mix.py` is the reusable mixer)
- `npm run render:reseau` - render `out/reseau.mp4`
- Scenes: `src/reseau/scenes.tsx`. Paper, torn edges, cutouts, words, transitions: `kit.tsx`. 3D studio, phone and box: `studio.tsx`.
- Needs `public/reseau/` (not committed: customer footage and library effects).

## Monolith cinematic film

The phone as a monument: every idea is one three.js world with one key light and one colour of air.

- `python3 scripts/prepare.py SOURCE.mp4 monolith` - voice track from `scripts/cuts-monolith.json`; cleaned copy goes to `public/monolith/voice-clean.wav`
- `python3 scripts/monolith-assets.py FRAME.png`, then `node scripts/monolith-print.mjs` - HONOR 200 Pro back textures from a clean video frame
- `python3 scripts/mix-monolith.py` - sound effects on the cues, ducked under the voice
- `npm run render:monolith` - render `out/monolith.mp4`
- Reusable parts: `world.tsx` (camera, light, mirror floor, phone, person, 3D words, dust), `film.tsx` (focus-pull words, motion-blurred camera moves, phone and lens masks, grain). Scenes: `scenes.tsx`.
- Needs `public/monolith/` (not committed: footage, textures, library effects).

## Boukha vapour cooling film

`npm run render:boukha` (about half an hour, resumable). One connected world about
a phone that is not sold until it is understood. The film needs the local folder
`public/boukha/` (customer footage and voice), which is not in the repository.
Sound: `python3 scripts/mix-boukha.py`. Effects come from vidIQ's library and from
the project's own sounds.
