import React from "react";
import { Composition } from "remotion";
import { MogEdit, TOTAL } from "./MogEdit";
import { Viktor, VTOTAL } from "./Viktor";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MogEdit" component={MogEdit} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Viktor" component={Viktor} durationInFrames={VTOTAL} fps={30} width={1080} height={1920} />
  </>
);
