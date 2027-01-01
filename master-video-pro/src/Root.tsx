import { Composition } from "remotion";
import { MasterPhoneBlida } from "./MasterPhoneBlida";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MasterPhoneBlida"
      component={MasterPhoneBlida}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
