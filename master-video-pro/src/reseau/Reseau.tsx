import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Enter } from "./kit";
import { SCENES } from "./scenes";

/** A paper-and-studio film: each idea gets its own colour, object and set. */
export const Reseau: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#14110D", overflow: "hidden" }}>
      {SCENES.map(({ id, from, how, cx, cy, Scene }, i) => {
        const next = SCENES[i + 1];
        const end = next ? next.from + (next.how === "cut" ? -1 : 4) : 1e6;
        if (f < from - 7 || f >= end) return null;
        return (
          <Enter key={id} from={from} how={how} cx={cx} cy={cy}>
            <Scene />
          </Enter>
        );
      })}
      <Audio src={staticFile("reseau/mix.wav")} />
    </AbsoluteFill>
  );
};
