"""Sound for the Reseau film. usage (from master-video-pro): python3 scripts/mix-reseau.py"""
from fx_mix import mix, timeline

at, start, TALK = timeline("reseau")
D, cues = "public/reseau", []
add = lambda f, *xs: cues.extend((x[0], f, *x[1:]) for x in xs)

add(0, ("synth/hit", .8), ("tom", .6), ("ring", .25), ("whoosh-tick", .4))
add(5, ("tear", .45, .5)); add(10, ("crumple", .35, .6)); add(at(30.4), ("thump", .4))
b, c = at(30.8), at(31.8)
add(b, ("whoosh-bend", .6), ("click", .4)); add(b + 11, ("whoosh-tick", .4)); add(at(31.25), ("bubble", .3))
add(c, ("thump", .6)); add(c + 8, ("stamp", .95, .4), ("synth/hit", .6))
for ch in ("intro", "ask", "people", "proof"):
    add(start(ch) - 2, ("tear", .75, .7), ("whoosh-bend", .3))
for ch in ("minute", "swap", "take", "thanks", "bye"):
    add(start(ch) - 2, ("whoosh-deep", .5), ("bubble", .2))
for ch in ("king", "tag"):
    add(start(ch) - 1, ("whoosh-bend", .5), ("thump", .35))
for ch in ("cups", "pen"):
    add(start(ch) - 2, ("page", .6, .9), ("whoosh-tick", .3))
add(at(.48) + 5, ("page", .7, .9)); add(at(1.72), ("tom", .55), ("ring", .2)); add(at(2.26) - 3, ("tear", .5, .5))
for k in range(0, 39, 7):  # stopwatch
    add(start("minute") + k, ("click", .5, .06))
add(at(6.1) + 7, ("ring", .5), ("thump", .35)); add(at(6.52), ("synth/pop", .3))
add(start("ask") + 4, ("inflate", .5)); add(at(18.78), ("bubble", .4))
add(at(20.92), ("thump", .35)); add(at(21.95), ("shutter", .55), ("tom", .35))
add(at(22.9) + 4, ("riser", .4)); add(at(22.75) + 12, ("whoosh-deep", .6), ("whoosh-metal", .3, .9))
add(at(23.5), ("thump", .6), ("shutter", .4)); add(at(24.1), ("tom", .45)); add(at(24.5), ("click", .45), ("ring", .2))
for i, f in enumerate([start("signal") - 1, at(90.06), at(90.35), at(90.6), at(90.92)]):
    add(f + 3, ("synth/pop", .35 + i * .08), ("thump", .2 + i * .1))
add(at(90.92) + 5, ("synth/ding", .25))
add(at(93.32), ("tom", .4), ("bubble", .35)); add(at(93.6), ("inflate", .4))
add(at(94.16), ("whoosh-tick", .35)); add(at(94.58), ("bubble", .45))
add(start("proof") + 9, ("whoosh-metal", .25, .7)); add(at(98.72), ("stamp", .7, .35), ("ring", .35)); add(at(99.2), ("thump", .3))
add(at(100.86), ("thump", .9), ("tom", .6), ("synth/hit", .35)); add(at(100.86) + 6, ("crumple", .2, .4))
add(at(101.95), ("synth/ding", .22)); add(at(66.86), ("thump", .35))
snip = at(67.05) + 3
add(snip, ("scissors", .95, .45, .2), ("whoosh-tick", .35)); add(at(67.46), ("whoosh-bend", .4), ("inflate", .5), ("synth/ding", .2)); add(at(68.06), ("thump", .3))
for t, d in ((112.96, .4), (113.24, .5), (115.2, .55), (116.34, .5), (117.06, .6)):
    add(at(t) + 3, ("pen", .55, d, .25))
add(at(114.6) + 7, ("page", .85, 1.1))
add(at(124.7), ("tear", .3, .4))
add(TALK - 1, ("whoosh-deep", .6)); add(TALK + 3, ("coin", .5, .9)); add(TALK + 25, ("riser", .45))
add(TALK + 26, ("synth/hit", 1), ("boom", .7), ("tom", .8), ("ring", .55), ("stamp", .6, .35))
add(TALK + 50, ("whoosh-metal", .22, .8)); add(TALK + 47, ("page", .3, .6)); add(TALK + 64, ("thump", .6), ("synth/ding", .3))
mix(f"{D}/sfx", f"{D}/voice-clean.wav", cues, TALK + 165, f"{D}/mix.wav")
