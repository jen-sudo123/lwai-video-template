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
  GREEN,
  INK,
  IN_OUT,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  RED,
  clamp,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// Multimodal AI — custom concept composition (Lead with AI, AI Fluency Level 2: Collaborating).
// Built with the LWAI demo kit (src/kit). Every cue is in SECONDS of the VO (audio/multimodal-ai.mp3,
// Daan on ElevenLabs v4, 189.12s of speech), from the Scribe word timestamps in
// src/data/multimodal-ai.transcript.json. A 90-frame green title card opens the video; the VO starts after it.
//
//  #  scene                               start   VO cue
//  1  The polite vending machine          0.00    "Most leaders still use AI…"
//  2  Explaining vs solving               9.10    "And the friction is obvious…"
//  3  AI Fluency Matrix: L1 → L2          16.70   "In our AI Fluency Matrix…"
//  4  Know when to switch modes           32.90   "One way to make that collaboration…"
//  5  Multimodal AI (orbit)               39.90   "Today's leading AI platforms…"
//  6  Images & documents                  57.50   "Let's start with images and documents."
//  7  Dashboard example                   69.10   "For example, upload a screenshot…"
//  8  Voice mode                          80.80   "Then there's voice mode…"
//  9  Typing vs talking                   96.80   "When your thoughts are still forming…"
//  10 What voice is for                   109.00  "You can explore a difficult decision…"
//  11 Live video & screen sharing         120.90  "And then there's live video…"
//  12 Deck walkthrough example            130.60  "For example: watch me walk through…"
//  13 Watch-outs                          136.60  "Now, some watch-outs."
//  14 Guardrails + accountability         153.60  "So set clear guardrails upfront."
//  15 Modes working together              170.70  "As you get more comfortable…"
//  16 Close: Level 2 Collaborating        183.50  "This is how multimodal AI supports…"

export const MULTIMODAL_AI_DURATION_S = 191.0;
export const MULTIMODAL_AI_TITLE_FRAMES = 90;

const STARTS = [0, 9.1, 16.7, 32.9, 39.9, 57.5, 69.1, 80.8, 96.8, 109.0, 120.9, 130.6, 136.6, 153.6, 170.7, 183.5];
const Scene = makeScene(STARTS, 0.5);

// ── Small pieces ────────────────────────────────────────────────────────────
type ModeKind = 'text' | 'image' | 'doc' | 'voice' | 'video' | 'screen';

const ModeIcon: React.FC<{ kind: ModeKind; size?: number; color?: string }> = ({ kind, size = 40, color = INK }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      {kind === 'text' && (
        <>
          <path d="M4 4.5h16v11.5H10l-4.5 3.5V16H4z" {...p} />
          <path d="M8 9h8M8 12h5" {...p} />
        </>
      )}
      {kind === 'image' && (
        <>
          <rect x="3" y="4.5" width="18" height="15" rx="2" {...p} />
          <circle cx="8.5" cy="9.5" r="1.6" {...p} />
          <path d="M3.5 17l5-5 4 4 3-3 5 5" {...p} />
        </>
      )}
      {kind === 'doc' && (
        <>
          <path d="M6 2.8h8.2L19 7.6v13.6H6z" {...p} />
          <path d="M14 2.8v5h5M9 12h7M9 15.5h7M9 9h3" {...p} />
        </>
      )}
      {kind === 'voice' && (
        <>
          <rect x="9" y="3" width="6" height="11" rx="3" {...p} />
          <path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7" {...p} />
        </>
      )}
      {kind === 'video' && (
        <>
          <rect x="2.5" y="6" width="13.5" height="12" rx="2" {...p} />
          <path d="M16 10.5l5.5-3v9l-5.5-3z" {...p} />
        </>
      )}
      {kind === 'screen' && (
        <>
          <rect x="2.5" y="4" width="19" height="13" rx="1.8" {...p} />
          <path d="M8.5 21h7M12 17v4M12 13.5V8M9.5 10.5L12 8l2.5 2.5" {...p} />
        </>
      )}
    </svg>
  );
};

// Animated voice waveform. amp 0..1 scales the bars.
const Wave: React.FC<{ t: number; n?: number; h?: number; barW?: number; gap?: number; amp?: number; color?: string }> = ({
  t,
  n = 32,
  h = 140,
  barW = 9,
  gap = 7,
  amp = 1,
  color = INK,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, height: h }}>
    {Array.from({ length: n }).map((_, i) => {
      const env = Math.sin((i / (n - 1)) * Math.PI);
      const v = 0.18 + 0.82 * Math.abs(Math.sin(t * 5.3 + i * 0.7) * Math.sin(t * 2.1 + i * 0.31));
      return <div key={i} style={{ width: barW, height: Math.max(barW, h * v * env * amp), borderRadius: barW, background: color }} />;
    })}
  </div>
);

const Bubble: React.FC<{ who: 'you' | 'ai'; children: React.ReactNode; style?: React.CSSProperties; tag?: string }> = ({ who, children, style, tag }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: who === 'you' ? 'flex-end' : 'flex-start', ...style }}>
    {tag && (
      <span className="kit-tag" style={{ marginBottom: 10, fontSize: 15 }}>
        {tag}
      </span>
    )}
    <div
      className="kit-ui"
      style={{
        maxWidth: 640,
        padding: '18px 24px',
        borderRadius: 22,
        fontSize: 27,
        lineHeight: 1.4,
        background: who === 'you' ? '#F2F2EE' : '#fff',
        border: who === 'ai' ? `2px solid ${LINE}` : 'none',
        borderBottomRightRadius: who === 'you' ? 6 : 22,
        borderBottomLeftRadius: who === 'ai' ? 6 : 22,
      }}
    >
      {children}
    </div>
  </div>
);

