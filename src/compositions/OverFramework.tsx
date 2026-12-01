import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import { BACK, Check, Cross, FileIcon, GREEN, INK, IN_OUT, KIT_CSS, LIME, LIME_SOFT, LINE, MUTED, RED, enter, makeScene, markStyle, prog, typed } from '../kit';

loadSerif();
loadSans();

// The OVER Framework — custom concept composition (Lead with AI), built with src/kit.
// VO: public/audio/OverFramework.mp3 (Daan, ElevenLabs v4, 223.04s of speech).
// Every cue is the second of the word it names, from src/data/OverFramework.transcript.json (Scribe).
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
//  #  scene                         start   VO cue
//  1  Think in atoms                0.00    "Now it's time to get practical…"
//  2  O V E R                       13.10   "The framework we use…"
//  3  Outputs                       23.90   "First, outputs."
//  4  Verbs                         48.96   "The second step is verbs."
//  5  Evaluate: three labels        80.96   "Next is the E, for evaluate…"
//  6  Rule of thumb                 92.70   "The rule of thumb is…"
//  7  Most steps are hybrid         107.90  "In practice, most steps are hybrid."
//  8  Route                         114.95  "Finally, it's about routing…"
//  9  The tools                     130.80  "For thinking, drafting…"
//  10 Weekly leadership update      165.70  "So how does that come to life?"
//  11 Narrow job                    211.45  "The point is that you never implement AI broadly."

export const OVER_FRAMEWORK_DURATION_S = 224.6;
export const OVER_FRAMEWORK_TITLE_FRAMES = 90;

const STARTS = [0, 13.1, 23.9, 48.96, 80.96, 92.7, 107.9, 114.95, 130.8, 165.7, 211.45];
const Scene = makeScene(STARTS, 0.5);

const DARK = '#1F1F1F';

// ── small pieces ────────────────────────────────────────────────────────────
type Owner = 'ai' | 'human' | 'hybrid';
const OWNER: Record<Owner, { label: string; bg: string; fg: string; border: string; dashed?: boolean }> = {
  ai: { label: 'AI-first', bg: LIME_SOFT, fg: INK, border: GREEN },
  human: { label: 'Human-first', bg: DARK, fg: '#fff', border: DARK },
  hybrid: { label: 'Hybrid', bg: '#fff', fg: GREEN, border: GREEN, dashed: true },
};

const OwnerTag: React.FC<{ owner: Owner; style?: React.CSSProperties; size?: number }> = ({ owner, style, size = 17 }) => {
  const o = OWNER[owner];
  return (
    <span
      className="kit-ui"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '6px 14px',
        borderRadius: 999,
        background: o.bg,
        color: o.fg,
        border: `2px ${o.dashed ? 'dashed' : 'solid'} ${o.border}`,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '.08em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {o.label}
    </span>
  );
};

const Atom: React.FC<{ size?: number; spin?: number; color?: string }> = ({ size = 40, spin = 0, color = GREEN }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" style={{ flex: 'none', overflow: 'visible' }}>
    <g transform={`rotate(${spin})`}>
      <ellipse rx="10.5" ry="4" fill="none" stroke={color} strokeWidth="1.3" />
      <ellipse rx="10.5" ry="4" fill="none" stroke={color} strokeWidth="1.3" transform="rotate(60)" />
      <ellipse rx="10.5" ry="4" fill="none" stroke={color} strokeWidth="1.3" transform="rotate(120)" />
    </g>
    <circle r="2.8" fill={LIME} />
  </svg>
);

