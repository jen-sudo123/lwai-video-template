import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  AppWindow,
  AppWindowCam,
  AppWindowCur,
  AppWindowRing,
  AppWindowStep,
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

// Gemini in Gmail: custom demo composition (Lead with AI), built with src/kit like ClaudeSkills.
// Clock: t = VO seconds (audio/gemini-in-gmail.mp3, Daan eleven_v4, 230.8s of speech). Every cue is the
// start of the word it names, from src/data/gemini-in-gmail.transcript.json. A 90-frame green title card
// opens the video; the VO and all scenes start after it.
// Screenshots: gemini-in-gmail/images-blur/*.jpg (1920x958, outside names/emails blurred).
//
//  #  scene                                   start   VO cue
//  0  An assistant inside your inbox          0.00    "Gemini in Gmail helps you summarize..."
//  1  The 20-message pile, then just ask       8.92    "Instead of rereading a twenty-message thread..."
//  2  Three places (map)                      23.01   "You can reach Gemini from three places."
//  3  Place 1: Ask Gemini (shot 02)           27.20   "From your inbox, look for Ask Gemini..."
//  4  Place 2: Summarize button (shot 09)     36.48   "From an open thread, click Summarize..."
//  5  Place 2: overview + panel (shot 10)     39.40   "...for a quick overview. For a more tailored..."
//  6  Place 3: compose (shot 03)              46.96   "And from a draft, open a new email..."
//  7  Place 3: prompt bar (shot 04)           50.80   "Type your instructions in the prompt bar..."
//  8  Skills (@ menu, shot 05)                57.68   "On eligible Workspace accounts... Skills"
//  9  Search across the inbox (concept)       75.06   "Gemini can also find information buried..."
// 10  AI Overview (shot 07)                   90.36   "An AI Overview summarizes the answer..."
// 11  Check the source (shot 08 + verdict)    94.50   "...so you can check it against the original emails."
// 12  Demo intro (5-step rail)                96.53   "Let's see it in action."
// 13  Demo 1: open + summarize (shot 09)      98.70   "I'll open a long back-and-forth thread..."
// 14  Demo 1: overview (shot 10)              102.40  "...for a quick overview."
// 15  Demo 2: table prompt (shot 11)          105.36  "But I want something I can act on..."
// 16  Demo 2: table result (shot 12)          116.90  "Flag anything that needs my response today."
// 17  Demo 2: the table, rebuilt               119.90  "If an owner or deadline hasn't been specified..."
// 18  Demo 3: reply prompt (shot 13)          124.40  "Now that I have the context, I open a reply..."
// 19  Demo 3: draft (shot 14)                 138.60  "...and propose next steps."
// 20  Demo 4: refine prompt (shot 15)         142.46  "Then I refine it. Make it more conversational..."
// 21  Demo 4: editing options (concept)       148.90  "I can also use the editing options..."
// 22  Demo 5: check before sending            153.81  "Before I hit send, I check..."
// 23  The toggle tax                          161.20  "Gemini is also useful when you need counsel..."
// 24  The membership email (shot 17)          169.92  "Say you receive an email asking you to pay..."
// 25  Negotiator prompt (shot 18)             177.90  "Let's brainstorm. Imagine you are Chris Voss..."
// 26  Options first (shot 19)                 188.88  "Now you have structured advice..."
// 27  Beyond reading and writing (4 tiles)    192.53  "Beyond reading and writing..."
// 28  That's Gemini in Gmail                  208.45  "And that's Gemini in Gmail."
// 29  Access                                  211.52  "One note on access..."

export const GEMINI_GMAIL_TITLE_FRAMES = 90;
export const GEMINI_GMAIL_DURATION_S = 232.5;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const GEMINI_GMAIL_SCENES: [number, string][] = [
  [0, "An assistant inside your inbox"],
  [8.92, "The 20-message pile, then just ask"],
  [23.01, "Three places (map)"],
  [27.2, "Place 1: Ask Gemini (shot 02)"],
  [36.48, "Place 2: Summarize button (shot 09)"],
  [39.4, "Place 2: overview + panel (shot 10)"],
  [46.96, "Place 3: compose (shot 03)"],
  [50.8, "Place 3: prompt bar (shot 04)"],
  [57.68, "Skills (@ menu, shot 05)"],
  [75.06, "Search across the inbox (concept)"],
  [90.36, "AI Overview (shot 07)"],
  [94.5, "Check the source (shot 08 + verdict)"],
  [96.53, "Demo intro (5-step rail)"],
  [98.7, "Demo 1: open + summarize (shot 09)"],
  [102.4, "Demo 1: overview (shot 10)"],
  [105.36, "Demo 2: table prompt (shot 11)"],
  [116.9, "Demo 2: table result (shot 12)"],
  [119.9, "Demo 2: the table, rebuilt"],
  [124.4, "Demo 3: reply prompt (shot 13)"],
  [138.6, "Demo 3: draft (shot 14)"],
  [142.46, "Demo 4: refine prompt (shot 15)"],
  [148.9, "Demo 4: editing options (concept)"],
  [153.81, "Demo 5: check before sending"],
  [161.2, "The toggle tax"],
  [169.92, "The membership email (shot 17)"],
  [177.9, "Negotiator prompt (shot 18)"],
  [188.88, "Options first (shot 19)"],
  [192.53, "Beyond reading and writing (4 tiles)"],
  [208.45, "That's Gemini in Gmail"],
  [211.52, "Access"],
];

const STARTS = [
  0, 8.92, 23.01, 27.2, 36.48, 39.4, 46.96, 50.8, 57.68, 75.06, 90.36, 94.5, 96.53, 98.7, 102.4, 105.36, 116.9,
  119.9, 124.4, 138.6, 142.46, 148.9, 153.81, 161.2, 169.92, 177.9, 188.88, 192.53, 208.45, 211.52,
];
const Scene = makeScene(STARTS, 0.5);

const BLUE = '#1A73E8';
const IMG_H = 958;

// Browser previews inject the screenshots as data URIs via globalThis.GEMINI_GMAIL_SHOTS.
const shot = (n: string): string =>
  (globalThis as { GEMINI_GMAIL_SHOTS?: Record<string, string> }).GEMINI_GMAIL_SHOTS?.[n] ??
  staticFile(`gemini-in-gmail/images-blur/${n}.jpg`);

