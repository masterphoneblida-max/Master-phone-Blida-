# MASTER VIDEO PRO

Remotion video studio for MASTER PHONE BLIDA, run from Claude Code cloud sessions.

- `npm ci` - install (needed in each new cloud session)
- `npm run render` - render `out/master-phone-blida.mp4` (1080x1920, 5 s, 30 fps, H.264)
- `npm run lint` - lint and type-check

Composition: `src/MasterPhoneBlida.tsx`. Put photos, clips and audio in `public/`.
Rendered videos in `out/` are not committed.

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

## Openverse sound effects and images

Sound effects and images come from [Openverse](https://openverse.org) (`https://api.openverse.org/v1/`).
Only CC0, Public Domain Mark, CC BY and CC BY-SA are kept: these allow commercial use and changes.
NC (non-commercial) and ND (no changes) licences are refused, and so is music.
Each file's licence is checked again on Openverse before it is downloaded.

- `node scripts/openverse.mjs test` - check that the API answers
- `node scripts/openverse.mjs sfx [name ...] [--missing] [--dry-run]` - fetch Whoosh, Cinematic Impact, Camera Shutter, Glitch, Pop, Digital Transition and Notification into `public/sfx/openverse/` (needs FFmpeg to trim, level and find each sound's peak)
- `node scripts/openverse.mjs images "smartphone" --count 4 [--dry-run]` - fetch images into `public/images/openverse/`
- `node --test scripts/openverse.test.mjs` - offline tests of the licence and sound checks
- Searches, levels and rules per effect (`avoid` words, `prefer` words, `reject` Openverse ids): `scripts/openverse-effects.json`. To replace one sound, add its id to `reject`, delete its entry from `src/openverse/sfx.json`, and run `sfx --missing` (the GitHub Action does this on its next run).
- Records (source, creator, licence, link, credit line): `src/openverse/sfx.json` and `src/openverse/images.json`
- Credits to copy into the video description: `public/sfx/openverse/CREDITS.md` and `public/images/openverse/CREDITS.md`. CC BY and CC BY-SA need this credit.
- Rate limit: anonymous searches run out fast on shared cloud and GitHub addresses. Register once at https://api.openverse.org/v1/#tag/auth, then set `OPENVERSE_CLIENT_ID` and `OPENVERSE_CLIENT_SECRET` (as repository secrets for the GitHub Action, or as environment variables).

If the cloud session's network blocks `api.openverse.org`, run the GitHub Action **Openverse sound effects**
(`.github/workflows/openverse.yml`): it runs on pull requests that change these scripts and from the Actions tab,
fetches the files on GitHub's network and commits them with their credits.

### Using the effects in a montage

```tsx
import { SfxTrack, snapToWord, speechFromPages } from "../lib/sfx";

<Audio name="Original voice" src={staticFile("magic6/voice.wav")} />
<SfxTrack
  cues={[
    { name: "transition", frame: sceneChange },
    { name: "impact", frame: priceReveal },
    { name: "pop", frame: snapToWord(badgeIn, words) },
  ]}
  speech={speechFromPages(pages)}
/>
```

- `frame` is the frame of the motion: the loudest part of the sound lands on it (a whoosh starts before the cut).
- Over speech, effects drop to half their level (`duck`, about -6 dB), with a short ramp. The voice always plays at full level.
- An effect with no Openverse file uses the built-in synthesized sound, so renders never break.
- Preview all seven: `npx remotion render SfxDemo out/sfx-demo.mp4`.
