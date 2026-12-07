import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolateColors,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  Arrow,
  BACK,
  Check,
  Cross,
  FileIcon,
  GREEN,
  INK,
  IN_OUT,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  RED,
  Toggle,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();

// AI Image Generation — custom concept composition (Lead with AI), built with the demo kit (src/kit).
// VO: audio/ai-image-generation.mp3 (Daan, ElevenLabs v4, one take, 264.08s of speech). Every cue is in
// SECONDS of the VO, from the Scribe word timestamps in src/data/ai-image-generation.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// All example visuals (sketch, diagrams, charts, tool mocks) are drawn in code, no media files needed.
//
//  #  scene                                start   VO cue
//  1  Your thinking                        0.00    "You're likely sitting on valuable thinking…"
//  2  The visual bottleneck                13.25   "You wait on design…"
//  3  An always-available assistant        25.73   "AI image generation can significantly reduce…"
//  4  Beyond text                          42.69   "Generative AI creates new content…"
//  5  How it works                         57.65   "So how does that work?"
//  6  Patterns, not judgment               76.62   "It relies on learned patterns…"
//  7  The power                            85.52   "The power is speed, range, and flexibility."
//  8  Start with what you have             100.96  "You can also start with something you already have."
//  9  The limits                           114.53  "The limits matter just as much."
//  10 The polish trap                      132.61  "And the more polished the visual looks…"
//  11 Highest-value uses                   137.97  "Some of the highest-value uses…"
//  12 Structured and editable              154.48  "But when accuracy or editability matters…"
//  13 Three places                         168.48  "You'll find these capabilities in three broad places."
//  14 The workflow                         198.90  "Across all of them, the workflow is broadly the same."
//  15 Close                                249.89  "Used well, AI image generation compresses the distance…"

export const AI_IMAGE_GEN_DURATION_S = 265.8;
export const AI_IMAGE_GEN_TITLE_FRAMES = 90;

const STARTS = [0, 13.25, 25.73, 42.69, 57.65, 76.62, 85.52, 100.96, 114.53, 132.61, 137.97, 154.48, 168.48, 198.9, 249.89];
const Scene = makeScene(STARTS, 0.5);

// Reveal slightly ahead of the spoken word so it is readable on the onset
const LEAD = 0.15;
const e = (t: number, at: number, o?: Parameters<typeof enter>[2]) => enter(t, at - LEAD, o);
const pop = (t: number, at: number) => enter(t, at - LEAD, { y: 0, scale: 0.85, easing: BACK, dur: 0.6 });

const card: React.CSSProperties = { background: '#fff', border: `2px solid ${LINE}`, borderRadius: 22, boxSizing: 'border-box' };
const STEPS = ['Sign', 'Set up', 'Train', 'Go live'];

// Brand-neutral icons and prompt box (the kit's Spark and Composer read as Claude; this video is tool-agnostic)
const Bulb: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 00-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0012 3z" fill={LIME_SOFT} />
  </svg>
);
const AssistantDot: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: INK, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 700, fontSize: size * 0.38, flex: 'none' }}>AI</div>
);
const PromptBox: React.FC<{ text: string; caret?: boolean; w?: number }> = ({ text, caret, w = 470 }) => (
  <div className="kit-card kit-ui" style={{ width: w, padding: '20px 22px 16px', borderRadius: 20, boxShadow: '0 10px 30px rgba(0,0,0,.06)' }}>
    <div style={{ fontSize: 26, minHeight: 36, color: text ? INK : '#A8A8A8' }}>
      {text || 'Describe the visual you need'}
      {caret && <span style={{ display: 'inline-block', width: 2, height: 28, background: INK, marginLeft: 2, verticalAlign: -4 }} />}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontSize: 28, color: MUTED, lineHeight: 1 }}>+</div>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: GREEN, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 22 }}>↑</div>
    </div>
  </div>
);

// ── Example visuals ─────────────────────────────────────────────────────────

// A rectangle drawn as if by hand: corners jittered by a fixed seed
const wobble = (x: number, y: number, w: number, h: number, s: number) => {
  const j = (k: number) => Math.sin(s * 12.9898 + k * 78.233) * 4;
  return `M${x + j(1)} ${y + j(2)} Q${x + w / 2} ${y - 3 + j(3)} ${x + w + j(4)} ${y + j(5)} Q${x + w + 4 + j(6)} ${y + h / 2} ${x + w + j(7)} ${y + h + j(8)} Q${x + w / 2} ${y + h + 4 + j(9)} ${x + j(10)} ${y + h + j(11)} Q${x - 3 + j(12)} ${y + h / 2} ${x + j(1)} ${y + j(2)}`;
};

