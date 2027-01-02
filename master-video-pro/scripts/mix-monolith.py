"""Sound for the Monolith film. usage (from master-video-pro): python3 scripts/mix-monolith.py"""
from fx_mix import mix, timeline

at, start, TALK = timeline("monolith")
D, cues = "public/monolith", []
add = lambda f, *xs: cues.extend((x[0], f, *x[1:]) for x in xs)

# openings (src/monolith/openings): one function each, only the one in use is called
def trapdoor():
    latch, drop, smash, land = 15, at(.84), at(1.46), at(1.46) + 6
    add(1, ("tom", .5), ("synth/hit", .3))
    add(latch, ("door", .8, .5), ("click", .7), ("stone", .35, .4))
    add(drop + 2, ("box", .9, .7), ("thump", .8)); add(drop + 7, ("whoosh-deep", .8), ("wind", .45, .8))
    add(smash, ("stone", .9, 1.1), ("synth/hit", .9), ("boom", .5, 1.3)); add(land, ("thump", .7))
    for i in range(3): add(land + 3 + i * 4, ("click", .6), ("tom", .3 + i * .1))
    add(78, ("riser", .4))


def smile():
    """Joy works loose, rings on the glass, the shop goes dark, then only the question is left."""
    clang, dock = at(.84) + 1, at(1.46) + 10
    add(1, ("tom", .4)); add(7, ("door", .4, .35)); add(13, ("whoosh-tick", .5)); add(17, ("synth/pop", .3))
    add(21, ("whoosh-deep", .45, .5))
    add(clang, ("synth/hit", .8), ("ring", .7, 1.2), ("ice", .8, .8), ("stone", .3, .4))
    add(clang + 5, ("power", .7, 1.0)); add(clang + 14, ("whoosh-bend", .5))
    add(dock, ("synth/pop", .7), ("thump", .6), ("tom", .35))
    add(dock + 9, ("focus", .45, .7)); add(69, ("wind", .25, .6)); add(80, ("whoosh-metal", .35, .5), ("riser", .35))


smile()
# camera moves between worlds
for s in ("buy", "chip", "fall", "price", "outro"): add(start(s) + 1, ("whoosh-bend", .55))
for s in ("dull", "mercury", "city", "full"): add(start(s) + 1, ("whoosh-tick", .55))
for s in ("reveal", "cool", "name", "lens", "cta"): add(start(s) + 1, ("whoosh-deep", .55))
for s in ("weak", "know", "like"): add(start(s) + 1, ("whoosh-metal", .3, .8))
add(at(3.55) + 4, ("box", .7, 1.1)); add(at(4.72) + 2, ("synth/pop", .5)); add(at(4.72) + 9, ("synth/pop", .45)); add(at(4.72) + 16, ("synth/pop", .4), ("thump", .3))
add(at(6.95), ("power", .6, 1.1), ("whoosh-metal", .35, .7)); add(start("weak") + 4, ("wind", .35, 1))
add(start("heat") + 4, ("fire", .8, 1.0)); add(at(7.95), ("tom", .4))
add(at(8.9), ("focus", .75, .9))
add(at(9.9), ("synth/ding", .25), ("ring", .2)); add(at(10.95), ("tom", .5))
add(at(11.6), ("shutter", .3))
land = at(13.12)
add(land, ("synth/hit", .8), ("thump", .7), ("click", .5))
for k in range(5): add(land + 4 + k * 4, ("click", .22))
add(at(14.5), ("tom", .45), ("synth/ding", .2))
add(at(15.7), ("ice", .85, 1.3)); add(at(16.66), ("ice", .45, .8, .3), ("synth/ding", .2))
add(at(18.5) + 4, ("steam", .55, 1.3, .2)); add(at(19.3), ("thump", .35))
for i in range(5): add(at(22.1) + 10 + i * 6, ("thump", .45 + i * .1), ("stone", .25 + i * .1, .5))
add(at(23.16), ("power", .35, .8))
add(at(24.56) + 5, ("thump", .5), ("ring", .45), ("synth/ding", .3)); add(at(25.02), ("tom", .35))
add(start("city") + 8, ("quake", .3, 1)); add(at(26.48), ("tom", .4))
for i in range(8): add(at(27.5) + 14 + i * 4, ("synth/pop", .3))
add(at(29.76), ("thump", .8), ("synth/hit", .55), ("ring", .3))
add(at(37.68) + 6, ("whoosh-deep", .5)); add(at(38.3), ("synth/hit", .6), ("tom", .5)); add(at(38.86), ("synth/ding", .3))
for i in range(5): add(at(39.6) + i * 3, ("synth/pop", .3 + i * .06))
add(start("snuff") + 3, ("fire", .35, .8)); add(at(41.3) + 1, ("steam", .6, .8, .2), ("whoosh-tick", .5)); add(at(42.1), ("thump", .35))
add(at(44.0), ("shutter", .8)); add(at(44.3), ("focus", .5, .8)); add(at(45.05), ("riser", .45), ("boom", .6), ("whoosh-deep", .6)); add(at(45.62), ("ring", .35))
for i in range(9): add(start("price") + 4 + i * 4, ("click", .4))
add(at(47.25), ("tom", .45))
for i in range(3): add(at(47.8) + 9 + i * 5, ("thump", .5), ("click", .3))
add(at(49.95), ("whoosh-tick", .4)); add(at(50.95) + 2, ("keys", .55, .8)); add(at(52.04) + 4, ("msg", .9), ("synth/ding", .25))
for t in (55.12, 55.5, 56.05): add(at(t) + 1, ("door", .55, .3), ("click", .6), ("synth/pop", .3))
add(at(56.7), ("tom", .4)); add(at(58.0), ("whoosh-tick", .3))
add(TALK + 2, ("whoosh-deep", .7), ("riser", .4))
add(TALK + 20, ("stone", 1, 2), ("synth/hit", 1), ("boom", .8), ("quake", .4, 1.4)); add(TALK + 32, ("ring", .45), ("whoosh-metal", .25, .9))
add(TALK + 65, ("thump", .6), ("synth/ding", .35))
mix(f"{D}/sfx", f"{D}/voice-clean.wav", cues, TALK + 140, f"{D}/mix.wav", duck_db=8)