// ── Small pieces ────────────────────────────────────────────────────────────
const GemSpark: React.FC<{ size?: number; spin?: number }> = ({ size = 40, spin = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', transform: `rotate(${spin}deg)` }}>
    <defs>
      <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4C8DF6" />
        <stop offset="1" stopColor="#9B72CB" />
      </linearGradient>
    </defs>
    <path d="M12 1.5C12.6 7.4 16.6 11.4 22.5 12 16.6 12.6 12.6 16.6 12 22.5 11.4 16.6 7.4 12.6 1.5 12 7.4 11.4 11.4 7.4 12 1.5Z" fill="url(#gg)" />
  </svg>
);

const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 40, color = GREEN, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const I = {
  sum: 'M4 6h16M4 11h16M4 16h9',
  find: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21',
  pen: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4.5-6 8-6s7 2 8 6',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18',
  card: 'M3 6h18v12H3zM3 10h18',
  pin: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  inbox: 'M3 13l3-8h12l3 8v6H3v-6zM3 13h5l1.5 2.5h5L16 13h5',
};

// A generic email row used in concept mocks.
const MailRow: React.FC<{ from: string; subject: string; w?: number; hot?: boolean; style?: React.CSSProperties }> = ({ from, subject, w = 640, hot, style }) => (
  <div
    className="kit-ui"
    style={{
      width: w,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '14px 20px',
      background: hot ? LIME_SOFT : '#fff',
      border: `2px solid ${hot ? GREEN : LINE}`,
      borderRadius: 14,
      boxSizing: 'border-box',
      fontSize: 22,
      ...style,
    }}
  >
    <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#E8EAED', display: 'grid', placeItems: 'center', fontSize: 17, fontWeight: 700, color: '#5F6368', flex: 'none' }}>
      {from[0]}
    </div>
    <div style={{ fontWeight: 700, width: 150, flex: 'none', whiteSpace: 'nowrap', overflow: 'hidden' }}>{from}</div>
    <div style={{ color: '#5F6368', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subject}</div>
  </div>
);

// The Gmail screenshot window (all 1920x958).
const Shot: React.FC<{
  t: number;
  start: number;
  n: string;
  cam?: AppWindowCam[];
  cursor?: AppWindowCur[];
  rings?: AppWindowRing[];
  steps?: AppWindowStep[];
  left?: number;
  top?: number;
  width?: number;
}> = ({ t, start, n, ...rest }) => <AppWindow t={t} start={start} src={shot(n)} imgW={1920} imgH={IMG_H} title="mail.google.com" {...rest} />;

// Demo progress rail (scenes 12-22).
const DEMO = ['Quick overview', 'Action table', 'Draft the reply', 'Refine', 'Check'];
const DemoRail: React.FC<{ t: number; active: number; at?: number }> = ({ t, active, at }) => (
  <div style={{ position: 'absolute', top: 26, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 10, zIndex: 5, ...(at !== undefined ? enter(t, at, { y: -16 }) : {}) }}>
    {DEMO.map((s, i) => {
      const on = i === active;
      const done = i < active;
      return (
        <div
          key={s}
          className="kit-ui"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 18px 8px 10px',
            borderRadius: 999,
            fontSize: 20,
            fontWeight: 600,
            background: on ? LIME : done ? LIME_SOFT : '#fff',
            color: on ? '#fff' : done ? GREEN : MUTED,
            border: `2px solid ${on ? LIME : done ? LIME_SOFT : LINE}`,
          }}
        >
          <span style={{ width: 28, height: 28, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 15, background: on ? '#fff' : done ? GREEN : '#F1F1EC', color: on ? GREEN : done ? '#fff' : MUTED }}>
            {done ? '✓' : i + 1}
          </span>
          {s}
        </div>
      );
    })}
  </div>
);
const DEMO_WIN = { top: 104, width: 1480 };

// Place marker for the "three places" section.
const PlaceTag: React.FC<{ t: number; n: number; label: string; at: number }> = ({ t, n, label, at }) => (
  <div className="kit-ui" style={{ position: 'absolute', top: 30, left: 80, zIndex: 5, display: 'flex', alignItems: 'center', gap: 14, ...enter(t, at, { x: -20, y: 0 }) }}>
    <div style={{ display: 'flex', gap: 6 }}>
      {[1, 2, 3].map((k) => (
        <div key={k} style={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 17, fontWeight: 700, background: k === n ? LIME : k < n ? LIME_SOFT : '#F1F1EC', color: k === n ? '#fff' : k < n ? GREEN : MUTED }}>
          {k}
        </div>
      ))}
    </div>
    <div style={{ fontSize: 24, fontWeight: 600 }}>{label}</div>
  </div>
);

