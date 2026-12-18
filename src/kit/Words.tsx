import React from 'react';
import { BACK, IN_OUT, prog } from './motion';
import { INK, LIME_SOFT, MUTED } from './theme';

// Part of the LWAI demo kit — see src/kit/README.md.
// Kinetic type: a statement set big in IBM Plex Serif whose words land one by one ON the VO, straight from
// the transcript's word timestamps. Words named in `mark` get the lime marker sweep; words named in `mute`
// stay grey. Use it for the one sentence per video that should hit hardest (opening claim, turn, closing line),
// not for every line: overused, it turns into karaoke.
//
//   <Words t={t} size={110} words={[['The', 12.1], ['key', 12.3], ['is', 12.5], ['matching', 12.6], ['effort', 13.0]]}
//     mark={['effort']} />
//
// words: [text, startSeconds] pairs (copy them from the transcript). style: 'rise' (default), 'drop' or 'fade'.
export const Words: React.FC<{
  t: number;
  words: [string, number][];
  size?: number;
  mark?: string[];
  mute?: string[];
  variant?: 'rise' | 'drop' | 'fade';
  maxWidth?: number;
  align?: 'left' | 'center';
}> = ({ t, words, size = 104, mark = [], mute = [], variant = 'rise', maxWidth = 1700, align = 'left' }) => (
  <div style={{ fontFamily: 'IBM Plex Serif', fontWeight: 400, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.04em', color: INK, maxWidth, textAlign: align }}>
    {words.map(([w, at], i) => {
      const p = prog(t, at - 0.06, 0.45, variant === 'drop' ? BACK : IN_OUT);
      const clean = w.replace(/[.,!?;:]/g, '');
      const marked = mark.includes(clean);
      const y = variant === 'fade' ? 0 : variant === 'drop' ? -0.5 * size * (1 - p) : 0.35 * size * (1 - p);
      return (
        <React.Fragment key={i}>
          <span
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${y}px)`,
              color: mute.includes(clean) ? MUTED : INK,
              backgroundImage: marked ? `linear-gradient(${LIME_SOFT}, ${LIME_SOFT})` : undefined,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '0 88%',
              backgroundSize: marked ? `${prog(t, at + 0.2, 0.7, IN_OUT) * 100}% 38%` : undefined,
            }}
          >
            {w}
          </span>{' '}
        </React.Fragment>
      );
    })}
  </div>
);
