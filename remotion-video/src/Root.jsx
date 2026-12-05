import { Composition } from 'remotion';
import { HestiaReel } from './HestiaReel';
import { ConVoz, calculateConVozMetadata } from './ConVoz';

export const RemotionRoot = () => (
  <>
  <Composition
    id="HestiaReel"
    component={HestiaReel}
    durationInFrames={1500}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{}}
  />
  <Composition
    id="ConVoz"
    component={ConVoz}
    durationInFrames={450}
    fps={30}
    width={1920}
    height={1080}
    calculateMetadata={calculateConVozMetadata}
    defaultProps={{ fondo: 'assets/apt-vm-gallery-3.jpg', audio: 'voz/prueba.wav', subtitulos: [], apt: 'mar' }}
  />
  </>
);
