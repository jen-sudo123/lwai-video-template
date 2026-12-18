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

// Gemini: attach files and photos — custom demo (Lead with AI).
// Every cue is in SECONDS of the VO (audio/gemini-attach-files.mp3, Daan on ElevenLabs v4, 174.8s of speech),
// from the Scribe word timestamps in src/data/gemini-attach-files.transcript.json. A 90-frame green title card
// opens the video; the VO and every scene start after it.
//
// Real screenshots (gemini-attach-files/images): notes.png (1080x581 photo of the handwritten notes),
// phone-home.png / phone-menu.png / phone-menu-more.png (924x2000, Gemini iPhone app).
// The desktop menu, the prompts and Gemini's two responses are mocked (no screenshots of those yet).
//
//  #  scene                          start   VO cue
//  1  Work starts messy              0.00    "Most real work starts with something messy…"
//  2  Attach it directly             8.90    "In Gemini, you can attach those materials directly…"
//  3  The demo                       20.40   "In this demo, I'll use a photo of handwritten notes…"
//  4  The page                       28.10   "Here's the page I'm working with."
//  5  Mobile: + > Camera / Photos    39.30   "I open the Gemini app on my phone…"
//  6  Mobile: Files, Drive, Notebooks 51.50  "The same menu lets me attach…"
//  7  Desktop                        68.90   "On a computer, open the Gemini web app…"
//  8  Prompt 1: transcribe           81.90   "Before I ask Gemini for new ideas…"
//  9  Compare + fix                  96.80   "I compare the transcription with the page…"
//  10 Prompt 2 + suggestions         107.50  "In the same chat, I ask for two more indicators…"
//  11 Supporting files               121.90  "If I have a supporting file…"
//  12 File types + limits            137.70  "Gemini can work with documents…"
//  13 Check your policy              148.80  "Before you upload a work file…"
//  14 Always check                   161.60  "And once the file is in, always check…"

export const GEMINI_ATTACH_DURATION_S = 176.6;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const GEMINI_ATTACH_SCENES: [number, string][] = [
  [0, "Work starts messy"],
  [8.9, "Attach it directly"],
  [20.4, "The demo"],
  [28.1, "The page"],
  [39.3, "Mobile: + > Camera"],
  [51.5, "Mobile: other sources"],
  [68.9, "Desktop"],
  [81.9, "Prompt 1: transcribe"],
  [96.8, "Compare + fix"],
  [107.5, "Prompt 2 + suggestions"],
  [121.9, "Supporting files"],
  [137.7, "File types + limits"],
  [148.8, "Check your policy"],
  [161.6, "Always check"],
];
export const GEMINI_ATTACH_TITLE_FRAMES = 90;

const STARTS = [0, 8.9, 20.4, 28.1, 39.3, 51.5, 68.9, 81.9, 96.8, 107.5, 121.9, 137.7, 148.8, 161.6];
const Scene = makeScene(STARTS, 0.5);

const BLUE = '#1A73E8';
const img = (n: string) => staticFile(`gemini-attach-files/images/${n}.png`);
const NOTES_W = 1080;
const NOTES_H = 581;
const PHONE_W = 924;
const PHONE_H = 2000;

const Hl: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <span className="kit-mark" style={markStyle(t, at)}>
    {children}
  </span>
);

// Gemini-style four-point star
const GemStar: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <defs>
      <linearGradient id="gemg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4285F4" />
        <stop offset="0.5" stopColor="#9B72CB" />
        <stop offset="1" stopColor="#D96570" />
      </linearGradient>
    </defs>
    <path d="M12 1c.6 5.6 4.4 9.4 11 11-6.6 1.6-10.4 5.4-11 11-.6-5.6-4.4-9.4-11-11 6.6-1.6 10.4-5.4 11-11z" fill="url(#gemg)" />
  </svg>
);

// ── Zoomable screenshot (photo or phone) with camera, taps and rings ────────
type Cam = { at: number; x: number; y: number; s: number; dur?: number };
type Tap = { at: number; x: number; y: number };
type Ring = { at: number; until?: number; x: number; y: number; w: number; h: number; spot?: boolean };

