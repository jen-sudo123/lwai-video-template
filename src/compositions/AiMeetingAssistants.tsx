import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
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
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';
import { interpolate } from 'remotion';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// AI Meeting Assistants — custom concept composition (Lead with AI), built with the demo kit (src/kit).
// VO: audio/ai-meeting-assistants.mp3 (Daan, ElevenLabs eleven_v4, one take, 173.64s). Every cue is in
// SECONDS of the VO, from the Scribe word timestamps in src/data/ai-meeting-assistants.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// No screenshots: each scene animates the idea (a call that ends and leaves to-dos behind, a 100-person
// dot grid, a recap document that fills in, a DRAFT stamp, consent toggles).
//
//  #  scene                          start   VO cue
//  1  The work after the call        0.00    "Most of us know in our gut…"
//  2  54 percent                     9.00    "In a 2024 Atlassian survey…"
//  3  AI meeting assistants          22.60   "That's where AI meeting assistants can help."
//  4  Two kinds of tools             25.40   "You'll generally see two kinds of tools."
//  5  Overlap                        48.00   "There's some overlap between the two."
//  6  How it works                   59.30   "Here's how it usually works."
//  7  The second job                 80.30   "The real time sink is often the second job…"
//  8  A first draft                  93.70   "With an AI-generated recap…"
//  9  Fewer messages, handoffs       119.00  "That can mean fewer 'What did we decide?' messages…"
//  10 Weeks later                    125.50  "And if your tool keeps past recaps available…"
//  11 Smooth but wrong               132.40  "A recap can read smoothly…"
//  12 Treat it as a draft            141.00  "So treat the recap as a draft."
//  13 Policy and consent             152.40  "Before you turn on AI notes…"
//  14 Close                          164.50  "Used well…"

export const AI_MEETING_ASSISTANTS_DURATION_S = 175.5;
export const AI_MEETING_ASSISTANTS_TITLE_FRAMES = 90;

export const AI_MEETING_ASSISTANTS_SCENES: [number, string][] = [
  [0, 'The work after the call'],
  [9.0, '54 percent'],
  [22.6, 'AI meeting assistants'],
  [25.4, 'Two kinds of tools'],
  [48.0, 'Overlap'],
  [59.3, 'How it works'],
  [80.3, 'The second job'],
  [93.7, 'A first draft'],
  [119.0, 'Fewer messages, faster handoffs'],
  [125.5, 'Ask weeks later'],
  [132.4, 'Smooth but wrong'],
  [141.0, 'Treat it as a draft'],
  [152.4, 'Policy and consent'],
  [164.5, 'Close'],
];
const STARTS = AI_MEETING_ASSISTANTS_SCENES.map(([s]) => s);
const Scene = makeScene(STARTS, 0.5);

const AMBER = '#E8A317';
const AMBER_SOFT = '#FCEFC7';
const RED_SOFT = '#FBE3D6';
const PAPER = '#FBFBF8';

// ---------- small helpers ----------
const pop = (t: number, at: number, dur = 0.5) => enter(t, at, { y: 0, scale: 0.6, easing: BACK, dur });
const slideL = (t: number, at: number, x = -30) => enter(t, at, { x, y: 0 });
const on = (t: number, at: number) => t >= at;

const Avatar: React.FC<{ initials: string; color: string; size?: number; style?: React.CSSProperties }> = ({ initials, color, size = 64, style }) => (
  <div
    className="kit-ui"
    style={{ width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: size * 0.36, flex: 'none', ...style }}
  >
    {initials}
  </div>
);

const LToggle: React.FC<{ p: number; w?: number }> = ({ p, w = 84 }) => {
  const h = w * 0.56;
  const bg = interpolate(p, [0, 1], [0, 1]);
  return (
    <div style={{ width: w, height: h, borderRadius: h, background: bg > 0.5 ? LIME : '#D6D6D6', position: 'relative', flex: 'none' }}>
      <div style={{ position: 'absolute', top: h * 0.1, left: h * 0.1 + p * (w - h), width: h * 0.8, height: h * 0.8, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.25)' }} />
    </div>
  );
};

const Waveform: React.FC<{ t: number; active: boolean; bars?: number; h?: number; color?: string }> = ({ t, active, bars = 28, h = 120, color = GREEN }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: h }}>
    {Array.from({ length: bars }).map((_, i) => {
      const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
      const wob = active ? 0.55 + 0.45 * Math.sin(t * 9 + i * 0.9) : 0.25;
      return <div key={i} style={{ width: 8, borderRadius: 4, height: Math.max(8, h * base * wob), background: color }} />;
    })}
  </div>
);

const Line: React.FC<{ w: number | string; dark?: boolean; style?: React.CSSProperties }> = ({ w, dark, style }) => (
  <div style={{ height: 12, width: w, borderRadius: 6, background: dark ? '#CFCFC6' : '#E6E6DF', ...style }} />
);

const SectionHead: React.FC<{ label: string; color?: string }> = ({ label, color = GREEN }) => (
  <div className="kit-ui" style={{ fontSize: 19, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color, marginBottom: 10 }}>{label}</div>
);

