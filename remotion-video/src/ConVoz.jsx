import { useMemo } from 'react';
import { AbsoluteFill, Audio, Img, Video, staticFile, useCurrentFrame, useVideoConfig, interpolate, delayRender, continueRender } from 'remotion';
import { createTikTokStyleCaptions } from '@remotion/captions';
import { getAudioDurationInSeconds } from '@remotion/media-utils';

// Vídeo con voz en off: fondo (vídeo o foto), audio, subtítulos palabra a palabra y la H del apartamento.
// Los subtítulos salen de scripts/transcribir.py (formato Caption de Remotion).

const CREMA = '#FAF6F0';
const ACENTO = { mar: '#3CC596', thalassa: '#E0925C', salinas: '#E8C476', teal: '#6FC4D1' };

export const calculateConVozMetadata = async ({ props }) => {
  const segundos = await getAudioDurationInSeconds(staticFile(props.audio));
  return { durationInFrames: Math.ceil((segundos + 1.2) * 30) };
};

export const ConVoz = ({ fondo, audio, subtitulos, apt = 'teal' }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const captions = useMemo(() => subtitulos || [], [subtitulos]);
  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 900 }),
    [captions],
  );
  const ms = (frame / fps) * 1000;
  const page = pages.find((p, i) => ms >= p.startMs && (i === pages.length - 1 || ms < pages[i + 1].startMs));
  const fade = interpolate(frame, [0, 12, durationInFrames - 15, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const escenas = Array.isArray(fondo) ? fondo : [{ src: fondo, desdeMs: 0 }];
  const FADE = 12;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1d1d1d', opacity: fade }}>
      {escenas.map((e, i) => {
        const ini = Math.round((e.desdeMs / 1000) * fps);
        const fin = i < escenas.length - 1 ? Math.round((escenas[i + 1].desdeMs / 1000) * fps) + FADE : durationInFrames;
        if (frame < ini || frame > fin) return null;
        const dur = fin - ini;
        const t = (frame - ini) / dur;
        const alto = i % 2 === 0;
        const zoom = alto ? 1.0 + 0.14 * t : 1.14 - 0.14 * t;
        const dx = (alto ? -1 : 1) * 40 * (t - 0.5);
        const op = i === 0 ? 1 : interpolate(frame, [ini, ini + FADE], [0, 1], { extrapolateRight: 'clamp' });
        const esVideo = /\.(mp4|mov|webm)$/i.test(e.src || '');
        const st = { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translateX(${dx}px)`, opacity: op, filter: 'brightness(.78) saturate(1.05)' };
        return esVideo
          ? <Video key={i} src={staticFile(e.src)} muted loop style={st} />
          : <Img key={i} src={staticFile(e.src)} style={st} />;
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.45) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to top, rgba(0,0,0,.8) 0%, rgba(0,0,0,.35) 30%, rgba(0,0,0,0) 55%)' }} />
      <Audio src={staticFile(audio)} />
      {page && (
        <div style={{ position: 'absolute', left: 120, right: 120, bottom: 150, textAlign: 'center',
          fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, fontSize: 64, lineHeight: 1.25, color: CREMA,
          textShadow: '0 2px 12px rgba(0,0,0,.6)' }}>
          {page.tokens.map((t) => {
            const activo = ms >= t.fromMs && ms < t.toMs;
            return <span key={t.fromMs} style={{ color: activo ? ACENTO[apt] || ACENTO.teal : CREMA, whiteSpace: 'pre' }}>{t.text}</span>;
          })}
        </div>
      )}
      <Img src={staticFile(`marca/logo-${apt}.png`)} style={{ position: 'absolute', right: 48, bottom: 40, height: 96, filter: 'drop-shadow(0 0 10px rgba(250,246,240,.85))' }} />
    </AbsoluteFill>
  );
};