const Shot: React.FC<{
  t: number;
  srcs: { at: number; src: string }[]; // image swaps (crossfade 0.3s)
  imgW: number;
  imgH: number;
  left: number;
  top: number;
  width: number;
  phone?: boolean;
  cam?: Cam[];
  taps?: Tap[];
  rings?: Ring[];
  appear: number;
}> = ({ t, srcs, imgW, imgH, left, top, width, phone, cam = [], taps = [], rings = [], appear }) => {
  const k = width / imgW;
  const vh = Math.round(imgH * k);
  const c = lerpKeys(t, cam, { x: imgW / 2, y: imgH / 2, s: 1 }, ['x', 'y', 's'], 1.0);
  const S = k * c.s;
  const tx = Math.min(0, Math.max(width - imgW * S, width / 2 - c.x * S));
  const ty = Math.min(0, Math.max(vh - imgH * S, vh / 2 - c.y * S));
  const bez = phone ? 14 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: left - bez,
        top: top - bez,
        padding: bez,
        borderRadius: phone ? 66 : 20,
        background: phone ? '#111' : '#fff',
        boxShadow: '0 30px 80px rgba(20,40,10,.20), 0 0 0 2px #E6E8E1',
        ...enter(t, appear, { y: 40, dur: 0.8 }),
      }}
    >
      <div style={{ position: 'relative', width, height: vh, overflow: 'hidden', borderRadius: phone ? 52 : 18, background: '#fff' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${S})` }}>
          {srcs.map((s, i) => {
            const next = srcs[i + 1];
            const o = i === 0 ? 1 : prog(t, s.at, 0.3);
            if (next && t > next.at + 0.3) return null;
            return <Img key={s.src} src={s.src} style={{ position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, opacity: o }} />;
          })}
          {rings.map((r, i) => {
            const a = prog(t, r.at, 0.45, BACK) * (r.until ? 1 - prog(t, r.until, 0.4) : 1);
            if (a <= 0) return null;
            const pad = 10 / S;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: r.x - pad,
                  top: r.y - pad,
                  width: r.w + pad * 2,
                  height: r.h + pad * 2,
                  borderRadius: 18 / S,
                  border: `${5 / S}px solid ${LIME}`,
                  boxShadow: r.spot ? `0 0 0 4000px rgba(16,24,10,${0.4 * a})` : `0 0 0 ${8 / S}px rgba(102,198,28,${0.25 * a})`,
                  opacity: Math.min(1, a),
                }}
              />
            );
          })}
          {taps.map((p, i) => {
            const d = t - p.at;
            if (d < -0.35 || d > 0.7) return null;
            const pre = Math.min(1, (d + 0.35) / 0.35);
            const r = d < 0 ? 0 : d / 0.7;
            return (
              <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, transform: `scale(${1 / S})`, transformOrigin: '0 0' }}>
                <div style={{ position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: '50%', background: 'rgba(102,198,28,.55)', opacity: pre * (1 - r) }} />
                <div style={{ position: 'absolute', left: -30 - r * 40, top: -30 - r * 40, width: 60 + r * 80, height: 60 + r * 80, borderRadius: '50%', border: `4px solid ${LIME}`, opacity: d < 0 ? 0 : 1 - r }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Browser window frame for the mocked Gemini web screens
const WebWindow: React.FC<{ t: number; at: number; left: number; top: number; width: number; height: number; children: React.ReactNode }> = ({ t, at, left, top, width, height, children }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width,
      height,
      borderRadius: 18,
      overflow: 'hidden',
      background: '#fff',
      boxShadow: '0 30px 80px rgba(20,40,10,.18), 0 0 0 2px #E6E8E1',
      ...enter(t, at, { y: 30, dur: 0.8 }),
    }}
  >
    <div style={{ height: 40, background: '#F4F5F1', borderBottom: '1px solid #E3E5DE', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9 }}>
      {['#E46B5F', '#E8BC4A', '#62BF55'].map((col) => (
        <div key={col} style={{ width: 13, height: 13, borderRadius: '50%', background: col }} />
      ))}
      <div className="kit-ui" style={{ marginLeft: 24, padding: '4px 18px', background: '#fff', border: '1px solid #E3E5DE', borderRadius: 8, fontSize: 16, color: MUTED }}>
        gemini.google.com
      </div>
    </div>
    <div style={{ position: 'relative', height: height - 40 }}>{children}</div>
  </div>
);

const Cursor: React.FC<{ t: number; keys: { at: number; x: number; y: number; click?: boolean }[] }> = ({ t, keys }) => {
  const c = lerpKeys(t, keys, { x: keys[0].x, y: keys[0].y }, ['x', 'y'], 0.8);
  const last = keys.filter((k) => k.click && t >= k.at + 0.8).pop();
  const ct = last ? t - (last.at + 0.8) : 99;
  return (
    <div style={{ position: 'absolute', left: c.x, top: c.y, opacity: prog(t, keys[0].at - 0.4, 0.3), zIndex: 20 }}>
      {ct < 0.6 && (
        <div style={{ position: 'absolute', left: -36 * (0.3 + ct * 1.6), top: -36 * (0.3 + ct * 1.6), width: 72 * (0.3 + ct * 1.6), height: 72 * (0.3 + ct * 1.6), borderRadius: '50%', border: `4px solid ${LIME}`, opacity: 1 - ct / 0.6 }} />
      )}
      <svg width="40" height="40" viewBox="0 0 24 24" style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.3))' }}>
        <path d="M3 2l15.5 9.2-6.6 1.4 3.8 7.3-2.9 1.5-3.8-7.3-4.9 4.6z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// Small icons for "kinds of material"
const MatIcon: React.FC<{ kind: 'notes' | 'shot' | 'doc' | 'audio' | 'sheet' | 'photo'; size?: number }> = ({ kind, size = 64 }) => {
  const st = { fill: 'none', stroke: GREEN, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      {kind === 'notes' && (
        <>
          <rect x="4" y="2.5" width="16" height="19" rx="2" {...st} fill={LIME_SOFT} />
          <path d="M7.5 8c2-1 3 1 5 0s3-1 4 0M7.5 12c2-1 3 1 5 0M7.5 16c1.5-.8 3 .8 6 0" {...st} />
        </>
      )}
      {kind === 'shot' && (
        <>
          <rect x="2.5" y="4" width="19" height="14" rx="2" {...st} fill={LIME_SOFT} />
          <path d="M2.5 7.5h19M8 21h8M12 18v3" {...st} />
        </>
      )}
      {kind === 'doc' && (
        <>
          <path d="M5 2.8h9.2L19 7.6v13.6H5z" {...st} fill={LIME_SOFT} />
          <path d="M14 2.8v5h5M8 12h8M8 15.5h8M8 19h5" {...st} />
        </>
      )}
      {kind === 'audio' && <path d="M4 10v4M7.5 7v10M11 4v16M14.5 8v8M18 6v12M21 10.5v3" {...st} strokeWidth={2} />}
      {kind === 'sheet' && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" {...st} fill={LIME_SOFT} />
          <path d="M3 9h18M3 15h18M9 3v18M15 3v18" {...st} />
        </>
      )}
      {kind === 'photo' && (
        <>
          <rect x="2.5" y="4" width="19" height="16" rx="2" {...st} fill={LIME_SOFT} />
          <circle cx="8.5" cy="9.5" r="2" {...st} />
          <path d="M3 18l5.5-5 4 3.5 3-2.5 5.5 4.5" {...st} />
        </>
      )}
    </svg>
  );
};

const Chip: React.FC<{ kind: 'notes' | 'shot' | 'doc' | 'audio' | 'sheet' | 'photo'; name: string; style?: React.CSSProperties }> = ({ kind, name, style }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px 10px 12px', borderRadius: 14, border: `2px solid ${LINE}`, background: '#F7F8F4', fontSize: 22, fontWeight: 500, ...style }}>
    <MatIcon kind={kind} size={30} />
    {name}
  </div>
);

// Gemini-style prompt box
const PromptBox: React.FC<{ w: number; text?: string; plusOn?: boolean; children?: React.ReactNode }> = ({ w, text, plusOn, children }) => (
  <div className="kit-ui" style={{ width: w, padding: '18px 24px', borderRadius: 32, background: '#fff', border: `2px solid ${LINE}`, boxShadow: '0 12px 34px rgba(0,0,0,.07)', boxSizing: 'border-box' }}>
    {children && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>{children}</div>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 36, lineHeight: 1, color: INK, background: plusOn ? LIME_SOFT : 'transparent', border: plusOn ? `2px solid ${GREEN}` : '2px solid transparent' }}>+</div>
      <div style={{ fontSize: 26, color: text ? INK : '#8A8A8A', flex: 1 }}>{text || 'Ask Gemini'}</div>
    </div>
  </div>
);

// ── Mock content: Gemini's two responses ────────────────────────────────────
const LEVELS: { level: string; notes: string[]; ideas: [string, string][] }[] = [
  {
    level: 'Level 1',
    notes: ['Use AI for simple tasks', 'Know when not to use', 'Understand AI limit'],
    ideas: [
      ['Writes clear, specific prompts', 'Adds context, goal and format without being asked'],
      ['Checks AI output before using it', 'Verifies facts and figures against a source'],
    ],
  },
  {
    level: 'Level 2',
    notes: ['Able to build simple tools', 'Applies AI in core work flows'],
    ideas: [
      ['Reuses prompts for recurring work', 'Keeps a library of prompts for weekly tasks'],
      ['Measures the gains', 'Can say how much time a tool saves on a task'],
    ],
  },
  {
    level: 'Level 3',
    notes: ['Redesign workflows around AI', 'Teach / coach others about AI usage'],
    ideas: [
      ['Spots new use cases for the team', 'Pilots at least one new use case a quarter'],
      ['Sets team norms for AI use', 'Documents when and how the team reviews AI work'],
    ],
  },
  {
    level: 'Level 4',
    notes: ['Set AI governance', 'Align AI strategy w/ business outcomes'],
    ideas: [
      ['Manages AI risk', 'Runs a review of new tools for data and legal risk'],
      ['Builds capability at scale', 'Sponsors training and tracks adoption by team'],
    ],
  },
];

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-attach-files.mp3')} />}

      {/* 1 — Work starts messy */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Gemini</div>
        <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          Real work starts <Hl t={t} at={2.1}>messy.</Hl>
        </div>
        <div style={{ display: 'flex', gap: 34, marginTop: 90 }}>
          {(
            [
              ['notes', 'Handwritten notes', 3.88],
              ['shot', 'A screenshot', 5.12],
              ['doc', 'A rough document', 6.24],
              ['audio', 'A voice recording', 7.6],
            ] as const
          ).map(([k, label, at], i) => (
            <div
              key={k}
              className="kit-card kit-ui"
              style={{ width: 400, height: 230, padding: '30px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transform: `rotate(${[-2, 1.5, -1, 2][i]}deg)`, ...enter(t, at, { y: 40, scale: 0.85, easing: BACK }) }}
            >
              <MatIcon kind={k} size={72} />
              <div style={{ fontSize: 32, fontWeight: 600 }}>{label}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 2 — Attach it directly */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 9.1, { y: 14 })}>Attach it directly</div>
        <div className="kit-h2" style={enter(t, 9.3, { dur: 0.8, y: 30 })}>
          Use your materials as <Hl t={t} at={13.9}>the starting point.</Hl>
        </div>
        <div style={{ marginTop: 70, ...enter(t, 10.2, { y: 30 }) }}>
          <PromptBox w={1300} plusOn={t >= 10.96 && t < 15}>
            {(
              [
                ['notes', 'notes.jpg'],
                ['shot', 'screenshot.png'],
                ['doc', 'draft.docx'],
                ['audio', 'recording.m4a'],
              ] as const
            ).map(([k, n], i) => (
              <Chip key={n} kind={k} name={n} style={enter(t, 11.0 + i * 0.35, { y: 0, scale: 0.6, easing: BACK })} />
            ))}
          </PromptBox>
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 56, alignItems: 'center' }}>
          <span className="kit-ui" style={{ fontSize: 30, color: MUTED, ...enter(t, 16.9, { y: 10 }) }}>No need for</span>
          {(
            [
              ['Retyping', 17.44],
              ['Cleaning up first', 18.96],
            ] as const
          ).map(([w, at]) => (
            <div key={w} className="kit-pill" style={{ position: 'relative', color: MUTED, ...enter(t, at, { y: 0, scale: 0.7, easing: BACK }) }}>
              {w}
              <span style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 4, background: RED, transformOrigin: 'left', transform: `scaleX(${prog(t, at + 0.35, 0.4, IN_OUT)})` }} />
            </div>
          ))}
        </div>
      </Scene>

      {/* 3 — The demo */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 20.6, { y: 14 })}>In this demo</div>
        <div className="kit-h2" style={enter(t, 20.8, { dur: 0.8, y: 30 })}>
          From handwritten notes to <Hl t={t} at={25.2}>new indicators.</Hl>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 70 }}>
          <div style={{ width: 640, flex: 'none', borderRadius: 18, overflow: 'hidden', boxShadow: '0 24px 60px rgba(20,40,10,.18)', transform: 'rotate(-1.5deg)', ...enter(t, 22.72, { y: 30, scale: 0.9 }) }}>
            <Img src={img('notes')} style={{ width: 640, display: 'block' }} />
          </div>
          <Arrow t={t} at={24.3} w={170} />
          <div className="kit-card kit-ui" style={{ width: 760, padding: '26px 28px', ...enter(t, 26.32, { y: 30 }) }}>
            <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 18 }}>AI fluency matrix</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              {[1, 2, 3, 4].map((l, i) => (
                <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 19, fontWeight: 700, color: GREEN, letterSpacing: '.06em', textTransform: 'uppercase' }}>Level {l}</div>
                  {[0, 1].map((r) => (
                    <div key={r} style={{ height: 22, borderRadius: 6, background: '#ECECE6' }} />
                  ))}
                  {[0, 1].map((r) => (
                    <div key={`n${r}`} style={{ height: 22, borderRadius: 6, background: LIME, ...enter(t, 27.0 + i * 0.15 + r * 0.1, { y: 0, scale: 0.4, easing: BACK }) }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 4 — The page */}
      <Scene t={t} index={3} pad={false}>
        <Shot
          t={t}
          appear={28.2}
          srcs={[{ at: 0, src: img('notes') }]}
          imgW={NOTES_W}
          imgH={NOTES_H}
          left={260}
          top={80}
          width={1400}
          cam={[
            { at: 30.6, x: 380, y: 300, s: 1.12, dur: 2.0 },
            { at: 33.3, x: 540, y: 290, s: 1, dur: 0.8 },
          ]}
          rings={[
            { at: 34.0, until: 37.4, x: 168, y: 40, w: 130, h: 62 },
            { at: 34.25, until: 37.4, x: 725, y: 20, w: 115, h: 50 },
            { at: 34.5, until: 37.4, x: 220, y: 288, w: 125, h: 60 },
            { at: 34.75, until: 37.4, x: 740, y: 240, w: 110, h: 50 },
          ]}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', gap: 20 }}>
          <div className="kit-pill" style={enter(t, 31.36, { y: 12 })}>Early ideas, four levels</div>
          <Arrow t={t} at={36.3} w={110} />
          <div className="kit-pill" style={{ borderColor: GREEN, background: LIME_SOFT, ...enter(t, 37.6, { y: 12 }) }}>More specific indicators</div>
        </div>
      </Scene>

      {/* 5 — Mobile: + then Camera or Photos */}
      <Scene t={t} index={4} pad={false}>
        <Shot
          t={t}
          appear={39.4}
          phone
          srcs={[
            { at: 0, src: img('phone-home') },
            { at: 43.5, src: img('phone-menu') },
          ]}
          imgW={PHONE_W}
          imgH={PHONE_H}
          left={300}
          top={96}
          width={392}
          cam={[
            { at: 41.9, x: 462, y: 1640, s: 1.35, dur: 0.9 },
            { at: 43.7, x: 462, y: 1000, s: 1, dur: 0.8 },
          ]}
          taps={[
            { at: 43.04, x: 167, y: 1832 },
            { at: 46.0, x: 438, y: 1100 },
          ]}
          rings={[
            { at: 45.6, until: 49.9, x: 310, y: 972, w: 256, h: 256 },
            { at: 50.2, x: 40, y: 972, w: 256, h: 256 },
          ]}
        />
        <div style={{ position: 'absolute', left: 860, top: 200, width: 980 }}>
          <div className="kit-label" style={enter(t, 39.6, { y: 14 })}>On mobile</div>
          <div className="kit-h2" style={enter(t, 39.8, { dur: 0.8, y: 30 })}>Attach the notes from your phone.</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 56 }}>
            {(
              [
                ['Open the Gemini app', 40.64],
                ['Tap + next to the prompt box', 42.8],
                ['Camera: take a photo of the page', 45.68],
                ['Photos: if you already took it', 50.24],
              ] as const
            ).map(([w, at], i) => (
              <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 32, ...enter(t, at, { x: -24, y: 0 }) }}>
                <span style={{ width: 46, height: 46, borderRadius: '50%', background: LIME, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700, flex: 'none' }}>{i + 1}</span>
                {w}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 6 — Mobile: other sources */}
      <Scene t={t} index={5} pad={false}>
        <Shot
          t={t}
          appear={51.5}
          phone
          srcs={[
            { at: 0, src: img('phone-menu') },
            { at: 53.9, src: img('phone-menu-more') },
          ]}
          imgW={PHONE_W}
          imgH={PHONE_H}
          left={300}
          top={96}
          width={392}
          rings={[
            { at: 54.64, x: 115, y: 972, w: 256, h: 256 },
            { at: 55.36, x: 384, y: 972, w: 256, h: 256 },
            { at: 56.08, x: 652, y: 972, w: 256, h: 256 },
          ]}
        />
        <div style={{ position: 'absolute', left: 860, top: 170, width: 980 }}>
          <div className="kit-label" style={enter(t, 51.7, { y: 14 })}>Same menu</div>
          <div className="kit-h2" style={enter(t, 51.9, { dur: 0.8, y: 30 })}>
            Or attach from <Hl t={t} at={54.64}>Files</Hl>, <Hl t={t} at={55.36}>Drive</Hl> or <Hl t={t} at={56.08}>Notebooks.</Hl>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 50 }}>
            {(
              [
                ['iPhone', 'Some options may be under More Uploads', 57.44],
                ['Google Drive', 'Works on both iPhone and Android', 61.12],
                ['Work or school account', "Access depends on your organization's settings", 64.92],
              ] as const
            ).map(([h, b, at]) => (
              <div key={h} className="kit-card kit-ui" style={{ padding: '20px 26px', ...enter(t, at, { y: 20 }) }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: GREEN, letterSpacing: '.06em', textTransform: 'uppercase' }}>{h}</div>
                <div style={{ fontSize: 30, marginTop: 6 }}>{b}</div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 7 — Desktop */}
      <Scene t={t} index={6} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 60 }}>
          <div className="kit-label" style={enter(t, 69.1, { y: 14 })}>On a computer</div>
        </div>
        <WebWindow t={t} at={69.3} left={180} top={130} width={1560} height={760}>
          <div className="kit-ui" style={{ position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <GemStar size={52} />
            <div style={{ fontFamily: 'Public Sans', fontSize: 50, color: INK }}>Hello, Jen</div>
          </div>
          <div style={{ position: 'absolute', left: 330, top: 520 }}>
            <PromptBox w={900} plusOn={(t >= 73.0 && t < 76.0) || (t >= 78.9 && t < 81.8)}>
              {t >= 76.4 ? <Chip kind="photo" name="notes.jpg" style={enter(t, 76.4, { y: 0, scale: 0.6, easing: BACK })} /> : null}
            </PromptBox>
          </div>
          {/* + menu (opens on each click of +) */}
          {(() => {
            const open = prog(t, 73.2, 0.3) * (1 - prog(t, 75.6, 0.25)) + prog(t, 79.1, 0.3) * (1 - prog(t, 81.6, 0.3));
            if (open <= 0) return null;
            const hl = t >= 80.64 ? 1 : t >= 74.4 && t < 76 ? 0 : -1;
            return (
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: 340, top: 320, width: 380, padding: 10, borderRadius: 18, boxShadow: '0 18px 44px rgba(0,0,0,.14)', opacity: open, transform: `translateY(${(1 - open) * 14}px)`, zIndex: 5 }}>
                {(
                  [
                    ['doc', 'Upload files'],
                    ['sheet', 'Add from Drive'],
                    ['photo', 'Photos'],
                  ] as const
                ).map(([k, w], i) => (
                  <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, fontSize: 26, background: i === hl ? LIME_SOFT : 'transparent', fontWeight: i === hl ? 600 : 400 }}>
                    <MatIcon kind={k} size={30} /> {w}
                  </div>
                ))}
              </div>
            );
          })()}
          <Cursor
            t={t}
            keys={[
              { at: 70.6, x: 900, y: 420 },
              { at: 72.2, x: 377, y: 561, click: true },
              { at: 73.6, x: 440, y: 359, click: true },
              { at: 78.2, x: 377, y: 627, click: true },
              { at: 79.9, x: 450, y: 417, click: true },
            ]}
          />
        </WebWindow>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 920, display: 'flex', justifyContent: 'center', gap: 20 }}>
          <div className="kit-pill" style={enter(t, 74.4, { y: 12 })}>+ › Upload files</div>
          <div className="kit-pill" style={enter(t, 80.64, { y: 12 })}>+ › Add from Drive</div>
        </div>
      </Scene>

      {/* 8 — Prompt 1: transcribe */}
      <Scene t={t} index={7} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 190, width: 600 }}>
          <div className="kit-label" style={enter(t, 82.1, { y: 14 })}>Step 1 · Check</div>
          <div className="kit-h2" style={enter(t, 82.3, { dur: 0.8, y: 30 })}>
            How did it read <Hl t={t} at={86.48}>my handwriting?</Hl>
          </div>
          <p className="kit-body kit-muted" style={{ marginTop: 34, ...enter(t, 83.2, { y: 14 }) }}>
            Before asking for new ideas.
          </p>
        </div>
        <WebWindow t={t} at={82.4} left={760} top={170} width={1080} height={680}>
          <div style={{ position: 'absolute', right: 40, top: 40, width: 860, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14 }}>
            <div style={{ width: 360, borderRadius: 18, overflow: 'hidden', border: `2px solid ${LINE}`, ...enter(t, 83.0, { y: 20 }) }}>
              <Img src={img('notes')} style={{ width: 360, display: 'block' }} />
            </div>
            <div className="kit-ui" style={{ background: '#EEF2F8', borderRadius: '26px 6px 26px 26px', padding: '26px 30px', fontSize: 30, lineHeight: 1.5, ...enter(t, 87.6, { y: 20 }) }}>
              <Hl t={t} at={88.68}>Transcribe the notes</Hl> in this photo <Hl t={t} at={89.6}>in the order they appear.</Hl> Keep the <Hl t={t} at={90.96}>original wording</Hl> and mark anything you can't read as <Hl t={t} at={94.08}>[unclear].</Hl> <Hl t={t} at={95.44}>Save any suggestions for later.</Hl>
            </div>
          </div>
        </WebWindow>
      </Scene>

      {/* 9 — Compare + fix */}
      <Scene t={t} index={8} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 60 }}>
          <div className="kit-label" style={enter(t, 97.0, { y: 14 })}>Compare with the page</div>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 150, width: 840, borderRadius: 18, overflow: 'hidden', boxShadow: '0 24px 60px rgba(20,40,10,.18)', ...enter(t, 97.2, { y: 30 }) }}>
          <Img src={img('notes')} style={{ width: 840, display: 'block' }} />
        </div>
        <div className="kit-ui" style={{ position: 'absolute', left: 100, top: 640, width: 800, fontSize: 26, color: MUTED, ...enter(t, 99.2, { y: 10 }) }}>
          The original
        </div>
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 980, top: 130, width: 860, padding: '26px 34px', ...enter(t, 97.76, { y: 30 }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 600, marginBottom: 14 }}>
            <GemStar size={30} /> Gemini
          </div>
          {LEVELS.map((L) => (
            <div key={L.level} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 23, fontWeight: 700 }}>{L.level}</div>
              {L.notes.map((n) => {
                const misread = n === 'Know when not to use';
                const unclear = n.endsWith('outcomes');
                const fixMis = prog(t, 101.3, 0.5);
                const fixUnc = prog(t, 102.2, 0.5);
                let content: React.ReactNode = n;
                let bg = 'transparent';
                if (misread) {
                  content = fixMis < 0.5 ? 'Know when to use' : 'Know when not to use';
                  bg = t >= 100.2 && t < 101.3 ? 'rgba(194,65,12,.14)' : fixMis > 0 && t < 103.9 ? LIME_SOFT : 'transparent';
                }
                if (unclear) {
                  content = (
                    <>
                      Align AI strategy w/ business{' '}
                      {fixUnc < 0.5 ? <span style={{ background: '#FFF1C2', borderRadius: 6, padding: '0 6px' }}>[unclear]</span> : 'outcomes'}
                    </>
                  );
                  bg = fixUnc > 0 && t < 103.9 ? LIME_SOFT : 'transparent';
                }
                return (
                  <div key={n} style={{ fontSize: 23, lineHeight: 1.45, paddingLeft: 18, borderRadius: 8, background: bg }}>
                    • {content}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 980, top: 730, display: 'flex', gap: 16, alignItems: 'center' }}>
          <div className="kit-pill" style={{ borderColor: RED, ...enter(t, 101.2, { y: 0, scale: 0.7, easing: BACK }) }}>Fix what it misread or missed</div>
        </div>
        <div style={{ position: 'absolute', left: 100, top: 720, display: 'flex', alignItems: 'center', gap: 16, ...enter(t, 103.92, { y: 14, easing: BACK }) }}>
          <Check size={44} />
          <span className="kit-ui" style={{ fontSize: 34, fontWeight: 600 }}>Accurate enough to work from</span>
        </div>
        <div className="kit-ui" style={{ position: 'absolute', left: 100, top: 790, fontSize: 30, color: MUTED, ...enter(t, 105.64, { y: 10 }) }}>
          Now ask Gemini to build on them.
        </div>
      </Scene>

      {/* 10 — Prompt 2 + suggested indicators */}
      <Scene t={t} index={9} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 50 }}>
          <div className="kit-label" style={enter(t, 107.7, { y: 14 })}>Step 2 · Build on the notes</div>
        </div>
        <div className="kit-ui" style={{ position: 'absolute', left: 80, right: 80, top: 120, background: '#EEF2F8', borderRadius: 26, padding: '22px 30px', fontSize: 27, lineHeight: 1.45, ...enter(t, 108.4, { y: 20 }) }}>
          Based on these notes, suggest <Hl t={t} at={110.08}>two additional indicators</Hl> for each AI fluency level. For each indicator, give <Hl t={t} at={113.36}>one observable behavior</Hl> I could use to assess it. <Hl t={t} at={118.0}>Label your suggestions</Hl> so I can distinguish them from my original notes.
        </div>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 300, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
          {LEVELS.map((L, i) => (
            <div key={L.level} className="kit-card kit-ui" style={{ padding: '20px 22px', ...enter(t, 110.6 + i * 0.3, { y: 30 }) }}>
              <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>{L.level}</div>
              <div style={{ fontSize: 18, color: MUTED, lineHeight: 1.4, paddingBottom: 12, borderBottom: `2px solid ${LINE}` }}>
                <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '.1em', marginBottom: 4, ...enter(t, 120.92, { y: 0 }) }}>YOUR NOTES</div>
                {L.notes.map((n) => (
                  <div key={n}>{n}</div>
                ))}
              </div>
              {L.ideas.map(([ind, beh], j) => (
                <div key={ind} style={{ marginTop: 14, ...enter(t, 111.2 + i * 0.3 + j * 0.25, { y: 14 }) }}>
                  <span className="kit-tag" style={{ fontSize: 13, padding: '3px 10px', ...enter(t, 118.2 + i * 0.12 + j * 0.06, { y: 0, scale: 0.5, easing: BACK }) }}>Suggested</span>
                  <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.3, marginTop: 6 }}>{ind}</div>
                  <div style={{ fontSize: 19, lineHeight: 1.35, marginTop: 4, padding: '4px 8px', borderRadius: 8, background: t >= 113.8 + j * 0.2 ? '#F3F7EE' : 'transparent', color: '#333' }}>
                    <b style={{ color: GREEN }}>Look for:</b> {beh}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Scene>

      {/* 11 — Supporting files */}
      <Scene t={t} index={10} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 150, width: 820 }}>
          <div className="kit-label" style={enter(t, 122.1, { y: 14 })}>Same chat</div>
          <div className="kit-h2" style={enter(t, 122.3, { dur: 0.8, y: 30 })}>
            Add a <Hl t={t} at={123.4}>supporting file.</Hl>
          </div>
          <div style={{ marginTop: 60, ...enter(t, 122.8, { y: 20 }) }}>
            <PromptBox w={820} plusOn={t >= 126.4 && t < 127.4} text={t >= 128.56 ? typed(t, 128.56, 'Use the matrix alongside my notes.', 1.6) : undefined}>
              <Chip kind="photo" name="notes.jpg" />
              {t >= 126.64 && <Chip kind="sheet" name="AI fluency matrix.xlsx" style={enter(t, 126.64, { y: 0, scale: 0.6, easing: BACK })} />}
              {t >= 135.9 && <Chip kind="shot" name="chart.png" style={{ borderColor: GREEN, ...enter(t, 135.9, { y: 0, scale: 0.6, easing: BACK }) }} />}
            </PromptBox>
          </div>
        </div>
        {/* document with a chart, cropped to just the chart */}
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 1000, top: 130, width: 760, height: 780, padding: '40px 46px', overflow: 'hidden', ...enter(t, 131.6, { y: 30 }) }}>
          {[0.9, 0.75, 0.82].map((w, i) => (
            <div key={i} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: '#ECECE6', marginBottom: 16 }} />
          ))}
          <div style={{ position: 'relative', marginTop: 30, height: 340 }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', gap: 34, padding: '20px 40px', borderLeft: `3px solid ${LINE}`, borderBottom: `3px solid ${LINE}` }}>
              {[0.35, 0.55, 0.7, 0.9].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h * 100}%`, background: i === 3 ? LIME : '#BFD9A8', borderRadius: '8px 8px 0 0', transformOrigin: 'bottom', transform: `scaleY(${prog(t, 132.4 + i * 0.1, 0.6)})` }} />
              ))}
            </div>
            <div style={{ position: 'absolute', inset: -18, border: `4px dashed ${GREEN}`, borderRadius: 14, boxShadow: `0 0 0 4000px rgba(255,255,255,${0.7 * prog(t, 136.88, 0.5)})`, opacity: prog(t, 132.8, 0.4) }} />
          </div>
          {[0.8, 0.6, 0.85, 0.7].map((w, i) => (
            <div key={i} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: '#ECECE6', marginTop: i === 0 ? 50 : 16 }} />
          ))}
        </div>
        <div className="kit-pill" style={{ position: 'absolute', left: 1180, top: 940, ...enter(t, 136.0, { y: 12 }) }}>Screenshot just the chart</div>
      </Scene>

      {/* 12 — File types and limits */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 137.9, { y: 14 })}>What you can attach</div>
        <div className="kit-h2" style={enter(t, 138.1, { dur: 0.8, y: 30 })}>Gemini works with many kinds of file.</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 70 }}>
          {(
            [
              ['doc', 'Documents', 139.6],
              ['sheet', 'Spreadsheets', 140.48],
              ['photo', 'Photos', 141.44],
              ['audio', 'Recordings', 142.44],
            ] as const
          ).map(([k, w, at]) => (
            <div key={w} className="kit-card kit-ui" style={{ width: 400, height: 200, padding: '28px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', ...enter(t, at, { y: 30, easing: BACK }) }}>
              <MatIcon kind={k} size={64} />
              <div style={{ fontSize: 32, fontWeight: 600 }}>{w}</div>
            </div>
          ))}
        </div>
        <div className="kit-card kit-ui" style={{ marginTop: 50, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 22, background: '#FBFBF8', ...enter(t, 143.44, { y: 20 }) }}>
          <span className="kit-tag">Varies</span>
          <span style={{ fontSize: 32 }}>
            File types and upload limits depend on your <Hl t={t} at={147.6}>account and plan.</Hl>
          </span>
        </div>
      </Scene>

      {/* 13 — Check your policy */}
      <Scene t={t} index={12}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 620px', gap: 90, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 149.0, { y: 14 })}>Before you upload a work file</div>
            <div className="kit-h2" style={enter(t, 149.2, { dur: 0.8, y: 30 })}>
              Check what you're <Hl t={t} at={153.36}>allowed to share.</Hl>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 50 }}>
              {(
                [
                  ["Check your company's policy", 151.36],
                  ['Share only the page or chart you need', 155.56],
                  ['Remove sensitive details', 159.44],
                ] as const
              ).map(([w, at]) => (
                <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, ...enter(t, at, { x: -24, y: 0 }) }}>
                  <Check size={38} /> {w}
                </div>
              ))}
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '40px 44px', height: 620, ...enter(t, 150.0, { y: 30 }) }}>
            <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 26 }}>Q3 team review</div>
            {[
              [0.9, false],
              [0.7, true],
              [0.85, false],
              [0.6, true],
              [0.8, false],
              [0.75, false],
              [0.5, true],
              [0.88, false],
            ].map(([w, secret], i) => (
              <div key={i} style={{ position: 'relative', height: 20, width: `${(w as number) * 100}%`, marginBottom: 26 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: '#ECECE6' }} />
                {secret && <div style={{ position: 'absolute', left: -4, top: -6, bottom: -6, borderRadius: 6, background: INK, width: `${prog(t, 159.6 + i * 0.12, 0.5, IN_OUT) * 104}%` }} />}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 14 — Always check */}
      <Scene t={t} index={13} padStyle={{ opacity: 1 - prog(t, 175.4, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 161.8, { y: 14 })}>Once the file is in</div>
        <div className="kit-h1" style={enter(t, 162.0, { dur: 0.9, y: 34 })}>
          Always check what <Hl t={t} at={164.96}>Gemini picked up.</Hl>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 80 }}>
          {(
            [
              ['Ask what it can read', 166.4],
              ['Flag anything unclear', 168.4],
              ['Compare with the original', 170.88],
            ] as const
          ).map(([w, at], i) => (
            <React.Fragment key={w}>
              {i > 0 && <div style={{ fontSize: 40, color: MUTED, ...enter(t, at - 0.2, { y: 0 }) }}>›</div>}
              <div className="kit-pill" style={{ fontSize: 32, ...enter(t, at, { y: 20, easing: BACK }) }}>{w}</div>
            </React.Fragment>
          ))}
        </div>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 60, ...enter(t, 173.48, { y: 18 }) }}>
          <Hl t={t} at={173.92}>Then build on it.</Hl>
        </p>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const GeminiAttachFiles: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_ATTACH_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI" title="Prompting with Artifacts in Gemini" />
    </Sequence>
    <Sequence from={GEMINI_ATTACH_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
