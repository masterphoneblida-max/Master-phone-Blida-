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
