import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Finish, Shot } from "./film";
import { SHOTS } from "./scenes";

/** The phone as a monument: one world, one light and one colour per idea. */
export const Monolith: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0B0E11", overflow: "hidden" }}>
      {SHOTS.map(({ id, from, to, enter, leave, Scene }) => {
        // A masked entrance needs the shot before it to stay underneath.
        const masked = (m: string) =>
          ["phone", "lens", "gate", "turn"].includes(m);
        const first = from - (masked(enter) ? 7 : 0);
        const last =
          to +
          (masked(leave) ? (leave === "gate" || leave === "turn" ? 11 : 9) : 0);
        return f >= first && f < last ? (
          <Shot key={id} from={from} to={to} enter={enter} leave={leave}>
            <Scene />
          </Shot>
        ) : null;
      })}
      <Finish />
      <Audio src={staticFile("monolith/mix.wav")} />
    </AbsoluteFill>
  );
};
