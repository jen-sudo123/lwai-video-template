import React from 'react';
import { IN_OUT, enter, prog } from './motion';
import { GREEN, INK, LIME, LINE, MUTED } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// A route that draws itself through milestones: a process, a learning path, a roadmap, an agent working
// through a task. The line travels to each stop so that it ARRIVES on the stop's cue (the word that names it).
//
//   <JourneyPath t={t} start={3} points={[[160, 700], [560, 420], [980, 620], [1420, 300], [1760, 460]]}
//     stops={[{ i: 0, at: 3.2, label: 'Brief' }, { i: 2, at: 6.1, label: 'Draft' }, { i: 4, at: 9.0, label: 'Ship', sub: 'Reviewed' }]} />
//
// points: canvas px. stops: i = index into points; side = label above or below the stop (default: away from the line).
// `dashed` draws the road ahead as a faint dashed guide before the line reaches it.
export type JourneyStop = { i: number; at: number; label: string; sub?: string; side?: 'above' | 'below' };

const seg = (pts: [number, number][]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return cum;
};
const pointAt = (pts: [number, number][], cum: number[], L: number): [number, number] => {
  for (let i = 1; i < pts.length; i++) {
    if (L <= cum[i]) {
      const f = (L - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    }
  }
  return pts[pts.length - 1];
};

export const JourneyPath: React.FC<{ t: number; start: number; points: [number, number][]; stops: JourneyStop[]; dashed?: boolean; stroke?: number }> = ({ t, start, points, stops, dashed = true, stroke = 6 }) => {
  const cum = seg(points);
  const sorted = [...stops].sort((a, b) => a.at - b.at);
  // length drawn at time t
  let L = 0;
  let prevAt = start;
  let prevL = 0;
  for (const s of sorted) {
    const target = cum[s.i];
    const travel = Math.max(0.3, Math.min(1.4, s.at - prevAt));
    const p = prog(t, s.at - travel, travel, IN_OUT);
    if (p <= 0) break;
    L = prevL + (target - prevL) * p;
    prevAt = s.at;
    prevL = target;
  }
  const head = pointAt(points, cum, L);
  const drawn: [number, number][] = [points[0]];
  for (let i = 1; i < points.length && cum[i] < L; i++) drawn.push(points[i]);
  drawn.push(head);
  const d = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const guide = prog(t, start, 0.8);

  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {dashed && <path d={d(points)} fill="none" stroke={LINE} strokeWidth={stroke - 2} strokeDasharray="4 16" strokeLinecap="round" strokeLinejoin="round" opacity={guide} />}
        {L > 0 && <path d={d(drawn)} fill="none" stroke={INK} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />}
        {stops.map((s) => {
          const [x, y] = points[s.i];
          const reached = t >= s.at;
          const pop = prog(t, s.at, 0.45);
          return (
            <g key={s.i}>
              <circle cx={x} cy={y} r={14 + 8 * pop * (1 - prog(t, s.at + 0.45, 0.3))} fill={reached ? LIME : '#fff'} stroke={reached ? GREEN : LINE} strokeWidth={4} opacity={guide} />
            </g>
          );
        })}
        {L > 0 && L < cum[cum.length - 1] - 0.5 && <circle cx={head[0]} cy={head[1]} r={9} fill={INK} />}
      </svg>
      {stops.map((s) => {
        const [x, y] = points[s.i];
        // Default side: away from the line. A stop higher than its neighbours gets its label above, a lower one below.
        const nb = [points[s.i - 1], points[s.i + 1]].filter(Boolean) as [number, number][];
        const avgY = nb.reduce((acc, p) => acc + p[1], 0) / Math.max(1, nb.length);
        const side = s.side ?? (y <= avgY ? 'above' : 'below');
        return (
          <div
            key={s.i}
            style={{
              position: 'absolute',
              left: x - 200,
              width: 400,
              textAlign: 'center',
              top: side === 'above' ? y - 40 - (s.sub ? 96 : 62) : y + 38,
              ...enter(t, s.at, { y: side === 'above' ? 14 : -14, dur: 0.5 }),
            }}
          >
            <div className="kit-h3" style={{ fontSize: 40 }}>{s.label}</div>
            {s.sub && <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 6 }}>{s.sub}</div>}
          </div>
        );
      })}
    </>
  );
};
