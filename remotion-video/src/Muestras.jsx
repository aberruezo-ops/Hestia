import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { noise2D } from '@remotion/noise';

const CAL = '#F6F5F4';
const SERIF = "'Playfair Display', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";
const VM = '#0B7D5E';
const foto = (n) => staticFile(`assets/apt-vm-gallery-${n}.jpg`);
const FONTS = <style>{`@import url('${staticFile('fonts/fonts.css')}');`}</style>;
const inOut = Easing.bezier(0.77, 0, 0.175, 1);

// A: recortes de papel animados a 8 fps, como stop-motion: el temblor de la mano es el estilo.
export const Papel = () => {
  const f = useCurrentFrame();
  const paso = Math.floor(f / 4);
  const piezas = [
    { n: 10, x: 90, y: 90, w: 500, rot: -3, entra: 0 },
    { n: 13, x: 640, y: 60, w: 520, rot: 2, entra: 10 },
    { n: 12, x: 360, y: 330, w: 330, rot: -1.5, entra: 20 },
  ];
  return (
    <AbsoluteFill style={{ background: CAL }}>
      {FONTS}
      {piezas.map((p, i) => {
        const t = interpolate(f, [p.entra, p.entra + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
        const jx = noise2D('x' + i, paso, 0) * 5, jy = noise2D('y' + i, paso, 1) * 5, jr = noise2D('r' + i, paso, 2) * 0.9;
        return (
          <div key={i} style={{ position: 'absolute', left: p.x + jx, top: p.y + jy + (1 - t) * 420, width: p.w, transform: `rotate(${p.rot + jr}deg)`, boxShadow: '2px 8px 16px rgba(40,30,20,.28)', background: '#fff', padding: 8 }}>
            <Img src={foto(p.n)} style={{ width: '100%', display: 'block', aspectRatio: '4/3', objectFit: 'cover' }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 720, bottom: 70, fontFamily: SERIF, fontSize: 84, color: '#2b2a28', transform: `rotate(${-1 + noise2D('t', paso, 3)}deg)` }}>Hestía Mar</div>
    </AbsoluteFill>
  );
};

// B: tipografía editorial; una sola curva, revelado por máscara, sin brillos.
export const Tipografia = () => {
  const f = useCurrentFrame();
  const r = (a, b) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut });
  return (
    <AbsoluteFill style={{ background: CAL }}>
      {FONTS}
      <div style={{ position: 'absolute', left: 80, top: 60, overflow: 'hidden', height: 340 }}>
        <div style={{ fontFamily: SERIF, fontSize: 330, lineHeight: 1, color: VM, transform: `translateY(${(1 - r(0, 24)) * 340}px)` }}>Mar</div>
      </div>
      <div style={{ position: 'absolute', left: 92, top: 430, overflow: 'hidden', height: 70 }}>
        <div style={{ fontFamily: SANS, fontSize: 34, color: '#2b2a28', transform: `translateY(${(1 - r(18, 36)) * 70}px)` }}>Playas de Vera, a 300–400 m de la playa</div>
      </div>
      <div style={{ position: 'absolute', right: 80, top: 80, width: 440, height: 560, clipPath: `inset(${(1 - r(8, 40)) * 100}% 0 0 0)` }}>
        <Img src={foto(3)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - r(8, 60) * 0.15})` }} />
      </div>
    </AbsoluteFill>
  );
};

// C: plano de cámara real; temblor de mano muy lento, grano y viñeta. Nada "limpio".
export const Camara = () => {
  const f = useCurrentFrame();
  const z = 1.06 + f * 0.0009;
  const dx = noise2D('cx', f / 40, 0) * 14, dy = noise2D('cy', f / 40, 1) * 9;
  const op = interpolate(f, [0, 14, 78, 90], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#161412', opacity: op }}>
      {FONTS}
      <Img src={foto(13)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${dx}px,${dy}px) scale(${z})`, filter: 'brightness(.88) contrast(1.05)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)' }} />
      <svg width="100%" height="100%" style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: 0.35 }}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 6} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
      <div style={{ position: 'absolute', left: 64, bottom: 56, fontFamily: SANS, fontSize: 26, letterSpacing: '.02em', color: '#F6F5F4', opacity: interpolate(f, [30, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>Hestía Mar, terraza al anochecer</div>
    </AbsoluteFill>
  );
};
