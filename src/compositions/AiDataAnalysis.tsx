import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  Arrow,
  BACK,
  Check,
  Composer,
  Cross,
  FileIcon,
  FolderIcon,
  GREEN,
  INK,
  IN_OUT,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  RED,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// AI for Data Analysis — animated concept video (Lead with AI), built with the demo kit (src/kit).
// VO: audio/ai-data-analysis.mp3 (Daan, ElevenLabs eleven_v4, one take, 285.92s of speech). Every cue is in
// SECONDS of the VO, from the Scribe word timestamps in src/data/ai-data-analysis.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
//  #  scene                               VO cue
//  1  AI works with your data             0.00   "AI tools have become remarkably capable…"
//  2  Your analyst assistant              15.04  "Think of AI as your analyst assistant."
//  3  How AI fits (3 ways)                26.08  "So how does AI fit into your data workflow?"
//  4  Five practical ways                 70.24  "Let's look at five practical ways…"
//  5  1 Insights                          75.36  "One. Summarizing data and finding insights."
//  6  1 Follow-up questions               88.27  "Then go further."
//  7  2 Formulas: generate + explain      101.04 "Two. Generating and explaining formulas."
//  8  3 Build + edit spreadsheets         121.60 "Three. Building and editing spreadsheets."
//  9  3 Model scenarios                   138.00 "For more advanced analysis…"
//  10 4 Charts + pivot tables             146.72 "Four. Creating charts and pivot tables."
//  11 4 Recommend + interpret             162.37 "You can also ask AI to recommend…"
//  12 5 Repetitive tasks                  168.64 "Five. Streamlining repetitive tasks."
//  13 5 Skills + agentic workflows        186.80 "For recurring work, reusable Skills…"
//  14 What to watch out for               205.88 "Now, what should you watch out for?"
//  15 Data quality                        216.72 "First, data quality."
//  16 Accuracy                            231.20 "Second, accuracy."
//  17 Control                             245.90 "Third, control."
//  18 From tasks to workflows             263.32 "As AI becomes part of how we work…"
//  19 Delegate / verify / judge           273.04 "The key is knowing what to delegate…"
//  20 You remain responsible              279.60 "Because you remain responsible…"

export const AI_DATA_ANALYSIS_DURATION_S = 288.0;
export const AI_DATA_ANALYSIS_TITLE_FRAMES = 90;

const WORD_STARTS = [
  0, 15.04, 26.08, 70.24, 75.36, 88.27, 101.04, 121.6, 138.0, 146.72, 162.37, 168.64, 186.8, 205.88, 216.72, 231.2,
  245.9, 263.32, 273.04, 279.6,
];
// Scenes crossfade in just before the first word is spoken
const STARTS = WORD_STARTS.map((s) => (s === 0 ? 0 : s - 0.4));
export const AI_DATA_ANALYSIS_SCENES: [number, string][] = [
  'AI works with your data',
  'Your analyst assistant',
  'How AI fits: three ways',
  'Five practical ways',
  '1 · Insights',
  '1 · Follow-up questions',
  '2 · Formulas',
  '3 · Build and edit',
  '3 · Model scenarios',
  '4 · Charts and pivots',
  '4 · Recommend and interpret',
  '5 · Repetitive tasks',
  '5 · Skills and agents',
  'What to watch out for',
  'Data quality',
  'Accuracy',
  'Control',
  'From tasks to workflows',
  'Delegate, verify, judge',
  'You remain responsible',
].map((name, i) => [STARTS[i], name]);

const Scene = makeScene(STARTS, 0.5);
const AMBER = '#B45309';
const BLUE = '#2F6FD6';
const SOFT_RED = '#FDE6DC';
const SERIF = 'IBM Plex Serif';

// ── Building blocks ─────────────────────────────────────────────────────────

const Sparkle: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M12 1.5l2.3 7.2 7.2 2.3-7.2 2.3-2.3 7.2-2.3-7.2L2.5 11l7.2-2.3z" fill={color} />
    <circle cx="20" cy="4" r="1.8" fill={color} />
  </svg>
);

const SheetIcon: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <rect x="3" y="3" width="18" height="18" rx="3" fill={LIME_SOFT} stroke={GREEN} strokeWidth="1.5" />
    <path d="M3 9h18M3 15h18M10 3v18" stroke={GREEN} strokeWidth="1.5" />
  </svg>
);

const Pill: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; on?: boolean }> = ({ style, children, on }) => (
  <div className="kit-pill" style={{ fontSize: 26, padding: '12px 24px', ...(on ? { background: LIME_SOFT, borderColor: GREEN } : {}), ...style }}>
    {children}
  </div>
);

const Tag: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; tone?: 'lime' | 'red' | 'ink' | 'amber' }> = ({ style, children, tone = 'lime' }) => {
  const tones = { lime: [LIME_SOFT, INK], red: [SOFT_RED, RED], ink: [INK, '#fff'], amber: ['#FDF0D5', AMBER] } as const;
  return (
    <span className="kit-tag" style={{ background: tones[tone][0], color: tones[tone][1], whiteSpace: 'nowrap', ...style }}>
      {children}
    </span>
  );
};

// A spreadsheet built from divs so rows can move (restructure, sort) with transforms.
type SheetProps = {
  name?: string;
  cols: React.ReactNode[];
  widths: number[];
  rows: React.ReactNode[][];
  formula?: React.ReactNode;
  rowH?: number;
  fs?: number;
  cellStyle?: (r: number, c: number) => React.CSSProperties | undefined;
  rowStyle?: (r: number) => React.CSSProperties | undefined;
  headStyle?: (c: number) => React.CSSProperties | undefined;
  tabs?: React.ReactNode;
  rowNum?: (r: number) => number;
  footer?: React.ReactNode;
  style?: React.CSSProperties;
};
const Sheet: React.FC<SheetProps> = ({ name, cols, widths, rows, formula, rowH = 56, fs = 24, cellStyle, rowStyle, headStyle, tabs, rowNum, footer, style }) => {
  const cell = (w: number, extra?: React.CSSProperties): React.CSSProperties => ({
    width: w,
    flex: 'none',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '0 14px',
    boxSizing: 'border-box',
    borderRight: `1px solid ${LINE}`,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    ...extra,
  });
  return (
    <div className="kit-card kit-ui" style={{ overflow: 'hidden', background: '#fff', boxShadow: '0 18px 50px rgba(0,0,0,.08)', width: 'fit-content', ...style }}>
      {name !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: `2px solid ${LINE}`, background: '#FAFAF7' }}>
          {['#E8E8E3', '#E8E8E3', '#E8E8E3'].map((c, i) => (
            <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
          ))}
          <SheetIcon size={24} />
          <span style={{ fontWeight: 600, fontSize: 21 }}>{name}</span>
        </div>
      )}
      {formula !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', height: 50, borderBottom: `2px solid ${LINE}` }}>
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', color: MUTED, fontSize: 24 }}>fx</span>
          <span className="kit-mono" style={{ fontSize: 21 }}>{formula}</span>
        </div>
      )}
      <div style={{ display: 'flex', height: 46, background: '#F4F5F0', borderBottom: `2px solid ${LINE}`, fontSize: fs - 4, fontWeight: 600, color: MUTED }}>
        <div style={cell(52, { justifyContent: 'center', padding: 0 })} />
        {cols.map((c, i) => (
          <div key={i} style={cell(widths[i], headStyle?.(i))}>
            {c}
          </div>
        ))}
      </div>
      <div style={{ position: 'relative', height: rows.length * rowH }}>
        {rows.map((row, r) => (
          <div key={r} style={{ position: 'absolute', left: 0, top: r * rowH, height: rowH, display: 'flex', fontSize: fs, borderBottom: `1px solid ${LINE}`, background: '#fff', ...rowStyle?.(r) }}>
            <div style={cell(52, { justifyContent: 'center', padding: 0, color: '#A0A0A0', fontSize: fs - 6, background: '#F9F9F6' })}>{rowNum ? rowNum(r) : r + 1}</div>
            {row.map((v, c) => (
              <div key={c} style={cell(widths[c], cellStyle?.(r, c))}>
                {v}
              </div>
            ))}
          </div>
        ))}
      </div>
      {footer}
      {tabs && <div style={{ display: 'flex', gap: 6, padding: '10px 12px', borderTop: `2px solid ${LINE}`, background: '#FAFAF7', minHeight: 52, boxSizing: 'border-box' }}>{tabs}</div>}
    </div>
  );
};