const InboxIcon: React.FC<{ size?: number; color?: string }> = ({ size = 40, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d="M3 13l2.5-7.5A2 2 0 017.4 4h9.2a2 2 0 011.9 1.5L21 13v5a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <path d="M3 13h5l1.5 2.5h5L16 13h5" />
  </svg>
);
const LockIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" style={{ flex: 'none' }}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 018 0v3" />
  </svg>
);
const MicIcon: React.FC<{ size?: number; color?: string }> = ({ size = 34, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" style={{ flex: 'none' }}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" />
  </svg>
);
const BotIcon: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" style={{ flex: 'none' }}>
    <rect x="4" y="8" width="16" height="11" rx="3.5" fill={LIME_SOFT} />
    <path d="M12 8V4.5M9 13h.01M15 13h.01" strokeWidth={2.6} />
    <circle cx="12" cy="4" r="1.2" fill={GREEN} />
  </svg>
);

// A video-call window with four tiles; `ended` 0..1 greys it out under a "Call ended" banner.
const CallWindow: React.FC<{ t: number; ended?: number; w?: number; title?: string; children?: React.ReactNode; extraTile?: React.ReactNode; timer?: boolean }> = ({
  t,
  ended = 0,
  w = 820,
  title = 'Weekly sync',
  children,
  extraTile,
  timer = true,
}) => {
  const people: [string, string][] = [['AL', '#5B8DEF'], ['JK', '#E0795A'], ['MR', '#8E6FD8'], ['You', '#3F7A1F']];
  const secs = 44 * 60 + 52 + Math.floor(Math.max(0, t));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <div className="kit-card kit-ui" style={{ width: w, borderRadius: 24, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.10)', position: 'relative', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 22px', borderBottom: `2px solid ${LINE}`, fontSize: 22, fontWeight: 600 }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: ended > 0.5 ? '#BDBDBD' : '#E5484D' }} />
        {title}
        {timer && <span style={{ marginLeft: 'auto', color: MUTED, fontWeight: 400, fontVariantNumeric: 'tabular-nums' }}>{ended > 0.5 ? 'Ended' : clock}</span>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 16, background: '#F3F3EF', filter: `grayscale(${ended})`, opacity: 1 - ended * 0.45 }}>
        {people.map(([n, c], i) => (
          <div key={n} style={{ height: w * 0.21, borderRadius: 14, background: '#2B2D2A', display: 'grid', placeItems: 'center', position: 'relative' }}>
            {i === 3 && extraTile ? extraTile : <Avatar initials={n} color={c} size={w * 0.09} />}
            <div style={{ position: 'absolute', left: 12, bottom: 10, color: '#fff', fontSize: 16, opacity: 0.85 }}>{i === 3 && extraTile ? '' : n === 'You' ? 'You' : n}</div>
          </div>
        ))}
      </div>
      {ended > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', display: 'grid', placeItems: 'center', opacity: ended }}>
          <div style={{ background: INK, color: '#fff', padding: '14px 30px', borderRadius: 999, fontSize: 26, fontWeight: 600 }}>Call ended</div>
        </div>
      )}
      {children}
    </div>
  );
};

// A recap document card
const Doc: React.FC<{ w: number; title: string; children: React.ReactNode; style?: React.CSSProperties; tag?: React.ReactNode }> = ({ w, title, children, style, tag }) => (
  <div className="kit-card kit-ui" style={{ width: w, padding: '26px 32px', background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,.08)', position: 'relative', ...style }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
      <div style={{ width: 34, height: 34, borderRadius: 8, background: LIME_SOFT, display: 'grid', placeItems: 'center' }}>
        <div style={{ width: 16, height: 3, background: GREEN, boxShadow: `0 6px 0 ${GREEN}, 0 -6px 0 ${GREEN}` }} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 700 }}>{title}</div>
      {tag && <div style={{ marginLeft: 'auto' }}>{tag}</div>}
    </div>
    {children}
  </div>
);

