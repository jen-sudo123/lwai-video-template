import React from 'react';
import { lerpKeys } from './AppWindow';

// Part of the LWAI demo kit — see src/kit/README.md.
// An element that glides between positions, sizes and opacities over time. Give several Morphs keyframes
// that share the same times and a list becomes a grid, a grid collapses into one card, scattered notes
// line up into a sequence: the layout itself tells the story.
//
//   <Morph t={t} keys={[{ at: 0, x: 200, y: 300, w: 300, h: 90 }, { at: 4.2, x: 900, y: 120, w: 260, h: 260, r: 6 }]}>
//     …
//   </Morph>
//
// x, y = top-left in canvas px; w, h = box size; s = scale; o = opacity (0–1); r = rotation (deg).
// Each key eases in over `dur` (default 0.9s) from the state before it. The first key is the start state.
export type MorphKey = { at: number; x?: number; y?: number; w?: number; h?: number; s?: number; o?: number; r?: number; dur?: number };

const FIELDS = ['x', 'y', 'w', 'h', 's', 'o', 'r'] as const;

export const Morph: React.FC<{ t: number; keys: MorphKey[]; style?: React.CSSProperties; children?: React.ReactNode }> = ({ t, keys, style, children }) => {
  const first = keys[0];
  const init: Record<string, number> = { x: 0, y: 0, w: 200, h: 100, s: 1, o: 1, r: 0 };
  for (const f of FIELDS) if (first[f] !== undefined) init[f] = first[f] as number;
  // Keys only set the fields they name: fill the rest from the previous key so they hold still.
  const filled: MorphKey[] = [];
  let prev = { ...init };
  for (const k of keys.slice(1)) {
    const full = { ...prev, ...Object.fromEntries(FIELDS.filter((f) => k[f] !== undefined).map((f) => [f, k[f]])) } as Record<string, number>;
    filled.push({ ...full, at: k.at, dur: k.dur });
    prev = full;
  }
  const c = lerpKeys(t, filled, init, [...FIELDS], 0.9);
  if (c.o <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        opacity: c.o,
        transform: `scale(${c.s}) rotate(${c.r}deg)`,
        transformOrigin: '50% 50%',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
