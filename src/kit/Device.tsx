import React from 'react';
import { Img } from 'remotion';
import { lerpKeys } from './AppWindow';
import { OUT, prog } from './motion';
import { INK } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// A phone or laptop drawn in flat black line-work, with a screenshot (or any children) on its screen that
// can scroll. Use it for mobile features, "on the go" moments, or to break up a run of browser windows.
//
//   <Device t={t} start={4} kind="phone" left={1300} top={120} size={820}
//     src={…} imgW={1170} imgH={2532} scroll={[{ at: 6, y: 900 }]} />
//
// size = phone height or laptop screen width, in canvas px. scroll y = image px scrolled to the top of
// the screen (the image is scaled to the screen's width). `tilt` (deg) settles to 0 as it enters.
export type DeviceScroll = { at: number; y: number; dur?: number };

export const Device: React.FC<{
  t: number;
  start: number;
  kind?: 'phone' | 'laptop';
  left: number;
  top: number;
  size: number;
  src?: string;
  imgW?: number;
  imgH?: number;
  scroll?: DeviceScroll[];
  tilt?: number;
  children?: React.ReactNode;
}> = ({ t, start, kind = 'phone', left, top, size, src, imgW = 1170, imgH = 2532, scroll = [], tilt = 0, children }) => {
  const inP = prog(t, start, 0.9, OUT);
  const rot = tilt * (1 - prog(t, start, 1.4));
  const sy = lerpKeys(t, scroll, { y: 0 }, ['y'], 1.2).y;

  if (kind === 'phone') {
    const h = size;
    const w = Math.round(h * 0.49);
    const bez = Math.round(h * 0.022);
    const sw = w - bez * 2;
    const sh = h - bez * 2;
    const k = sw / imgW;
    return (
      <div style={{ position: 'absolute', left, top, width: w, height: h, borderRadius: h * 0.075, background: INK, padding: bez, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,.22)', opacity: inP, transform: `translateY(${(1 - inP) * 60}px) rotate(${rot}deg)` }}>
        <div style={{ position: 'relative', width: sw, height: sh, borderRadius: h * 0.058, overflow: 'hidden', background: '#fff' }}>
          {src && <Img src={src} style={{ position: 'absolute', left: 0, top: -sy * k, width: sw, height: imgH * k }} />}
          {children}
          <div style={{ position: 'absolute', top: h * 0.012, left: '50%', width: w * 0.3, height: h * 0.032, marginLeft: -w * 0.15, borderRadius: 999, background: INK }} />
        </div>
      </div>
    );
  }
  // laptop
  const sw = size;
  const sh = Math.round(sw * 0.625);
  const bez = Math.round(sw * 0.02);
  const k = sw / imgW;
  return (
    <div style={{ position: 'absolute', left, top, width: sw + bez * 2, opacity: inP, transform: `translateY(${(1 - inP) * 60}px) rotate(${rot}deg)` }}>
      <div style={{ background: INK, padding: bez, borderRadius: `${bez * 1.6}px ${bez * 1.6}px 0 0` }}>
        <div style={{ position: 'relative', width: sw, height: sh, overflow: 'hidden', background: '#fff' }}>
          {src && <Img src={src} style={{ position: 'absolute', left: 0, top: -sy * k, width: sw, height: imgH * k }} />}
          {children}
        </div>
      </div>
      <div style={{ height: bez * 1.6, margin: `0 ${-bez * 4}px`, background: INK, borderRadius: `0 0 ${bez * 3}px ${bez * 3}px`, position: 'relative' }}>
        <div style={{ position: 'absolute', left: '50%', top: 0, width: sw * 0.16, height: bez * 0.6, marginLeft: -sw * 0.08, background: '#333', borderRadius: `0 0 ${bez}px ${bez}px` }} />
      </div>
    </div>
  );
};
