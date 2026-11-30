import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  BACK,
  Check,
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
  enter,
  lerpKeys,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();

// Gemini Models: choosing a model and a thinking level (Lead with AI).
// Custom composition built with src/kit. Every cue is in SECONDS of the VO (audio/gemini-models.mp3,
// Daan on ElevenLabs v4, 180.48s of speech), from the Scribe word timestamps in
// src/data/gemini-models.transcript.json. A 90-frame green title card opens the video; the VO starts after it.
//
// The Gemini UI (prompt bar, model menu, Thinking level submenu) is rebuilt in code from the two reference
// screenshots (public/gemini-models/images/menu-1.png, menu-2.png) so it can animate. Its coordinates are the
// pixels of menu-2.png (1770x996).
//
//  #  scene                              start   VO cue
//  1  One model for everything?          0.00    "Most people pick one AI model…"
//  2  Two choices                        13.16   "In the Gemini app, you can make two choices…"
//  3  Hydrogen                           23.50   "Start with Gemini 4 Hydrogen…"
//  4  Neon                               38.95   "Try Gemini 4 Neon…"
//  5  Carbon                             57.00   "Consider Gemini 4 Carbon…"
//  6  Model vs thinking level            74.24   "Now, the second choice."
//  7  Same model, more thinking          84.40   "Say you're using Neon, with Medium thinking…"
//  8  Low / Medium / High                105.00  "Use Low for straightforward requests…"
//  9  Where to change it (UI walkthrough)119.30  "To change these settings in the Gemini web app…"
//  10 Before you switch models           146.60  "If an answer feels shallow…"
//  11 You own the decision               170.00  "Finally, before you act on a recommendation…"

export const GEMINI_MODELS_DURATION_S = 182.2;
export const GEMINI_MODELS_TITLE_FRAMES = 90;

const STARTS = [0, 13.16, 23.5, 38.95, 57.0, 74.24, 84.4, 105.0, 119.3, 146.6, 170.0];
const Scene = makeScene(STARTS, 0.5);

const G_INK = '#1F1F1F';
const G_MUTED = '#5F6368';
const G_PILL = '#E9EBEE';
const G_HOVER = '#EEF1F5';
const AMBER = '#B45309';

// ── Gemini UI, rebuilt from the screenshots (canvas = 1770x996, menu-2.png pixels) ──────────────────────
const CANVAS_W = 1770;
const CANVAS_H = 996;
type ModelKey = 'auto' | 'hydrogen' | 'neon' | 'carbon';
type LevelKey = 'low' | 'medium' | 'high';
const MODEL_NAME: Record<ModelKey, string> = { auto: 'Auto', hydrogen: 'Hydrogen', neon: 'Neon', carbon: 'Carbon' };
const MENU = { left: 864, top: 378, w: 436, h: 550 };
const ROWS: { key: ModelKey; title: string; sub: string; top: number; isNew?: boolean }[] = [
  { key: 'auto', title: 'Auto', sub: 'Adapts to your needs', top: 18 },
  { key: 'hydrogen', title: 'Everyday help', sub: '4 Hydrogen', top: 121 },
  { key: 'neon', title: 'Deeper analysis', sub: '4 Neon', top: 224, isNew: true },
  { key: 'carbon', title: 'Code & complex work', sub: '4 Carbon', top: 327 },
];
const SUB = { left: 1296, top: 572, w: 380, h: 340 };
const LEVELS: { key: LevelKey; title: string; sub: string; top: number }[] = [
  { key: 'low', title: 'Low', sub: 'Fast and efficient', top: 16 },
  { key: 'medium', title: 'Medium', sub: 'Balanced depth', top: 119 },
  { key: 'high', title: 'High', sub: 'Extra thorough', top: 222 },
];
// Canvas rectangles worth pointing at
const R = {
  pill: { x: 1049, y: 290, w: 252, h: 80 },
  mic: { x: 1333, y: 300, w: 50, h: 60 },
  models: { x: 872, y: 392, w: 420, h: 418 },
  thinking: { x: 872, y: 838, w: 420, h: 80 },
  sub: { x: 1304, y: 582, w: 364, h: 320 },
  row: (k: ModelKey) => {
    const r = ROWS.find((x) => x.key === k)!;
    return { x: MENU.left + 10, y: MENU.top + r.top + 2, w: MENU.w - 20, h: 96 };
  },
};

const MenuCheck: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M4.5 12.5l4.6 4.6L19.5 6.7" fill="none" stroke={G_INK} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chevron: React.FC<{ up?: boolean }> = ({ up = true }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" style={{ transform: up ? 'none' : 'rotate(180deg)' }}>
    <path d="M6 15l6-6 6 6" fill="none" stroke={G_INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const MicIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke={G_INK} strokeWidth="1.8" />
    <path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" fill="none" stroke={G_INK} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const ShieldIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24">
    <path d="M12 2.8l7 2.7v5.6c0 4.6-3 8.3-7 10.1-4-1.8-7-5.5-7-10.1V5.5z" fill="none" stroke={G_MUTED} strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="12" cy="10.5" r="2.2" fill="none" stroke={G_MUTED} strokeWidth="1.6" />
  </svg>
);

export type GeminiState = {
  model?: ModelKey; // checked row + pill label
  menu?: number; // 0..1 open
  hover?: ModelKey | 'thinking' | null;
  sub?: number; // 0..1 open
  level?: LevelKey;
  subHover?: LevelKey | null;
  checkPop?: number; // 0..1 pop on the checked row
  levelPop?: number;
  title?: boolean;
};

