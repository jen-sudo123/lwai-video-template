// Preview bundle for the Gemini composition: Remotion Player driven by the page's <audio id="vo">
// (seeked to audio.currentTime every animation frame, so picture and VO can't drift). Build: build.sh
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, PlayerRef } from '@remotion/player';
import { Video } from '../../src/Video';
import { gemini } from '../../src/data/gemini';

const FPS = 30;
const DURATION = gemini.scenes.reduce((s, sc) => s + sc.durationInFrames, 0);

const App: React.FC = () => {
  const ref = useRef<PlayerRef>(null);
  useEffect(() => {
    const audio = document.getElementById('vo') as HTMLAudioElement;
    let raf = 0;
    const tick = () => {
      const f = Math.min(DURATION - 1, Math.round(audio.currentTime * FPS));
      if (ref.current && ref.current.getCurrentFrame() !== f) ref.current.seekTo(f);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <Player ref={ref} component={Video as any} inputProps={{ ...gemini, audioSrc: undefined }}
      durationInFrames={DURATION} fps={FPS} compositionWidth={1920} compositionHeight={1080}
      style={{ width: '100%', aspectRatio: '16 / 9' }} controls={false} />
  );
};
createRoot(document.getElementById('player')!).render(<App />);
