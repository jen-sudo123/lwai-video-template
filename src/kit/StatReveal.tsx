import React from 'react';
import { Easing } from 'remotion';
import { IN_OUT, enter, prog } from './motion';
import { INK, LIME, LIME_SOFT, LINE, MUTED } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// One number as the hero of the frame: it counts up on its cue, with an optional comparison bar
// underneath ("from 6 hours to 40 minutes"). Use real numbers from the script or a cited source only.
//
//   <StatReveal t={t} at={12.3} value={73} suffix="%" label="of leaders use AI weekly" source="Source: …" />
//   <StatBars t={t} at={20} rows={[{ label: 'Before', value: 360, text: '6 hours' }, { label: 'After', value: 40, text: '40 min', accent: true }]} />
export const StatReveal: React.FC<{
  t: number;
  at: number;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label?: React.ReactNode;
  source?: string;
  size?: number;
  dur?: number;
}> = ({ t, at, value, decimals = 0, prefix = '', suffix = '', label, source, size = 260, dur = 1.4 }) => {
  const p = prog(t, at, dur, Easing.out(Easing.quad));
  const n = (value * p).toFixed(decimals);
  return (
    <div style={enter(t, at, { y: 30, dur: 0.6 })}>
      <div style={{ fontFamily: 'IBM Plex Serif', fontWeight: 400, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.05em', color: INK, fontVariantNumeric: 'tabular-nums' }}>
        {prefix}
        {n}
        <span style={{ fontSize: size * 0.55 }}>{suffix}</span>
      </div>
      <div style={{ height: 10, width: `${prog(t, at + 0.3, 0.9, IN_OUT) * 100}%`, maxWidth: size * 2.4, background: LIME, marginTop: 18, borderRadius: 5 }} />
      {label && <div className="kit-body" style={{ marginTop: 26, maxWidth: 900, ...enter(t, at + 0.5, { y: 12 }) }}>{label}</div>}
      {source && <div className="kit-ui" style={{ marginTop: 14, fontSize: 18, color: MUTED, ...enter(t, at + 0.8, { y: 8 }) }}>{source}</div>}
    </div>
  );
};

export const StatBars: React.FC<{ t: number; at: number; rows: { label: string; value: number; text: string; accent?: boolean }[]; width?: number; gap?: number }> = ({ t, at, rows, width = 1100, gap = 0.5 }) => {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {rows.map((r, i) => {
        const p = prog(t, at + i * gap, 1.0, IN_OUT);
        return (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 24, ...enter(t, at + i * gap, { x: -20, y: 0 }) }}>
            <div className="kit-ui" style={{ width: 170, fontSize: 26, fontWeight: 600, color: r.accent ? INK : MUTED }}>{r.label}</div>
            <div style={{ width, height: 64, background: '#F6F6F3', borderRadius: 12, position: 'relative', border: `2px solid ${LINE}` }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(r.value / max) * 100 * p}%`, background: r.accent ? LIME : LIME_SOFT, borderRadius: 10 }} />
              <div className="kit-ui" style={{ position: 'absolute', left: 20, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 26, fontWeight: 600, opacity: prog(t, at + i * gap + 0.6, 0.4) }}>{r.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