const Bars: React.FC<{ vals: number[]; labels: string[]; t: number; at: number; w: number; h: number; hi?: number; color?: string; fs?: number }> = ({ vals, labels, t, at, w, h, hi = -1, color = '#C9CFC0', fs = 20 }) => {
  const max = Math.max(...vals);
  const bw = w / vals.length;
  return (
    <div style={{ width: w, height: h, display: 'flex', alignItems: 'flex-end', borderBottom: `2px solid ${LINE}` }}>
      {vals.map((v, i) => {
        const p = prog(t, at + i * 0.1, 0.7, BACK);
        return (
          <div key={i} style={{ width: bw, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <div className="kit-ui" style={{ fontSize: fs - 2, color: MUTED, marginBottom: 6, opacity: p }}>{labels[i]}</div>
            <div style={{ width: bw * 0.62, height: (h - 34) * (v / max) * p, background: i === hi ? LIME : color, borderRadius: '8px 8px 0 0' }} />
          </div>
        );
      })}
    </div>
  );
};

// Polyline with a left-to-right reveal (clip), for trend and scenario lines.
const Line: React.FC<{ id: string; pts: number[]; w: number; h: number; min: number; max: number; p: number; color: string; width?: number; dash?: string }> = ({ id, pts, w, h, min, max, p, color, width = 6, dash }) => {
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * w},${h - ((v - min) / (max - min)) * h}`).join(' ');
  return (
    <g>
      <clipPath id={id}>
        <rect x={-10} y={-20} width={(w + 20) * p} height={h + 40} />
      </clipPath>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} clipPath={`url(#${id})`} />
    </g>
  );
};

const WayHead: React.FC<{ t: number; at: number; n: number; children: React.ReactNode; label?: string }> = ({ t, at, n, children, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
    <div style={{ width: 112, height: 112, flex: 'none', borderRadius: 28, background: LIME, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: SERIF, fontSize: 70, ...enter(t, at, { scale: 0.5, y: 0, easing: BACK }) }}>{n}</div>
    <div>
      <div className="kit-label" style={{ margin: '0 0 8px', ...enter(t, at + 0.1, { y: 10 }) }}>{label ?? `Way ${n} of 5`}</div>
      <div className="kit-h2" style={{ fontSize: 64, ...enter(t, at + 0.2, { dur: 0.8, y: 24 }) }}>{children}</div>
    </div>
  </div>
);

const Bubble: React.FC<{ me?: boolean; style?: React.CSSProperties; children: React.ReactNode; fs?: number }> = ({ me, style, children, fs = 24 }) => (
  <div
    className="kit-ui"
    style={{
      alignSelf: me ? 'flex-end' : 'flex-start',
      maxWidth: '86%',
      padding: '14px 20px',
      borderRadius: 18,
      fontSize: fs,
      lineHeight: 1.35,
      background: me ? '#F1F2EC' : '#fff',
      border: me ? 'none' : `2px solid ${LINE}`,
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      ...style,
    }}
  >
    {!me && <Sparkle size={24} />}
    <div>{children}</div>
  </div>
);

const Switch: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 64, height: 36, borderRadius: 18, background: interpolate(on, [0, 1], [0, 1]) > 0.5 ? LIME : '#D6D6D6', position: 'relative', flex: 'none' }}>
    <div style={{ position: 'absolute', top: 4, left: 4 + on * 28, width: 28, height: 28, borderRadius: 14, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.25)' }} />
  </div>
);

const Warn: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M12 2.5L22.5 21h-21z" fill={AMBER} strokeLinejoin="round" />
    <rect x="11" y="9" width="2" height="6" rx="1" fill="#fff" />
    <circle cx="12" cy="17.6" r="1.2" fill="#fff" />
  </svg>
);

const fmtK = (v: number) => `$${Math.round(v).toLocaleString('en-US')}k`;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ── Data ────────────────────────────────────────────────────────────────────
const REGIONS: [string, number, number, number][] = [
  ['North', 412, 438, 471],
  ['South', 388, 379, 392],
  ['East', 455, 501, 563],
  ['West', 520, 548, 611],
  ['Central', 301, 296, 288],
];

