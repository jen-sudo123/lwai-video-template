import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  Arrow,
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

// Microsoft Copilot: upload a file or image (Lead with AI demo).
// Built with the LWAI demo kit (src/kit). Every cue is in SECONDS of the VO (audio/copilot-file-upload.mp3,
// Daan on ElevenLabs v4, one take, 147.1s), from the Scribe word timestamps in
// src/data/copilot-file-upload.transcript.json. A 90-frame green title card opens the video.
//
// Media: copilot-file-upload/images/plus-menu.png (real Copilot screenshot, 1109x584) and
// handwritten-notes.jpg (1080x581). Copilot's replies, the file dialog and the phone screens are mock-ups.
//
//  #  scene                         start   VO cue
//  1  Work with what you have       0.00    "Microsoft Copilot can work with material…"
//  2  The task                      16.90   "I've been brainstorming indicators…"
//  3  Upload on desktop             28.40   "For this demo, I'm working on my computer."
//  4  Upload on phone               45.00   "If you're working from your phone…"
//  5  Ask for a transcription       65.90   "Once the image is attached…"
//  6  Compare with the original     83.40   "Then I compare the transcription…"
//  7  Build on the ideas            100.00  "Once I've checked the notes…"
//  8  Add the current matrix        112.40  "I could also attach the current version…"
//  9  What you can upload           122.20  "Copilot supports common file types…"
//  10 Check before relying on it    136.30  "Always check what Copilot picked up…"

export const COPILOT_FILE_UPLOAD_DURATION_S = 148.4;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const COPILOT_FILE_UPLOAD_SCENES: [number, string][] = [
  [0, "Work with what you have"],
  [16.9, "The task"],
  [28.4, "Upload on desktop"],
  [45.0, "Upload on phone"],
  [65.9, "Ask for a transcription"],
  [83.4, "Compare with the original"],
  [100.0, "Build on the ideas"],
  [112.4, "Add the current matrix"],
  [122.2, "What you can upload"],
  [136.3, "Check before relying on it"],
];
export const COPILOT_FILE_UPLOAD_TITLE_FRAMES = 90;

const STARTS = [0, 16.9, 28.4, 45.0, 65.9, 83.4, 100.0, 112.4, 122.2, 136.3];
const Scene = makeScene(STARTS, 0.5);

const NOTES = 'copilot-file-upload/images/handwritten-notes.jpg';
const MENU = 'copilot-file-upload/images/plus-menu.png';
const MENU_CLOSED = 'copilot-file-upload/images/plus-menu-closed.png'; // same screenshot with the dropdown painted out
const img = (p: string) => staticFile(p);

// Copilot-ish UI colours
const UI_BORDER = '#E3E3E3';
const UI_MUTED = '#707070';
const BUBBLE = '#EEF0F7';
const AMBER = '#B7791F';
const AMBER_SOFT = '#FDF1D8';

// ── Shared pieces ───────────────────────────────────────────────────────────

// Browser window with a 40px title bar; content area is width × height.
const Win: React.FC<{ t: number; start: number; left?: number; top?: number; width?: number; height?: number; title?: string; children: React.ReactNode }> = ({
  t,
  start,
  left = 180,
  top = 54,
  width = 1560,
  height = 822,
  title = 'm365.cloud.microsoft/chat',
  children,
}) => {
  const winIn = prog(t, start, 0.7);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        borderRadius: 18,
        overflow: 'hidden',
        background: '#fff',
        boxShadow: '0 30px 80px rgba(20,40,10,.18), 0 0 0 2px #E6E8E1',
        opacity: winIn,
        transform: `translateY(${(1 - winIn) * 30}px) scale(${0.97 + 0.03 * winIn})`,
      }}
    >
      <div style={{ height: 40, background: '#F4F5F1', borderBottom: '1px solid #E3E5DE', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9 }}>
        {['#E46B5F', '#E8BC4A', '#62BF55'].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c }} />
        ))}
        <div style={{ fontFamily: 'Public Sans', marginLeft: 24, padding: '4px 18px', background: '#fff', border: '1px solid #E3E5DE', borderRadius: 8, fontSize: 16, color: MUTED }}>{title}</div>
      </div>
      <div style={{ position: 'relative', width, height, overflow: 'hidden', fontFamily: 'Public Sans', color: INK }}>{children}</div>
    </div>
  );
};

const StepPill: React.FC<{ t: number; steps: { at: number; text: string }[]; top?: number }> = ({ t, steps, top = 940 }) => {
  const step = [...steps].reverse().find((s) => t >= s.at);
  if (!step) return null;
  const i = steps.indexOf(step);
  return (
    <div key={i} style={{ position: 'absolute', left: 0, width: 1920, top, display: 'flex', justifyContent: 'center', ...enter(t, step.at, { dur: 0.45, y: 12 }) }}>
      <div style={{ fontFamily: 'Public Sans', color: INK, display: 'flex', alignItems: 'center', gap: 16, padding: '12px 26px 12px 14px', borderRadius: 999, background: '#fff', border: `2px solid ${LINE}`, fontSize: 28, fontWeight: 500 }}>
        <span style={{ background: LIME, color: '#fff', borderRadius: 999, padding: '4px 14px', fontSize: 18, fontWeight: 700, letterSpacing: '.1em' }}>STEP {i + 1}</span>
        {step.text}
      </div>
    </div>
  );
};