type DiagramProps = {
  w: number;
  sketch?: number; // 1 = hand-drawn, 0 = clean
  brand?: number; // 0 = neutral, 1 = brand colours
  steps?: string[];
  wrong?: number; // draws a wrong connection (step 1 → step 3, skipping step 2)
  draw?: number; // arrows draw on 0→1
  boxStyle?: (i: number) => { fill?: string; stroke?: string; text?: string; scale?: number } | undefined;
};
// A left-to-right process diagram, as SVG. Height = w * 0.3.
const Diagram: React.FC<DiagramProps> = ({ w, sketch = 0, brand = 0, steps = STEPS, wrong = 0, draw = 1, boxStyle }) => {
  const h = w * 0.3;
  const n = steps.length;
  const gap = w * 0.07;
  const bw = (w - gap * (n - 1)) / n;
  const bh = h * 0.5;
  const y = h * 0.32;
  const fill = interpolateColors(brand, [0, 1], ['#ffffff', LIME_SOFT]);
  const stroke = interpolateColors(brand, [0, 1], ['#BDBDB5', GREEN]);
  const fs = bw * 0.19;
  return (
    <svg width={w} height={h} style={{ overflow: 'visible', display: 'block' }}>
      {steps.map((s, i) => {
        const x = i * (bw + gap);
        const st = boxStyle?.(i) ?? {};
        const sc = st.scale ?? 1;
        return (
          <g key={i} transform={`translate(${x + bw / 2} ${y + bh / 2}) scale(${sc}) translate(${-(x + bw / 2)} ${-(y + bh / 2)})`}>
            {/* clean */}
            <g opacity={1 - sketch}>
              <rect x={x} y={y} width={bw} height={bh} rx={bh * 0.18} fill={st.fill ?? fill} stroke={st.stroke ?? stroke} strokeWidth={3} />
              <circle cx={x + bh * 0.26} cy={y + bh * 0.26} r={bh * 0.13} fill={brand > 0.5 ? GREEN : INK} />
              <text x={x + bh * 0.26} y={y + bh * 0.26 + fs * 0.12} fontSize={fs * 0.62} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontFamily="Public Sans" fontWeight={700}>
                {i + 1}
              </text>
              <text x={x + bw / 2} y={y + bh * 0.62} fontSize={fs} textAnchor="middle" dominantBaseline="middle" fill={st.text ?? INK} fontFamily="Public Sans" fontWeight={600}>
                {s}
              </text>
            </g>
            {/* hand-drawn */}
            <g opacity={sketch}>
              <path d={wobble(x, y, bw, bh, i + 1)} fill="none" stroke="#5A5A5A" strokeWidth={3} strokeLinecap="round" />
              <text x={x + bw / 2} y={y + bh * 0.55} fontSize={fs * 1.05} textAnchor="middle" dominantBaseline="middle" fill="#5A5A5A" fontFamily="IBM Plex Serif" fontStyle="italic">
                {s.toLowerCase()}
              </text>
            </g>
          </g>
        );
      })}
      {steps.slice(0, -1).map((_, i) => {
        if (wrong > 0 && i === 1) return null;
        const x1 = i * (bw + gap) + bw + 6;
        const x2 = (i + 1) * (bw + gap) - 8;
        const yy = y + bh / 2;
        const p = Math.min(1, Math.max(0, draw * n - i * 0.8));
        return (
          <g key={i} opacity={p > 0 ? 1 : 0}>
            <line x1={x1} y1={yy + sketch * 3} x2={x1 + (x2 - x1) * p} y2={yy - sketch * 2} stroke={sketch > 0.5 ? '#5A5A5A' : stroke} strokeWidth={3.5} strokeLinecap="round" />
            {p > 0.95 && <path d={`M${x2 - 12} ${yy - 9} L${x2} ${yy} L${x2 - 12} ${yy + 9}`} fill="none" stroke={sketch > 0.5 ? '#5A5A5A' : stroke} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      {wrong > 0.95 && (() => {
        const xb = 2 * (bw + gap) + bw / 2;
        return <path d={`M${xb - 14} ${y - 26} L${xb} ${y - 8} L${xb + 12} ${y - 28}`} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
      })()}
      {wrong > 0 && (() => {
        const xa = bw / 2;
        const xb = 2 * (bw + gap) + bw / 2;
        const len = 900;
        return (
          <path
            d={`M${xa} ${y - 4} C${xa + 30} ${y - h * 0.75}, ${xb - 30} ${y - h * 0.75}, ${xb} ${y - 8}`}
            fill="none"
            stroke={RED}
            strokeWidth={6}
            strokeDasharray={len}
            strokeDashoffset={len * (1 - wrong)}
            strokeLinecap="round"
          />
        );
      })()}
    </svg>
  );
};

// Marker ring that pops onto an area to point out a flaw
const Ring: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; color?: string; round?: boolean }> = ({ t, at, x, y, w, h, color = RED, round }) => {
  const p = prog(t, at - LEAD, 0.5, BACK);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        border: `5px solid ${color}`,
        borderRadius: round ? '50%' : 18,
        opacity: Math.min(1, p * 1.5),
        transform: `scale(${1.25 - 0.25 * p})`,
        boxSizing: 'border-box',
      }}
    />
  );
};

const Photo: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 14, overflow: 'hidden', position: 'relative', background: 'linear-gradient(#F7C59F 0%, #F3A683 45%, #6D8FB3 100%)' }}>
    <div style={{ position: 'absolute', left: w * 0.6, top: h * 0.22, width: w * 0.2, height: w * 0.2, borderRadius: '50%', background: '#FFE7B8' }} />
    <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
      <polygon points={`0,${h * 0.75} ${w * 0.28},${h * 0.42} ${w * 0.5},${h * 0.68} ${w * 0.72},${h * 0.38} ${w},${h * 0.7} ${w},${h} 0,${h}`} fill="#3E5A73" />
      <polygon points={`0,${h * 0.88} ${w * 0.35},${h * 0.66} ${w * 0.7},${h * 0.85} ${w},${h * 0.74} ${w},${h} 0,${h}`} fill="#243B4F" />
    </svg>
  </div>
);
const Illustration: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 14, overflow: 'hidden', position: 'relative', background: '#FFF6E5' }}>
    <svg width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
      <circle cx="30" cy="38" r="20" fill={LIME_SOFT} />
      <rect x="48" y="44" width="34" height="38" rx="6" fill="#F4B860" />
      <circle cx="65" cy="34" r="9" fill="#E07A5F" />
      <path d="M10 85 Q 30 65 50 85 T 90 85" stroke={GREEN} strokeWidth="4" fill="none" />
      <circle cx="22" cy="70" r="5" fill="#3D405B" />
    </svg>
  </div>
);
const TextLines: React.FC<{ w: number; h: number; rows?: number }> = ({ w, h, rows = 7 }) => (
  <div style={{ width: w, height: h, borderRadius: 14, background: '#FAFAF7', padding: w * 0.1, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: h * 0.06 }}>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={{ height: h * 0.045, borderRadius: 4, background: '#D9D9D2', width: `${[92, 100, 86, 97, 74, 95, 60, 88, 80][i % 9]}%` }} />
    ))}
  </div>
);

type Bar = { label: string; value: number; shown: string };
const Bars: React.FC<{ w: number; h: number; bars: Bar[]; color?: string }> = ({ w, h, bars, color = LIME }) => (
  <div style={{ width: w, height: h, display: 'flex', alignItems: 'flex-end', gap: w * 0.08, padding: `0 ${w * 0.06}px`, boxSizing: 'border-box' }}>
    {bars.map((b) => (
      <div key={b.label} className="kit-ui" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ fontWeight: 700, fontSize: h * 0.11 }}>{b.shown}</div>
        <div style={{ width: '100%', height: h * 0.62 * b.value, background: color, borderRadius: '8px 8px 0 0' }} />
        <div style={{ fontSize: h * 0.08, color: MUTED }}>{b.label}</div>
      </div>
    ))}
  </div>
);

