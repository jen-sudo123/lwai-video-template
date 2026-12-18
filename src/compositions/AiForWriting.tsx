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
  Toggle,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// AI for Writing: custom concept composition (Lead with AI), built with the demo kit (src/kit).
// One clock: t = VO seconds (audio/ai-for-writing.mp3, Daan, ElevenLabs v4, 279.4s).
// Every cue is the start of the word it names, from src/data/ai-for-writing.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
//  #  scene                         start   VO cue
//  1  Two bottlenecks                0.00   "AI for writing is a real shift..."
//  2  Four roles                    12.90   "Used well, AI becomes..."
//  3  Bullets to one-pager          20.30   "If you can express your core idea..."
//  4  Before you write              32.00   "You can also bring AI in before..."
//  5  Why AI writes well            47.00   "So why is AI so good at writing?"
//  6  Context, with limits          64.30   "AI can increasingly draw on..."
//  7  Mental model                  81.40   "The right mental model?"
//  8  1 Conversational              88.80   "There are three ways..."
//  9  2 Native document editing    103.00   "Second, native document editing."
// 10  3 Collaborative workspace    118.00   "Third, collaborative writing workspaces."
// 11  They overlap                 134.30   "These approaches increasingly overlap..."
// 12  Six-step workflow            140.60   "Whichever approach you use..."
// 13  Sound like you               193.30   "Now, how do you make AI writing sound like you?"
// 14  Capture it once              204.40   "You can also capture these preferences..."
// 15  Guardrail instruction        213.60   "To reduce the risk of AI inventing things..."
// 16  Still verify                 229.50   "That helps reduce errors..."
// 17  Quality signals              234.10   "Finally, maintain your quality standards."
// 18  Look closer                  250.00   "Treat these as signals to look closer."
// 19  Confidentiality              258.90   "Be mindful of confidentiality..."
// 20  Close                        267.10   "Use AI to sharpen your thinking..."

export const AI_FOR_WRITING_DURATION_S = 280.6;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const AI_FOR_WRITING_SCENES: [number, string][] = [
  [0, "Two bottlenecks"],
  [12.9, "Four roles"],
  [20.3, "Bullets to one-pager"],
  [32.0, "Before you write"],
  [47.0, "Why AI writes well"],
  [64.3, "Context, with limits"],
  [81.4, "Mental model"],
  [88.8, "1 Conversational"],
  [103.0, "2 Native document editing"],
  [118.0, "3 Collaborative workspace"],
  [134.3, "They overlap"],
  [140.6, "Six-step workflow"],
  [193.3, "Sound like you"],
  [204.4, "Capture it once"],
  [213.6, "Guardrail instruction"],
  [229.5, "Still verify"],
  [234.1, "Quality signals"],
  [250.0, "Look closer"],
  [258.9, "Confidentiality"],
  [267.1, "Close"],
];
export const AI_FOR_WRITING_TITLE_FRAMES = 90;

const STARTS = [
  0, 12.9, 20.3, 32.0, 47.0, 64.3, 81.4, 88.8, 103.0, 118.0, 134.3, 140.6, 193.3, 204.4, 213.6, 229.5, 234.1, 250.0,
  258.9, 267.1,
];
const Scene = makeScene(STARTS, 0.5);

// ── Small shared pieces ─────────────────────────────────────────────────────
const SOFT_RED = '#FCE3D8';

// Grey placeholder text lines. `fill` (0..1) draws them in left to right, one after another.
const Lines: React.FC<{ widths: number[]; fill?: number; h?: number; gap?: number; color?: string }> = ({
  widths,
  fill = 1,
  h = 14,
  gap = 16,
  color = '#E3E3DE',
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap }}>
    {widths.map((w, i) => {
      const p = Math.max(0, Math.min(1, fill * widths.length - i));
      return <div key={i} style={{ height: h, borderRadius: h, background: color, width: `${w * p}%` }} />;
    })}
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; on?: boolean }> = ({ children, style, on }) => (
  <div
    className="kit-pill"
    style={{ borderColor: on ? GREEN : LINE, background: on ? LIME_SOFT : '#fff', ...style }}
  >
    {children}
  </div>
);

const Dot: React.FC<{ color?: string; size?: number }> = ({ color = LIME, size = 14 }) => (
  <span style={{ width: size, height: size, borderRadius: size, background: color, display: 'inline-block', flex: 'none' }} />
);

const AiBadge: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div
    className="kit-ui"
    style={{
      width: size,
      height: size,
      borderRadius: size,
      background: LIME,
      color: '#fff',
      fontWeight: 700,
      fontSize: size * 0.4,
      display: 'grid',
      placeItems: 'center',
      flex: 'none',
    }}
  >
    AI
  </div>
);

// AI margin comment
const Comment: React.FC<{ kind: string; text: string; style?: React.CSSProperties; w?: number }> = ({ kind, text, style, w = 720 }) => (
  <div className="kit-card kit-ui" style={{ width: w, padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'flex-start', boxShadow: '0 10px 30px rgba(0,0,0,.06)', ...style }}>
    <AiBadge size={38} />
    <div>
      <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '.1em', color: GREEN, textTransform: 'uppercase' }}>{kind}</div>
      <div style={{ fontSize: 27, marginTop: 4, lineHeight: 1.3 }}>{text}</div>
    </div>
  </div>
);

