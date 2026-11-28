import React from 'react';
import {Composition} from 'remotion';
import {Main, TOTAL_SECONDS} from './Main';
import {FPS, H, W} from './tokens';

export const RemotionRoot: React.FC = () => (
  <Composition id="StufenDesFreundes" component={Main} durationInFrames={Math.round(TOTAL_SECONDS * FPS)} fps={FPS} width={W} height={H} />
);