const Callout: React.FC<{ t: number; at: number; style?: React.CSSProperties; children: React.ReactNode; tone?: 'lime' | 'white' }> = ({ t, at, style, children, tone = 'white' }) => (
  <div
    className="kit-card kit-ui"
    style={{
      position: 'absolute',
      zIndex: 6,
      padding: '22px 28px',
      boxShadow: '0 22px 50px rgba(0,0,0,.16)',
      background: tone === 'lime' ? LIME_SOFT : '#fff',
      borderColor: tone === 'lime' ? GREEN : LINE,
      ...enter(t, at, { scale: 0.85, y: 20, easing: BACK, dur: 0.6 }),
      ...style,
    }}
  >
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
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-in-gmail.mp3')} />}

      {/* 0 — An assistant inside your inbox */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Gemini in Gmail</div>
        <div className="kit-h1" style={{ display: 'flex', alignItems: 'center', gap: 30, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
          <GemSpark size={96} spin={prog(t, 0.3, 1.6, IN_OUT) * 90} />
          An assistant <span className="kit-mark" style={markStyle(t, 0.9)}>inside your inbox.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28, marginTop: 90 }}>
          {[
            { d: I.sum, h: 'Summarize', s: 'long conversations', at: 1.84 },
            { d: I.find, h: 'Find', s: 'answers across your inbox', at: 3.64 },
            { d: I.pen, h: 'Draft', s: 'replies in your tone', at: 6.08 },
            { d: I.flag, h: 'Spot', s: 'what needs your attention', at: 7.28 },
          ].map((c) => (
            <div key={c.h} className="kit-card" style={{ padding: '34px 32px', ...enter(t, c.at, { y: 40, easing: BACK }) }}>
              <div style={{ width: 76, height: 76, borderRadius: 20, background: LIME_SOFT, display: 'grid', placeItems: 'center' }}>
                <Icon d={c.d} size={44} />
              </div>
              <div className="kit-h3" style={{ marginTop: 26 }}>{c.h}</div>
              <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 6 }}>{c.s}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 1 — The 20-message pile, then just ask */}
      <Scene t={t} index={1} pad={false}>
        {(() => {
          const ask = prog(t, 14.9, 1.0, IN_OUT);
          const count = Math.round(prog(t, 11.28, 1.2, Easing.linear) * 20);
          const subjects = ['Re: Re: Fwd: next steps', 'Re: quick question on timing', 'Re: updated plan attached', 'Re: who owns this?', 'Re: can we move Friday?', 'Re: following up', 'Re: one more thing'];
          return (
            <>
              <div style={{ position: 'absolute', left: 110, top: 150, width: 720, opacity: 1 - ask * 0.75, transform: `translateX(${-ask * 60}px) scale(${1 - ask * 0.12})`, transformOrigin: 'left center' }}>
                <div className="kit-label" style={enter(t, 9.1, { y: 14 })}>The old way</div>
                <div style={{ position: 'relative', height: 640 }}>
                  {Array.from({ length: 20 }).map((_, i) => {
                    const at = 10.0 + i * 0.12;
                    return (
                      <div key={i} style={{ position: 'absolute', left: (i % 3) * 8, top: i * 26, ...enter(t, at, { y: -30, dur: 0.35 }) }}>
                        <MailRow from={['Alex', 'Sam', 'Priya', 'Jordan', 'Lee'][i % 5]} subject={subjects[i % subjects.length]} w={680} hot={i === 13 && t >= 13.28} />
                      </div>
                    );
                  })}
                </div>
                <div className="kit-ui" style={{ position: 'absolute', right: -40, top: 40, width: 150, height: 150, borderRadius: '50%', background: RED, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', fontWeight: 700, fontSize: 56, lineHeight: 1, ...enter(t, 11.28, { scale: 0.4, y: 0, easing: BACK }) }}>
                  <div>
                    {count}
                    <div style={{ fontSize: 18, letterSpacing: '.08em', marginTop: 4 }}>MESSAGES</div>
                  </div>
                </div>
                <Callout t={t} at={13.28} style={{ left: 380, top: 470, width: 380, fontSize: 24 }}>
                  What did I promise to send?
                </Callout>
              </div>
              <div style={{ position: 'absolute', left: 900, top: 190, width: 900, ...enter(t, 15.0, { x: 50, y: 0, dur: 0.9 }) }}>
                <div className="kit-label">Now</div>
                <div className="kit-h2">
                  Just <span className="kit-mark" style={markStyle(t, 15.6)}>ask.</span>
                </div>
                <div className="kit-card kit-ui" style={{ marginTop: 36, padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, boxShadow: '0 16px 40px rgba(0,0,0,.08)' }}>
                  <GemSpark size={36} />
                  <span>{typed(t, 15.7, 'What do I owe in this thread?', 1.1)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 34 }}>
                  {[
                    ['Pull out the facts', 17.76, I.sum],
                    ['Think through a tricky topic', 19.44, I.flag],
                    ['Draft a reply in your tone', 20.8, I.pen],
                  ].map(([s, at, d]) => (
                    <div key={s as string} className="kit-pill" style={{ alignSelf: 'flex-start', ...enter(t, at as number, { x: -30, y: 0, easing: BACK }) }}>
                      <Icon d={d as string} size={34} /> {s as string}
                    </div>
                  ))}
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 2 — Three places (map of a mail window) */}
      <Scene t={t} index={2}>
        <div style={{ display: 'flex', gap: 80, alignItems: 'center' }}>
          <div style={{ width: 560, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 23.1, { y: 14 })}>Where to find it</div>
            <div className="kit-h2" style={enter(t, 23.3, { y: 30 })}>
              <span className="kit-mark" style={markStyle(t, 25.28)}>Three places</span> to reach Gemini.
            </div>
          </div>
          <div style={{ position: 'relative', width: 1100, height: 640, ...enter(t, 23.6, { y: 30 }) }}>
            <div className="kit-card" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#F6F8FC' }}>
              <div style={{ height: 64, background: '#fff', borderBottom: `2px solid ${LINE}`, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 16 }}>
                <div style={{ width: 380, height: 34, borderRadius: 17, background: '#EDF1F8' }} />
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 14 }}>
                  {[0, 1, 2].map((k) => <div key={k} style={{ width: 28, height: 28, borderRadius: '50%', background: '#E3E6EA' }} />)}
                  <GemSpark size={30} />
                </div>
              </div>
              <div style={{ position: 'absolute', left: 24, top: 90, width: 150 }}>
                <div style={{ height: 48, borderRadius: 16, background: '#C2E7FF', marginBottom: 20 }} />
                {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{ height: 14, borderRadius: 7, background: '#E3E6EA', margin: '0 0 20px', width: 110 - k * 8 }} />)}
              </div>
              <div style={{ position: 'absolute', left: 200, top: 90, width: 560, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <div key={k} style={{ height: 40, borderRadius: 10, background: '#fff', border: `1.5px solid ${LINE}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px' }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#E3E6EA' }} />
                    <div style={{ height: 10, width: 90, borderRadius: 5, background: '#C9CDD2' }} />
                    <div style={{ height: 10, width: 260 - k * 15, borderRadius: 5, background: '#E3E6EA' }} />
                  </div>
                ))}
                <div style={{ height: 34, width: 200, borderRadius: 10, background: '#E8F0FE', border: `2px solid ${t >= 26.0 ? LIME : 'transparent'}`, marginTop: 10, fontSize: 16, display: 'grid', placeItems: 'center', color: '#3c4043' }} className="kit-ui">
                  Summarize this email
                </div>
              </div>
              <div style={{ position: 'absolute', right: 24, top: 90, width: 270, height: 520, borderRadius: 16, background: '#fff', border: `2px solid ${t >= 25.6 ? LIME : LINE}` }} />
              <div style={{ position: 'absolute', left: 420, bottom: 24, width: 320, height: 200, borderRadius: 14, background: '#fff', border: `2px solid ${t >= 26.3 ? LIME : LINE}`, boxShadow: '0 10px 30px rgba(0,0,0,.12)' }}>
                <div style={{ height: 36, background: '#F2F6FC', borderRadius: '12px 12px 0 0' }} />
                <div style={{ position: 'absolute', left: 16, right: 16, bottom: 14, height: 30, borderRadius: 15, background: '#EDF1F8' }} />
              </div>
            </div>
            {[
              { n: 1, label: 'Inbox: Ask Gemini', x: 1040, y: 32, at: 25.5 },
              { n: 2, label: 'Open thread: Summarize', x: 300, y: 430, at: 25.9 },
              { n: 3, label: 'Draft: prompt bar', x: 580, y: 560, at: 26.3 },
            ].map((m) => (
              <div key={m.n} className="kit-ui" style={{ position: 'absolute', left: m.x - 26, top: m.y - 26, display: 'flex', alignItems: 'center', gap: 12, ...enter(t, m.at, { scale: 0.3, y: 0, easing: BACK, dur: 0.5 }) }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: LIME, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 26, boxShadow: '0 6px 16px rgba(0,0,0,.2)' }}>{m.n}</div>
                <div style={{ background: INK, color: '#fff', padding: '8px 16px', borderRadius: 10, fontSize: 20, fontWeight: 600, whiteSpace: 'nowrap', ...(m.n === 1 ? { position: 'absolute', right: 64 } : {}) }}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 3 — Place 1: Ask Gemini (02) */}
      <Scene t={t} index={3} pad={false}>
        <PlaceTag t={t} n={1} label="From your inbox" at={27.3} />
        <Shot
          t={t}
          start={27.2}
          n="02_Gmail_Full_Ask_Gemini"
          top={104}
          width={1480}
          cam={[{ at: 27.6, x: 1560, y: 160, s: 2.2 }, { at: 31.4, x: 1685, y: 500, s: 1.4 }]}
          cursor={[{ at: 27.3, x: 1100, y: 500 }, { at: 27.8, x: 1706, y: 29, click: true }]}
          rings={[{ at: 28.4, until: 31.2, x: 1686, y: 9, w: 40, h: 40 }, { at: 31.7, x: 1500, y: 60, w: 370, h: 880, spot: true }]}
          steps={[{ at: 28.32, text: 'Ask Gemini, top right', badge: 'INBOX' }, { at: 31.68, text: 'Talk to your inbox in plain language', badge: 'SIDE PANEL' }]}
        />
      </Scene>

      {/* 4 — Place 2: Summarize this email (09) */}
      <Scene t={t} index={4} pad={false}>
        <PlaceTag t={t} n={2} label="From an open thread" at={36.5} />
        <Shot
          t={t}
          start={36.48}
          n="09_Gmail_Full_Thread"
          top={104}
          width={1480}
          cam={[{ at: 36.48, x: 700, y: 300, s: 1.5, dur: 0.01 }]}
          cursor={[{ at: 36.6, x: 900, y: 420 }, { at: 37.5, x: 450, y: 188, click: true }]}
          rings={[{ at: 38.4, x: 356, y: 166, w: 190, h: 44 }]}
          steps={[{ at: 38.4, text: 'Summarize this email', badge: 'THREAD' }]}
        />
      </Scene>

      {/* 5 — Place 2: overview + tailored summary (10) */}
      <Scene t={t} index={5} pad={false}>
        <PlaceTag t={t} n={2} label="From an open thread" at={39.0} />
        <Shot
          t={t}
          start={39.4}
          n="10_Gmail_Full_Quick_Summary"
          top={104}
          width={1480}
          cam={[{ at: 39.4, x: 700, y: 300, s: 1.5, dur: 0.01 }, { at: 43.6, x: 1685, y: 700, s: 1.6 }]}
          rings={[{ at: 40.9, until: 43.5, x: 356, y: 166, w: 1100, h: 118 }, { at: 44.6, x: 1515, y: 690, w: 340, h: 205, spot: true }]}
          steps={[{ at: 40.88, text: 'A quick overview', badge: 'THREAD' }, { at: 42.56, text: 'Or ask the side panel for a tailored summary', badge: 'THREAD' }]}
        />
      </Scene>

      {/* 6 — Place 3: compose (03) */}
      <Scene t={t} index={6} pad={false}>
        <PlaceTag t={t} n={3} label="From a draft" at={47.0} />
        <Shot
          t={t}
          start={46.96}
          n="03_Gmail_Full_Compose"
          top={104}
          width={1480}
          cam={[{ at: 48.4, x: 1215, y: 620, s: 1.35 }]}
          cursor={[{ at: 47.0, x: 400, y: 300 }, { at: 47.7, x: 134, y: 89, click: true }]}
          steps={[{ at: 48.56, text: 'Open a new email or a reply', badge: 'DRAFT' }]}
        />
      </Scene>

      {/* 7 — Place 3: prompt bar + Help me write (04) */}
      <Scene t={t} index={7} pad={false}>
        <PlaceTag t={t} n={3} label="From a draft" at={50.4} />
        <Shot
          t={t}
          start={50.8}
          n="04_Gmail_Full_Describe_Message"
          top={104}
          width={1480}
          cam={[{ at: 50.8, x: 1215, y: 620, s: 1.35, dur: 0.01 }, { at: 51.6, x: 1200, y: 860, s: 2.0 }]}
          cursor={[{ at: 50.9, x: 1250, y: 700 }, { at: 55.1, x: 1103, y: 915, click: true }]}
          rings={[{ at: 52.24, until: 55.4, x: 960, y: 848, w: 490, h: 40 }, { at: 55.84, x: 1090, y: 900, w: 28, h: 30 }]}
          steps={[{ at: 52.24, text: 'Prompt bar in the compose window', badge: 'DRAFT' }, { at: 55.84, text: 'Help me write', badge: 'DRAFT' }]}
        />
      </Scene>

      {/* 8 — Skills (05) */}
      <Scene t={t} index={8} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 130, width: 620 }}>
          <div className="kit-label" style={enter(t, 57.8, { y: 14 })}>Workspace accounts</div>
          <div className="kit-h2" style={enter(t, 58.0, { y: 30 })}>
            <span className="kit-mark" style={markStyle(t, 60.56)}>Skills,</span> one @ away.
          </div>
          <div className="kit-ui" style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, ...enter(t, 62.48, { y: 16 }) }}>
            <span className="kit-tag">Workspace Studio</span>
            <span style={{ color: MUTED }}>create and enable</span>
          </div>
          <div className="kit-card kit-ui" style={{ marginTop: 34, padding: '18px 22px', fontSize: 30, display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 66.2, { y: 16 }) }}>
            <span style={{ fontWeight: 700, fontSize: 40, color: t >= 66.8 ? GREEN : '#BBB', transform: `scale(${1 + 0.35 * (prog(t, 66.8, 0.25) - prog(t, 67.1, 0.3))})` }}>@</span>
            <span style={{ color: MUTED }}>{t >= 67.84 ? 'Email triage' : 'type @ and pick'}</span>
          </div>
          <div className="kit-ui" style={{ marginTop: 44, fontSize: 22, fontWeight: 600, letterSpacing: '.1em', color: MUTED, ...enter(t, 70.04, { y: 10 }) }}>REUSABLE FOR</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
            <div className="kit-pill" style={{ alignSelf: 'flex-start', ...enter(t, 71.92, { x: -30, y: 0, easing: BACK }) }}><Icon d={I.user} size={32} /> Client communication</div>
            <div className="kit-pill" style={{ alignSelf: 'flex-start', ...enter(t, 73.44, { x: -30, y: 0, easing: BACK }) }}><Icon d={I.inbox} size={32} /> Email triage</div>
          </div>
        </div>
        <Shot
          t={t}
          start={57.68}
          n="05_Gmail_Full_Skills"
          left={760}
          top={150}
          width={1080}
          cam={[{ at: 58.6, x: 1680, y: 740, s: 2.2, dur: 1.4 }]}
          cursor={[{ at: 58.0, x: 1500, y: 600 }, { at: 66.2, x: 1560, y: 836, click: true }]}
          rings={[{ at: 66.8, until: 67.8, x: 1515, y: 818, w: 175, h: 36 }, { at: 67.84, x: 1526, y: 697, w: 318, h: 118, spot: true }]}
        />
      </Scene>

      {/* 9 — Search across the inbox (concept) */}
      <Scene t={t} index={9} pad={false}>
        {(() => {
          const pull = prog(t, 88.9, 1.2, IN_OUT);
          const cards = [
            { from: 'Program team', subject: 'Membership payment', x: 120, y: 330 },
            { from: 'Finance', subject: 'Invoice for the program', x: 1240, y: 300 },
            { from: 'Cohort lead', subject: 'Welcome to the cohort', x: 160, y: 720 },
            { from: 'Calendar', subject: 'Kickoff session', x: 1200, y: 740 },
            { from: 'Admin', subject: 'Seat reserved for you', x: 660, y: 830 },
          ];
          return (
            <>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
                <div className="kit-label" style={{ justifyContent: 'center', ...enter(t, 75.2, { y: 14 }) }}>Find information</div>
                <div className="kit-h2" style={enter(t, 75.4, { y: 30 })}>
                  Answers <span className="kit-mark" style={markStyle(t, 77.2)}>buried across conversations.</span>
                </div>
              </div>
              {cards.map((c, i) => (
                <div
                  key={c.subject}
                  style={{
                    position: 'absolute',
                    left: c.x + (660 - c.x) * pull,
                    top: c.y + (560 - c.y) * pull,
                    opacity: prog(t, 78.08 + i * 0.18, 0.5) * (1 - pull * 0.9),
                    transform: `translateY(${20 * (1 - prog(t, 78.08 + i * 0.18, 0.5))}px) scale(${1 - pull * 0.4}) rotate(${(i % 2 ? 1 : -1) * 2 * (1 - pull)}deg)`,
                  }}
                >
                  <MailRow from={c.from} subject={c.subject} w={560} />
                </div>
              ))}
              <div style={{ position: 'absolute', left: 360, top: 520, width: 1200, ...enter(t, 80.2, { y: 20, scale: 0.95 }) }}>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 30px', borderRadius: 999, background: '#EDF1F8', border: `3px solid ${t >= 88.8 ? LIME : 'transparent'}`, fontSize: 30, boxShadow: '0 18px 40px rgba(0,0,0,.10)' }}>
                  <Icon d={I.find} size={38} color="#5F6368" />
                  <span>{typed(t, 80.96, 'What is the deadline for the Leadership Mastery Program membership payment?', 3.6)}</span>
                  {t >= 80.96 && t < 84.7 && <span style={{ width: 2, height: 32, background: INK }} />}
                </div>
                <div className="kit-ui" style={{ textAlign: 'center', marginTop: 22, fontSize: 24, fontWeight: 600, color: GREEN, ...enter(t, 88.8, { y: 10 }) }}>
                  Ask right in Gmail's search bar
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 10 — AI Overview (07) */}
      <Scene t={t} index={10} pad={false}>
        <Shot
          t={t}
          start={90.36}
          n="07_Gmail_Full_AI_Overview"
          top={104}
          width={1480}
          cam={[{ at: 90.36, x: 700, y: 210, s: 1.6, dur: 0.01 }]}
          rings={[{ at: 91.04, x: 300, y: 165, w: 830, h: 110 }]}
          steps={[{ at: 91.04, text: 'An AI Overview above your results', badge: 'SEARCH' }]}
        />
      </Scene>

      {/* 11 — Check the source (08) + verdict */}
      <Scene t={t} index={11} pad={false}>
        <Shot
          t={t}
          start={94.5}
          n="08_Gmail_Full_Overview_Source"
          top={104}
          width={1480}
          cam={[{ at: 94.5, x: 900, y: 210, s: 1.4, dur: 0.01 }]}
          cursor={[{ at: 94.5, x: 600, y: 300, dur: 0.3 }, { at: 94.6, x: 362, y: 262, click: true, dur: 0.4 }]}
          rings={[{ at: 95.0, x: 1180, y: 168, w: 286, h: 90 }]}
          steps={[{ at: 94.64, text: 'Check it against the original email', badge: 'SEARCH' }]}
        />
        <Callout t={t} at={95.2} tone="lime" style={{ left: 560, top: 560, width: 800, fontSize: 26 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Check size={40} />
            <div>
              <b>No date in the email, so none given.</b>
              <div style={{ color: GREEN, fontSize: 22, marginTop: 4 }}>The source only says "[specific date]".</div>
            </div>
          </div>
        </Callout>
      </Scene>

      {/* 12 — Demo intro */}
      <Scene t={t} index={12}>
        <DemoRail t={t} active={-1} at={97.6} />
        <div className="kit-label" style={enter(t, 96.7, { y: 14 })}>Demo</div>
        <div className="kit-h1" style={enter(t, 96.9, { y: 34 })}>
          See it <span className="kit-mark" style={markStyle(t, 98.0)}>in action.</span>
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 97.8, { y: 14 }) }}>From a long thread to a reply you can send.</p>
      </Scene>

      {/* 13 — Demo 1: open + Summarize (09) */}
      <Scene t={t} index={13} pad={false}>
        <DemoRail t={t} active={0} />
        <Shot
          t={t}
          start={98.7}
          n="09_Gmail_Full_Thread"
          {...DEMO_WIN}
          cam={[{ at: 98.7, x: 880, y: 470, s: 1.15, dur: 0.01 }, { at: 100.6, x: 700, y: 300, s: 1.5 }]}
          cursor={[{ at: 98.8, x: 900, y: 600 }, { at: 101.2, x: 450, y: 188, click: true }]}
          rings={[{ at: 102.0, x: 356, y: 166, w: 190, h: 44 }]}
          steps={[{ at: 98.8, text: 'A long back-and-forth thread', badge: 'DEMO' }]}
        />
      </Scene>

      {/* 14 — Demo 1: quick overview (10) */}
      <Scene t={t} index={14} pad={false}>
        <DemoRail t={t} active={0} />
        <Shot
          t={t}
          start={102.4}
          n="10_Gmail_Full_Quick_Summary"
          {...DEMO_WIN}
          cam={[{ at: 102.4, x: 700, y: 300, s: 1.5, dur: 0.01 }]}
          rings={[{ at: 102.6, x: 356, y: 166, w: 1100, h: 118 }]}
          steps={[{ at: 103.68, text: 'A quick overview', badge: 'STEP 1' }]}
        />
      </Scene>

      {/* 15 — Demo 2: table prompt (11) */}
      <Scene t={t} index={15} pad={false}>
        <DemoRail t={t} active={1} />
        <Shot
          t={t}
          start={105.36}
          n="11_Gmail_Full_Table_Prompt"
          {...DEMO_WIN}
          cam={[{ at: 107.6, x: 1685, y: 760, s: 2.0 }]}
          rings={[{ at: 110.0, x: 1515, y: 730, w: 340, h: 165, spot: true }]}
          steps={[{ at: 106.56, text: 'I want something I can act on', badge: 'STEP 2' }, { at: 110.0, text: 'Decisions, questions, owners, due dates', badge: 'STEP 2' }]}
        />
      </Scene>

      {/* 16 — Demo 2: table result (12) */}
      <Scene t={t} index={16} pad={false}>
        <DemoRail t={t} active={1} />
        <Shot
          t={t}
          start={116.9}
          n="12_Gmail_Full_Table_Result"
          {...DEMO_WIN}
          cam={[{ at: 116.9, x: 1685, y: 760, s: 2.0, dur: 0.01 }, { at: 117.3, x: 1685, y: 540, s: 1.55, dur: 1.2 }]}
          rings={[{ at: 118.4, x: 1515, y: 280, w: 340, h: 525, spot: true }]}
          steps={[{ at: 117.28, text: 'Flag anything that needs me today', badge: 'STEP 2' }]}
        />
      </Scene>

      {/* 17 — Demo 2: the table, rebuilt (blanks stay blank) */}
      <Scene t={t} index={17} pad={false}>
        <DemoRail t={t} active={1} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 150 }}>
          <div className="kit-h3" style={enter(t, 120.0, { y: 16 })}>
            Unspecified? <span className="kit-mark" style={markStyle(t, 123.24)}>Left blank,</span> not guessed.
          </div>
          <div className="kit-card kit-ui" style={{ marginTop: 34, overflow: 'hidden', ...enter(t, 120.1, { y: 24 }) }}>
            {[
              ['Decision made', 'Open questions', 'Owner', 'Due'],
              ['Attend lunch, stay for the pitches', '', 'Daan', 'Sep 23'],
              ['Skip lunch, join the pitches', '', 'Jen', 'Sep 23'],
              ['Arrive around 1 PM for the pitches', '', 'Claire', 'Sep 23'],
              ['Declined: 2 PM conflict', '', 'Colleague', ''],
              ['Visitor registration confirmed', '', 'Host team', 'Sep 23'],
            ].map((row, r) => (
              <div key={r} style={{ display: 'grid', gridTemplateColumns: '2.2fr 1.4fr 1fr 0.8fr', borderTop: r ? `2px solid ${LINE}` : 'none', background: r === 0 ? '#F6F7F4' : '#fff', ...(r ? enter(t, 120.4 + r * 0.3, { x: -20, y: 0, dur: 0.45 }) : {}) }}>
                {row.map((cell, c) => {
                  const blank = r > 0 && cell === '';
                  const lit = blank && t >= 122.8;
                  return (
                    <div key={c} style={{ padding: r === 0 ? '16px 22px' : '18px 22px', fontSize: r === 0 ? 20 : 24, fontWeight: r === 0 ? 700 : 400, letterSpacing: r === 0 ? '.06em' : 0, textTransform: r === 0 ? 'uppercase' : 'none', color: r === 0 ? MUTED : INK, borderLeft: c ? `2px solid ${LINE}` : 'none', background: lit ? '#FBFDF5' : undefined }}>
                      {blank ? (
                        <span style={{ display: 'inline-block', width: '80%', height: 28, borderRadius: 8, border: `2px dashed ${lit ? LIME : '#D5D5D5'}`, verticalAlign: 'middle' }} />
                      ) : (
                        cell
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="kit-ui" style={{ marginTop: 18, fontSize: 20, color: MUTED, ...enter(t, 121.0, { y: 8 }) }}>Rebuilt from Gemini's table in the side panel.</div>
        </div>
      </Scene>

      {/* 18 — Demo 3: reply prompt (13) */}
      <Scene t={t} index={18} pad={false}>
        <DemoRail t={t} active={2} />
        <Shot
          t={t}
          start={124.4}
          n="13_Gmail_Full_Reply_Prompt"
          {...DEMO_WIN}
          cam={[{ at: 124.4, x: 1000, y: 700, s: 1.2, dur: 0.01 }, { at: 130.9, x: 1685, y: 780, s: 2.0 }]}
          cursor={[{ at: 124.6, x: 800, y: 700 }, { at: 125.7, x: 400, y: 913, click: true }]}
          rings={[{ at: 126.48, until: 130.6, x: 356, y: 895, w: 95, h: 38 }, { at: 133.4, x: 1515, y: 775, w: 340, h: 80, spot: true }]}
          steps={[{ at: 126.48, text: 'Prompt bar, Help me write, or the side panel', badge: 'STEP 3' }, { at: 134.76, text: 'Concise, decisive, yet friendly', badge: 'STEP 3' }]}
        />
      </Scene>

      {/* 19 — Demo 3: draft (14) */}
      <Scene t={t} index={19} pad={false}>
        <DemoRail t={t} active={2} />
        <Shot
          t={t}
          start={138.6}
          n="14_Gmail_Full_Reply_Result"
          {...DEMO_WIN}
          cam={[{ at: 138.6, x: 1685, y: 470, s: 1.55, dur: 0.8 }]}
          rings={[{ at: 139.4, x: 1508, y: 270, w: 350, h: 470, spot: true }]}
          steps={[{ at: 138.8, text: 'Commit, flag, propose next steps', badge: 'STEP 3' }]}
        />
      </Scene>

      {/* 20 — Demo 4: refine prompt (15) */}
      <Scene t={t} index={20} pad={false}>
        <DemoRail t={t} active={3} />
        <Shot
          t={t}
          start={142.46}
          n="15_Gmail_Full_Tone_Prompt"
          {...DEMO_WIN}
          cam={[{ at: 142.46, x: 1685, y: 470, s: 1.55, dur: 0.01 }, { at: 143.6, x: 1685, y: 760, s: 2.0 }]}
          rings={[{ at: 144.64, x: 1515, y: 815, w: 340, h: 45, spot: true }]}
          steps={[{ at: 144.64, text: 'Make it more conversational', badge: 'STEP 4' }, { at: 147.04, text: 'Or: mention the Friday deadline', badge: 'STEP 4' }]}
        />
      </Scene>

      {/* 21 — Demo 4: editing options (concept) */}
      <Scene t={t} index={21} pad={false}>
        <DemoRail t={t} active={3} />
        {(() => {
          const formal = prog(t, 150.96, 0.6, IN_OUT);
          const short = prog(t, 152.08, 0.6, IN_OUT);
          const tone = prog(t, 152.88, 0.6, IN_OUT);
          const lines = [1, 0.92, 0.97, 0.7, 0.88, 0.6];
          const shown = Math.round(lines.length - short * 3);
          return (
            <div style={{ position: 'absolute', left: 180, right: 180, top: 170, display: 'flex', gap: 70, alignItems: 'center' }}>
              <div className="kit-card" style={{ width: 760, height: 560, padding: '36px 40px', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...enter(t, 149.0, { y: 24 }) }}>
                <div className="kit-ui" style={{ fontSize: 22, fontWeight: 700, color: MUTED, letterSpacing: '.08em' }}>YOUR DRAFT</div>
                <div className="kit-ui" style={{ fontSize: 30, marginTop: 22, fontFamily: formal > 0.5 ? 'IBM Plex Serif' : 'Public Sans' }}>{formal > 0.5 ? 'Dear all,' : 'Hi all!'}</div>
                <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {lines.slice(0, shown).map((w, i) => (
                    <div key={i} style={{ height: 16, borderRadius: 8, width: `${w * 100}%`, background: tone > 0.5 ? (i % 2 ? '#CFE8B0' : LIME_SOFT) : '#E3E6EA' }} />
                  ))}
                </div>
                {t >= 149.0 && (
                  <div className="kit-tag" style={{ position: 'absolute', right: 30, top: 30 }}>
                    {tone > 0.5 ? 'Tone adjusted' : short > 0.5 ? 'Shorter' : formal > 0.5 ? 'Formal' : 'Conversational'}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="kit-label" style={enter(t, 149.2, { y: 10 })}>Editing options</div>
                {[
                  ['Formalize', 150.96, formal],
                  ['Shorten', 152.08, short],
                  ['Adjust the tone', 152.88, tone],
                ].map(([s, at, p]) => (
                  <div key={s as string} className="kit-pill" style={{ fontSize: 34, padding: '20px 34px', background: (p as number) > 0.3 ? LIME_SOFT : '#fff', borderColor: (p as number) > 0.3 ? GREEN : LINE, ...enter(t, (at as number) - 0.5, { x: 30, y: 0 }) }}>
                    <Icon d={I.pen} size={34} /> {s as string}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 22 — Demo 5: check before sending */}
      <Scene t={t} index={22} pad={false}>
        <DemoRail t={t} active={4} />
        <Shot
          t={t}
          start={153.81}
          n="14_Gmail_Full_Reply_Result"
          left={80}
          top={130}
          width={1060}
          cam={[{ at: 153.81, x: 1685, y: 520, s: 2.4, dur: 0.8 }]}
          rings={[{ at: 155.2, x: 1535, y: 495, w: 322, h: 115, spot: true }]}
        />
        <div style={{ position: 'absolute', left: 1210, top: 190, width: 640 }}>
          <div className="kit-label" style={enter(t, 154.9, { y: 12 })}>Before you send</div>
          <div className="kit-h3" style={enter(t, 155.0, { y: 16 })}>Does it match what you agreed?</div>
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              ['Dates', 156.72],
              ['Commitments', 157.44],
              ['Next steps', 158.4],
            ].map(([s, at]) => (
              <div key={s as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '20px 26px', fontSize: 32, fontWeight: 600, borderColor: t >= (at as number) + 0.4 ? GREEN : LINE, ...enter(t, at as number, { x: 30, y: 0 }) }}>
                <div style={{ ...enter(t, (at as number) + 0.4, { scale: 0.2, y: 0, easing: BACK, dur: 0.4 }) }}><Check size={40} /></div>
                {s as string}
              </div>
            ))}
          </div>
          <div className="kit-ui" style={{ marginTop: 28, fontSize: 22, color: MUTED, ...enter(t, 159.5, { y: 8 }) }}>Fill in any placeholder Gemini left for you.</div>
        </div>
      </Scene>

      {/* 23 — The toggle tax */}
      <Scene t={t} index={23} pad={false}>
        {(() => {
          const settle = prog(t, 165.4, 1.0, IN_OUT);
          const flick = Math.floor(Math.max(0, t - 161.6) / 0.55) % 3;
          const apps = [
            { name: 'Chat app', x: 1180, y: 200, r: 4 },
            { name: 'Notes', x: 1260, y: 560, r: -3 },
            { name: 'Browser tab', x: 960, y: 700, r: 2 },
          ];
          return (
            <>
              <div style={{ position: 'absolute', left: 80, top: 130, width: 700 }}>
                <div className="kit-label" style={enter(t, 161.3, { y: 14 })}>Tricky topics</div>
                <div className="kit-h2" style={enter(t, 161.5, { y: 30 })}>
                  Counsel inside your email. <span className="kit-mark" style={markStyle(t, 167.52)}>No toggle tax.</span>
                </div>
                <div className="kit-ui" style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: RED, fontWeight: 600, opacity: 1 - settle, ...enter(t, 162.2, { y: 10 }) }}>
                  <Cross size={34} /> Copy, switch, paste, switch back
                </div>
                <div className="kit-ui" style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: GREEN, fontWeight: 600, ...enter(t, 165.6, { y: 10 }) }}>
                  <Check size={34} /> Ask where the email already is
                </div>
              </div>
              {apps.map((a, i) => (
                <div
                  key={a.name}
                  className="kit-card kit-ui"
                  style={{
                    position: 'absolute',
                    left: a.x + settle * 500,
                    top: a.y,
                    width: 420,
                    height: 260,
                    transform: `rotate(${a.r}deg) scale(${0.8 + 0.2 * prog(t, 161.6 + i * 0.2, 0.7)})`,
                    opacity: prog(t, 161.6 + i * 0.2, 0.7) * (1 - settle),
                    zIndex: flick === i ? 4 : 2,
                    boxShadow: flick === i ? '0 24px 50px rgba(0,0,0,.18)' : '0 8px 20px rgba(0,0,0,.06)',
                    borderColor: flick === i ? RED : LINE,
                  }}
                >
                  <div style={{ height: 40, background: '#F4F4F2', borderRadius: '20px 20px 0 0', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 18, fontWeight: 600, color: MUTED }}>{a.name}</div>
                  {[0.8, 0.6, 0.7].map((w, k) => <div key={k} style={{ height: 12, borderRadius: 6, width: `${w * 80}%`, background: '#E8E8E4', margin: '18px 20px 0' }} />)}
                </div>
              ))}
              <div className="kit-card" style={{ position: 'absolute', left: 860 - settle * 40, top: 300 - settle * 60, width: 760 + settle * 220, height: 470 + settle * 120, zIndex: 3, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.10)', ...enter(t, 161.4, { y: 20 }) }}>
                <div className="kit-ui" style={{ height: 52, background: '#F6F8FC', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', fontSize: 20, fontWeight: 600 }}>
                  <Icon d={I.mail} size={28} color={RED} /> Inbox
                </div>
                <div style={{ display: 'flex', height: '100%' }}>
                  <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="kit-ui" style={{ fontSize: 24, fontWeight: 700 }}>Membership payment</div>
                    {[1, 0.9, 0.95, 0.7, 0.85].map((w, k) => <div key={k} style={{ height: 12, borderRadius: 6, width: `${w * 100}%`, background: '#E8EAED' }} />)}
                  </div>
                  <div style={{ width: 330 * settle, borderLeft: settle > 0.05 ? `2px solid ${LINE}` : 'none', padding: settle > 0.05 ? 20 : 0, overflow: 'hidden', boxSizing: 'border-box' }}>
                    <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>
                      <GemSpark size={28} /> Gemini
                    </div>
                    <div className="kit-ui" style={{ marginTop: 18, padding: '14px 16px', borderRadius: 14, background: '#F1F4F9', fontSize: 19, whiteSpace: 'nowrap', ...enter(t, 166.2, { y: 10 }) }}>How should I handle this?</div>
                    {[0.9, 0.75, 0.85].map((w, k) => <div key={k} style={{ height: 11, borderRadius: 6, width: `${w * 100}%`, background: LIME_SOFT, marginTop: 16, ...enter(t, 166.8 + k * 0.25, { y: 0, x: -10 }) }} />)}
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 24 — The membership email (17) */}
      <Scene t={t} index={24} pad={false}>
        <Shot
          t={t}
          start={169.92}
          n="17_Gmail_Full_Membership_Email"
          top={104}
          width={1480}
          cam={[{ at: 170.0, x: 900, y: 360, s: 1.3, dur: 1.6 }]}
          rings={[{ at: 172.24, x: 350, y: 275, w: 1100, h: 32 }, { at: 172.24, x: 350, y: 386, w: 1100, h: 32 }]}
          steps={[{ at: 170.88, text: 'A request to pay a membership fee', badge: 'ADVICE' }]}
        />
        <Callout t={t} at={174.3} style={{ left: 1210, top: 620, width: 470, fontSize: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: 1 - prog(t, 175.6, 0.4) * 0.55, textDecoration: t >= 175.5 ? 'line-through' : 'none', color: t >= 175.5 ? MUTED : INK }}>
            <Icon d={I.pen} size={30} color={MUTED} /> Draft a reply straight away
          </div>
        </Callout>
        <Callout t={t} at={176.2} tone="lime" style={{ left: 1250, top: 720, width: 470, fontSize: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700 }}>
            <GemSpark size={32} /> Challenge Gemini first
          </div>
        </Callout>
      </Scene>

      {/* 25 — Negotiator prompt (18) */}
      <Scene t={t} index={25} pad={false}>
        <Shot
          t={t}
          start={177.9}
          n="18_Gmail_Full_Negotiation_Prompt"
          top={104}
          width={1480}
          cam={[{ at: 177.9, x: 1685, y: 760, s: 2.0, dur: 1.0 }]}
          rings={[{ at: 178.2, x: 1515, y: 752, w: 340, h: 98, spot: true }]}
          steps={[{ at: 178.2, text: "Let's brainstorm, as a top negotiator", badge: 'ADVICE' }, { at: 185.68, text: "Don't write an email. Propose options first.", badge: 'ADVICE' }]}
        />
      </Scene>

      {/* 26 — Options first (19) */}
      <Scene t={t} index={26} pad={false}>
        <Shot
          t={t}
          start={188.88}
          n="19_Gmail_Full_Negotiation_Options"
          top={104}
          width={1480}
          cam={[{ at: 188.88, x: 1685, y: 460, s: 1.55, dur: 0.8 }]}
          rings={[{ at: 189.76, x: 1508, y: 400, w: 350, h: 400, spot: true }]}
          steps={[{ at: 189.76, text: 'Structured advice before you draft a word', badge: 'ADVICE' }]}
        />
        <Callout t={t} at={189.9} style={{ left: 250, top: 300, width: 560 }}>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>OPTIONS, NOT A DRAFT</div>
          {['The "No-oriented" question', 'Accusation audit + labeling', '...and more'].map((o, i) => (
            <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, fontSize: 26, fontWeight: i < 2 ? 600 : 400, color: i < 2 ? INK : MUTED, ...enter(t, 190.3 + i * 0.45, { x: -14, y: 0 }) }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: i < 2 ? LIME_SOFT : '#F1F1EC', color: GREEN, display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 700 }}>{i < 2 ? i + 1 : '+'}</span>
              {o}
            </div>
          ))}
        </Callout>
      </Scene>

      {/* 27 — Beyond reading and writing (4 live tiles) */}
      <Scene t={t} index={27} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 110 }}>
          <div className="kit-label" style={enter(t, 192.6, { y: 14 })}>Beyond reading and writing</div>
          <div className="kit-h2" style={enter(t, 192.8, { y: 30 })}>Gemini also helps you…</div>
        </div>
        {(() => {
          const T = [
            { h: 'Organize your inbox', at: 195.68, x: 80, y: 340 },
            { h: 'Apply labels', at: 197.2, x: 970, y: 340 },
            { h: 'Suggest meeting times', at: 198.4, x: 80, y: 650 },
            { h: 'Personalize drafts', at: 203.52, x: 970, y: 650, note: 'Supported accounts' },
          ];
          const sort = prog(t, 196.2, 0.9, IN_OUT);
          const stamp = (k: number) => prog(t, 197.6 + k * 0.35, 0.35, BACK);
          const slots = prog(t, 199.1, 0.6);
          const flow = prog(t, 204.2, 1.2, IN_OUT);
          const rowsOrder = [2, 0, 3, 1];
          return T.map((c, i) => (
            <div key={c.h} className="kit-card" style={{ position: 'absolute', left: c.x, top: c.y, width: 870, height: 280, padding: '26px 30px', display: 'flex', gap: 30, alignItems: 'center', ...enter(t, c.at, { y: 30, easing: BACK }) }}>
              <div style={{ width: 270, flex: 'none' }}>
                <div className="kit-h3" style={{ fontSize: 36 }}>{c.h}</div>
                {c.note && <div className="kit-tag" style={{ marginTop: 14 }}>{c.note}</div>}
              </div>
              <div style={{ flex: 1, position: 'relative', height: 220 }}>
                {i === 0 &&
                  ['Urgent: contract', 'Newsletter', 'Board deck review', 'Promo'].map((s, k) => {
                    const target = rowsOrder.indexOf(k);
                    const y = (k + (target - k) * sort) * 54;
                    return (
                      <div key={s} style={{ position: 'absolute', top: y, left: 0, right: 0 }}>
                        <MailRow from={k % 2 ? 'News' : 'Team'} subject={s} w={480} hot={k === 0 && sort > 0.9} style={{ padding: '8px 14px', fontSize: 18 }} />
                      </div>
                    );
                  })}
                {i === 1 &&
                  [['Board deck review', 'Leadership'], ['Invoice March', 'Finance'], ['Cohort kickoff', 'Program']].map(([s, l], k) => (
                    <div key={s} style={{ position: 'absolute', top: k * 70, left: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <MailRow from="Team" subject={s} w={330} style={{ padding: '8px 14px', fontSize: 18 }} />
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, background: ['#E8F0FE', '#FCE8E6', LIME_SOFT][k], fontSize: 18, fontWeight: 600, opacity: stamp(k), transform: `scale(${0.4 + 0.6 * stamp(k)})` }}>
                        <Icon d={I.tag} size={20} color={INK} /> {l}
                      </div>
                    </div>
                  ))}
                {i === 2 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, height: 210 }}>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => (
                      <div key={d} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div className="kit-ui" style={{ fontSize: 16, fontWeight: 700, color: MUTED, textAlign: 'center' }}>{d}</div>
                        {[0, 1, 2, 3].map((h) => {
                          const busy = (k * 3 + h * 5) % 4 === 0;
                          const free = (k === 1 && h === 2) || (k === 3 && h === 1);
                          return <div key={h} style={{ flex: 1, borderRadius: 6, background: busy ? '#E3E6EA' : free && slots > 0.5 ? LIME : '#F7F7F5', border: free && slots > 0.5 ? `2px solid ${GREEN}` : '2px solid transparent' }} />;
                        })}
                      </div>
                    ))}
                  </div>
                )}
                {i === 3 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 210 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 600 }}><Icon d={I.mail} size={30} /> Past emails</div>
                      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 600 }}><FileIcon size={30} accent /> Drive files</div>
                    </div>
                    <svg width={90} height={120} style={{ flex: 'none' }}>
                      <path d="M0 30 C45 30 45 60 90 60 M0 90 C45 90 45 60 90 60" stroke={GREEN} strokeWidth={4} fill="none" strokeDasharray="160" strokeDashoffset={160 * (1 - flow)} />
                    </svg>
                    <div className="kit-card" style={{ flex: 1, height: 170, padding: 16, borderColor: flow > 0.9 ? GREEN : LINE }}>
                      <div className="kit-ui" style={{ fontSize: 16, fontWeight: 700, color: MUTED }}>DRAFT</div>
                      {[0.9, 0.75, 0.85].map((w, k) => <div key={k} style={{ height: 11, borderRadius: 6, width: `${w * 100}%`, marginTop: 14, background: flow > (k + 1) / 4 ? LIME_SOFT : '#EEE' }} />)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ));
        })()}
      </Scene>

      {/* 28 — That's Gemini in Gmail */}
      <Scene t={t} index={28}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, ...enter(t, 208.5, { y: 30 }) }}>
          <GemSpark size={110} spin={prog(t, 208.5, 1.6, IN_OUT) * 90} />
          <div className="kit-h1">
            That's <span className="kit-mark" style={markStyle(t, 209.68)}>Gemini in Gmail.</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 60 }}>
          {['Summarize', 'Find', 'Draft', 'Refine', 'Get counsel'].map((s, i) => (
            <div key={s} className="kit-pill" style={enter(t, 209.3 + i * 0.25, { y: 20, easing: BACK })}>{s}</div>
          ))}
        </div>
      </Scene>

      {/* 29 — Access */}
      <Scene t={t} index={29} pad={false} padStyle={{}}>
        {(() => {
          const on = prog(t, 223.12, 0.4, IN_OUT);
          const fade = 1 - prog(t, 231.4, 0.9, Easing.in(Easing.quad));
          return (
            <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
              <div style={{ position: 'absolute', left: 80, top: 110, width: 760 }}>
                <div className="kit-label" style={enter(t, 211.6, { y: 14 })}>One note on access</div>
                <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 211.8, { y: 30 }) }}>What you see depends on…</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 36 }}>
                  {[
                    ['Account type', 215.72, I.user],
                    ['Subscription', 216.84, I.card],
                    ['Language', 217.72, I.globe],
                    ['Region', 218.4, I.pin],
                  ].map(([s, at, d]) => (
                    <div key={s as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 22px', fontSize: 28, fontWeight: 600, ...enter(t, at as number, { y: 20, easing: BACK }) }}>
                      <Icon d={d as string} size={34} /> {s as string}
                    </div>
                  ))}
                </div>
                <div className="kit-card kit-ui" style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 22, padding: '22px 26px', fontSize: 27, fontWeight: 600, borderColor: on > 0.5 ? GREEN : LINE, background: on > 0.5 ? LIME_SOFT : '#fff', ...enter(t, 219.4, { y: 20 }) }}>
                  <Toggle on={on} w={84} />
                  Google Workspace smart features
                </div>
                <div className="kit-card kit-ui" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '20px 26px', fontSize: 26, ...enter(t, 227.12, { y: 20 }) }}>
                  <Icon d={I.shield} size={40} /> Your administrator may control capabilities
                </div>
              </div>
              <Shot
                t={t}
                start={211.52}
                n="20_Gmail_Full_General_Settings"
                left={900}
                top={200}
                width={940}
                cam={[{ at: 211.52, x: 900, y: 480, s: 1.2, dur: 0.01 }, { at: 220.0, x: 760, y: 500, s: 2.2, dur: 1.6 }]}
                cursor={[{ at: 220.2, x: 1100, y: 700 }, { at: 222.3, x: 765, y: 539, click: true }]}
                rings={[{ at: 222.56, x: 612, y: 425, w: 1180, h: 38 }, { at: 223.12, x: 615, y: 519, w: 300, h: 40, spot: true }]}
              />
            </div>
          );
        })()}
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const GeminiInGmail: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_GMAIL_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI IN WORKSPACE" title="Gemini in Gmail" />
    </Sequence>
    <Sequence from={GEMINI_GMAIL_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