// Four nodes in a square; the link 2→4 is missing (shown dashed red when `missing` > 0)
const Framework: React.FC<{ w: number; missing?: number; labels?: string[] }> = ({ w, missing = 0, labels = ['Vision', 'People', 'Process', 'Tools'] }) => {
  const r = w * 0.13;
  const pts = [
    [w * 0.22, w * 0.2],
    [w * 0.78, w * 0.2],
    [w * 0.22, w * 0.68],
    [w * 0.78, w * 0.68],
  ];
  const links: [number, number][] = [
    [0, 1],
    [0, 2],
    [2, 3],
    [0, 3],
  ];
  return (
    <svg width={w} height={w * 0.88} style={{ overflow: 'visible', display: 'block' }}>
      {links.map(([a, b]) => (
        <line key={`${a}${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#BDBDB5" strokeWidth={4} />
      ))}
      <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[3][0]} y2={pts[3][1]} stroke={RED} strokeWidth={4} strokeDasharray="10 10" opacity={missing} />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i === 0 ? LIME_SOFT : '#fff'} stroke={i === 0 ? GREEN : '#BDBDB5'} strokeWidth={3} />
          <text x={x} y={y + 2} fontSize={r * 0.42} textAnchor="middle" dominantBaseline="middle" fontFamily="Public Sans" fontWeight={600} fill={INK}>
            {labels[i]}
          </text>
        </g>
      ))}
    </svg>
  );
};

const Donut: React.FC<{ size: number; parts: { v: number; c: string }[] }> = ({ size, parts }) => {
  const r = size * 0.36;
  const C = 2 * Math.PI * r;
  const total = parts.reduce((s, p) => s + p.v, 0);
  let acc = 0;
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      {parts.map((p, i) => {
        const len = (p.v / total) * C;
        const el = (
          <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.c} strokeWidth={size * 0.16} strokeDasharray={`${len - 4} ${C}`} strokeDashoffset={-acc} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        );
        acc += len;
        return el;
      })}
    </svg>
  );
};

// Small line icons for the "your thinking" notes
const NoteIcon: React.FC<{ kind: 'process' | 'framework' | 'list' | 'view' }> = ({ kind }) => (
  <svg width={64} height={64} viewBox="0 0 64 64" fill="none" stroke={GREEN} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'process' && (
      <>
        <rect x="4" y="24" width="14" height="14" rx="3" />
        <rect x="25" y="24" width="14" height="14" rx="3" />
        <rect x="46" y="24" width="14" height="14" rx="3" />
        <path d="M18 31h7M39 31h7" />
      </>
    )}
    {kind === 'framework' && (
      <>
        <rect x="8" y="8" width="20" height="20" rx="3" />
        <rect x="36" y="8" width="20" height="20" rx="3" />
        <rect x="8" y="36" width="20" height="20" rx="3" />
        <rect x="36" y="36" width="20" height="20" rx="3" fill={LIME_SOFT} />
      </>
    )}
    {kind === 'list' && (
      <>
        <path d="M22 16h34M22 32h34M22 48h26" />
        <circle cx="10" cy="16" r="3" />
        <circle cx="10" cy="32" r="3" />
        <circle cx="10" cy="48" r="3" />
      </>
    )}
    {kind === 'view' && <path d="M8 12h48v30H30l-12 10V42H8z" />}
  </svg>
);

const SlideThumb: React.FC<{ w: number; children?: React.ReactNode; title?: boolean }> = ({ w, children, title = true }) => (
  <div style={{ ...card, width: w, height: w * 0.5625, borderRadius: 12, padding: w * 0.07, display: 'flex', flexDirection: 'column', gap: w * 0.04, overflow: 'hidden' }}>
    {title && <div style={{ height: w * 0.05, width: '55%', background: INK, borderRadius: 4 }} />}
    {children ?? (
      <>
        {[80, 70, 76].map((p, i) => (
          <div key={i} style={{ display: 'flex', gap: w * 0.03, alignItems: 'center' }}>
            <div style={{ width: w * 0.025, height: w * 0.025, borderRadius: '50%', background: MUTED }} />
            <div style={{ height: w * 0.025, width: `${p}%`, background: '#D9D9D2', borderRadius: 3 }} />
          </div>
        ))}
      </>
    )}
  </div>
);

const Caption: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600, marginTop: 18, textAlign: 'center', ...style }}>
    {children}
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-image-generation.mp3')} />}

      {/* 1 — Your thinking */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={e(t, 0.2, { y: 14 })}>AI image generation</div>
        <div className="kit-h1" style={e(t, 0.3, { dur: 0.9, y: 34 })}>
          You're sitting on <span className="kit-mark" style={markStyle(t, 1.3)}>valuable thinking.</span>
        </div>
        <div style={{ display: 'flex', gap: 36, marginTop: 70 }}>
          {(
            [
              ['Processes', 'process', 2.96, -2],
              ['Frameworks', 'framework', 4.36, 1.5],
              ['Instructions', 'list', 5.28, -1],
              ['Points of view', 'view', 6.0, 2],
            ] as const
          ).map(([label, kind, at, rot]) => (
            <div key={label} style={{ ...pop(t, at), flex: 1 }}>
              <div style={{ ...card, background: '#FFFDF3', borderColor: '#EEE7C8', padding: '30px 30px 34px', transform: `rotate(${rot}deg)`, boxShadow: '0 10px 26px rgba(0,0,0,.06)' }}>
                <NoteIcon kind={kind} />
                <div className="kit-h3" style={{ marginTop: 18 }}>{label}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="kit-row" style={{ gap: 22, marginTop: 70, ...e(t, 7.6, { y: 16 }) }}>
          <span className="kit-body kit-muted">Turning it into a visual is often</span>
          {(
            [
              ['slow', 10.56],
              ['expensive', 11.36],
              ['complicated', 12.48],
            ] as const
          ).map(([w, at]) => (
            <span key={w} className="kit-pill" style={{ ...pop(t, at), color: RED, borderColor: '#F1C7B4' }}>
              {w}
            </span>
          ))}
        </div>
      </Scene>

      {/* 2 — The visual bottleneck */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={e(t, 13.5, { y: 14 })}>The bottleneck</div>
        <div style={{ display: 'flex', gap: 48 }}>
          {/* wait on design */}
          <div style={{ flex: 1, ...e(t, 14.48) }}>
            <div style={{ ...card, height: 300, padding: 30, display: 'flex', flexDirection: 'column', gap: 18 }} className="kit-ui">
              <div style={{ fontSize: 20, color: MUTED, fontWeight: 600, letterSpacing: '.08em' }}>DESIGN REQUEST #214</div>
              <div style={{ fontSize: 28, fontWeight: 600 }}>Diagram for onboarding deck</div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 'auto' }}>
                <span className="kit-tag" style={{ background: '#FDEBD3' }}>In queue</span>
                <span style={{ fontSize: 24, color: MUTED }}>Day {Math.min(9, 1 + Math.floor(prog(t, 14.8, 4, Easing.linear) * 8))}</span>
              </div>
            </div>
            <Caption>You wait on design</Caption>
          </div>
          {/* same tired layouts */}
          <div style={{ flex: 1, ...e(t, 16.6) }}>
            <div style={{ height: 300, position: 'relative' }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ position: 'absolute', left: 20 + i * 34, top: 10 + i * 34 }}>
                  <SlideThumb w={430} />
                </div>
              ))}
            </div>
            <Caption>The same tired layouts</Caption>
          </div>
          {/* skip visuals */}
          <div style={{ flex: 1, ...e(t, 18.8) }}>
            <div style={{ ...card, height: 300, overflow: 'hidden' }}>
              <TextLines w={516} h={296} rows={9} />
            </div>
            <Caption>Or no visuals at all</Caption>
          </div>
        </div>
        {/* the idea that doesn't travel */}
        <div style={{ position: 'relative', height: 150, marginTop: 70, ...e(t, 21.1) }}>
          {(() => {
            const far = prog(t, 23.44 - LEAD, 1.2);
            const blur = prog(t, 24.4 - LEAD, 0.8) * 2.5;
            return (
              <>
                <div className="kit-pill" style={{ position: 'absolute', left: 0, top: 40, borderColor: GREEN, background: LIME_SOFT }}>
                  <Bulb size={30} /> Your idea
                </div>
                <div style={{ position: 'absolute', left: 290, top: 68, width: 1100, height: 6, background: `linear-gradient(90deg, ${GREEN} 0%, ${GREEN} ${30 - 10 * far}%, rgba(63,122,31,0) ${60 - 20 * far}%)`, borderRadius: 3 }} />
                <div className="kit-pill" style={{ position: 'absolute', right: 0, top: 40, filter: `blur(${blur}px)`, opacity: 1 - 0.35 * far, color: MUTED }}>
                  Your audience
                </div>
                <div className="kit-ui" style={{ position: 'absolute', left: 560, top: 100, fontSize: 26, color: MUTED, ...e(t, 23.44, { y: 8 }) }}>
                  doesn't travel as far, or as clearly
                </div>
              </>
            );
          })()}
        </div>
      </Scene>

      {/* 3 — An always-available visual assistant */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={e(t, 26.8, { y: 14 })}>AI image generation</div>
        <div className="kit-h2" style={e(t, 26.9, { dur: 0.9, y: 30 })}>
          An <span className="kit-mark" style={markStyle(t, 32.56)}>always-available</span> visual assistant
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 56 }}>
          <div style={e(t, 33.8)}>
            <PromptBox w={560} text={typed(t, 35.3, 'Turn our 4-step onboarding process into a clean diagram', 1.8)} caret={t > 35.2 && t < 37.3} />
          </div>
          <div style={e(t, 36.9, { y: 0 })}>
            <Arrow t={t} at={36.9} w={110} />
          </div>
          <div style={{ ...card, padding: '28px 34px', ...pop(t, 37.44) }}>
            <Diagram w={760} draw={prog(t, 37.5, 1.2)} />
          </div>
        </div>
        <div className="kit-row" style={{ gap: 30, marginTop: 50 }}>
          <div className="kit-body kit-muted" style={{ ...e(t, 38.9, { y: 10 }), marginRight: 10 }}>Reuse it in</div>
          {(
            [
              ['Presentations', 39.48, 'slide'],
              ['Documents', 40.72, 'doc'],
              ['Messages', 42.24, 'chat'],
            ] as const
          ).map(([label, at, kind]) => (
            <div key={label} className="kit-row" style={{ gap: 16, ...pop(t, at) }}>
              {kind === 'slide' && (
                <SlideThumb w={170}>
                  <Diagram w={120} />
                </SlideThumb>
              )}
              {kind === 'doc' && (
                <div style={{ ...card, width: 96, height: 124, borderRadius: 10, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ height: 6, background: '#D9D9D2', borderRadius: 3 }} />
                  <Diagram w={72} />
                  <div style={{ height: 6, background: '#D9D9D2', borderRadius: 3, width: '80%' }} />
                  <div style={{ height: 6, background: '#D9D9D2', borderRadius: 3 }} />
                </div>
              )}
              {kind === 'chat' && (
                <div style={{ background: LIME_SOFT, borderRadius: '18px 18px 4px 18px', padding: '14px 16px' }}>
                  <Diagram w={130} />
                </div>
              )}
              <span className="kit-ui" style={{ fontSize: 28, fontWeight: 600 }}>{label}</span>
            </div>
          ))}
        </div>
      </Scene>

      {/* 4 — Beyond text */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={e(t, 43.68, { y: 14 })}>Generative AI</div>
        <div className="kit-h2" style={e(t, 43.68, { dur: 0.9, y: 30 })}>
          New content from learned patterns.
        </div>
        <div className="kit-h2 kit-muted" style={e(t, 48.2, { dur: 0.9, y: 30 })}>
          And it goes <span className="kit-mark" style={{ ...markStyle(t, 48.72), color: INK }}>beyond text.</span>
        </div>
        <div style={{ display: 'flex', gap: 36, marginTop: 70 }}>
          {(
            [
              ['Text', 49.12],
              ['Photorealistic images', 52.4],
              ['Illustrations', 54.84],
              ['Diagrams', 55.84],
              ['Infographics', 56.84],
            ] as const
          ).map(([label, at], i) => (
            <div key={label} style={{ flex: 1, ...pop(t, at) }}>
              <div style={{ ...card, height: 300, padding: 16, display: 'grid', placeItems: 'center', opacity: i === 0 ? 0.55 : 1 }}>
                {i === 0 && <TextLines w={290} h={264} />}
                {i === 1 && <Photo w={290} h={264} />}
                {i === 2 && <Illustration w={290} h={264} />}
                {i === 3 && <Diagram w={290} steps={['Plan', 'Do', 'Check']} />}
                {i === 4 && (
                  <Bars w={290} h={250} bars={[{ label: 'Q1', value: 0.45, shown: '12' }, { label: 'Q2', value: 0.7, shown: '19' }, { label: 'Q3', value: 1, shown: '27' }]} />
                )}
              </div>
              <Caption style={{ color: i === 0 ? MUTED : INK }}>{label}</Caption>
            </div>
          ))}
        </div>
      </Scene>

      {/* 5 — How it works */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={e(t, 58.8, { y: 14 })}>How it works</div>
        <div style={{ position: 'relative', height: 760 }}>
          {/* A: learning language ↔ visual from training data */}
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(t, 67.1, 0.5) }}>
            <div className="kit-h2" style={e(t, 60.64, { dur: 0.9, y: 30 })}>
              Models learn how <span className="kit-mark" style={markStyle(t, 63.12)}>language</span> and{' '}
              <span className="kit-mark" style={markStyle(t, 63.92)}>visuals</span> relate.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 30, marginTop: 70 }}>
              {(
                [
                  ['"sunset over mountains"', 'photo'],
                  ['"four steps, left to right"', 'diagram'],
                  ['"playful, warm shapes"', 'illus'],
                  ['"growth by quarter"', 'bars'],
                ] as const
              ).map(([caption, kind], i) => (
                <div key={kind} style={{ ...e(t, 61.6 + i * 0.45), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div className="kit-ui kit-mono" style={{ fontSize: 23, color: GREEN, background: LIME_SOFT, padding: '8px 14px', borderRadius: 10 }}>{caption}</div>
                  <div style={{ width: 4, height: 34, background: LIME, opacity: prog(t, 62.3 + i * 0.45, 0.4) }} />
                  <div style={{ ...card, width: 330, height: 220, display: 'grid', placeItems: 'center', padding: 12 }}>
                    {kind === 'photo' && <Photo w={300} h={190} />}
                    {kind === 'diagram' && <Diagram w={300} />}
                    {kind === 'illus' && <Illustration w={300} h={190} />}
                    {kind === 'bars' && <Bars w={280} h={190} bars={[{ label: 'Q1', value: 0.45, shown: '' }, { label: 'Q2', value: 0.7, shown: '' }, { label: 'Q3', value: 1, shown: '' }]} />}
                  </div>
                </div>
              ))}
            </div>
            <div className="kit-row" style={{ gap: 16, marginTop: 44, justifyContent: 'center', ...e(t, 65.2, { y: 10 }) }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(30, 10px)', gap: 6 }}>
                {Array.from({ length: 60 }).map((_, i) => (
                  <div key={i} style={{ width: 10, height: 10, borderRadius: 3, background: i % 7 === 0 ? LIME : '#DADAD2', opacity: prog(t, 65.2 + (i % 30) * 0.03, 0.3) }} />
                ))}
              </div>
              <span className="kit-ui" style={{ fontSize: 26, color: MUTED, marginLeft: 16 }}>vast amounts of training data</span>
            </div>
          </div>
          {/* B: your input → model → visual */}
          <div style={{ position: 'absolute', inset: 0, opacity: prog(t, 67.2, 0.5) }}>
            <div className="kit-h2">You give it something to work from.</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 36, marginTop: 70 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 470 }}>
                {(
                  [
                    ['A description', 68.28],
                    ['A reference image', 69.04],
                    ['A rough sketch', 70.64],
                  ] as const
                ).map(([label, at], i) => (
                  <div key={label} className="kit-row" style={{ ...card, padding: '18px 22px', gap: 20, ...e(t, at, { x: -30, y: 0 }) }}>
                    <div style={{ width: 92, height: 64, borderRadius: 10, overflow: 'hidden', display: 'grid', placeItems: 'center', background: '#FAFAF7', flex: 'none' }}>
                      {i === 0 && <span className="kit-mono" style={{ fontSize: 30, color: GREEN }}>Aa</span>}
                      {i === 1 && <Photo w={92} h={64} />}
                      {i === 2 && <Diagram w={84} sketch={1} steps={['a', 'b', 'c']} />}
                    </div>
                    <span className="kit-ui" style={{ fontSize: 28, fontWeight: 600 }}>{label}</span>
                  </div>
                ))}
              </div>
              <div style={e(t, 71.8, { y: 0 })}>
                <Arrow t={t} at={71.8} w={110} />
              </div>
              <div style={{ ...pop(t, 71.92), width: 210, height: 210, borderRadius: '50%', background: LIME_SOFT, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', textAlign: 'center' }} className="kit-ui">
                <div>
                  <div style={{ fontSize: 40, fontWeight: 700 }}>AI</div>
                  <div style={{ fontSize: 20, color: GREEN, fontWeight: 600 }}>learned patterns</div>
                </div>
              </div>
              <div style={e(t, 73.6, { y: 0 })}>
                <Arrow t={t} at={73.6} w={110} />
              </div>
              <div style={{ ...card, padding: 26, ...pop(t, 74.4), position: 'relative' }}>
                <Diagram w={560} draw={prog(t, 74.5, 1)} />
                <div className="kit-row" style={{ gap: 12, marginTop: 12, ...e(t, 75.96, { y: 8 }) }}>
                  <Check size={30} />
                  <span className="kit-ui" style={{ fontSize: 24, fontWeight: 600 }}>Follows your instructions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 6 — Patterns, not judgment */}
      <Scene t={t} index={5}>
        <div className="kit-h1" style={e(t, 77.36, { dur: 0.9, y: 34 })}>
          It relies on <span className="kit-mark" style={markStyle(t, 78.32)}>learned patterns.</span>
        </div>
        <div className="kit-row" style={{ gap: 20, marginTop: 30, ...e(t, 79.76, { y: 20 }) }}>
          <Cross size={44} />
          <span className="kit-h2 kit-muted">Not human experience or judgment.</span>
        </div>
        <div className="kit-row" style={{ gap: 36, marginTop: 90 }}>
          <span className="kit-body kit-muted" style={e(t, 82.32, { y: 10 })}>That explains both</span>
          <span className="kit-pill" style={{ ...pop(t, 83.6), fontSize: 40, padding: '20px 40px', borderColor: GREEN, background: LIME_SOFT }}>The power</span>
          <span className="kit-pill" style={{ ...pop(t, 84.72), fontSize: 40, padding: '20px 40px', borderColor: '#F1C7B4', color: RED }}>The limits</span>
        </div>
      </Scene>

      {/* 7 — The power */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={e(t, 86.3, { y: 14 })}>The power</div>
        <div className="kit-row" style={{ gap: 24 }}>
          {(
            [
              ['Speed', 87.2],
              ['Range', 88.24],
              ['Flexibility', 88.72],
            ] as const
          ).map(([w, at]) => (
            <span key={w} className="kit-h2" style={{ ...e(t, at), marginRight: 30 }}>
              <span className="kit-mark" style={markStyle(t, at + 0.2)}>{w}.</span>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 70, marginTop: 70, alignItems: 'flex-start' }}>
          {/* idea → visual in seconds */}
          <div style={{ flex: '0 0 760px' }}>
            <div className="kit-row" style={{ gap: 24 }}>
              <div style={{ ...card, ...e(t, 90.96), padding: '26px 30px', borderStyle: 'dashed', width: 250 }} className="kit-ui">
                <div style={{ fontSize: 20, color: MUTED, fontWeight: 600, letterSpacing: '.08em' }}>ABSTRACT IDEA</div>
                <div className="kit-mono" style={{ fontSize: 22, marginTop: 10, lineHeight: 1.4 }}>"how a request moves through our team"</div>
              </div>
              <div style={e(t, 92.2, { y: 0 })}>
                <Arrow t={t} at={92.2} w={90} label={t > 93.0 ? `${Math.min(9, Math.max(1, Math.round(prog(t, 93.0, 1.2, Easing.linear) * 9)))} sec` : ''} />
              </div>
              <div style={{ ...card, padding: 20, ...pop(t, 92.4) }}>
                <Diagram w={340} steps={['Ask', 'Do', 'Close']} />
              </div>
            </div>
            <Caption style={{ textAlign: 'left', ...e(t, 93.12, { y: 8 }) }}>From idea to visual in seconds or minutes</Caption>
          </div>
          {/* several directions */}
          <div style={{ flex: 1, ...e(t, 95.04) }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ ...card, height: 150, padding: 12, display: 'grid', placeItems: 'center', ...pop(t, 96.2 + i * 0.22) }}>
                  {i === 0 && <Diagram w={320} steps={['Ask', 'Do', 'Close']} brand={1} />}
                  {i === 1 && <Framework w={140} labels={['Ask', 'Do', 'Close', 'Learn']} />}
                  {i === 2 && <Bars w={300} h={100} bars={[{ label: 'Ask', value: 0.3, shown: '' }, { label: 'Triage', value: 0.6, shown: '' }, { label: 'Do', value: 1, shown: '' }, { label: 'Close', value: 0.5, shown: '' }]} color={GREEN} />}
                  {i === 3 && <Diagram w={320} steps={['Ask', 'Do', 'Close']} sketch={0} brand={0.4} />}
                </div>
              ))}
            </div>
            <div className="kit-row" style={{ gap: 28, marginTop: 22 }}>
              <span className="kit-row kit-ui" style={{ gap: 10, fontSize: 24, color: MUTED, ...e(t, 97.92, { y: 8 }) }}>
                <Cross size={26} /> No design tool
              </span>
              <span className="kit-row kit-ui" style={{ gap: 10, fontSize: 24, color: MUTED, ...e(t, 99.04, { y: 8 }) }}>
                <Cross size={26} /> No designer brief
              </span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 8 — Start with what you have */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={e(t, 101.2, { y: 14 })}>Start with what you have</div>
        <div style={{ display: 'flex', gap: 30 }}>
          {(
            [
              ['Rough sketch', 104.0],
              ['Existing diagram', 105.12],
              ['Photograph', 106.64],
              ['Brand reference', 107.68],
            ] as const
          ).map(([label, at], i) => {
            const chosen = i === 0 ? prog(t, 109.12, 0.5) : 0;
            return (
              <div key={label} style={{ flex: 1, ...pop(t, at) }}>
                <div style={{ ...card, height: 170, display: 'grid', placeItems: 'center', borderColor: chosen > 0.5 ? GREEN : LINE, background: chosen > 0.5 ? '#FBFFF6' : '#fff', opacity: 1 - 0.45 * prog(t, 109.12, 0.5) * (i === 0 ? 0 : 1) }}>
                  {i === 0 && <Diagram w={340} sketch={1} />}
                  {i === 1 && <Diagram w={340} steps={['In', 'Review', 'Out']} />}
                  {i === 2 && <Photo w={300} h={140} />}
                  {i === 3 && (
                    <div className="kit-row" style={{ gap: 12 }}>
                      {[GREEN, LIME, LIME_SOFT, INK].map((c) => (
                        <div key={c} style={{ width: 52, height: 52, borderRadius: 12, background: c, border: `2px solid ${LINE}` }} />
                      ))}
                      <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 52, marginLeft: 8 }}>Aa</span>
                    </div>
                  )}
                </div>
                <Caption style={{ fontSize: 25, marginTop: 12 }}>{label}</Caption>
              </div>
            );
          })}
        </div>
        {(() => {
          const m1 = prog(t, 110.96 - LEAD, 1.0, IN_OUT); // transform: sketch → clean
          const m2 = prog(t, 111.84 - LEAD, 0.8, IN_OUT); // refine: brand colours
          const m3 = prog(t, 112.96 - LEAD, 0.9, IN_OUT); // adapt: onto a slide
          return (
            <div className="kit-row" style={{ gap: 50, marginTop: 46, ...e(t, 109.12) }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 330 }}>
                {(
                  [
                    ['Transform', 110.96, m1],
                    ['Refine', 111.84, m2],
                    ['Adapt', 112.96, m3],
                  ] as const
                ).map(([label, at, m]) => (
                  <span key={label} className="kit-pill" style={{ ...e(t, at, { x: -20, y: 0 }), borderColor: m > 0.5 ? GREEN : LINE, background: m > 0.5 ? LIME_SOFT : '#fff', fontSize: 32 }}>
                    {m > 0.5 ? <Check size={30} /> : <span style={{ width: 30 }} />} {label}
                  </span>
                ))}
              </div>
              <div style={{ position: 'relative', width: 1000, height: 420 }}>
                {/* slide frame that the diagram settles into */}
                <div style={{ ...card, position: 'absolute', inset: 0, opacity: m3, boxShadow: '0 18px 40px rgba(0,0,0,.08)' }}>
                  <div className="kit-h3" style={{ position: 'absolute', left: 48, top: 36, fontSize: 38, opacity: m3 }}>
                    How onboarding works
                  </div>
                  <div style={{ position: 'absolute', left: 48, top: 92, width: 70, height: 6, background: LIME, opacity: m3 }} />
                </div>
                <div style={{ position: 'absolute', left: 60 + 20 * m3, top: 90 + 70 * m3, transform: `scale(${1 - 0.1 * m3})`, transformOrigin: 'left top' }}>
                  <Diagram w={880} sketch={1 - m1} brand={m2} />
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 9 — The limits */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={e(t, 115.6, { y: 14 })}>The limits</div>
        <div className="kit-h2" style={e(t, 118.0, { dur: 0.9, y: 30 })}>
          Looks <span className="kit-mark" style={markStyle(t, 120.28)}>convincing.</span>{' '}
          <span style={{ ...e(t, 121.44, { y: 0 }), display: 'inline-block' }}>Subtly wrong.</span>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 64 }}>
          {/* wrong connection */}
          <div style={{ flex: 1, ...e(t, 124.28) }}>
            <div style={{ ...card, height: 330, position: 'relative', display: 'grid', placeItems: 'center', paddingTop: 50 }}>
              <Diagram w={480} wrong={prog(t, 125.4, 0.8, IN_OUT)} />
            </div>
            <Caption style={{ ...e(t, 126.28, { y: 8 }), display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
              <Cross size={30} /> A wrong connection
            </Caption>
          </div>
          {/* wrong number */}
          <div style={{ flex: 1, ...e(t, 127.32) }}>
            <div style={{ ...card, height: 330, position: 'relative', padding: '30px 20px 20px' }}>
              <Bars w={480} h={270} bars={[{ label: 'North', value: 0.4, shown: '32%' }, { label: 'South', value: 0.62, shown: '48%' }, { label: 'West', value: 1, shown: '27%' }]} />
              <Ring t={t} at={128.56} x={346} y={44} w={130} h={64} />
            </div>
            <Caption style={{ ...e(t, 129.2, { y: 8 }), display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
              <Cross size={30} /> A wrong number
            </Caption>
          </div>
          {/* missing relationship */}
          <div style={{ flex: 1, ...e(t, 129.92) }}>
            <div style={{ ...card, height: 330, position: 'relative', display: 'grid', placeItems: 'center' }}>
              <Framework w={300} missing={prog(t, 131.3, 0.5)} />
              <Ring t={t} at={131.52} x={348} y={70} w={110} h={200} round />
            </div>
            <Caption style={{ ...e(t, 132.0, { y: 8 }), display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
              <Cross size={30} /> A missing relationship
            </Caption>
          </div>
        </div>
      </Scene>

      {/* 10 — The polish trap */}
      <Scene t={t} index={9}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ flex: 1 }}>
            <div className="kit-h1" style={{ fontSize: 80, ...e(t, 133.7, { dur: 0.9, y: 34 }) }}>
              The more <span className="kit-mark" style={markStyle(t, 134.16)}>polished</span> it looks…
            </div>
            <div className="kit-h1 kit-muted" style={{ fontSize: 80, marginTop: 30, ...e(t, 136.08, { dur: 0.9, y: 34 }) }}>
              the easier errors are to miss.
            </div>
          </div>
          <div style={{ ...card, width: 640, padding: '40px 40px 80px', position: 'relative', boxShadow: '0 24px 60px rgba(0,0,0,.10)', ...e(t, 134.4, { scale: 0.94 }) }} className="kit-ui">
            <div style={{ fontSize: 20, color: MUTED, fontWeight: 600, letterSpacing: '.08em' }}>BUDGET SPLIT 2027</div>
            <div className="kit-row" style={{ gap: 40, marginTop: 20 }}>
              <Donut size={260} parts={[{ v: 45, c: GREEN }, { v: 30, c: LIME }, { v: 35, c: LIME_SOFT }]} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 28 }}>
                {(
                  [
                    ['People', '45%', GREEN],
                    ['Tools', '30%', LIME],
                    ['Training', '35%', LIME_SOFT],
                  ] as const
                ).map(([l, v, c]) => (
                  <div key={l} className="kit-row" style={{ gap: 14 }}>
                    <div style={{ width: 22, height: 22, borderRadius: 6, background: c }} />
                    <span style={{ width: 130 }}>{l}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            </div>
            <Ring t={t} at={137.3} x={498} y={92} w={110} h={196} />
            <div style={{ position: 'absolute', right: 40, bottom: 26, color: RED, fontSize: 26, fontWeight: 700, ...e(t, 137.5, { y: 8 }) }}>= 110%</div>
          </div>
        </div>
      </Scene>

      {/* 11 — Highest-value uses */}
      <Scene t={t} index={10}>
        <div className="kit-label" style={e(t, 139.2, { y: 14 })}>Highest-value uses</div>
        <div className="kit-h2" style={e(t, 139.5, { dur: 0.9, y: 30 })}>
          Visuals that clarify <span className="kit-mark" style={markStyle(t, 145.96)}>how something works.</span>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 56 }}>
          {(
            [
              ['Diagrams', 142.24],
              ['Frameworks', 143.4],
              ['Visual systems', 144.2],
            ] as const
          ).map(([label, at], i) => (
            <div key={label} style={{ flex: 1, ...pop(t, at) }}>
              <div style={{ ...card, height: 270, display: 'grid', placeItems: 'center', padding: 20 }}>
                {i === 0 && <Diagram w={470} brand={1} />}
                {i === 1 && <Framework w={250} />}
                {i === 2 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, width: 440 }}>
                    {['Plan', 'Build', 'Run', 'Learn', 'Share', 'Scale'].map((s, k) => (
                      <div key={s} className="kit-ui" style={{ borderRadius: 12, padding: '14px 10px', background: k % 2 ? LIME_SOFT : '#F4F4EF', borderTop: `5px solid ${k % 2 ? GREEN : INK}`, fontSize: 22, fontWeight: 600, textAlign: 'center' }}>
                        {s}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Caption>{label}</Caption>
            </div>
          ))}
        </div>
        <div className="kit-row" style={{ gap: 24, marginTop: 56 }}>
          <span className="kit-body kit-muted" style={{ ...e(t, 147.52, { y: 10 }), marginRight: 8 }}>Modern models are getting better at</span>
          {(
            [
              ['Text rendering', 150.64],
              ['Layout', 151.92],
              ['Following instructions', 152.68],
            ] as const
          ).map(([w, at]) => (
            <span key={w} className="kit-pill" style={pop(t, at)}>
              <Check size={28} /> {w}
            </span>
          ))}
        </div>
      </Scene>

      {/* 12 — Structured and editable */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={e(t, 154.8, { y: 14 })}>When accuracy or editability matters</div>
        <div style={{ display: 'flex', gap: 50, alignItems: 'stretch' }}>
          <div style={{ flex: 1.9, ...card, padding: 36, borderColor: GREEN, ...e(t, 157.2) }}>
            <div className="kit-tag">Structured &amp; editable</div>
            <div style={{ display: 'flex', gap: 30, marginTop: 30 }}>
              {/* structured diagram with selection handles */}
              <div style={{ flex: 1, ...pop(t, 158.96) }}>
                <div style={{ position: 'relative', height: 220, display: 'grid', placeItems: 'center', background: '#FAFAF7', borderRadius: 14 }}>
                  <Diagram w={290} steps={['In', 'Review', 'Out']} brand={1} />
                  {(() => {
                    const p = prog(t, 159.6, 0.4);
                    return (
                      <div style={{ position: 'absolute', left: 120, top: 77, width: 82, height: 66, border: `2px solid #2F80ED`, opacity: p }}>
                        {[[-5, -5], [72, -5], [-5, 56], [72, 56]].map(([x, y], k) => (
                          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 10, height: 10, background: '#fff', border: '2px solid #2F80ED' }} />
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <Caption style={{ fontSize: 24 }}>Structured diagrams</Caption>
              </div>
              {/* data-driven chart */}
              <div style={{ flex: 1, ...pop(t, 160.48) }}>
                <div style={{ height: 220, display: 'flex', gap: 10, background: '#FAFAF7', borderRadius: 14, padding: 14, boxSizing: 'border-box' }}>
                  <div className="kit-mono" style={{ fontSize: 17, lineHeight: 1.7, color: MUTED, borderRight: `2px solid ${LINE}`, paddingRight: 10 }}>
                    Q1 12<br />Q2 19<br />Q3 27
                  </div>
                  <Bars w={190} h={190} bars={[{ label: 'Q1', value: 0.44, shown: '12' }, { label: 'Q2', value: 0.7, shown: '19' }, { label: 'Q3', value: 1, shown: '27' }]} />
                </div>
                <Caption style={{ fontSize: 24 }}>Data-driven charts</Caption>
              </div>
              {/* editable slide elements */}
              <div style={{ flex: 1, ...pop(t, 162.2) }}>
                <div style={{ height: 220, display: 'grid', placeItems: 'center', background: '#FAFAF7', borderRadius: 14 }}>
                  <div style={{ position: 'relative' }}>
                    <SlideThumb w={250} />
                    <div style={{ position: 'absolute', left: 12, top: 10, width: 150, height: 26, border: '2px solid #2F80ED', opacity: prog(t, 162.8, 0.3) }} />
                    <div className="kit-ui" style={{ position: 'absolute', left: 166, top: 6, fontSize: 18, color: '#2F80ED', fontWeight: 700, opacity: prog(t, 162.8, 0.3) }}>T</div>
                  </div>
                </div>
                <Caption style={{ fontSize: 24 }}>Editable slide elements</Caption>
              </div>
            </div>
          </div>
          <div style={{ flex: 0.9, ...card, padding: 36, ...e(t, 164.08) }}>
            <div className="kit-tag" style={{ background: '#F1F1EC' }}>Static image</div>
            <div style={{ marginTop: 30, height: 220, borderRadius: 14, overflow: 'hidden', position: 'relative', display: 'grid', placeItems: 'center', background: '#FAFAF7', filter: 'saturate(.8)' }}>
              <Diagram w={300} steps={['In', 'Review', 'Out']} brand={1} />
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,0,0,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.05) 1px, transparent 1px)', backgroundSize: '12px 12px' }} />
            </div>
            <Caption style={{ fontSize: 24, color: MUTED }}>Pixels only</Caption>
          </div>
        </div>
        <div className="kit-h3" style={{ marginTop: 56, ...e(t, 165.12, { y: 16 }) }}>
          Choose based on <span className="kit-mark" style={markStyle(t, 166.8)}>how you'll use the visual.</span>
        </div>
      </Scene>

      {/* 13 — Three places */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={e(t, 169.4, { y: 14 })}>Where you'll find it</div>
        <div className="kit-h2" style={e(t, 169.4, { dur: 0.9, y: 30 })}>
          <span className="kit-mark" style={markStyle(t, 171.12)}>Three</span> broad places.
        </div>
        <div style={{ display: 'flex', gap: 44, marginTop: 56 }}>
          {/* assistants */}
          <div style={{ flex: 1, ...e(t, 173.32) }}>
            <div style={{ ...card, height: 360, padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }} className="kit-ui">
              <div style={{ alignSelf: 'flex-end', background: '#F1F1EC', borderRadius: '18px 18px 4px 18px', padding: '12px 18px', fontSize: 22, ...e(t, 176.48, { y: 8 }) }}>
                Turn these notes into a diagram
              </div>
              <div className="kit-row" style={{ gap: 12, alignItems: 'flex-start', ...e(t, 177.48, { y: 8 }) }}>
                <AssistantDot size={34} />
                <div style={{ ...card, padding: 14, borderRadius: 14 }}>
                  <Diagram w={340} brand={1} />
                </div>
              </div>
              <div style={{ alignSelf: 'flex-end', background: '#F1F1EC', borderRadius: '18px 18px 4px 18px', padding: '12px 18px', fontSize: 22, ...e(t, 178.24, { y: 8 }) }}>
                Make step 3 stand out
              </div>
            </div>
            <div className="kit-h3" style={{ marginTop: 22, fontSize: 34 }}>1 · General-purpose AI assistants</div>
            <div className="kit-ui kit-muted" style={{ fontSize: 24, marginTop: 6 }}>Generate, transform and refine through conversation</div>
          </div>
          {/* built in */}
          <div style={{ flex: 1, ...e(t, 180.96) }}>
            <div style={{ ...card, height: 360, overflow: 'hidden' }} className="kit-ui">
              <div className="kit-row" style={{ gap: 14, padding: '14px 18px', borderBottom: `2px solid ${LINE}`, background: '#FAFAF7' }}>
                {['B', 'I', '≡', '▦'].map((s) => (
                  <span key={s} style={{ fontSize: 22, color: MUTED, width: 26, textAlign: 'center' }}>{s}</span>
                ))}
                <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 20, fontWeight: 700, padding: '6px 14px', borderRadius: 10, background: prog(t, 185.4, 0.3) > 0.5 ? LIME_SOFT : '#fff', border: `2px solid ${prog(t, 185.4, 0.3) > 0.5 ? GREEN : LINE}` }}>
                  ✦ Create image
                </span>
              </div>
              <div style={{ padding: 26 }}>
                <SlideThumb w={470} title>
                  <div style={{ opacity: prog(t, 185.9, 0.6), marginTop: 10 }}>
                    <Diagram w={360} brand={1} />
                  </div>
                </SlideThumb>
              </div>
            </div>
            <div className="kit-h3" style={{ marginTop: 22, fontSize: 34 }}>2 · Built into your tools</div>
            <div className="kit-ui kit-muted" style={{ fontSize: 24, marginTop: 6, ...e(t, 188.0, { y: 6 }) }}>Productivity, design and presentation software</div>
          </div>
          {/* dedicated */}
          <div style={{ flex: 1, ...e(t, 191.68) }}>
            <div style={{ ...card, height: 360, padding: 22, display: 'flex', gap: 18 }} className="kit-ui">
              <div style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }}>
                <Photo w={300} h={316} />
              </div>
              <div style={{ width: 170, display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 6 }}>
                {(
                  [
                    ['Style', 0.7],
                    ['Detail', 0.45],
                    ['Variations', 0.85],
                  ] as const
                ).map(([l, v], k) => (
                  <div key={l}>
                    <div style={{ fontSize: 19, color: MUTED, fontWeight: 600 }}>{l}</div>
                    <div style={{ height: 6, background: LINE, borderRadius: 3, marginTop: 10, position: 'relative' }}>
                      <div style={{ position: 'absolute', left: 0, top: 0, height: 6, borderRadius: 3, background: GREEN, width: `${v * 100 * (0.4 + 0.6 * prog(t, 195.4 + k * 0.3, 0.8, IN_OUT))}%` }} />
                    </div>
                  </div>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                  {['16:9', '1:1', '4:5', '9:16'].map((r, k) => (
                    <div key={r} style={{ fontSize: 17, textAlign: 'center', padding: '6px 0', borderRadius: 8, border: `2px solid ${k === 0 ? GREEN : LINE}`, background: k === 0 ? LIME_SOFT : '#fff' }}>{r}</div>
                  ))}
                </div>
              </div>
            </div>
            <div className="kit-h3" style={{ marginTop: 22, fontSize: 34 }}>3 · Dedicated image tools</div>
            <div className="kit-ui kit-muted" style={{ fontSize: 24, marginTop: 6, ...e(t, 195.6, { y: 6 }) }}>Specialized capabilities, more creative control</div>
          </div>
        </div>
      </Scene>

      {/* 14 — The workflow */}
      <Scene t={t} index={13}>
        <Workflow t={t} />
      </Scene>

      {/* 15 — Close */}
      <Scene t={t} index={14}>
        {(() => {
          const close = prog(t, 253.2 - LEAD, 1.4, IN_OUT);
          const gapW = 1100 - 760 * close;
          return (
            <>
              <div className="kit-label" style={e(t, 250.9, { y: 14 })}>Used well</div>
              <div className="kit-row" style={{ gap: 0, justifyContent: 'center', marginTop: 20, ...e(t, 252.2, { y: 0 }) }}>
                <span className="kit-pill" style={{ fontSize: 36, padding: '22px 40px', borderColor: GREEN, background: LIME_SOFT }}>
                  <Bulb size={32} /> Thinking
                </span>
                <div style={{ width: gapW, height: 6, background: GREEN, margin: '0 20px', position: 'relative' }}>
                  <div className="kit-ui" style={{ position: 'absolute', top: -46, width: '100%', textAlign: 'center', fontSize: 24, color: GREEN, fontWeight: 600, ...e(t, 254.08, { y: 6 }) }}>
                    {close > 0.2 ? 'distance compressed' : ''}
                  </div>
                </div>
                <span className="kit-pill" style={{ fontSize: 36, padding: '22px 40px' }}>Communication</span>
              </div>
              <div className="kit-row" style={{ gap: 24, justifyContent: 'center', marginTop: 90 }}>
                {(
                  [
                    ['Less friction', 257.68],
                    ['Complex ideas, made visual', 259.44],
                  ] as const
                ).map(([w, at]) => (
                  <span key={w} className="kit-pill" style={pop(t, at)}>
                    <Check size={28} /> {w}
                  </span>
                ))}
              </div>
              <div className="kit-h1" style={{ textAlign: 'center', marginTop: 80, ...e(t, 261.5, { dur: 0.9, y: 34 }) }}>
                Ideas that <span className="kit-mark" style={markStyle(t, 262.8)}>travel further.</span>
              </div>
            </>
          );
        })()}
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 14: the five-step workflow, building one example visual ──────────
const WF = [
  { n: 'Set the target', at: 203.6 },
  { n: 'Provide the source material', at: 210.48 },
  { n: 'Specify the visual intent', at: 218.72 },
  { n: 'Iterate with feedback', at: 227.12 },
  { n: 'Finalize with accountability', at: 238.4 },
];
const Workflow: React.FC<{ t: number }> = ({ t }) => {
  const active = WF.reduce((a, s, i) => (t >= s.at - 0.6 ? i : a), -1);
  const panel = (i: number) => {
    const start = WF[i].at - 0.6;
    const end = i + 1 < WF.length ? WF[i + 1].at - 0.6 : 1e6;
    return { opacity: prog(t, start, 0.5) * (1 - prog(t, end, 0.4)), position: 'absolute', inset: 0 } as React.CSSProperties;
  };
  const row = (label: string, value: React.ReactNode, at: number) => (
    <div className="kit-row kit-ui" style={{ gap: 20, padding: '20px 0', borderBottom: `2px solid ${LINE}`, ...e(t, at, { x: 20, y: 0 }) }}>
      <span style={{ width: 210, fontSize: 24, color: MUTED, fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 30, fontWeight: 600 }}>{value}</span>
    </div>
  );
  // iterate panel: simplify (fewer steps), restructure (vertical emphasis), clarify (labels), then edit one element only
  const simp = prog(t, 228.88 - LEAD, 0.6);
  const edit = prog(t, 233.44 - LEAD, 0.6);
  return (
    <>
      <div className="kit-label" style={e(t, 199.4, { y: 14 })}>The workflow</div>
      <div className="kit-h2" style={e(t, 199.4, { dur: 0.9, y: 30 })}>
        Across all of them, <span className="kit-mark" style={markStyle(t, 200.32)}>the same five steps.</span>
      </div>
      <div style={{ display: 'flex', gap: 60, marginTop: 50 }}>
        <div style={{ width: 560, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {WF.map((s, i) => {
            const on = i === active;
            const done = i < active;
            return (
              <div key={s.n} className="kit-row kit-ui" style={{ gap: 20, padding: '18px 22px', borderRadius: 18, border: `2px solid ${on ? GREEN : LINE}`, background: on ? LIME_SOFT : '#fff', ...e(t, s.at - 0.6, { x: -24, y: 0 }) }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 700, background: on || done ? GREEN : '#F1F1EC', color: on || done ? '#fff' : MUTED, flex: 'none' }}>
                  {done ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: 29, fontWeight: on ? 700 : 500, color: on || done ? INK : MUTED }}>{s.n}</span>
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1, position: 'relative', height: 520 }}>
          {/* 1 target */}
          <div style={panel(0)}>
            <div style={{ ...card, padding: '20px 40px' }}>
              <div className="kit-tag" style={{ marginTop: 14 }}>Visual brief</div>
              {row('What it’s for', 'Explain how onboarding works', 205.2)}
              {row('Audience', 'Leadership team', 206.88)}
              {row('Where it’s used', 'Quarterly review deck', 207.84)}
            </div>
          </div>
          {/* 2 source material */}
          <div style={panel(1)}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
              {(
                [
                  ['Your notes', 212.96, 'file'],
                  ['Process doc', 213.44, 'file'],
                  ['Whiteboard sketch', 214.32, 'sketch'],
                  ['Reference image', 215.24, 'photo'],
                  ['Brand guidelines', 216.64, 'brand'],
                ] as const
              ).map(([label, at, kind]) => (
                <div key={label} className="kit-row kit-ui" style={{ ...card, gap: 18, padding: '18px 26px', ...pop(t, at) }}>
                  {kind === 'file' && <FileIcon size={44} accent />}
                  {kind === 'sketch' && <Diagram w={120} sketch={1} steps={['a', 'b', 'c']} />}
                  {kind === 'photo' && <Photo w={70} h={50} />}
                  {kind === 'brand' && (
                    <div className="kit-row" style={{ gap: 6 }}>
                      {[GREEN, LIME, LIME_SOFT].map((c) => (
                        <div key={c} style={{ width: 22, height: 44, borderRadius: 6, background: c }} />
                      ))}
                    </div>
                  )}
                  <span style={{ fontSize: 28, fontWeight: 600 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
          {/* 3 intent */}
          <div style={panel(2)}>
            <div style={{ ...card, padding: '20px 40px' }}>
              <div className="kit-tag" style={{ marginTop: 14 }}>Visual intent</div>
              {row('Format', '16:9 slide', 221.52)}
              {row('Style', 'Clean, flat, brand colours', 222.48)}
              {row('Layout', 'Four steps, left to right', 222.96)}
              {row(
                'Editable',
                <span className="kit-row" style={{ gap: 14 }}>
                  <Toggle on={prog(t, 225.0, 0.3)} w={70} /> {t > 225.2 ? 'Yes' : 'No'}
                </span>,
                224.6,
              )}
            </div>
          </div>
          {/* 4 iterate */}
          <div style={panel(3)}>
            <div style={{ ...card, padding: 40, position: 'relative' }}>
              <Diagram
                w={980}
                steps={simp > 0.5 ? ['Sign', 'Set up', 'Train', 'Go live'] : ['Sign', 'Set up', 'Accounts', 'Train', 'Go live']}
                brand={1}
                boxStyle={(i) => (i === 3 && edit > 0 ? { fill: interpolateColors(edit, [0, 1], [LIME_SOFT, GREEN]), text: interpolateColors(edit, [0, 1], [INK, '#ffffff']), stroke: GREEN, scale: 1 + 0.06 * edit } : undefined)}
              />
              <Ring t={t} at={233.6} x={745} y={115} w={250} h={210} color="#2F80ED" />
            </div>
            <div className="kit-row" style={{ gap: 18, marginTop: 30, flexWrap: 'wrap' }}>
              {(
                [
                  ['Simplify', 228.88],
                  ['Restructure', 229.76],
                  ['Clarify', 230.72],
                ] as const
              ).map(([w, at]) => (
                <span key={w} className="kit-pill" style={pop(t, at)}>{w}</span>
              ))}
              <span className="kit-pill" style={{ ...pop(t, 233.44), borderColor: '#2F80ED' }}>Edit one element, keep the rest</span>
            </div>
          </div>
          {/* 5 finalize */}
          <div style={panel(4)}>
            <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
              <div style={{ ...card, padding: 26, ...e(t, 238.6) }}>
                <SlideThumb w={460}>
                  <div style={{ marginTop: 14 }}>
                    <Diagram w={380} brand={1} />
                  </div>
                </SlideThumb>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="kit-ui">
                {(
                  [
                    ['Says what you mean', 241.6],
                    ['Text verified', 244.48],
                    ['Numbers verified', 245.44],
                    ['Relationships verified', 246.88],
                    ['Right for its use', 248.44],
                  ] as const
                ).map(([l, at]) => (
                  <div key={l} className="kit-row" style={{ gap: 16, fontSize: 30, fontWeight: 600, ...e(t, at, { x: 20, y: 0 }) }}>
                    <span style={pop(t, at + 0.2)}>
                      <Check size={38} />
                    </span>
                    {l}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const AiImageGeneration: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_IMAGE_GEN_TITLE_FRAMES}>
      <TitleCardGreen label="AI FOR VISUAL THINKING" title="AI Image Generation" />
    </Sequence>
    <Sequence from={AI_IMAGE_GEN_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);

