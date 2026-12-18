import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  BACK,
  Check,
  Composer,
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

// Three Mindset Shifts — custom concept composition (Lead with AI), built with the demo kit (src/kit).
// VO: audio/MindsetShifts.mp3 (Daan, ElevenLabs v4, 244.6s). Every cue is in SECONDS of the VO, from the
// Scribe word timestamps in src/data/MindsetShifts.transcript.json. A 90-frame green title card opens the video.
//
//  #  scene                                  start   VO cue
//  1  Learning vs unlearning                 0.00    "Most executives think AI is about learning tools…"
//  2  Turbo engine, broken bicycle           10.72   "In our work guiding thousands of executives…"
//  3  Bigger problems, faster                19.76   "If you accelerate broken work…"
//  4  Three shifts overview                  25.16   "To win, we identified three crucial mindset shifts."
//  5  Shift 1 title + curves                 30.08   "Shift one. From linear work…"
//  6  Impact ÷ hour                          35.76   "This is the foundational shift…"
//  7  Part one: the question changes         40.04   "Part one: impact…"
//  8  Two mountains                          50.83   "Author David Brooks calls this…"
//  9  Busywork disappears                    62.64   "AI forces this question into the open…"
//  10 An hour, filled                        74.56   "Part two: per hour…"
//  11 What an hour can do                    86.88   "AI completely changes what an hour can do…"
//  12 Linear vs exponential race             99.64   "The choice is now constantly between…"
//  13 Pull ahead / not casually              114.00  "This is why the executives who make this shift…"
//  14 Shift 2 title                          125.04  "Shift two. From delegating to people…"
//  15 The delegation loop                    130.64  "A lot of executive time gets eaten up…"
//  16 People or systems                      143.25  "The Augmented Executive asks a different question…"
//  17 Instructions into a system             152.00  "Because every time you turn repeated instructions…"
//  18 Prompting vs true delegation           161.04  "This is the shift from prompting to true delegation…"
//  19 Shift 3 title                          171.20  "Shift three. From discussing… to building."
//  20 Old model vs now                       175.75  "In the old model of work…"
//  21 Fast experimenters                     190.24  "The best executives in this era…"
//  22 Agency                                 201.40  "This requires agency…"
//  23 Stop waiting                           215.20  "Stop waiting for permission…"
//  24 The bottom line                        228.56  "These three shifts share a common thread…"

export const MINDSET_SHIFTS_DURATION_S = 246.6;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const MINDSET_SHIFTS_SCENES: [number, string][] = [
  [0, "Learning vs unlearning"],
  [10.72, "Turbo engine, broken bicycle"],
  [19.76, "Bigger problems, faster"],
  [25.16, "Three mindset shifts"],
  [30.08, "Shift 1: linear → exponential"],
  [35.76, "Impact ÷ hour"],
  [40.04, "Part one: impact"],
  [50.83, "Two mountains"],
  [62.64, "Busywork disappears"],
  [74.56, "Part two: an hour, filled"],
  [86.88, "What an hour can do"],
  [99.64, "Linear vs exponential"],
  [114.0, "Pull ahead"],
  [125.04, "Shift 2: people → systems"],
  [130.64, "The delegation loop"],
  [143.25, "People or AI systems"],
  [152.0, "Instructions → system"],
  [161.04, "Prompting vs true delegation"],
  [171.2, "Shift 3: discussing → building"],
  [175.75, "Old model vs now"],
  [190.24, "Fast experimenters"],
  [201.4, "Agency"],
  [215.2, "Build. Test. Learn."],
  [228.56, "The bottom line"],
];
export const MINDSET_SHIFTS_TITLE_FRAMES = 90;

const STARTS = [
  0, 10.72, 19.76, 25.16, 30.08, 35.76, 40.04, 50.83, 62.64, 74.56, 86.88, 99.64, 114.0, 125.04, 130.64, 143.25,
  152.0, 161.04, 171.2, 175.75, 190.24, 201.4, 215.2, 228.56,
];
const Scene = makeScene(STARTS, 0.5);

// ── Small helpers ───────────────────────────────────────────────────────────
const dim = (t: number, at: number, to = 0.3) => 1 - (1 - to) * prog(t, at, 0.6);
const draw = (t: number, at: number, dur = 1.0) => {
  const p = prog(t, at, dur, IN_OUT);
  return { strokeDasharray: 1, strokeDashoffset: 1 - p } as React.CSSProperties;
};
const Strike: React.FC<{ t: number; at: number; color?: string }> = ({ t, at, color = RED }) => (
  <div
    style={{
      position: 'absolute', left: -6, right: -6, top: '52%', height: 5, borderRadius: 3, background: color,
      transform: `scaleX(${prog(t, at, 0.45, IN_OUT)})`, transformOrigin: 'left center',
    }}
  />
);
const Mark: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <span className="kit-mark" style={markStyle(t, at)}>{children}</span>
);
const Person: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none' }}>
    <circle cx="20" cy="13" r="7.5" fill="none" stroke={color} strokeWidth="2.6" />
    <path d="M6 37c1.5-8 7-12 14-12s12.5 4 14 12" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
const Gear: React.FC<{ size?: number; spin?: number; color?: string }> = ({ size = 80, spin = 0, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `rotate(${spin}deg)` }}>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x="17.5" y="2" width="5" height="8" rx="1.5" fill={color} transform={`rotate(${a} 20 20)`} />
    ))}
    <circle cx="20" cy="20" r="12" fill={color} />
    <circle cx="20" cy="20" r="5" fill="#fff" />
  </svg>
);
const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; lime?: boolean }> = ({ children, style, lime }) => (
  <div className="kit-pill" style={{ ...(lime ? { background: LIME_SOFT, borderColor: GREEN } : {}), ...style }}>{children}</div>
);

// Exponential and linear curves for the chart scenes (700 × 480 plot)
const expPath = (() => {
  const k = 4.2;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = (i / 60) * 700;
    const y = 470 - 450 * ((Math.exp((k * x) / 700) - 1) / (Math.exp(k) - 1));
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
})();