export const GeminiUI: React.FC<GeminiState> = ({ model = 'hydrogen', menu = 0, hover = null, sub = 0, level = 'low', subHover = null, checkPop = 1, levelPop = 1, title = true }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: CANVAS_W, height: CANVAS_H, fontFamily: 'Public Sans', color: G_INK, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 70% at 46% 58%, #C9E3FB 0%, #DCEBFB 45%, #EEF4FC 75%, #F6F8FC 100%)' }} />
    {title && <div style={{ position: 'absolute', left: 0, width: 1510, top: 92, textAlign: 'center', fontSize: 76, letterSpacing: '-0.01em' }}>Where should we start?</div>}
    {/* prompt bar */}
    <div style={{ position: 'absolute', left: 102, top: 266, width: 1320, height: 128, borderRadius: 64, background: '#fff', boxShadow: '0 6px 24px rgba(40,70,120,.10)' }}>
      <div style={{ position: 'absolute', left: 46, top: 30, fontSize: 60, lineHeight: '64px', fontWeight: 300 }}>+</div>
      <div style={{ position: 'absolute', left: 110, top: 48 }}>
        <ShieldIcon />
      </div>
      <div style={{ position: 'absolute', left: 153, top: 42, fontSize: 34, color: G_MUTED }}>Ask Gemini</div>
      <div style={{ position: 'absolute', right: 121, top: 24, height: 80, borderRadius: 40, background: G_PILL, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px 0 32px', fontSize: 32 }}>
        {MODEL_NAME[model]}
        <Chevron up={menu > 0.5} />
      </div>
      <div style={{ position: 'absolute', left: 1236, top: 44 }}>
        <MicIcon />
      </div>
    </div>
    {/* model menu */}
    {menu > 0 && (
      <div
        style={{
          position: 'absolute',
          left: MENU.left,
          top: MENU.top,
          width: MENU.w,
          height: MENU.h,
          borderRadius: 30,
          background: '#fff',
          boxShadow: '0 10px 36px rgba(40,70,120,.14)',
          opacity: menu,
          transform: `translateY(${(1 - menu) * -14}px) scale(${0.97 + 0.03 * menu})`,
          transformOrigin: '80% 0',
        }}
      >
        {ROWS.map((r) => (
          <div key={r.key} style={{ position: 'absolute', left: 10, top: r.top, width: MENU.w - 20, height: 100, borderRadius: 18, background: hover === r.key ? G_HOVER : 'transparent' }}>
            {model === r.key && (
              <div style={{ position: 'absolute', left: 36, top: 34, transform: `scale(${checkPop})` }}>
                <MenuCheck />
              </div>
            )}
            <div style={{ position: 'absolute', left: 78, top: 18, fontSize: 28, lineHeight: '34px' }}>{r.title}</div>
            <div style={{ position: 'absolute', left: 78, top: 52, fontSize: 28, lineHeight: '34px', color: G_MUTED }}>{r.sub}</div>
            {r.isNew && <div style={{ position: 'absolute', right: 20, top: 26, height: 48, padding: '0 16px', borderRadius: 24, background: G_PILL, fontSize: 27, display: 'flex', alignItems: 'center' }}>New</div>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 16, right: 16, top: 445, height: 2, background: '#E6E8EB' }} />
        <div style={{ position: 'absolute', left: 10, top: 462, width: MENU.w - 20, height: 76, borderRadius: 18, background: hover === 'thinking' ? G_HOVER : 'transparent' }}>
          <div style={{ position: 'absolute', left: 78, top: 21, fontSize: 28, lineHeight: '34px' }}>Thinking level</div>
          <svg width="22" height="22" viewBox="0 0 24 24" style={{ position: 'absolute', right: 40, top: 27 }}>
            <path d="M8 5l9 7-9 7z" fill={G_INK} />
          </svg>
        </div>
      </div>
    )}
    {/* thinking level submenu */}
    {sub > 0 && (
      <div
        style={{
          position: 'absolute',
          left: SUB.left,
          top: SUB.top,
          width: SUB.w,
          height: SUB.h,
          borderRadius: 30,
          background: '#fff',
          boxShadow: '0 10px 36px rgba(40,70,120,.14)',
          opacity: sub,
          transform: `translateX(${(1 - sub) * -16}px)`,
        }}
      >
        {LEVELS.map((l) => (
          <div key={l.key} style={{ position: 'absolute', left: 10, top: l.top, width: SUB.w - 20, height: 100, borderRadius: 18, background: subHover === l.key ? G_HOVER : 'transparent' }}>
            {level === l.key && (
              <div style={{ position: 'absolute', left: 36, top: 34, transform: `scale(${levelPop})` }}>
                <MenuCheck />
              </div>
            )}
            <div style={{ position: 'absolute', left: 77, top: 18, fontSize: 28, lineHeight: '34px' }}>{l.title}</div>
            <div style={{ position: 'absolute', left: 77, top: 52, fontSize: 28, lineHeight: '34px', color: G_MUTED }}>{l.sub}</div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ── Camera viewport onto the Gemini canvas, with cursor + lime rings ────────────────────────────────────
type CamKey = { at: number; x: number; y: number; s: number; dur?: number };
type CurKey = { at: number; x: number; y: number; click?: boolean; dur?: number };
type Ring = { at: number; until?: number; x: number; y: number; w: number; h: number; spot?: boolean };

const GeminiView: React.FC<{
  t: number;
  left: number;
  top: number;
  w: number;
  h: number;
  init: { x: number; y: number; s: number };
  cam?: CamKey[];
  cursor?: CurKey[];
  rings?: Ring[];
  ui: GeminiState;
  chrome?: boolean;
  appear?: number;
  style?: React.CSSProperties;
}> = ({ t, left, top, w, h, init, cam = [], cursor = [], rings = [], ui, chrome, appear, style }) => {
  const c = lerpKeys(t, cam, init, ['x', 'y', 's'], 1.0);
  const tx = w / 2 - c.x * c.s;
  const ty = h / 2 - c.y * c.s;
  const cur = cursor.length ? lerpKeys(t, cursor, { x: cursor[0].x, y: cursor[0].y }, ['x', 'y'], 0.8) : null;
  const curOpacity = cursor.length ? prog(t, cursor[0].at - 0.4, 0.3) : 0;
  const lastClick = cursor.filter((p) => p.click && t >= p.at + (p.dur ?? 0.8)).pop();
  const clickT = lastClick ? t - (lastClick.at + (lastClick.dur ?? 0.8)) : 99;
  const press = clickT < 0.25 ? 1 - 0.18 * Math.sin((clickT / 0.25) * Math.PI) : 1;
  const win = appear === undefined ? 1 : prog(t, appear, 0.7);
  const CH = chrome ? 40 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: w,
        height: h + CH,
        borderRadius: 22,
        overflow: 'hidden',
        background: '#fff',
        boxShadow: '0 30px 80px rgba(20,40,10,.16), 0 0 0 2px #E6E8E1',
        opacity: win,
        transform: `translateY(${(1 - win) * 30}px) scale(${0.97 + 0.03 * win})`,
        ...style,
      }}
    >
      {chrome && (
        <div style={{ height: 40, background: '#F4F5F1', borderBottom: '1px solid #E3E5DE', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9 }}>
          {['#E46B5F', '#E8BC4A', '#62BF55'].map((col) => (
            <div key={col} style={{ width: 13, height: 13, borderRadius: '50%', background: col }} />
          ))}
          <div style={{ fontFamily: 'Public Sans', marginLeft: 24, padding: '4px 18px', background: '#fff', border: '1px solid #E3E5DE', borderRadius: 8, fontSize: 16, color: MUTED }}>gemini.google.com</div>
        </div>
      )}
      <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: CANVAS_W, height: CANVAS_H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${c.s})` }}>
          <GeminiUI {...ui} />
          {rings.map((r, i) => {
            const a = prog(t, r.at, 0.45, BACK) * (r.until ? 1 - prog(t, r.until, 0.4) : 1);
            if (a <= 0) return null;
            const pad = 8 / c.s;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: r.x - pad,
                  top: r.y - pad,
                  width: r.w + pad * 2,
                  height: r.h + pad * 2,
                  borderRadius: 22,
                  border: `${4 / c.s}px solid ${LIME}`,
                  boxShadow: r.spot ? `0 0 0 4000px rgba(16,24,10,${0.35 * a})` : `0 0 0 ${8 / c.s}px rgba(102,198,28,${0.25 * a})`,
                  opacity: Math.min(1, a),
                  transform: `scale(${0.94 + 0.06 * Math.min(1, a)})`,
                }}
              />
            );
          })}
          {cur && (
            <div style={{ position: 'absolute', left: cur.x, top: cur.y, opacity: curOpacity, transform: `scale(${1 / c.s})`, transformOrigin: '0 0' }}>
              {clickT < 0.6 && (
                <div
                  style={{
                    position: 'absolute',
                    left: -36 * (0.3 + clickT * 1.6),
                    top: -36 * (0.3 + clickT * 1.6),
                    width: 72 * (0.3 + clickT * 1.6),
                    height: 72 * (0.3 + clickT * 1.6),
                    borderRadius: '50%',
                    border: `4px solid ${LIME}`,
                    opacity: 1 - clickT / 0.6,
                  }}
                />
              )}
              <svg width="40" height="40" viewBox="0 0 24 24" style={{ transform: `scale(${press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.3))' }}>
                <path d="M3 2l15.5 9.2-6.6 1.4 3.8 7.3-2.9 1.5-3.8-7.3-4.9 4.6z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Small concept pieces ────────────────────────────────────────────────────────────────────────────────
// Effort meter: `n` of 5 segments filled, each popping in from `at`
const Meter: React.FC<{ t: number; at: number; n: number; color?: string; label?: string }> = ({ t, at, n, color = LIME, label = 'Reasoning needed' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <span className="kit-ui" style={{ fontSize: 20, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: MUTED, width: 230 }}>{label}</span>
    {[0, 1, 2, 3, 4].map((i) => {
      const on = i < n ? prog(t, at + i * 0.18, 0.3, BACK) : 0;
      return <div key={i} style={{ width: 46, height: 16, borderRadius: 8, background: LINE, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: color, transform: `scaleX(${on})`, transformOrigin: '0 50%' }} />
      </div>;
    })}
  </div>
);

const Doc: React.FC<{ label: string; style?: React.CSSProperties; accent?: boolean; lines?: number }> = ({ label, style, accent, lines = 4 }) => (
  <div className="kit-card kit-ui" style={{ width: 150, height: 186, padding: 16, borderRadius: 14, position: 'relative', borderColor: accent ? LIME : LINE, ...style }}>
    <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>{label}</div>
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} style={{ height: 9, borderRadius: 5, background: '#ECEDE8', marginBottom: 11, width: `${[92, 78, 86, 60, 70, 82][i % 6]}%` }} />
    ))}
  </div>
);

const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; on?: boolean }> = ({ children, style, on }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999, background: on ? LIME_SOFT : G_PILL, border: `2px solid ${on ? LIME : 'transparent'}`, fontSize: 30, fontWeight: 500, whiteSpace: 'nowrap', ...style }}>
    {children}
  </div>
);

// Right-hand menu panel used by the three model scenes
const MenuPanel: React.FC<{ t: number; start: number; model: ModelKey; pickAt: number }> = ({ t, start, model, pickAt }) => (
  <GeminiView
    t={t}
    left={1180}
    top={70}
    w={660}
    h={850}
    init={{ x: 1100, y: 650, s: 1.15 }}
    appear={start}
    ui={{ model: t >= pickAt ? model : model === 'hydrogen' ? 'auto' : model === 'neon' ? 'hydrogen' : 'neon', menu: 1, hover: t >= pickAt - 0.6 && t < pickAt + 0.8 ? model : null, checkPop: prog(t, pickAt, 0.4, BACK), title: false }}
    rings={[{ at: pickAt + 0.1, ...R.row(model) }]}
    cursor={[
      { at: start + 0.3, x: 1150, y: 300 },
      { at: pickAt - 0.8, x: R.row(model).x + 300, y: R.row(model).y + 52, click: true },
    ]}
  />
);

const ModelHeader: React.FC<{ t: number; start: number; tag: string; name: string; nameAt: number; line: string; lineAt: number }> = ({ t, start, tag, name, nameAt, line, lineAt }) => (
  <>
    <div className="kit-label" style={enter(t, start + 0.1, { y: 14 })}>{tag}</div>
    <div className="kit-h2" style={{ fontSize: 84, ...enter(t, start + 0.3, { y: 30, dur: 0.9 }) }}>
      Gemini 4 <span className="kit-mark" style={markStyle(t, nameAt)}>{name}</span>
    </div>
    <p className="kit-body kit-muted" style={{ marginTop: 18, fontSize: 34, ...enter(t, lineAt, { y: 16 }) }}>{line}</p>
  </>
);

const LEFT_COL: React.CSSProperties = { position: 'absolute', left: 80, top: 110, width: 1020 };

// ── Body ────────────────────────────────────────────────────────────────────────────────────────────────
const GeminiModelsBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // scene 7 state: Neon · Medium → High, then Neon → Carbon
  const s7Level = t >= 96.32 ? 'High' : 'Medium';
  const s7Model = t >= 101.92 ? 'Carbon' : 'Neon';
  const flip = (at: number) => {
    const p = prog(t, at - 0.2, 0.5, IN_OUT);
    return Math.abs(Math.cos(p * Math.PI));
  };

  // scene 9 walkthrough state
  const w9Model: ModelKey = t >= 127.36 ? 'neon' : 'hydrogen';
  const w9Menu = t < 122.7 ? 0 : t < 140.2 ? prog(t, 122.7, 0.3) : 1 - prog(t, 140.2, 0.3);
  const w9Sub = t < 130.55 ? 0 : t < 135.3 ? prog(t, 130.55, 0.3) : 1 - prog(t, 135.3, 0.3);
  const w9Level: LevelKey = t >= 134.05 ? 'high' : 'medium';
  const w9Hover: GeminiState['hover'] = t >= 126.9 && t < 127.9 ? 'neon' : t >= 129.0 && t < 135.3 ? 'thinking' : t >= 136.0 && t < 140.0 ? 'auto' : null;
  const w9SubHover: LevelKey | null = t >= 131.9 && t < 132.6 ? 'low' : t >= 132.6 && t < 133.4 ? 'medium' : t >= 133.4 && t < 135.3 ? 'high' : null;
  const W9_STEPS = [
    { at: 122.08, text: 'Click the model name' },
    { at: 126.56, text: 'Choose a model' },
    { at: 128.72, text: 'Open Thinking level' },
    { at: 131.6, text: 'Pick Low, Medium, or High' },
    { at: 136.24, text: 'Or let Auto choose for everyday requests' },
  ];
  const w9Step = [...W9_STEPS].reverse().find((s) => t >= s.at);
  const w9StepIdx = w9Step ? W9_STEPS.indexOf(w9Step) : -1;

  // scene 10 ladder
  const ladder = [
    { at: 150.56, n: '1', title: 'Sharpen the prompt', body: 'Give it the material, what matters, and what to flag.' },
    { at: 163.84, n: '2', title: 'Raise the thinking level', body: 'Same model, more reasoning.' },
    { at: 168.08, n: '3', title: 'Then switch models', body: 'For especially demanding work.' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-models.mp3')} />}

      {/* 1 — One model for everything? */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Gemini</div>
        <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          One model for <span className="kit-mark" style={markStyle(t, 3.12)}>everything?</span>
        </div>
        <div style={{ display: 'flex', gap: 48, marginTop: 70 }}>
          <div className="kit-card" style={{ flex: 1, padding: '34px 40px', ...enter(t, 7.12, { y: 30 }) }}>
            <div className="kit-h3" style={{ fontSize: 40 }}>Summarize one proposal</div>
            <div style={{ display: 'flex', gap: 18, margin: '28px 0 30px', height: 186 }}>
              <Doc label="Proposal" style={enter(t, 7.9, { y: 20, scale: 0.9 })} />
            </div>
            <Meter t={t} at={8.2} n={1} />
          </div>
          <div className="kit-card" style={{ flex: 1, padding: '34px 40px', ...enter(t, 9.04, { y: 30 }), borderColor: t >= 11.44 ? LIME : LINE }}>
            <div className="kit-h3" style={{ fontSize: 40 }}>Decide which of three to fund</div>
            <div style={{ display: 'flex', gap: 18, margin: '28px 0 30px', height: 186 }}>
              {['Vendor A', 'Vendor B', 'Vendor C'].map((v, i) => (
                <Doc key={v} label={v} style={enter(t, 10.08 + i * 0.15, { y: 20, scale: 0.9, easing: BACK })} />
              ))}
            </div>
            <Meter t={t} at={10.6} n={5} />
          </div>
        </div>
        <p className="kit-body" style={{ fontSize: 40, marginTop: 40, ...enter(t, 11.2, { y: 16 }) }}>
          <span className="kit-mark" style={markStyle(t, 11.44)}>Very different jobs.</span>
        </p>
      </Scene>

      {/* 2 — Two choices */}
      <Scene t={t} index={1}>
        <div style={{ position: 'absolute', left: 80, top: 70, display: 'flex', alignItems: 'center', gap: 28 }}>
          <div className="kit-h2" style={enter(t, 13.4, { y: 24 })}>Two choices</div>
          <Chip on={t >= 18.0 && t < 20.4} style={enter(t, 18.0, { y: 0, scale: 0.6, easing: BACK })}>
            <b style={{ color: GREEN }}>1</b> Which model
          </Chip>
          <Chip on={t >= 20.56} style={enter(t, 20.56, { y: 0, scale: 0.6, easing: BACK })}>
            <b style={{ color: GREEN }}>2</b> How much reasoning
          </Chip>
        </div>
        <GeminiView
          t={t}
          left={250}
          top={200}
          w={1420}
          h={710}
          chrome
          appear={13.6}
          init={{ x: 885, y: 498, s: 0.8 }}
          cam={[{ at: 20.0, x: 1060, y: 610, s: 0.98 }]}
          ui={{ model: 'hydrogen', menu: prog(t, 17.6, 0.3), sub: prog(t, 20.5, 0.3), hover: t >= 19.9 ? 'thinking' : null }}
          cursor={[
            { at: 15.6, x: 760, y: 560 },
            { at: 16.4, x: 1180, y: 336, click: true },
            { at: 19.5, x: 1100, y: 880, dur: 0.6 },
          ]}
          rings={[
            { at: 18.0, until: 20.3, ...R.models },
            { at: 20.56, ...R.sub },
          ]}
        />
      </Scene>

      {/* 3 — Hydrogen */}
      <Scene t={t} index={2} pad={false}>
        <div style={LEFT_COL}>
          <ModelHeader t={t} start={23.5} tag="Everyday help" name="Hydrogen" nameAt={25.04} line="The task is clear. You want a quick result." lineAt={26.8} />
          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { at: 28.88, text: 'Summarize a proposal' },
              { at: 30.44, text: 'Pull action items from meeting notes' },
              { at: 32.72, text: 'Turn rough bullets into an email' },
            ].map((r) => (
              <div key={r.text} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px 28px', fontSize: 32, ...enter(t, r.at, { x: -30, y: 0 }) }}>
                <FileIcon size={34} />
                <span style={{ flex: 1 }}>{typed(t, r.at, r.text, 0.7)}</span>
                <span style={{ ...enter(t, r.at + 0.9, { y: 0, scale: 0.4, easing: BACK }) }}>
                  <Check size={36} />
                </span>
              </div>
            ))}
          </div>
          <p className="kit-body" style={{ fontSize: 38, marginTop: 40, ...enter(t, 36.72, { y: 16 }) }}>
            You know what you need. Gemini <span className="kit-mark" style={markStyle(t, 37.52)}>gets you there faster.</span>
          </p>
        </div>
        <MenuPanel t={t} start={23.6} model="hydrogen" pickAt={25.04} />
      </Scene>

      {/* 4 — Neon */}
      <Scene t={t} index={3} pad={false}>
        <div style={LEFT_COL}>
          <ModelHeader t={t} start={38.95} tag="Deeper analysis" name="Neon" nameAt={40.32} line="Three vendor proposals, before a leadership meeting." lineAt={43.92} />
          {(() => {
            const vendors = ['Vendor A', 'Vendor B', 'Vendor C'];
            const crit = [
              { name: 'Cost', vals: [5, 3, 4] },
              { name: 'Timeline', vals: [3, 5, 4] },
              { name: 'Support', vals: [4, 2, -1] },
            ];
            const notes = ['Cheapest', 'Fastest', 'Lowest risk'];
            const COLW = 220;
            return (
              <div className="kit-ui" style={{ marginTop: 40 }}>
                <div style={{ display: 'flex', marginLeft: 220 }}>
                  {vendors.map((v, i) => (
                    <div key={v} style={{ width: COLW, display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 700, ...enter(t, 44.88 + i * 0.3, { y: -14, easing: BACK }) }}>
                      <FileIcon size={30} accent={t >= 55.92 && i === 2} /> {v}
                    </div>
                  ))}
                </div>
                {crit.map((c, ri) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', height: 74, borderBottom: `2px solid ${LINE}`, ...enter(t, 50.24 + ri * 0.25, { x: -20, y: 0 }) }}>
                    <div style={{ width: 220, fontSize: 28, color: MUTED }}>{c.name}</div>
                    {c.vals.map((v, ci) =>
                      v < 0 ? (
                        <div key={ci} style={{ width: COLW, ...enter(t, 53.28, { y: 0, scale: 0.4, easing: BACK }) }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, background: '#FDEBD3', color: AMBER, fontSize: 22, fontWeight: 700 }}>⚑ Missing terms</span>
                        </div>
                      ) : (
                        <div key={ci} style={{ width: COLW, display: 'flex', gap: 7 }}>
                          {[0, 1, 2, 3, 4].map((d) => (
                            <div key={d} style={{ width: 22, height: 22, borderRadius: 11, background: d < v ? LIME : LINE, transform: `scale(${d < v ? prog(t, 50.6 + ri * 0.25 + d * 0.08, 0.3, BACK) : 1})` }} />
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                ))}
                <div style={{ display: 'flex', marginLeft: 220, marginTop: 18 }}>
                  {notes.map((n, i) => (
                    <div key={n} style={{ width: COLW, ...enter(t, 52.08 + i * 0.25, { y: 10 }) }}>
                      <span className="kit-tag" style={{ fontSize: 15 }}>{n}</span>
                    </div>
                  ))}
                </div>
                <p className="kit-body" style={{ fontSize: 34, marginTop: 34, ...enter(t, 54.0, { y: 14 }) }}>
                  Missing information could <span className="kit-mark" style={markStyle(t, 55.28)}>change the recommendation.</span>
                </p>
              </div>
            );
          })()}
        </div>
        <MenuPanel t={t} start={39.05} model="neon" pickAt={40.32} />
      </Scene>

      {/* 5 — Carbon */}
      <Scene t={t} index={4} pad={false}>
        <div style={LEFT_COL}>
          <ModelHeader t={t} start={57.0} tag="Code & complex work" name="Carbon" nameAt={58.56} line="Several steps that depend on one another." lineAt={61.52} />
          {(() => {
            const delay = prog(t, 67.8, 0.9, IN_OUT);
            const rows = [
              { name: 'Workstream A', x: 0, w: 260, shiftAt: 67.8, color: RED },
              { name: 'Staffing', x: 220, w: 220, shiftAt: 69.76, color: AMBER },
              { name: 'Cost', x: 380, w: 200, shiftAt: 70.8, color: AMBER, grow: true },
              { name: 'Deadlines', x: 540, w: 160, shiftAt: 71.36, color: AMBER },
            ];
            const SH = 110;
            return (
              <div className="kit-ui" style={{ marginTop: 36 }}>
                <div className="kit-pill" style={{ fontSize: 26, padding: '10px 22px', ...enter(t, 64.8, { y: 0, scale: 0.7, easing: BACK }) }}>
                  Stress-test the rollout plan
                </div>
                <div style={{ position: 'relative', marginTop: 30, height: 4 * 78 }}>
                  {rows.map((r, i) => {
                    const p = i === 0 ? delay : prog(t, r.shiftAt, 0.7, IN_OUT);
                    const hit = t >= r.shiftAt;
                    return (
                      <div key={r.name} style={{ position: 'absolute', top: i * 78, left: 0, right: 0, height: 60, display: 'flex', alignItems: 'center', ...enter(t, 65.76 + i * 0.2, { x: -20, y: 0 }) }}>
                        <div style={{ width: 230, fontSize: 26, color: hit ? INK : MUTED, fontWeight: hit ? 700 : 400 }}>{r.name}</div>
                        <div style={{ position: 'relative', flex: 1, height: 44, borderLeft: `2px solid ${LINE}` }}>
                          <div
                            style={{
                              position: 'absolute',
                              left: r.x + p * SH,
                              width: r.w + (r.grow ? p * 90 : 0),
                              top: 0,
                              height: 44,
                              borderRadius: 10,
                              background: hit ? (i === 0 ? '#FAD9CC' : '#FDEBD3') : LIME_SOFT,
                              border: `2px solid ${hit ? r.color : LIME}`,
                            }}
                          />
                          {i === 0 && (
                            <div style={{ position: 'absolute', left: r.x + r.w + SH + 16, top: 4, ...enter(t, 68.3, { y: 0, scale: 0.4, easing: BACK }) }}>
                              <span style={{ padding: '6px 14px', borderRadius: 999, background: RED, color: '#fff', fontSize: 20, fontWeight: 700 }}>+2 weeks</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="kit-body" style={{ fontSize: 34, marginTop: 30, ...enter(t, 72.0, { y: 14 }) }}>
                  One delay, traced <span className="kit-mark" style={markStyle(t, 72.4)}>across the whole project.</span>
                </p>
              </div>
            );
          })()}
        </div>
        <MenuPanel t={t} start={57.1} model="carbon" pickAt={58.56} />
      </Scene>

      {/* 6 — Model vs thinking level */}
      <Scene t={t} index={5}>
        <div className="kit-label" style={enter(t, 74.3, { y: 14 })}>The second choice</div>
        <div className="kit-h2" style={enter(t, 74.5, { y: 30, dur: 0.9 })}>Model vs. thinking level</div>
        <div style={{ display: 'flex', gap: 48, marginTop: 64 }}>
          <div className="kit-card" style={{ flex: 1, padding: 44, ...enter(t, 76.24, { y: 30 }) }}>
            <div className="kit-tag">Model</div>
            <div style={{ display: 'flex', gap: 16, margin: '34px 0', flexWrap: 'wrap' }}>
              {['Hydrogen', 'Neon', 'Carbon'].map((m, i) => (
                <Chip key={m} on={m === 'Neon'} style={enter(t, 76.6 + i * 0.2, { y: 0, scale: 0.6, easing: BACK })}>{m}</Chip>
              ))}
            </div>
            <p className="kit-body" style={{ fontSize: 38 }}>
              The <span className="kit-mark" style={markStyle(t, 77.12)}>AI system</span> doing the work.
            </p>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: 44, ...enter(t, 79.28, { y: 30 }) }}>
            <div className="kit-tag">Thinking level</div>
            {(() => {
              const pos = 0.5 + 0.5 * prog(t, 81.44, 0.9, IN_OUT) - 0.5 * prog(t, 82.6, 0.8, IN_OUT);
              return (
                <div className="kit-ui" style={{ margin: '44px 10px 40px', position: 'relative', height: 70 }}>
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 14, height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${LIME_SOFT}, ${LIME})` }} />
                  <div style={{ position: 'absolute', top: 0, left: `calc(${pos * 100}% - 20px)`, width: 40, height: 40, borderRadius: 20, background: '#fff', border: `4px solid ${GREEN}`, boxShadow: '0 4px 10px rgba(0,0,0,.15)' }} />
                  {['Low', 'Medium', 'High'].map((l, i) => (
                    <div key={l} style={{ position: 'absolute', top: 48, left: `${i * 50}%`, transform: `translateX(${i === 0 ? 0 : i === 1 ? -50 : -100}%)`, fontSize: 24, color: MUTED }}>{l}</div>
                  ))}
                </div>
              );
            })()}
            <p className="kit-body" style={{ fontSize: 38 }}>
              How much <span className="kit-mark" style={markStyle(t, 81.44)}>reasoning it applies.</span>
            </p>
          </div>
        </div>
      </Scene>

      {/* 7 — Same model, more thinking */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 84.5, { y: 14 })}>Example</div>
        <div className="kit-h2" style={enter(t, 84.7, { y: 30, dur: 0.9 })}>
          {t < 100.96 ? (
            <>Same model, <span className="kit-mark" style={markStyle(t, 97.52)}>more thinking.</span></>
          ) : (
            <span style={enter(t, 100.96, { y: 14, dur: 0.5 })}>
              Or a <span className="kit-mark" style={markStyle(t, 103.32)}>different model.</span>
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 70 }}>
          <div style={{ position: 'relative', width: 440, height: 300 }}>
            {['Vendor A', 'Vendor B', 'Vendor C'].map((v, i) => (
              <Doc key={v} label={v} lines={t >= 89.52 ? 6 : 4} style={{ position: 'absolute', left: i * 120, top: i * 22, ...enter(t, 87.48 + i * 0.15, { y: 20, scale: 0.9, easing: BACK }) }} />
            ))}
            <div style={{ position: 'absolute', left: 110, top: 240, ...enter(t, 89.52, { y: 0, scale: 0.5, easing: BACK }) }}>
              <span style={{ fontFamily: 'Public Sans', padding: '8px 18px', borderRadius: 999, background: '#FDEBD3', color: AMBER, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>Complex pricing terms</span>
            </div>
          </div>
          <div className="kit-card" style={{ padding: '40px 48px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 40px rgba(0,0,0,.08)', ...enter(t, 85.2, { y: 24 }) }}>
            <span className="kit-ui" style={{ fontSize: 24, color: MUTED, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase' }}>Model</span>
            <div style={{ transform: `scaleY(${flip(101.92)})` }}>
              <Chip on={t >= 94.72 && t < 100.96} style={{ fontSize: 40 }}>
                {t >= 94.72 && t < 100.96 && <span style={{ fontSize: 30 }}>🔒</span>}
                {s7Model}
              </Chip>
            </div>
            <span className="kit-ui" style={{ fontSize: 24, color: MUTED, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', marginLeft: 20 }}>Thinking</span>
            <div style={{ transform: `scaleY(${flip(96.32)})`, ...enter(t, 86.24, { y: 0, scale: 0.6, easing: BACK }) }}>
              <Chip on={t >= 96.32 && t < 100.96} style={{ fontSize: 40 }}>{s7Level}</Chip>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 60 }}>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '26px 34px', fontSize: 28, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', ...enter(t, 97.52, { y: 20 }) }}>
            <b>Neon · Medium → Neon · High</b>
            <span style={{ color: MUTED }}>same model, more thorough</span>
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '26px 34px', fontSize: 28, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', borderColor: t >= 103.32 ? LIME : LINE, ...enter(t, 101.4, { y: 20 }) }}>
            <b>Neon → Carbon</b>
            <span style={{ color: MUTED }}>you changed the model</span>
          </div>
        </div>
      </Scene>

      {/* 8 — Low / Medium / High */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 105.1, { y: 14 })}>Thinking level</div>
        <div className="kit-h2" style={enter(t, 105.3, { y: 30, dur: 0.9 })}>Match the depth to the task</div>
        <div style={{ display: 'flex', gap: 36, marginTop: 56 }}>
          {[
            { at: 105.6, name: 'Low', ui: 'Fast and efficient', use: 'Straightforward requests', n: 1 },
            { at: 108.0, name: 'Medium', ui: 'Balanced depth', use: 'A balance of speed and depth', n: 3 },
            { at: 111.28, name: 'High', ui: 'Extra thorough', use: 'Connected steps or trade-offs', n: 5 },
          ].map((c, i, all) => {
            const active = t >= c.at && (i === all.length - 1 || t < all[i + 1].at);
            return (
              <div key={c.name} className="kit-card kit-ui" style={{ flex: 1, padding: '34px 36px', borderColor: active ? LIME : LINE, boxShadow: active ? '0 16px 40px rgba(102,198,28,.18)' : 'none', ...enter(t, c.at, { y: 30 }) }}>
                <div style={{ fontSize: 48, fontFamily: 'IBM Plex Serif' }}>{c.name}</div>
                <div style={{ fontSize: 24, color: G_MUTED, marginTop: 4 }}>{c.ui}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '30px 0', height: 5 * 22 }}>
                  {Array.from({ length: c.n }).map((_, k) => (
                    <div key={k} style={{ height: 12, borderRadius: 6, background: LIME, width: `${[70, 90, 60, 84, 74][k]}%`, transform: `scaleX(${prog(t, c.at + 0.3 + k * 0.15, 0.4)})`, transformOrigin: '0 50%' }} />
                  ))}
                </div>
                <div style={{ fontSize: 30, fontWeight: 600 }}>{c.use}</div>
              </div>
            );
          })}
        </div>
        {(() => {
          const drain = prog(t, 116.32, 1.8, IN_OUT);
          return (
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 44, ...enter(t, 115.6, { y: 14 }) }}>
              <span style={{ fontSize: 28 }}>Higher levels can use more of your <b>allowance</b></span>
              <div style={{ width: 420, height: 22, borderRadius: 11, background: LINE, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${100 - drain * 55}%`, background: drain > 0.6 ? AMBER : LIME, borderRadius: 11 }} />
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 9 — Where to change it: UI walkthrough */}
      <Scene t={t} index={8} pad={false}>
        <GeminiView
          t={t}
          left={190}
          top={40}
          w={1540}
          h={810}
          chrome
          appear={119.4}
          init={{ x: 885, y: 498, s: 0.87 }}
          cam={[
            { at: 121.4, x: 1150, y: 360, s: 1.45 },
            { at: 125.9, x: 1080, y: 620, s: 1.15 },
            { at: 129.6, x: 1120, y: 680, s: 1.2 },
            { at: 135.4, x: 1080, y: 600, s: 1.15 },
            { at: 140.0, x: 885, y: 498, s: 0.87, dur: 1.2 },
          ]}
          ui={{ model: w9Model, menu: w9Menu, sub: w9Sub, level: w9Level, hover: w9Hover, subHover: w9SubHover, checkPop: t >= 127.36 ? prog(t, 127.36, 0.4, BACK) : 1, levelPop: t >= 134.05 ? prog(t, 134.05, 0.4, BACK) : 1 }}
          cursor={[
            { at: 120.3, x: 700, y: 560 },
            { at: 121.9, x: 1150, y: 336, click: true },
            { at: 126.56, x: 1060, y: 650, click: true },
            { at: 128.72, x: 1080, y: 880, dur: 0.6 },
            { at: 129.9, x: 1200, y: 882, click: true, dur: 0.65 },
            { at: 131.6, x: 1480, y: 640, dur: 0.5 },
            { at: 132.3, x: 1480, y: 744, dur: 0.4 },
            { at: 133.1, x: 1480, y: 846, click: true, dur: 0.4 },
            { at: 135.6, x: 1060, y: 440, dur: 0.7 },
            { at: 140.0, x: 1000, y: 620, dur: 0.9 },
          ]}
          rings={[
            { at: 123.52, until: 125.4, ...R.pill },
            { at: 125.6, until: 126.5, ...R.mic },
            { at: 128.72, until: 130.5, ...R.thinking },
            { at: 136.24, until: 139.9, ...R.row('auto') },
          ]}
        />
        {w9Step && t < 140.2 && (
          <div key={w9StepIdx} style={{ position: 'absolute', left: 0, right: 0, top: 910, display: 'flex', justifyContent: 'center', ...enter(t, w9Step.at, { dur: 0.45, y: 12 }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 26px 12px 14px', borderRadius: 999, background: '#fff', border: `2px solid ${LINE}`, fontSize: 28, fontWeight: 500 }}>
              <span style={{ background: LIME, color: '#fff', borderRadius: 999, padding: '4px 14px', fontSize: 18, fontWeight: 700, letterSpacing: '.1em' }}>STEP {w9StepIdx + 1}</span>
              {w9Step.text}
            </div>
          </div>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 910, display: 'flex', justifyContent: 'center', ...enter(t, 140.4, { dur: 0.5, y: 12 }) }}>
          <div className="kit-ui" style={{ padding: '12px 28px', borderRadius: 999, background: LIME_SOFT, fontSize: 28, fontWeight: 500 }}>
            What you see depends on your account and, at work, your <b>Workspace license</b>
          </div>
        </div>
      </Scene>

      {/* 10 — Before you switch models */}
      <Scene t={t} index={9} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 100, width: 760 }}>
          <div className="kit-label" style={enter(t, 146.7, { y: 14 })}>Before you switch</div>
          <div className="kit-h2" style={enter(t, 146.9, { y: 30, dur: 0.9 })}>Answer feels shallow?</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 50 }}>
            {ladder.map((s, i) => {
              const active = t >= s.at && (i === ladder.length - 1 || t < ladder[i + 1].at);
              const done = i < ladder.length - 1 && t >= ladder[i + 1].at;
              return (
                <div key={s.n} className="kit-card kit-ui" style={{ display: 'flex', gap: 24, alignItems: 'center', padding: '24px 30px', borderColor: active ? LIME : LINE, opacity: t >= s.at ? 1 : 0.35, boxShadow: active ? '0 14px 34px rgba(102,198,28,.16)' : 'none', ...enter(t, 148.48 + i * 0.25, { x: -24, y: 0 }) }}>
                  <div style={{ width: 54, height: 54, borderRadius: 27, flex: 'none', display: 'grid', placeItems: 'center', background: done ? 'transparent' : active ? LIME : LINE, color: '#fff', fontSize: 26, fontWeight: 700 }}>
                    {done ? <Check size={54} /> : s.n}
                  </div>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 700 }}>{s.title}</div>
                    <div style={{ fontSize: 24, color: MUTED, marginTop: 4 }}>{s.body}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* prompt box filling in */}
        <div style={{ position: 'absolute', left: 920, top: 150, width: 920, ...enter(t, 151.2, { y: 30 }) }}>
          <div style={{ borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(40,70,120,.14)', border: '2px solid #E4EAF3', padding: '34px 40px 28px', fontFamily: 'Public Sans' }}>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', minHeight: 64 }}>
              {['Vendor A.pdf', 'Vendor B.pdf', 'Vendor C.pdf'].map((f, i) => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 14, background: '#F1F4F9', fontSize: 23, ...enter(t, 153.12 + i * 0.2, { y: 0, scale: 0.6, easing: BACK }) }}>
                  <FileIcon size={26} accent /> {f}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 29, lineHeight: 1.5, color: G_INK, marginTop: 22, minHeight: 230 }}>
              <div>{t < 152.08 ? <span style={{ color: G_MUTED }}>Ask Gemini</span> : typed(t, 152.08, 'Compare these three proposals for our leadership meeting.', 1.0)}</div>
              <div style={{ background: t >= 154.96 && t < 156.6 ? LIME_SOFT : 'transparent', borderRadius: 6 }}>{typed(t, 154.96, 'What matters most to us: total cost, rollout speed, support.', 1.1)}</div>
              <div style={{ background: t >= 157.12 && t < 158.9 ? LIME_SOFT : 'transparent', borderRadius: 6 }}>{typed(t, 157.12, 'Flag any missing information that could change your answer.', 1.1)}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, marginTop: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 24px', borderRadius: 30, background: t >= 168.48 ? LIME_SOFT : G_PILL, fontSize: 26, transform: `scaleY(${flip(168.88)})` }}>
                {t >= 168.88 ? 'Carbon' : 'Neon'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 24px', borderRadius: 30, background: t >= 163.84 && t < 168.48 ? LIME_SOFT : G_PILL, fontSize: 26, transform: `scaleY(${flip(164.2)})` }}>
                Thinking: {t >= 164.2 ? 'High' : 'Medium'}
              </div>
            </div>
          </div>
          <p className="kit-body" style={{ fontSize: 36, marginTop: 40, ...enter(t, 158.8, { y: 14 }) }}>
            A clearer prompt <span className="kit-mark" style={markStyle(t, 159.64)}>may be enough.</span>
          </p>
        </div>
      </Scene>

      {/* 11 — You own the decision */}
      <Scene t={t} index={10} padStyle={{ opacity: 1 - prog(t, 181.2, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 170.1, { y: 14 })}>Before you act</div>
        <div className="kit-h2" style={{ fontSize: 76, ...enter(t, 170.9, { y: 30, dur: 0.9 }) }}>
          Check the <span className="kit-mark" style={markStyle(t, 173.52)}>evidence and assumptions.</span>
        </div>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 50, ...enter(t, 175.92, { y: 18 }) }}>Gemini can help you do the analysis.</p>
        <div className="kit-h1" style={{ marginTop: 40, ...enter(t, 178.4, { y: 24, dur: 0.8 }) }}>
          You still <span className="kit-mark" style={markStyle(t, 179.2)}>own the decision.</span>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const GeminiModels: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_MODELS_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI" title="Choosing a Model and Thinking Level" />
    </Sequence>
    <Sequence from={GEMINI_MODELS_TITLE_FRAMES}>
      <GeminiModelsBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
