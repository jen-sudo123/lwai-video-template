import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  AppWindow,
  AppWindowCam,
  AppWindowRing,
  AppWindowStep,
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
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();

// Notebooks in Gemini — custom demo composition (Lead with AI), built with src/kit.
// One clock: t = VO seconds (audio/gemini-notebooks.mp3, Daan on ElevenLabs v4, 260.6s of speech); every cue is
// the second of the word it names, from src/data/gemini-notebooks.transcript.json. A 90-frame green title card
// opens the video (the only green card); the VO and every scene start after it.
// Screenshots: gemini-notebooks/images/*.jpg, 2880x1556. Ring/camera coordinates are screenshot pixels.
// No kit cursor: the screenshots already show the recording's cursor.
//
//  #  scene                                   start   VO cue
//  0  A workspace you come back to             0.00   "A notebook in Gemini is a dedicated workspace…"
//  1  Two similar names, one synced notebook  13.20   "You'll see two similar names…"
//  2  Task changes, context stays             40.37   "What stands out…"
//  3  Meet Larry + the weekly job             54.21   "Let's see how that works by building Larry…"
//  4  01 create notebook                      69.08   "I'll open Notebooks in the Gemini sidebar…"
//  5  02 Add sources                          89.36   "Next, I'll click Add sources."
//  6  03 source options                       91.80   "Here, I can upload files…"
//  7  04 two sources                          99.65   "For this example, I'll upload two files…"
//  8  05 Notebook settings                   110.77   "Then I'll open the three-dot menu…"
//  9  06 instructions (+ live checklist)     120.93   "I'll ask it to write a leadership update…"
// 10  07 draft + check (+ checklist)         141.20   "Now I can ask for the draft…"
// 11  08 the following week (+ what changed) 167.48   "The following week, I'll reopen Larry…"
// 12  Set up once, focus on what changed     189.45   "The instructions and style example…"
// 13  02 Gemini Notebook link                196.21   "I can also open Larry in the standalone…"
// 14  09 Gemini Notebook (+ Audio Overview)  203.78   "My reference materials are already here…"
// 15  Three practical notes                  218.96   "A few practical things to keep in mind."
// 16  1 Keep sources organized               221.68   "First, keep your sources organized…"
// 17  2 Sharing is limited, for now          236.90   "Second, know the current sharing limits…"
// 18  3 Mind what you upload                 250.85   "Finally, be mindful of what you upload…"

export const GEMINI_NOTEBOOKS_DURATION_S = 262.5;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const GEMINI_NOTEBOOKS_SCENES: [number, string][] = [
  [0, "A workspace you come back to"],
  [13.2, "Two similar names"],
  [33.2, "One synced notebook"],
  [40.37, "Task changes, context stays"],
  [54.21, "Meet Larry"],
  [69.08, "Create the notebook"],
  [89.36, "Add sources"],
  [99.65, "Two sources"],
  [110.77, "Notebook settings"],
  [120.93, "Save instructions"],
  [141.2, "Draft and check"],
  [167.48, "The following week"],
  [189.45, "Set up once"],
  [196.21, "Open in Gemini Notebook"],
  [203.78, "Audio Overview"],
  [218.96, "Practical notes"],
  [221.68, "1 Organized sources"],
  [236.9, "2 Sharing limits"],
  [250.85, "3 What you upload"],
];
export const GEMINI_NOTEBOOKS_TITLE_FRAMES = 90;

const STARTS = [
  0, 13.2, 40.37, 54.21, 69.08, 89.36, 91.8, 99.65, 110.77, 120.93, 141.2, 167.48, 189.45, 196.21, 203.78, 218.96,
  221.68, 236.9, 250.85,
];
const Scene = makeScene(STARTS, 0.5);

const IMG_W = 2880;
const IMG_H = 1556;
const GEMINI = 'gemini.google.com';
const shot = (n: string) => staticFile(`gemini-notebooks/images/${n}.jpg`);
const AMBER = '#B7791F';
const AMBER_SOFT = '#FCEFD6';
const BLUE = '#2F6FEB';

// Scene-local keyframes (seconds from the scene start) → VO seconds.
const off = <T extends { at: number; until?: number }>(s: number, keys: T[]): T[] =>
  keys.map((k) => ({ ...k, at: k.at + s, ...(k.until !== undefined ? { until: k.until + s } : {}) }));

// ── Small pieces ────────────────────────────────────────────────────────────
const GeminiStar: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <defs>
      <linearGradient id="gstar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4C8DF6" />
        <stop offset="0.6" stopColor="#7B6CF0" />
        <stop offset="1" stopColor="#D96570" />
      </linearGradient>
    </defs>
    <path d="M12 0C12 6.6 17.4 12 24 12 17.4 12 12 17.4 12 24 12 17.4 6.6 12 0 12 6.6 12 12 6.6 12 0Z" fill="url(#gstar)" />
  </svg>
);

const NotebookIcon: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <rect x="4" y="2.5" width="16" height="19" rx="2.5" fill={LIME_SOFT} stroke={GREEN} strokeWidth="1.4" />
    <path d="M8 2.5v19" stroke={GREEN} strokeWidth="1.4" />
    <rect x="10.5" y="7" width="7" height="1.8" rx=".9" fill={GREEN} />
    <rect x="10.5" y="10.5" width="5" height="1.8" rx=".9" fill={LIME} />
  </svg>
);

const ChatIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M4 5h16v10H10l-4 4v-4H4z" fill="#fff" stroke={GREEN} strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="7.5" y="8.5" width="9" height="1.8" rx=".9" fill={LIME} />
  </svg>
);

const SlidersIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    {[6, 12, 18].map((y, i) => (
      <g key={y}>
        <line x1="3" y1={y} x2="21" y2={y} stroke="#B0B0A8" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={[15, 8, 13][i]} cy={y} r="2.6" fill="#fff" stroke={GREEN} strokeWidth="1.6" />
      </g>
    ))}
  </svg>
);

const LockIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" fill={GREEN} />
    <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke={GREEN} strokeWidth="2" />
  </svg>
);

// Animated audio bars
const Wave: React.FC<{ t: number; n?: number; h?: number; color?: string; live?: boolean }> = ({ t, n = 14, h = 40, color = BLUE, live = true }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: h }}>
    {Array.from({ length: n }).map((_, i) => {
      const v = live ? 0.35 + 0.65 * Math.abs(Math.sin(t * 5.2 + i * 0.9) * Math.cos(t * 2.1 + i * 0.4)) : 0.3 + 0.5 * ((i * 37) % 10) / 10;
      return <div key={i} style={{ width: 5, height: h * v, borderRadius: 3, background: color }} />;
    })}
  </div>
);

const Row: React.FC<{ icon: React.ReactNode; text: React.ReactNode; style?: React.CSSProperties; tag?: React.ReactNode }> = ({ icon, text, style, tag }) => (
  <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, padding: '14px 18px', borderRadius: 14, border: `2px solid ${LINE}`, background: '#fff', ...style }}>
    {icon}
    <span style={{ flex: 1 }}>{text}</span>
    {tag}
  </div>
);

const Bar: React.FC<{ w: number | string; c?: string; h?: number }> = ({ w, c = '#E6E6E1', h = 12 }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: c }} />
);

// Right-hand checklist line beside a screenshot
const Tick: React.FC<{ t: number; at: number; text: React.ReactNode; on?: number; small?: string }> = ({ t, at, text, on, small }) => {
  const lit = on === undefined ? true : t >= on;
  return (
    <div className="kit-ui" style={{ display: 'flex', alignItems: 'flex-start', gap: 16, fontSize: 29, lineHeight: 1.3, ...enter(t, at, { x: -24, y: 0 }) }}>
      <div style={{ marginTop: 3, transform: `scale(${0.6 + 0.4 * prog(t, at, 0.4, BACK)})` }}>
        {lit ? <Check size={32} /> : <div style={{ width: 32, height: 32, borderRadius: '50%', border: `3px solid ${LINE}` }} />}
      </div>
      <div>
        {text}
        {small && <div style={{ fontSize: 21, color: MUTED, marginTop: 4 }}>{small}</div>}
      </div>
    </div>
  );
};