const VerbChip: React.FC<{ text: string; owner?: Owner | null; style?: React.CSSProperties; w?: number }> = ({ text, owner, style, w }) => {
  const o = owner ? OWNER[owner] : null;
  return (
    <div
      className="kit-ui"
      style={{
        width: w,
        boxSizing: 'border-box',
        padding: '18px 10px',
        borderRadius: 16,
        textAlign: 'center',
        fontWeight: 600,
        fontSize: 25,
        background: o ? o.bg : '#fff',
        color: o ? o.fg : INK,
        border: `2px ${o?.dashed ? 'dashed' : 'solid'} ${o ? o.border : LINE}`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// simple line icons for the tool cards
const ICON_STROKE = { fill: 'none', stroke: GREEN, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const ToolIcon: React.FC<{ kind: 'chat' | 'copilot' | 'retrieval' | 'automation' | 'assistant'; size?: number; spin?: number }> = ({ kind, size = 64, spin = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ flex: 'none' }}>
    <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill={LIME_SOFT} />
    {kind === 'chat' && (
      <>
        <path d="M7 9.5h18v10H14l-4.5 4v-4H7z" {...ICON_STROKE} />
        <path d="M11 13.5h10M11 16.5h6" {...ICON_STROKE} />
      </>
    )}
    {kind === 'copilot' && (
      <>
        <path d="M9 6.5h10l4 4v15H9z" {...ICON_STROKE} />
        <path d="M12 14h8M12 17.5h8M12 21h5" {...ICON_STROKE} />
        <path d="M24.5 19.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill={LIME} stroke={GREEN} strokeWidth="0.8" />
      </>
    )}
    {kind === 'retrieval' && (
      <>
        <path d="M7 8h12v16H7z" {...ICON_STROKE} />
        <path d="M10 12h6M10 15h6" {...ICON_STROKE} />
        <circle cx="20.5" cy="19" r="4.2" {...ICON_STROKE} fill="#fff" />
        <path d="M23.6 22.1l3.4 3.4" {...ICON_STROKE} />
      </>
    )}
    {kind === 'automation' && (
      <g transform={`rotate(${spin} 16 16)`}>
        <path d="M23 16a7 7 0 01-12.4 4.5M9 16a7 7 0 0112.4-4.5" {...ICON_STROKE} />
        <path d="M21.6 7.6v4h-4M10.4 24.4v-4h4" {...ICON_STROKE} />
      </g>
    )}
    {kind === 'assistant' && (
      <>
        <rect x="8.5" y="11" width="15" height="12" rx="4" {...ICON_STROKE} />
        <path d="M16 7.5V11M13 16.5v1M19 16.5v1" {...ICON_STROKE} />
        <circle cx="16" cy="6.6" r="1.4" fill={LIME} />
        <path d="M13.5 20.2h5" {...ICON_STROKE} />
      </>
    )}
  </svg>
);

// ── Body ────────────────────────────────────────────────────────────────────
const OverFrameworkBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/OverFramework.mp3')} />}

      {/* 1 — Think in atoms: a vague blob breaks into small, workable atoms */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.15, { y: 14 })}>Getting practical</div>
        <div className="kit-h1" style={enter(t, 0.35, { dur: 0.9, y: 34 })}>
          Start thinking in <span className="kit-mark" style={markStyle(t, 4.8)}>atoms.</span>
        </div>
        <div style={{ position: 'relative', height: 420, marginTop: 50 }}>
          {(() => {
            const burst = prog(t, 10.3, 1.4, IN_OUT);
            const blobIn = prog(t, 5.5, 0.9, BACK);
            const blur = 9 * prog(t, 7.6, 0.6) * (1 - burst);
            return (
              <>
                {/* the vague blob */}
                <div
                  style={{
                    position: 'absolute',
                    left: 560,
                    top: 40,
                    width: 640,
                    height: 300,
                    borderRadius: '46% 54% 42% 58% / 55% 45% 55% 45%',
                    background: '#F1F1EC',
                    border: `3px dashed #C9C9C0`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: blobIn * (1 - burst),
                    transform: `scale(${(0.6 + 0.4 * blobIn) * (1 + burst * 0.3)}) rotate(${Math.sin(t * 1.3) * 2}deg)`,
                    filter: `blur(${blur}px)`,
                  }}
                >
                  <div className="kit-h3" style={{ color: MUTED, textAlign: 'center' }}>
                    Transformation
                    <br />
                    project
                  </div>
                </div>
                {/* atoms fly out to a tidy grid */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const col = i % 8;
                  const row = Math.floor(i / 8);
                  const tx = 40 + col * 222;
                  const ty = 20 + row * 130;
                  const sx = 880 + Math.cos(i * 2.4) * 80;
                  const sy = 190 + Math.sin(i * 2.4) * 50;
                  const p = prog(t, 10.4 + (i % 8) * 0.04 + row * 0.06, 1.2, IN_OUT);
                  const verbs = ['collect', 'extract', 'transform', 'structure', 'decide', 'communicate', 'follow up', 'draft'];
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        left: sx + (tx - sx) * p,
                        top: sy + (ty - sy) * p,
                        opacity: Math.min(1, burst * 3),
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                        width: 150,
                        marginLeft: -55,
                      }}
                    >
                      <Atom size={56} spin={t * 40 + i * 25} />
                      <div className="kit-ui" style={{ fontSize: 19, color: MUTED, fontWeight: 600, opacity: prog(t, 11.6 + i * 0.02, 0.5) }}>
                        {verbs[(i * 5 + row * 3) % 8]}
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()}
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 10, ...enter(t, 10.32, { y: 14 }) }}>
          From a vague project to <span style={{ color: INK, fontWeight: 600 }}>actual workflow redesign.</span>
        </p>
      </Scene>

      {/* 2 — O V E R */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 13.3, { y: 14 })}>The framework we use with executives</div>
        <div className="kit-h2" style={enter(t, 13.4, { dur: 0.8, y: 30 })}>
          The <span className="kit-mark" style={markStyle(t, 16.8)}>O.V.E.R</span> framework.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40, marginTop: 70 }}>
          {(
            [
              ['O', 'Outputs', 19.12, 'What you produce'],
              ['V', 'Verbs', 20.08, 'The steps inside'],
              ['E', 'Evaluate', 20.88, 'Who leads each step'],
              ['R', 'Route', 22.08, 'Which tool does it'],
            ] as const
          ).map(([letter, word, at, sub], i) => {
            const lit = prog(t, at, 0.5);
            return (
              <div key={letter} style={{ ...enter(t, 16.8 + i * 0.12, { y: 40, easing: BACK }) }}>
                <div
                  style={{
                    height: 300,
                    borderRadius: 26,
                    border: `3px solid ${lit > 0.5 ? GREEN : LINE}`,
                    background: lit > 0.5 ? LIME_SOFT : '#FAFAF7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `translateY(${-14 * lit}px)`,
                  }}
                >
                  <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 230, lineHeight: 1, color: lit > 0.5 ? GREEN : INK }}>{letter}</span>
                </div>
                <div className="kit-h3" style={{ marginTop: 26, ...enter(t, at, { y: 16 }) }}>{word}</div>
                <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 6, ...enter(t, at + 0.15, { y: 10 }) }}>{sub}</div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 3 — Outputs: not your role, your deliverables */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 24.08, { y: 14 })}>O · Outputs</div>
        <div className="kit-h2" style={enter(t, 24.2, { dur: 0.8, y: 30 })}>
          Write down what you <span className="kit-mark" style={markStyle(t, 34.24)}>produce.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '700px 1fr', gap: 90, marginTop: 56, alignItems: 'start' }}>
          {/* roles get struck out */}
          <div>
            <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.12em', color: MUTED, marginBottom: 20, ...enter(t, 26.0, { y: 8 }) }}>
              INSTEAD OF YOUR ROLE
            </div>
            {(
              [
                ['“I lead the commercial team”', 27.12],
                ['“I’m the CEO”', 28.84],
                ['“I’m the chief of staff”', 30.4],
              ] as const
            ).map(([q, at], i) => {
              const strike = prog(t, 32.08 + i * 0.15, 0.5, IN_OUT);
              return (
                <div key={q} style={{ marginBottom: 20, ...enter(t, at, { x: -30, y: 0 }) }}>
                  <div className="kit-pill" style={{ fontWeight: 500, fontSize: 32, position: 'relative', opacity: 1 - strike * 0.55 }}>
                    {q}
                    <span style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 4, background: RED, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
                  </div>
                </div>
              );
            })}
          </div>
          {/* monthly deliverables stack in */}
          <div className="kit-card" style={{ padding: '28px 32px', background: '#FBFBF8', ...enter(t, 32.4, { y: 30 }) }}>
            <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700, letterSpacing: '.12em', color: MUTED, marginBottom: 22 }}>
              <span>TANGIBLE DELIVERABLES</span>
              <span style={{ color: GREEN, ...enter(t, 35.2, { y: 0 }) }}>THIS MONTH</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {(
                [
                  ['Decision memos', 36.88, '×4'],
                  ['Hiring packets', 38.08, '×6'],
                  ['Meeting agendas', 39.32, '×12'],
                  ['…whatever it is', 40.48, ''],
                ] as const
              ).map(([name, at, n], i) => (
                <div
                  key={name}
                  className="kit-card kit-ui"
                  style={{
                    padding: '16px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    fontSize: 30,
                    fontWeight: 600,
                    borderStyle: i === 3 ? 'dashed' : 'solid',
                    color: i === 3 ? MUTED : INK,
                    ...enter(t, at, { y: 24, scale: 0.92, easing: BACK }),
                  }}
                >
                  <FileIcon size={36} accent={i < 3} /> {name}
                  <span style={{ marginLeft: 'auto', fontSize: 24, color: GREEN }}>{n}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="kit-body" style={{ marginTop: 44, ...enter(t, 42.0, { y: 14 }) }}>
          Outputs are <span className="kit-mark" style={markStyle(t, 43.84)}>far easier to redesign with AI</span> than a broad job description.
        </p>
      </Scene>

      {/* 4 — Verbs: an output splits into the verbs inside it */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 49.1, { y: 14 })}>V · Verbs</div>
        <div className="kit-h2" style={enter(t, 49.2, { dur: 0.8, y: 30 })}>
          Break each output into <span className="kit-mark" style={markStyle(t, 52.88)}>5 to 12 verbs.</span>
        </div>
        {(() => {
          const verbs: [string, number, Owner, number][] = [
            ['Collecting', 58.28, 'hybrid', 78.0],
            ['Extracting', 59.24, 'ai', 68.4],
            ['Transforming', 60.4, 'ai', 69.6],
            ['Structuring', 61.56, 'ai', 70.64],
            ['Deciding', 62.2, 'human', 74.72],
            ['Communicating', 63.36, 'ai', 71.2],
            ['Following up', 65.08, 'hybrid', 78.88],
          ];
          const W = 1760;
          const chipW = 232;
          const gap = (W - chipW * 7) / 6;
          const cx = (i: number) => i * (chipW + gap) + chipW / 2;
          return (
            <div style={{ position: 'relative', height: 520, marginTop: 30 }}>
              {/* source output */}
              <div
                className="kit-card kit-ui"
                style={{ position: 'absolute', left: W / 2 - 200, top: 10, width: 400, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, borderColor: GREEN, ...enter(t, 51.36, { y: 20, easing: BACK }) }}
              >
                <FileIcon size={40} accent /> Decision memo
              </div>
              <svg width={W} height={520} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                {verbs.map(([, at], i) => {
                  const p = prog(t, at - 0.3, 0.5, IN_OUT);
                  const x1 = W / 2;
                  const y1 = 92;
                  const x2 = cx(i);
                  const y2 = 214;
                  return (
                    <path
                      key={i}
                      d={`M${x1} ${y1} C ${x1} ${y1 + 70}, ${x2} ${y2 - 70}, ${x2} ${y2}`}
                      fill="none"
                      stroke={LINE}
                      strokeWidth={3}
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - p}
                    />
                  );
                })}
              </svg>
              {verbs.map(([v, at, owner, ownAt], i) => {
                const owned = t >= ownAt;
                return (
                  <div key={v} style={{ position: 'absolute', left: cx(i) - chipW / 2, top: 214, width: chipW, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                    <div style={{ ...enter(t, at, { y: 20, scale: 0.8, easing: BACK }) }}>
                      <VerbChip text={v} w={chipW} owner={owned ? owner : null} style={{ transform: `scale(${1 + 0.08 * (prog(t, ownAt, 0.25) - prog(t, ownAt + 0.25, 0.3))})` }} />
                    </div>
                    <div style={enter(t, ownAt + 0.1, { y: -10, scale: 0.7, easing: BACK })}>
                      <OwnerTag owner={owner} />
                    </div>
                  </div>
                );
              })}
              {/* summary line */}
              <div className="kit-ui" style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', gap: 50, fontSize: 28 }}>
                <span style={enter(t, 66.52, { y: 12 })}>
                  <b style={{ color: GREEN }}>AI</b> is strongest at extracting, transforming, structuring, communicating
                </span>
              </div>
              <div className="kit-ui" style={{ position: 'absolute', left: 0, right: 0, top: 466, display: 'flex', justifyContent: 'center', fontSize: 28 }}>
                <span style={enter(t, 72.92, { y: 12 })}>
                  <b>Humans</b> stay in the decisions, and work <b style={{ color: GREEN }}>hybrid</b> on collecting and following up
                </span>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 5 — Evaluate: the verbs drop into three bins */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={enter(t, 81.12, { y: 14 })}>E · Evaluate</div>
        <div className="kit-h2" style={enter(t, 81.3, { dur: 0.8, y: 30 })}>
          Set the <span className="kit-mark" style={markStyle(t, 84.32)}>human-AI split.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, marginTop: 60 }}>
          {(
            [
              ['ai', 89.2, ['Extracting', 'Transforming', 'Structuring', 'Communicating'], 'AI leads, you check'],
              ['human', 90.4, ['Deciding'], 'You lead, AI supports'],
              ['hybrid', 91.6, ['Collecting', 'Following up'], 'AI drafts, you steer'],
            ] as const
          ).map(([owner, at, items, sub]) => {
            const o = OWNER[owner];
            return (
              <div
                key={owner}
                className="kit-card"
                style={{ minHeight: 470, padding: '28px 30px', borderStyle: o.dashed ? 'dashed' : 'solid', borderColor: o.border, borderWidth: 3, background: owner === 'human' ? '#F4F4F2' : owner === 'ai' ? '#F6FDEE' : '#fff', ...enter(t, at, { y: 40, easing: BACK }) }}
              >
                <OwnerTag owner={owner} size={20} />
                <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 16, marginBottom: 26 }}>{sub}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {items.map((v, j) => (
                    <div key={v} style={enter(t, at + 0.35 + j * 0.12, { y: -60, easing: BACK, dur: 0.6 })}>
                      <VerbChip text={v} owner={owner} style={{ textAlign: 'left', padding: '14px 20px' }} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 6 — Rule of thumb: two tests, two stamps */}
      <Scene t={t} index={5}>
        <div className="kit-label" style={enter(t, 92.88, { y: 14 })}>E · Evaluate</div>
        <div className="kit-h2" style={enter(t, 93.0, { dur: 0.8, y: 30 })}>The rule of thumb.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 50, marginTop: 56 }}>
          {(
            [
              {
                head: 'If you can…',
                at: 94.08,
                items: [
                  ['Review it quickly', 94.48],
                  ['Reverse mistakes cheaply', 95.88],
                ],
                owner: 'ai' as Owner,
                stamp: 98.0,
              },
              {
                head: 'If it relies on…',
                at: 99.44,
                items: [
                  ['Tacit knowledge', 100.56],
                  ['Politics', 101.88],
                  ['Internal context', 102.84],
                  ['Real accountability', 104.64],
                ],
                owner: 'human' as Owner,
                stamp: 106.48,
              },
            ] as const
          ).map((col) => (
            <div key={col.head} className="kit-card" style={{ padding: '32px 36px', minHeight: 500, position: 'relative', ...enter(t, col.at, { y: 30 }) }}>
              <div className="kit-h3" style={{ marginBottom: 26 }}>{col.head}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {col.items.map(([txt, at]) => (
                  <div key={txt} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, ...enter(t, at, { x: -24, y: 0 }) }}>
                    {col.owner === 'ai' ? <Check size={36} /> : <span style={{ width: 36, height: 36, borderRadius: 18, background: DARK, flex: 'none', display: 'inline-block' }} />}
                    {txt}
                  </div>
                ))}
              </div>
              {/* stamp */}
              <div
                style={{
                  position: 'absolute',
                  right: 36,
                  bottom: 34,
                  opacity: prog(t, col.stamp, 0.3),
                  transform: `rotate(-6deg) scale(${1.8 - 0.8 * prog(t, col.stamp, 0.4, BACK)})`,
                }}
              >
                <span
                  className="kit-ui"
                  style={{
                    display: 'inline-block',
                    padding: '14px 30px',
                    border: `5px solid ${col.owner === 'ai' ? GREEN : DARK}`,
                    color: col.owner === 'ai' ? GREEN : DARK,
                    borderRadius: 14,
                    fontWeight: 800,
                    fontSize: 46,
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                    background: col.owner === 'ai' ? '#F6FDEE' : '#F4F4F2',
                  }}
                >
                  {col.owner === 'ai' ? 'AI-first' : 'Always human-first'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 7 — Most steps are hybrid: AI drafts, you steer */}
      <Scene t={t} index={6}>
        <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 108.08, { y: 14 })}>In practice</div>
            <div className="kit-h2" style={enter(t, 108.2, { dur: 0.8, y: 30 })}>
              Most steps are <span className="kit-mark" style={markStyle(t, 109.88)}>hybrid.</span>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 40 }}>
              <span className="kit-tag" style={enter(t, 110.96, { y: 0, scale: 0.6, easing: BACK })}>1 · AI drafts</span>
              <span className="kit-tag" style={{ background: DARK, color: '#fff', ...enter(t, 112.8, { y: 0, scale: 0.6, easing: BACK }) }}>2 · You steer</span>
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '30px 36px', background: '#FBFBF8', position: 'relative', ...enter(t, 108.6, { y: 30 }) }}>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.12em', color: MUTED, marginBottom: 18 }}>DRAFT</div>
            {(() => {
              const lines = ['Launch prep is on track for the end of the month.', 'Hiring is moving slowly in two teams.', 'Budget review has moved to Friday.'];
              const steer = prog(t, 112.96, 0.6, IN_OUT);
              return (
                <div style={{ fontSize: 30, lineHeight: 1.7 }}>
                  <div>{typed(t, 111.36, lines[0], 0.6)}</div>
                  <div style={{ position: 'relative' }}>
                    <span style={{ opacity: 1 - steer * 0.45 }}>{typed(t, 111.8, lines[1], 0.5)}</span>
                    <span style={{ position: 'absolute', left: 0, top: '52%', height: 3, width: `${steer * 82}%`, background: RED }} />
                  </div>
                  <div style={{ color: GREEN, fontWeight: 600, ...enter(t, 113.4, { y: 0, x: -14, dur: 0.5 }) }}>→ Two hiring decisions need your sign-off.</div>
                  <div>{typed(t, 112.2, lines[2], 0.5)}</div>
                </div>
              );
            })()}
            {/* steering cursor */}
            <svg
              width={40}
              height={40}
              viewBox="0 0 24 24"
              style={{ position: 'absolute', left: 420 + 120 * prog(t, 112.7, 0.6, IN_OUT), top: 150 - 40 * prog(t, 112.7, 0.6, IN_OUT), opacity: prog(t, 112.5, 0.3) }}
            >
              <path d="M4 2l15 9-6.5 1.6L9 19z" fill={DARK} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </Scene>

      {/* 8 — Route: one atom, many sockets */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 115.12, { y: 14 })}>R · Route</div>
        <div className="kit-h2" style={enter(t, 115.25, { dur: 0.8, y: 30 })}>
          Match each step to the right <span className="kit-mark" style={markStyle(t, 119.04)}>AI form factor.</span>
        </div>
        {(() => {
          const sockets = ['Chat-based AI', 'Embedded copilots', 'Retrieval tools', 'Automation', 'Custom assistants'];
          const pick = 0;
          const route = prog(t, 123.12, 0.9, IN_OUT);
          const H = 470;
          const sy = (i: number) => 30 + i * 88;
          return (
            <div style={{ position: 'relative', height: H, marginTop: 50 }}>
              <div style={{ position: 'absolute', left: 0, top: 170, ...enter(t, 117.36, { x: -40, y: 0 }) }}>
                <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 26px', borderColor: GREEN, background: LIME_SOFT, fontSize: 30, fontWeight: 600, transform: `scale(${1 + 0.06 * Math.sin(Math.max(0, t - 121) * 6) * (t > 121 && t < 122.6 ? 1 : 0)})` }}>
                  <Atom size={46} spin={t * 40} /> Extract highlights
                </div>
                <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 12, ...enter(t, 121.2, { y: 8 }) }}>Know the atom first</div>
              </div>
              <svg width={1760} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                {sockets.map((_, i) => (
                  <path key={i} d={`M420 207 C 760 207, 900 ${sy(i) + 37}, 1180 ${sy(i) + 37}`} fill="none" stroke={LINE} strokeWidth={3} strokeDasharray="8 10" opacity={prog(t, 117.8 + i * 0.1, 0.4)} />
                ))}
                <path d={`M420 207 C 760 207, 900 ${sy(pick) + 37}, 1180 ${sy(pick) + 37}`} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} />
              </svg>
              {sockets.map((s, i) => {
                const lit = i === pick && route > 0.95;
                return (
                  <div
                    key={s}
                    className="kit-card kit-ui"
                    style={{ position: 'absolute', left: 1180, top: sy(i), width: 580, height: 74, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 27, fontWeight: 600, borderColor: lit ? GREEN : LINE, background: lit ? LIME_SOFT : '#fff', color: lit || route < 0.05 ? INK : '#9A9A9A', ...enter(t, 117.8 + i * 0.1, { x: 30, y: 0 }) }}
                  >
                    <span style={{ width: 16, height: 16, borderRadius: 8, background: lit ? LIME : LINE }} /> {s}
                    {lit && <Check size={30} />}
                  </div>
                );
              })}
            </div>
          );
        })()}
        <p className="kit-body" style={{ marginTop: 6, ...enter(t, 120.96, { y: 12 }) }}>
          Once you know the atom, the routing becomes <span className="kit-mark" style={markStyle(t, 124.8)}>quite obvious.</span>
          <span className="kit-muted" style={{ fontSize: 26, marginLeft: 20, ...enter(t, 126.0, { y: 0 }) }}>Tools covered in the next lessons.</span>
        </p>
      </Scene>

      {/* 9 — The tools: five form factors */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 130.95, { y: 14 })}>R · Route</div>
        <div className="kit-h2" style={enter(t, 131.05, { dur: 0.8, y: 30 })}>Five AI form factors.</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 22, marginTop: 50 }}>
          {(
            [
              { kind: 'chat', name: 'Chat-based AI', at: 131.1, from: 130.9, to: 139.2, sub: 'Your core AI platform', subAt: 136.08, tags: [['Thinking', 131.28], ['Drafting', 132.0], ['Rewriting', 132.72], ['Outlining', 133.48]] },
              { kind: 'copilot', name: 'Embedded copilots', at: 139.28, from: 139.2, to: 146.35, sub: 'When the work already lives there', subAt: 144.16, tags: [['Gmail', 140.48], ['Docs', 141.44], ['PowerPoint', 142.04], ['Sheets', 142.72]] },
              { kind: 'retrieval', name: 'Retrieval tools', at: 146.4, from: 146.35, to: 151.85, sub: 'Quickly get inputs', subAt: 150.0, tags: [['Gemini notebooks', 147.68]] },
              { kind: 'automation', name: 'Automation', at: 151.92, from: 151.85, to: 155.0, sub: 'Repeatable routing', subAt: 153.44, tags: [] },
              { kind: 'assistant', name: 'Custom assistants', at: 155.2, from: 155.0, to: 166, sub: 'A consistent operator for workflows that repeat', subAt: 158.72, tags: [['Rules', 161.92], ['Templates', 162.92], ['Fixed tone', 163.6]] },
            ] as const
          ).map((c) => {
            const active = t >= c.from && t < c.to;
            return (
              <div
                key={c.name}
                className="kit-card"
                style={{
                  minHeight: 560,
                  padding: '28px 24px',
                  borderColor: active ? GREEN : LINE,
                  borderWidth: 3,
                  background: active ? '#F6FDEE' : '#fff',
                  transform: `translateY(${active ? -12 : 0}px)`,
                  ...{ opacity: enter(t, c.at, { y: 40 }).opacity },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div style={enter(t, c.at, { y: 0, scale: 0.6, easing: BACK })}>
                  <ToolIcon kind={c.kind} size={78} spin={c.kind === 'automation' ? Math.max(0, t - 151.9) * 90 : 0} />
                </div>
                <div className="kit-h3" style={{ fontSize: 36 }}>{c.name}</div>
                <div className="kit-ui" style={{ fontSize: 23, color: MUTED, minHeight: 64, ...enter(t, c.subAt, { y: 8 }) }}>{c.sub}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {c.tags.map(([tag, at]) => (
                    <span key={tag} className="kit-ui" style={{ padding: '8px 16px', borderRadius: 999, border: `2px solid ${LINE}`, background: '#fff', fontSize: 21, fontWeight: 600, ...enter(t, at, { y: 0, scale: 0.6, easing: BACK }) }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 10 — Example: the weekly leadership update pipeline (three phases) */}
      <Scene t={t} index={9}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div className="kit-label" style={enter(t, 165.85, { y: 14 })}>Example</div>
            <div className="kit-h2" style={enter(t, 166.0, { dur: 0.8, y: 30 })}>
              The <span className="kit-mark" style={markStyle(t, 169.04)}>weekly leadership update.</span>
            </div>
          </div>
          <span className="kit-tag" style={{ fontSize: 22, padding: '10px 22px', marginBottom: 14, ...enter(t, 173.6, { y: 0, scale: 0.6, easing: BACK }) }}>A classic GED-RT task</span>
        </div>
        {(() => {
          const atoms: [string, string, number, Owner | null, number][] = [
            ['Collect', 'updates', 178.32, null, 0],
            ['Extract', 'highlights', 179.76, 'ai', 188.32],
            ['Structure', 'a narrative', 181.2, 'ai', 189.4],
            ['Draft', 'the message', 182.48, 'ai', 190.0],
            ['Edit', 'for tone', 184.08, null, 0],
          ];
          const W = 1760;
          const nodeW = 300;
          const gap = (W - nodeW * 5) / 4;
          const nx = (i: number) => i * (nodeW + gap);
          const phaseB = prog(t, 186.48, 0.5) * (1 - prog(t, 199.7, 0.4));
          const phaseC = prog(t, 199.96, 0.5);
          return (
            <div style={{ position: 'relative', height: 620, marginTop: 40 }}>
              {/* connector line */}
              <svg width={W} height={200} style={{ position: 'absolute', left: 0, top: 0 }}>
                {atoms.slice(1).map(([, , at], i) => (
                  <line key={i} x1={nx(i) + nodeW} y1={82} x2={nx(i) + nodeW + gap * prog(t, at - 0.35, 0.35)} y2={82} stroke={GREEN} strokeWidth={4} strokeLinecap="round" />
                ))}
              </svg>
              {atoms.map(([verb, obj, at, owner, ownAt], i) => {
                const owned = owner && t >= ownAt;
                return (
                  <div key={verb} style={{ position: 'absolute', left: nx(i), top: 0, width: nodeW }}>
                    <div
                      className="kit-card kit-ui"
                      style={{
                        height: 164,
                        padding: '20px 24px',
                        borderColor: owned ? GREEN : LINE,
                        background: owned ? LIME_SOFT : '#fff',
                        ...enter(t, at, { y: 24, scale: 0.85, easing: BACK }),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 18, fontWeight: 700, color: MUTED, letterSpacing: '.1em' }}>STEP {i + 1}</span>
                        <Atom size={34} spin={t * 30 + i * 40} />
                      </div>
                      <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 44, marginTop: 10, letterSpacing: '-0.03em' }}>{verb}</div>
                      <div style={{ fontSize: 24, color: MUTED }}>{obj}</div>
                    </div>
                    {owner && (
                      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', ...enter(t, ownAt + 0.1, { y: -10, scale: 0.7, easing: BACK }) }}>
                        <OwnerTag owner="ai" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* phase B: where you come in */}
              <div style={{ position: 'absolute', left: 0, right: 0, top: 260, opacity: phaseB, display: phaseB > 0.01 ? 'block' : 'none' }}>
                <div className="kit-card" style={{ padding: '30px 36px', background: '#F4F4F2', borderColor: DARK, borderWidth: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 26 }}>
                    <OwnerTag owner="human" size={20} />
                    <span className="kit-h3" style={{ ...enter(t, 191.28, { y: 10 }) }}>Where you come in</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
                    {(
                      [
                        ['What to include', 193.68, <Check key="c" size={34} />],
                        ['What to omit', 194.88, <Cross key="x" size={34} />],
                        ['What to escalate', 196.2, <span key="e" style={{ width: 34, height: 34, borderRadius: 17, background: DARK, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800 }}>↑</span>],
                        ['Who to assign', 197.84, <span key="a" style={{ width: 34, height: 34, borderRadius: 17, background: GREEN, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800 }}>@</span>],
                      ] as const
                    ).map(([txt, at, icon]) => (
                      <div key={txt as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '22px 22px', fontSize: 28, fontWeight: 600, ...enter(t, at as number, { y: 24, easing: BACK }) }}>
                        {icon}
                        {txt as string}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* phase C: route each step to a tool */}
              <div style={{ position: 'absolute', left: 0, right: 0, top: 268, opacity: phaseC, display: phaseC > 0.01 ? 'block' : 'none' }}>
                {(
                  [
                    ['chat', 'Chat-based AI', 'for synthesis', nx(1), nx(3) + nodeW, 200.64, false],
                    ['copilot', 'Embedded copilots', 'for formatting', nx(4), nx(4) + nodeW, 203.2, true],
                  ] as const
                ).map(([kind, name, what, x1, x2, at, right]) => (
                  <div key={name} style={{ position: 'absolute', left: x1, width: x2 - x1, top: 0, ...enter(t, at, { y: -30, easing: BACK }) }}>
                    <div style={{ height: 30, borderLeft: `3px solid ${GREEN}`, borderRight: `3px solid ${GREEN}`, borderBottom: `3px solid ${GREEN}`, borderRadius: '0 0 14px 14px' }} />
                    <div className="kit-card kit-ui" style={{ margin: right ? '18px 0 0 auto' : '18px auto 0', width: 'fit-content', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px', borderColor: GREEN, fontSize: 28, fontWeight: 600, ...(right ? { position: 'absolute', right: 0, top: 30 } : {}) }}>
                      <ToolIcon kind={kind} size={52} /> {name} <span style={{ color: MUTED, fontWeight: 400 }}>{what}</span>
                    </div>
                  </div>
                ))}
                <div style={{ position: 'absolute', left: 0, right: 0, top: 190, ...enter(t, 206.08, { y: 20 }) }}>
                  <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '20px 28px', borderStyle: 'dashed', borderColor: GREEN, borderWidth: 3, fontSize: 28, fontWeight: 600, justifyContent: 'center' }}>
                    <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.12em', color: MUTED }}>OPTIONAL</span>
                    <ToolIcon kind="assistant" size={52} /> A custom assistant <span style={{ color: MUTED, fontWeight: 400 }}>that always runs the standard process</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 11 — Closing: never broad, always a narrow job */}
      <Scene t={t} index={10} padStyle={{ opacity: 1 - prog(t, 223.7, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 211.6, { y: 14 })}>The point</div>
        <div className="kit-h1" style={enter(t, 211.7, { dur: 0.8, y: 30 })}>
          Never implement AI{' '}
          <span style={{ position: 'relative' }}>
            broadly.
            <span style={{ position: 'absolute', left: 0, top: '55%', height: 6, background: RED, width: `${prog(t, 214.08, 0.6, IN_OUT) * 100}%` }} />
          </span>
        </div>
        <div className="kit-h1" style={{ marginTop: 10, ...enter(t, 215.16, { dur: 0.8, y: 30 }) }}>
          Assign it a <span className="kit-mark" style={markStyle(t, 217.52)}>very narrow job.</span>
        </div>
        {/* broad spray condenses into a narrow beam */}
        <div style={{ position: 'relative', height: 300, marginTop: 70 }}>
          {Array.from({ length: 36 }).map((_, i) => {
            const narrow = prog(t, 216.0, 1.2, IN_OUT);
            const spreadX = 40 + (i % 12) * 150 + (Math.floor(i / 12) % 2) * 60;
            const spreadY = 30 + Math.floor(i / 12) * 100 + Math.sin(i) * 20;
            const tx = 760 + (i % 6) * 6;
            const ty = 140 + (i % 3) * 6;
            const op = prog(t, 212.4 + (i % 12) * 0.05, 0.5) * (1 - prog(t, 217.0, 0.4));
            return (
              <div key={i} style={{ position: 'absolute', left: spreadX + (tx - spreadX) * narrow, top: spreadY + (ty - spreadY) * narrow, width: 18, height: 18, borderRadius: 9, background: LIME, opacity: op }} />
            );
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
            {(
              [
                ['Clear inputs', 218.8, 'in'],
                ['AI · one narrow job', 217.2, 'job'],
                ['A defined output', 220.08, 'out'],
                ['Explicit review gate', 221.36, 'gate'],
              ] as const
            ).map(([txt, at, k], i) => (
              <React.Fragment key={k}>
                {i > 0 && (
                  <svg width={60} height={30} style={{ flex: 'none', opacity: prog(t, at - 0.2, 0.3) }}>
                    <path d="M4 15h44M38 6l12 9-12 9" fill="none" stroke={GREEN} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <div
                  className="kit-card kit-ui"
                  style={{
                    padding: '28px 30px',
                    fontSize: 31,
                    whiteSpace: 'nowrap',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    borderColor: k === 'job' ? GREEN : k === 'gate' ? DARK : LINE,
                    background: k === 'job' ? LIME_SOFT : k === 'gate' ? '#F4F4F2' : '#fff',
                    ...enter(t, at, { y: 24, scale: 0.85, easing: BACK }),
                  }}
                >
                  {k === 'job' && <Atom size={42} spin={t * 40} />}
                  {k === 'gate' && (
                    <svg width={38} height={38} viewBox="0 0 24 24">
                      <path d="M3 21V5M21 21V5" stroke={DARK} strokeWidth="2.4" strokeLinecap="round" />
                      <path d="M3 9h18" stroke={DARK} strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${-30 * (1 - prog(t, 221.9, 0.6, BACK))} 3 9)`} />
                    </svg>
                  )}
                  {txt}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (a browser preview can play it outside the player).
export const OverFramework: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={OVER_FRAMEWORK_TITLE_FRAMES}>
      <TitleCardGreen label="WORKFLOW REDESIGN" title="Atomic Assistants and O.V.E.R Framework" />
    </Sequence>
    <Sequence from={OVER_FRAMEWORK_TITLE_FRAMES}>
      <OverFrameworkBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
