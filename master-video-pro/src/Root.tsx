import { Boukha } from "./boukha/Boukha";
import { TOTAL as BOUKHA_TOTAL } from "./boukha/timeline";
import "./hook-engine/registry";
import { Composition } from "remotion";
import { HonorTestimonial } from "./honor/HonorTestimonial";
import { END_FRAMES, TALK_FRAMES } from "./honor/timeline";
import { Magic6 } from "./magic6/Magic6";
import { END_FRAMES as MAGIC6_END, talkFrames } from "./magic6/timeline";
import { MasterPhoneBlida } from "./MasterPhoneBlida";
import { Monolith } from "./monolith/Monolith";
import {
  END_FRAMES as MONOLITH_END,
  talkFrames as monolithTalk,
} from "./monolith/timeline";
import { Reseau } from "./reseau/Reseau";
import {
  END_FRAMES as RESEAU_END,
  talkFrames as reseauTalk,
} from "./reseau/timeline";
import { Testimony } from "./testimony/Testimony";
import {
  END_FRAMES as TESTIMONY_END,
  talkFrames as testimonyTalk,
} from "./testimony/timeline";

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
        id="Testimony"
        component={Testimony}
        durationInFrames={testimonyTalk + TESTIMONY_END}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Reseau"
        component={Reseau}
        durationInFrames={reseauTalk + RESEAU_END}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Monolith"
        component={Monolith}
        durationInFrames={monolithTalk + MONOLITH_END}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Boukha"
        component={Boukha}
        durationInFrames={BOUKHA_TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