const Stamp: React.FC<{ t: number; at: number; text: string; color?: string }> = ({ t, at, text, color = GREEN }) => {
  const p = prog(t, at, 0.45, BACK);
  return (
    <div
      className="kit-ui"
      style={{
        border: `5px solid ${color}`,
        color,
        borderRadius: 14,
        padding: '10px 26px',
        fontWeight: 800,
        fontSize: 40,
        letterSpacing: '.12em',
        textTransform: 'uppercase',
        opacity: p,
        transform: `rotate(-8deg) scale(${2 - p})`,
        background: 'rgba(255,255,255,.85)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

// Wavy line that straightens: amp 1 = tangled, 0 = straight
const wave = (w: number, y: number, amp: number, phase: number) => {
  let d = `M0 ${y}`;
  for (let x = 10; x <= w; x += 10) d += ` L${x} ${(y + Math.sin(x / 22 + phase) * amp + Math.sin(x / 9 + phase * 2) * amp * 0.5).toFixed(1)}`;
  return d;
};

// Three-ways header, shared by scenes 8 to 10
const WAYS = ['Conversational writing', 'Native document editing', 'Collaborative workspaces'];
const WaysHeader: React.FC<{ t: number; active: number; enterAt?: number }> = ({ t, active, enterAt }) => (
  <div style={{ marginBottom: 40 }}>
    <div className="kit-label" style={enterAt !== undefined ? enter(t, enterAt, { y: 14 }) : undefined}>
      Three ways to work with AI
    </div>
    <div style={{ display: 'flex', gap: 18 }}>
      {WAYS.map((w, i) => (
        <div key={w} style={enterAt !== undefined ? enter(t, enterAt + 0.5 + i * 0.2, { y: 16 }) : undefined}>
          <Pill on={i === active} style={{ fontSize: 26, padding: '12px 24px', opacity: i === active ? 1 : 0.55 }}>
            <span style={{ color: i === active ? GREEN : MUTED }}>{i + 1}</span> {w}
          </Pill>
        </div>
      ))}
    </div>
  </div>
);

// Window chrome for app-like mocks
const Win: React.FC<{ title: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ title, style, children }) => (
  <div className="kit-card" style={{ overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...style }}>
    <div className="kit-ui" style={{ height: 48, borderBottom: `2px solid ${LINE}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: '#FAFAF7' }}>
      {['#EC6A5E', '#F4BF4F', '#61C554'].map((c) => (
        <Dot key={c} color={c} size={13} />
      ))}
      <span style={{ marginLeft: 14, fontSize: 19, color: MUTED, fontWeight: 600 }}>{title}</span>
    </div>
    {children}
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const blink = Math.floor(t * 2.2) % 2 === 0 ? 1 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-for-writing.mp3')} />}

      {/* 1: Two bottlenecks */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>AI for writing</div>
        <div className="kit-h2" style={enter(t, 0.3, { dur: 0.9, y: 30 })}>
          A <span className="kit-mark" style={markStyle(t, 1.6)}>real shift</span> in how people work.
        </div>
        <div className="kit-body kit-muted" style={{ marginTop: 22, ...enter(t, 4.6, { y: 14 }) }}>
          It tackles two common bottlenecks:
        </div>
        <div style={{ display: 'flex', gap: 50, marginTop: 40 }}>
          {/* Blank page */}
          <div className="kit-card" style={{ width: 640, height: 400, padding: 34, ...enter(t, 6.6, { y: 30 }) }}>
            <span className="kit-tag">The blank page</span>
            <div style={{ marginTop: 30, height: 250, border: `2px dashed ${LINE}`, borderRadius: 14, padding: 26 }}>
              <span style={{ display: 'inline-block', width: 3, height: 40, background: INK, opacity: blink }} />
            </div>
          </div>
          {/* Complex thinking to clear language */}
          <div className="kit-card" style={{ flex: 1, height: 400, padding: 34, position: 'relative', ...enter(t, 8.0, { y: 30 }) }}>
            <span className="kit-tag">Complex thinking into clear language</span>
            <svg width={720} height={230} style={{ marginTop: 40, overflow: 'visible' }}>
              {[0, 1, 2, 3].map((i) => {
                const amp = 16 * (1 - prog(t, 9.4, 1.6, IN_OUT));
                const lw = [640, 600, 660, 420][i];
                return (
                  <path
                    key={i}
                    d={wave(lw, 30 + i * 55, amp, i * 1.7)}
                    stroke={amp < 2 ? INK : '#9A9A9A'}
                    strokeOpacity={amp < 2 ? 0.75 : 1}
                    strokeWidth={amp < 2 ? 12 : 5}
                    strokeLinecap="round"
                    fill="none"
                  />
                );
              })}
            </svg>
            {/* Stopwatch: time pressure */}
            <div style={{ position: 'absolute', right: 34, top: 26, display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 11.0, { y: 0, scale: 0.6, easing: BACK }) }}>
              <span className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: RED }}>under time pressure</span>
              <svg width={64} height={64} viewBox="0 0 64 64">
                <circle cx="32" cy="34" r="26" fill="#fff" stroke={RED} strokeWidth="4" />
                <rect x="28" y="2" width="8" height="6" rx="2" fill={RED} />
                <path
                  d={`M32 34 L32 8 A26 26 0 ${prog(t, 11.1, 1.6, Easing.linear) > 0.5 ? 1 : 0} 1 ${32 + 26 * Math.sin(prog(t, 11.1, 1.6, Easing.linear) * 2 * Math.PI * 0.95)} ${34 - 26 * Math.cos(prog(t, 11.1, 1.6, Easing.linear) * 2 * Math.PI * 0.95)} Z`}
                  fill={SOFT_RED}
                />
              </svg>
            </div>
          </div>
        </div>
      </Scene>

      {/* 2: Four roles */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 13.0, { y: 14 })}>Used well</div>
        <div className="kit-h2" style={enter(t, 13.1, { dur: 0.8, y: 30 })}>
          Your <span className="kit-mark" style={markStyle(t, 15.12)}>always-available</span> writing partner.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, marginTop: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 120, alignItems: 'flex-end' }}>
            <div style={enter(t, 16.08, { x: -40, y: 0, easing: BACK })}><Pill on={t >= 16.08 && t < 17.24}>Thinking partner</Pill></div>
            <div style={enter(t, 18.16, { x: -40, y: 0, easing: BACK })}><Pill on={t >= 18.16 && t < 18.92}>Editor</Pill></div>
          </div>
          <div className="kit-card" style={{ width: 460, height: 520, padding: 40, position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,.08)' }}>
            {/* thinking partner: question bubble */}
            <div className="kit-card kit-ui" style={{ position: 'absolute', top: -34, left: 40, padding: '10px 18px', fontSize: 22, borderColor: GREEN, background: LIME_SOFT, ...enter(t, 16.2, { y: 10, scale: 0.8, easing: BACK }) }}>
              What is your main point?
            </div>
            <div style={{ height: 26, width: '55%', borderRadius: 8, background: INK, opacity: 0.85, marginTop: 30 }} />
            <div style={{ marginTop: 34 }}>
              <Lines widths={[100, 92, 96, 60]} fill={prog(t, 17.24, 0.9)} />
            </div>
            <div style={{ marginTop: 30, position: 'relative' }}>
              <Lines widths={[94, 88, 70]} fill={prog(t, 17.6, 0.8)} />
              {/* editor: strike + replace */}
              <div style={{ position: 'absolute', left: 0, top: 36, height: 5, background: RED, width: `${prog(t, 18.16, 0.4) * 88}%` }} />
              <div style={{ position: 'absolute', left: 0, top: 54, height: 14, borderRadius: 14, background: LIME, width: `${prog(t, 18.5, 0.4) * 76}%` }} />
            </div>
            {/* reviewer: check */}
            <div style={{ position: 'absolute', right: -24, bottom: -24, ...enter(t, 18.92, { y: 0, scale: 0.3, easing: BACK }) }}>
              <Check size={72} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 120 }}>
            <div style={enter(t, 17.24, { x: 40, y: 0, easing: BACK })}><Pill on={t >= 17.24 && t < 18.16}>Drafter</Pill></div>
            <div style={enter(t, 18.92, { x: 40, y: 0, easing: BACK })}><Pill on={t >= 18.92}>Reviewer</Pill></div>
          </div>
        </div>
      </Scene>

      {/* 3: Bullets to one-pager to audiences */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 20.4, { y: 14 })}>From idea to message</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 20 }}>
          <div className="kit-card kit-ui" style={{ width: 400, padding: 30, ...enter(t, 20.5, { y: 24 }) }}>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>YOUR BULLETS</div>
            {['Q3 ahead of plan', 'Hiring pause lifts in May', 'Need a call on EMEA'].map((b, i) => (
              <div key={b} style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 27, marginTop: 20, ...enter(t, 21.1 + i * 0.6, { x: -14, y: 0, dur: 0.5 }) }}>
                <Dot /> {b}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 30 }}><Arrow t={t} at={23.5} w={150} label="AI" /></div>
          <div className="kit-card" style={{ width: 460, height: 580, padding: 34, boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...enter(t, 24.8, { y: 30, scale: 0.9 }) }}>
            <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700 }}>Q3 update</div>
            {['Summary', 'Decision needed', 'Next steps'].map((h, i) => (
              <div key={h} style={{ marginTop: 24, ...enter(t, 25.3 + i * 0.45, { y: 10, dur: 0.5 }) }}>
                <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, color: GREEN, marginBottom: 12 }}>{h}</div>
                <Lines widths={[100, 90, 64]} h={11} gap={11} fill={prog(t, 25.4 + i * 0.45, 0.7)} />
              </div>
            ))}
            <div style={{ marginTop: 22, ...enter(t, 26.3, { y: 0, scale: 0.6, easing: BACK }) }}><span className="kit-tag">One page</span></div>
          </div>
          <div style={{ marginTop: 30 }}><Arrow t={t} at={27.72} w={150} label="adapt" /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {[
              ['Board', 'Three-line summary'],
              ['Team', 'Full update, plain language'],
              ['Clients', 'Highlights only'],
            ].map(([a, d], i) => (
              <div key={a} className="kit-card kit-ui" style={{ width: 380, padding: '20px 24px', ...enter(t, 29.16 + i * 0.3, { x: 30, y: 0, easing: BACK }) }}>
                <div style={{ fontSize: 28, fontWeight: 700 }}>{a}</div>
                <div style={{ fontSize: 22, color: MUTED, marginTop: 4 }}>{d}</div>
              </div>
            ))}
            <div style={{ ...enter(t, 30.4, { y: 10 }) }}>
              <span className="kit-tag">No starting over</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 4: Before you write */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 32.1, { y: 14 })}>Before you write</div>
        <div className="kit-h2" style={enter(t, 32.2, { dur: 0.8, y: 30 })}>
          Bring AI in <span className="kit-mark" style={markStyle(t, 33.8)}>before the first word.</span>
        </div>
        <div style={{ display: 'flex', gap: 50, marginTop: 56, alignItems: 'flex-start' }}>
          <div
            className="kit-card kit-ui"
            style={{
              width: 760,
              padding: 36,
              position: 'relative',
              borderColor: t >= 43.36 ? GREEN : LINE,
              background: t >= 43.36 ? '#FAFFF4' : '#fff',
              ...enter(t, 34.6, { y: 24 }),
            }}
          >
            <span className="kit-tag">Your argument</span>
            <div style={{ position: 'relative', marginTop: 26, minHeight: 170 }}>
              <div style={{ fontSize: 38, lineHeight: 1.3, fontFamily: 'IBM Plex Serif', opacity: 1 - prog(t, 43.36, 0.6) }}>
                Launch in EMEA next quarter to hit our growth target.
              </div>
              <div style={{ position: 'absolute', inset: 0, fontSize: 38, lineHeight: 1.3, fontFamily: 'IBM Plex Serif', opacity: prog(t, 43.5, 0.6) }}>
                Launch in EMEA in Q1, owned by Sales Ops, with an 18-month payback.
              </div>
            </div>
            <div style={{ position: 'absolute', right: -26, top: -26, ...enter(t, 44.08, { y: 0, scale: 0.3, easing: BACK }) }}>
              <Check size={64} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Comment kind="Challenge" text="Why next quarter? What changes if we wait?" style={enter(t, 36.56, { x: 30, y: 0, easing: BACK })} w={840} />
            <Comment kind="Gap in reasoning" text="No owner or budget is named." style={enter(t, 37.92, { x: 30, y: 0, easing: BACK })} w={840} />
            <Comment kind="Audience" text="Finance will ask about the payback period." style={enter(t, 40.04, { x: 30, y: 0, easing: BACK })} w={840} />
          </div>
        </div>
        <div className="kit-body kit-muted" style={{ marginTop: 36, ...enter(t, 43.36, { y: 12 }) }}>
          Better thinking, before you commit it to the page.
        </div>
      </Scene>

      {/* 5: Why AI writes well */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={enter(t, 47.1, { y: 14 })}>Why AI writes well</div>
        <div className="kit-h2" style={enter(t, 47.2, { dur: 0.8, y: 30 })}>
          It learned the patterns of <span className="kit-mark" style={markStyle(t, 55.6)}>effective communication.</span>
        </div>
        <div style={{ position: 'relative', height: 560, marginTop: 40 }}>
          {/* wall of text */}
          <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)', gap: 14, opacity: 1 - 0.75 * prog(t, 56.8, 0.8) }}>
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} style={{ height: 120, borderRadius: 8, border: `2px solid ${LINE}`, padding: 10, opacity: prog(t, 50.9 + ((i * 37) % 64) * 0.03, 0.4) }}>
                <Lines widths={[100, 80, 95, 60]} h={6} gap={8} />
              </div>
            ))}
          </div>
          <div className="kit-ui" style={{ position: 'absolute', left: 0, top: -6, fontSize: 24, color: MUTED, fontWeight: 600, background: '#fff', padding: '4px 10px', borderRadius: 8, ...enter(t, 51.6, { y: 0 }), opacity: prog(t, 51.6, 0.5) * (1 - prog(t, 56.8, 0.5)) }}>
            Trained on vast amounts of text
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', gap: 30 }}>
            {/* Openings */}
            <div className="kit-card" style={{ flex: 1, height: 340, padding: 30, ...enter(t, 57.44, { y: 40, easing: BACK }) }}>
              <div className="kit-h3" style={{ fontSize: 34 }}>Strong openings</div>
              <div style={{ marginTop: 34 }}>
                <div style={{ height: 18, borderRadius: 18, background: LIME, width: '88%', marginBottom: 18 }} />
                <Lines widths={[96, 90, 70]} h={10} gap={12} />
              </div>
            </div>
            {/* Flow */}
            <div className="kit-card" style={{ flex: 1, height: 340, padding: 30, ...enter(t, 59.12, { y: 40, easing: BACK }) }}>
              <div className="kit-h3" style={{ fontSize: 34 }}>Arguments that flow</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 60 }}>
                {[0, 1, 2].map((i) => (
                  <React.Fragment key={i}>
                    <div style={{ width: 70, height: 70, borderRadius: 14, border: `3px solid ${GREEN}`, background: LIME_SOFT, opacity: prog(t, 59.4 + i * 0.3, 0.4) }} />
                    {i < 2 && <div style={{ width: 34, height: 4, background: GREEN, opacity: prog(t, 59.55 + i * 0.3, 0.3) }} />}
                  </React.Fragment>
                ))}
              </div>
            </div>
            {/* Summaries */}
            <div className="kit-card" style={{ flex: 1, height: 340, padding: 30, ...enter(t, 60.56, { y: 40, easing: BACK }) }}>
              <div className="kit-h3" style={{ fontSize: 34 }}>Summaries that land</div>
              <div style={{ marginTop: 30, opacity: 1 - 0.7 * prog(t, 61.1, 0.5) }}>
                <Lines widths={[100, 94, 98, 76]} h={8} gap={9} />
              </div>
              <div style={{ height: 18, borderRadius: 18, background: INK, opacity: 0.85, marginTop: 22, width: `${prog(t, 61.3, 0.6) * 78}%` }} />
            </div>
            {/* Structure */}
            <div className="kit-card" style={{ flex: 1, height: 340, padding: 30, ...enter(t, 62.36, { y: 40, easing: BACK }) }}>
              <div className="kit-h3" style={{ fontSize: 34 }}>Strategic structure</div>
              <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[0, 1, 1, 0, 1, 0].map((lvl, i) => (
                  <div key={i} style={{ marginLeft: lvl * 34, height: 14, borderRadius: 14, background: lvl ? '#D8D8D2' : GREEN, width: `${lvl ? 60 : 80}%`, opacity: prog(t, 62.6 + i * 0.15, 0.3) }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 6: Context, with limits */}
      <Scene t={t} index={5}>
        <div className="kit-label" style={enter(t, 64.4, { y: 14 })}>More context, same limits</div>
        <div style={{ position: 'relative', height: 700 }}>
          <svg width={1760} height={700} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            {[0, 1, 2, 3].map((i) => {
              const at = [67.32, 68.96, 70.32, 71.28][i];
              const p = prog(t, at + 0.2, 0.6, IN_OUT);
              const y1 = 100 + i * 150;
              const x1 = 460;
              const x2 = 720;
              const y2 = 350;
              return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={GREEN} strokeWidth={4} strokeDasharray="10 8" />;
            })}
            <line x1={900} y1={350} x2={900 + 180 * prog(t, 72.6, 0.5, IN_OUT)} y2={350} stroke={GREEN} strokeWidth={4} />
          </svg>
          {['Previous conversations', 'Your preferences', 'Your documents', 'Connected work sources'].map((s, i) => (
            <div key={s} className="kit-card kit-ui" style={{ position: 'absolute', left: 0, top: 60 + i * 150, width: 460, padding: '20px 24px', fontSize: 27, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 14, ...enter(t, [67.32, 68.96, 70.32, 71.28][i], { x: -30, y: 0, easing: BACK }) }}>
              {i === 2 ? <FileIcon size={30} /> : i === 3 ? <FolderIcon size={32} /> : <Dot size={16} />} {s}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 720, top: 260, ...enter(t, 65.2, { y: 0, scale: 0.5, easing: BACK }) }}>
            <AiBadge size={180} />
          </div>
          {/* Draft with flags */}
          <div className="kit-card" style={{ position: 'absolute', left: 1080, top: 40, width: 680, height: 620, padding: 36, boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...enter(t, 72.9, { x: 30, y: 0 }) }}>
            <div className="kit-ui" style={{ fontSize: 28, fontWeight: 700 }}>Draft</div>
            <div style={{ marginTop: 26 }}>
              <Lines widths={[100, 94, 98, 70, 0, 100, 90, 96, 60]} h={12} gap={18} />
            </div>
            {[
              ['Misread your intent', 74.08, 92],
              ['Missed important nuance', 75.64, 250],
              ['Sounds convincing...', 77.36, 408],
            ].map(([txt, at, top], i) => (
              <div key={txt as string} className="kit-ui" style={{ position: 'absolute', left: 24, right: 24, top: top as number, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: SOFT_RED, borderRadius: 12, fontSize: 26, fontWeight: 600, ...enter(t, at as number, { x: 20, y: 0, easing: BACK }) }}>
                <Cross size={30} /> {txt as string}
                {i === 2 && <span style={{ marginLeft: 'auto', color: RED, ...enter(t, 79.88, { y: 0 }) }}>but not accurate</span>}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 7: Mental model */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 81.5, { y: 14 })}>The right mental model</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 30 }}>
          <div className="kit-card" style={{ flex: 1, height: 520, padding: 50, position: 'relative', overflow: 'hidden', ...enter(t, 83.44, { x: -30, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <AiBadge size={64} />
              <span className="kit-ui" style={{ fontSize: 26, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>AI</span>
            </div>
            <div className="kit-h2" style={{ marginTop: 50 }}>Accelerates<br />the writing.</div>
            {/* speed lines */}
            <div style={{ position: 'absolute', left: 50, right: 50, bottom: 60 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ height: 10, borderRadius: 10, background: i === 0 ? LIME : '#E3E3DE', marginTop: 14, width: `${prog(t, 84.16 + i * 0.12, 0.5, Easing.out(Easing.exp)) * (100 - i * 18)}%` }} />
              ))}
            </div>
          </div>
          <div className="kit-card" style={{ flex: 1, height: 520, padding: 50, position: 'relative', borderColor: t >= 86.24 ? GREEN : LINE, ...enter(t, 85.9, { x: 30, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div className="kit-ui" style={{ width: 64, height: 64, borderRadius: 64, background: INK, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 22 }}>You</div>
              <span className="kit-ui" style={{ fontSize: 26, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>YOU</span>
            </div>
            <div className="kit-h2" style={{ marginTop: 50 }}>
              Own the <span className="kit-mark" style={markStyle(t, 86.6)}>judgment.</span>
            </div>
            <div style={{ position: 'absolute', right: 50, bottom: 60 }}>
              <Stamp t={t} at={87.2} text="Approved" />
            </div>
          </div>
        </div>
      </Scene>

      {/* 8: Conversational writing */}
      <Scene t={t} index={7}>
        <WaysHeader t={t} active={t >= 92.12 ? 0 : -1} enterAt={88.9} />
        <Win title="Chat" style={{ width: 1400, height: 560, ...enter(t, 92.3, { y: 30 }) }}>
          <div className="kit-ui" style={{ padding: '30px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ alignSelf: 'flex-end', background: '#F1F1EC', borderRadius: 20, padding: '16px 24px', fontSize: 27, ...enter(t, 94.4, { y: 10 }) }}>
              {typed(t, 94.5, 'Help me make the case for a four-day pilot.', 1.1)}
            </div>
            <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', ...enter(t, 95.6, { y: 10 }) }}>
              <AiBadge size={44} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, width: 1100 }}>
                {[
                  ['Brainstorm ideas', '12 angles, from retention to focus time', 95.76],
                  ['Structure the argument', 'Problem, evidence, proposal, ask', 97.04],
                  ['Draft content', 'A first version in your format', 98.48],
                  ['Explore framings', 'Three ways to land the message', 99.76],
                ].map(([h, d, at]) => (
                  <div key={h as string} className="kit-card" style={{ padding: '18px 22px', ...enter(t, at as number, { y: 16, scale: 0.92, easing: BACK }) }}>
                    <div style={{ fontSize: 27, fontWeight: 700 }}>{h as string}</div>
                    <div style={{ fontSize: 22, color: MUTED, marginTop: 6 }}>{d as string}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Win>
      </Scene>

      {/* 9: Native document editing */}
      <Scene t={t} index={8}>
        <WaysHeader t={t} active={1} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Win title="Q3 Update.docx" style={{ width: 1180, height: 600, position: 'relative' }}>
            <div className="kit-ui" style={{ display: 'flex', gap: 10, padding: '12px 24px', borderBottom: `2px solid ${LINE}`, alignItems: 'center' }}>
              {['B', 'I', 'U'].map((b) => (
                <div key={b} style={{ width: 36, height: 36, borderRadius: 8, border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 18 }}>{b}</div>
              ))}
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 999, background: LIME_SOFT, border: `2px solid ${GREEN}`, fontWeight: 700, fontSize: 20, ...enter(t, 106.2, { y: 0, scale: 0.6, easing: BACK }) }}>
                <Dot size={12} /> AI in your document
              </div>
            </div>
            <div style={{ padding: '26px 50px', position: 'relative' }}>
              <div className="kit-ui" style={{ fontWeight: t >= 114.64 ? 700 : 400, fontSize: interpolate(prog(t, 114.64, 0.5), [0, 1], [26, 36]), fontFamily: t >= 114.64 ? 'IBM Plex Serif' : 'Public Sans' }}>
                Q3 update
              </div>
              {(() => {
                const sw = prog(t, 110.64, 0.9, IN_OUT);
                const blocks = [
                  { name: 'Summary', dy: 0, revised: true },
                  { name: 'Risks', dy: 150 * sw },
                  { name: 'Next steps', dy: -150 * sw },
                ];
                return (
                  <div style={{ position: 'relative', height: 450, marginTop: 18 }}>
                    {blocks.map((b, i) => {
                      const rev = b.revised ? prog(t, 109.36, 0.6) : 0;
                      return (
                        <div key={b.name} style={{ position: 'absolute', left: 0, right: 0, top: i * 150 + b.dy, height: 130, padding: '12px 16px', borderRadius: 12, background: b.revised && t >= 109.36 && t < 110.64 ? LIME_SOFT : i > 0 && t >= 110.64 && t < 112.0 ? '#F4F4EF' : 'transparent' }}>
                          <div className="kit-ui" style={{ fontSize: 22, fontWeight: 700, color: GREEN, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
                            {t >= 114.64 && <Dot size={10} />}
                            {b.name}
                            {b.revised && <span className="kit-tag" style={{ fontSize: 14, ...enter(t, 109.5, { y: 0, scale: 0.6, easing: BACK }) }}>Revised</span>}
                            {b.name === 'Next steps' && <span className="kit-tag" style={{ fontSize: 14, ...enter(t, 111.0, { y: 0, scale: 0.6, easing: BACK }) }}>Moved up</span>}
                          </div>
                          <Lines widths={b.revised ? [100 - rev * 20, 92 - rev * 30, 70 * (1 - rev)] : [96, 84]} h={11} gap={12} />
                          {b.name === 'Summary' && (
                            <div style={{ height: 11, borderRadius: 11, background: LIME, marginTop: 12, width: `${prog(t, 112.9, 0.6) * 64}%` }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
            {/* file pulled in */}
            <div className="kit-card kit-ui" style={{ position: 'absolute', right: 40, top: 150, padding: '12px 18px', display: 'flex', gap: 10, alignItems: 'center', fontSize: 22, fontWeight: 600, boxShadow: '0 10px 30px rgba(0,0,0,.1)', opacity: prog(t, 112.16, 0.4) * (1 - prog(t, 113.4, 0.4)), transform: `translate(${(1 - prog(t, 112.16, 0.9, IN_OUT)) * 200 - prog(t, 112.9, 0.6) * 200}px, ${prog(t, 112.9, 0.6) * 40}px)` }}>
              <FileIcon size={26} accent /> sales-q3.xlsx
            </div>
          </Win>
          <div className="kit-ui" style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 20 }}>
            {[
              ['Revise sections', 109.36],
              ['Restructure content', 110.64],
              ['Pull in other sources', 112.16],
              ['Fix formatting', 114.64],
            ].map(([s, at]) => (
              <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, ...enter(t, at as number, { x: 20, y: 0 }) }}>
                <Check size={30} /> {s as string}
              </div>
            ))}
            <div style={{ marginTop: 20, ...enter(t, 115.88, { y: 10 }) }}>
              <span className="kit-tag">No switching tools</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 10: Collaborative workspace */}
      <Scene t={t} index={9}>
        <WaysHeader t={t} active={2} />
        <Win title="Workspace" style={{ width: 1760, height: 600 }}>
          <div style={{ display: 'flex', height: 552 }}>
            <div className="kit-ui" style={{ width: 460, borderRight: `2px solid ${LINE}`, padding: 26, display: 'flex', flexDirection: 'column', gap: 18, background: '#FCFCFA' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', ...enter(t, 121.2, { y: 10 }) }}>
                <AiBadge size={36} /> <span style={{ fontSize: 22, color: MUTED }}>Shared draft is ready.</span>
              </div>
              <div style={{ alignSelf: 'flex-end', background: '#F1F1EC', borderRadius: 18, padding: '12px 18px', fontSize: 23, ...enter(t, 128.4, { y: 10 }) }}>
                Make paragraph two sharper.
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', ...enter(t, 129.6, { y: 10 }) }}>
                <AiBadge size={36} /> <span style={{ fontSize: 22, color: MUTED }}>Updated that paragraph only.</span>
              </div>
            </div>
            <div style={{ flex: 1, padding: '34px 60px', position: 'relative' }}>
              <div className="kit-ui" style={{ display: 'flex', gap: 14, alignItems: 'center', ...enter(t, 123.04, { y: 0 }) }}>
                <span className="kit-tag">Shared, editable</span>
                <span className="kit-tag" style={{ background: '#F1F1EC', ...enter(t, 124.8, { y: 0 }) }}>Long-form</span>
              </div>
              <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 26 }}>
                {[0, 1, 2].map((i) => {
                  const target = i === 1;
                  const hl = target && t >= 128.8 && t < 130.6;
                  return (
                    <div key={i} style={{ position: 'relative', padding: 14, borderRadius: 12, background: hl ? LIME_SOFT : 'transparent', border: `2px solid ${hl ? GREEN : 'transparent'}` }}>
                      {target ? (
                        <>
                          <div style={{ opacity: 1 - prog(t, 129.6, 0.4) }}><Lines widths={[100, 96, 92, 50]} h={12} gap={14} /></div>
                          <div style={{ position: 'absolute', inset: 14, opacity: prog(t, 129.8, 0.4) }}><Lines widths={[100, 80]} h={12} gap={14} color={LIME} /></div>
                        </>
                      ) : (
                        <Lines widths={i === 0 ? [100, 94, 70] : [98, 88, 92, 40]} h={12} gap={14} />
                      )}
                      {i === 0 && (
                        <div className="kit-ui" style={{ marginTop: 12, fontSize: 24, display: 'flex', alignItems: 'center', ...enter(t, 126.96, { y: 0 }) }}>
                          <span style={{ background: '#E8F1FF', padding: '2px 6px', borderRadius: 6 }}>{typed(t, 127.0, 'by Friday, 12 March', 1.0)}</span>
                          <span style={{ width: 3, height: 28, background: '#2F80ED', marginLeft: 2, opacity: blink }} />
                          <span style={{ marginLeft: 16, fontSize: 18, color: '#2F80ED', fontWeight: 700 }}>You</span>
                        </div>
                      )}
                      {!target && (
                        <span className="kit-tag" style={{ position: 'absolute', right: 0, top: 0, background: '#F1F1EC', color: MUTED, fontSize: 14, ...enter(t, 131.7 + i * 0.2, { y: 0, scale: 0.6, easing: BACK }) }}>Unchanged</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ position: 'absolute', right: 60, bottom: 30, ...enter(t, 132.1, { y: 10 }) }}>
                <span className="kit-tag">No full regeneration</span>
              </div>
            </div>
          </div>
        </Win>
      </Scene>

      {/* 11: They overlap */}
      <Scene t={t} index={10}>
        <div className="kit-label" style={enter(t, 134.4, { y: 14 })}>Three ways to work with AI</div>
        <div style={{ position: 'relative', height: 680 }}>
          {[0, 1, 2].map((i) => {
            const m = prog(t, 135.9, 1.2, IN_OUT);
            const spread = [-560, 0, 560][i];
            const cx = 880 + spread * (1 - m) + [-150, 150, 0][i] * m;
            const cy = 290 + [-60, -60, 120][i] * m;
            return (
              <div key={i} style={{ position: 'absolute', left: cx - 205, top: cy - 205, width: 410, height: 410, borderRadius: 410, background: 'rgba(102,198,28,.16)', border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center' }}>
                <div className="kit-ui" style={{ width: 260, textAlign: 'center', fontSize: 28, fontWeight: 700, transform: `translate(${[-70, 70, 0][i] * m}px, ${[-70, -70, 80][i] * m}px)` }}>
                  {WAYS[i]}
                </div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 880 - 140, top: 290 - 10, width: 280, textAlign: 'center', ...enter(t, 138.48, { y: 0, scale: 0.5, easing: BACK }) }}>
            <span className="kit-pill" style={{ borderColor: GREEN, fontSize: 26 }}>All three</span>
          </div>
        </div>
        <div className="kit-body kit-muted" style={{ textAlign: 'center', marginTop: -40, ...enter(t, 137.0, { y: 10 }) }}>
          Many AI platforms now support all three.
        </div>
      </Scene>

      {/* 12: Six-step workflow */}
      <Scene t={t} index={11}>
        {(() => {
          const STEP = [146.24, 152.64, 160.24, 168.4, 176.8, 186.24];
          const NAMES = ['Set the target', 'Provide raw material', 'Challenge your thinking', 'Request a specific output', 'Iterate with direct edits', 'Finalize like a leader'];
          const cur = STEP.reduce((a, s, i) => (t >= s ? i : a), -1);
          const panel = (i: number): React.CSSProperties => {
            const end = i + 1 < STEP.length ? STEP[i + 1] : 999;
            return { position: 'absolute', inset: 40, opacity: prog(t, STEP[i] + 0.1, 0.5) * (1 - prog(t, end - 0.3, 0.3)) };
          };
          return (
            <div style={{ display: 'flex', gap: 50, alignItems: 'center' }}>
              <div style={{ width: 560, flex: 'none' }}>
                <div className="kit-label" style={enter(t, 140.7, { y: 14 })}>The workflow</div>
                <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 140.8, { y: 24 }) }}>Six steps, any tool.</div>
                <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {NAMES.map((n, i) => {
                    const done = cur > i;
                    const on = cur === i;
                    return (
                      <div key={n} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 29, fontWeight: on ? 700 : 500, color: on || done ? INK : '#B5B5B0', ...enter(t, 143.0 + i * 0.12, { x: -16, y: 0, dur: 0.5 }) }}>
                        {done ? (
                          <Check size={40} />
                        ) : (
                          <div style={{ width: 40, height: 40, borderRadius: 40, border: `3px solid ${on ? GREEN : '#D2D2CC'}`, background: on ? LIME : '#fff', color: on ? '#fff' : '#B5B5B0', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 700, flex: 'none' }}>{i + 1}</div>
                        )}
                        {n}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="kit-card kit-ui" style={{ flex: 1, height: 720, position: 'relative', background: '#FCFCFA', ...enter(t, 145.8, { x: 30, y: 0 }) }}>
                {/* 1 brief */}
                <div style={panel(0)}>
                  <span className="kit-tag">The brief</span>
                  <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 26 }}>
                    {[
                      ['Audience', 'Leadership team', 148.08],
                      ['Purpose', 'Get a decision on EMEA', 148.8],
                      ['Tone', 'Direct, confident', 149.6],
                      ['Length', '200 words', 150.32],
                    ].map(([k, v, at]) => (
                      <div key={k as string} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
                        <div style={{ width: 200, fontSize: 26, color: MUTED, fontWeight: 600 }}>{k as string}</div>
                        <div className="kit-card" style={{ flex: 1, padding: '16px 22px', fontSize: 30, minHeight: 70, borderColor: t >= (at as number) ? GREEN : LINE }}>
                          {typed(t, at as number, v as string, 0.6)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* 2 raw material */}
                <div style={panel(1)}>
                  <span className="kit-tag">Raw material</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 50 }}>
                    {[
                      ['Your bullets', 154.72],
                      ['Meeting notes', 155.44],
                      ['Strategy deck.pdf', 156.08],
                      ["Last quarter's update", 157.32],
                    ].map(([f, at]) => (
                      <div key={f as string} className="kit-card" style={{ padding: '28px 26px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, ...enter(t, at as number, { y: -40, scale: 0.85, easing: BACK }) }}>
                        <FileIcon size={40} accent /> {f as string}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 40, fontSize: 26, color: MUTED, ...enter(t, 158.0, { y: 10 }) }}>AI works from your material, not from scratch.</div>
                </div>
                {/* 3 challenge */}
                <div style={panel(2)}>
                  <span className="kit-tag">Pressure-test it</span>
                  <div className="kit-card" style={{ marginTop: 40, padding: 30, fontFamily: 'IBM Plex Serif', fontSize: 36 }}>
                    We should launch in EMEA in Q1.
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26, marginLeft: 60 }}>
                    <Comment kind="Gap" text="Who owns the launch?" style={enter(t, 163.12, { x: 30, y: 0, easing: BACK })} w={760} />
                    <Comment kind="Assumption" text="Is demand in EMEA proven?" style={enter(t, 164.28, { x: 30, y: 0, easing: BACK })} w={760} />
                    <Comment kind="Objection" text="Finance will want the payback period." style={enter(t, 165.36, { x: 30, y: 0, easing: BACK })} w={760} />
                  </div>
                </div>
                {/* 4 request */}
                <div style={panel(3)}>
                  <span className="kit-tag">Be specific</span>
                  <div style={{ marginTop: 60 }}>
                    <Composer w={1000} caret={t < 174.8} text={typed(t, 170.4, 'Draft a 200-word leadership update with a clear ask and next steps.', 4.0)} />
                  </div>
                  <div style={{ display: 'flex', gap: 16, marginTop: 36 }}>
                    {[
                      ['200 words', 171.28],
                      ['Leadership update', 172.0],
                      ['Clear ask', 173.44],
                      ['Next steps', 174.52],
                    ].map(([c, at]) => (
                      <span key={c as string} className="kit-pill" style={{ fontSize: 24, padding: '10px 20px', borderColor: GREEN, ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>{c as string}</span>
                    ))}
                  </div>
                </div>
                {/* 5 iterate */}
                <div style={panel(4)}>
                  <div style={{ display: 'flex', gap: 40 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 380 }}>
                      {[
                        ['Shorten by 30%', 179.16],
                        ['Sharpen the opening', 180.36],
                        ['Add risks', 181.56],
                        ['Cut the jargon', 182.56],
                        ['Make it more direct', 183.76],
                      ].map(([c, at]) => (
                        <div key={c as string} style={{ background: '#F1F1EC', borderRadius: 16, padding: '14px 20px', fontSize: 26, ...enter(t, at as number, { x: -20, y: 0, easing: BACK }) }}>{c as string}</div>
                      ))}
                    </div>
                    <div className="kit-card" style={{ flex: 1, height: 620, padding: 30, position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: 26, fontWeight: 700 }}>Leadership update</div>
                        <span className="kit-tag" style={{ background: t >= 179.16 ? LIME_SOFT : '#F1F1EC' }}>{Math.round(interpolate(prog(t, 179.16, 0.8), [0, 1], [290, 200]))} words</span>
                      </div>
                      <div style={{ height: 18, borderRadius: 18, marginTop: 26, background: t >= 180.36 ? LIME : '#D8D8D2', width: t >= 180.36 ? '82%' : '96%' }} />
                      <div style={{ marginTop: 20 }}>
                        <Lines widths={[100, 96, 92, 98, 70].map((w) => w * (1 - 0.3 * prog(t, 179.16, 0.8)))} h={11} gap={13} />
                      </div>
                      <div style={{ marginTop: 18, fontSize: 24, ...enter(t, 182.56, { y: 0 }) }}>
                        <span style={{ textDecoration: 'line-through', color: RED, textDecorationThickness: 3 }}>leverage synergies</span>{' '}
                        <span style={{ background: LIME_SOFT, padding: '0 6px', ...enter(t, 182.9, { y: 0 }) }}>work together</span>
                      </div>
                      <div style={{ marginTop: 22, ...enter(t, 181.56, { y: 20, easing: BACK }) }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color: GREEN, marginBottom: 10 }}>Risks</div>
                        <Lines widths={[90, 60]} h={11} gap={13} />
                      </div>
                      <div style={{ position: 'absolute', right: 30, bottom: 30, ...enter(t, 183.76, { y: 0, scale: 0.6, easing: BACK }) }}>
                        <span className="kit-tag">Ask: approve Q1 launch</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* 6 finalize */}
                <div style={panel(5)}>
                  <div className="kit-card" style={{ height: 620, padding: 40, position: 'relative' }}>
                    <div style={{ fontSize: 28, fontWeight: 700 }}>Leadership update</div>
                    {[
                      ['Revenue up 12% on Q2', 188.16],
                      ['18-month payback', 188.5],
                      ['Launch owner: Sales Ops', 188.84],
                    ].map(([f, at]) => (
                      <div key={f as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, marginTop: 24 }}>
                        <div style={{ ...enter(t, at as number, { y: 0, scale: 0.3, easing: BACK }) }}><Check size={34} /></div>
                        <span>{f as string}</span>
                        <span className="kit-tag" style={{ fontSize: 14, ...enter(t, (at as number) + 0.2, { y: 0 }) }}>Verified</span>
                      </div>
                    ))}
                    <div style={{ marginTop: 34 }}>
                      <Lines widths={[100, 90, 60]} h={11} gap={13} />
                    </div>
                    <div style={{ marginTop: 30, fontFamily: 'IBM Plex Serif', fontSize: 30, ...enter(t, 189.6, { y: 10 }) }}>
                      <span className="kit-mark" style={markStyle(t, 189.9)}>In your own voice</span>
                    </div>
                    <div style={{ position: 'absolute', right: 50, bottom: 50 }}>
                      <Stamp t={t} at={190.96} text="Approved" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 13: Sound like you */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={enter(t, 193.4, { y: 14 })}>Your voice</div>
        <div className="kit-h2" style={enter(t, 194.1, { dur: 0.8, y: 30 })}>
          Make AI writing <span className="kit-mark" style={markStyle(t, 196.0)}>sound like you.</span>
        </div>
        <div className="kit-body kit-muted" style={{ marginTop: 16, ...enter(t, 197.36, { y: 10 }) }}>Give it examples.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 50 }}>
          {[
            ['Your voice', 'Emails and updates you wrote', 200.0],
            ["Your organization's standards", 'Style guide, templates', 200.8],
            ['The quality you expect', 'A memo you admire', 202.72],
          ].map(([h, d, at], i) => (
            <div key={h as string} className="kit-card kit-ui" style={{ width: 340, height: 300, padding: 28, transform: `rotate(${[-3, 1, -1][i]}deg)`, ...enter(t, at as number, { y: 40, easing: BACK }) }}>
              <FileIcon size={44} accent />
              <div style={{ fontSize: 28, fontWeight: 700, marginTop: 16 }}>{h as string}</div>
              <div style={{ fontSize: 22, color: MUTED, marginTop: 8 }}>{d as string}</div>
              <div style={{ marginTop: 22 }}><Lines widths={[100, 80]} h={9} gap={10} /></div>
            </div>
          ))}
          <Arrow t={t} at={203.2} w={140} />
          <div className="kit-card kit-ui" style={{ flex: 1, height: 340, padding: 30, borderColor: GREEN, position: 'relative', ...enter(t, 203.4, { x: 30, y: 0 }) }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>New draft</div>
            <div style={{ marginTop: 24 }}><Lines widths={[100, 94, 98, 70]} h={11} gap={14} fill={prog(t, 203.6, 0.6)} /></div>
            <div style={{ position: 'absolute', left: 30, bottom: 30, ...enter(t, 203.9, { y: 0, scale: 0.6, easing: BACK }) }}>
              <span className="kit-tag">Sounds like you</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 14: Capture it once */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 204.5, { y: 14 })}>Your voice</div>
        <div className="kit-h2" style={enter(t, 204.6, { dur: 0.8, y: 30 })}>
          Capture it <span className="kit-mark" style={markStyle(t, 205.1)}>once.</span>
        </div>
        <div style={{ display: 'flex', gap: 50, marginTop: 50, alignItems: 'stretch' }}>
          <div className="kit-card kit-ui" style={{ width: 700, padding: 34, ...enter(t, 206.48, { y: 30 }) }}>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>PERSONALIZATION INSTRUCTIONS</div>
            {['Direct, warm tone', 'Short paragraphs', 'Lead with the ask'].map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, fontSize: 28 }}>
                {s}
                <Toggle on={prog(t, 207.0 + i * 0.35, 0.3)} />
              </div>
            ))}
          </div>
          <div className="kit-card kit-ui" style={{ width: 560, padding: 34, ...enter(t, 208.72, { y: 30 }) }}>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>REUSABLE SKILL</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600, marginTop: 28 }}>
              <FolderIcon size={44} open /> my-writing-style/
            </div>
            {['SKILL.md', 'examples/', 'style-guide.md'].map((f, i) => (
              <div key={f} className="kit-mono" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, marginTop: 16, marginLeft: 50, ...enter(t, 209.2 + i * 0.25, { x: -12, y: 0, dur: 0.4 }) }}>
                <FileIcon size={26} accent={i === 0} /> {f}
              </div>
            ))}
            <div className="kit-ui" style={{ fontSize: 20, color: MUTED, marginTop: 18, ...enter(t, 210.36, { y: 0 }) }}>Where supported</div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="kit-ui" style={{ position: 'relative', background: '#F1F1EC', borderRadius: 16, padding: '14px 18px', fontSize: 21, color: MUTED, ...enter(t, 211.0 + i * 0.15, { y: 10 }) }}>
                Remember: short, direct, lead with the ask...
                <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 4, background: RED, width: `${prog(t, 212.2 + i * 0.15, 0.3) * 94}%` }} />
              </div>
            ))}
            <div className="kit-ui" style={{ fontSize: 24, fontWeight: 700, marginTop: 6, ...enter(t, 212.6, { y: 10 }) }}>No re-explaining every time.</div>
          </div>
        </div>
      </Scene>

      {/* 15: Guardrail instruction */}
      <Scene t={t} index={14}>
        <div className="kit-label" style={enter(t, 213.7, { y: 14 })}>Guardrail</div>
        <div className="kit-h2" style={enter(t, 213.8, { dur: 0.8, y: 30 })}>
          Reduce the risk of AI <span className="kit-mark" style={markStyle(t, 215.6)}>inventing things.</span>
        </div>
        <div className="kit-card" style={{ marginTop: 60, padding: '40px 50px', boxShadow: '0 20px 50px rgba(0,0,0,.08)', position: 'relative', ...enter(t, 216.9, { y: 30 }) }}>
          <span className="kit-tag" style={{ position: 'absolute', top: -18, left: 50 }}>Add an instruction like this</span>
          {[
            ['Use only the information and sources provided.', 218.88, 2.6],
            ["Don't invent facts, figures, commitments, or quotes.", 221.92, 3.2],
            ['Flag any missing information or assumptions for my review.', 225.52, 3.4],
          ].map(([line, at, dur], i, arr) => {
            const shown = typed(t, at as number, line as string, dur as number);
            const next = i + 1 < arr.length ? (arr[i + 1][1] as number) : 999;
            return (
              <div key={i} className="kit-mono" style={{ fontSize: 38, lineHeight: 1.5, minHeight: 57, color: INK, display: 'flex', alignItems: 'center', gap: 20 }}>
                <span style={{ color: t >= (at as number) ? GREEN : '#CCC', width: 30 }}>{i + 1}</span>
                <span>
                  {shown}
                  {t >= (at as number) && t < next && <span style={{ display: 'inline-block', width: 3, height: 40, background: INK, marginLeft: 2, verticalAlign: -6, opacity: blink }} />}
                </span>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 16: Still verify */}
      <Scene t={t} index={15}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
          <div>
            <div className="kit-h1" style={enter(t, 229.6, { y: 30 })}>Fewer errors.</div>
            <div className="kit-h1" style={{ marginTop: 10, ...enter(t, 231.4, { y: 30 }) }}>
              You still <span className="kit-mark" style={markStyle(t, 232.3)}>verify.</span>
            </div>
          </div>
          <svg width={300} height={300} viewBox="0 0 100 100" style={{ ...enter(t, 232.48, { y: 0, scale: 0.4, easing: BACK }), transform: `${enter(t, 232.48, { y: 0, scale: 0.4, easing: BACK }).transform} rotate(${Math.sin(t * 3) * 6}deg)` }}>
            <circle cx="42" cy="42" r="28" fill={LIME_SOFT} stroke={GREEN} strokeWidth="6" />
            <path d="M62 62 L88 88" stroke={GREEN} strokeWidth="10" strokeLinecap="round" />
            <path d="M30 43 l8 8 l16 -18" stroke={GREEN} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Scene>

      {/* 17: Quality signals */}
      <Scene t={t} index={16}>
        <div className="kit-label" style={enter(t, 234.2, { y: 14 })}>Quality standards</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 30 }}>
          <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 234.3, { y: 24 }) }}>Watch for</div>
          {[
            ['generic', 238.88],
            ['repetitive', 239.68],
            ['overly polished', 241.28],
          ].map(([w, at]) => (
            <span key={w as string} className="kit-pill" style={{ fontSize: 26, padding: '10px 22px', ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>{w as string}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 50 }}>
          <div className="kit-card" style={{ flex: 1, padding: '40px 46px', fontFamily: 'IBM Plex Serif', fontSize: 40, lineHeight: 1.75, color: INK, ...enter(t, 236.5, { y: 30 }) }}>
            {(() => {
              const seg = (txt: string, at: number) => (
                <span style={{ backgroundImage: `linear-gradient(${SOFT_RED}, ${SOFT_RED})`, backgroundRepeat: 'no-repeat', backgroundSize: `${prog(t, at, 0.6, IN_OUT) * 100}% 100%`, borderBottom: t >= at ? `3px solid ${RED}` : '3px solid transparent', padding: '0 4px' }}>
                  {txt}
                </span>
              );
              return (
                <>
                  {seg("In today's fast-paced world,", 242.72)} our team has {seg('potentially, perhaps, in some ways', 244.28)} delivered{' '}
                  {seg('significant improvements across the board.', 245.52)} {seg('It is important to note that', 246.84)} we will continue to{' '}
                  {seg('leverage synergies to unlock value.', 247.72)}
                </>
              );
            })()}
          </div>
          <div className="kit-ui" style={{ width: 430, display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center' }}>
            {[
              ['Formulaic sentences', 242.72],
              ['Excessive hedging', 244.28],
              ['Vague claims', 245.52],
              ['Filler', 246.84],
              ["Doesn't sound like you", 247.72],
            ].map(([s, at]) => (
              <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, ...enter(t, at as number, { x: 20, y: 0, easing: BACK }) }}>
                <Cross size={32} /> {s as string}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 18: Look closer */}
      <Scene t={t} index={17}>
        <div className="kit-label" style={enter(t, 250.1, { y: 14 })}>Look closer</div>
        <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 250.2, { y: 24 }) }}>
          Treat them as <span className="kit-mark" style={markStyle(t, 250.9)}>signals to look closer.</span>
        </div>
        <div className="kit-card" style={{ marginTop: 50, padding: '40px 46px', fontFamily: 'IBM Plex Serif', fontSize: 44, lineHeight: 1.6, borderColor: GREEN, background: '#FAFFF4', ...enter(t, 252.0, { y: 30 }) }}>
          We cut onboarding from 10 days to 6 this quarter. Next, we will apply the same playbook to support hiring.
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
          {[
            ['Clarity', 253.2],
            ['Specificity', 254.12],
            ['Credibility', 255.0],
            ['Reflects your thinking', 257.12],
          ].map(([s, at]) => (
            <div key={s as string} className="kit-pill" style={{ borderColor: GREEN, fontSize: 30, ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>
              <Check size={32} /> {s as string}
            </div>
          ))}
        </div>
      </Scene>

      {/* 19: Confidentiality */}
      <Scene t={t} index={18}>
        <div className="kit-label" style={enter(t, 259.0, { y: 14 })}>Stay responsible</div>
        <div style={{ display: 'flex', gap: 70, marginTop: 20, alignItems: 'center' }}>
          <div style={{ width: 860 }}>
            <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 259.2, { y: 24 }) }}>
              Mind <span className="kit-mark" style={markStyle(t, 260.24)}>confidentiality.</span>
            </div>
            <div className="kit-card kit-ui" style={{ marginTop: 40, padding: 36, ...enter(t, 260.4, { y: 30 }) }}>
              {[
                ['Client', 'Northwind Retail'],
                ['Salary band', '95,000 to 110,000'],
                ['Deal value', '2.4M, closing 30 May'],
              ].map(([k, v], i) => (
                <div key={k} style={{ display: 'flex', fontSize: 30, marginTop: i ? 22 : 0 }}>
                  <span style={{ width: 230, color: MUTED }}>{k}</span>
                  <span style={{ position: 'relative' }}>
                    {v}
                    <span style={{ position: 'absolute', left: -6, top: 2, bottom: 2, borderRadius: 6, background: INK, width: `calc(${prog(t, 261.84 + i * 0.3, 0.5, IN_OUT) * 100}% + 12px)` }} />
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, position: 'relative', height: 600 }}>
            <div className="kit-h3" style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', ...enter(t, 263.52, { y: 16 }) }}>Think through the implications</div>
            {[0, 1, 2].map((i) => {
              const r = 95 + i * 80;
              const p = prog(t, 264.56 + i * 0.35, 0.7, BACK);
              return (
                <div key={i} style={{ position: 'absolute', left: '50%', top: 380, width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, borderRadius: r * 2, border: `3px solid ${i === 0 ? GREEN : '#CFE9B6'}`, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
                  <span className="kit-ui" style={{ position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)', background: '#fff', padding: '2px 12px', fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {['Your team', 'Stakeholders', 'Reputation'][i]}
                  </span>
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: '50%', top: 380, transform: 'translate(-50%,-50%)', ...enter(t, 264.4, { y: 0, scale: 0.5, easing: BACK }) }}>
              <FileIcon size={90} accent />
            </div>
          </div>
        </div>
      </Scene>

      {/* 20: Close */}
      <Scene t={t} index={19} padStyle={{ opacity: 1 - prog(t, 279.7, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 267.2, { y: 14 })}>Use AI to</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {[
            ['Sharpen your thinking', 268.16],
            ['Build momentum', 269.44],
            ['Compress writing cycles', 270.76],
          ].map(([s, at], i) => (
            <React.Fragment key={s as string}>
              <div style={enter(t, at as number, { x: -20, y: 0, easing: BACK })}>
                <Pill on style={{ fontSize: 32 }}>{s as string}</Pill>
              </div>
              {i < 2 && <Arrow t={t} at={(at as number) + 0.4} w={80} />}
            </React.Fragment>
          ))}
        </div>
        <div className="kit-h2" style={{ marginTop: 90, ...enter(t, 272.9, { y: 30 }) }}>
          You remain responsible for the
        </div>
        <div className="kit-h1" style={{ marginTop: 10, display: 'flex', gap: 40 }}>
          {[
            ['accuracy,', 275.6],
            ['authenticity,', 276.28],
            ['and impact.', 277.2],
          ].map(([w, at]) => (
            <span key={w as string} style={enter(t, at as number, { y: 30 })}>
              <span className="kit-mark" style={markStyle(t, (at as number) + 0.2)}>{w as string}</span>
            </span>
          ))}
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const AiForWriting: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_FOR_WRITING_TITLE_FRAMES}>
      <TitleCardGreen label="LEAD WITH AI" title="AI for Writing" />
    </Sequence>
    <Sequence from={AI_FOR_WRITING_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);

