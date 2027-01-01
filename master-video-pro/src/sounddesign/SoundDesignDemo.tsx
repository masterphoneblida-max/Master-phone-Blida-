import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { CAIRO, FONT } from "../fonts";
import { MOMENTS } from "./cues";

/**
 * A short phone promo whose motion sits on the frames of DEMO_CUES (cues.ts).
 * It renders without sound effects: scripts/sound-design.py adds them from the
 * same cue sheet (npm run sfx:demo).
 */
const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 before `to - len`, 1 from `to` on: a motion that lands on frame `to`. */
const land = (f: number, to: number, len = 12) =>
  interpolate(f, [to - len, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

const GOLD = "#F5B82E";
const INK = "#070B16";

const SPECS: [number, string][] = [
  [MOMENTS.spec1, "50 MP"],
  [MOMENTS.spec2, "5600 mAh"],
  [MOMENTS.spec3, "12 GB RAM"],
];

export const SoundDesignDemo: React.FC = () => {
  const f = useCurrentFrame();
  const afterCut = f >= MOMENTS.cut;
  const phone = land(f, MOMENTS.phoneIn, 14);
  const lens = land(f, MOMENTS.camera, 6);
  const price = land(f, MOMENTS.price, 8);
  const badge = land(f, MOMENTS.badge, 6);
  const offer = land(f, MOMENTS.offer, 10);
  const out = land(f, MOMENTS.out, 14);
  const flash = interpolate(f, [MOMENTS.cut - 4, MOMENTS.cut, MOMENTS.cut + 6], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: afterCut ? "#101A33" : INK, fontFamily: FONT }}>
      {!afterCut ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
          <div
            style={{
              width: 560,
              height: 1100,
              borderRadius: 80,
              background: "#1F2937",
              border: `8px solid ${GOLD}`,
              translate: `${(1 - phone) * 1100}px 0`,
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 60,
                left: 60,
                width: 200,
                height: 200,
                borderRadius: 100,
                background: "#0B1220",
                border: `10px solid ${GOLD}`,
                scale: String(0.4 + 0.6 * lens),
                opacity: lens,
              }}
            />
          </div>
          <div style={{ marginTop: 80 }}>
            {SPECS.map(([at, text]) => {
              const t = land(f, at, 6);
              return (
                <div
                  key={text}
                  style={{
                    color: "white",
                    fontSize: 72,
                    fontWeight: 600,
                    opacity: t,
                    translate: `${(1 - t) * -80}px 0`,
                  }}
                >
                  {text}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - out }}>
          <div
            style={{
              color: GOLD,
              fontSize: 190,
              fontWeight: 900,
              scale: String(1.4 - 0.4 * price),
              opacity: price,
            }}
          >
            89 000 DA
          </div>
          <div
            style={{
              marginTop: 60,
              padding: "24px 48px",
              borderRadius: 40,
              background: GOLD,
              color: INK,
              fontFamily: CAIRO,
              fontSize: 56,
              fontWeight: 900,
              scale: String(badge),
            }}
          >
            ضمان سنة
          </div>
          <div
            style={{
              marginTop: 60,
              color: "white",
              fontSize: 64,
              fontWeight: 600,
              opacity: offer,
              translate: `0 ${(1 - offer) * 60}px`,
            }}
          >
            MASTER PHONE BLIDA
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash * 0.7 }} />
    </AbsoluteFill>
  );
};
