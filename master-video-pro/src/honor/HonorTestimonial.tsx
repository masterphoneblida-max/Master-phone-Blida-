import { Audio, Video } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FONT } from "../fonts";
import {
  BrandSlam,
  EndCard,
  Exchange,
  Gift,
  Hook,
  Keyboard,
  PhoneCard,
  Place,
  Quote,
  Topics,
  World,
} from "./graphics";
import { at, chapter, CLIPS, END_FRAMES, FPS, TALK_FRAMES } from "./timeline";
import { BRAND, Captions, clamp, INK, out, Wipe, WIPE } from "./ui";

// Close-ups of the phones shown while the opening line plays.
const HOOK_SHOTS = [
  { src: 21.7, from: 0, zoom: [1.55, 1.12] },
  { src: 37.5, from: at(20.1) - 2, zoom: [1.35, 1.08] },
  { src: 97.3, from: at(22.1) - 2, zoom: [1.3, 1.05] },
];
const hookEnd = chapter("hook").to;
const SHOTS = [
  ...HOOK_SHOTS.map((s, i) => ({
    ...s,
    frames: (HOOK_SHOTS[i + 1]?.from ?? hookEnd) - s.from,
    snap: true,
  })),
  // Alternate framing so every cut reads as a deliberate camera move.
  ...CLIPS.filter((c) => c.chapter !== "hook").map((c, i) => ({
    src: c.src,
    from: c.from,
    frames: c.frames,
    zoom: i % 2 ? [1.16, 1.08] : [1.02, 1.1],
    snap: false,
  })),
];

const Shot: React.FC<{
  readonly src: number;
  readonly frames: number;
  readonly zoom: number[];
  readonly snap: boolean;
}> = ({ src, frames, zoom, snap }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        scale: String(
          interpolate(frame, [0, snap ? 14 : frames], zoom, {
            ...clamp,
            easing: snap ? out : undefined,
          }) + (snap ? frame * 0.0006 : 0),
        ),
      }}
    >
      <Video
        muted
        src={staticFile("honor/footage.mp4")}
        trimBefore={Math.round(src * FPS)}
        objectFit="cover"
        style={{ width: "100%", height: "100%" }}
      />
    </AbsoluteFill>
  );
};

const Progress = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        height: 12,
        width: `${(frame / TALK_FRAMES) * 100}%`,
        background: BRAND,
      }}
    />
  );
};

const Tag = () => (
  <div
    style={{
      position: "absolute",
      left: 48,
      top: 110,
      padding: "12px 24px",
      borderRadius: 16,
      background: "rgba(8,5,15,0.8)",
      color: "white",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 32,
      letterSpacing: 2,
    }}
  >
    MASTER PHONE <span style={{ color: "#FF5A70" }}>BLIDA</span>
  </div>
);

const Cue: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly name: string;
  readonly children: React.ReactNode;
}> = ({ from, to, name, children }) => (
  <Sequence name={name} from={from} durationInFrames={to - from}>
    {children}
  </Sequence>
);

const exchangeStart = at(15.15);
const WIPES = [
  hookEnd,
  chapter("exchange").from,
  chapter("place").from,
  chapter("keyboard").from,
  chapter("review").from,
  TALK_FRAMES,
];
const HITS = [0, at(19.28), at(21.32), at(22.52), at(41.75), TALK_FRAMES + 2];
const POPS = [
  exchangeStart,
  at(26.75),
  at(27.38),
  at(28.3),
  at(37.3),
  at(66.8),
  at(75.5),
  chapter("world").from + 24,
  at(94.45),
  at(101.65),
  at(106.95),
  at(136.5),
];

export type HonorProps = {
  /** Shown on the end card when filled in, e.g. "… دج". */
  readonly price: string;
};

export const HonorTestimonial: React.FC<HonorProps> = ({ price }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SHOTS.map((s) => (
        <Sequence
          key={s.from}
          name={`Shot ${s.src}s`}
          from={s.from}
          durationInFrames={s.frames}
        >
          <Shot {...s} />
        </Sequence>
      ))}

      <Cue name="Hook" from={0} to={hookEnd}>
        <Hook />
      </Cue>
      <Cue name="Trade-in" from={exchangeStart} to={chapter("exchange").to}>
        <Exchange start={exchangeStart} />
      </Cue>
      <Cue name="Topics" {...chapter("topics")}>
        <Topics />
      </Cue>
      <Cue name="Blida" from={at(37.3)} to={at(40.9)}>
        <Place text="البليدة" />
      </Cue>
      <Cue name="Brand" from={at(41.75)} to={chapter("place").to}>
        <BrandSlam />
      </Cue>
      <Cue name="Phone card" from={at(66.8)} to={chapter("global").to}>
        <PhoneCard />
      </Cue>
      <Cue name="Chinese version" {...chapter("keyboard")}>
        <Keyboard start={chapter("keyboard").from} />
      </Cue>
      <Cue name="Global version" {...chapter("world")}>
        <World />
      </Cue>
      <Cue name="Quote 1" from={at(94.45)} to={at(97.5)}>
        <Quote lines={["معاملة طيبة"]} />
      </Cue>
      <Cue name="Quote 2" from={at(101.65)} to={chapter("review").to}>
        <Quote lines={["ما يخافش", "وما يخممش"]} />
      </Cue>
      <Cue name="Gift" from={at(106.95)} to={at(111.9)}>
        <Gift />
      </Cue>
      <Cue name="City of roses" from={at(136.5)} to={at(139.8)}>
        <Place text="البليدة، مدينة الورود" />
      </Cue>

      <Sequence name="Captions" durationInFrames={TALK_FRAMES}>
        <Captions hideBefore={hookEnd} />
        <Progress />
      </Sequence>
      <Cue name="Tag" from={hookEnd} to={TALK_FRAMES}>
        <Tag />
      </Cue>

      <Sequence
        name="End card"
        from={TALK_FRAMES}
        durationInFrames={END_FRAMES}
      >
        <EndCard price={price} />
      </Sequence>

      {WIPES.map((f, i) => (
        <Sequence
          key={f}
          name="Wipe"
          from={f - WIPE / 2}
          durationInFrames={WIPE}
        >
          <Wipe flip={i % 2 === 1} />
        </Sequence>
      ))}

      <Audio name="Original voice" src={staticFile("honor/voice.wav")} />
      {WIPES.map((f) => (
        <Sequence key={f} from={f - 9} durationInFrames={17} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} />
        </Sequence>
      ))}
      {HITS.map((f) => (
        <Sequence key={f} from={f} durationInFrames={21} layout="none">
          <Audio src={staticFile("sfx/hit.wav")} volume={0.3} />
        </Sequence>
      ))}
      {POPS.map((f) => (
        <Sequence key={f} from={f} durationInFrames={4} layout="none">
          <Audio src={staticFile("sfx/pop.wav")} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