const Stamp: React.FC<{ t: number; at: number; text: string; size?: number; style?: React.CSSProperties }> = ({ t, at, text, size = 64, style }) => {
  const p = prog(t, at, 0.35, Easing.out(Easing.quad));
  return (
    <div
      className="kit-ui"
      style={{
        position: 'absolute',
        border: `6px solid ${RED}`,
        color: RED,
        borderRadius: 14,
        padding: '6px 26px',
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '.14em',
        opacity: p * 0.9,
        transform: `rotate(-12deg) scale(${2.2 - 1.2 * p})`,
        background: 'rgba(255,255,255,.75)',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// ---------- body ----------
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-meeting-assistants.mp3')} />}

      {/* 1 — The work after the call */}
      <Scene t={t} index={0}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 90, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Meetings</div>
            <div className="kit-h2" style={enter(t, 0.3, { dur: 0.9, y: 30 })}>
              Meetings can be <span className="kit-mark" style={markStyle(t, 2.9)}>frustrating.</span>
            </div>
            <p className="kit-body" style={{ fontSize: 44, lineHeight: 1.3, marginTop: 40, ...enter(t, 4.9, { y: 18 }) }}>
              But the bigger cost is the work they create{' '}
              <span className="kit-mark" style={markStyle(t, 7.8)}>after the call ends.</span>
            </p>
          </div>
          <div style={{ position: 'relative', ...enter(t, 0.6, { y: 30 }) }}>
            <CallWindow t={t} ended={prog(t, 7.75, 0.4)} />
            {[
              ['Who is sending the deck?', -40, 430, -5, 7.95],
              ['Did we agree on a date?', 420, 470, 4, 8.2],
              ['Follow up with finance?', 160, 560, -2, 8.45],
            ].map(([txt, x, y, r, at]) => (
              <div
                key={txt as string}
                className="kit-ui"
                style={{
                  position: 'absolute',
                  left: x as number,
                  top: y as number,
                  background: AMBER_SOFT,
                  border: `2px solid ${AMBER}`,
                  padding: '14px 22px',
                  borderRadius: 12,
                  fontSize: 24,
                  fontWeight: 600,
                  boxShadow: '0 12px 26px rgba(0,0,0,.12)',
                  rotate: `${r}deg`,
                  ...pop(t, at as number),
                }}
              >
                {txt as string}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 2 — 54 percent */}
      <Scene t={t} index={1}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 600px', gap: 100, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 10.6, { y: 14 })}>Atlassian survey · 2024</div>
            <div className="kit-ui" style={{ fontSize: 34, color: MUTED, ...enter(t, 12.8, { y: 14 }) }}>5,000 knowledge workers</div>
            <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 230, lineHeight: 1, letterSpacing: '-0.05em', color: INK, marginTop: 18, ...enter(t, 14.9, { y: 30, dur: 0.5 }) }}>
              {Math.round(prog(t, 14.95, 1.1, IN_OUT) * 54)}
              <span style={{ color: LIME }}>%</span>
            </div>
            <p className="kit-body" style={{ fontSize: 38, marginTop: 18, ...enter(t, 16.6, { y: 16 }) }}>
              often leave meetings <span className="kit-mark" style={markStyle(t, 18.0)}>unclear</span> about:
            </p>
            <div style={{ display: 'flex', gap: 18, marginTop: 28 }}>
              <div className="kit-pill" style={pop(t, 19.3)}>What happens next?</div>
              <div className="kit-pill" style={pop(t, 20.6)}>Who owns which task?</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 44px)', gap: 16 }}>
            {Array.from({ length: 100 }).map((_, i) => {
              const inAt = 12.8 + (i % 10) * 0.03 + Math.floor(i / 10) * 0.05;
              const fillAt = 14.95 + (i / 54) * 1.1;
              const filled = i < 54 && t >= fillAt;
              return (
                <div
                  key={i}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: filled ? LIME : '#E6E6DF',
                    transform: `scale(${filled ? 1 + 0.25 * (1 - prog(t, fillAt, 0.3)) : 1})`,
                    opacity: prog(t, inAt, 0.3),
                  }}
                />
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 3 — AI meeting assistants */}
      <Scene t={t} index={2} padStyle={{ alignItems: 'center', textAlign: 'center' }}>
        <div style={{ ...pop(t, 22.9, 0.6), marginBottom: 40 }}>
          <div style={{ width: 130, height: 130, borderRadius: 36, background: LIME_SOFT, display: 'grid', placeItems: 'center' }}>
            <BotIcon size={88} />
          </div>
        </div>
        <div className="kit-h1" style={enter(t, 22.9, { dur: 0.8, y: 30 })}>
          That's where <span className="kit-mark" style={markStyle(t, 23.5)}>AI meeting assistants</span>
          <br />
          can help.
        </div>
      </Scene>

      {/* 4 — Two kinds of tools */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 25.6, { y: 14 })}>What AI meeting assistants do</div>
        <div className="kit-h2" style={enter(t, 26.5, { dur: 0.8, y: 26 })}>
          <span className="kit-mark" style={markStyle(t, 27.4)}>Two kinds</span> of tools.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 56 }}>
          <div className="kit-card kit-ui" style={{ padding: '36px 40px', minHeight: 430, ...enter(t, 29.4, { y: 30 }) }}>
            <div className="kit-tag">Dedicated</div>
            <div className="kit-h3" style={{ marginTop: 18 }}>AI note-takers</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 30 }}>
              <span style={{ fontSize: 24, color: MUTED }}>e.g.</span>
              <div className="kit-pill" style={pop(t, 31.7)}>Otter</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 34, ...enter(t, 32.8, { y: 10 }) }}>
              <MicIcon size={40} color={GREEN} />
              <div style={{ fontSize: 28 }}>Capture and summarize</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, ...enter(t, 34.9, { y: 10 }) }}>
              <div style={{ fontSize: 28 }}>Across meeting platforms</div>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: 44, height: 44, borderRadius: 10, border: `2px solid ${LINE}`, background: PAPER, ...pop(t, 35.4 + i * 0.15) }} />
              ))}
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '36px 40px', minHeight: 430, ...enter(t, 37.6, { y: 30 }) }}>
            <div className="kit-tag">Built in</div>
            <div className="kit-h3" style={{ marginTop: 18 }}>AI inside the tools you already use</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 30 }}>
              {[
                ['Gemini', 'Google Meet', 41.1],
                ['Microsoft Copilot', 'Teams', 43.0],
                ['AI Meeting Summary', 'Zoom Workplace', 45.3],
              ].map(([a, b, at]) => (
                <div key={a as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, ...slideL(t, at as number) }}>
                  <Check size={30} />
                  <b style={{ fontWeight: 700 }}>{a as string}</b>
                  <span style={{ color: MUTED }}>in {b as string}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 5 — Overlap */}
      <Scene t={t} index={4}>
        <div style={{ display: 'grid', gridTemplateColumns: '980px 1fr', gap: 60, alignItems: 'center' }}>
          <div style={{ position: 'relative', height: 640 }}>
            {(() => {
              const p = prog(t, 49.1, 1.0, IN_OUT);
              const gap = interpolate(p, [0, 1], [20, -170]);
              const r = 240;
              const cx = 490;
              return (
                <>
                  {[
                    [cx - gap / 2 - 2 * r, 'Note-takers', 'rgba(102,198,28,.16)'],
                    [cx + gap / 2, 'Built-in AI', 'rgba(91,141,239,.13)'],
                  ].map(([x, label, bg], i) => (
                    <div
                      key={label as string}
                      style={{
                        position: 'absolute',
                        left: x as number,
                        top: 50,
                        width: r * 2,
                        height: r * 2,
                        borderRadius: '50%',
                        background: bg as string,
                        border: `3px solid ${i === 0 ? LIME : '#5B8DEF'}`,
                        ...enter(t, 48.3 + i * 0.2, { y: 0, scale: 0.85 }),
                      }}
                    >
                      <div
                        className="kit-ui"
                        style={{ position: 'absolute', top: 216, [i === 0 ? 'left' : 'right']: 46, fontSize: 28, fontWeight: 700, width: 190, textAlign: i === 0 ? 'left' : 'right' }}
                      >
                        {label as string}
                      </div>
                    </div>
                  ))}
                  <div
                    className="kit-ui"
                    style={{
                      position: 'absolute',
                      left: cx - 150,
                      top: 200,
                      width: 300,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 12,
                      textAlign: 'center',
                      ...pop(t, 52.1, 0.6),
                    }}
                  >
                    <div style={{ width: 96, height: 96, borderRadius: 24, background: '#fff', border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', boxShadow: '0 10px 24px rgba(0,0,0,.1)' }}>
                      <BotIcon size={64} />
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 600, background: '#fff', padding: '6px 14px', borderRadius: 10 }}>Joins the call for you</div>
                  </div>
                </>
              );
            })()}
          </div>
          <div>
            <div className="kit-label" style={enter(t, 48.4, { y: 14 })}>Some overlap</div>
            <div className="kit-h3" style={{ fontSize: 46, ...enter(t, 54.9, { y: 20 }) }}>What's available depends on:</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 40 }}>
              {[
                ['Your plan', 56.6],
                ["Your organization's settings", 57.4],
              ].map(([label, at]) => (
                <div key={label as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '22px 28px', fontSize: 30, ...enter(t, 55.4, { y: 16 }) }}>
                  <LToggle p={prog(t, at as number, 0.35, IN_OUT)} />
                  {label as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 6 — How it works */}
      <Scene t={t} index={5}>
        <div className="kit-label" style={enter(t, 59.5, { y: 14 })}>How it usually works</div>
        <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 60.0, { dur: 0.8, y: 26 }) }}>
          Meeting audio in. <span className="kit-mark" style={markStyle(t, 64.4)}>A draft recap out.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 50 }}>
          <div className="kit-card kit-ui" style={{ width: 360, height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, ...enter(t, 61.5, { y: 24 }) }}>
            <MicIcon size={56} color={GREEN} />
            <Waveform t={t} active={t >= 62.7 && t < 64.6} bars={20} h={110} />
            <div style={{ fontSize: 26, fontWeight: 600 }}>Meeting audio</div>
          </div>
          <Arrow t={t} at={63.6} w={110} />
          <Doc w={620} title="Recap · Weekly sync" style={{ height: 400, boxSizing: 'border-box', ...enter(t, 63.9, { y: 24 }) }}>
            {[
              ['Key points', 65.3, ['82%', '64%']],
              ['Decisions', 66.2, ['74%']],
              ['Suggested action items', 67.9, ['58%', '68%']],
            ].map(([h, at, lines]) => (
              <div key={h as string} style={{ marginBottom: 18, ...slideL(t, at as number, -20) }}>
                <SectionHead label={h as string} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {(lines as string[]).map((w, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {h === 'Suggested action items' && <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${MUTED}`, flex: 'none' }} />}
                      <Line w={w} dark={i === 0} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Doc>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginLeft: 18, flex: 1 }}>
            <div className="kit-tag" style={{ alignSelf: 'flex-start', ...enter(t, 69.2, { y: 8 }) }}>Depending on the tool</div>
            <div className="kit-card kit-ui" style={{ padding: '16px 20px', ...enter(t, 71.9, { x: 30, y: 0 }) }}>
              <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Transcript</div>
              {[
                ['00:12', 'Alex', 'Let’s move the launch.'],
                ['00:19', 'Maya', 'March works for us.'],
              ].map(([ts, who, said]) => (
                <div key={ts} className="kit-ui" style={{ fontSize: 19, display: 'flex', gap: 10, lineHeight: 1.6 }}>
                  <span className="kit-mono" style={{ color: MUTED, background: on(t, 73.0) && t < 73.6 ? LIME_SOFT : 'transparent', borderRadius: 4 }}>{ts}</span>
                  <b style={{ background: on(t, 73.6) && t < 75.0 ? LIME_SOFT : 'transparent', borderRadius: 4 }}>{who}</b>
                  <span style={{ color: '#444' }}>{said}</span>
                </div>
              ))}
            </div>
            <div className="kit-card kit-ui" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, ...enter(t, 76.3, { x: 30, y: 0 }) }}>
              <InboxIcon size={32} color={GREEN} />
              <div>
                <b>Follow-up draft</b>
                <div style={{ fontSize: 18, color: MUTED }}>{typed(t, 76.6, 'Hi all, here’s what we agreed…', 1.6)}</div>
              </div>
            </div>
            <div className="kit-card kit-ui" style={{ padding: '16px 20px', fontSize: 22, ...enter(t, 77.7, { x: 30, y: 0 }) }}>
              <b>Project tracker</b>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                {['To do', 'Doing', 'Done'].map((c, i) => (
                  <div key={c} style={{ flex: 1, background: PAPER, border: `2px solid ${LINE}`, borderRadius: 8, padding: 6, fontSize: 15, color: MUTED, minHeight: 58 }}>
                    {c}
                    {i === 0 && <div style={{ height: 18, borderRadius: 4, background: LIME_SOFT, border: `1.5px solid ${LIME}`, marginTop: 6, ...pop(t, 79.4) }} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 7 — The second job */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 80.5, { y: 14 })}>The second job after the meeting</div>
        <div className="kit-h2" style={enter(t, 81.2, { dur: 0.8, y: 26 })}>
          The real time sink: <span className="kit-mark" style={markStyle(t, 83.3)}>the second job.</span>
        </div>
        {(() => {
          const W = 1760;
          const job1 = 620;
          const grow = prog(t, 86.1, 6.5, Easing.out(Easing.quad));
          const job2 = (W - job1 - 40) * grow;
          return (
            <div style={{ position: 'relative', marginTop: 130, height: 360 }}>
              <div className="kit-ui" style={{ position: 'absolute', left: 0, top: 0, width: job1, height: 110, borderRadius: 18, background: '#EDEDE7', display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 28, fontWeight: 600, boxSizing: 'border-box', ...enter(t, 81.8, { x: -30, y: 0 }) }}>
                Job 1 · The meeting
              </div>
              <div style={{ position: 'absolute', left: job1 + 18, top: -40, height: 190, width: 4, background: INK, borderRadius: 2, ...enter(t, 85.9, { y: -20 }) }}>
                <div className="kit-ui" style={{ position: 'absolute', top: -38, left: -60, width: 124, textAlign: 'center', fontSize: 20, fontWeight: 700 }}>Call ends</div>
              </div>
              <div
                className="kit-ui"
                style={{
                  position: 'absolute',
                  left: job1 + 40,
                  top: 0,
                  width: Math.max(0, job2),
                  height: 110,
                  borderRadius: 18,
                  background: LIME_SOFT,
                  border: job2 > 4 ? `3px solid ${LIME}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  padding: job2 > 60 ? '0 30px' : 0,
                  fontSize: 28,
                  fontWeight: 600,
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  opacity: prog(t, 86.1, 0.3),
                }}
              >
                <span style={{ opacity: prog(t, 86.8, 0.5) }}>Job 2 · Everything after</span>
              </div>
              <div style={{ position: 'absolute', left: job1 + 40, top: 150, display: 'flex', gap: 22 }}>
                {[
                  ['1', 'Piece together what was decided', 87.6],
                  ['2', "Work out who's doing what", 89.6],
                  ['3', 'Write it all up', 91.3],
                ].map(([n, txt, at]) => (
                  <div key={n as string} className="kit-card kit-ui" style={{ width: 340, padding: '22px 24px', fontSize: 26, lineHeight: 1.3, ...enter(t, at as number, { y: 24 }) }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: INK, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 22, marginBottom: 12 }}>{n as string}</div>
                    {txt as string}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 8 — A first draft */}
      <Scene t={t} index={7}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 860px', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 94.2, { y: 14 })}>With an AI-generated recap</div>
            <div className="kit-h2" style={enter(t, 94.6, { dur: 0.8, y: 26 })}>
              You start from a <span className="kit-mark" style={markStyle(t, 96.8)}>first draft.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 50 }}>
              {[
                ['During the meeting', 'Listen and contribute', 98.5, 100.6],
                ['Afterward', 'Confirm what matters', 102.4, 104.0],
              ].map(([when, what, at, at2]) => (
                <div key={when as string} className="kit-card kit-ui" style={{ padding: '22px 28px', ...enter(t, at as number, { x: -30, y: 0 }) }}>
                  <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: MUTED }}>{when as string}</div>
                  <div style={{ fontSize: 34, marginTop: 6, ...enter(t, at2 as number, { y: 10 }) }}>{what as string}</div>
                </div>
              ))}
            </div>
          </div>
          <Doc
            w={860}
            title="Recap · Launch planning"
            style={enter(t, 95.4, { y: 30 })}
            tag={<div className="kit-tag" style={{ background: AMBER_SOFT, ...pop(t, 96.8) }}>Draft</div>}
          >
            <SectionHead label="Decisions" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, marginBottom: 10 }}>
              {on(t, 107.0) ? <div style={pop(t, 107.0)}><Check size={28} /></div> : <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${LINE}` }} />}
              Launch moves to March
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, marginBottom: 22, padding: '4px 8px', marginLeft: -8, borderRadius: 8, background: on(t, 107.8) && t < 108.8 ? AMBER_SOFT : 'transparent' }}>
              {on(t, 108.8) ? <div style={pop(t, 108.8)}><Check size={28} /></div> : <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${on(t, 107.8) ? AMBER : LINE}` }} />}
              {on(t, 108.8) ? 'Budget sign-off: Priya' : 'Budget sign-off: someone?'}
            </div>
            <SectionHead label="Action items" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px 100px', rowGap: 10, fontSize: 23, alignItems: 'center' }}>
              <div style={{ color: MUTED, fontSize: 17, fontWeight: 700 }}>TASK</div>
              <div style={{ color: MUTED, fontSize: 17, fontWeight: 700 }}>OWNER</div>
              <div style={{ color: MUTED, fontSize: 17, fontWeight: 700 }}>DUE</div>
              {[
                ['Update pricing deck', 'Maya', 'Thu', 110.8, 112.6],
                ['Send customer note', 'Sam', 'Fri', 111.1, 112.8],
              ].map(([task, who, due, a1, a2]) => (
                <React.Fragment key={task as string}>
                  <div>{task as string}</div>
                  <div style={{ fontWeight: 600, color: on(t, a1 as number) ? INK : AMBER }}>
                    {on(t, a1 as number) ? <span style={{ background: LIME_SOFT, padding: '2px 10px', borderRadius: 999, ...pop(t, a1 as number) }}>{who as string}</span> : '?'}
                  </div>
                  <div style={{ fontWeight: 600, color: on(t, a2 as number) ? INK : AMBER }}>
                    {on(t, a2 as number) ? <span style={{ display: 'inline-block', ...pop(t, a2 as number) }}>{due as string}</span> : '?'}
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 26, ...enter(t, 113.2, { y: 12 }) }}>
              <div
                style={{
                  background: on(t, 113.8) ? GREEN : INK,
                  color: '#fff',
                  padding: '12px 26px',
                  borderRadius: 12,
                  fontSize: 22,
                  fontWeight: 700,
                  transform: `scale(${1 - 0.08 * Math.sin(Math.PI * prog(t, 113.7, 0.25))})`,
                }}
              >
                {on(t, 114.0) ? 'Shared ✓' : 'Share recap'}
              </div>
              <Arrow t={t} at={115.5} w={90} />
              <div className="kit-card" style={{ padding: '10px 18px', fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10, ...enter(t, 115.6, { x: 20, y: 0 }) }}>
                Team tracker
                <span className="kit-tag" style={{ fontSize: 15, ...pop(t, 116.9) }}>+2 tasks</span>
              </div>
            </div>
          </Doc>
        </div>
      </Scene>

      {/* 9 — Fewer messages, faster handoffs */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 119.2, { y: 14 })}>What changes</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, marginTop: 20, alignItems: 'start' }}>
          <div>
            <div className="kit-h3" style={{ fontSize: 50, ...enter(t, 119.4, { y: 20 }) }}>
              <span className="kit-mark" style={markStyle(t, 120.0)}>Fewer</span> follow-up pings
            </div>
            <div style={{ position: 'relative', height: 400, marginTop: 36 }}>
              {[
                ['JK', '#E0795A', 119.6],
                ['MR', '#8E6FD8', 119.9],
                ['AL', '#5B8DEF', 120.2],
              ].map(([who, c, at], i) => {
                const gone = prog(t, 121.3 + i * 0.15, 0.4);
                return (
                  <div key={who as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, ...enter(t, at as number, { x: 30, y: 0 }), opacity: prog(t, at as number, 0.5) * (1 - gone * 0.75) }}>
                    <Avatar initials={who as string} color={c as string} size={56} />
                    <div style={{ background: '#F1F1EC', borderRadius: 18, padding: '14px 24px', fontSize: 28, textDecoration: gone > 0.5 ? 'line-through' : 'none' }}>What did we decide?</div>
                  </div>
                );
              })}
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, marginTop: 10, ...pop(t, 121.8) }}>
                <Check size={36} /> The recap already says.
              </div>
            </div>
          </div>
          <div>
            <div className="kit-h3" style={{ fontSize: 50, ...enter(t, 122.7, { y: 20 }) }}>
              <span className="kit-mark" style={markStyle(t, 123.0)}>Faster</span> handoffs
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 70 }}>
              <div className="kit-card kit-ui" style={{ width: 210, padding: 22, ...enter(t, 123.0, { y: 20 }) }}>
                <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Recap</div>
                <Line w="90%" dark />
                <Line w="70%" style={{ marginTop: 9 }} />
                <Line w="80%" style={{ marginTop: 9 }} />
              </div>
              <Arrow t={t} at={123.4} w={140} />
              <div className="kit-ui" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, ...enter(t, 124.4, { y: 20 }) }}>
                <Avatar initials="DS" color="#2F9C95" size={110} />
                <div style={{ fontSize: 24, color: MUTED }}>Missed the call</div>
                <div className="kit-tag" style={pop(t, 125.0)}>Caught up</div>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 10 — Ask weeks later */}
      <Scene t={t} index={9}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 125.7, { y: 14 })}>If your tool keeps past recaps</div>
            <div className="kit-h2" style={enter(t, 126.0, { dur: 0.8, y: 26 })}>
              Ask what the team agreed to, <span className="kit-mark" style={markStyle(t, 129.1)}>weeks later.</span>
            </div>
          </div>
          <div>
            <div style={{ position: 'relative', height: 250 }}>
              {['4 weeks ago', '3 weeks ago', '2 weeks ago', 'Last week'].map((lbl, i) => (
                <div
                  key={lbl}
                  className="kit-card kit-ui"
                  style={{
                    position: 'absolute',
                    left: i * 210,
                    top: on(t, 131.3) && i === 1 ? -12 : 0,
                    width: 190,
                    height: 210,
                    padding: 18,
                    boxSizing: 'border-box',
                    background: i === 1 && on(t, 131.3) ? LIME_SOFT : '#fff',
                    borderColor: i === 1 && on(t, 131.3) ? LIME : LINE,
                    boxShadow: '0 10px 24px rgba(0,0,0,.08)',
                    zIndex: i === 1 && on(t, 131.3) ? 5 : i,
                    ...enter(t, 126.9 + i * 0.2, { y: 20 }),
                  }}
                >
                  <div style={{ fontSize: 18, color: MUTED, fontWeight: 600 }}>{lbl}</div>
                  <div style={{ fontSize: 21, fontWeight: 700, margin: '6px 0 14px' }}>Recap</div>
                  <Line w="85%" dark />
                  <Line w="65%" style={{ marginTop: 9 }} />
                  <Line w="75%" style={{ marginTop: 9 }} />
                </div>
              ))}
            </div>
            <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', borderRadius: 20, marginTop: 20, fontSize: 26, ...enter(t, 129.9, { y: 16 }) }}>
              <span style={{ color: on(t, 130.2) ? INK : '#A8A8A8' }}>
                {on(t, 130.2) ? typed(t, 130.2, 'What did we agree on the launch date?', 1.0) : 'Ask about past meetings…'}
              </span>
              <div style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: 10, background: GREEN, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22 }}>↑</div>
            </div>
            <div className="kit-ui" style={{ marginTop: 18, background: '#F1F1EC', borderRadius: 18, padding: '16px 22px', fontSize: 25, ...enter(t, 131.3, { y: 14 }) }}>
              <b>3 weeks ago:</b> launch moves to March. Maya owns the pricing deck.
            </div>
          </div>
        </div>
      </Scene>

      {/* 11 — Smooth but wrong */}
      <Scene t={t} index={10}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 880px', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 132.5, { y: 14 })}>What to check before you share</div>
            <div className="kit-h2" style={enter(t, 132.7, { dur: 0.8, y: 26 })}>Reads smoothly.</div>
            <div className="kit-h2" style={{ ...enter(t, 134.6, { dur: 0.8, y: 26 }) }}>
              <span className="kit-mark" style={markStyle(t, 136.0)}>Still wrong.</span>
            </div>
          </div>
          <Doc w={880} title="Recap · Q3 review" style={enter(t, 133.0, { y: 30 })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, fontSize: 28, lineHeight: 1.35 }}>
              <div>
                <span style={{ background: on(t, 135.2) ? RED_SOFT : 'transparent', textDecoration: on(t, 135.2) ? `underline wavy ${RED}` : 'none', borderRadius: 4 }}>Jon</span> will share the forecast.
                <span className="kit-tag" style={{ marginLeft: 14, background: RED_SOFT, color: RED, ...pop(t, 135.4) }}>Wrong name</span>
              </div>
              <div>
                Agreed budget:{' '}
                <span style={{ background: on(t, 135.8) ? RED_SOFT : 'transparent', textDecoration: on(t, 135.8) ? `underline wavy ${RED}` : 'none', borderRadius: 4 }}>$40k</span>
                <span className="kit-tag" style={{ marginLeft: 14, background: RED_SOFT, color: RED, ...pop(t, 136.0) }}>Wrong number</span>
              </div>
              <div style={{ borderTop: `2px solid ${LINE}`, paddingTop: 22, ...enter(t, 137.4, { y: 14 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 23, color: MUTED, marginBottom: 14 }}>
                  <Avatar initials="AL" color="#5B8DEF" size={40} />
                  <i>“Maybe I could look at it by Friday?”</i>
                  <span className="kit-tag" style={{ fontSize: 14 }}>Suggestion</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 138.6, { y: 12 }) }}>
                  <span style={{ fontSize: 30, color: MUTED }}>↓</span>
                  <b>Alex will deliver by Friday.</b>
                  <span className="kit-tag" style={{ background: RED_SOFT, color: RED, ...pop(t, 139.9) }}>Commitment?</span>
                </div>
              </div>
            </div>
          </Doc>
        </div>
      </Scene>

      {/* 12 — Treat it as a draft */}
      <Scene t={t} index={11}>
        <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 100, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Doc w={620} title="Recap" style={enter(t, 141.1, { y: 26 })}>
              {['92%', '70%', '84%', '60%', '78%', '66%'].map((w, i) => (
                <Line key={i} w={w} dark={i % 3 === 0} style={{ marginTop: i ? 14 : 4 }} />
              ))}
            </Doc>
            <Stamp t={t} at={142.7} text="DRAFT" size={84} style={{ left: 140, top: 130 }} />
          </div>
          <div>
            <div className="kit-h2" style={enter(t, 141.2, { dur: 0.8, y: 26 })}>
              Treat the recap as a <span className="kit-mark" style={markStyle(t, 142.7)}>draft.</span>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 40, flexWrap: 'wrap' }}>
              {[
                ['Names', 143.7],
                ['Numbers', 144.7],
                ['Who agreed to what', 145.3],
              ].map(([w, at]) => (
                <div key={w as string} className="kit-pill" style={pop(t, at as number)}>
                  <Check size={30} /> {w as string}
                </div>
              ))}
            </div>
            <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600, marginTop: 50, color: MUTED, ...enter(t, 146.9, { y: 12 }) }}>Extra care with commitments that are:</div>
            <div style={{ display: 'flex', gap: 16, marginTop: 18 }}>
              {[
                ['Legal', 148.4],
                ['Financial', 149.2],
                ['Performance', 149.8],
              ].map(([w, at]) => (
                <div key={w as string} className="kit-pill" style={{ borderColor: RED, color: RED, background: '#fff', ...pop(t, at as number) }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', background: RED }} /> {w as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 13 — Policy and consent */}
      <Scene t={t} index={12}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 152.6, { y: 14 })}>Before you turn it on</div>
            <div className="kit-card kit-ui" style={{ padding: '14px 28px', ...enter(t, 152.8, { y: 20 }) }}>
              {[
                ['AI notes', 154.0],
                ['Transcription', 154.5],
                ['Recording', 155.6],
              ].map(([w, at], i) => (
                <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 0', borderTop: i ? `2px solid ${LINE}` : 'none', fontSize: 30, ...slideL(t, at as number) }}>
                  {w as string}
                  <div style={{ marginLeft: 'auto' }}>
                    <LToggle p={prog(t, 163.7 + i * 0.2, 0.35, IN_OUT)} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 30 }}>
              {[
                ["Check your organization's policy", 156.5, 157.7],
                ['Tell people what is captured', 158.8, 160.4],
                ['Say who can access it', 161.5, 162.0],
                ['Get consent where required', 163.0, 163.4],
              ].map(([w, at, done]) => (
                <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, ...slideL(t, at as number) }}>
                  {on(t, done as number) ? <div style={pop(t, done as number)}><Check size={32} /></div> : <div style={{ width: 32, height: 32, borderRadius: '50%', border: `2px solid ${LINE}` }} />}
                  {w as string}
                </div>
              ))}
            </div>
          </div>
          <div style={enter(t, 158.6, { y: 30 })}>
            <CallWindow t={t - 152} title="Project kickoff" timer={false}>
              <div
                className="kit-ui"
                style={{
                  position: 'absolute',
                  left: 16,
                  right: 16,
                  top: 74,
                  background: INK,
                  color: '#fff',
                  borderRadius: 14,
                  padding: '14px 20px',
                  fontSize: 21,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  boxShadow: '0 12px 30px rgba(0,0,0,.25)',
                  ...enter(t, 159.0, { y: -16 }),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#E5484D' }} /> This meeting will be transcribed
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: 0.9, ...enter(t, 161.5, { y: 6 }) }}>
                  <div style={{ filter: 'invert(1)' }}><LockIcon size={22} /></div> Notes visible to: project team
                </div>
              </div>
              <div
                className="kit-ui"
                style={{ position: 'absolute', right: 26, bottom: 22, background: '#fff', borderRadius: 999, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, fontWeight: 700, boxShadow: '0 8px 20px rgba(0,0,0,.2)', ...pop(t, 163.1) }}
              >
                <Check size={26} /> Everyone agreed
              </div>
            </CallWindow>
          </div>
        </div>
      </Scene>

      {/* 14 — Close */}
      <Scene t={t} index={13} padStyle={{ opacity: 1 - prog(t, 174.6, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 165.0, { y: 14 })}>Used well</div>
        <div className="kit-h1" style={{ maxWidth: 1500, ...enter(t, 165.3, { dur: 0.9, y: 34 }) }}>
          Leave the call with <span className="kit-mark" style={markStyle(t, 168.7)}>decisions and next steps clear.</span>
        </div>
        <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 60, fontSize: 40, ...enter(t, 171.0, { y: 18 }) }}>
          <div style={{ position: 'relative' }}>
            <InboxIcon size={64} color={MUTED} />
            <div style={{ position: 'absolute', left: -6, right: -6, top: 30, height: 5, background: RED, borderRadius: 3, transform: `rotate(-20deg) scaleX(${prog(t, 172.3, 0.4)})` }} />
          </div>
          <span>No second meeting in your inbox.</span>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const AiMeetingAssistants: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_MEETING_ASSISTANTS_TITLE_FRAMES}>
      <TitleCardGreen label="LEAD WITH AI" title="AI Meeting Assistants" />
    </Sequence>
    <Sequence from={AI_MEETING_ASSISTANTS_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
