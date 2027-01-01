# Real SFX in MASTER VIDEO PRO

- Source: https://github.com/Clipwing/skills, folder `skills/real-sfx`, commit
  `edbefcbc3474869e6cc1e8a7ca583b0efd0dab7e` (2026-10-21). Official page: https://clipwing.pro/skills/real-sfx
- Copied as published. Changed here: `config.json` (the project's Openverse library), `.gitignore`, this file.
- Licences: scripts MIT; bundled uisfx 0.4.0 sounds CC0 1.0 (code MIT).

## Security review (2027-01-01)

- The scripts use the Python standard library and FFmpeg/ffprobe only. No API keys, accounts or telemetry.
- Network access only in opt-in installers, never run by the pipeline: `listen.py install --yes` (onnxruntime and
  numpy from PyPI, YAMNet model from huggingface.co, size checked), `hear.py install --yes` (about 3.1 GB: torch,
  transformers and an audio model from huggingface.co whose code is run with `trust_remote_code`, pinned by
  SHA-256), `setup.py init --uisfx` (npm package uisfx, already bundled). Not installed here.
- `listen_page.py serve` opens a local page on 127.0.0.1 (on the LAN only with `--lan`). `from_synth.py` runs a
  project's own synthesizer script with Node; MASTER VIDEO PRO has none.
- Files are deleted only inside its own work folders.

## How the project uses it

`master-video-pro/scripts/sound-design.py` (see the repository's CLAUDE.md). Self test: `python3 tests/selftest.py`
(187 of 188 checks passed here; the one failure is the removal of a synthesized layer baked into a render, which
this project does not use: montages are rendered without effects).
