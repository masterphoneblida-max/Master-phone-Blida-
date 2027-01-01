import { Composition } from "remotion";
import { HonorTestimonial } from "./honor/HonorTestimonial";
import { END_FRAMES, TALK_FRAMES } from "./honor/timeline";
import { MasterPhoneBlida } from "./MasterPhoneBlida";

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
    </>
  );
};