// Mini dashboard used in the images scene: line chart + bars + KPI tiles.
const Dashboard: React.FC<{ t: number; w?: number; trendAt?: number; flagAt?: number }> = ({ t, w = 760, trendAt = 1e9, flagAt = 1e9 }) => {
  const pts = [
    [0, 150], [60, 140], [120, 146], [180, 120], [240, 126], [300, 96], [360, 80], [420, 52], [480, 34],
  ];
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const bars = [92, 104, 88, 110, 54, 98];
  const trend = prog(t, trendAt, 0.8, IN_OUT);
  const flag = prog(t, flagAt, 0.6, BACK);
  return (
    <div className="kit-card kit-ui" style={{ width: w, padding: 26, boxShadow: '0 18px 50px rgba(0,0,0,.08)', background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div style={{ fontWeight: 700, fontSize: 24 }}>Q3 Performance</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: 5, background: LINE }} />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
        {[
          ['Revenue', '$4.2M', '+12%'],
          ['Pipeline', '$9.8M', '+31%'],
          ['Churn', '3.4%', '+0.9pt'],
        ].map(([k, v, d], i) => (
          <div key={k} style={{ flex: 1, border: `2px solid ${LINE}`, borderRadius: 14, padding: '12px 16px' }}>
            <div style={{ fontSize: 16, color: MUTED, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>{k}</div>
            <div style={{ fontSize: 30, fontWeight: 700, marginTop: 2 }}>{v}</div>
            <div style={{ fontSize: 17, fontWeight: 600, color: i === 2 ? RED : GREEN }}>{d}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 18 }}>
        <div style={{ flex: 1.4, border: `2px solid ${LINE}`, borderRadius: 14, padding: 14, position: 'relative' }}>
          <svg width="100%" height={170} viewBox="0 0 480 170" preserveAspectRatio="none">
            {[40, 85, 130].map((y) => (
              <line key={y} x1={0} x2={480} y1={y} y2={y} stroke={LINE} strokeWidth={1.5} />
            ))}
            <path d={path} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <ellipse cx={420} cy={58} rx={95 * trend + 1} ry={50 * trend + 1} fill="none" stroke={LIME} strokeWidth={5} opacity={trend} />
          </svg>
        </div>
        <div style={{ flex: 1, border: `2px solid ${LINE}`, borderRadius: 14, padding: 14, display: 'flex', alignItems: 'flex-end', gap: 12, height: 170, boxSizing: 'content-box', position: 'relative' }}>
          {bars.map((b, i) => (
            <div key={i} style={{ flex: 1, height: b * 1.4, borderRadius: 6, background: i === 4 ? (flag > 0.05 ? RED : '#BDBDB5') : '#BDBDB5' }} />
          ))}
          <div style={{ position: 'absolute', left: 4 * 37 + 2, top: -18, transform: `scale(${flag})`, transformOrigin: 'bottom center' }}>
            <svg width={44} height={56} viewBox="0 0 22 28">
              <path d="M3 27V2" stroke={RED} strokeWidth={2.4} strokeLinecap="round" />
              <path d="M3 3h15l-4 5 4 5H3z" fill={RED} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Body ────────────────────────────────────────────────────────────────────
const MultimodalAiBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/multimodal-ai.mp3')} />}

      {/* 1 — The polite vending machine */}
      <Scene t={t} index={0}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: 900 }}>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>How most leaders use AI</div>
            <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
              A polite <span className="kit-mark" style={markStyle(t, 3.36)}>vending machine.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 64 }}>
              {[
                ['Type a prompt', 5.44],
                ['Get an output', 6.56],
                ['Clean it up', 7.32],
                ['Repeat', 8.4],
              ].map(([label, at], i) => {
                const on = t >= (at as number);
                return (
                  <div key={label as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 36, ...enter(t, (at as number) - 0.15, { x: -30, y: 0 }) }}>
                    <div style={{ width: 52, height: 52, borderRadius: 26, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 24, background: on ? LIME : '#F1F1EC', color: on ? '#fff' : MUTED }}>
                      {i === 3 ? '↻' : i + 1}
                    </div>
                    <span style={{ fontWeight: i === 3 ? 700 : 500 }}>{label as string}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {/* the machine */}
          {(() => {
            const coinIn = prog(t, 5.3, 0.6, IN_OUT);
            const drop = prog(t, 6.45, 0.5, Easing.in(Easing.quad));
            const scribble = prog(t, 7.25, 0.7, IN_OUT);
            const reset = t >= 8.3;
            const spin = Math.max(0, t - 8.3) * 300;
            return (
              <div style={{ position: 'relative', width: 520, height: 680, ...enter(t, 0.8, { y: 40 }) }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 34, background: INK, boxShadow: '0 30px 70px rgba(0,0,0,.18)' }} />
                {/* glass */}
                <div style={{ position: 'absolute', left: 34, top: 34, width: 320, height: 420, borderRadius: 18, background: '#2A2A2A', padding: 20, boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} style={{ borderRadius: 12, background: i === 4 ? LIME : '#3D3D3D', opacity: i === 4 && drop > 0 && !reset ? 0.25 : 1, display: 'grid', placeItems: 'center' }}>
                      <div style={{ width: '55%', height: 6, borderRadius: 3, background: i === 4 ? '#fff' : '#555' }} />
                    </div>
                  ))}
                </div>
                {/* side panel: slot */}
                <div style={{ position: 'absolute', right: 34, top: 34, width: 110, height: 420, borderRadius: 18, background: '#2A2A2A', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40, gap: 18 }}>
                  <div className="kit-ui" style={{ color: LIME, fontSize: 15, fontWeight: 700, letterSpacing: '.12em' }}>PROMPT</div>
                  <div style={{ width: 14, height: 90, borderRadius: 7, background: '#111', border: `2px solid ${coinIn > 0 && coinIn < 1 ? LIME : '#444'}` }} />
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} style={{ width: 54, height: 22, borderRadius: 6, background: '#3D3D3D' }} />
                  ))}
                </div>
                {/* tray */}
                <div style={{ position: 'absolute', left: 34, right: 34, bottom: 40, height: 150, borderRadius: 18, background: '#111', overflow: 'hidden' }}>
                  {!reset && drop > 0 && (
                    <div
                      className="kit-ui"
                      style={{
                        position: 'absolute',
                        left: 70,
                        width: 310,
                        top: interpolate(drop, [0, 1], [-200, 22]),
                        height: 108,
                        borderRadius: 12,
                        background: '#fff',
                        padding: '14px 18px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ fontSize: 15, fontWeight: 700, color: MUTED, letterSpacing: '.1em' }}>OUTPUT</div>
                      {[0.9, 0.75, 0.82].map((wd, i) => (
                        <div key={i} style={{ height: 8, width: `${wd * 100}%`, background: LINE, borderRadius: 4, marginTop: 10 }} />
                      ))}
                      <svg width={310} height={108} style={{ position: 'absolute', left: 0, top: 0 }}>
                        <path d="M30 50 C 80 30, 120 75, 170 48 S 250 70, 285 44" stroke={RED} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - scribble)} />
                        <path d="M40 80 C 90 66, 140 96, 200 78" stroke={RED} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - prog(t, 7.6, 0.5, IN_OUT))} />
                      </svg>
                    </div>
                  )}
                  {reset && (
                    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                      <div style={{ fontSize: 80, color: LIME, transform: `rotate(${spin}deg)`, lineHeight: 1 }}>↻</div>
                    </div>
                  )}
                </div>
                {/* the prompt going in */}
                {coinIn < 1 && t >= 5.0 && (
                  <div
                    className="kit-pill"
                    style={{
                      position: 'absolute',
                      top: 110,
                      left: interpolate(coinIn, [0, 1], [-260, 420]),
                      fontSize: 22,
                      padding: '10px 20px',
                      opacity: interpolate(coinIn, [0, 0.15, 0.85, 1], [0, 1, 1, 0]),
                      borderColor: LIME,
                    }}
                  >
                    "Write me a…"
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 2 — Explaining vs solving */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 9.3, { y: 14 })}>The friction</div>
        <div className="kit-h2" style={{ maxWidth: 1500, ...enter(t, 9.5, { dur: 0.8, y: 30 }) }}>
          More time <span className="kit-mark" style={markStyle(t, 12.8)}>explaining</span> than solving.
        </div>
        <div style={{ marginTop: 90, display: 'flex', flexDirection: 'column', gap: 44 }}>
          {[
            ['Explaining the situation', 12.8, 0.86, INK],
            ['Solving it', 14.64, 0.22, LIME],
          ].map(([label, at, w, c]) => (
            <div key={label as string} style={{ display: 'grid', gridTemplateColumns: '440px 1fr', alignItems: 'center', gap: 40, ...enter(t, (at as number) - 0.4, { y: 16 }) }}>
              <div className="kit-ui" style={{ fontSize: 32, fontWeight: 600 }}>{label as string}</div>
              <div style={{ height: 46, background: '#F1F1EC', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${prog(t, at as number, 1.4, IN_OUT) * (w as number) * 100}%`, background: c as string, borderRadius: 8 }} />
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 3 — AI Fluency Matrix: Level 1 → Level 2 */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 17.2, { y: 14 })}>AI Fluency Matrix</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 60, marginTop: 10 }}>
          {/* Level 1 */}
          {(() => {
            const dim = prog(t, 24.4, 0.8, IN_OUT);
            return (
              <div className="kit-card" style={{ padding: '40px 44px', opacity: 1 - dim * 0.55, ...enter(t, 19.2, { y: 30 }) }}>
                <div className="kit-tag" style={{ background: '#F1F1EC' }}>Level 1</div>
                <div className="kit-h2" style={{ marginTop: 18 }}>Chatting</div>
                <p className="kit-body kit-muted" style={{ marginTop: 12, fontSize: 30, ...enter(t, 21.0, { y: 10 }) }}>
                  AI for <span className="kit-mark" style={markStyle(t, 22.16)}>isolated tasks</span>
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 34 }}>
                  {['Answer', 'Summarize', 'Draft'].map((w, i) => (
                    <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', border: `2px solid ${LINE}`, borderRadius: 16, fontSize: 24, ...enter(t, 22.2 + i * 0.25, { scale: 0.7, y: 0, easing: BACK }) }}>
                      <span style={{ fontWeight: 600 }}>Q</span>
                      <span style={{ color: MUTED }}>→</span>
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
          {/* Level 2 */}
          <div className="kit-card" style={{ padding: '40px 44px', borderColor: GREEN, borderTop: `10px solid ${LIME}`, ...enter(t, 24.3, { y: 30 }) }}>
            <div className="kit-tag">Level 2</div>
            <div className="kit-h2" style={{ marginTop: 18 }}>
              <span className="kit-mark" style={markStyle(t, 24.88)}>Collaborating</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 34 }}>
              {/* You ⇄ AI loop */}
              <div style={{ position: 'relative', width: 280, height: 220, flex: 'none' }}>
                <svg width={280} height={220} style={{ position: 'absolute', inset: 0 }}>
                  <path d="M70 70 C 110 20, 170 20, 210 70" stroke={GREEN} strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - prog(t, 26.24, 0.8, IN_OUT))} />
                  <path d="M210 150 C 170 200, 110 200, 70 150" stroke={GREEN} strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - prog(t, 29.9, 0.8, IN_OUT))} />
                  {prog(t, 26.24, 0.8) > 0.95 && <path d="M200 52 L212 72 L190 76" stroke={GREEN} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                  {prog(t, 29.9, 0.8) > 0.95 && <path d="M80 168 L68 148 L90 144" stroke={GREEN} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                </svg>
                {[
                  ['You', 20, '#F1F1EC', INK],
                  ['AI', 180, INK, '#fff'],
                ].map(([l, x, bg, c]) => (
                  <div key={l as string} className="kit-ui" style={{ position: 'absolute', left: x as number, top: 70, width: 80, height: 80, borderRadius: 40, background: bg as string, color: c as string, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 26, boxShadow: l === 'AI' ? `0 0 0 6px #fff, 0 0 0 9px ${LIME}` : 'none' }}>
                    {l as string}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  ['Into our thinking', 27.6],
                  ['Richer context', 28.64],
                  ['Refine together', 30.0],
                ].map(([w, at]) => (
                  <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 29, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                    <Check size={30} /> {w as string}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 4 — Know when to switch modes */}
      <Scene t={t} index={3}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div className="kit-label" style={enter(t, 33.1, { y: 14 })}>More effective collaboration</div>
          <div className="kit-h1" style={enter(t, 33.3, { dur: 0.9, y: 34 })}>
            Know when to <span className="kit-mark" style={markStyle(t, 37.04)}>switch modes.</span>
          </div>
          {(() => {
            const modes: [ModeKind, string][] = [
              ['text', 'Text'],
              ['image', 'Images'],
              ['doc', 'Documents'],
              ['voice', 'Voice'],
              ['screen', 'Screen'],
            ];
            const W = 230;
            // highlight hops across modes as "switch interaction modes" is said
            const hop = interpolate(t, [36.9, 37.6, 38.1, 38.6, 39.2], [0, 1, 2, 3, 4], { ...clamp, easing: IN_OUT });
            return (
              <div style={{ position: 'relative', marginTop: 100, display: 'flex', padding: 10, background: '#F4F4EF', borderRadius: 999, ...enter(t, 34.0, { y: 24 }) }}>
                <div style={{ position: 'absolute', top: 10, left: 10 + hop * W, width: W, height: 96, borderRadius: 999, background: INK, boxShadow: '0 10px 24px rgba(0,0,0,.18)' }} />
                {modes.map(([k, l], i) => {
                  const active = Math.abs(hop - i) < 0.5;
                  return (
                    <div key={k} className="kit-ui" style={{ position: 'relative', width: W, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 28, fontWeight: 600, color: active ? '#fff' : INK }}>
                      <ModeIcon kind={k} size={34} color={active ? LIME : INK} /> {l}
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 5 — Multimodal AI orbit */}
      <Scene t={t} index={4}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: 720 }}>
            <div className="kit-label" style={enter(t, 40.2, { y: 14 })}>Today's leading AI platforms</div>
            <div className="kit-h2" style={enter(t, 50.64, { dur: 0.8, y: 30 })}>
              This is <span className="kit-mark" style={markStyle(t, 51.28)}>multimodal AI.</span>
            </div>
            <p className="kit-body" style={{ marginTop: 36, ...enter(t, 53.04, { y: 16 }) }}>
              Each mode is a different way to <span className="kit-mark" style={markStyle(t, 55.28)}>share context.</span>
            </p>
          </div>
          {(() => {
            const C = 380; // orbit box centre
            const R = 290;
            const nodes: [ModeKind, string, number, boolean][] = [
              ['text', 'Text', 43.2, false],
              ['image', 'Images', 44.24, false],
              ['doc', 'Documents', 45.12, false],
              ['voice', 'Voice', 45.76, false],
              ['video', 'Live video', 48.24, true],
              ['screen', 'Screen sharing', 49.28, true],
            ];
            return (
              <div style={{ position: 'relative', width: 2 * C, height: 2 * C, marginTop: -20, marginRight: 120 }}>
                <svg width={2 * C} height={2 * C} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                  <circle cx={C} cy={C} r={R} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="6 10" opacity={prog(t, 40.6, 1)} />
                  {nodes.map(([k, , at, dashed], i) => {
                    const a = (-90 + i * 60) * (Math.PI / 180);
                    const x = C + R * Math.cos(a);
                    const y = C + R * Math.sin(a);
                    const p = prog(t, at + 0.1, 0.6, IN_OUT);
                    // context packets flowing in after "share context"
                    const flow = t > 55.0 ? ((t - 55.0 + i * 0.17) % 1.1) / 1.1 : -1;
                    return (
                      <g key={k}>
                        <line x1={x + (C - x) * 0.17} y1={y + (C - y) * 0.17} x2={x + (C - x) * (0.17 + 0.5 * p)} y2={y + (C - y) * (0.17 + 0.5 * p)} stroke={dashed ? MUTED : GREEN} strokeWidth={3} strokeDasharray={dashed ? '8 8' : undefined} />
                        {flow >= 0 && <circle cx={x + (C - x) * flow} cy={y + (C - y) * flow} r={8} fill={LIME} />}
                      </g>
                    );
                  })}
                </svg>
                <div className="kit-ui" style={{ position: 'absolute', left: C - 90, top: C - 90, width: 180, height: 180, borderRadius: 90, background: INK, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 52, fontWeight: 700, boxShadow: `0 0 0 10px #fff, 0 0 0 ${14 + (t > 51.28 ? 6 * Math.abs(Math.sin((t - 51.28) * 3)) * prog(t, 51.28, 0.3) : 0)}px ${LIME}`, ...enter(t, 40.6, { scale: 0.6, y: 0, easing: BACK }) }}>
                  AI
                </div>
                {nodes.map(([k, l, at, dashed], i) => {
                  const a = (-90 + i * 60) * (Math.PI / 180);
                  const x = C + R * Math.cos(a);
                  const y = C + R * Math.sin(a);
                  return (
                    <div key={k} style={{ position: 'absolute', left: x - 48, top: y - 48, width: 96, height: 96, ...enter(t, at, { scale: 0.5, y: 0, easing: BACK, dur: 0.5 }) }}>
                      <div style={{ width: 96, height: 96, borderRadius: 48, background: '#fff', border: `3px solid ${dashed ? LINE : GREEN}`, display: 'grid', placeItems: 'center', boxShadow: '0 8px 20px rgba(0,0,0,.06)' }}>
                        <ModeIcon kind={k} size={48} />
                      </div>
                      {/* label sits outward from the centre so connector lines never cross it */}
                      <div
                        className="kit-ui"
                        style={{
                          position: 'absolute',
                          left: 48 + Math.cos(a) * 82,
                          top: 48 + Math.sin(a) * 74,
                          transform: `translate(${Math.cos(a) > 0.3 ? '0' : Math.cos(a) < -0.3 ? '-100%' : '-50%'}, -50%)`,
                          fontSize: 23,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {l}
                      </div>
                    </div>
                  );
                })}
                <div className="kit-tag" style={{ position: 'absolute', left: 20, top: 2 * C - 40, background: '#F1F1EC', ...enter(t, 47.28, { y: 8 }) }}>Where supported</div>
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 6 — Images & documents */}
      <Scene t={t} index={5}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: 760 }}>
            <div className="kit-label" style={{ ...enter(t, 57.7, { y: 14 }), display: 'flex', alignItems: 'center' }}>
              Images & documents
            </div>
            <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 58.0, { dur: 0.9, y: 34 }) }}>
              Drop in <span className="kit-mark" style={markStyle(t, 63.6)}>the thing itself.</span>
            </div>
          </div>
          {(() => {
            const para =
              'So the dashboard shows Q3 revenue split across four regions, and the second chart on the right compares pipeline to last year, but the colours mean…';
            const collapse = prog(t, 63.4, 0.6, IN_OUT);
            const files: [ModeKind, string, string, number][] = [
              ['doc', 'Board-update.pptx', 'Slide', 65.36],
              ['image', 'Dashboard.png', 'Screenshot', 66.16],
              ['doc', 'Q3-report.pdf', 'PDF', 67.2],
            ];
            return (
              <div className="kit-card kit-ui" style={{ width: 860, padding: '30px 32px 22px', borderRadius: 26, boxShadow: '0 18px 50px rgba(0,0,0,.08)', ...enter(t, 58.6, { y: 30 }) }}>
                <div style={{ position: 'relative', minHeight: 230 }}>
                  <div style={{ fontSize: 27, lineHeight: 1.5, color: INK, opacity: 1 - collapse, transform: `translateY(${-collapse * 30}px)` }}>
                    {typed(t, 60.88, para, 2.5)}
                    {t < 63.4 && <span style={{ display: 'inline-block', width: 2, height: 28, background: INK, marginLeft: 2, verticalAlign: -4 }} />}
                  </div>
                  {collapse > 0 && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 20 }}>
                      {files.map(([k, name, kind, at]) => (
                        <div
                          key={name}
                          style={{
                            width: 245,
                            border: `2px solid ${LINE}`,
                            borderRadius: 18,
                            padding: '20px 18px',
                            background: '#FBFBF8',
                            ...enter(t, at, { y: -120, dur: 0.55, easing: BACK }),
                          }}
                        >
                          <div style={{ height: 96, borderRadius: 10, background: kind === 'Screenshot' ? LIME_SOFT : '#F1F1EC', display: 'grid', placeItems: 'center' }}>
                            <ModeIcon kind={k} size={56} color={kind === 'Screenshot' ? GREEN : INK} />
                          </div>
                          <div style={{ fontSize: 21, fontWeight: 700, marginTop: 14 }}>{kind}</div>
                          <div style={{ fontSize: 18, color: MUTED, marginTop: 2 }}>{name}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 11, border: `2px solid ${collapse > 0.5 ? GREEN : LINE}`, background: collapse > 0.5 ? LIME_SOFT : '#fff', display: 'grid', placeItems: 'center', fontSize: 30, color: MUTED }}>+</div>
                  <div style={{ fontSize: 20, color: MUTED }}>{t < 63.4 ? `${typed(t, 60.88, para, 2.5).split(' ').length} words and counting…` : '3 files attached'}</div>
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: INK, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 22 }}>↑</div>
                </div>
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 7 — Dashboard example */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 69.3, { y: 14 })}>For example</div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 56, marginTop: 6 }}>
          <div style={{ position: 'relative', ...enter(t, 70.24, { y: 50, dur: 0.8 }) }}>
            <Dashboard t={t} w={820} trendAt={73.68} flagAt={75.28} />
            <div className="kit-tag" style={{ position: 'absolute', top: -16, left: 24, ...enter(t, 70.7, { y: 0, scale: 0.6, easing: BACK }) }}>Screenshot uploaded</div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <Bubble who="you" style={enter(t, 72.4, { y: 16 })}>What should I take into my leadership meeting?</Bubble>
            <div className="kit-card kit-ui" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 22, ...enter(t, 73.5, { y: 20 }) }}>
              {[
                ['Emerging trend', 'Pipeline is accelerating into Q4.', 73.68, LIME],
                ['Potential concern', 'Churn is up in one region.', 75.28, RED],
                ['Question to prepare', 'What is driving the regional churn?', 77.36, INK],
              ].map(([k, v, at, c]) => (
                <div key={k as string} style={{ display: 'flex', gap: 18, alignItems: 'flex-start', ...enter(t, at as number, { x: -20, y: 0 }) }}>
                  <div style={{ width: 14, height: 14, borderRadius: 7, background: c as string, marginTop: 9, flex: 'none' }} />
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: MUTED }}>{k as string}</div>
                    <div style={{ fontSize: 28, marginTop: 4 }}>{v as string}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 8 — Voice mode */}
      <Scene t={t} index={7}>
        {(() => {
          const click = prog(t, 90.88, 0.5, BACK);
          const clicked = t >= 90.88;
          return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: 860 }}>
                <div className="kit-label" style={enter(t, 81.0, { y: 14 })}>Voice</div>
                <div className="kit-h1" style={enter(t, 81.3, { dur: 0.9, y: 34 })}>
                  The most <span className="kit-mark" style={markStyle(t, 83.44)}>underrated</span> upgrade.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 70 }}>
                  {[
                    ['Nice-to-have', 86.52],
                    ['A little uncanny', 88.56],
                  ].map(([w, at]) => (
                    <div key={w as string} className="kit-pill" style={{ color: MUTED, opacity: clicked ? 0.45 : 1, ...enter(t, at as number, { y: 14 }) }}>
                      {w as string}
                    </div>
                  ))}
                  <div className="kit-pill" style={{ background: LIME, borderColor: LIME, color: '#fff', transform: `scale(${0.6 + 0.4 * click})`, opacity: prog(t, 90.88, 0.3) }}>
                    Then it clicks
                  </div>
                </div>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, marginTop: 50, color: MUTED, ...enter(t, 92.4, { y: 14 }) }}>
                  Why did I ever think by{' '}
                  <span style={{ position: 'relative', color: INK, fontWeight: 600 }}>
                    typing?
                    <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: RED, transformOrigin: 'left', transform: `scaleX(${prog(t, 95.0, 0.5, IN_OUT)})` }} />
                  </span>
                </div>
              </div>
              <div style={{ position: 'relative', width: 640, height: 640, display: 'grid', placeItems: 'center', ...enter(t, 81.6, { scale: 0.8, y: 0 }) }}>
                {[0, 1, 2].map((i) => {
                  const r = ((t * 0.5 + i / 3) % 1);
                  return <div key={i} style={{ position: 'absolute', width: 300 + r * 340, height: 300 + r * 340, borderRadius: '50%', border: `3px solid ${clicked ? LIME : LINE}`, opacity: (1 - r) * 0.9 }} />;
                })}
                <div style={{ width: 300, height: 300, borderRadius: 150, background: clicked ? LIME : INK, display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.08 * Math.sin(click * Math.PI)})`, boxShadow: '0 30px 60px rgba(0,0,0,.18)' }}>
                  <ModeIcon kind="voice" size={130} color="#fff" />
                </div>
                <div style={{ position: 'absolute', bottom: -10 }}>
                  <Wave t={t} n={26} h={90} barW={8} gap={7} amp={clicked ? 1 : 0.45} color={clicked ? GREEN : '#BDBDB5'} />
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 9 — Typing vs talking */}
      <Scene t={t} index={8}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 50 }}>
          {/* typing */}
          {(() => {
            const full = 'I think the main issue with the Q3 plan is';
            let shown = '';
            if (t < 99.6) shown = typed(t, 97.3, full, 2.2);
            else if (t < 100.6) shown = full.slice(0, Math.max(11, Math.round(full.length - ((t - 99.6) / 1.0) * (full.length - 11))));
            else shown = typed(t, 100.6, 'I think the', 0.01) + typed(t, 100.9, ' real problem', 1.2).slice(0);
            const blink = Math.floor(t * 2.5) % 2 === 0;
            return (
              <div className="kit-card kit-ui" style={{ padding: '36px 40px', height: 560, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', ...enter(t, 97.0, { y: 30 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <svg width={46} height={46} viewBox="0 0 24 24">
                    <rect x="2" y="6" width="20" height="12" rx="2" fill="none" stroke={INK} strokeWidth={1.6} />
                    <path d="M6 10h1M9 10h1M12 10h1M15 10h1M18 10h1M7 14h10" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
                  </svg>
                  <div className="kit-h3">Typing</div>
                  <span className="kit-tag" style={{ marginLeft: 'auto', background: '#FDE7DC', color: RED, ...enter(t, 99.68, { y: 0, scale: 0.6, easing: BACK }) }}>Editing too early</span>
                </div>
                <div style={{ marginTop: 40, fontSize: 34, lineHeight: 1.5, minHeight: 160 }}>
                  {shown}
                  <span style={{ display: 'inline-block', width: 3, height: 38, background: blink ? INK : 'transparent', marginLeft: 3, verticalAlign: -6 }} />
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  {t >= 99.6 &&
                    ['⌫', '⌫', '⌫', '⌫', '⌫', '⌫'].map((k, i) => (
                      <div key={i} style={{ padding: '10px 18px', borderRadius: 10, border: `2px solid ${LINE}`, fontSize: 24, color: MUTED, ...enter(t, 99.6 + i * 0.14, { y: 10, dur: 0.3 }) }}>
                        {k}
                      </div>
                    ))}
                </div>
                <div style={{ fontSize: 26, color: MUTED, marginTop: 18, ...enter(t, 100.72, { y: 10 }) }}>Momentum lost.</div>
              </div>
            );
          })()}
          {/* talking */}
          <div className="kit-card kit-ui" style={{ padding: '36px 40px', height: 560, boxSizing: 'border-box', borderColor: GREEN, display: 'flex', flexDirection: 'column', ...enter(t, 101.68, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ModeIcon kind="voice" size={46} color={GREEN} />
              <div className="kit-h3">Voice</div>
              <div style={{ marginLeft: 'auto' }}>
                <Wave t={t} n={14} h={46} barW={6} gap={5} amp={t > 102.4 && t < 108 ? 1 : 0.3} color={GREEN} />
              </div>
            </div>
            <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 24, fontSize: 31, lineHeight: 1.45 }}>
              <div style={enter(t, 102.8, { y: 12 })}>
                <span className="kit-tag" style={{ fontSize: 14, marginRight: 12 }}>Start talking</span>
                <br />
                "So the real issue is the budget…"
              </div>
              <div style={enter(t, 103.92, { y: 12 })}>
                <span className="kit-tag" style={{ fontSize: 14, marginRight: 12 }}>Correct as you go</span>
                <br />"
                <span style={{ position: 'relative', color: MUTED }}>
                  budget
                  <span style={{ position: 'absolute', left: -2, right: -2, top: '52%', height: 3, background: RED, transformOrigin: 'left', transform: `scaleX(${prog(t, 104.3, 0.4)})` }} />
                </span>{' '}
                <span style={enter(t, 104.7, { y: 0 })}>actually, no. It's timing."</span>
              </div>
              <div style={enter(t, 105.76, { y: 12 })}>
                <span className="kit-tag" style={{ fontSize: 14, marginRight: 12 }}>Shift priorities</span>
                <br />
                "But first, the team needs to be on board."
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 10 — What voice is for */}
      <Scene t={t} index={9}>
        <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
          <div style={{ width: 780, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 109.2, { y: 14 })}>Think out loud with AI</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 10 }}>
              {[
                ['Explore', 'a difficult decision', 109.44],
                ['Talk through', 'an emerging idea', 111.48],
                ['Rehearse', 'an important conversation', 113.44],
              ].map(([v, o, at]) => (
                <div key={v as string} className="kit-card kit-ui" style={{ padding: '30px 36px', display: 'flex', alignItems: 'center', gap: 24, ...enter(t, at as number, { x: -40, y: 0 }) }}>
                  <ModeIcon kind="voice" size={44} color={GREEN} />
                  <div style={{ fontSize: 36 }}>
                    <span style={{ fontWeight: 700 }}>{v as string}</span> {o as string}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Bubble who="ai" tag="Follow-up question" style={enter(t, 116.72, { y: 18 })}>
              What would have to be true for option B to work?
            </Bubble>
            <Bubble who="ai" tag="Challenge" style={enter(t, 118.0, { y: 18 })}>
              You're assuming the team is aligned. Are they?
            </Bubble>
          </div>
        </div>
      </Scene>

      {/* 11 — Live video & screen sharing */}
      <Scene t={t} index={10}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: 640 }}>
            <div className="kit-label" style={enter(t, 121.1, { y: 14 })}>Live video & screen sharing</div>
            <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 121.4, { dur: 0.9, y: 34 }) }}>
              Bring AI <span className="kit-mark" style={markStyle(t, 125.92)}>into your work.</span>
            </div>
            <div className="kit-tag" style={{ marginTop: 40, background: '#F1F1EC', ...enter(t, 124.2, { y: 8 }) }}>Where available</div>
          </div>
          {(() => {
            const scan = ((Math.max(0, t - 123.0) * 0.35) % 1) * 380;
            const live = Math.floor(t * 1.6) % 2 === 0;
            return (
              <div style={{ position: 'relative', width: 1000, ...enter(t, 121.8, { y: 40 }) }}>
                <div className="kit-card" style={{ overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.12)' }}>
                  <div style={{ height: 52, background: '#F4F4EF', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}>
                    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
                      <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
                    ))}
                    <div className="kit-ui" style={{ marginLeft: 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 700, color: RED }}>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: live ? RED : '#F3B8A0' }} /> SHARING SCREEN
                    </div>
                  </div>
                  <div style={{ position: 'relative', height: 470, padding: '36px 44px', boxSizing: 'border-box' }}>
                    <div style={{ height: 26, width: '46%', background: INK, borderRadius: 6 }} />
                    {[0.92, 0.85, 0.9, 0.6, 0.88, 0.8, 0.94, 0.5].map((w, i) => (
                      <div key={i} style={{ height: 14, width: `${w * 100}%`, background: LINE, borderRadius: 7, marginTop: i === 4 ? 40 : 20 }} />
                    ))}
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 30 + scan, height: 60, background: `linear-gradient(180deg, transparent, ${LIME_SOFT}, transparent)`, opacity: t > 123 ? 0.8 : 0 }} />
                  </div>
                </div>
                {/* AI watching */}
                <div style={{ position: 'absolute', right: -24, top: -34, width: 110, height: 110, borderRadius: 55, background: INK, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 6px #fff, 0 0 0 9px ${LIME}`, ...enter(t, 125.52, { scale: 0.5, y: 0, easing: BACK }) }}>
                  <ModeIcon kind="video" size={52} color="#fff" />
                </div>
                {/* real-time feedback */}
                <div style={{ position: 'absolute', right: 30, bottom: 30, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-end' }}>
                  {[
                    ['0:04', 'Lead with the takeaway here.', 127.92],
                    ['0:09', 'This chart needs a clearer label.', 128.9],
                  ].map(([ts, msg, at]) => (
                    <div key={ts as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderRadius: 16, background: INK, color: '#fff', fontSize: 23, boxShadow: '0 12px 30px rgba(0,0,0,.2)', ...enter(t, at as number, { x: 40, y: 0, easing: BACK }) }}>
                      <span style={{ color: LIME, fontWeight: 700 }}>{ts as string}</span> {msg as string}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 12 — Deck walkthrough example */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 130.8, { y: 14 })}>For example</div>
        <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 131.0, { y: 14 }) }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: LIME_SOFT, display: 'grid', placeItems: 'center', flex: 'none' }}>
            <ModeIcon kind="voice" size={38} color={GREEN} />
          </div>
          <div className="kit-h2" style={{ fontSize: 62 }}>
            "{typed(t, 131.92, 'Watch me walk through this deck, and tell me ', 1.7)}
            {t >= 133.68 && <span className="kit-mark" style={markStyle(t, 134.24)}>{typed(t, 133.68, 'where the story breaks.', 1.2)}</span>}"
          </div>
        </div>
        {(() => {
          const titles = ['The ask', 'Context', 'The data', 'So what?', 'Next steps'];
          const head = interpolate(t, [132.4, 134.5], [0, 3], { ...clamp, easing: IN_OUT });
          const broke = prog(t, 134.64, 0.5, BACK);
          const W = 300;
          const G = 52;
          return (
            <div style={{ position: 'relative', marginTop: 80, display: 'flex', gap: G, ...enter(t, 131.6, { y: 30 }) }}>
              {titles.map((ti, i) => {
                const isBreak = i === 3;
                return (
                  <div key={ti} className="kit-card kit-ui" style={{ width: W, height: 200, padding: 22, boxSizing: 'border-box', borderColor: isBreak && broke > 0.05 ? RED : Math.round(head) === i ? INK : LINE, borderWidth: isBreak && broke > 0.05 ? 4 : 2, boxShadow: '0 10px 24px rgba(0,0,0,.05)', transform: isBreak ? `rotate(${broke * 2.5}deg)` : undefined }}>
                    <div style={{ fontSize: 16, color: MUTED, fontWeight: 700 }}>{i + 1}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{ti}</div>
                    {[0.8, 0.6].map((w, j) => (
                      <div key={j} style={{ height: 10, width: `${w * 100}%`, background: LINE, borderRadius: 5, marginTop: 16 }} />
                    ))}
                  </div>
                );
              })}
              {/* playhead */}
              <div style={{ position: 'absolute', top: -26, left: head * (W + G) + W / 2 - 13, width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `18px solid ${INK}`, opacity: 1 - broke }} />
              {/* break marker between 3 and 4 */}
              <div style={{ position: 'absolute', left: 3 * (W + G) - G / 2 - 26, top: 74, width: 52, height: 52, borderRadius: 26, background: RED, display: 'grid', placeItems: 'center', transform: `scale(${broke})` }}>
                <svg width={30} height={30} viewBox="0 0 24 24">
                  <path d="M5 5l14 14M19 5L5 19" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
                </svg>
              </div>
              <div className="kit-ui" style={{ position: 'absolute', left: 3 * (W + G), top: 226, width: W + 60, padding: '14px 18px', borderRadius: 14, background: '#FDE7DC', color: RED, fontSize: 24, fontWeight: 600, ...enter(t, 134.9, { y: -10 }) }}>
                The data doesn't lead to this conclusion.
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 13 — Watch-outs */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={{ ...enter(t, 136.8, { y: 14 }) }}>Watch-outs</div>
        <div className="kit-h2" style={enter(t, 138.6, { dur: 0.8, y: 30 })}>
          Multimodal AI can still be <span className="kit-mark" style={markStyle(t, 140.64)}>confidently wrong.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 36, marginTop: 60 }}>
          {/* infers what it can't see */}
          <div className="kit-card kit-ui" style={{ padding: 28, height: 430, boxSizing: 'border-box', ...enter(t, 142.6, { y: 30 }) }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>Infers what it can't see</div>
            <div style={{ marginTop: 22, height: 170, borderRadius: 14, background: '#F4F4EF', overflow: 'hidden', filter: 'blur(5px)', display: 'flex', alignItems: 'flex-end', gap: 12, padding: 18, boxSizing: 'border-box' }}>
              {[60, 90, 70, 120, 100].map((h, i) => (
                <div key={i} style={{ flex: 1, height: h, background: '#9A9A92', borderRadius: 6 }} />
              ))}
            </div>
            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 14, border: `2px solid ${LINE}`, fontSize: 24, ...enter(t, 143.84, { y: 10 }) }}>
              "Revenue grew 18%." <span style={{ marginLeft: 'auto', width: 34, height: 34, borderRadius: 17, background: RED, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>?</span>
            </div>
          </div>
          {/* misses what's off-screen */}
          <div className="kit-card kit-ui" style={{ padding: 28, height: 430, boxSizing: 'border-box', ...enter(t, 145.36, { y: 30 }) }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>Misses what's off-screen</div>
            <div style={{ position: 'relative', marginTop: 22, height: 260 }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 300, height: 240, border: `3px solid ${INK}`, borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 20, top: 24 - prog(t, 146.0, 1.2) * 0, width: 380, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {['Revenue', 'Margin', 'Headcount', 'Key risk: supplier exit'].map((r, i) => (
                    <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 21, fontWeight: i === 3 ? 700 : 400, color: i === 3 ? RED : INK }}>
                      <div style={{ width: 10, height: 10, borderRadius: 5, background: i === 3 ? RED : '#BDBDB5' }} />
                      {r}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ position: 'absolute', left: 300, top: 0, width: 170, height: 240, background: 'repeating-linear-gradient(135deg, #F4F4EF 0 10px, #fff 10px 20px)', borderRadius: '0 14px 14px 0', opacity: prog(t, 146.4, 0.6) }} />
              <div style={{ position: 'absolute', left: 310, top: 196, fontSize: 18, color: MUTED, fontWeight: 600, ...enter(t, 146.6, { y: 6 }) }}>not visible to AI</div>
            </div>
          </div>
          {/* natural feels trustworthy */}
          {(() => {
            const nat = prog(t, 148.2, 1.6, IN_OUT);
            const trust = prog(t, 150.24, 1.8, IN_OUT);
            return (
              <div className="kit-card kit-ui" style={{ padding: 28, height: 430, boxSizing: 'border-box', borderColor: trust > 0.7 ? RED : LINE, ...enter(t, 147.6, { y: 30 }) }}>
                <div style={{ fontSize: 28, fontWeight: 700 }}>Natural feels trustworthy</div>
                {[
                  ['How natural it feels', nat, INK],
                  ['How much you trust it', trust, trust > 0.7 ? RED : INK],
                ].map(([l, v, c]) => (
                  <div key={l as string} style={{ marginTop: 40 }}>
                    <div style={{ fontSize: 22, color: MUTED, fontWeight: 600 }}>{l as string}</div>
                    <div style={{ position: 'relative', height: 16, background: '#F1F1EC', borderRadius: 8, marginTop: 14 }}>
                      <div style={{ height: '100%', width: `${10 + (v as number) * 85}%`, background: c as string, borderRadius: 8 }} />
                      <div style={{ position: 'absolute', top: -8, left: `calc(${10 + (v as number) * 85}% - 16px)`, width: 32, height: 32, borderRadius: 16, background: '#fff', border: `3px solid ${c as string}` }} />
                    </div>
                  </div>
                ))}
                <div className="kit-tag" style={{ marginTop: 44, background: '#FDE7DC', color: RED, ...enter(t, 151.36, { y: 0, scale: 0.6, easing: BACK }) }}>Overtrust</div>
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 14 — Guardrails + accountability */}
      <Scene t={t} index={13}>
        <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
          <div style={{ width: 900, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 153.8, { y: 14 })}>Keep human judgment in the lead</div>
            <div className="kit-h2" style={enter(t, 154.0, { dur: 0.8, y: 30 })}>
              Set clear <span className="kit-mark" style={markStyle(t, 155.12)}>guardrails</span> upfront.
            </div>
            <div className="kit-card" style={{ marginTop: 44, padding: '28px 34px', background: '#FBFBF8', ...enter(t, 156.6, { y: 24 }) }}>
              <div className="kit-mono" style={{ fontSize: 22, color: MUTED }}>Before we start:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18 }}>
                {[
                  ['Flag your assumptions.', 157.44],
                  ["Don't invent details.", 159.36],
                  ['Ask me when something is missing.', 160.96],
                ].map(([w, at]) => (
                  <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, ...enter(t, at as number, { x: -24, y: 0 }) }}>
                    <Check size={34} /> {w as string}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 30 }}>
            {/* sensitive info */}
            <div className="kit-card kit-ui" style={{ padding: 28, ...enter(t, 162.88, { y: 24 }) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 27, fontWeight: 700 }}>
                <svg width={34} height={34} viewBox="0 0 24 24">
                  <rect x="4.5" y="10.5" width="15" height="10" rx="2" fill={LIME_SOFT} stroke={GREEN} strokeWidth={1.6} />
                  <path d="M8 10.5V7.5a4 4 0 018 0v3" fill="none" stroke={GREEN} strokeWidth={1.6} />
                </svg>
                Mind sensitive information
              </div>
              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {['Client: ', 'Salary: ', 'Account #: '].map((k, i) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22 }}>
                    <span style={{ width: 130, color: MUTED }}>{k}</span>
                    <div style={{ position: 'relative', height: 24, width: 260 }}>
                      <div style={{ position: 'absolute', inset: 0, background: LINE, borderRadius: 6 }} />
                      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog(t, 163.76 + i * 0.3, 0.5, IN_OUT) * 100}%`, background: INK, borderRadius: 6 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* accountable */}
            <div className="kit-card kit-ui" style={{ padding: 28, borderColor: GREEN, background: LIME_SOFT, display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 166.48, { y: 24 }) }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
                <svg width={44} height={44} viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="4" fill="none" stroke={GREEN} strokeWidth={1.8} />
                  <path d="M4.5 20.5a7.5 7.5 0 0115 0" fill="none" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 30, fontWeight: 700 }}>
                  You remain <span className="kit-mark" style={{ ...markStyle(t, 168.04), backgroundImage: 'linear-gradient(#fff, #fff)' }}>accountable.</span>
                </div>
                <div style={{ fontSize: 22, color: GREEN, marginTop: 4 }}>Evaluate what comes back.</div>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 15 — Modes working together */}
      <Scene t={t} index={14}>
        <div className="kit-label" style={enter(t, 170.9, { y: 14 })}>Bringing it together</div>
        <div className="kit-h2" style={enter(t, 171.1, { dur: 0.8, y: 30 })}>
          <span className="kit-mark" style={markStyle(t, 172.48)}>Switching modes</span> becomes natural.
        </div>
        {(() => {
          const stages: [ModeKind, string, string, number, number][] = [
            ['voice', 'Voice', 'Explore an idea', 175.12, 176.32],
            ['doc', 'Document', 'Develop it', 177.52, 178.16],
            ['screen', 'Screen share', 'Get feedback', 179.68, 180.8],
          ];
          const W = 440;
          const G = 150;
          // token travels from stage to stage
          const tokenX = interpolate(t, [175.4, 176.9, 177.6, 179.0, 179.8], [0, 0, 1, 1, 2], { ...clamp, easing: IN_OUT });
          const done = t >= 181.2;
          return (
            <div style={{ position: 'relative', display: 'flex', gap: G, marginTop: 90 }}>
              {stages.map(([k, mode, verb, at, vat], i) => {
                const active = Math.round(tokenX) === i && t >= at;
                return (
                  <React.Fragment key={k}>
                    <div className="kit-card kit-ui" style={{ width: W, padding: '34px 30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderColor: active || (done && i === 2) ? GREEN : LINE, background: active || (done && i === 2) ? LIME_SOFT : '#fff', ...enter(t, at, { y: 30, easing: BACK }) }}>
                      <div style={{ width: 104, height: 104, borderRadius: 52, background: '#fff', border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center' }}>
                        <ModeIcon kind={k} size={54} />
                      </div>
                      <div style={{ fontSize: 22, color: MUTED, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', marginTop: 22 }}>{mode}</div>
                      <div className="kit-h3" style={{ marginTop: 8, ...enter(t, vat, { y: 10 }) }}>{verb}</div>
                    </div>
                    {i < 2 && (
                      <div style={{ position: 'absolute', left: (i + 1) * W + i * G + 15, top: 120 }}>
                        <Arrow t={t} at={stages[i + 1][3] - 0.3} w={G - 30} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          );
        })()}
      </Scene>

      {/* 16 — Close */}
      <Scene t={t} index={15} padStyle={{ opacity: 1 - prog(t, 190.2, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 183.7, { y: 14 })}>AI Fluency Matrix</div>
        <div className="kit-h2" style={{ color: MUTED, ...enter(t, 183.9, { dur: 0.8, y: 24 }) }}>
          Multimodal AI supports Level 2:
        </div>
        <div className="kit-h1" style={{ fontSize: 150, marginTop: 10, ...enter(t, 187.6, { dur: 0.9, y: 30 }) }}>
          <span className="kit-mark" style={markStyle(t, 188.0)}>Collaborating.</span>
        </div>
        <div style={{ display: 'flex', gap: 26, marginTop: 60 }}>
          {(['text', 'image', 'doc', 'voice', 'video', 'screen'] as ModeKind[]).map((k, i) => (
            <div key={k} style={{ width: 84, height: 84, borderRadius: 42, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', ...enter(t, 184.48 + i * 0.12, { scale: 0.5, y: 0, easing: BACK, dur: 0.5 }) }}>
              <ModeIcon kind={k} size={42} />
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
export const MultimodalAi: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={MULTIMODAL_AI_TITLE_FRAMES}>
      <TitleCardGreen label="AI FLUENCY" title="Multimodal AI" />
    </Sequence>
    <Sequence from={MULTIMODAL_AI_TITLE_FRAMES}>
      <MultimodalAiBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
