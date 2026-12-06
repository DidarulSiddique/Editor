import React from "react";
import { Composition } from "remotion";
import { Messi, TOTAL } from "./Messi";
export const RemotionRoot: React.FC = () => <Composition id="Messi" component={Messi} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />;