// Shared layout for the three "Shift N" title scenes
const ShiftTitle: React.FC<{
  t: number; n: string; start: number; fromText: string; fromAt: number; toText: string; toAt: number; markAt: number;
  children: React.ReactNode;
}> = ({ t, n, start, fromText, fromAt, toText, toAt, markAt, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 60, height: '100%' }}>
    <div style={{ flex: '0 0 860px', position: 'relative' }}>
      <div
        className="kit-h1"
        style={{ fontSize: 220, color: LIME, lineHeight: 0.9, marginBottom: 24, ...enter(t, start, { y: 40, dur: 0.9 }) }}
      >
        {n}
      </div>
      <div style={{ position: 'relative' }}>
        <div className="kit-label" style={enter(t, start + 0.05, { y: 12 })}>Shift {n}</div>
        <div className="kit-h3 kit-muted" style={{ fontSize: 50, ...enter(t, fromAt, { x: -30, y: 0 }) }}>
          From {fromText}
        </div>
        <div className="kit-h1" style={{ fontSize: 88, marginTop: 18, ...enter(t, toAt, { y: 30, dur: 0.8 }) }}>
          to <Mark t={t} at={markAt}>{toText}</Mark>
        </div>
      </div>
    </div>
    <div style={{ flex: 1, height: 600, position: 'relative' }}>{children}</div>
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const MindsetShiftsBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/MindsetShifts.mp3')} />}

      {/* 1 — Learning vs unlearning */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Three mindset shifts</div>
        <div className="kit-h2" style={{ opacity: dim(t, 4.3, 0.35), ...enter(t, 0.3, { y: 30 }) }}>
          AI is about <Mark t={t} at={2.4}>learning tools.</Mark>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 34, opacity: dim(t, 4.3, 0.35) }}>
          {['Chatbots', 'Prompts', 'Plugins', 'Agents'].map((s, i) => (
            <div key={s} style={enter(t, 2.5 + i * 0.18, { y: 20, easing: BACK })}><Chip>{s}</Chip></div>
          ))}
        </div>
        <div className="kit-h1" style={{ fontSize: 170, marginTop: 70, lineHeight: 1, ...enter(t, 5.2, { y: 30 }) }}>
          <span
            style={{
              display: 'inline-block', color: LIME,
              transform: `translateY(${-120 * (1 - prog(t, 6.5, 0.6, BACK))}px)`, opacity: prog(t, 6.5, 0.3),
            }}
          >
            un
          </span>
          learning
        </div>
        <div style={{ display: 'flex', gap: 28, marginTop: 50, alignItems: 'center' }}>
          <div style={{ position: 'relative', ...enter(t, 7.3, { y: 16 }) }}>
            <Chip>Old habits</Chip>
            <Strike t={t} at={7.9} />
          </div>
          <div className="kit-h3 kit-muted" style={enter(t, 8.2, { y: 0, x: -10 })}>→</div>
          <div style={enter(t, 8.4, { y: 16, easing: BACK })}><Chip lime>New mindsets</Chip></div>
        </div>
      </Scene>

      {/* 2 — Turbo engine on a broken bicycle */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 11.1, { y: 14 })}>From working with thousands of executives</div>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 14.4, { y: 26 }) }}>
          Don't put a turbo engine on a <Mark t={t} at={17.7}>broken bicycle.</Mark>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
          {(() => {
            const shake = prog(t, 17.4, 1.2) * Math.sin(t * 38) * 1.6;
            const eng = prog(t, 16.7, 0.7, BACK);
            const flame = prog(t, 17.3, 0.4) * (0.8 + 0.2 * Math.sin(t * 30));
            return (
              <svg width={1000} height={560} viewBox="0 0 1000 560" style={{ overflow: 'visible' }}>
                <g style={{ opacity: prog(t, 10.9, 0.6) }} transform={`rotate(${shake} 500 380)`}>
                  {/* rear wheel */}
                  <circle cx={250} cy={400} r={140} fill="none" stroke={INK} strokeWidth={10} />
                  <circle cx={250} cy={400} r={10} fill={INK} />
                  {/* front wheel: buckled */}
                  <ellipse cx={760} cy={400} rx={110} ry={140} fill="none" stroke={INK} strokeWidth={10} strokeDasharray="560 40 300 1000" transform="rotate(-14 760 400)" />
                  <circle cx={760} cy={400} r={10} fill={INK} />
                  {/* frame */}
                  <path d="M250 400 L470 400 L400 220 Z M400 220 L670 220 L470 400 M670 220 L760 400" fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
                  <path d="M640 220 L620 150 L690 140" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
                  <path d="M360 200 L440 200" stroke={INK} strokeWidth={14} strokeLinecap="round" />
                  {/* crack in top tube */}
                  <path d="M520 205 L534 232 L546 208 L560 236" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: prog(t, 12.4, 0.4) }} />
                  {/* broken chain */}
                  <path d="M250 400 L380 412" stroke={MUTED} strokeWidth={6} strokeDasharray="10 8" />
                  <path d="M470 400 Q450 470 410 480" fill="none" stroke={MUTED} strokeWidth={6} strokeDasharray="10 8" />
                  {/* turbo engine */}
                  <g transform={`translate(${380 * (1 - eng)} ${-60 * (1 - eng)})`} style={{ opacity: prog(t, 16.6, 0.3) }}>
                    <path d={`M300 300 L${300 - 160 * flame} ${282} L${300 - 120 * flame} 300 L${300 - 170 * flame} 318 Z`} fill="#F59E0B" opacity={0.9} />
                    <rect x={300} y={276} width={46} height={48} rx={8} fill={INK} />
                    <rect x={340} y={250} width={190} height={100} rx={18} fill={LIME} stroke={INK} strokeWidth={6} />
                    <text x={435} y={312} textAnchor="middle" fontFamily="Public Sans" fontWeight={800} fontSize={34} fill={INK} letterSpacing={3}>TURBO</text>
                  </g>
                </g>
              </svg>
            );
          })()}
        </div>
      </Scene>

      {/* 3 — Bigger problems, faster */}
      <Scene t={t} index={2}>
        <div className="kit-h2" style={enter(t, 19.9, { y: 26 })}>
          Accelerate broken work, get <Mark t={t} at={22.4}>bigger problems, faster.</Mark>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 120, marginTop: 70 }}>
          {(() => {
            const a = -90 + 170 * prog(t, 20.0, 1.4, IN_OUT) + prog(t, 21.4, 0.3) * Math.sin(t * 25) * 2;
            return (
              <svg width={460} height={300} viewBox="0 0 460 300" style={{ flex: 'none', ...enter(t, 19.8, { y: 20 }) }}>
                <path d="M40 260 A190 190 0 0 1 420 260" fill="none" stroke={LINE} strokeWidth={28} strokeLinecap="round" />
                <path d="M40 260 A190 190 0 0 1 420 260" fill="none" stroke={RED} strokeWidth={28} strokeLinecap="round" pathLength={1} style={draw(t, 20.0, 1.4)} />
                <g transform={`rotate(${a} 230 260)`}>
                  <line x1={230} y1={260} x2={230} y2={100} stroke={INK} strokeWidth={10} strokeLinecap="round" />
                </g>
                <circle cx={230} cy={260} r={18} fill={INK} />
                <text x={230} y={300} textAnchor="middle" fontFamily="Public Sans" fontWeight={700} fontSize={24} fill={MUTED} letterSpacing={3}>SPEED</text>
              </svg>
            );
          })()}
          <div style={{ position: 'relative', flex: 1, height: 380 }}>
            {[
              [80, 120], [300, 60], [520, 170], [180, 280], [420, 300], [640, 40], [700, 260], [30, 330], [560, 330],
            ].map(([x, y], i) => {
              const born = i < 3 ? 20.6 + i * 0.25 : 23.5 + (i - 3) * 0.08;
              const grow = 1 + prog(t, 22.4, 0.9, BACK) * 0.9;
              const s = prog(t, born, 0.4, BACK) * (i < 3 ? grow : 1 + prog(t, 23.7, 0.5) * 0.4);
              const jig = Math.sin(t * 9 + i) * 6 * prog(t, 23.6, 0.4);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: '50%', background: RED,
                    color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 800, fontSize: 50,
                    transform: `translate(${jig}px, 0) scale(${s})`, opacity: Math.min(1, s * 2),
                  }}
                >
                  !
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 4 — Three shifts overview */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 25.3, { y: 14 })}>To win</div>
        <div className="kit-h2" style={enter(t, 25.4, { y: 26 })}>
          Three crucial <Mark t={t} at={28.0}>mindset shifts.</Mark>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, marginTop: 70 }}>
          {[
            ['01', 'linear work', 'exponential impact per hour'],
            ['02', 'delegating to people', 'delegating to systems'],
            ['03', 'discussing', 'building'],
          ].map(([n, from, to], i) => (
            <div key={n} className="kit-card" style={{ padding: '40px 40px 46px', borderTop: `10px solid ${LIME}`, ...enter(t, 27.0 + i * 0.35, { y: 40, easing: BACK }) }}>
              <div className="kit-h2" style={{ color: GREEN, fontSize: 64 }}>{n}</div>
              <div className="kit-body kit-muted" style={{ marginTop: 18, fontSize: 30 }}>From {from}</div>
              <div className="kit-h3" style={{ marginTop: 10, fontSize: 42 }}>to {to}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 5 — Shift 1 title: linear vs exponential curves */}
      <Scene t={t} index={4}>
        <ShiftTitle t={t} n="01" start={30.1} fromText="linear work" fromAt={31.2} toText="exponential impact per hour" toAt={32.8} markAt={33.6}>
          <svg width={800} height={560} viewBox="-40 -20 800 560" style={{ position: 'absolute', right: 0, top: 20, overflow: 'visible' }}>
            <line x1={0} y1={480} x2={720} y2={480} stroke={LINE} strokeWidth={4} />
            <line x1={0} y1={0} x2={0} y2={480} stroke={LINE} strokeWidth={4} />
            <path d="M0 470 L700 290" fill="none" stroke={MUTED} strokeWidth={8} strokeLinecap="round" pathLength={1} style={draw(t, 31.6, 1.0)} />
            <path d={expPath} fill="none" stroke={LIME} strokeWidth={12} strokeLinecap="round" pathLength={1} style={draw(t, 32.9, 1.6)} />
            <text x={640} y={340} fontFamily="Public Sans" fontWeight={600} fontSize={26} fill={MUTED} style={{ opacity: prog(t, 32.3, 0.4) }}>Linear</text>
            <text x={560} y={30} fontFamily="Public Sans" fontWeight={700} fontSize={28} fill={GREEN} style={{ opacity: prog(t, 34.2, 0.4) }}>Exponential</text>
            <text x={360} y={520} textAnchor="middle" fontFamily="Public Sans" fontSize={22} fill={MUTED} letterSpacing={2}>HOURS</text>
          </svg>
        </ShiftTitle>
      </Scene>

      {/* 6 — Impact ÷ hour */}
      <Scene t={t} index={5}>
        <div style={{ textAlign: 'center' }}>
          <div className="kit-label" style={{ justifyContent: 'center', ...enter(t, 35.9, { y: 14 }) }}>The foundational shift</div>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', marginTop: 30 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 40, ...enter(t, 36.3, { y: -30 }) }}>
              <div className="kit-tag" style={{ opacity: prog(t, 38.3, 0.4) }}>Part 1</div>
              <div className="kit-h1" style={{ fontSize: 170 }}>Impact</div>
              <div style={{ width: 110 }} />
            </div>
            <div style={{ width: 800, height: 12, background: INK, borderRadius: 6, margin: '20px 0', transform: `scaleX(${prog(t, 36.6, 0.7, IN_OUT)})` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 40, ...enter(t, 36.9, { y: 30 }) }}>
              <div className="kit-tag" style={{ opacity: prog(t, 38.6, 0.4) }}>Part 2</div>
              <div className="kit-h1" style={{ fontSize: 170, color: GREEN }}>Hour</div>
              <div style={{ width: 110 }} />
            </div>
          </div>
        </div>
      </Scene>

      {/* 7 — Part one: the question changes */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 40.1, { y: 14 })}>Part one · Impact</div>
        <div className="kit-h3 kit-muted" style={enter(t, 42.3, { y: 16 })}>At some point in every career, the question changes.</div>
        <div style={{ position: 'relative', height: 420, marginTop: 50 }}>
          <div
            className="kit-card"
            style={{
              position: 'absolute', left: 0, top: 0, padding: '34px 50px',
              ...enter(t, 45.9, { x: -40, y: 0 }),
              opacity: prog(t, 45.9, 0.5) * dim(t, 48.0, 0.45),
              transform: `translateY(${-10 * prog(t, 48.0, 0.6)}px) scale(${1 - 0.08 * prog(t, 48.0, 0.6)})`, transformOrigin: 'left top',
            }}
          >
            <div className="kit-h2" style={{ position: 'relative', display: 'inline-block' }}>
              “How do I achieve more?”
              <Strike t={t} at={48.0} color={MUTED} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 120, top: 210, ...enter(t, 48.3, { y: 40, dur: 0.8 }) }}>
            <div className="kit-h1" style={{ fontSize: 120 }}>
              “What is <Mark t={t} at={48.9}>all this for?</Mark>”
            </div>
          </div>
        </div>
      </Scene>

      {/* 8 — Two mountains */}
      <Scene t={t} index={7} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 80 }}>
          <div className="kit-label" style={enter(t, 50.9, { y: 14 })}>David Brooks · The Second Mountain</div>
        </div>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <g style={{ opacity: prog(t, 53.1, 0.5) }} transform={`translate(0 ${30 * (1 - prog(t, 53.1, 0.7))})`}>
            <path d="M80 900 L520 430 L960 900 Z" fill="#F2F2EE" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <text x={520} y={880} textAnchor="middle" fontFamily="IBM Plex Serif" fontSize={40} fill={MUTED}>First mountain</text>
          </g>
          <g style={{ opacity: prog(t, 56.5, 0.5) }} transform={`translate(0 ${40 * (1 - prog(t, 56.5, 0.8))})`}>
            <path d="M820 900 L1380 200 L1840 900 Z" fill={LIME_SOFT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <text x={1380} y={880} textAnchor="middle" fontFamily="IBM Plex Serif" fontSize={40} fill={GREEN}>Second mountain</text>
          </g>
          {/* the path from one summit to the next */}
          <path d="M520 430 Q700 760 880 760 Q1100 760 1380 200" fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" style={{ opacity: prog(t, 56.2, 0.4) }} />
          <g style={{ opacity: prog(t, 59.9, 0.4) }} transform={`translate(1380 200) scale(${prog(t, 59.9, 0.5, BACK)})`}>
            <line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={6} />
            <path d="M0 -110 L80 -88 L0 -66 Z" fill={LIME} stroke={INK} strokeWidth={4} />
          </g>
        </svg>
        {[
          ['Achievement', 54.5, 330, 520],
          ['Recognition', 55.1, 360, 610],
        ].map(([s, at, x, y]) => (
          <div key={s as string} style={{ position: 'absolute', left: x as number, top: y as number, ...enter(t, at as number, { y: 16, easing: BACK }) }}>
            <Chip>{s}</Chip>
          </div>
        ))}
        {[
          ['Meaning', 57.8, 1120, 360],
          ['Contribution', 58.5, 1180, 450],
          ['Impact', 59.9, 1260, 540],
        ].map(([s, at, x, y]) => (
          <div key={s as string} style={{ position: 'absolute', left: x as number, top: y as number, ...enter(t, at as number, { y: 16, easing: BACK }) }}>
            <Chip lime>{s}</Chip>
          </div>
        ))}
      </Scene>

      {/* 9 — Busywork disappears, one question stays */}
      <Scene t={t} index={8} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 80 }}>
          <div className="kit-label" style={enter(t, 62.7, { y: 14 })}>AI forces the question</div>
        </div>
        <div style={{ position: 'absolute', left: 164, top: 260, display: 'grid', gridTemplateColumns: 'repeat(4, 380px)', gap: 24 }}>
          {[
            'Inbox triage', 'Status updates', 'Meeting notes', 'Report drafts', 'Scheduling', 'Data entry',
            'Follow-ups', 'Expense approvals', 'Slide formatting', 'Research summaries', 'Reminders', 'Copy edits',
          ].map((s, i) => {
            const leave = 66.1 + i * 0.16;
            const done = prog(t, leave, 0.25);
            const gone = prog(t, leave + 0.35, 0.5);
            return (
              <div
                key={s}
                className="kit-card kit-ui"
                style={{
                  height: 110, display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', fontSize: 30, fontWeight: 600,
                  background: done > 0.5 ? LIME_SOFT : '#fff', borderColor: done > 0.5 ? GREEN : LINE,
                  opacity: prog(t, 62.9 + i * 0.07, 0.4) * (1 - gone),
                  transform: `translateY(${-40 * gone}px) scale(${1 - 0.15 * gone})`,
                }}
              >
                {done > 0.5 ? <Check size={34} /> : <div style={{ width: 30, height: 30, borderRadius: 8, border: `3px solid ${LINE}` }} />}
                {s}
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center' }}>
          <div className="kit-body kit-muted" style={enter(t, 68.3, { y: 16 })}>The only thing left:</div>
          <div className="kit-h1" style={{ fontSize: 96, marginTop: 24, ...enter(t, 70.0, { y: 30, dur: 0.8 }) }}>
            What <Mark t={t} at={70.3}>impact</Mark> are you
            <br />
            trying to make?
          </div>
          <div style={{ marginTop: 50, ...enter(t, 72.4, { y: 16, scale: 0.8, easing: BACK }) }}>
            <span className="kit-tag" style={{ fontSize: 24, padding: '10px 22px' }}>Settle this first</span>
          </div>
        </div>
      </Scene>

      {/* 10 — An hour, filled (manager's schedule) */}
      <Scene t={t} index={9}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 100 }}>
          <div style={{ flex: '0 0 880px' }}>
            <div className="kit-label" style={enter(t, 74.6, { y: 14 })}>Part two · Per hour</div>
            <div className="kit-h2" style={enter(t, 77.1, { y: 26 })}>
              Too often, an hour is something <Mark t={t} at={80.0}>to fill.</Mark>
            </div>
            <div className="kit-body kit-muted" style={{ marginTop: 40, ...enter(t, 83.5, { y: 16 }) }}>
              Paul Graham called this the <b style={{ color: INK }}>manager's schedule.</b>
            </div>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: 26, ...enter(t, 75.0, { y: 30 }) }}>
            {['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map((h, i) => {
              const kind = [0, 1, 3, 5].includes(i) ? 0 : [2, 6].includes(i) ? 1 : 2;
              const at = [80.7, 81.7, 82.2][kind] + (i % 3) * 0.08;
              const label = ['Meeting', 'Messages', 'Approvals'][kind];
              const fill = ['#E8F0FB', '#FFF4DA', '#F3E8FA'][kind];
              const edge = ['#4A7BD0', '#D89A12', '#8E52B8'][kind];
              return (
                <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 74, borderTop: i ? `2px solid ${LINE}` : 'none' }}>
                  <div className="kit-ui kit-muted" style={{ width: 90, fontSize: 22 }}>{h}</div>
                  <div
                    className="kit-ui"
                    style={{
                      flex: 1, height: 56, borderRadius: 10, background: fill, borderLeft: `8px solid ${edge}`,
                      display: 'flex', alignItems: 'center', paddingLeft: 18, fontSize: 24, fontWeight: 600,
                      opacity: prog(t, at, 0.3), transform: `scaleX(${0.6 + 0.4 * prog(t, at, 0.4, BACK)})`, transformOrigin: 'left',
                    }}
                  >
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 11 — What an hour can do: check it off, or build an agent */}
      <Scene t={t} index={10}>
        <div className="kit-h2" style={{ textAlign: 'center', ...enter(t, 87.2, { y: 26 }) }}>
          AI changes what <Mark t={t} at={88.9}>an hour</Mark> can do.
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40, ...enter(t, 89.0, { y: 20, scale: 0.8, easing: BACK }) }}>
          <div className="kit-pill" style={{ fontSize: 34, background: INK, color: '#fff', borderColor: INK }}>1 hour</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, marginTop: 40 }}>
          <div className="kit-card" style={{ padding: '36px 44px', opacity: prog(t, 90.4, 0.5) * dim(t, 95.0, 0.55), transform: enter(t, 90.4, { x: -40, y: 0 }).transform }}>
            <div className="kit-label">Option A</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 10 }}>
              {prog(t, 92.6, 0.2) > 0.5 ? <Check size={58} color={MUTED} /> : <div style={{ width: 58, height: 58, borderRadius: '50%', border: `4px solid ${LINE}` }} />}
              <div className="kit-h3">Check something off your list</div>
            </div>
            <div className="kit-body kit-muted" style={{ marginTop: 26, fontSize: 28, ...enter(t, 92.8, { y: 10 }) }}>Done once.</div>
          </div>
          <div className="kit-card" style={{ padding: '36px 44px', borderColor: GREEN, borderWidth: 3, ...enter(t, 93.7, { x: 40, y: 0 }) }}>
            <div className="kit-label">Option B</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 10 }}>
              <Gear size={58} spin={prog(t, 95.3, 0.3) * (t - 95.3) * 90} />
              <div className="kit-h3">Build an agent that does it</div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 26 }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
                const on = prog(t, 96.9 + i * 0.14, 0.2);
                return (
                  <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                    <div className="kit-ui kit-muted" style={{ fontSize: 20, marginBottom: 8, opacity: prog(t, 96.2, 0.4) }}>{d}</div>
                    <div style={{ height: 50, borderRadius: 10, background: on > 0.5 ? LIME : '#F4F4F0', display: 'grid', placeItems: 'center', transform: `scale(${0.85 + 0.15 * on})` }}>
                      {on > 0.5 && <span style={{ color: '#fff', fontSize: 28, fontWeight: 800 }}>✓</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="kit-body" style={{ marginTop: 22, fontSize: 28, color: GREEN, fontWeight: 600, ...enter(t, 98.1, { y: 10 }) }}>Every day, without fail.</div>
          </div>
        </div>
      </Scene>

      {/* 12 — Linear vs exponential race */}
      <Scene t={t} index={11}>
        <div className="kit-h2" style={enter(t, 99.8, { y: 26 })}>
          Linear work vs <Mark t={t} at={102.9}>exponential work.</Mark>
        </div>
        <div style={{ marginTop: 60, display: 'flex', flexDirection: 'column', gap: 40 }}>
          <div className="kit-card" style={{ padding: '30px 40px', ...enter(t, 101.7, { x: -40, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
              <div className="kit-h3" style={{ width: 380 }}>Linear work</div>
              <div style={{ display: 'flex', gap: 14, flex: 1 }}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} style={{ width: 90, height: 64, borderRadius: 10, background: '#E7E7E2', ...enter(t, 104.6 + i * 1.15, { y: 0, scale: 0.4, easing: BACK, dur: 0.4 }) }} />
                ))}
              </div>
            </div>
            <div className="kit-body kit-muted" style={{ marginTop: 16, marginLeft: 408, fontSize: 28, ...enter(t, 105.7, { y: 10 }) }}>
              One job done per hour. <span style={{ opacity: prog(t, 106.9, 0.4) }}>No one will complain.</span>
            </div>
          </div>
          <div className="kit-card" style={{ padding: '30px 40px', borderColor: GREEN, borderWidth: 3, ...enter(t, 102.9, { x: -40, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28 }}>
              <div className="kit-h3" style={{ width: 380, color: GREEN }}>Exponential work</div>
              {(() => {
                const n = t < 108.6 ? 0 : Math.min(152, Math.floor(Math.pow(2, (t - 108.6) * 1.9)));
                return (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1, height: 132, alignContent: 'flex-start' }}>
                    {Array.from({ length: n }).map((_, i) => (
                      <div key={i} style={{ width: 22, height: 22, borderRadius: 5, background: LIME }} />
                    ))}
                  </div>
                );
              })()}
            </div>
            <div className="kit-body" style={{ marginTop: 16, marginLeft: 408, fontSize: 28, color: GREEN, fontWeight: 600, ...enter(t, 110.3, { y: 10 }) }}>
              Something that gets work done <Mark t={t} at={112.2}>in perpetuity.</Mark>
            </div>
          </div>
        </div>
      </Scene>

      {/* 13 — Pull ahead; you can't spend an hour casually */}
      <Scene t={t} index={12}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <svg width={760} height={560} viewBox="-30 -30 760 560" style={{ flex: 'none', overflow: 'visible', ...enter(t, 114.1, { y: 20 }) }}>
            <line x1={0} y1={480} x2={720} y2={480} stroke={LINE} strokeWidth={4} />
            <line x1={0} y1={0} x2={0} y2={480} stroke={LINE} strokeWidth={4} />
            <path d="M0 470 L700 330" fill="none" stroke={MUTED} strokeWidth={8} strokeLinecap="round" pathLength={1} style={draw(t, 114.4, 2.0)} />
            <path d={expPath} fill="none" stroke={LIME} strokeWidth={12} strokeLinecap="round" pathLength={1} style={draw(t, 114.7, 2.4)} />
            <text x={560} y={380} fontFamily="Public Sans" fontWeight={600} fontSize={24} fill={MUTED} style={{ opacity: prog(t, 116.2, 0.4) }}>Everyone else</text>
            <text x={380} y={40} fontFamily="Public Sans" fontWeight={700} fontSize={26} fill={GREEN} style={{ opacity: prog(t, 116.5, 0.4) }}>Executives who shift</text>
          </svg>
          <div style={{ flex: 1 }}>
            <div className="kit-h2" style={{ fontSize: 62, ...enter(t, 114.4, { y: 20 }) }}>
              The ones who shift <Mark t={t} at={116.5}>pull far ahead.</Mark>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 36, marginTop: 60, ...enter(t, 118.5, { y: 20 }) }}>
              <svg width={170} height={170} viewBox="0 0 170 170" style={{ flex: 'none' }}>
                <circle cx={85} cy={85} r={70} fill="none" stroke={LINE} strokeWidth={16} />
                <circle cx={85} cy={85} r={70} fill="none" stroke={LIME} strokeWidth={16} pathLength={1} strokeLinecap="round"
                  style={{ ...draw(t, 119.0, 3.5), transform: 'rotate(-90deg)', transformOrigin: '85px 85px' }} />
                <text x={85} y={96} textAnchor="middle" fontFamily="Public Sans" fontWeight={700} fontSize={30} fill={INK}>1 hr</text>
              </svg>
              <div className="kit-h3" style={{ fontSize: 44 }}>
                You can no longer spend an hour <Mark t={t} at={123.5}>casually.</Mark>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 14 — Shift 2 title: people → systems */}
      <Scene t={t} index={13}>
        <ShiftTitle t={t} n="02" start={125.05} fromText="delegating to people" fromAt={126.2} toText="delegating to systems" toAt={128.1} markAt={129.0}>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <div style={{ position: 'relative', width: 640, height: 460 }}>
              {/* people */}
              <div style={{ position: 'absolute', inset: 0, opacity: prog(t, 126.4, 0.5) * dim(t, 128.6, 0) }}>
                {[[270, 0], [60, 300], [270, 300], [480, 300]].map(([x, y], i) => (
                  <div key={i} style={{ position: 'absolute', left: x, top: y, ...enter(t, 126.5 + i * 0.12, { scale: 0.5, y: 0, easing: BACK }) }}>
                    <Person size={110} color={i ? MUTED : INK} />
                  </div>
                ))}
                <svg width={640} height={460} style={{ position: 'absolute', inset: 0 }}>
                  {[115, 325, 535].map((x) => <line key={x} x1={325} y1={130} x2={x} y2={290} stroke={LINE} strokeWidth={4} />)}
                </svg>
              </div>
              {/* systems */}
              <div style={{ position: 'absolute', inset: 0, opacity: prog(t, 128.6, 0.5) }}>
                <svg width={640} height={460} style={{ position: 'absolute', inset: 0 }}>
                  {[[325, 80, 115, 350], [325, 80, 325, 350], [325, 80, 535, 350], [115, 350, 325, 350], [325, 350, 535, 350]].map(([a, b, c, d], i) => (
                    <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={GREEN} strokeWidth={5} strokeDasharray="10 10" strokeDashoffset={-t * 40} />
                  ))}
                </svg>
                {[[270, 25], [60, 295], [270, 295], [480, 295]].map(([x, y], i) => (
                  <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${prog(t, 128.7 + i * 0.1, 0.5, BACK)})` }}>
                    <Gear size={110} spin={(t - 128) * (i % 2 ? -60 : 60)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ShiftTitle>
      </Scene>

      {/* 15 — The low-quality delegation loop */}
      <Scene t={t} index={14}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ flex: '0 0 760px' }}>
            <div className="kit-label" style={enter(t, 130.7, { y: 14 })}>Where executive time goes</div>
            <div className="kit-h2" style={enter(t, 131.0, { y: 26 })}>
              Eaten up by <Mark t={t} at={133.1}>low-quality delegation.</Mark>
            </div>
            <div style={{ marginTop: 50, ...enter(t, 131.6, { y: 16 }) }}>
              <div className="kit-ui kit-muted" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase' }}>Your time left</div>
              <div style={{ height: 34, borderRadius: 17, background: '#F1F1EC', marginTop: 14, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${100 - 78 * prog(t, 135.2, 7.2, IN_OUT)}%`, background: 100 - 78 * prog(t, 135.2, 7.2) < 40 ? RED : LIME, borderRadius: 17 }} />
              </div>
            </div>
          </div>
          <div style={{ position: 'relative', width: 960, height: 760 }}>
            <svg width={960} height={760} style={{ position: 'absolute', inset: 0 }}>
              <circle cx={480} cy={380} r={270} fill="none" stroke={LINE} strokeWidth={6} strokeDasharray="12 14" style={{ opacity: prog(t, 134.8, 0.5) }} />
              {t > 135.2 && (
                <circle cx={480 + 270 * Math.cos((t - 135.2) * 1.5 - Math.PI / 2)} cy={380 + 270 * Math.sin((t - 135.2) * 1.5 - Math.PI / 2)} r={14} fill={RED} />
              )}
            </svg>
            {[
              ['Explaining', 135.2], ['Following up', 136.5], ['Waiting', 137.4],
              ['Correcting', 138.4], ['Re-explaining', 139.3], ['Friction', 141.4],
            ].map(([s, at], i) => {
              const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
              return (
                <div
                  key={s as string}
                  style={{
                    position: 'absolute', left: 480 + 270 * Math.cos(ang), top: 380 + 270 * Math.sin(ang),
                    transform: `translate(-50%, -50%) scale(${prog(t, at as number, 0.45, BACK)})`,
                  }}
                >
                  <Chip>{s}</Chip>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 16 — People or systems: the sort */}
      <Scene t={t} index={15}>
        <div className="kit-label" style={enter(t, 143.3, { y: 14 })}>The Augmented Executive asks</div>
        <div className="kit-h2" style={{ fontSize: 62, ...enter(t, 144.6, { y: 26 }) }}>
          Delegate to <Mark t={t} at={148.1}>people</Mark>, or operationalize <Mark t={t} at={149.7}>through AI?</Mark>
        </div>
        <div style={{ position: 'relative', height: 560, marginTop: 40 }}>
          {[
            ['People', 147.6, 0], ['AI systems', 149.6, 1],
          ].map(([s, at, side]) => (
            <div
              key={s as string}
              className="kit-card"
              style={{
                position: 'absolute', top: 70, height: 470, width: 640, left: side ? 1120 : 0, padding: 30,
                borderColor: side ? GREEN : LINE, borderWidth: 3, background: side ? '#F7FCF2' : '#fff', ...enter(t, at as number, { y: 30 }),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                {side ? <Gear size={54} spin={(t - 149) * 40} /> : <Person size={54} />}
                <div className="kit-h3">{s}</div>
              </div>
            </div>
          ))}
          {[
            ['Judgment calls', 0], ['Weekly status report', 1], ['Coaching the team', 0],
            ['Meeting follow-ups', 1], ['Client relationships', 0], ['First-draft research', 1],
          ].map(([s, side], i) => {
            const go = prog(t, 148.3 + i * 0.5, 0.7, IN_OUT);
            const row = Math.floor(i / 2);
            const homeX = 660, homeY = 40 + i * 82;
            const destX = side ? 1150 : 30, destY = 180 + row * 110;
            return (
              <div
                key={s as string}
                style={{
                  position: 'absolute', left: homeX + (destX - homeX) * go, top: homeY + (destY - homeY) * go,
                  opacity: prog(t, 144.9 + i * 0.12, 0.4),
                }}
              >
                <Chip lime={go > 0.9 && !!side} style={{ fontSize: 28 }}>{s}</Chip>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 17 — Repeated instructions become a reliable system */}
      <Scene t={t} index={16}>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 152.1, { y: 26 }) }}>
          Turn repeated instructions into a <Mark t={t} at={155.0}>reliable system.</Mark>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 70, marginTop: 70 }}>
          <div style={{ position: 'relative', width: 620, height: 420, flex: 'none' }}>
            {Array.from({ length: 5 }).map((_, i) => {
              const c = prog(t, 155.0, 0.8, IN_OUT);
              return (
                <div
                  key={i}
                  className="kit-card kit-ui"
                  style={{
                    position: 'absolute', left: i * 24 * (1 - c), top: i * 74 * (1 - c), width: 520, padding: '18px 24px', fontSize: 24,
                    borderRadius: '20px 20px 20px 4px', background: '#F7F7F4',
                    opacity: prog(t, 153.3 + i * 0.18, 0.3) * (1 - c),
                  }}
                >
                  “Here's how I want the weekly update done…”
                </div>
              );
            })}
            <div
              className="kit-card"
              style={{
                position: 'absolute', left: 60, top: 110, width: 460, padding: '34px 36px', borderColor: GREEN, borderWidth: 3,
                display: 'flex', alignItems: 'center', gap: 26, ...enter(t, 155.5, { scale: 0.6, y: 0, easing: BACK }),
              }}
            >
              <Gear size={90} spin={(t - 155.5) * 60} />
              <div>
                <div className="kit-h3">Weekly update</div>
                <div className="kit-ui" style={{ fontSize: 22, color: GREEN, fontWeight: 600, marginTop: 6 }}>Runs every Friday</div>
              </div>
            </div>
          </div>
          <div style={{ flex: 1, ...enter(t, 156.6, { y: 20 }) }}>
            <div className="kit-h3">You buy back your time.</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 30 }}>
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} style={{ flex: 1, height: 70, borderRadius: 10, background: prog(t, 157.0 + i * 0.12, 0.2) > 0.5 ? LIME : '#F1F1EC' }} />
              ))}
            </div>
            <div style={{ marginTop: 34, ...enter(t, 159.5, { y: 14, scale: 0.8, easing: BACK }) }}>
              <span className="kit-tag" style={{ fontSize: 24, padding: '10px 22px' }}>And your time is scarce</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 18 — Prompting vs true delegation */}
      <Scene t={t} index={17}>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 161.1, { y: 26 }) }}>
          From prompting to <Mark t={t} at={163.3}>true delegation.</Mark>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 80, marginTop: 70, alignItems: 'start' }}>
          <div style={{ opacity: prog(t, 164.9, 0.4) * dim(t, 167.4, 0.4) }}>
            <div className="kit-label">Prompting</div>
            <Composer w={560} text={typed(t, 165.2, 'Can you summarize this for me?', 1.6)} caret={t > 165.2 && t < 167.4} />
            <div className="kit-body kit-muted" style={{ marginTop: 20, fontSize: 26 }}>You ask. You wait. You ask again.</div>
          </div>
          <div style={enter(t, 167.6, { x: 40, y: 0 })}>
            <div className="kit-label">True delegation</div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 30 }}>
              {[
                ['Trigger', 'Every Monday, 8:00'], ['Agent', 'Gathers and drafts'], ['Output', 'Report in your inbox'],
              ].map(([h, s], i) => (
                <div key={h} className="kit-card" style={{ padding: '24px 26px', width: 290, borderColor: i === 1 ? GREEN : LINE, borderWidth: 3, ...enter(t, 167.8 + i * 0.3, { y: 20 }) }}>
                  <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: GREEN }}>{h}</div>
                  <div className="kit-ui" style={{ fontSize: 26, marginTop: 8 }}>{s}</div>
                </div>
              ))}
              {t > 168.6 && (
                <div
                  style={{
                    position: 'absolute', top: -14, left: 20 + (((t - 168.6) * 380) % 900), width: 28, height: 28, borderRadius: '50%',
                    background: LIME, boxShadow: `0 0 0 8px ${LIME_SOFT}`,
                  }}
                />
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 40, ...enter(t, 169.0, { y: 14 }) }}>
              <div style={{ opacity: 1 - 0.8 * prog(t, 169.6, 0.6) }}><Person size={60} /></div>
              <div className="kit-h3" style={{ fontSize: 38 }}>Runs <Mark t={t} at={169.4}>without you.</Mark></div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 19 — Shift 3 title: discussing → building */}
      <Scene t={t} index={18}>
        <ShiftTitle t={t} n="03" start={171.25} fromText="discussing" fromAt={172.5} toText="building" toAt={174.2} markAt={174.4}>
          <div style={{ position: 'absolute', inset: 0 }}>
            {[[60, 80], [330, 30], [200, 230]].map(([x, y], i) => (
              <div
                key={i}
                style={{
                  position: 'absolute', left: x, top: y, width: 230, height: 130, borderRadius: '40px 40px 40px 8px', background: '#F1F1EC',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                  opacity: prog(t, 172.6 + i * 0.2, 0.4) * dim(t, 174.0, 0.15),
                }}
              >
                {[0, 1, 2].map((d) => <div key={d} style={{ width: 18, height: 18, borderRadius: '50%', background: MUTED, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + d)) }} />)}
              </div>
            ))}
            {[
              [120, 470, 180], [320, 470, 180], [520, 470, 180], [220, 380, 180], [420, 380, 180], [320, 290, 180],
            ].map(([x, y, w], i) => {
              const p = prog(t, 174.3 + i * 0.12, 0.5, BACK);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute', left: x, top: y - 260 * (1 - p), width: w, height: 80, borderRadius: 10,
                    background: i === 5 ? LIME : i % 2 ? '#BFE89A' : GREEN, border: `4px solid ${INK}`, opacity: prog(t, 174.3 + i * 0.12, 0.15),
                  }}
                />
              );
            })}
          </div>
        </ShiftTitle>
      </Scene>

      {/* 20 — Old model vs now */}
      <Scene t={t} index={19}>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 175.8, { y: 26 }) }}>
          In the time we used to spend talking, <Mark t={t} at={188.1}>we can build v1.</Mark>
        </div>
        {(() => {
          const old = [
            ['Talk', 177.5, 330], ['Scope', 179.0, 260], ['Align', 180.1, 260], ['Delegate', 181.6, 260], ['Wait…', 182.7, 380],
          ] as const;
          return (
            <div style={{ marginTop: 80 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
                <div className="kit-label" style={{ width: 200, margin: 0, ...enter(t, 176.2, { y: 10 }) }}>Old model</div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {old.map(([s, at, w], i) => (
                    <div
                      key={s}
                      className="kit-ui"
                      style={{
                        width: w, height: 96, borderRadius: 12, background: i === 4 ? 'repeating-linear-gradient(45deg,#F1F1EC 0 16px,#E6E6E0 16px 32px)' : '#E7E7E2',
                        display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 600, color: i === 4 ? MUTED : INK,
                        opacity: prog(t, at, 0.3), transform: `scaleX(${prog(t, at, 0.5, IN_OUT)})`, transformOrigin: 'left',
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 50 }}>
                <div className="kit-label" style={{ width: 200, margin: 0, color: GREEN, ...enter(t, 184.0, { y: 10 }) }}>Now</div>
                <div style={{ position: 'relative', width: 330, height: 96 }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: 12, border: `3px dashed ${GREEN}`, opacity: prog(t, 184.7, 0.4) }} />
                  <div
                    className="kit-ui"
                    style={{
                      position: 'absolute', inset: 0, borderRadius: 12, background: LIME, display: 'grid', placeItems: 'center',
                      fontSize: 30, fontWeight: 700, transform: `scaleX(${prog(t, 188.1, 0.6, IN_OUT)})`, transformOrigin: 'left',
                    }}
                  >
                    Build v1
                  </div>
                </div>
                <div className="kit-body" style={{ color: GREEN, fontWeight: 600, ...enter(t, 188.9, { x: -20, y: 0 }) }}>
                  Something real to react to.
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 21 — Fast experimenters */}
      <Scene t={t} index={20}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ flex: '0 0 840px' }}>
            <div className="kit-label" style={enter(t, 190.3, { y: 14 })}>The best executives in this era</div>
            <div className="kit-h2 kit-muted" style={{ position: 'relative', display: 'inline-block', fontSize: 60, ...enter(t, 193.0, { y: 20 }) }}>
              Not just decision-makers
              <Strike t={t} at={194.7} color={MUTED} />
            </div>
            <div className="kit-h1" style={{ fontSize: 96, marginTop: 30, ...enter(t, 195.2, { y: 30 }) }}>
              <Mark t={t} at={195.6}>Fast experimenters.</Mark>
            </div>
          </div>
          <div style={{ position: 'relative', width: 760, height: 700 }}>
            <svg width={760} height={700} style={{ position: 'absolute', inset: 0 }}>
              <circle cx={380} cy={350} r={230} fill="none" stroke={LIME_SOFT} strokeWidth={22} />
              <circle cx={380} cy={350} r={230} fill="none" stroke={LIME} strokeWidth={22} strokeLinecap="round" pathLength={1}
                style={{ strokeDasharray: '0.2 0.8', strokeDashoffset: -(t - 197) * 0.35, opacity: prog(t, 199.6, 0.5), transformOrigin: '380px 350px', transform: 'rotate(-90deg)' }} />
            </svg>
            {[['Build', 197.2], ['Prototype', 198.0], ['Test', 198.7], ['Learn', 199.5]].map(([s, at], i) => {
              const ang = (i / 4) * Math.PI * 2 - Math.PI / 2;
              return (
                <div key={s as string} style={{ position: 'absolute', left: 380 + 230 * Math.cos(ang), top: 350 + 230 * Math.sin(ang), transform: `translate(-50%,-50%) scale(${prog(t, at as number, 0.45, BACK)})` }}>
                  <Chip lime style={{ fontSize: 34 }}>{s}</Chip>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 22 — Agency */}
      <Scene t={t} index={21}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <div style={{ flex: '0 0 640px' }}>
            <div className="kit-label" style={enter(t, 201.5, { y: 14 })}>This requires</div>
            <div className="kit-h1" style={{ fontSize: 150, ...enter(t, 202.2, { y: 30, dur: 0.8 }) }}>
              <Mark t={t} at={202.6}>Agency.</Mark>
            </div>
            <div className="kit-body kit-muted" style={{ marginTop: 40, position: 'relative', display: 'inline-block', ...enter(t, 205.3, { y: 14 }) }}>
              Passively observing change
              <Strike t={t} at={206.9} color={MUTED} />
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 30 }}>
            {[
              ['improve', 209.0, 209.4], ['redesign', 210.8, 211.3], ['prove', 212.7, 213.3],
            ].map(([verb, at, m]) => (
              <div key={verb as string} className="kit-card" style={{ padding: '30px 40px', ...enter(t, at as number, { x: 40, y: 0 }) }}>
                <div className="kit-h2" style={{ fontSize: 60 }}>
                  What can I <Mark t={t} at={m as number}>{verb as string}</Mark> now?
                </div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 23 — Stop waiting. Build, test, learn. */}
      <Scene t={t} index={22}>
        <div className="kit-label" style={enter(t, 215.2, { y: 14 })}>Stop waiting for</div>
        <div style={{ display: 'flex', gap: 30 }}>
          {[['Permission', 215.9], ['Consensus', 216.9], ['The perfect moment', 217.9]].map(([s, at], i) => (
            <div key={s as string} style={{ position: 'relative', opacity: dim(t, 219.0, 0.45), ...enter(t, at as number, { y: 16 }) }}>
              <Chip style={{ fontSize: 34 }}>{s}</Chip>
              <Strike t={t} at={218.5 + i * 0.12} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 60, marginTop: 80, alignItems: 'baseline' }}>
          {[['Build.', 219.2], ['Test.', 220.4], ['Learn.', 221.3]].map(([s, at]) => (
            <div key={s as string} className="kit-h1" style={{ fontSize: 150, ...enter(t, at as number, { y: 40, scale: 0.85, easing: BACK }) }}>{s}</div>
          ))}
        </div>
        <div className="kit-h3" style={{ marginTop: 60, ...enter(t, 222.3, { y: 16 }) }}>
          That <Mark t={t} at={222.6}>bias toward action</Mark> separates the Augmented Executive from everyone else.
        </div>
      </Scene>

      {/* 24 — The bottom line */}
      <Scene t={t} index={23}>
        <div className="kit-label" style={enter(t, 228.6, { y: 14 })}>The bottom line</div>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 228.8, { y: 26 }) }}>
          As execution gets cheaper, <Mark t={t} at={233.6}>the differentiator</Mark> becomes:
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 40, ...enter(t, 231.4, { y: 16 }) }}>
          <div className="kit-ui kit-muted" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', width: 260 }}>Cost of execution</div>
          <div style={{ flex: 1, height: 30, borderRadius: 15, background: '#F1F1EC' }}>
            <div style={{ height: '100%', width: `${100 - 82 * prog(t, 232.4, 1.4, IN_OUT)}%`, background: MUTED, borderRadius: 15 }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, marginTop: 60 }}>
          {[
            ['Judgment', 'to know what matters', 235.4],
            ['Agency', 'to build toward it', 237.7],
            ['Ambition', 'to stop spending hours on work that no longer requires you', 240.0],
          ].map(([h, s, at]) => (
            <div key={h as string} className="kit-card" style={{ padding: '36px 40px', borderTop: `10px solid ${LIME}`, minHeight: 250, ...enter(t, at as number, { y: 40, easing: BACK }) }}>
              <div className="kit-h2" style={{ fontSize: 66 }}>{h}</div>
              <div className="kit-body kit-muted" style={{ marginTop: 14, fontSize: 30 }}>{s}</div>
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

export const MindsetShifts: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={MINDSET_SHIFTS_TITLE_FRAMES}>
      <TitleCardGreen label="MINDSET" title="Three Mindset Shifts" />
    </Sequence>
    <Sequence from={MINDSET_SHIFTS_TITLE_FRAMES}>
      <MindsetShiftsBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
