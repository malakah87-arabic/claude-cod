import React from 'react';
import {Composition, Still} from 'remotion';
import {Main, TOTAL_SECONDS} from './Main';
import {Titelbild} from './Titelbild';
import {FPS, H, W} from './tokens';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="StufenDesFreundes" component={Main} durationInFrames={Math.round(TOTAL_SECONDS * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Titelbild-9x16" component={Titelbild} width={1080} height={1920} defaultProps={{format: '9x16' as const}} />
    <Still id="Titelbild-16x9" component={Titelbild} width={1280} height={720} defaultProps={{format: '16x9' as const}} />
  </>
);