// ── Body ────────────────────────────────────────────────────────────────────
const AiDataAnalysisBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-data-analysis.mp3')} />}

      {/* 1 — AI works with your data */}
      <Scene t={t} index={0}>
        <div style={{ display: 'grid', gridTemplateColumns: '700px 1fr', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>AI for data analysis</div>
            <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
              AI now works <span className="kit-mark" style={markStyle(t, 2.6)}>with your data.</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 60 }}>
              {(
                [
                  ['Analyze datasets', 4.56],
                  ['Generate formulas', 6.12],
                  ['Build spreadsheets', 7.4],
                  ['Complex analysis', 9.36],
                ] as const
              ).map(([label, at]) => (
                <div key={label} style={enter(t, at, { y: 20, easing: BACK })}>
                  <Pill style={{ width: '100%', justifyContent: 'flex-start', boxSizing: 'border-box' }} on={t >= at}>
                    <Check size={28} /> {label}
                  </Pill>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative', height: 760 }}>
            <div style={{ position: 'absolute', left: 0, top: 30, ...enter(t, 0.6, { y: 40, dur: 0.9 }) }}>
              <Sheet
                name="q3-sales.xlsx"
                formula={t >= 6.12 ? typed(t, 6.12, '=(D2-B2)/B2', 0.6) : ''}
                cols={['Region', 'Q1', 'Q2', 'Q3', 'Growth']}
                widths={[190, 150, 150, 150, 160]}
                rowH={62}
                rows={REGIONS.map(([r, a, b, c], i) => {
                  const g = Math.round(((c - a) / a) * 100);
                  return [
                    <b key="r" style={{ fontWeight: 600 }}>{r}</b>,
                    a,
                    b,
                    c,
                    <span key="g" style={{ color: g < 0 ? RED : GREEN, fontWeight: 600, opacity: prog(t, 6.4 + i * 0.15, 0.4) }}>
                      {g > 0 ? '+' : ''}
                      {g}%
                    </span>,
                  ];
                })}
                rowStyle={(r) => ({ opacity: prog(t, 0.9 + r * 0.12, 0.4) })}
                headStyle={() => (t >= 7.4 ? { background: GREEN, color: '#fff' } : undefined)}
                cellStyle={(r, c) => (c === 4 && t >= 6.4 + r * 0.15 && t < 7.6 + r * 0.15 ? { background: LIME_SOFT } : undefined)}
              />
            </div>
            <div style={{ position: 'absolute', right: 0, bottom: 20, ...enter(t, 11.5, { y: 30 }) }}>
              <Composer w={640} text={t >= 12.0 ? typed(t, 12.0, 'Which regions grew fastest this year?', 1.6) : ''} caret={t >= 11.6} />
            </div>
          </div>
        </div>
      </Scene>

      {/* 2 — Your analyst assistant */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 15.0, { y: 14 })}>Think of AI as</div>
        <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 15.1, { dur: 0.9, y: 34 }) }}>
          Your <span className="kit-mark" style={markStyle(t, 16.36)}>analyst assistant.</span>
        </div>
        {(() => {
          const shift = prog(t, 19.6, 1.8, IN_OUT);
          const prep = lerp(0.72, 0.3, shift);
          return (
            <div style={{ marginTop: 80, ...enter(t, 17.84, { y: 20 }) }}>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 14 }}>
                Where your time goes
                <span style={enter(t, 18.56, { scale: 0.6, y: 0, easing: BACK })}>
                  <Tag style={{ fontSize: 15 }}>AI takes on the prep</Tag>
                </span>
              </div>
              <div style={{ display: 'flex', width: 1760, height: 96, borderRadius: 18, overflow: 'hidden', border: `2px solid ${LINE}` }}>
                <div className="kit-ui" style={{ width: `${prep * 100}%`, background: '#ECEDE7', display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 28, fontWeight: 600, color: '#555', whiteSpace: 'nowrap', overflow: 'hidden', gap: 14 }}>
                  {t >= 18.56 && <Sparkle size={30} />} Time-consuming prep
                </div>
                <div className="kit-ui" style={{ flex: 1, background: LIME_SOFT, display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 28, fontWeight: 600, color: GREEN, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                  Interpreting and deciding
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 50 }}>
                <div className="kit-card" style={{ padding: '30px 36px' }}>
                  <div className="kit-h3" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Sparkle size={34} /> AI takes on
                  </div>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 22 }}>
                    {(
                      [
                        ['Cleaning', 18.56],
                        ['Formulas', 18.9],
                        ['Reformatting', 19.44],
                        ['Back-and-forth', 20.52],
                      ] as const
                    ).map(([w, at]) => (
                      <div key={w} style={enter(t, at, { y: 12, easing: BACK })}>
                        <Pill style={{ fontSize: 24 }}>{w}</Pill>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="kit-card" style={{ padding: '30px 36px', borderColor: t >= 22.16 ? GREEN : LINE, background: t >= 22.16 ? '#F7FCF2' : '#fff' }}>
                  <div className="kit-h3">You focus on</div>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 22 }}>
                    {(
                      [
                        ['Interpreting the data', 22.56],
                        ['Making decisions', 24.04],
                      ] as const
                    ).map(([w, at]) => (
                      <div key={w} style={enter(t, at, { y: 12, easing: BACK })}>
                        <Pill on style={{ fontSize: 24 }}>
                          {w}
                        </Pill>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 3 — How AI fits: three ways */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 26.1, { y: 14 })}>How AI fits</div>
        <div className="kit-h2" style={enter(t, 26.2, { dur: 0.8, y: 30 })}>
          Three ways into your <span className="kit-mark" style={markStyle(t, 28.08)}>data workflow.</span>
        </div>
        {(() => {
          const starts = [32.28, 41.64, 52.24, 64.69];
          const all = prog(t, 64.69, 0.6);
          const focus = (i: number) => Math.max(prog(t, starts[i], 0.5) * (1 - prog(t, starts[i + 1], 0.5)), all);
          const card = (i: number, title: string, body: React.ReactNode) => {
            const f = focus(i);
            return (
              <div
                className="kit-card"
                style={{
                  width: 560,
                  height: 500,
                  padding: '30px 34px',
                  display: 'flex',
                  flexDirection: 'column',
                  borderColor: f > 0.5 && all < 0.5 ? GREEN : LINE,
                  boxShadow: f > 0.5 && all < 0.5 ? '0 20px 50px rgba(63,122,31,.15)' : 'none',
                  ...enter(t, starts[i] - 0.1, { y: 40 }),
                  opacity: prog(t, starts[i] - 0.1, 0.6) * (0.38 + 0.62 * f),
                }}
              >
                <Tag style={{ alignSelf: 'flex-start', fontSize: 15 }}>Option {i + 1}</Tag>
                <div className="kit-h3" style={{ marginTop: 14, fontSize: 38 }}>{title}</div>
                <div style={{ flex: 1, marginTop: 22, position: 'relative' }}>{body}</div>
              </div>
            );
          };
          // Option 3 hub
          const hub = { x: 246, y: 128 };
          const nodes = [
            { x: 62, y: 36, n: 'CRM' },
            { x: 430, y: 36, n: 'Drive' },
            { x: 62, y: 220, n: 'Email' },
            { x: 430, y: 220, n: 'Finance' },
          ];
          const lineP = prog(t, 57.56, 1.2, IN_OUT);
          const flow = prog(t, 59.56, 1.4, IN_OUT);
          return (
            <>
              <div style={{ display: 'flex', gap: 40, marginTop: 44 }}>
                {card(
                  0,
                  'Bring your data to AI',
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ alignSelf: 'flex-end', ...enter(t, 35.04, { x: 30, y: 0 }) }}>
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderRadius: 14, background: '#F1F2EC', fontSize: 22 }}>
                        <FileIcon size={28} accent /> q3-sales.xlsx <span style={{ color: MUTED, fontSize: 18 }}>Uploaded</span>
                      </div>
                    </div>
                    <div style={enter(t, 36.96, { y: 14 })}>
                      <Bubble fs={22}>Explored 4,812 rows. Revenue is up 9% on last quarter.</Bubble>
                    </div>
                    <div style={enter(t, 39.2, { y: 14, easing: BACK })}>
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 14, border: `2px solid ${GREEN}`, background: '#F7FCF2', fontSize: 22, fontWeight: 600 }}>
                        <SheetIcon size={30} /> New workbook <Tag style={{ marginLeft: 'auto', fontSize: 14 }}>Editable</Tag>
                      </div>
                    </div>
                  </div>,
                )}
                {card(
                  1,
                  'Bring AI into your spreadsheet',
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div style={{ flex: 1, border: `2px solid ${LINE}`, borderRadius: 12, overflow: 'hidden' }}>
                      <div className="kit-mono" style={{ height: 40, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 16, borderBottom: `2px solid ${LINE}`, color: INK }}>
                        <i style={{ fontFamily: SERIF, color: MUTED, marginRight: 10 }}>fx</i>
                        {t >= 45.68 ? typed(t, 45.68, '=AVERAGE(C2:C5)', 0.6) : ''}
                      </div>
                      {[0, 1, 2, 3].map((r) => (
                        <div key={r} style={{ display: 'flex', height: 40, borderBottom: `1px solid ${LINE}` }}>
                          {[0, 1, 2].map((c) => {
                            const flash = t >= 48.32 + r * 0.08 && t < 49.4 && c === 2 && r > 0;
                            return (
                              <div key={c} className="kit-ui" style={{ flex: 1, borderRight: `1px solid ${LINE}`, fontSize: 16, display: 'flex', alignItems: 'center', padding: '0 8px', background: r === 0 ? '#F4F5F0' : flash ? LIME_SOFT : '#fff', fontWeight: r === 0 ? 600 : 400, color: r === 0 ? MUTED : INK }}>
                                {r === 0 ? ['Item', 'Qty', 'Price'][c] : c === 0 ? ['Pens', 'Pads', 'Ink'][r - 1] : c === 1 ? [40, 12, 8, 30][r - 1] : t >= 48.32 ? ['$2.10', '$4.40', '$9.90', '$1.30'][r - 1] : ['2.1', '4.4', '9.9', '1.3'][r - 1]}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <div style={{ width: 150, border: `2px solid ${GREEN}`, borderRadius: 12, background: '#F7FCF2', padding: 12, display: 'flex', flexDirection: 'column', gap: 10, ...enter(t, 43.28, { x: 30, y: 0 }) }}>
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 18, color: GREEN }}>
                        <Sparkle size={20} /> AI
                      </div>
                      <Bars vals={[3, 5, 4, 7]} labels={['', '', '', '']} t={t} at={46.88} w={124} h={110} hi={3} fs={12} />
                    </div>
                  </div>
                    <div style={{ ...enter(t, 49.68, { y: 12, easing: BACK }) }}>
                      <Tag style={{ fontSize: 15 }}>No app switching</Tag>
                    </div>
                  </div>,
                )}
                {card(
                  2,
                  'Let AI work across apps',
                  <div style={{ position: 'relative', width: 492, height: 300 }}>
                    <svg width={492} height={260} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                      {nodes.map((n, i) => (
                        <line key={i} x1={n.x} y1={n.y} x2={lerp(n.x, hub.x, lineP)} y2={lerp(n.y, hub.y, lineP)} stroke={LINE} strokeWidth={4} />
                      ))}
                      {flow > 0 &&
                        flow < 1 &&
                        nodes.map((n, i) => <circle key={i} cx={lerp(n.x, hub.x, flow)} cy={lerp(n.y, hub.y, flow)} r={8} fill={LIME} />)}
                    </svg>
                    {nodes.map((n, i) => (
                      <div key={n.n} className="kit-ui" style={{ position: 'absolute', left: n.x - 56, top: n.y - 24, width: 112, height: 48, borderRadius: 12, background: '#fff', border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontSize: 19, fontWeight: 600, ...enter(t, 55.44 + i * 0.15, { y: 0, scale: 0.6, easing: BACK }) }}>
                        {n.n}
                      </div>
                    ))}
                    <div style={{ position: 'absolute', left: hub.x - 46, top: hub.y - 46, width: 92, height: 92, borderRadius: 46, background: flow >= 1 ? LIME : LIME_SOFT, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', ...enter(t, 53.6, { y: 0, scale: 0.5, easing: BACK }) }}>
                      <Sparkle size={42} color={flow >= 1 ? '#fff' : GREEN} />
                    </div>
                    <div className="kit-ui" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 19, fontWeight: 600, color: GREEN }}>
                      {['Gather', 'Combine', 'Run steps'].map((s, i) => (
                        <React.Fragment key={s}>
                          {i > 0 && <span style={{ color: MUTED, ...enter(t, [56.96, 59.56, 61.28][i], { y: 0 }) }}>→</span>}
                          <span style={{ padding: '6px 14px', borderRadius: 999, background: LIME_SOFT, ...enter(t, [56.96, 59.56, 61.28][i], { y: 8 }) }}>{s}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>,
                )}
              </div>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 40, fontSize: 28, ...enter(t, 64.69, { y: 16 }) }}>
                <span style={{ color: MUTED }}>The right approach depends on</span>
                {(
                  [
                    ['Your task', 66.16],
                    ['Your tools', 67.12],
                    ['Your permissions', 68.84],
                  ] as const
                ).map(([w, at]) => (
                  <div key={w} style={enter(t, at, { y: 10, scale: 0.8, easing: BACK })}>
                    <Pill on>{w}</Pill>
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 4 — Five practical ways */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 70.0, { y: 14 })}>In practice</div>
        <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 70.1, { dur: 0.8, y: 30 }) }}>
          <span className="kit-mark" style={markStyle(t, 71.0)}>Five practical ways</span> to use AI.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 24, marginTop: 80 }}>
          {['Summarize and find insights', 'Generate and explain formulas', 'Build and edit spreadsheets', 'Create charts and pivots', 'Streamline repetitive tasks'].map((w, i) => (
            <div key={w} className="kit-card" style={{ padding: '30px 28px', height: 280, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', ...enter(t, 71.0 + i * 0.4, { y: 40, easing: BACK }) }}>
              <div style={{ fontFamily: SERIF, fontSize: 80, color: LIME, lineHeight: 1 }}>{i + 1}</div>
              <div className="kit-ui" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.25 }}>{w}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 5 — 1 Insights */}
      <Scene t={t} index={4}>
        <WayHead t={t} at={75.36} n={1}>
          Summarize data and find insights.
        </WayHead>
        {(() => {
          const rows: [string, string, number, number][] = [
            ['Jan', 'East', 182, 410],
            ['Feb', 'East', 188, 422],
            ['Mar', 'East', 64, 141],
            ['Apr', 'East', 197, 446],
            ['May', 'East', 204, 455],
            ['Jun', 'East', 216, 481],
          ];
          const manual = prog(t, 79.6, 0.5) * (1 - prog(t, 82.1, 0.4));
          return (
            <div style={{ display: 'flex', gap: 50, marginTop: 50, alignItems: 'flex-start' }}>
              <div style={{ position: 'relative', ...enter(t, 76.2, { y: 30 }) }}>
                <Sheet
                  name="east-region.xlsx"
                  cols={['Month', 'Region', 'Revenue ($k)', 'Orders']}
                  widths={[150, 170, 230, 170]}
                  rowH={60}
                  rows={rows.map((r) => r)}
                  rowStyle={(r) => (r === 2 && t >= 84.96 ? { background: SOFT_RED } : undefined)}
                  cellStyle={(r, c) => (c === 2 && t >= 83.76 && r !== 2 ? { color: GREEN, fontWeight: 600 } : r === 2 && t >= 84.96 ? { color: RED, fontWeight: 600 } : undefined)}
                />
                {/* "by hand" sort and filter */}
                <div className="kit-ui" style={{ position: 'absolute', right: -24, top: 74, display: 'flex', gap: 10, opacity: manual }}>
                  <div style={{ padding: '10px 16px', borderRadius: 12, background: INK, color: '#fff', fontSize: 20, fontWeight: 600 }}>Sort A→Z</div>
                  <div style={{ padding: '10px 16px', borderRadius: 12, background: INK, color: '#fff', fontSize: 20, fontWeight: 600 }}>Filter ▾</div>
                </div>
                <div className="kit-ui" style={{ position: 'absolute', left: 0, bottom: -64, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: MUTED, ...enter(t, 79.76, { y: 10 }) }}>
                  {t >= 82.24 ? <Cross size={30} /> : null}
                  <span style={{ textDecoration: t >= 82.24 ? 'line-through' : 'none' }}>Sorting and filtering rows by hand</span>
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={enter(t, 82.24, { y: 20 })}>
                  <Composer w={930} text={t >= 82.4 ? typed(t, 82.4, 'What stands out in this data?', 0.8) : ''} />
                </div>
                {(
                  [
                    ['Trend', 83.76, 'Revenue up 18% since January', 'lime'],
                    ['Anomaly', 84.96, 'March is 66% below the run rate', 'red'],
                    ['What matters', 85.92, 'June is the best month on record', 'ink'],
                  ] as const
                ).map(([k, at, line, tone]) => (
                  <div key={k} className="kit-card kit-ui" style={{ padding: '20px 26px', display: 'flex', alignItems: 'center', gap: 22, ...enter(t, at, { x: 40, y: 0, easing: BACK }) }}>
                    <Tag tone={tone} style={{ width: 160, justifyContent: 'center', fontSize: 16 }}>
                      {k}
                    </Tag>
                    <span style={{ fontSize: 28, flex: 1 }}>{line}</span>
                    {k === 'Trend' && (
                      <svg width={150} height={50}>
                        <Line id="tr1" pts={[410, 422, 300, 446, 455, 481]} w={150} h={50} min={280} max={490} p={prog(t, 84.0, 1)} color={GREEN} width={4} />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 6 — 1 Follow-up questions */}
      <Scene t={t} index={5}>
        <WayHead t={t} at={88.27} n={1} label="Way 1 · Insights">
          Then go further.
        </WayHead>
        <div style={{ display: 'grid', gridTemplateColumns: '860px 1fr', gap: 70, marginTop: 50, alignItems: 'start' }}>
          <div className="kit-card" style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 14, height: 540, boxSizing: 'border-box', background: '#FCFCFA', ...enter(t, 88.6, { y: 30 }) }}>
            {(
              [
                [89.6, true, 'Why did March dip?'],
                [90.48, false, 'Two enterprise renewals slipped into April.'],
                [91.28, true, 'Show only the small-business segment.'],
                [92.4, false, 'Small business grew every month, March included.'],
                [93.44, true, 'And if we exclude the one-off order?'],
                [94.3, false, 'Growth drops from 18% to 14%. Still the top region.'],
              ] as const
            ).map(([at, me, text]) => (
              <div key={text} style={{ display: 'flex', flexDirection: 'column', ...enter(t, at, { y: 16 }) }}>
                <Bubble me={me} fs={24}>
                  {text}
                </Bubble>
              </div>
            ))}
          </div>
          <div style={{ paddingTop: 30 }}>
            {(() => {
              const dig = lerp(0.74, 0.26, prog(t, 95.68, 1.4, IN_OUT));
              const act = lerp(0.26, 0.74, prog(t, 97.28, 1.4, IN_OUT));
              const bar = (label: string, v: number, color: string, at: number) => (
                <div style={{ marginBottom: 46, ...enter(t, at, { y: 14 }) }}>
                  <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600, marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{label}</span>
                    <span style={{ color: MUTED }}>{Math.round(v * 100)}%</span>
                  </div>
                  <div style={{ height: 40, borderRadius: 20, background: '#F1F2EC', overflow: 'hidden' }}>
                    <div style={{ width: `${v * 100}%`, height: '100%', background: color, borderRadius: 20 }} />
                  </div>
                </div>
              );
              return (
                <>
                  <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 40, ...enter(t, 95.12, { y: 10 }) }}>
                    Your time
                  </div>
                  {bar('Digging through rows', dig, '#C9CFC0', 95.12)}
                  {bar('Interpreting and acting', act, LIME, 97.28)}
                </>
              );
            })()}
          </div>
        </div>
      </Scene>

      {/* 7 — 2 Formulas */}
      <Scene t={t} index={6}>
        <WayHead t={t} at={101.04} n={2}>
          Generate and explain formulas.
        </WayHead>
        {(() => {
          const full = '=SUMIFS(Revenue, Region, "West", Quarter, "Q3")';
          const segs: { s: string; exp?: string; at?: number; color?: string }[] = [
            { s: '=SUMIFS(' },
            { s: 'Revenue', exp: 'Add up revenue…', at: 114.12, color: BLUE },
            { s: ', Region, "West"', exp: '…only for the West region…', at: 115.2, color: GREEN },
            { s: ', Quarter, "Q3"', exp: '…and only in Q3', at: 116.24, color: AMBER },
            { s: ')' },
          ];
          const done = t >= 109.0;
          const explain = prog(t, 111.6, 0.6);
          return (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 50 }}>
                <div style={enter(t, 104.3, { y: 20 })}>
                  <Composer w={820} text={t >= 104.56 ? typed(t, 104.56, 'Total Q3 revenue for the West region', 1.6) : ''} caret={t < 108} />
                </div>
                <Arrow t={t} at={107.3} w={120} />
                <div className="kit-card kit-ui" style={{ padding: '18px 26px', display: 'flex', alignItems: 'center', gap: 20, ...enter(t, 108.96, { scale: 0.7, y: 0, easing: BACK }) }}>
                  <span style={{ color: MUTED, fontSize: 22, fontWeight: 600 }}>E7</span>
                  <span style={{ fontSize: 40, fontWeight: 700, color: GREEN }}>$611k</span>
                  <Tag style={{ fontSize: 14 }}>Inserted</Tag>
                </div>
                <div className="kit-card kit-ui" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, ...enter(t, 109.92, { scale: 0.7, y: 0, easing: BACK }) }}>
                  {t < 110.6 ? <Cross size={28} /> : <Check size={28} />}
                  <span className="kit-mono" style={{ color: t < 110.6 ? RED : GREEN, fontWeight: 600 }}>{t < 110.6 ? '#REF!' : 'Fixed'}</span>
                </div>
              </div>
              <div className="kit-card" style={{ marginTop: 50, padding: '34px 40px', background: '#FBFBF8', ...enter(t, 107.9, { y: 30 }) }}>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.08em', textTransform: 'uppercase' }}>
                  <span style={{ fontFamily: SERIF, fontStyle: 'italic', textTransform: 'none', fontSize: 30 }}>fx</span> Formula
                  {t >= 111.52 && <Tag style={{ fontSize: 14, opacity: explain }}>Explained in plain language</Tag>}
                </div>
                <div className="kit-mono" style={{ fontSize: 44, marginTop: 18, display: 'flex', alignItems: 'flex-start', whiteSpace: 'pre', minHeight: 130 }}>
                  {!done
                    ? typed(t, 108.08, full, 0.8)
                    : segs.map((sg, i) => {
                        const on = sg.at !== undefined && t >= sg.at;
                        return (
                          <span key={i} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            <span style={{ color: sg.color && explain > 0.5 ? sg.color : INK, borderBottom: sg.color ? `4px solid ${on ? sg.color : 'transparent'}` : 'none', paddingBottom: 4 }}>{sg.s}</span>
                            {sg.exp && (
                              <span className="kit-ui" style={{ fontSize: 24, marginTop: 14, color: sg.color, fontWeight: 600, paddingLeft: i > 1 ? 52 : 0, ...enter(t, sg.at ?? 0, { y: 10 }) }}>
                                {sg.exp}
                              </span>
                            )}
                          </span>
                        );
                      })}
                </div>
              </div>
              <div className="kit-ui" style={{ display: 'flex', gap: 24, marginTop: 30, fontSize: 26 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 118.08, { y: 12 }) }}>
                  <Tag tone="ink" style={{ fontSize: 15 }}>Logic</Tag> Sum with two conditions
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 118.76, { y: 12 }) }}>
                  <Tag tone="amber" style={{ fontSize: 15 }}>Assumption</Tag> Quarter column uses labels like “Q3”
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 8 — 3 Build + edit spreadsheets */}
      <Scene t={t} index={7}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 980px', gap: 60, alignItems: 'center' }}>
          <div>
            <WayHead t={t} at={121.6} n={3}>
              Build and edit spreadsheets.
            </WayHead>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50, paddingLeft: 6 }}>
              {(
                [
                  ['Multiple worksheets', 128.12],
                  ['Formulas', 129.32],
                  ['Formatting', 130.28],
                ] as const
              ).map(([w, at]) => (
                <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, at, { x: -24, y: 0 }) }}>
                  <Check size={32} /> {w}
                </div>
              ))}
              <div className="kit-label" style={{ margin: '26px 0 0', ...enter(t, 131.84, { y: 10 }) }}>Or edit what you have</div>
              {(
                [
                  ['Restructure tables', 134.32],
                  ['Update assumptions', 136.0],
                ] as const
              ).map(([w, at]) => (
                <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, at, { x: -24, y: 0 }) }}>
                  <Check size={32} color={GREEN} /> {w}
                </div>
              ))}
            </div>
          </div>
          {(() => {
            const formatted = t >= 130.28;
            const g = lerp(5, 7, prog(t, 136.1, 0.8, IN_OUT));
            const rev = [4000, 4000 * (1 + g / 100), 4000 * (1 + g / 100) ** 2];
            const cost = [2600, 2730, 2866];
            const num = (v: number, r: number, c: number) => {
              const at = 129.32 + (r * 3 + c) * 0.06;
              if (t < at) return '';
              return formatted ? fmtK(v) : Math.round(v).toString();
            };
            const rowsData = [
              ['Revenue', ...rev.map((v, c) => num(v, 0, c))],
              ['Costs', ...cost.map((v, c) => num(v, 1, c))],
              ['Margin', ...rev.map((v, c) => num(v - cost[c], 2, c))],
              ['Growth rate', t >= 129.32 ? `${g.toFixed(0)}%` : '', '', ''],
            ];
            // Restructure: the assumption row moves to the top as an input
            const mv = prog(t, 134.32, 0.9, IN_OUT);
            const target = [1, 2, 3, 0];
            return (
              <div style={enter(t, 124.88, { y: 40 })}>
                <Sheet
                  name="business-plan.xlsx"
                  formula={t >= 129.32 ? (t >= 136.0 ? '=C2*(1+$B$1)' : '=B2*(1+B5)') : ''}
                  cols={['', '2025', '2026', '2027']}
                  widths={[260, 200, 200, 200]}
                  rowH={72}
                  fs={27}
                  rows={rowsData.map((r) => r.map((v, i) => (i === 0 ? <b style={{ fontWeight: 600 }}>{v}</b> : v)))}
                  headStyle={() => (formatted ? { background: GREEN, color: '#fff', fontWeight: 700 } : undefined)}
                  rowNum={(r) => (mv >= 0.5 ? target[r] + 1 : r + 1)}
                  rowStyle={(r) => ({ transform: `translateY(${(target[r] - r) * 72 * mv}px)`, opacity: prog(t, 125.52 + r * 0.15, 0.4), zIndex: r === 3 ? 2 : 1, boxShadow: r === 3 && mv > 0 && mv < 1 ? '0 8px 20px rgba(0,0,0,.15)' : 'none' })}
                  cellStyle={(r, c) => {
                    if (r === 3 && c === 1 && t >= 136.0 && t < 138) return { background: LIME_SOFT, fontWeight: 700 };
                    if (r === 3 && t >= 135.2) return { background: '#FFF8E6' };
                    if (r === 2 && formatted && c > 0) return { fontWeight: 700 };
                    return undefined;
                  }}
                  tabs={['Inputs', 'Model', 'Summary'].map((tab, i) => (
                    <div key={tab} style={{ padding: '6px 18px', borderRadius: 8, fontSize: 20, fontWeight: 600, background: i === 1 ? '#fff' : 'transparent', border: i === 1 ? `2px solid ${LINE}` : '2px solid transparent', ...enter(t, 128.4 + i * 0.2, { y: 10, easing: BACK }) }}>
                      {tab}
                    </div>
                  ))}
                />
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 9 — 3 Model scenarios */}
      <Scene t={t} index={8}>
        <WayHead t={t} at={138.0} n={3} label="Way 3 · Advanced">
          Model scenarios.
        </WayHead>
        {(() => {
          const price = lerp(0, 5, prog(t, 142.48, 1.0, IN_OUT));
          const churn = lerp(3, 5, prog(t, 143.2, 1.0, IN_OUT));
          const slider = (label: string, v: number, unit: string, frac: number, at: number) => (
            <div style={{ marginBottom: 46, ...enter(t, at, { y: 14 }) }}>
              <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 600, marginBottom: 16 }}>
                <span>{label}</span>
                <span style={{ color: GREEN }}>
                  {v > 0 && unit === '%' && label.startsWith('Price') ? '+' : ''}
                  {v.toFixed(0)}
                  {unit}
                </span>
              </div>
              <div style={{ position: 'relative', height: 12, borderRadius: 6, background: '#E7E8E2' }}>
                <div style={{ width: `${frac * 100}%`, height: '100%', borderRadius: 6, background: LIME }} />
                <div style={{ position: 'absolute', top: -12, left: `calc(${frac * 100}% - 18px)`, width: 36, height: 36, borderRadius: 18, background: '#fff', border: `3px solid ${GREEN}`, boxShadow: '0 3px 8px rgba(0,0,0,.15)' }} />
              </div>
            </div>
          );
          const W = 980;
          const H = 460;
          const lines = [
            { k: 'Upside', pts: [3.6, 3.75, 3.95, 4.15, 4.4, 4.6], c: GREEN, at: 141.2 },
            { k: 'Base', pts: [3.6, 3.68, 3.78, 3.9, 4.0, 4.1], c: INK, at: 141.5 },
            { k: 'Downside', pts: [3.6, 3.58, 3.55, 3.53, 3.5, 3.48], c: RED, at: 141.8 },
          ];
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '560px 1fr', gap: 90, marginTop: 60, alignItems: 'start' }}>
              <div className="kit-card" style={{ padding: '36px 40px', ...enter(t, 139.92, { y: 30 }) }}>
                <div className="kit-label" style={{ marginBottom: 36 }}>Key assumptions</div>
                {slider('Price change', price, '%', 0.2 + price / 10, 140.0)}
                {slider('Customer churn', churn, '%', churn / 10, 140.3)}
                {slider('New hires', 12, '', 0.45, 140.6)}
              </div>
              <div style={{ position: 'relative', ...enter(t, 140.9, { y: 30 }) }}>
                <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 20 }}>Revenue by quarter ($M)</div>
                <svg width={W} height={H} style={{ overflow: 'visible' }}>
                  {[0, 1, 2, 3].map((i) => (
                    <line key={i} x1={0} x2={W - 160} y1={(H / 3) * i} y2={(H / 3) * i} stroke={LINE} strokeWidth={2} />
                  ))}
                  {lines.map((l) => (
                    <Line key={l.k} id={`sc-${l.k}`} pts={l.pts} w={W - 160} h={H} min={3.3} max={4.7} p={prog(t, l.at, 1.2, IN_OUT)} color={l.c} width={7} dash={l.k === 'Base' ? undefined : undefined} />
                  ))}
                </svg>
                {lines.map((l) => {
                  const y = H - ((l.pts[5] - 3.3) / 1.4) * H;
                  return (
                    <div key={l.k} className="kit-ui" style={{ position: 'absolute', left: W - 140, top: 52 + y - 26, display: 'flex', flexDirection: 'column', ...enter(t, 145.12, { x: -20, y: 0, easing: BACK }) }}>
                      <span style={{ fontSize: 34, fontWeight: 700, color: l.c }}>${l.pts[5].toFixed(1)}M</span>
                      <span style={{ fontSize: 18, color: MUTED, fontWeight: 600 }}>{l.k}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 10 — 4 Charts + pivot tables */}
      <Scene t={t} index={9}>
        <WayHead t={t} at={146.72} n={4}>
          Create charts and pivot tables.
        </WayHead>
        {(() => {
          const raw: [string, number][] = [
            ['East', 120],
            ['West', 95],
            ['North', 60],
            ['East', 140],
            ['South', 40],
            ['West', 110],
            ['North', 75],
            ['East', 90],
          ];
          const order = ['East', 'West', 'North', 'South'];
          const dot: Record<string, string> = { East: LIME, West: GREEN, North: BLUE, South: AMBER };
          const sorted = raw.map((r, i) => i).sort((a, b) => order.indexOf(raw[a][0]) - order.indexOf(raw[b][0]) || a - b);
          const pos = raw.map((_, i) => sorted.indexOf(i));
          const g = prog(t, 152.16, 0.9, IN_OUT);
          const sums = order.map((o) => raw.filter((r) => r[0] === o).reduce((s, r) => s + r[1], 0));
          const RH = 50;
          const inside = prog(t, 158.4, 0.6);
          return (
            <div style={{ position: 'relative', marginTop: 56, padding: '30px 28px' }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  border: `3px dashed ${GREEN}`,
                  borderRadius: 26,
                  opacity: inside,
                }}
              />
              <div style={{ position: 'absolute', top: -16, right: 24, display: 'flex', gap: 12, ...enter(t, 158.4, { y: 10 }) }}>
                <Tag style={{ fontSize: 16, background: '#fff', border: `2px solid ${GREEN}` }}>
                  <SheetIcon size={20} />
                  &nbsp;Inside your spreadsheet
                </Tag>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div className="kit-card kit-ui" style={{ width: 420, padding: '20px 24px', ...enter(t, 150.2, { y: 30 }) }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: MUTED, marginBottom: 12 }}>RAW ORDERS</div>
                  <div style={{ position: 'relative', height: raw.length * RH }}>
                    {raw.map(([reg, v], i) => (
                      <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: lerp(i, pos[i], g) * RH, height: RH - 8, display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, borderRadius: 10, padding: '0 14px', background: g > 0.1 ? `${dot[reg]}22` : '#F7F7F4' }}>
                        <span style={{ width: 14, height: 14, borderRadius: 7, background: g > 0.1 ? dot[reg] : '#C8C8C0' }} />
                        {reg}
                        <span style={{ marginLeft: 'auto', color: MUTED }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Arrow t={t} at={152.5} w={100} label="Group" />
                <div className="kit-card kit-ui" style={{ width: 380, padding: '20px 24px', ...enter(t, 152.96, { y: 30, easing: BACK }) }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: MUTED, marginBottom: 12 }}>PIVOT TABLE</div>
                  <div style={{ display: 'flex', fontSize: 20, fontWeight: 700, color: MUTED, padding: '8px 14px', borderBottom: `2px solid ${LINE}` }}>
                    <span>Region</span>
                    <span style={{ marginLeft: 'auto' }}>Sum</span>
                  </div>
                  {order.map((o, i) => (
                    <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, padding: '14px 14px', borderBottom: `1px solid ${LINE}`, ...enter(t, 153.2 + i * 0.12, { y: 8 }) }}>
                      <span style={{ width: 14, height: 14, borderRadius: 7, background: dot[o] }} />
                      {o}
                      <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{sums[i]}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, padding: '14px 14px', ...enter(t, 153.8, { y: 8 }) }}>
                    Total <span style={{ marginLeft: 'auto' }}>{sums.reduce((a, b) => a + b, 0)}</span>
                  </div>
                </div>
                <Arrow t={t} at={153.6} w={100} label="Chart" />
                <div className="kit-card kit-ui" style={{ flex: 1, padding: '20px 26px', position: 'relative', ...enter(t, 153.84, { y: 30, easing: BACK }) }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: MUTED, marginBottom: 12 }}>REVENUE BY REGION</div>
                  <Bars vals={sums} labels={order} t={t} at={154.0} w={520} h={340} hi={0} />
                  <div style={{ position: 'absolute', top: 16, right: 18, ...enter(t, 161.44, { scale: 0.6, y: 0, easing: BACK }) }}>
                    <Tag tone="ink" style={{ fontSize: 15 }}>✎ Editable</Tag>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 11 — 4 Recommend + interpret */}
      <Scene t={t} index={10}>
        <div className="kit-label" style={enter(t, 162.2, { y: 14 })}>Way 4 · Charts</div>
        <div className="kit-h2" style={enter(t, 162.3, { dur: 0.8, y: 30 })}>
          Ask which chart fits, <span className="kit-mark" style={markStyle(t, 166.76)}>and what it reveals.</span>
        </div>
        <div style={{ display: 'flex', gap: 60, marginTop: 56, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {(['Bar', 'Line', 'Pie'] as const).map((k, i) => {
              const rec = i === 0 && t >= 164.72;
              const dim = i > 0 && t >= 164.72;
              return (
                <div key={k} className="kit-card kit-ui" style={{ width: 360, height: 150, padding: '16px 22px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, borderColor: rec ? GREEN : LINE, background: rec ? '#F7FCF2' : '#fff', opacity: dim ? 0.45 : 1, ...enter(t, 163.84 + i * 0.2, { x: -30, y: 0 }), ...(dim ? { opacity: 0.45 } : {}) }}>
                  <svg width={110} height={90}>
                    {k === 'Bar' && [60, 42, 30, 12].map((h, j) => <rect key={j} x={j * 28} y={90 - h * 1.4} width={20} height={h * 1.4} rx={3} fill={j === 0 ? LIME : '#C9CFC0'} />)}
                    {k === 'Line' && <polyline points="0,70 30,52 60,60 90,24 110,30" fill="none" stroke="#9AA090" strokeWidth={5} strokeLinejoin="round" />}
                    {k === 'Pie' && (
                      <>
                        <circle cx={50} cy={45} r={40} fill="#C9CFC0" />
                        <path d="M50 45 L50 5 A40 40 0 0 1 88 57 Z" fill="#9AA090" />
                      </>
                    )}
                  </svg>
                  <div>
                    <div style={{ fontSize: 26, fontWeight: 600 }}>{k} chart</div>
                    {rec && <Tag style={{ fontSize: 13, marginTop: 8, ...enter(t, 164.72, { scale: 0.6, y: 0, easing: BACK }) }}>Recommended</Tag>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '28px 34px', position: 'relative', ...enter(t, 165.0, { y: 30 }) }}>
            <div style={{ fontSize: 20, fontWeight: 600, color: MUTED, marginBottom: 14 }}>REVENUE BY REGION ($k)</div>
            <Bars vals={[350, 205, 135, 40]} labels={['East', 'West', 'North', 'South']} t={t} at={165.2} w={760} h={400} hi={0} fs={24} />
            <div style={{ position: 'absolute', right: 40, top: 70, width: 400, ...enter(t, 166.76, { x: 30, y: 0, easing: BACK }) }}>
              <Bubble fs={24} style={{ maxWidth: '100%', boxShadow: '0 14px 34px rgba(0,0,0,.1)' }}>
                <b>East brings in 48% of revenue</b>, almost as much as every other region combined.
              </Bubble>
            </div>
          </div>
        </div>
      </Scene>

      {/* 12 — 5 Repetitive tasks */}
      <Scene t={t} index={11}>
        <WayHead t={t} at={168.64} n={5}>
          Streamline repetitive tasks.
        </WayHead>
        {(() => {
          const data: [string, string, string, string, string][] = [
            ['Acme Co', 'nyc', 'New York', 'Support took three days to reply', 'Support'],
            ['Birch Ltd', 'New York', 'New York', 'Pricing for add-ons is unclear', 'Pricing'],
            ['Cobalt', 'N.Y.', 'New York', 'Love the new dashboard', 'Praise'],
            ['Acme Co', 'nyc', 'New York', 'Support took three days to reply', ''],
            ['Delta Inc', 'boston', 'Boston', 'Need an export to CSV', 'Feature'],
            ['Ember', 'Boston ', 'Boston', 'Still waiting on a support ticket', 'Support'],
          ];
          const std = t >= 174.72;
          const dupe = t >= 176.36;
          const tone: Record<string, 'lime' | 'red' | 'ink' | 'amber'> = { Support: 'red', Pricing: 'amber', Praise: 'lime', Feature: 'ink' };
          return (
            <div style={{ display: 'flex', gap: 40, marginTop: 44, alignItems: 'flex-start' }}>
              <div style={{ position: 'relative', ...enter(t, 170.0, { y: 30 }) }}>
                <Sheet
                  name="customer-feedback.xlsx"
                  formula={t >= 182.72 ? typed(t, 182.72, '=AI("Categorize this feedback", C2)', 0.9) : ''}
                  cols={['Customer', 'City', 'Feedback', 'Category']}
                  widths={[180, 180, 500, 200]}
                  rowH={60}
                  fs={23}
                  rows={data.map(([c, city, cityStd, fb, cat], r) => [
                    c,
                    std ? cityStd : city,
                    fb,
                    r === 3 ? (dupe ? <Tag tone="red" style={{ fontSize: 13 }}>Duplicate</Tag> : '') : t >= 172.68 + r * 0.2 ? (
                      <span style={enter(t, 172.68 + r * 0.2, { scale: 0.6, y: 0, easing: BACK })}>
                        <Tag tone={tone[cat]} style={{ fontSize: 14 }}>
                          {cat}
                        </Tag>
                      </span>
                    ) : (
                      ''
                    ),
                  ])}
                  rowStyle={(r) => (r === 3 && dupe ? { background: SOFT_RED, textDecoration: 'line-through', color: '#9A6A5A' } : undefined)}
                  cellStyle={(r, c) => (c === 1 && std && t < 176.0 && data[r][1] !== data[r][2] ? { background: LIME_SOFT, fontWeight: 600 } : c === 3 && t >= 183.52 && t < 186.5 && r === 0 ? { outline: `3px solid ${GREEN}`, outlineOffset: -3 } : undefined)}
                />
                <div style={{ position: 'absolute', top: 70, right: 24, ...enter(t, 183.52, { scale: 0.6, y: 0, easing: BACK }) }}>
                  <Tag tone="ink" style={{ fontSize: 15 }}>AI function, right in the cell</Tag>
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {(
                  [
                    ['Categorize feedback', 172.68],
                    ['Standardize entries', 174.72],
                    ['Find duplicates', 176.36],
                    ['Summarize text', 177.84],
                  ] as const
                ).map(([w, at]) => (
                  <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 600, ...enter(t, at, { x: 24, y: 0 }) }}>
                    <Check size={30} /> {w}
                  </div>
                ))}
                <div style={{ marginTop: 14, ...enter(t, 178.3, { y: 20, easing: BACK }) }}>
                  <Bubble fs={22} style={{ maxWidth: '100%' }}>
                    <b>Summary:</b> slow support replies are the top theme (2 of 5 customers).
                  </Bubble>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 13 — 5 Skills + agentic workflows */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={enter(t, 186.6, { y: 14 })}>Way 5 · Recurring work</div>
        <div className="kit-h2" style={enter(t, 186.7, { dur: 0.8, y: 30 })}>
          Make it <span className="kit-mark" style={markStyle(t, 191.84)}>repeatable.</span> Then <span className="kit-mark" style={markStyle(t, 197.92)}>delegate it.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '720px 1fr', gap: 80, marginTop: 56, alignItems: 'start' }}>
          <div className="kit-card kit-ui" style={{ padding: '32px 36px', ...enter(t, 188.08, { y: 30, easing: BACK }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <FolderIcon size={50} open />
              <div>
                <div className="kit-mono" style={{ fontSize: 28, fontWeight: 500 }}>feedback-review</div>
                <div style={{ fontSize: 20, color: MUTED, marginTop: 4 }}>Skill · standing instructions</div>
              </div>
              <Tag style={{ marginLeft: 'auto', fontSize: 14, ...enter(t, 189.6, { scale: 0.6, y: 0, easing: BACK }) }}>Reusable</Tag>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 30 }}>
              {(
                [
                  ['Use our six feedback categories', 191.84],
                  ['Flag accounts at risk of churn', 192.48],
                  ['Apply our business rules', 193.44],
                ] as const
              ).map(([w, at]) => (
                <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, padding: '14px 18px', borderRadius: 12, background: '#F7F8F3', ...enter(t, at, { x: -20, y: 0 }) }}>
                  <FileIcon size={26} accent /> {w}
                </div>
              ))}
            </div>
          </div>
          <div style={enter(t, 195.04, { y: 30 })}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 600, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 24 }}>
              <Sparkle size={28} /> Agentic workflow
            </div>
            {(
              [
                ['Gather data', 200.8],
                ['Prepare data', 201.44],
                ['Update spreadsheets', 202.64],
                ['Generate reports', 204.16],
              ] as const
            ).map(([w, at], i) => {
              const done = t >= at + 0.5;
              return (
                <div key={w}>
                  {i > 0 && <div style={{ width: 4, height: 26, marginLeft: 34, background: t >= at ? GREEN : LINE }} />}
                  <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '18px 24px', fontSize: 28, fontWeight: 600, borderColor: t >= at ? GREEN : LINE, background: t >= at ? '#F7FCF2' : '#fff', ...enter(t, 198.0 + i * 0.15, { x: 30, y: 0 }) }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', background: t >= at ? LIME : '#ECEDE7', color: '#fff', fontSize: 20, fontWeight: 700 }}>{done ? '✓' : i + 1}</div>
                    {w}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 14 — What to watch out for */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 205.7, { y: 14 })}>What to watch out for</div>
        <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 205.8, { dur: 0.9, y: 34 }) }}>
          Your judgment <span className="kit-mark" style={markStyle(t, 212.96)}>remains essential.</span>
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 208.08, { y: 14 }) }}>
          AI changes where you spend your effort. Not who is accountable.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 30, marginTop: 70 }}>
          {['Data quality', 'Accuracy', 'Control'].map((w, i) => (
            <div key={w} className="kit-card" style={{ padding: '34px 38px', display: 'flex', alignItems: 'center', gap: 26, ...enter(t, 214.88 + i * 0.35, { y: 40, easing: BACK }) }}>
              <div style={{ fontFamily: SERIF, fontSize: 80, color: LIME, lineHeight: 1 }}>{i + 1}</div>
              <div className="kit-h3" style={{ fontSize: 44 }}>{w}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 15 — Data quality */}
      <Scene t={t} index={14}>
        <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 70, alignItems: 'center' }}>
          <div>
            <WayHead t={t} at={216.72} n={1} label="Principle 1 of 3">
              Data quality.
            </WayHead>
            <p className="kit-body" style={{ marginTop: 34, ...enter(t, 218.72, { y: 14 }) }}>
              AI can help <span className="kit-mark" style={markStyle(t, 219.6)}>clean and restructure</span> messy data. But watch for:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24 }}>
              {(
                [
                  ['Inconsistent headers', 222.32],
                  ['Missing values', 223.76],
                  ['Complex dependencies', 225.12],
                  ['Very large datasets', 226.72],
                ] as const
              ).map(([w, at]) => (
                <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, ...enter(t, at, { x: -20, y: 0 }) }}>
                  <Warn size={30} /> {w}
                </div>
              ))}
            </div>
            {(() => {
              const rel = lerp(0.92, 0.5, prog(t, 228.96, 1.2, IN_OUT));
              return (
                <div style={{ marginTop: 40, ...enter(t, 228.32, { y: 14 }) }}>
                  <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 600, color: MUTED, marginBottom: 10 }}>
                    <span>RELIABILITY OF THE ANALYSIS</span>
                    <span style={{ color: rel < 0.7 ? AMBER : GREEN }}>{rel < 0.7 ? 'At risk' : 'High'}</span>
                  </div>
                  <div style={{ height: 22, borderRadius: 11, background: '#EEE' }}>
                    <div style={{ width: `${rel * 100}%`, height: '100%', borderRadius: 11, background: rel < 0.7 ? AMBER : LIME }} />
                  </div>
                </div>
              );
            })()}
          </div>
          {(() => {
            const head = t >= 222.32;
            const miss = t >= 223.76;
            const big = prog(t, 226.72, 1.6, Easing.out(Easing.quad));
            return (
              <div style={{ position: 'relative', ...enter(t, 217.5, { y: 30 }) }}>
                <Sheet
                  name="regional-data (3).csv"
                  cols={['Region', 'rev ', 'REV_Q3', 'orders#']}
                  widths={[200, 200, 220, 200]}
                  rowH={62}
                  rows={[
                    ['North', '412', '471', '88'],
                    ['south', '', '392', '74'],
                    ['East', '455', '563', ''],
                    ['WEST', '520', '611', '102'],
                    ['Central', '301', '', '61'],
                  ].map((r) => r.map((v) => (v === '' ? (miss ? <span style={{ color: RED, fontWeight: 700 }}>?</span> : '') : v)))}
                  headStyle={(c) => (head && c > 0 ? { background: SOFT_RED, color: RED, outline: `2px solid ${RED}`, outlineOffset: -2 } : undefined)}
                  cellStyle={(r, c) => {
                    const empty = (r === 1 && c === 1) || (r === 2 && c === 3) || (r === 4 && c === 2);
                    if (empty && miss) return { background: SOFT_RED };
                    if (t >= 225.12 && t < 228 && ((r === 0 && c === 2) || (r === 3 && c === 2))) return { background: '#FFF2D9' };
                    return undefined;
                  }}
                  footer={
                    <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderTop: `2px solid ${LINE}`, fontSize: 22, color: MUTED, opacity: prog(t, 226.4, 0.4) }}>
                      Rows: <b style={{ color: big > 0.3 ? AMBER : INK, fontSize: 26 }}>{Math.round(lerp(5, 1048576, big)).toLocaleString('en-US')}</b>
                      <span style={{ marginLeft: 'auto' }} className="kit-mono">
                        {t >= 225.12 ? '=Model!C9 ← =Inputs!B4 ← =Raw!F2' : ''}
                      </span>
                    </div>
                  }
                />
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 16 — Accuracy */}
      <Scene t={t} index={15}>
        <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <WayHead t={t} at={231.2} n={2} label="Principle 2 of 3">
              Accuracy.
            </WayHead>
            <p className="kit-body" style={{ marginTop: 34, ...enter(t, 233.12, { y: 14 }) }}>
              <span className="kit-mark" style={markStyle(t, 233.68)}>Always verify</span> what matters against your source data.
            </p>
          </div>
          <div>
            <div className="kit-card kit-ui" style={{ overflow: 'hidden', ...enter(t, 233.5, { y: 30 }) }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 230px 230px 90px', padding: '16px 28px', background: '#F4F5F0', fontSize: 20, fontWeight: 700, color: MUTED, letterSpacing: '.06em' }}>
                <span>CHECK</span>
                <span>AI OUTPUT</span>
                <span style={{ opacity: prog(t, 239.2, 0.4) }}>SOURCE DATA</span>
                <span />
              </div>
              {(
                [
                  ['Calculations', '$2,325k', '$2,325k', 234.8, true],
                  ['Formulas', 'SUMIFS(…)', 'Correct range', 235.96, true],
                  ['Assumptions', '7% growth', '5% approved', 236.64, false],
                  ['Conclusions', 'East leads', 'East leads', 237.68, true],
                ] as const
              ).map(([k, a, s, at, ok], i) => (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: '1fr 230px 230px 90px', alignItems: 'center', padding: '18px 28px', borderTop: `1px solid ${LINE}`, fontSize: 26, background: !ok && t >= 239.9 ? '#FFF5EC' : '#fff', ...enter(t, at, { x: 30, y: 0 }) }}>
                  <b style={{ fontWeight: 600 }}>{k}</b>
                  <span>{a}</span>
                  <span style={{ color: MUTED, opacity: prog(t, 239.2 + i * 0.12, 0.4) }}>{s}</span>
                  <span style={enter(t, 239.5 + i * 0.12, { scale: 0.5, y: 0, easing: BACK })}>{ok ? <Check size={34} /> : <Cross size={34} />}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 40, ...enter(t, 240.24, { y: 16 }) }}>
              {['Inputs', 'Model', 'Forecast', 'Board report'].map((w, i) => (
                <React.Fragment key={w}>
                  {i > 0 && <span style={{ color: t >= 241.84 + i * 0.2 ? AMBER : LINE, fontSize: 34, fontWeight: 700 }}>→</span>}
                  <div className="kit-ui" style={{ padding: '14px 22px', borderRadius: 14, border: `2px solid ${t >= 241.84 + i * 0.2 ? AMBER : LINE}`, background: t >= 241.84 + i * 0.2 ? '#FFF8EC' : '#fff', fontSize: 24, fontWeight: 600 }}>{w}</div>
                </React.Fragment>
              ))}
              <div style={{ marginLeft: 10, ...enter(t, 243.52, { scale: 0.6, y: 0, easing: BACK }) }}>
                <Tag tone="amber" style={{ fontSize: 15 }}>Business-critical</Tag>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 17 — Control */}
      <Scene t={t} index={16}>
        <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <WayHead t={t} at={245.9} n={3} label="Principle 3 of 3">
              Control.
            </WayHead>
            <p className="kit-body" style={{ marginTop: 34, ...enter(t, 247.44, { y: 14 }) }}>
              <span className="kit-mark" style={markStyle(t, 247.44)}>Define</span> what AI can access or change.
            </p>
            <div className="kit-card kit-ui" style={{ marginTop: 50, padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 18, borderColor: GREEN, background: '#F7FCF2', ...enter(t, 258.56, { y: 20, easing: BACK }) }}>
              <svg width={44} height={44} viewBox="0 0 24 24">
                <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill={LIME} />
                <path d="M8 12l3 3 5-6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ fontSize: 26, fontWeight: 600 }}>Use tools your organization approved</div>
            </div>
          </div>
          <div>
            <div className="kit-card kit-ui" style={{ padding: '24px 30px', ...enter(t, 247.0, { y: 30 }) }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: MUTED, letterSpacing: '.08em', marginBottom: 10 }}>AI ACCESS</div>
              {(
                [
                  ['Data source', 'CRM export', 1, 248.32],
                  ['Data source', 'Payroll', 0, 248.64],
                  ['Worksheet', 'Summary', 1, 249.52],
                  ['Formulas', 'Model sheet: read only', 0, 250.32],
                ] as const
              ).map(([k, w, on, at]) => (
                <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '12px 0', borderTop: `1px solid ${LINE}`, fontSize: 26, ...enter(t, at, { x: 20, y: 0 }) }}>
                  <span style={{ width: 170, fontSize: 18, fontWeight: 700, color: MUTED, letterSpacing: '.06em', textTransform: 'uppercase' }}>{k}</span>
                  <span style={{ flex: 1 }}>{w}</span>
                  <Switch on={on ? prog(t, at + 0.3, 0.4) : 0} />
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 28 }}>
              <div className="kit-card kit-ui" style={{ padding: '22px 26px', ...enter(t, 254.64, { y: 30, easing: BACK }) }}>
                <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Keep a copy</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 21 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <SheetIcon size={26} /> budget.xlsx
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, ...enter(t, 255.0, { x: -16, y: 0 }) }}>
                    <SheetIcon size={26} /> budget (backup).xlsx
                  </div>
                </div>
              </div>
              <div className="kit-card kit-ui" style={{ padding: '22px 26px', ...enter(t, 255.84, { y: 30, easing: BACK }) }}>
                <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 14 }}>Review before it runs</div>
                <div className="kit-mono" style={{ fontSize: 19, background: '#F7F8F3', borderRadius: 10, padding: '8px 12px' }}>
                  B1 growth: <span style={{ color: RED, textDecoration: 'line-through' }}>5%</span> → <span style={{ color: GREEN, fontWeight: 600 }}>7%</span>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <div style={{ padding: '8px 18px', borderRadius: 10, background: t >= 257.6 ? GREEN : LIME, color: '#fff', fontWeight: 700, fontSize: 19, transform: `scale(${t >= 257.6 && t < 257.9 ? 0.94 : 1})` }}>{t >= 257.6 ? '✓ Approved' : 'Approve'}</div>
                  <div style={{ padding: '8px 18px', borderRadius: 10, border: `2px solid ${LINE}`, fontWeight: 600, fontSize: 19, opacity: t >= 257.6 ? 0.4 : 1 }}>Reject</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 18 — From tasks to workflows */}
      <Scene t={t} index={17}>
        <div className="kit-label" style={enter(t, 263.1, { y: 14 })}>Bringing it together</div>
        <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 263.2, { dur: 0.9, y: 34 }) }}>
          The opportunity <span className="kit-mark" style={markStyle(t, 266.48)}>keeps growing.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 110 }}>
          <div className="kit-card" style={{ width: 560, padding: '34px 38px', ...enter(t, 267.52, { x: -30, y: 0 }) }}>
            <div className="kit-ui" style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
              {[0, 1, 2].map((i) => (
                <SheetIcon key={i} size={40} />
              ))}
            </div>
            <div className="kit-h3">Speeding up individual spreadsheet tasks</div>
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Arrow t={t} at={269.6} w={440} />
          </div>
          <div className="kit-card" style={{ width: 560, padding: '34px 38px', borderColor: GREEN, background: '#F7FCF2', ...enter(t, 270.08, { x: 30, y: 0, easing: BACK }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  {i > 0 && <div style={{ width: 20, height: 4, background: GREEN }} />}
                  <div style={{ width: 40, height: 40, borderRadius: 20, background: LIME, display: 'grid', placeItems: 'center' }}>
                    <Sparkle size={22} color="#fff" />
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div className="kit-h3">Delegating entire analytical workflows</div>
          </div>
        </div>
      </Scene>

      {/* 19 — Delegate / verify / judge */}
      <Scene t={t} index={18}>
        <div className="kit-label" style={enter(t, 272.8, { y: 14 })}>The key is knowing</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 36, marginTop: 30 }}>
          {(
            [
              ['What to', 'delegate', 274.56, <Sparkle key="s" size={56} />],
              ['What to', 'verify', 275.68, <Check key="c" size={56} />],
              ['Where your', 'judgment adds the most value', 277.44, <svg key="j" width={56} height={56} viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill={INK} /><path d="M12 5v14M6 9l6-3 6 3M4.5 14l1.5-5 1.5 5a1.6 1.6 0 01-3 0zM16.5 14l1.5-5 1.5 5a1.6 1.6 0 01-3 0z" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinejoin="round" /></svg>],
            ] as const
          ).map(([a, b, at, icon]) => (
            <div key={b} className="kit-card" style={{ height: 520, padding: '44px 44px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', ...enter(t, at - 0.3, { y: 50, easing: BACK }) }}>
              {icon}
              <div>
                <div className="kit-ui" style={{ fontSize: 34, color: MUTED }}>{a}</div>
                <div className="kit-h2" style={{ fontSize: b.length > 10 ? 58 : 84, marginTop: 8 }}>
                  <span className="kit-mark" style={markStyle(t, at + 0.2)}>{b}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 20 — You remain responsible */}
      <Scene t={t} index={19} padStyle={{ opacity: 1 - prog(t, 287.0, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 279.5, { y: 14 })}>AI for data analysis</div>
        <div className="kit-h1" style={{ fontSize: 104, ...enter(t, 279.6, { dur: 0.9, y: 34 }) }}>
          You remain <span className="kit-mark" style={markStyle(t, 280.8)}>responsible.</span>
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 80 }}>
          {(
            [
              ['The analysis', 282.12],
              ['The interpretation', 282.88],
              ['The decisions that follow', 284.48],
            ] as const
          ).map(([w, at]) => (
            <div key={w} style={enter(t, at, { y: 20, easing: BACK })}>
              <Pill on style={{ fontSize: 34, padding: '20px 36px' }}>
                <Check size={34} /> {w}
              </Pill>
            </div>
          ))}
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const AiDataAnalysis: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_DATA_ANALYSIS_TITLE_FRAMES}>
      <TitleCardGreen label="DATA ANALYSIS" title="AI for Data Analysis" />
    </Sequence>
    <Sequence from={AI_DATA_ANALYSIS_TITLE_FRAMES}>
      <AiDataAnalysisBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);

