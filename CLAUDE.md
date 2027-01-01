# MASTER VIDEO PRO: working rules

The Remotion studio is in `master-video-pro/` (see its README). Customer footage and audio (`public/honor`,
`public/magic6`, anything under `out/`) never go to GitHub.

## Sound design for every new montage (Real SFX)

Every new montage gets its sound effects from the Real SFX skill (`.claude/skills/real-sfx`), automatically:

1. While you set the motion, list the sound moments in `src/<montage>/cues.ts` as a `CueSheet`
   (`src/lib/cues.ts`, only `import type` in that file): `price`, `info`, `move` (with `len`), `transition`,
   `camera`, `spec`, `pop`, `notify`, `glitch`, each on the frame of its motion. Use the same constants in the
   composition, so picture and sound share one frame.
2. Render the montage with its voice (and music, if any) but WITHOUT `SfxTrack`.
3. `node scripts/export-cues.mjs src/<montage>/cues.ts <EXPORT> out/<montage>.cues.json`
4. `python3 scripts/sound-design.py out/<montage>.mp4 out/<montage>.cues.json --out out/<montage>-final`
   (from `master-video-pro/`; add `--no-voice` for a film without speech).
5. Deliver `out/<montage>-final.mp4` and `out/<montage>-final_sfx.wav` (the effects alone), and copy the CC BY
   lines of `out/<montage>-final_credits.md` into the video description. Say which checks in
   `_report.json` passed; Real SFX cannot hear, so name the moments in `_critique.txt` the user should listen to.

Only commercial-use, non-music sounds: the Openverse library in `public/sfx/openverse` (CC0, PD, CC BY, CC BY-SA,
checked by `scripts/openverse.mjs`) and the CC0 uisfx interface sounds bundled with the skill. Do not install the
skill's optional models (`listen.py install`, `hear.py install`) without asking.