// Screenshot window on the left, explanation column on the right
const SplitShot: React.FC<{
  t: number;
  start: number;
  img: string;
  title?: string;
  cam: AppWindowCam[];
  rings?: AppWindowRing[];
  children: React.ReactNode;
}> = ({ t, start, img, title = GEMINI, cam, rings = [], children }) => (
  <>
    <AppWindow t={t} start={start} src={shot(img)} imgW={IMG_W} imgH={IMG_H} title={title} left={80} top={196} width={1110} cam={off(start, cam)} rings={off(start, rings)} />
    <div style={{ position: 'absolute', left: 1280, top: 150, width: 560, bottom: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      {children}
    </div>
  </>
);

const FullShot: React.FC<{
  t: number;
  start: number;
  img: string;
  title?: string;
  cam: AppWindowCam[];
  rings?: AppWindowRing[];
  steps?: AppWindowStep[];
}> = ({ t, start, img, title = GEMINI, cam, rings = [], steps = [] }) => (
  <AppWindow t={t} start={start} src={shot(img)} imgW={IMG_W} imgH={IMG_H} title={title} cam={off(start, cam)} rings={off(start, rings)} steps={off(start, steps)} />
);

// The three practical-note topics, as a tracker
const NOTES = ['Organized sources', 'Sharing limits', 'What you upload'];
const NoteTracker: React.FC<{ t: number; active: number; at: number }> = ({ t, active, at }) => (
  <div style={{ display: 'flex', gap: 14, marginBottom: 46, ...enter(t, at, { y: -10 }) }}>
    {NOTES.map((n, i) => (
      <div key={n} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 20px 8px 8px', borderRadius: 999, fontSize: 21, fontWeight: 600, border: `2px solid ${i === active ? GREEN : LINE}`, background: i === active ? LIME_SOFT : '#fff', color: i <= active ? INK : '#A6A6A0' }}>
        <span style={{ width: 32, height: 32, borderRadius: '50%', display: 'grid', placeItems: 'center', background: i < active ? LIME : i === active ? GREEN : '#EEE', color: i <= active ? '#fff' : '#999', fontSize: 17 }}>{i + 1}</span>
        {n}
      </div>
    ))}
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // scene 1: cards part to make room for the shared notebook
  const part = prog(t, 33.2, 1.0, IN_OUT);
  // scene 2: which output the notebook is producing
  const task = t >= 52.24 ? 2 : t >= 50.24 ? 1 : 0;
  // scene 3: Larry card moves aside for the weekly updates
  const aside = prog(t, 60.6, 0.9, IN_OUT);

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-notebooks.mp3')} />}

      {/* 0 — A workspace you come back to */}
      <Scene t={t} index={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <div style={{ width: 820, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Notebooks in Gemini</div>
            <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
              A workspace for work you <span className="kit-mark" style={markStyle(t, 3.68)}>come back to.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 44, ...enter(t, 9.6, { y: 16 }) }}>
              So Gemini has the <span className="kit-mark" style={{ ...markStyle(t, 10.48), color: INK }}>context it needs</span>
              {' '}when you pick the work up again.
            </p>
          </div>
          {/* the notebook, filling up */}
          <div style={{ position: 'relative', width: 560, height: 640, flex: 'none', ...enter(t, 1.6, { scale: 0.9, y: 30 }) }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: '#FBFBF8', border: `3px solid ${GREEN}`, boxShadow: '0 30px 70px rgba(30,60,10,.14)' }} />
            <div style={{ position: 'absolute', left: 64, top: 0, bottom: 0, width: 3, background: GREEN, opacity: 0.5 }} />
            {[90, 200, 310, 420, 530].map((y) => (
              <div key={y} style={{ position: 'absolute', left: 50, top: y, width: 30, height: 14, borderRadius: 7, background: '#fff', border: `3px solid ${GREEN}` }} />
            ))}
            <div className="kit-ui" style={{ position: 'absolute', left: 110, top: 50, fontSize: 24, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>NOTEBOOK</div>
            <div style={{ position: 'absolute', left: 104, right: 40, top: 110, display: 'flex', flexDirection: 'column', gap: 22 }}>
              {[
                [<ChatIcon key="c" />, 'Your chats', 5.96],
                [<FileIcon key="f" size={34} accent />, 'Reference files', 6.84],
                [<SlidersIcon key="s" />, 'Instructions', 8.2],
              ].map(([icon, label, at]) => (
                <div key={label as string} style={enter(t, at as number, { x: -320, y: 0, dur: 0.75, easing: BACK })}>
                  <Row icon={icon} text={label} />
                </div>
              ))}
            </div>
            <div className="kit-ui" style={{ position: 'absolute', left: 104, right: 40, bottom: 50, display: 'flex', alignItems: 'center', gap: 14, padding: '18px 22px', borderRadius: 16, background: LIME_SOFT, fontSize: 27, fontWeight: 600, ...enter(t, 10.48, { scale: 0.7, y: 0, easing: BACK }) }}>
              <GeminiStar size={34} /> Context ready
              <span style={{ marginLeft: 'auto', fontSize: 21, fontWeight: 500, color: GREEN, ...enter(t, 11.92, { y: 6 }) }}>pick up anytime</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 1 — Two similar names → one synced notebook */}
      <Scene t={t} index={1}>
        <div style={{ position: 'relative', height: 160 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(t, 33.0, 0.5) }}>
            <div className="kit-label" style={enter(t, 13.4, { y: 14 })}>Two similar names</div>
            <div className="kit-h2" style={enter(t, 13.6, { dur: 0.8, y: 30 })}>Same idea, two apps.</div>
          </div>
          <div style={{ position: 'absolute', inset: 0, ...enter(t, 33.3, { y: 20 }) }}>
            <div className="kit-label">In sync</div>
            <div className="kit-h2">
              One notebook, <span className="kit-mark" style={markStyle(t, 34.48)}>synced between both.</span>
            </div>
          </div>
        </div>
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap: 120, marginTop: 60, height: 520 }}>
          {[
            {
              at: 16.24,
              icon: <GeminiStar size={46} />,
              name: 'Notebooks in Gemini',
              sub: 'Inside the Gemini app',
              subAt: 18.32,
              chips: [['Chat with your sources', 20.44], ["Gemini's other tools", 21.92]],
              lit: 37.2,
              dx: -1,
            },
            {
              at: 24.4,
              icon: <NotebookIcon size={46} />,
              name: 'Gemini Notebook',
              sub: 'The standalone app',
              subAt: 27.92,
              chips: [['Explore your sources', 29.04], ['Audio Overviews', 31.68]],
              lit: 39.44,
              dx: 1,
            },
          ].map((c, i) => {
            const glow = prog(t, c.lit, 0.4) * (1 - prog(t, c.lit + 1.6, 0.6));
            return (
              <div key={c.name} style={{ transform: `translateX(${c.dx * part * 120}px) scale(${1 - part * 0.1})`, width: 620 }}>
                <div
                  className="kit-card"
                  style={{
                    padding: '38px 40px',
                    height: 470,
                    borderColor: glow > 0.05 ? GREEN : LINE,
                    boxShadow: `0 0 0 ${10 * glow}px rgba(102,198,28,.25)`,
                    ...enter(t, c.at, { y: 40, dur: 0.8 }),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    {c.icon}
                    <div className="kit-h3" style={{ fontSize: 46 }}>{c.name}</div>
                  </div>
                  {i === 1 && (
                    <div className="kit-ui" style={{ marginTop: 18, fontSize: 24, color: MUTED, ...enter(t, 25.76, { y: 8 }) }}>
                      Formerly <span style={{ fontWeight: 700, color: INK }}>NotebookLM</span>
                    </div>
                  )}
                  <div className="kit-body" style={{ fontSize: 30, marginTop: i === 1 ? 14 : 18, color: MUTED, ...enter(t, c.subAt, { y: 10 }) }}>{c.sub}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40, opacity: 1 - part * 0.85 }}>
                    {c.chips.map(([label, at]) => (
                      <div key={label as string} className="kit-pill" style={{ alignSelf: 'flex-start', ...enter(t, at as number, { x: -20, y: 0, easing: BACK }) }}>
                        {label === 'Audio Overviews' ? <Wave t={t} n={8} h={28} /> : <Check size={30} />}
                        {label as string}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          {/* shared notebook + sync arrows */}
          <div style={{ position: 'absolute', left: '50%', marginLeft: -130, top: 120, width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, ...enter(t, 33.9, { scale: 0.6, y: 0, easing: BACK }) }}>
            <svg width={260} height={60} viewBox="0 0 260 60" style={{ overflow: 'visible' }}>
              <path d="M10 22 H250" stroke={GREEN} strokeWidth="4" strokeDasharray="12 10" strokeDashoffset={-t * 60} />
              <path d="M236 10 L252 22 L236 34" fill="none" stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
              <path d="M250 44 H10" stroke={LIME} strokeWidth="4" strokeDasharray="12 10" strokeDashoffset={t * 60} />
              <path d="M24 32 L8 44 L24 56" fill="none" stroke={LIME} strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div style={{ width: 150, height: 180, borderRadius: 22, background: LIME_SOFT, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', boxShadow: '0 20px 40px rgba(30,60,10,.15)' }}>
              <NotebookIcon size={90} />
            </div>
            <div className="kit-ui" style={{ fontSize: 24, fontWeight: 600 }}>Your notebook</div>
          </div>
        </div>
      </Scene>

      {/* 2 — The task changes, the context stays */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 40.5, { y: 14 })}>What stands out</div>
        <div className="kit-h2" style={enter(t, 40.7, { dur: 0.8, y: 30 })}>
          The task changes. <span className="kit-mark" style={markStyle(t, 45.04)}>The context stays.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 70 }}>
          <div className="kit-card" style={{ width: 560, padding: '30px 30px', background: '#FBFBF8', flex: 'none', ...enter(t, 42.16, { y: 30 }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, fontWeight: 700, letterSpacing: '.1em', color: MUTED, marginBottom: 22 }}>
              <NotebookIcon size={34} /> NOTEBOOK
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={enter(t, 45.36, { x: -20, y: 0 })}>
                <Row icon={<FileIcon size={32} accent />} text="Sources" tag={<LockIcon size={26} />} />
              </div>
              <div style={enter(t, 46.4, { x: -20, y: 0 })}>
                <Row icon={<SlidersIcon size={32} />} text="Instructions" tag={<LockIcon size={26} />} />
              </div>
              <div style={enter(t, 53.44, { x: -20, y: 0, easing: BACK })}>
                <Row icon={<FileIcon size={32} />} text="Fresh notes" style={{ borderColor: GREEN, background: LIME_SOFT }} tag={<span className="kit-tag" style={{ fontSize: 15 }}>New</span>} />
              </div>
            </div>
          </div>
          <Arrow t={t} at={47.28} w={150} />
          <div style={{ flex: 1, ...enter(t, 48.7, { y: 30 }) }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              {['Draft an update', 'Talking points', 'Next week'].map((l, i) => (
                <div key={l} className="kit-ui" style={{ padding: '10px 22px', borderRadius: 999, fontSize: 23, fontWeight: 600, border: `2px solid ${i === task ? GREEN : LINE}`, background: i === task ? LIME_SOFT : '#fff', color: i <= task ? INK : '#A6A6A0', ...enter(t, [48.96, 50.24, 52.24][i], { y: 8 }) }}>
                  {l}
                </div>
              ))}
            </div>
            <div className="kit-card" style={{ position: 'relative', height: 330, padding: '34px 38px', overflow: 'hidden' }}>
              {/* draft */}
              <div style={{ position: 'absolute', inset: '34px 38px', opacity: task === 0 ? 1 : 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700 }}>Weekly leadership update</div>
                {[['92%'], ['80%'], ['86%'], ['60%']].map(([w], i) => (
                  <div key={i} style={enter(t, 49.2 + i * 0.15, { x: -14, y: 0, dur: 0.4 })}><Bar w={w} /></div>
                ))}
              </div>
              {/* talking points */}
              <div style={{ position: 'absolute', inset: '34px 38px', opacity: task === 1 ? 1 : 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700 }}>Talking points</div>
                {['55%', '68%', '48%'].map((w, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, ...enter(t, 50.4 + i * 0.2, { x: -14, y: 0, dur: 0.4 }) }}>
                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: LIME }} />
                    <Bar w={w} h={14} />
                  </div>
                ))}
              </div>
              {/* next week */}
              <div style={{ position: 'absolute', inset: '34px 38px', opacity: task === 2 ? 1 : 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 16 }}>
                  Next week’s update <span className="kit-tag" style={{ fontSize: 15 }}>Same setup</span>
                </div>
                {['88%', '74%', '82%'].map((w, i) => (
                  <div key={i} style={enter(t, 52.5 + i * 0.15, { x: -14, y: 0, dur: 0.4 })}><Bar w={w} c={i === 1 ? LIME_SOFT : '#E6E6E1'} /></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 3 — Meet Larry, and the weekly job */}
      <Scene t={t} index={3}>
        <div style={{ position: 'relative', height: 760 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 820, transform: `translate(${(1 - aside) * 420}px, ${(1 - aside) * 120}px) scale(${1 - aside * 0.12})`, transformOrigin: '0 0' }}>
            <div className="kit-label" style={enter(t, 54.4, { y: 14 })}>Let’s build one</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 40, ...enter(t, 56.6, { scale: 0.85, y: 0, easing: BACK }) }}>
              <div style={{ width: 190, height: 190, borderRadius: '50%', background: LIME_SOFT, border: `4px solid ${GREEN}`, display: 'grid', placeItems: 'center', flex: 'none' }}>
                <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 110, color: GREEN, lineHeight: 1 }}>L</span>
              </div>
              <div>
                <div className="kit-h1" style={{ fontSize: 120 }}>Larry</div>
                <div className="kit-body kit-muted" style={{ fontSize: 30, ...enter(t, 57.52, { y: 10 }) }}>
                  A reusable assistant for <span className="kit-mark" style={{ ...markStyle(t, 58.88), color: INK }}>weekly leadership updates</span>
                </div>
              </div>
            </div>
          </div>
          {/* the weekly updates */}
          <div style={{ position: 'absolute', left: 0, top: 330, right: 0, display: 'flex', gap: 34 }}>
            {['This week', 'Next week', 'The week after'].map((wk, i) => {
              const shuffle = t >= 65.28 ? Math.floor((t - 65.28) * 2.2 + i) % 3 : i;
              const fmt = t >= 66.68;
              return (
                <div key={wk} className="kit-card" style={{ flex: 1, padding: '26px 30px', ...enter(t, 61.24 + i * 0.35, { y: 40 }) }}>
                  <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 22, color: MUTED, fontWeight: 600 }}>
                    <span>{wk}</span>
                    <span style={{ padding: '4px 12px', borderRadius: 8, background: fmt ? LIME_SOFT : '#F3F3EF', color: fmt ? GREEN : MUTED }}>To: Leadership team</span>
                  </div>
                  {['Progress', 'Risks', 'Decisions needed'].map((s, j) => (
                    <div key={s} style={{ marginTop: 20 }}>
                      <div className="kit-ui" style={{ fontSize: 23, fontWeight: 700, padding: '2px 8px', margin: '0 -8px', borderRadius: 6, background: fmt ? LIME_SOFT : 'transparent', display: 'inline-block' }}>{s}</div>
                      <div style={{ marginTop: 10 }}>
                        <Bar w={`${[78, 56, 66][(j + shuffle) % 3]}%`} c={t >= 65.28 && t < 66.68 ? AMBER_SOFT : '#E6E6E1'} />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="kit-ui" style={{ position: 'absolute', right: 0, top: 230, display: 'flex', gap: 16 }}>
            <span className="kit-pill" style={{ fontSize: 24, padding: '10px 22px', borderColor: AMBER, ...enter(t, 65.28, { y: 10, easing: BACK }) }}>The facts change</span>
            <span className="kit-pill" style={{ fontSize: 24, padding: '10px 22px', borderColor: GREEN, background: LIME_SOFT, ...enter(t, 66.68, { y: 10, easing: BACK }) }}>Audience + format stay</span>
          </div>
        </div>
      </Scene>

      {/* 4 — 01 create notebook */}
      <Scene t={t} index={4} pad={false}>
        <FullShot
          t={t}
          start={69.08}
          img="01-create-notebook"
          cam={[
            { at: 0.5, x: 420, y: 640, s: 2.0 },
            { at: 5.0, x: 1680, y: 690, s: 1.8 },
            { at: 9.8, x: 1500, y: 860, s: 1.7 },
            { at: 17.4, x: 1900, y: 700, s: 1.8 },
          ]}
          rings={[
            { at: 3.72, until: 5.4, x: 18, y: 592, w: 540, h: 64, spot: true },
            { at: 5.56, until: 9.8, x: 1010, y: 620, w: 1270, h: 110 },
            { at: 10.92, until: 17.4, x: 1020, y: 806, w: 380, h: 274, spot: true },
            { at: 18.44, x: 2284, y: 636, w: 74, h: 74, spot: true },
          ]}
          steps={[
            { at: 0.9, text: 'Notebooks in the sidebar' },
            { at: 3.72, text: 'New notebook' },
            { at: 5.56, text: 'Name it: Larry, The Weekly Leadership Update' },
            { at: 10.92, text: 'Keep "Organize your ideas" selected' },
            { at: 18.44, text: 'Create notebook' },
          ]}
        />
      </Scene>

      {/* 5 — 02 Add sources */}
      <Scene t={t} index={5} pad={false}>
        <FullShot
          t={t}
          start={89.36}
          img="02-larry-workspace"
          cam={[{ at: 0.1, x: 1700, y: 620, s: 1.6, dur: 0.8 }]}
          rings={[{ at: 1.0, x: 2206, y: 568, w: 228, h: 84, spot: true }]}
          steps={[{ at: 0.6, text: 'Add sources' }]}
        />
      </Scene>

      {/* 6 — 03 source options */}
      <Scene t={t} index={6} pad={false}>
        <FullShot
          t={t}
          start={91.8}
          img="03-add-sources"
          cam={[{ at: 0.0, x: 1440, y: 700, s: 1.7, dur: 0.01 }, { at: 0.3, x: 1100, y: 640, s: 1.9 }]}
          rings={[
            { at: 0.84, until: 3.6, x: 600, y: 422, w: 350, h: 112 },
            { at: 3.8, until: 5.2, x: 600, y: 550, w: 350, h: 112 },
            { at: 5.32, until: 6.5, x: 600, y: 678, w: 350, h: 112 },
            { at: 6.6, x: 600, y: 806, w: 350, h: 112 },
          ]}
          steps={[
            { at: 0.84, text: 'Upload files' },
            { at: 3.8, text: 'Add from Drive' },
            { at: 5.32, text: 'Add websites' },
            { at: 6.6, text: 'Copied text' },
          ]}
        />
      </Scene>

      {/* 7 — 04 two sources */}
      <Scene t={t} index={7} pad={false}>
        <SplitShot
          t={t}
          start={99.65}
          img="04-two-sources"
          cam={[{ at: 0.0, x: 1100, y: 640, s: 1.9, dur: 0.01 }, { at: 1.6, x: 1240, y: 540, s: 2.2 }]}
          rings={[
            { at: 3.63, until: 7.9, x: 1000, y: 422, w: 220, h: 224, spot: true },
            { at: 8.11, x: 1256, y: 422, w: 224, h: 224, spot: true },
          ]}
        >
          <div className="kit-label" style={{ margin: 0, ...enter(t, 100.0, { y: 10 }) }}>Two sources</div>
          {[
            ['Leadership Update', 'Last week’s update', 'Shows the tone and level of detail', 103.28, 105.28],
            ['Team Progress Update', 'This week’s team notes', 'Gives the facts for the new draft', 107.76, 109.36],
          ].map(([file, role, why, at, why2]) => (
            <div key={file as string} className="kit-card" style={{ padding: '24px 26px', borderColor: t >= (at as number) ? GREEN : LINE, ...enter(t, at as number, { x: 30, y: 0 }) }}>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 700 }}>
                <FileIcon size={36} accent /> {role as string}
              </div>
              <div className="kit-ui" style={{ fontSize: 21, color: MUTED, marginTop: 6, marginLeft: 50 }}>{file as string}</div>
              <div className="kit-ui" style={{ fontSize: 25, marginTop: 14, marginLeft: 50, ...enter(t, why2 as number, { y: 8 }) }}>{why as string}</div>
            </div>
          ))}
        </SplitShot>
      </Scene>

      {/* 8 — 05 Notebook settings */}
      <Scene t={t} index={8} pad={false}>
        <FullShot
          t={t}
          start={110.77}
          img="05-notebook-menu"
          cam={[{ at: 0.4, x: 2500, y: 260, s: 2.0 }]}
          rings={[
            { at: 1.79, until: 4.6, x: 2770, y: 32, w: 64, h: 64, spot: true },
            { at: 4.83, x: 2456, y: 134, w: 364, h: 66, spot: true },
          ]}
          steps={[
            { at: 1.79, text: 'Three-dot menu, top right' },
            { at: 4.83, text: 'Notebook settings' },
          ]}
        />
      </Scene>

      {/* 9 — 06 instructions + live checklist */}
      <Scene t={t} index={9} pad={false}>
        <SplitShot
          t={t}
          start={120.93}
          img="06-instructions"
          cam={[{ at: 0.2, x: 1440, y: 820, s: 1.7 }, { at: 1.4, x: 1440, y: 906, s: 2.15 }, { at: 17.9, x: 1660, y: 1060, s: 2.4 }]}
          rings={[
            { at: 1.6, until: 17.9, x: 968, y: 750, w: 944, h: 312 },
            { at: 18.99, x: 1752, y: 1104, w: 160, h: 80, spot: true },
          ]}
        >
          <div className="kit-label" style={{ margin: 0, ...enter(t, 121.1, { y: 10 }) }}>Saved instructions</div>
          <Tick t={t} at={124.04} text={<>Under <b>200 words</b></>} />
          <div style={enter(t, 125.92, { x: -24, y: 0 })}>
            <div className="kit-ui" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[['Progress', 127.12], ['Risks', 127.84], ['Decisions needed', 128.72]].map(([s, at]) => (
                <span key={s as string} className="kit-pill" style={{ fontSize: 24, padding: '10px 20px', borderColor: GREEN, background: LIME_SOFT, ...enter(t, at as number, { y: 10, scale: 0.7, easing: BACK }) }}>{s as string}</span>
              ))}
            </div>
          </div>
          <Tick t={t} at={131.44} text={<>Previous update = <b>style reference</b></>} />
          <Tick t={t} at={134.0} text={<>Latest notes = <b>current facts</b></>} />
          <Tick t={t} at={136.32} text={<>Flag details to <b>confirm</b></>} />
          <div className="kit-ui" style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 28px', borderRadius: 999, background: '#A8C7FA', fontSize: 28, fontWeight: 600, ...enter(t, 139.92, { scale: 0.6, y: 0, easing: BACK }) }}>
            Save <Check size={30} color={GREEN} />
          </div>
        </SplitShot>
      </Scene>

      {/* 10 — 07 draft + check */}
      <Scene t={t} index={10} pad={false}>
        <SplitShot
          t={t}
          start={141.2}
          img="07-friday-decision"
          cam={[{ at: 0.2, x: 1900, y: 260, s: 2.2 }, { at: 8.4, x: 1720, y: 700, s: 1.6 }, { at: 16.6, x: 1700, y: 960, s: 2.1 }]}
          rings={[
            { at: 1.0, until: 8.4, x: 1404, y: 144, w: 1016, h: 174 },
            { at: 12.72, until: 16.4, x: 1024, y: 568, w: 292, h: 40 },
            { at: 19.84, x: 1010, y: 920, w: 1410, h: 100, spot: true },
          ]}
        >
          <div className="kit-label" style={{ margin: 0, ...enter(t, 141.3, { y: 10 }) }}>Draft, then check</div>
          <Tick t={t} at={141.96} text={<>A <b>one-sentence</b> prompt</>} small="This week’s notes, last week’s style" />
          <Tick t={t} at={150.56} text="Follows the saved structure" />
          <Tick t={t} at={153.92} text="Draws on your sources" />
          <div style={{ height: 2, background: LINE, ...enter(t, 158.0, { y: 0 }) }} />
          <div className="kit-h3" style={{ fontSize: 36, ...enter(t, 158.0, { y: 10 }) }}>Check it against the notes</div>
          <Tick t={t} at={160.16} on={164.88} text={<>Decision stated clearly</>} small="Approve a backup reviewer" />
          <Tick t={t} at={162.08} on={166.72} text={<>Deadline right: <span className="kit-mark" style={markStyle(t, 166.72)}>Friday</span></>} />
        </SplitShot>
      </Scene>

      {/* 11 — 08 the following week + what changed */}
      <Scene t={t} index={11} pad={false}>
        <SplitShot
          t={t}
          start={167.48}
          img="08-next-week-clean"
          cam={[{ at: 0.6, x: 520, y: 680, s: 2.2 }, { at: 7.2, x: 1900, y: 260, s: 2.2 }, { at: 13.0, x: 1700, y: 560, s: 1.8 }, { at: 18.4, x: 1700, y: 780, s: 1.6 }]}
          rings={[
            { at: 2.36, until: 6.8, x: 16, y: 656, w: 544, h: 64, spot: true },
            { at: 7.56, until: 12.8, x: 1404, y: 144, w: 1016, h: 174 },
            { at: 13.96, until: 18.4, x: 1010, y: 480, w: 1370, h: 60, spot: true },
            { at: 19.08, x: 1010, y: 784, w: 770, h: 100, spot: true },
          ]}
        >
          <div className="kit-label" style={{ margin: 0, ...enter(t, 167.6, { y: 10 }) }}>The following week</div>
          <Tick t={t} at={169.84} text="Reopen Larry" />
          <Tick t={t} at={171.6} text="Sources: add the new notes" />
          <Tick t={t} at={175.04} text="New chat, ask for the next update" />
          <div className="kit-card" style={{ padding: '22px 26px', ...enter(t, 180.68, { y: 20 }) }}>
            <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED, marginBottom: 14 }}>WHAT CHANGED</div>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, flexWrap: 'wrap' }}>
              Backup reviewer
              <span style={{ padding: '4px 12px', borderRadius: 8, background: AMBER_SOFT, color: AMBER, fontWeight: 600, textDecoration: t >= 182.88 ? 'line-through' : 'none', opacity: 1 - prog(t, 182.88, 0.5) * 0.5 }}>Pending</span>
              <span style={{ padding: '4px 12px', borderRadius: 8, background: LIME_SOFT, color: GREEN, fontWeight: 700, ...enter(t, 182.88, { x: -10, y: 0, easing: BACK }) }}>Approved</span>
            </div>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, marginTop: 16, ...enter(t, 186.36, { y: 10 }) }}>
              Decisions needed
              <span style={{ fontWeight: 700, color: AMBER, textDecoration: t >= 186.72 ? 'line-through' : 'none' }}>1</span>
              <span style={{ fontWeight: 700, color: GREEN, ...enter(t, 186.72, { scale: 0.5, y: 0, easing: BACK }) }}>0</span>
            </div>
          </div>
        </SplitShot>
      </Scene>

      {/* 12 — Set up once, focus on what changed */}
      <Scene t={t} index={12}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <div style={{ width: 780, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 189.6, { y: 14 })}>Reuse Larry</div>
            <div className="kit-h2" style={enter(t, 189.7, { dur: 0.8, y: 30 })}>
              Set up once. <span className="kit-mark" style={markStyle(t, 193.52)}>Focus on what changed.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 36, ...enter(t, 194.52, { y: 14 }) }}>No explaining the task again.</p>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: '32px 32px', background: '#FBFBF8', borderColor: GREEN, ...enter(t, 189.6, { y: 30 }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 700, marginBottom: 24 }}>
              <NotebookIcon size={40} /> Larry
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={enter(t, 189.84, { x: -20, y: 0 })}><Row icon={<SlidersIcon />} text="Instructions" tag={<span className="kit-tag" style={{ fontSize: 15 }}>Saved</span>} /></div>
              <div style={enter(t, 190.32, { x: -20, y: 0 })}><Row icon={<FileIcon size={32} accent />} text="Style example" tag={<span className="kit-tag" style={{ fontSize: 15 }}>Saved</span>} /></div>
              <div style={{ position: 'relative', height: 74 }}>
                <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(t, 193.52, 0.5), transform: `translateX(${prog(t, 193.52, 0.6, IN_OUT) * 120}px)` }}>
                  <div style={enter(t, 190.8, { x: -20, y: 0 })}>
                    <Row icon={<FileIcon size={32} />} text="This week’s notes" style={{ color: MUTED }} />
                  </div>
                </div>
                <div style={{ position: 'absolute', inset: 0, ...enter(t, 193.7, { x: -120, y: 0, easing: BACK }) }}>
                  <Row icon={<FileIcon size={32} accent />} text="Next week’s notes" style={{ borderColor: GREEN, background: LIME_SOFT }} tag={<span className="kit-tag" style={{ fontSize: 15, background: '#fff' }}>What changed</span>} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 13 — 02 Gemini Notebook link */}
      <Scene t={t} index={13} pad={false}>
        <FullShot
          t={t}
          start={196.21}
          img="02-larry-workspace"
          cam={[{ at: 0.3, x: 2300, y: 220, s: 2.0 }]}
          rings={[{ at: 4.67, x: 2430, y: 34, w: 290, h: 60, spot: true }]}
          steps={[{ at: 1.39, text: 'Open Larry in Gemini Notebook' }]}
        />
      </Scene>

      {/* 14 — 09 Gemini Notebook + Audio Overview */}
      <Scene t={t} index={14} pad={false}>
        <FullShot
          t={t}
          start={203.78}
          img="09-gemini-notebook"
          title="Gemini Notebook"
          cam={[{ at: 0.2, x: 640, y: 500, s: 2.0 }, { at: 5.2, x: 1440, y: 778, s: 1.0 }, { at: 9.8, x: 2300, y: 360, s: 1.8 }]}
          rings={[
            { at: 0.54, until: 5.2, x: 30, y: 490, w: 700, h: 220, spot: true },
            { at: 10.62, x: 2788, y: 200, w: 56, h: 56, spot: true },
          ]}
          steps={[
            { at: 0.54, text: 'Same sources, already synced' },
            { at: 5.98, text: 'Explore the same information' },
            { at: 10.62, text: 'Audio Overview' },
          ]}
        />
        <div className="kit-card" style={{ position: 'absolute', left: 960, top: 330, width: 560, padding: '26px 30px', zIndex: 5, boxShadow: '0 30px 70px rgba(0,0,0,.2)', ...enter(t, 214.6, { y: 30, scale: 0.9, easing: BACK }) }}>
          <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: BLUE, display: 'grid', placeItems: 'center', flex: 'none' }}>
              <svg width="26" height="26" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 27, fontWeight: 700 }}>Audio Overview</div>
              <div style={{ fontSize: 21, color: MUTED, marginTop: 4 }}>Key developments, before the meeting</div>
            </div>
          </div>
          <div style={{ marginTop: 20 }}>
            <Wave t={t} n={40} h={46} live={t >= 215.4} />
          </div>
        </div>
      </Scene>

      {/* 15 — Three practical notes */}
      <Scene t={t} index={15}>
        <div className="kit-label" style={enter(t, 219.1, { y: 14 })}>Practical notes</div>
        <div className="kit-h2" style={enter(t, 219.2, { dur: 0.8, y: 30 })}>A few things to keep in mind.</div>
        <div style={{ display: 'flex', gap: 34, marginTop: 70 }}>
          {[
            [<FileIcon key="f" size={54} accent />, 'Keep your sources organized'],
            [<LockIcon key="l" size={54} />, 'Know the sharing limits'],
            [<Check key="c" size={54} />, 'Mind what you upload'],
          ].map(([icon, label], i) => (
            <div key={label as string} className="kit-card" style={{ flex: 1, padding: '34px 34px', ...enter(t, 219.6 + i * 0.3, { y: 40, easing: BACK }) }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {icon}
                <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 64, color: LIME, lineHeight: 1 }}>{i + 1}</span>
              </div>
              <div className="kit-h3" style={{ marginTop: 26, fontSize: 38 }}>{label as string}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 16 — 1 Keep sources organized */}
      <Scene t={t} index={16}>
        <NoteTracker t={t} active={0} at={221.8} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 640, flex: 'none' }}>
            <div className="kit-h2" style={enter(t, 221.76, { dur: 0.8, y: 30 })}>
              Keep your sources <span className="kit-mark" style={markStyle(t, 223.0)}>organized.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 34, fontSize: 30, ...enter(t, 231.04, { y: 14 }) }}>
              So Gemini can tell decisions that are <b style={{ color: AMBER }}>still open</b> from ones <b style={{ color: GREEN }}>already resolved</b>.
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div className="kit-card" style={{ padding: '24px 26px', ...enter(t, 224.56, { y: 24 }) }}>
              <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED, marginBottom: 14 }}>SOURCES</div>
              {['Team notes', 'Team notes'].map((n, i) => (
                <div key={i} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, padding: '8px 0' }}>
                  <FileIcon size={30} accent={i === 1} /> {n}
                  <span style={{ marginLeft: 'auto', padding: '4px 14px', borderRadius: 8, fontSize: 21, fontWeight: 700, background: i === 1 ? LIME_SOFT : '#F3F3EF', color: i === 1 ? GREEN : MUTED, ...enter(t, 226.96 + i * 0.4, { scale: 0.3, y: 0, easing: BACK }) }}>
                    {i === 0 ? 'Week 1' : 'Week 2 · latest'}
                  </span>
                </div>
              ))}
            </div>
            <div className="kit-card kit-ui" style={{ padding: '18px 24px', fontSize: 25, ...enter(t, 228.84, { y: 24 }) }}>
              {typed(t, 229.04, 'Draft the update from Team notes, Week 2', 1.4)}
              <span style={{ display: 'inline-block', width: 2, height: 26, background: INK, marginLeft: 2, verticalAlign: -4 }} />
            </div>
            <div style={{ display: 'flex', gap: 16, ...enter(t, 233.16, { y: 20 }) }}>
              <span className="kit-pill" style={{ fontSize: 23, padding: '10px 20px', borderColor: AMBER, background: AMBER_SOFT }}>Open decision</span>
              <span className="kit-pill" style={{ fontSize: 23, padding: '10px 20px', borderColor: GREEN, background: LIME_SOFT, ...enter(t, 235.44, { x: -10, y: 0, easing: BACK }) }}>
                <Check size={26} /> Resolved
              </span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 17 — 2 Sharing is limited, for now */}
      <Scene t={t} index={17}>
        <NoteTracker t={t} active={1} at={237.0} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 640, flex: 'none' }}>
            <div className="kit-h2" style={enter(t, 236.96, { dur: 0.8, y: 30 })}>
              Sharing is limited, <span className="kit-mark" style={markStyle(t, 240.08)}>for now.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 34, fontSize: 30, ...enter(t, 245.44, { y: 14 }) }}>
              Use Larry as your <b style={{ color: INK }}>personal</b> reusable assistant.
            </p>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: '34px 36px', ...enter(t, 238.0, { y: 30 }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, fontWeight: 700 }}>
              <NotebookIcon size={46} /> Larry
              <span className="kit-tag" style={{ marginLeft: 'auto', gap: 8, display: 'inline-flex', alignItems: 'center', ...enter(t, 242.64, { scale: 0.4, y: 0, easing: BACK }) }}>
                <LockIcon size={20} /> Private
              </span>
            </div>
            <div className="kit-ui" style={{ fontSize: 23, color: MUTED, marginTop: 10, ...enter(t, 240.68, { y: 8 }) }}>Contains Gemini chats</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 34 }}>
              <div className="kit-ui" style={{ padding: '14px 30px', borderRadius: 999, border: `2px solid ${LINE}`, fontSize: 26, fontWeight: 600, color: t >= 244.04 ? '#B5B5AE' : INK, ...enter(t, 243.52, { y: 10 }) }}>
                Share
              </div>
              <div style={enter(t, 244.04, { scale: 0.4, y: 0, easing: BACK })}><Cross size={40} /></div>
              <div style={{ display: 'flex', marginLeft: 20, opacity: 0.35, ...enter(t, 249.28, { x: 20, y: 0 }) }}>
                {['#C9D6F2', '#F2D7C9', '#D7F2C9', '#E6D2F2'].map((c, i) => (
                  <div key={c} style={{ width: 54, height: 54, borderRadius: '50%', background: c, border: '3px solid #fff', marginLeft: i ? -14 : 0 }} />
                ))}
              </div>
              <span className="kit-tag" style={{ background: AMBER_SOFT, color: AMBER, ...enter(t, 250.32, { scale: 0.4, y: 0, easing: BACK }) }}>Not yet</span>
            </div>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 27, marginTop: 34, ...enter(t, 246.92, { x: -20, y: 0 }) }}>
              <Check size={32} /> Personal reusable assistant
            </div>
          </div>
        </div>
      </Scene>

      {/* 18 — 3 Mind what you upload */}
      <Scene t={t} index={18} padStyle={{ opacity: 1 - prog(t, 261.4, 0.9, Easing.in(Easing.quad)) }}>
        <NoteTracker t={t} active={2} at={251.0} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 640, flex: 'none' }}>
            <div className="kit-h2" style={enter(t, 251.44, { dur: 0.8, y: 30 })}>
              Be mindful of <span className="kit-mark" style={markStyle(t, 253.36)}>what you upload.</span>
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 30 }}>
            <div className="kit-card" style={{ width: 250, padding: '26px 24px', textAlign: 'center', flex: 'none', ...enter(t, 254.96, { x: -30, y: 0 }) }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}><FileIcon size={80} /></div>
              <div className="kit-ui" style={{ fontSize: 23, fontWeight: 600, marginTop: 12 }}>Company information</div>
            </div>
            <Arrow t={t} at={256.0} w={110} dashed />
            <div className="kit-card" style={{ flex: 1, padding: '30px 30px', borderColor: GREEN, background: '#FBFBF8', ...enter(t, 256.4, { y: 30 }) }}>
              <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED, marginBottom: 20 }}>BEFORE YOU UPLOAD</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <Tick t={t} at={257.44} text="Your organization’s data policies" />
                <Tick t={t} at={259.32} text="What you’re allowed to share with Gemini" />
              </div>
            </div>
          </div>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const GeminiNotebooks: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_NOTEBOOKS_TITLE_FRAMES}>
      <TitleCardGreen label="GOOGLE GEMINI" title="Notebooks in Gemini" />
    </Sequence>
    <Sequence from={GEMINI_NOTEBOOKS_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
