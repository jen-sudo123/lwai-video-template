import React from 'react';
import { Img } from 'remotion';
import { lerpKeys, AppWindowCam } from './AppWindow';
import { OUT, enter, prog } from './motion';
import { INK, LIME, LINE, MUTED } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// A page (screenshot, document, report) shown as a flat sheet with no browser chrome, and margin notes
// that point into it like an annotated print-out: a lime dot on the spot, a leader line, a short note in
// the margin. Use it when the VO explains what a page SAYS rather than where to click.
//
//   <DocZoom t={t} start={10} src={…} imgW={1351} imgH={928} left={520} top={140} width={880}
//     cam={[{ at: 11, x: 600, y: 300, s: 1.6 }]}
//     notes={[{ at: 12.4, x: 520, y: 260, side: 'left', text: 'Sources are cited inline' }]} />
//
// Coordinates are the image's own pixels; the camera works like AppWindow's (centre on x, y at zoom s).
// Notes follow the camera, so a note stays pinned to its spot while the page pans.
export type DocNote = { at: number; until?: number; x: number; y: number; text: string; side?: 'left' | 'right' };

export const DocZoom: React.FC<{
  t: number;
  start: number;
  src: string;
  imgW: number;
  imgH: number;
  left: number;
  top: number;
  width: number;
  height?: number;
  cam?: AppWindowCam[];
  notes?: DocNote[];
  noteWidth?: number;
  tilt?: number;
}> = ({ t, start, src, imgW, imgH, left, top, width, height, cam = [], notes = [], noteWidth = 340, tilt = 0 }) => {
  const k = width / imgW;
  const vh = height ?? Math.round(imgH * k);
  const c = lerpKeys(t, cam, { x: imgW / 2, y: imgH / 2, s: 1 }, ['x', 'y', 's'], 1.0);
  const S = k * c.s;
  let tx = width / 2 - c.x * S;
  let ty = vh / 2 - c.y * S;
  tx = Math.min(0, Math.max(width - imgW * S, tx));
  ty = Math.min(0, Math.max(vh - imgH * S, ty));
  const inP = prog(t, start, 0.8, OUT);
  const tiltNow = tilt * (1 - prog(t, start + 0.2, 1.2));

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height: vh,
          overflow: 'hidden',
          background: '#fff',
          borderRadius: 6,
          boxShadow: '0 2px 0 #E9E9E4, 0 24px 60px rgba(0,0,0,.10)',
          outline: `1px solid ${LINE}`,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 40}px) rotate(${tiltNow}deg)`,
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${S})` }}>
          <Img src={src} style={{ width: imgW, height: imgH, display: 'block' }} />
        </div>
      </div>
      {/* notes: drawn on the canvas so they can sit in the margins */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}>
        {notes.map((n, i) => {
          const a = prog(t, n.at, 0.5) * (n.until ? 1 - prog(t, n.until, 0.4) : 1);
          if (a <= 0) return null;
          const px = left + tx + n.x * S;
          const py = top + ty + n.y * S;
          const side = n.side ?? 'right';
          const ex = side === 'left' ? left - 30 : left + width + 30;
          const line = prog(t, n.at, 0.6);
          const lx = px + (ex - px) * line;
          return (
            <g key={i} opacity={a}>
              <line x1={px} y1={py} x2={lx} y2={py} stroke={INK} strokeWidth={2} />
              <circle cx={px} cy={py} r={9 * Math.min(1, prog(t, n.at, 0.35) * 1.2)} fill={LIME} stroke="#fff" strokeWidth={3} />
            </g>
          );
        })}
      </svg>
      {notes.map((n, i) => {
        const a = n.until ? 1 - prog(t, n.until, 0.4) : 1;
        const py = top + ty + n.y * S;
        const side = n.side ?? 'right';
        return (
          <div
            key={i}
            className="kit-ui"
            style={{
              position: 'absolute',
              width: noteWidth,
              top: py - 22,
              left: side === 'left' ? left - 40 - noteWidth : left + width + 40,
              textAlign: side === 'left' ? 'right' : 'left',
              fontSize: 26,
              lineHeight: 1.35,
              color: INK,
              ...enter(t, n.at + 0.35, { x: side === 'left' ? 16 : -16, y: 0, dur: 0.5 }),
              opacity: prog(t, n.at + 0.35, 0.5) * a,
            }}
          >
            {n.text}
          </div>
        );
      })}
    </>
  );
};

// A small caption under a DocZoom page, e.g. the source of the screenshot.
export const DocCaption: React.FC<{ t: number; at: number; left: number; top: number; children: React.ReactNode }> = ({ t, at, left, top, children }) => (
  <div className="kit-ui" style={{ position: 'absolute', left, top, fontSize: 18, color: MUTED, letterSpacing: '.04em', ...enter(t, at, { y: 8 }) }}>
    {children}
  </div>
);
