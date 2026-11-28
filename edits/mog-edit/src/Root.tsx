import React from "react";
import { Composition } from "remotion";
import { MogEdit, TOTAL } from "./MogEdit";
export const RemotionRoot: React.FC = () => (
  <Composition id="MogEdit" component={MogEdit} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
