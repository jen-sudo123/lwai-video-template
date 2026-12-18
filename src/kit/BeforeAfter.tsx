import React from 'react';
import { IN_OUT, enter, prog } from './motion';
import { INK, LIME, LINE, MUTED } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// Two states of the same thing in one frame, revealed by a sliding divider: the old way and the new way,
// a draft and the finished version, a messy inbox and a sorted one. `before` fills the frame; at `at` the
// divider sweeps from the left edge to `to` (0–1 of the width), uncovering `after` on its left side…
// set `to={1}` for a full wipe, `to={0.5}` to leave both halves side by side.
//
//   <BeforeAfter t={t} at={6.2} to={0.5} left={80} top={160} width={1760} height={720}
//     beforeLabel="Before" afterLabel="With ChatGPT" before={<…/>} after={<…/>} />
export const BeforeAfter: React.FC<{
  t: number;
  at: number;
  start?: number;
  to?: number;
  dur?: number;
  left: number;
  top: number;
  width: number;
  height: number;
  before: React.ReactNode;
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
}> = ({ t, at, start, to = 0.5, dur = 1.2, left, top, width, height, before, after, beforeLabel, afterLabel }) => {
  const p = prog(t, at, dur, IN_OUT) * to;
  const dx = width * p;
  const label = (text: string, side: 'l' | 'r', show: number) => (
    <div
      className="kit-ui"
      style={{
        position: 'absolute',
        top: 22,
        [side === 'l' ? 'left' : 'right']: 22,
        padding: '8px 16px',
        borderRadius: 999,
        background: '#fff',
        border: `2px solid ${LINE}`,
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: '.08em',
        textTransform: 'uppercase',
        color: side === 'l' ? INK : MUTED,
        opacity: show,
      }}
    >
      {text}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left, top, width, height, borderRadius: 18, overflow: 'hidden', border: `2px solid ${LINE}`, background: '#fff', ...enter(t, start ?? at - 1, { y: 30 }) }}>
      <div style={{ position: 'absolute', inset: 0 }}>{before}</div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${width - dx}px 0 0)` }}>{after}</div>
      {beforeLabel && label(beforeLabel, 'r', 1 - prog(t, at + dur * 0.9 * to, 0.3) * (to >= 0.99 ? 1 : 0))}
      {afterLabel && label(afterLabel, 'l', prog(t, at + 0.3, 0.4))}
      {/* divider + handle */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: dx - 2, width: 4, background: INK, opacity: p > 0.001 && p < 0.999 ? 1 : 0 }}>
        <div style={{ position: 'absolute', top: '50%', left: -20, width: 44, height: 44, marginTop: -22, borderRadius: '50%', background: LIME, border: '4px solid #fff', boxShadow: '0 4px 14px rgba(0,0,0,.2)' }} />
      </div>
    </div>
  );
};
