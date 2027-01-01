import { Composition } from "remotion";
import { HonorTestimonial } from "./honor/HonorTestimonial";
import { END_FRAMES, TALK_FRAMES } from "./honor/timeline";
import { Magic6 } from "./magic6/Magic6";
import { END_FRAMES as MAGIC6_END, talkFrames } from "./magic6/timeline";
import { MasterPhoneBlida } from "./MasterPhoneBlida";
import { SFX_DEMO_FRAMES, SfxDemo } from "./openverse/SfxDemo";
import { DEMO_FRAMES, FPS as DEMO_FPS } from "./sounddesign/cues";
import { SoundDesignDemo } from "./sounddesign/SoundDesignDemo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MasterPhoneBlida"
        component={MasterPhoneBlida}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HonorTestimonial"
        component={HonorTestimonial}
        durationInFrames={TALK_FRAMES + END_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ price: "" }}
      />
      <Composition
        id="Magic6"
        component={Magic6}
        durationInFrames={talkFrames + MAGIC6_END}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SfxDemo"
        component={SfxDemo}
        durationInFrames={SFX_DEMO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SoundDesignDemo"
        component={SoundDesignDemo}
        durationInFrames={DEMO_FRAMES}
        fps={DEMO_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
