#!/usr/bin/env python3
"""Offline tests of scripts/sound-design.py: moment mapping, thinning and the spec pitch ladder.

  python3 scripts/sound-design.test.py
"""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("sd", Path(__file__).with_name("sound-design.py"))
sd = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sd)


def sheet(*cues, fps=30):
    return {"composition": "T", "fps": fps, "durationInFrames": 900,
            "cues": [dict(frame=f, type=t, **kw) for f, t, kw in cues]}


class PlanEvents(unittest.TestCase):
    def test_frames_become_exact_seconds_and_kinds(self):
        kept, dropped, ev = sd.plan_events(sheet((45, "price", {}), (90, "camera", {}), (120, "move", {"len": 0.5})), set())
        self.assertEqual([(e["t"], e["type"]) for e in ev], [(1.5, "hit"), (3.0, "camera"), (4.0, "whoosh")])
        self.assertEqual(ev[2]["len"], 0.5)
        self.assertFalse(dropped)

    def test_crowded_moments_keep_the_two_most_important(self):
        kept, dropped, ev = sd.plan_events(sheet((30, "pop", {}), (32, "price", {}), (34, "move", {}), (35, "camera", {})), set())
        self.assertEqual(sorted(e["moment"] for e in kept), ["camera", "price"])
        self.assertEqual(len(dropped), 2)

    def test_two_impacts_in_a_second_become_one(self):
        kept, dropped, ev = sd.plan_events(sheet((30, "info", {}), (45, "price", {})), set())
        self.assertEqual([e["moment"] for e in kept], ["price"])

    def test_spec_lines_climb_a_ladder_and_never_repeat_a_pitch_in_a_row(self):
        kept, dropped, ev = sd.plan_events(sheet((30, "spec", {}), (48, "spec", {}), (66, "spec", {}), (84, "spec", {})), set())
        freqs = [e["freq"] for e in ev]
        self.assertTrue(all(a != b for a, b in zip(freqs, freqs[1:])))
        self.assertLess(freqs[0], freqs[1])
        self.assertLess(freqs[1], freqs[2])

    def test_gain_of_the_cue_scales_the_moment(self):
        kept, dropped, ev = sd.plan_events(sheet((30, "info", {"gain": 0.5})), set())
        self.assertAlmostEqual(ev[0]["g"], 0.35)

    def test_unknown_moment_stops(self):
        with self.assertRaises(SystemExit):
            sd.plan_events(sheet((30, "music", {})), set())


class Library(unittest.TestCase):
    def test_every_openverse_effect_has_a_catalog_type(self):
        import json
        manifest = json.loads(sd.MANIFEST.read_text(encoding="utf-8"))
        for name in manifest["effects"]:
            self.assertIn(name.rstrip("0123456789"), sd.CATALOG_TYPES, name)

    def test_only_commercial_use_licences_in_the_library(self):
        import json
        manifest = json.loads(sd.MANIFEST.read_text(encoding="utf-8"))
        for name, rec in manifest["effects"].items():
            self.assertIn(rec["license"], ("cc0", "pdm", "by", "by-sa"), name)


if __name__ == "__main__":
    unittest.main(verbosity=2)