type CurKey = { at: number; x: number; y: number; click?: boolean; dur?: number };
const Cursor: React.FC<{ t: number; keys: CurKey[]; scale?: number }> = ({ t, keys, scale = 1 }) => {
  const c = lerpKeys(t, keys, { x: keys[0].x, y: keys[0].y }, ['x', 'y'], 0.8);
  const op = prog(t, keys[0].at - 0.4, 0.3);
  const last = keys.filter((k) => k.click && t >= k.at + (k.dur ?? 0.8)).pop();
  const ct = last ? t - (last.at + (last.dur ?? 0.8)) : 99;
  const press = ct < 0.25 ? 1 - 0.18 * Math.sin((ct / 0.25) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: c.x, top: c.y, opacity: op, transform: `scale(${1 / scale})`, transformOrigin: '0 0', zIndex: 50 }}>
      {ct < 0.6 && (
        <div style={{ position: 'absolute', left: -36 * (0.3 + ct * 1.6), top: -36 * (0.3 + ct * 1.6), width: 72 * (0.3 + ct * 1.6), height: 72 * (0.3 + ct * 1.6), borderRadius: '50%', border: `4px solid ${LIME}`, opacity: 1 - ct / 0.6 }} />
      )}
      <svg width="40" height="40" viewBox="0 0 24 24" style={{ transform: `scale(${press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.3))' }}>
        <path d="M3 2l15.5 9.2-6.6 1.4 3.8 7.3-2.9 1.5-3.8-7.3-4.9 4.6z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// Lime ring that pops in at `at` (optionally out at `until`)
const Ring: React.FC<{ t: number; at: number; until?: number; x: number; y: number; w: number; h: number; color?: string; r?: number }> = ({ t, at, until, x, y, w, h, color = LIME, r = 12 }) => {
  const a = prog(t, at, 0.45, BACK) * (until ? 1 - prog(t, until, 0.4) : 1);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 8,
        top: y - 8,
        width: w + 16,
        height: h + 16,
        borderRadius: r,
        border: `4px solid ${color}`,
        boxShadow: `0 0 0 8px ${color}33`,
        opacity: Math.min(1, a),
        transform: `scale(${0.92 + 0.08 * Math.min(1, a)})`,
        pointerEvents: 'none',
      }}
    />
  );
};

// Copilot mark: two interlocking gradient ribbons, redrawn as SVG from the reference the user shared
const CopilotMark: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: 'none' }}>
    <defs>
      <linearGradient id="cpa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1AA3F0" /><stop offset=".5" stopColor="#3AAE7A" /><stop offset="1" stopColor="#F2C200" /></linearGradient>
      <linearGradient id="cpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A24DE8" /><stop offset=".5" stopColor="#EE5A8C" /><stop offset="1" stopColor="#FDA75A" /></linearGradient>
      <linearGradient id="cpc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1B3FC9" /><stop offset="1" stopColor="#2E8BE8" /></linearGradient>
      <linearGradient id="cpd" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#C8332B" /><stop offset="1" stopColor="#FF7A3D" /></linearGradient>
    </defs>
    <path d="M52 9H64C72 9 75 14 77 21L81 37H60Z" fill="url(#cpc)" />
    <path d="M48 91H36C28 91 25 86 23 79L19 63H40Z" fill="url(#cpd)" />
    <path d="M34 14H58L41 62H17Z" fill="url(#cpa)" stroke="url(#cpa)" strokeWidth="10" strokeLinejoin="round" />
    <path d="M66 38H83L66 86H42Z" fill="url(#cpb)" stroke="url(#cpb)" strokeWidth="10" strokeLinejoin="round" />
  </svg>
);

const NotesThumb: React.FC<{ w: number; h?: number; r?: number; style?: React.CSSProperties }> = ({ w, h, r = 8, style }) => (
  <Img src={img(NOTES)} style={{ width: w, height: h ?? Math.round(w * 0.6), objectFit: 'cover', borderRadius: r, display: 'block', flex: 'none', ...style }} />
);

const AttachChip: React.FC<{ name?: string; doc?: boolean; style?: React.CSSProperties; size?: number }> = ({ name = 'handwritten-notes.jpg', doc, style, size = 22 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 16px 8px 8px', borderRadius: 12, fontFamily: 'Public Sans', color: INK, border: `1.5px solid ${UI_BORDER}`, background: '#fff', fontSize: size, fontWeight: 500, ...style }}>
    {doc ? (
      <div style={{ width: size * 2, height: size * 2, borderRadius: 8, background: '#185ABD', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: size }}>W</div>
    ) : (
      <NotesThumb w={size * 2} h={size * 2} r={8} />
    )}
    {name}
  </div>
);

// Copilot chat composer (mock), in window content coordinates
const ChatComposer: React.FC<{ text: string; caret?: boolean; chips?: React.ReactNode; style?: React.CSSProperties; fontSize?: number }> = ({ text, caret, chips, style, fontSize = 24 }) => (
  <div style={{ position: 'absolute', left: 274, width: 1012, borderRadius: 34, border: `1.5px solid ${UI_BORDER}`, background: '#fff', boxShadow: '0 8px 30px rgba(0,0,0,.06)', padding: '20px 26px 16px', boxSizing: 'border-box', ...style }}>
    {chips && <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>{chips}</div>}
    <div style={{ fontSize, lineHeight: 1.45, minHeight: 36, color: text ? INK : UI_MUTED }}>
      {text || 'Message Copilot'}
      {caret && <span style={{ display: 'inline-block', width: 2, height: fontSize + 4, background: INK, marginLeft: 2, verticalAlign: -5 }} />}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14 }}>
      <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#EFEFEF', display: 'grid', placeItems: 'center', fontSize: 30, color: '#333', lineHeight: 1 }}>+</div>
      <div style={{ display: 'flex', background: '#F0F0F0', borderRadius: 12, padding: 4, fontSize: 19 }}>
        <span style={{ background: '#fff', borderRadius: 9, padding: '5px 16px', fontWeight: 600 }}>Chat</span>
        <span style={{ padding: '5px 16px', color: UI_MUTED }}>Cowork</span>
      </div>
      <div style={{ marginLeft: 'auto', width: 44, height: 44, borderRadius: '50%', background: text ? '#3B3B3B' : '#E4E4E4', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 24 }}>↑</div>
    </div>
  </div>
);

// Text with highlighted segments: [text, markAt?] pairs
const Marked: React.FC<{ t: number; parts: [string, number?][] }> = ({ t, parts }) => (
  <>
    {parts.map(([s, at], i) =>
      at === undefined ? (
        <span key={i}>{s}</span>
      ) : (
        <span key={i} className="kit-mark" style={markStyle(t, at)}>
          {s}
        </span>
      ),
    )}
  </>
);

const Dots: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ display: 'flex', gap: 8 }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: '#9A9A9A', opacity: 0.35 + 0.65 * Math.max(0, Math.sin((t * 5 - i * 0.9) % (Math.PI * 2))) }} />
    ))}
  </div>
);

// ── Phone ───────────────────────────────────────────────────────────────────
const PW = 392;
const PH = 830;
const Tap: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const p = t - at;
  if (p < -0.35 || p > 0.7) return null;
  const pre = p < 0 ? prog(t, at - 0.35, 0.3) : 1;
  const ring = p >= 0 ? p / 0.7 : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: '50%', background: 'rgba(40,40,40,.28)', opacity: pre * (1 - ring), transform: `scale(${p < 0 ? 1 : 0.85})`, zIndex: 40 }} />
      {p >= 0 && (
        <div style={{ position: 'absolute', left: x - 26 - ring * 30, top: y - 26 - ring * 30, width: 52 + ring * 60, height: 52 + ring * 60, borderRadius: '50%', border: `4px solid ${LIME}`, opacity: 1 - ring, zIndex: 40 }} />
      )}
    </>
  );
};

const PhoneHome: React.FC<{ chip?: boolean }> = ({ chip }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
    <div style={{ position: 'absolute', top: 64, left: 0, width: PW, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 600 }}>
      <CopilotMark size={30} /> Copilot
    </div>
    <div style={{ position: 'absolute', top: 330, width: PW, textAlign: 'center', fontSize: 28 }}>Hi, how can I help?</div>
    <div style={{ position: 'absolute', left: 14, right: 14, bottom: 26, borderRadius: 30, border: `1.5px solid ${UI_BORDER}`, padding: chip ? '12px 14px 12px' : '12px 14px', boxShadow: '0 6px 20px rgba(0,0,0,.06)', background: '#fff' }}>
      {chip && (
        <div style={{ marginBottom: 10 }}>
          <NotesThumb w={84} h={84} r={12} />
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#EFEFEF', display: 'grid', placeItems: 'center', fontSize: 28, lineHeight: 1 }}>+</div>
        <div style={{ fontSize: 19, color: UI_MUTED }}>Message Copilot</div>
        <div style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: '50%', background: chip ? '#3B3B3B' : '#E4E4E4', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20 }}>↑</div>
      </div>
    </div>
  </div>
);

const PhoneSheet: React.FC<{ active: number }> = ({ active }) => (
  <>
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.35)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: '#fff', borderRadius: '26px 26px 0 0', padding: '16px 20px' }}>
      <div style={{ width: 50, height: 5, borderRadius: 3, background: '#D0D0D0', margin: '0 auto 18px' }} />
      {[
        ['📷', 'Camera'],
        ['🖼️', 'Photos'],
        ['📄', 'Files'],
      ].map(([ic, label], i) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 16px', borderRadius: 14, fontSize: 22, fontWeight: i === active ? 700 : 500, background: i === active ? LIME_SOFT : 'transparent', marginBottom: 6 }}>
          <span style={{ fontSize: 26 }}>{ic}</span>
          {label}
        </div>
      ))}
    </div>
  </>
);

const PhoneCamera: React.FC<{ flash: number }> = ({ flash }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#111' }}>
    <div style={{ position: 'absolute', top: 150, left: 0, width: PW, height: 520, overflow: 'hidden' }}>
      <Img src={img(NOTES)} style={{ position: 'absolute', left: (PW - 520) / 2, top: (520 - PW) / 2, width: 520, height: PW, objectFit: 'cover', transform: 'rotate(90deg)' }} />
      {[0.33, 0.66].map((f) => (
        <React.Fragment key={f}>
          <div style={{ position: 'absolute', left: `${f * 100}%`, top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,.35)' }} />
          <div style={{ position: 'absolute', top: `${f * 100}%`, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,.35)' }} />
        </React.Fragment>
      ))}
    </div>
    <div style={{ position: 'absolute', top: 84, width: PW, textAlign: 'center', color: '#FFD60A', fontSize: 16, fontWeight: 600, letterSpacing: '.1em' }}>PHOTO</div>
    <div style={{ position: 'absolute', left: PW / 2 - 38, top: 702, width: 76, height: 76, borderRadius: '50%', border: '5px solid #fff', boxSizing: 'border-box', display: 'grid', placeItems: 'center' }}>
      <div style={{ width: 58, height: 58, borderRadius: '50%', background: '#fff' }} />
    </div>
    <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash }} />
  </div>
);

const PhoneReview: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#111' }}>
    <div style={{ position: 'absolute', top: 150, left: 0, width: PW, height: 520, overflow: 'hidden' }}>
      <Img src={img(NOTES)} style={{ position: 'absolute', left: (PW - 520) / 2, top: (520 - PW) / 2, width: 520, height: PW, objectFit: 'cover', transform: 'rotate(90deg)' }} />
    </div>
    <div style={{ position: 'absolute', left: 30, top: 725, color: '#fff', fontSize: 22 }}>Retake</div>
    <div style={{ position: 'absolute', right: 26, top: 716, color: '#111', background: '#fff', borderRadius: 999, padding: '8px 18px', fontSize: 22, fontWeight: 600 }}>Use photo</div>
  </div>
);

const PhoneLibrary: React.FC<{ picked: number }> = ({ picked }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
    <div style={{ position: 'absolute', top: 64, width: PW, textAlign: 'center', fontSize: 22, fontWeight: 600 }}>Recents</div>
    <div style={{ position: 'absolute', top: 110, left: 4, right: 4, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
      {Array.from({ length: 12 }).map((_, i) =>
        i === 0 ? (
          <div key={i} style={{ position: 'relative', height: 126 }}>
            <NotesThumb w={126} h={126} r={0} style={{ width: '100%' }} />
            {picked > 0 && (
              <div style={{ position: 'absolute', right: 6, bottom: 6, transform: `scale(${picked})` }}>
                <Check size={30} />
              </div>
            )}
            {picked > 0 && <div style={{ position: 'absolute', inset: 0, border: `4px solid ${LIME}` }} />}
          </div>
        ) : (
          <div key={i} style={{ height: 126, background: ['#D9E4D0', '#E8E2D6', '#D6DEE8', '#E5D9DE'][i % 4] }} />
        ),
      )}
    </div>
  </div>
);

const Phone: React.FC<{ t: number }> = ({ t }) => {
  // screen timeline
  const screen =
    t < 49.65 ? 'home' : t < 54.55 ? 'sheet' : t < 56.4 ? 'camera' : t < 57.75 ? 'review' : t < 61.8 ? 'attached' : t < 63.3 ? 'sheet2' : t < 64.6 ? 'library' : 'attached2';
  return (
    <div style={{ position: 'absolute', left: 1240, top: 96, width: PW + 28, height: PH + 28, borderRadius: 64, background: '#1C1C1E', padding: 14, boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(20,40,10,.25)', ...enter(t, 45.2, { y: 40 }) }}>
      <div style={{ position: 'relative', width: PW, height: PH, borderRadius: 50, overflow: 'hidden', background: '#fff', fontFamily: 'Public Sans', color: INK }}>
        {screen === 'home' && <PhoneHome />}
        {screen === 'sheet' && (
          <>
            <PhoneHome />
            <PhoneSheet active={t >= 53.12 ? 0 : -1} />
          </>
        )}
        {screen === 'camera' && <PhoneCamera flash={t >= 55.75 ? 1 - prog(t, 55.75, 0.35) : 0} />}
        {screen === 'review' && <PhoneReview />}
        {(screen === 'attached' || screen === 'attached2') && <PhoneHome chip />}
        {screen === 'sheet2' && (
          <>
            <PhoneHome />
            <PhoneSheet active={t >= 62.6 ? 1 : -1} />
          </>
        )}
        {screen === 'library' && <PhoneLibrary picked={prog(t, 63.85, 0.35, BACK)} />}
        <div style={{ position: 'absolute', top: 14, left: PW / 2 - 60, width: 120, height: 34, borderRadius: 20, background: '#000', zIndex: 30 }} />
        <Tap t={t} at={49.3} x={34} y={PH - 46} />
        <Tap t={t} at={54.3} x={110} y={PH - 270} />
        <Tap t={t} at={55.6} x={PW / 2} y={740} />
        <Tap t={t} at={57.4} x={320} y={737} />
        <Tap t={t} at={61.6} x={34} y={PH - 46} />
        <Tap t={t} at={63.1} x={110} y={PH - 190} />
        <Tap t={t} at={63.85} x={66} y={172} />
      </div>
    </div>
  );
};

// ── Mock Copilot content ────────────────────────────────────────────────────
const P1: [string, number?][] = [
  ['These are brainstorming notes for the indicators in an AI Fluency Matrix. Transcribe the text you can read '],
  ['in the order it appears', 76.48],
  ['. Mark any words you can’t make out as '],
  ['“[illegible].”', 81.28],
  [' '],
  ['Keep the original wording.', 78.0],
];
const P1_TEXT = P1.map((p) => p[0]).join('');
const P2 = 'Using these notes, suggest three additional indicators for each level. Describe each one as a behavior someone could observe at work.';

type Line = { text: React.ReactNode; state?: 'misread' | 'skipped' | 'illegible' };

const NEW_INDICATORS: [string, string[]][] = [
  ['Level 1', ['Uses AI to draft routine emails and summaries', 'Checks AI output before sharing it', 'Says when a task isn’t a good fit for AI']],
  ['Level 2', ['Builds a reusable prompt for a recurring task', 'Uses AI in a core workflow every week', 'Shares a working AI tool with a colleague']],
  ['Level 3', ['Redesigns a team process with AI built in', 'Runs short AI coaching sessions for peers', 'Tracks time saved after a workflow change']],
  ['Level 4', ['Sets clear rules for AI use and data', 'Links AI investment to business outcomes', 'Reviews AI risks with leadership each quarter']],
];

// ── Body ────────────────────────────────────────────────────────────────────
const D = 1560 / 1109; // screenshot → window content scale

const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Scene 3 camera
  const cam = lerpKeys(
    t,
    [
      { at: 32.4, x: 620, y: 330, s: 1.45 },
      { at: 37.0, x: 780, y: 411, s: 1.0 },
      { at: 41.2, x: 560, y: 290, s: 1.55 },
    ],
    { x: 780, y: 411, s: 1 },
    ['x', 'y', 's'],
    1.0,
  );
  const tx = Math.min(0, Math.max(1560 - 1560 * cam.s, 780 - cam.x * cam.s));
  const ty = Math.min(0, Math.max(822 - 822 * cam.s, 411 - cam.y * cam.s));
  const menuOpen = t >= 34.3 && t < 37.0;
  const dialogA = prog(t, 37.1, 0.35) * (1 - prog(t, 41.05, 0.25));
  const attached = t >= 41.3;

  // Scene 5 state
  const sent1 = t >= 75.7;
  // Scene 6 fixes
  const fixed = prog(t, 98.3, 0.5);
  // Scene 7
  const sent2 = t >= 104.85;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/copilot-file-upload.mp3')} />}

      {/* 1 — Work with what you already have */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Microsoft Copilot</div>
        <div className="kit-h2" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          Work with material <span className="kit-mark" style={markStyle(t, 2.8)}>you already have.</span>
        </div>
        <div style={{ display: 'flex', gap: 36, marginTop: 64 }}>
          {[
            ['A screenshot', 4.32, 'shot'],
            ['A document', 5.28, 'doc'],
            ['An image of your notes', 6.48, 'notes'],
          ].map(([label, at, kind]) => (
            <div key={label as string} className="kit-card" style={{ width: 380, padding: 18, ...enter(t, at as number, { y: 30, scale: 0.92, easing: BACK }) }}>
              <div style={{ height: 190, borderRadius: 14, overflow: 'hidden', background: '#F5F6F2', display: 'grid', placeItems: 'center' }}>
                {kind === 'notes' && <NotesThumb w={344} h={190} r={0} />}
                {kind === 'shot' && <Img src={img(MENU)} style={{ width: 344, height: 190, objectFit: 'cover', objectPosition: '15% 20%' }} />}
                {kind === 'doc' && (
                  <div style={{ width: 150, height: 170, background: '#fff', border: `2px solid ${LINE}`, borderRadius: 8, padding: 16, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ height: 10, width: '70%', background: '#185ABD', borderRadius: 4 }} />
                    {[90, 100, 80, 95, 60].map((w, i) => (
                      <div key={i} style={{ height: 7, width: `${w}%`, background: '#DADDD5', borderRadius: 4 }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600, marginTop: 16 }}>{label as string}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 56 }}>
          {[
            ['Upload', 9.36],
            ['Check what it read', 11.68],
            ['Develop the ideas', 14.36],
          ].map(([label, at], i) => (
            <React.Fragment key={label as string}>
              {i > 0 && <div style={{ ...enter(t, (at as number) - 0.3, { y: 0 }) }}><Arrow t={t} at={(at as number) - 0.3} w={70} /></div>}
              <div className="kit-pill" style={enter(t, at as number, { y: 0, x: -20, easing: BACK })}>
                <span style={{ background: LIME, color: '#fff', borderRadius: 999, width: 34, height: 34, display: 'grid', placeItems: 'center', fontSize: 20 }}>{i + 1}</span>
                {label as string}
              </div>
            </React.Fragment>
          ))}
        </div>
      </Scene>

      {/* 2 — The task */}
      <Scene t={t} index={1}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
          <div style={{ width: 760, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 17.1, { y: 14 })}>The task</div>
            <div className="kit-h2" style={{ fontSize: 64, ...enter(t, 17.3, { dur: 0.9, y: 30 }) }}>
              Indicators for each level of our <span className="kit-mark" style={markStyle(t, 20.24)}>AI Fluency Matrix</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 56 }}>
              {[1, 2, 3, 4].map((l, i) => (
                <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 10, ...enter(t, 19.6 + i * 0.15, { y: 20 }) }}>
                  <div className="kit-ui" style={{ fontSize: 22, fontWeight: 700, color: GREEN }}>Level {l}</div>
                  {[0, 1].map((k) => (
                    <div key={k} style={{ height: 16, borderRadius: 8, background: '#E2E4DC', width: `${90 - k * 20}%` }} />
                  ))}
                  <div className="kit-ui" style={{ border: `2px dashed ${LIME}`, borderRadius: 10, color: GREEN, fontWeight: 700, fontSize: 20, textAlign: 'center', padding: '6px 0', ...enter(t, 26.64 + i * 0.12, { y: 0, scale: 0.6, easing: BACK }) }}>+ ?</div>
                </div>
              ))}
            </div>
          </div>
          <div className="kit-card" style={{ padding: 14, transform: 'rotate(1.5deg)', ...enter(t, 22.96, { y: 40, scale: 0.94 }) }}>
            <NotesThumb w={880} h={473} r={10} />
            <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 12, marginLeft: 6 }}>A page of handwritten ideas</div>
          </div>
        </div>
      </Scene>

      {/* 3 — Upload on desktop (real screenshot for the + menu; dialog and attachment are mock-ups) */}
      <Scene t={t} index={2} pad={false}>
        <Win t={t} start={28.5}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1560, height: 822, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.s})` }}>
            <Img src={img(menuOpen ? MENU : MENU_CLOSED)} style={{ width: 1560, height: 584 * D, display: 'block' }} />
            {/* attachment in the message box */}
            {attached && (
              <div style={{ position: 'absolute', left: 214 * D, top: 140 * D, width: 690 * D, height: 44 * D, background: '#fff', display: 'flex', alignItems: 'center', gap: 16, ...enter(t, 41.3, { y: 6, dur: 0.4 }) }}>
                <AttachChip size={17} style={{ padding: '4px 12px 4px 4px' }} />
                <span style={{ fontSize: 21, color: UI_MUTED }}>Message Copilot</span>
              </div>
            )}
            {attached && <Ring t={t} at={42.48} x={214 * D} y={141 * D} w={262} h={60} />}
            <Cursor
              t={t}
              scale={cam.s}
              keys={[
                { at: 32.6, x: 900, y: 620 },
                { at: 33.5, x: 322, y: 290, click: true },
                { at: 35.7, x: 470, y: 420, click: true },
                { at: 38.95, x: 690, y: 400, click: true, dur: 0.8 },
                { at: 40.25, x: 1060, y: 610, click: true, dur: 0.7 },
                { at: 41.6, x: 760, y: 520 },
              ]}
            />
            {/* file dialog (mock) */}
            {dialogA > 0 && (
              <div style={{ position: 'absolute', left: 420, top: 150, width: 760, height: 500, borderRadius: 16, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.25)', border: `1px solid ${UI_BORDER}`, opacity: dialogA, transform: `scale(${0.96 + 0.04 * dialogA})`, display: 'flex', overflow: 'hidden', zIndex: 20 }}>
                <div style={{ width: 170, background: '#F6F6F6', padding: '20px 16px', fontSize: 17, color: '#555', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontWeight: 700, color: '#999', fontSize: 13, letterSpacing: '.08em' }}>FAVOURITES</div>
                  <div>Recents</div>
                  <div>Desktop</div>
                  <div>Documents</div>
                  <div style={{ fontWeight: 700, color: INK }}>Pictures</div>
                </div>
                <div style={{ flex: 1, padding: 22, position: 'relative' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 18 }}>Pictures</div>
                  <div style={{ display: 'flex', gap: 22 }}>
                    {[
                      ['handwritten-notes.jpg', true],
                      ['offsite-team.png', false],
                      ['whiteboard.png', false],
                    ].map(([n, isNotes], i) => {
                      const sel = isNotes && t >= 39.75;
                      return (
                        <div key={n as string} style={{ width: 168, textAlign: 'center', fontSize: 15 }}>
                          <div style={{ height: 120, borderRadius: 10, overflow: 'hidden', border: `3px solid ${sel ? '#2F80ED' : 'transparent'}`, background: ['#fff', '#D9E4D0', '#E8E2D6'][i] }}>{isNotes && <NotesThumb w={162} h={114} r={0} />}</div>
                          <div style={{ marginTop: 8, padding: '2px 6px', borderRadius: 6, background: sel ? '#2F80ED' : 'transparent', color: sel ? '#fff' : INK, display: 'inline-block' }}>{n as string}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ position: 'absolute', right: 22, bottom: 22, display: 'flex', gap: 12, fontSize: 18 }}>
                    <div style={{ padding: '8px 20px', borderRadius: 8, border: `1px solid ${UI_BORDER}` }}>Cancel</div>
                    <div style={{ padding: '8px 26px', borderRadius: 8, background: '#2F80ED', color: '#fff', fontWeight: 600 }}>Open</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Win>
        <StepPill
          t={t}
          steps={[
            { at: 31.44, text: 'Open Copilot Chat' },
            { at: 33.76, text: 'Click + in the message box' },
            { at: 36.48, text: 'Upload images and files' },
            { at: 39.44, text: 'Select the image of your notes' },
            { at: 42.48, text: 'Check it appears as an attachment' },
          ]}
        />
      </Scene>

      {/* 4 — Upload on phone (mock) */}
      <Scene t={t} index={3}>
        <div style={{ width: 1000 }}>
          <div className="kit-label" style={enter(t, 45.1, { y: 14 })}>On your phone</div>
          <div className="kit-h2" style={enter(t, 45.3, { dur: 0.9, y: 30 })}>
            Snap the page <span className="kit-mark" style={markStyle(t, 55.6)}>and attach it</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
            {[
              ['Open the Copilot app', 47.6],
              ['Tap the attachment button', 49.2],
              ['Choose Camera', 53.12],
              ['Take a photo of the page', 55.28],
              ['Confirm to attach it', 57.2],
            ].map(([s, at], i) => {
              const nextAt = [49.2, 53.12, 55.28, 57.2, 59.56][i];
              const active = t >= (at as number) && t < nextAt;
              return (
                <div key={s as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: active ? 700 : 400, color: t >= nextAt ? MUTED : INK, ...enter(t, at as number, { x: -24, y: 0 }) }}>
                  <span style={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700, background: active ? LIME : LIME_SOFT, color: active ? '#fff' : GREEN, flex: 'none' }}>{i + 1}</span>
                  {s as string}
                </div>
              );
            })}
          </div>
          <div className="kit-card kit-ui" style={{ marginTop: 40, padding: '22px 28px', fontSize: 28, background: '#FBFBF8', display: 'flex', alignItems: 'center', gap: 18, width: 860, boxSizing: 'border-box', ...enter(t, 59.92, { y: 20 }) }}>
            <span className="kit-tag">Or</span>
            <span>
              Use your camera app, then attach it from your <span className="kit-mark" style={markStyle(t, 63.72)}>photo library</span>
            </span>
          </div>
        </div>
        <Phone t={t} />
      </Scene>

      {/* 5 — Ask for a transcription (mock chat) */}
      <Scene t={t} index={4} pad={false}>
        <Win t={t} start={66.0}>
          <div style={{ position: 'absolute', top: 120, width: 1560, textAlign: 'center', fontSize: 44, opacity: 1 - prog(t, 75.7, 0.4) }}>Hi, how can I help?</div>
          {!sent1 && (
            <ChatComposer
              text={t < 67.6 ? '' : typed(t, 67.6, P1_TEXT, 7.4)}
              caret={t >= 67.3}
              chips={<AttachChip size={20} />}
              style={{ top: 230 }}
            />
          )}
          {sent1 && (
            <>
              <div style={{ position: 'absolute', right: 274, top: 40, width: 820, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, ...enter(t, 75.7, { y: 30, dur: 0.5 }) }}>
                <NotesThumb w={300} h={161} r={14} />
                <div style={{ background: BUBBLE, borderRadius: 22, padding: '20px 26px', fontSize: 27, lineHeight: 1.5 }}>
                  <Marked t={t} parts={P1} />
                </div>
              </div>
              <div style={{ position: 'absolute', left: 274, top: 470, display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, color: UI_MUTED, ...enter(t, 76.6, { y: 10 }) }}>
                <CopilotMark /> Reading your notes <Dots t={t} />
              </div>
              <ChatComposer text="" style={{ top: 650, padding: '16px 26px 12px' }} />
            </>
          )}
        </Win>
        <StepPill
          t={t}
          steps={[
            { at: 67.76, text: 'Give Copilot some context' },
            { at: 74.16, text: 'Ask it to transcribe the page first' },
          ]}
        />
      </Scene>

      {/* 6 — Compare with the original */}
      <Scene t={t} index={5} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 80, width: 800 }}>
          <div className="kit-label" style={enter(t, 83.5, { y: 14 })}>Check what Copilot read</div>
          <div className="kit-h3" style={{ fontSize: 50, ...enter(t, 83.7, { y: 20 }) }}>
            Compare it with <span className="kit-mark" style={markStyle(t, 85.44)}>the original</span>
          </div>
          <div className="kit-card" style={{ position: 'relative', marginTop: 40, padding: 12, ...enter(t, 84.0, { y: 30 }) }}>
            <div style={{ position: 'relative', width: 776, height: 417 }}>
              <NotesThumb w={776} h={417} r={10} />
              {/* rings on the photo, image px × 776/1080 */}
              <Ring t={t} at={88.32} until={98.3} x={765 * 0.7185} y={288 * 0.7185} w={110 * 0.7185} h={50 * 0.7185} color={RED} />
              <Ring t={t} at={90.08} until={98.3} x={95 * 0.7185} y={232 * 0.7185} w={320 * 0.7185} h={58 * 0.7185} color={RED} />
              <Ring t={t} at={92.0} until={98.3} x={730 * 0.7185} y={72 * 0.7185} w={75 * 0.7185} h={42 * 0.7185} color={AMBER} />
              <Ring t={t} at={92.2} until={98.3} x={982 * 0.7185} y={292 * 0.7185} w={78 * 0.7185} h={42 * 0.7185} color={AMBER} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 30 }}>
            {[
              ['Misread words', 88.32, RED],
              ['Skipped lines', 90.08, RED],
              ['Marked as unclear', 92.0, AMBER],
            ].map(([l, at, c]) => (
              <div key={l as string} className="kit-pill" style={{ fontSize: 24, padding: '10px 20px', borderColor: c as string, ...enter(t, at as number, { y: 0, scale: 0.7, easing: BACK }) }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: c as string }} />
                {l as string}
              </div>
            ))}
          </div>
        </div>
        <div className="kit-card" style={{ position: 'absolute', left: 940, top: 80, width: 900, height: 860, padding: '28px 34px', fontFamily: 'Public Sans', boxShadow: '0 20px 60px rgba(20,40,10,.10)', ...enter(t, 84.3, { y: 30 }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 700 }}>
            <CopilotMark size={34} /> Copilot
          </div>
          <div style={{ fontSize: 26, color: UI_MUTED, margin: '12px 0 8px' }}>Here’s the text I can read, in order:</div>
          {(
            [
              ['Level 1', [{ text: 'Use AI for simple tasks' }, { text: 'Know when not to use' }, { text: 'Understand AI limit', state: 'skipped' }]],
              ['Level 2', [{ text: 'build', state: 'illegible' }, { text: 'Applies AI in core workflows' }]],
              ['Level 3', [{ text: 'Redesign workflows around AI' }, { text: 'Teach / coach others about AI usage' }]],
              ['Level 4', [{ text: 'governance', state: 'misread' }, { text: 'outcome', state: 'illegible' }]],
            ] as [string, Line[]][]
          ).map(([lvl, lines]) => (
            <div key={lvl} style={{ marginTop: 14 }}>
              <div style={{ fontSize: 27, fontWeight: 700 }}>{lvl}</div>
              {lines.map((ln, i) => {
                const flagOn = (ln.state === 'misread' && t >= 88.32) || (ln.state === 'skipped' && t >= 90.08) || (ln.state === 'illegible' && t >= 92.0);
                const ok = { color: GREEN, fontWeight: 700, opacity: fixed };
                let body: React.ReactNode = ln.text;
                if (ln.state === 'skipped') {
                  if (fixed <= 0)
                    return flagOn ? (
                      <div key={i} style={{ fontSize: 24, marginLeft: 18, color: RED, border: `2px dashed ${RED}`, borderRadius: 8, padding: '2px 10px', margin: '3px 0', display: 'inline-block', ...enter(t, 90.08, { y: 0, scale: 0.8 }) }}>
                        line missing
                      </div>
                    ) : null;
                  body = <span style={ok}>{ln.text}</span>;
                }
                if (ln.text === 'build')
                  body = (
                    <>
                      Able to{' '}
                      {fixed > 0 ? <span style={ok}>build</span> : <span style={{ background: flagOn ? AMBER_SOFT : 'transparent', borderRadius: 6, padding: '0 4px' }}>[illegible]</span>} simple tools
                    </>
                  );
                if (ln.text === 'governance')
                  body = (
                    <>
                      Set AI{' '}
                      {fixed > 0 ? <span style={ok}>governance</span> : <span style={{ textDecoration: flagOn ? `underline wavy ${RED}` : 'none', textUnderlineOffset: 6 }}>guidance</span>}
                    </>
                  );
                if (ln.text === 'outcome')
                  body = (
                    <>
                      Align AI strategy w/ business{' '}
                      {fixed > 0 ? <span style={ok}>outcomes</span> : <span style={{ background: flagOn ? AMBER_SOFT : 'transparent', borderRadius: 6, padding: '0 4px' }}>[illegible]</span>}
                    </>
                  );
                return (
                  <div key={i} style={{ fontSize: 27, lineHeight: 1.5, paddingLeft: 16 }}>
                    • {body}
                  </div>
                );
              })}
            </div>
          ))}
          <div style={{ position: 'absolute', right: 34, bottom: 28, width: 760, background: BUBBLE, borderRadius: 18, padding: '16px 22px', fontSize: 23, lineHeight: 1.45, ...enter(t, 95.6, { y: 20 }) }}>
            {typed(t, 95.9, 'Corrections: Level 1 also has “Understand AI limit.” Level 2 is “Able to build simple tools.” Level 4 is “Set AI governance” and “business outcomes.”', 2.3)}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 940, top: 950, width: 900, textAlign: 'center', ...enter(t, 96.32, { y: 10 }) }}>
          <span className="kit-tag">Clarify in the chat before moving on</span>
        </div>
      </Scene>

      {/* 7 — Build on the ideas (mock chat) */}
      <Scene t={t} index={6} pad={false}>
        <Win t={t} start={100.1}>
          {!sent2 && (
            <>
              <div style={{ position: 'absolute', top: 60, left: 274, display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: UI_MUTED }}>
                <CopilotMark size={28} /> Transcription checked
                <Check size={26} />
              </div>
              <ChatComposer text={t < 101.8 ? '' : typed(t, 101.8, P2, 2.8)} caret chips={<AttachChip size={18} />} style={{ top: 420 }} />
            </>
          )}
          {sent2 && (
            <>
              <div style={{ position: 'absolute', right: 100, top: 28, width: 980, background: BUBBLE, borderRadius: 20, padding: '16px 24px', fontSize: 25, lineHeight: 1.45, ...enter(t, 104.85, { y: 20, dur: 0.45 }) }}>
                Using these notes, suggest <span className="kit-mark" style={markStyle(t, 105.64)}>three additional indicators for each level</span>. Describe each one as a{' '}
                <span className="kit-mark" style={markStyle(t, 109.44)}>behavior someone could observe at work</span>.
              </div>
              <div style={{ position: 'absolute', left: 100, top: 170, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: UI_MUTED, ...enter(t, 105.2, { y: 8 }) }}>
                <CopilotMark size={30} /> Three observable behaviors per level:
              </div>
              <div style={{ position: 'absolute', left: 100, top: 225, width: 1360, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {NEW_INDICATORS.map(([lvl, items], li) => (
                  <div key={lvl} className="kit-card" style={{ padding: '20px 26px', ...enter(t, 105.7 + li * 0.45, { y: 24 }) }}>
                    <div style={{ fontSize: 27, fontWeight: 700, color: GREEN, marginBottom: 10 }}>{lvl}</div>
                    {items.map((it, k) => {
                      const verb = it.split(' ')[0];
                      return (
                        <div key={k} style={{ display: 'flex', gap: 12, fontSize: 26, lineHeight: 1.6, ...enter(t, 105.9 + li * 0.45 + k * 0.15, { x: -12, y: 0, dur: 0.4 }) }}>
                          <span style={{ color: LIME, fontWeight: 800 }}>+</span>
                          <span>
                            <span style={{ fontWeight: t >= 109.44 ? 700 : 400, background: t >= 109.44 ? LIME_SOFT : 'transparent', borderRadius: 4, padding: '0 3px' }}>{verb}</span>
                            {it.slice(verb.length)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
        </Win>
        <StepPill
          t={t}
          steps={[
            { at: 101.8, text: 'Ask Copilot to build on the notes' },
            { at: 110.08, text: 'Behaviors you could observe at work' },
          ]}
        />
      </Scene>

      {/* 8 — Add the current matrix */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 112.5, { y: 14 })}>Optional</div>
        <div className="kit-h2" style={enter(t, 112.7, { dur: 0.9, y: 30 })}>
          Attach the <span className="kit-mark" style={markStyle(t, 113.6)}>current matrix</span> too
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 70 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 560 }}>
            <div style={enter(t, 112.9, { x: -20, y: 0 })}>
              <AttachChip size={26} />
            </div>
            <div style={enter(t, 114.56, { x: -20, y: 0, easing: BACK })}>
              <AttachChip size={26} doc name="AI Fluency Matrix.docx" />
            </div>
            <div className="kit-ui" style={{ fontSize: 26, color: MUTED, marginTop: 6, ...enter(t, 117.04, { y: 10 }) }}>
              Used <span className="kit-mark" style={markStyle(t, 117.04)}>alongside</span> your notes
            </div>
          </div>
          <Arrow t={t} at={117.5} w={150} />
          <div className="kit-card kit-ui" style={{ flex: 1, padding: 26, ...enter(t, 117.8, { y: 24 }) }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
              {[1, 2, 3, 4].map((l, i) => (
                <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>Level {l}</div>
                  {[0, 1, 2].map((k) => (
                    <div key={k} style={{ height: 22, borderRadius: 8, background: '#E2E4DC', width: `${95 - k * 12}%` }} />
                  ))}
                  {[0, 1, 2].map((k) => (
                    <div key={`n${k}`} style={{ height: 22, borderRadius: 8, background: LIME, width: `${88 - k * 10}%`, ...enter(t, 119.36 + i * 0.12 + k * 0.08, { x: 0, y: -14, dur: 0.4, easing: BACK }) }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 22, fontSize: 24, color: GREEN, fontWeight: 600, ...enter(t, 119.9, { y: 8 }) }}>Suggestions fit the existing levels</div>
          </div>
        </div>
      </Scene>

      {/* 9 — What you can upload */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 122.3, { y: 14 })}>Practical notes</div>
        <div className="kit-h2" style={enter(t, 122.5, { dur: 0.9, y: 30 })}>
          Copilot supports <span className="kit-mark" style={markStyle(t, 123.44)}>common file types</span>
        </div>
        <div style={{ display: 'flex', gap: 30, marginTop: 60 }}>
          {[
            ['Images', 125.48, <NotesThumb key="i" w={120} h={90} r={10} />],
            ['PDFs', 126.0, <div key="p" style={{ width: 90, height: 110, borderRadius: 10, background: '#D93F2F', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26 }}>PDF</div>],
            [
              'Office documents',
              126.96,
              <div key="o" style={{ display: 'flex', gap: 10 }}>
                {[
                  ['W', '#185ABD'],
                  ['X', '#107C41'],
                  ['P', '#C43E1C'],
                ].map(([l, c]) => (
                  <div key={l} style={{ width: 66, height: 84, borderRadius: 10, background: c, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 30 }}>{l}</div>
                ))}
              </div>,
            ],
          ].map(([l, at, icon]) => (
            <div key={l as string} className="kit-card kit-ui" style={{ width: 400, height: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, ...enter(t, at as number, { y: 30, scale: 0.9, easing: BACK }) }}>
              {icon as React.ReactNode}
              <div style={{ fontSize: 30, fontWeight: 600 }}>{l as string}</div>
            </div>
          ))}
        </div>
        <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 50, fontSize: 32, flexWrap: 'wrap', ...enter(t, 128.48, { y: 16 }) }}>
          <span>File types and limits depend on</span>
          <span className="kit-pill" style={{ fontSize: 28, padding: '10px 24px', ...enter(t, 132.32, { y: 0, scale: 0.7, easing: BACK }) }}>your account</span>
          <span style={{ ...enter(t, 132.96, { y: 0 }) }}>and</span>
          <span className="kit-pill" style={{ fontSize: 28, padding: '10px 24px', ...enter(t, 133.36, { y: 0, scale: 0.7, easing: BACK }) }}>the Copilot experience you use</span>
        </div>
      </Scene>

      {/* 10 — Check before relying on it */}
      <Scene t={t} index={9} padStyle={{ opacity: 1 - prog(t, 147.6, 0.7, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 136.4, { y: 14 })}>Before you rely on it</div>
        <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 136.5, { dur: 0.9, y: 34 }) }}>
          Always check what Copilot <span className="kit-mark" style={markStyle(t, 138.08)}>picked up from the file.</span>
        </div>
        <div className="kit-card kit-ui" style={{ marginTop: 60, padding: '28px 34px', display: 'flex', alignItems: 'center', gap: 26, width: 1240, boxSizing: 'border-box', background: '#FBFBF8', ...enter(t, 141.64, { y: 24 }) }}>
          <svg width="56" height="56" viewBox="0 0 24 24" style={{ flex: 'none' }}>
            <path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill={LIME_SOFT} stroke={GREEN} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M8.5 12.2l2.4 2.3 4.6-5" stroke={GREEN} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 34, lineHeight: 1.35 }}>
            Uploading work material? Follow your <span className="kit-mark" style={markStyle(t, 144.24)}>organization’s rules</span> on what you can share.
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
export const CopilotFileUpload: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={COPILOT_FILE_UPLOAD_TITLE_FRAMES}>
      <TitleCardGreen label="MICROSOFT COPILOT" title="Prompting with artifacts in Copilot" />
    </Sequence>
    <Sequence from={COPILOT_FILE_UPLOAD_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
