"""Sound for the Boukha film. usage (from master-video-pro): python3 scripts/mix-boukha.py"""
from fx_mix import mix, timeline

at0, start, TALK = timeline("boukha")
D, cues = "public/boukha", []
add = lambda f, *xs: cues.extend((x[0], f, *x[1:]) for x in xs)


def at(t):
    try: return at0(t)
    except ValueError: return at0(t + .25)


# 1. the glass phone boils, freezes, the camera dives through it into the shop
add(0, ("boil", .5, 1.25, .6), ("synth/pop", .4)); add(1, ("kettle", .22, .6)); add(4, ("hiss", .22, .7))
add(13, ("ice", .75, 1), ("frost", .5, 1), ("synth/hit", .4)); add(24, ("whoosh-bend", .4))
add(33, ("touch", .5), ("dive", .6, .7)); add(35, ("under", .5, .5)); add(37, ("bubble", .5))
add(43, ("whoosh-deep", .5, .8), ("steam", .35, .5, .2))
add(49, ("synth/hit", .7), ("stone", .35, .6)); add(at(1.44) + 11, ("synth/pop", .5), ("tom", .35)); add(64, ("whoosh-deep", .35, .8))
for i, t in enumerate((2.7, 3.0, 3.3)): add(at(t), ("whoosh-tick", .22 + i * .04))
add(at(3.6), ("synth/hit", .7), ("box", .55, .6)); add(at(4.2), ("synth/hit", .75), ("barrel", .5))
for i in range(6): add(at(4.2) + 11 + i * 2.6, ("box", .34 + .03 * i, .5), ("thump", .25))
add(at(5.3), ("whoosh-deep", .4)); add(at(5.9), ("focus", .5, .9)); add(at(6.35), ("synth/pop", .35)); add(at(6.6), ("focus", .4, .7))
# 2. into the lens
add(at(7.0), ("shutter", .7), ("whoosh-bend", .6), ("riser", .25)); add(at(7.24), ("ring", .35), ("synth/ding", .25))
for i in range(5): add(at(7.4) + i * 7, ("whoosh-tick", .18))
add(at(8.1), ("tom", .4)); add(at(8.55), ("shutter", .55), ("whoosh-deep", .6))
# 3. heat, then cold
add(at(8.9), ("fire", .3, 2.2)); add(at(9.38), ("synth/pop", .45)); add(at(10.95), ("tom", .5), ("barrel", .4)); add(at(11.2), ("sizzle", .5, 1.8))
add(at(12.3), ("whoosh-bend", .4)); add(at(12.98), ("ice", .7, 1.2), ("frost", .5), ("whoosh-deep", .55))
add(at(14.15), ("lock", .45, 1)); add(at(14.3), ("whoosh-metal", .35, .7)); add(at(14.55), ("tom", .4), ("synth/ding", .2)); add(at(14.95), ("hiss", .6, 1.8))
add(at(16.3), ("focus", .3, .7)); add(at(17.25), ("steam", .55, 1.1, .2), ("whoosh-deep", .5))
# 4. inside the chamber
for t in (18.02, 18.5, 19.07, 19.77): add(at(t), ("bubble", .5), ("synth/pop", .2))
add(at(17.8), ("frost", .3, 2.5)); add(at(20.1), ("drop", .5)); add(at(20.8), ("drop", .8), ("whoosh-tick", .4))
# 5. chip, engine, road
add(at(20.9), ("synth/hit", .6), ("click", .5)); add(at(22.4), ("power", .4, .9)); add(at(22.6), ("sizzle", .35, .9))
for i in range(6): add(at(23.1) + 2 + i * 2, ("click", .4), ("gear", .25, .3))
add(at(23.35), ("motor", .75), ("tom", .3)); add(at(23.95), ("revs", .6, 1.4, 1)); add(at(24.2), ("synth/pop", .35)); add(at(24.5), ("tom", .45), ("hiss", .35, .9))
add(at(25.2), ("whoosh-deep", .5), ("revs", .3, 2.3, 3)); add(at(25.75), ("synth/ding", .25), ("synth/pop", .3))
for i in range(10): add(at(25.75) + i * 5.6, ("click", .2 + i * .012))
add(at(26.3), ("synth/hit", .5), ("ring", .25)); add(at(27.45), ("riser", .3)); add(at(27.9), ("whoosh-deep", .8), ("letgo", .5)); add(at(28.2), ("synth/hit", .7), ("barrel", .6))
# 6. the balance
add(at(29.1), ("whoosh-metal", .2, .9)); add(at(29.64), ("tom", .4)); add(at(30.22), ("clink", .6), ("thump", .6), ("metal", .35)); add(at(31.36), ("clink", .6), ("thump", .6), ("metal", .35)); add(at(31.55), ("synth/ding", .22))
# 7. coins, the word falls, the pieces line up
for i in range(9): add(at(32.1) + 6 + i * 3.1, ("coin", .2 + .1 * (i % 3), .5))
add(at(32.75) + 13, ("synth/hit", .85), ("stone", .5, .8), ("coin", .5, .9)); add(at(33.7), ("whoosh-bend", .4))
for i in range(6): add(at(33.7) + i * 3, ("synth/pop", .2))
add(at(35.36), ("lock", .65), ("synth/ding", .4), ("ring", .3)); add(at(35.75), ("whoosh-deep", .55))
# 8. the price that is not said
add(at(36.1), ("stone", .25, .6))
for i in range(17): add(at(36.3) + i * 3.2, ("click", .2), *((("flip", .22),) if i % 3 == 0 else ()))
add(at(37.33), ("tom", .45))
for i in range(4): add(at(38.1) + i * 4, ("gear", .45, .3), ("thump", .35), ("click", .5))
# 9. three colours
add(at(38.95), ("whoosh-bend", .45)); add(at(40.55), ("synth/hit", .5), ("tom", .35)); add(at(41.1), ("whoosh-metal", .4, .7)); add(at(41.35), ("synth/ding", .32), ("thump", .4))
add(at(41.66), ("whoosh-metal", .35, .7)); add(at(41.84), ("barrel", .5)); add(at(42.5), ("whoosh-metal", .35, .7)); add(at(42.74), ("frost", .4, 1), ("synth/ding", .25)); add(at(43.3), ("whoosh-deep", .6))
# 10. comments, the keys, the phone comes back
for i, d in enumerate((0, 4, 9, 13, 17, 21)): add(at(43.8) + 3 + d * 1.3, ("bubble", .4), ("msg", .16 if i % 2 else .1, .5))
add(at(46.35), ("synth/pop", .5))
for i in range(4): add(at(47.8) + i * 3, ("key", .8), ("click", .35))
add(at(48.1), ("swipe", .7), ("whoosh-tick", .5)); add(at(48.45), ("whoosh-metal", .35, .6)); add(at(48.62), ("thump", .6), ("synth/pop", .4)); add(at(49.02), ("stamp", .4)); add(at(49.3), ("fire", .35, 1)); add(at(50.12), ("tom", .45), ("synth/ding", .2))
add(TALK + 2, ("whoosh-deep", .6), ("riser", .3)); add(TALK + 9, ("synth/hit", .85), ("barrel", .7), ("ring", .4)); add(TALK + 24, ("synth/pop", .4), ("synth/ding", .25)); add(TALK + 34, ("frost", .25, 2))
mix(f"{D}/sfx", f"{D}/voice-clean.wav", cues, int(TALK + 84), f"{D}/mix.wav", duck_db=9)
