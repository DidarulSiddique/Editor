import React from "react";
import { Composition } from "remotion";
import { Hundred, TOTAL } from "./Hundred";
export const RemotionRoot: React.FC = () => (
  <Composition id="Hundred" component={Hundred} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
