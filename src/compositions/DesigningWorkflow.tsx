import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import { VO_WARP } from './designing-workflow-warp';
import { BACK, Check, Cross, FileIcon, GREEN, INK, IN_OUT, KIT_CSS, LIME, LIME_SOFT, LINE, MUTED, RED, clamp, enter, makeScene, markStyle, prog, typed } from '../kit';

loadSerif();
loadSans();

// Day 4 · Designing the workflow. Built from the transcript only (storyboard:
// src/data/day4-designing-the-workflow.storyboard.md). VO: public/audio/day4-designing-the-workflow.mp3 (229.72s, Daan, eleven_v4).
// Every cue is in SECONDS of the VO, from the word timestamps in src/data/day4-designing-the-workflow.transcript.json.
// A 90-frame green title card precedes the VO.
//
// One visual thread: a leader's week of task cards -> two mindset shifts -> GED-RT filter -> matched to a team of AI -> placed in a workflow.

export const DESIGNING_WORKFLOW_DURATION_S = 229.72;
export const DESIGNING_WORKFLOW_TITLE_FRAMES = 90;

// Scene starts in CUE seconds (the first VO's clock, which every cue below is written in).
const SCENE_CUES: [number, string][] = [
  [0, 'Where do I use AI?'],
  [13.3, 'Level 1 to Level 2'],
  [28.1, 'Two shifts'],
  [34.5, 'Shift 1: tool to team member'],
  [53.7, 'Shift 2: a team of AI'],
  [72.0, 'The question changes'],
  [84.2, 'GED-RT'],
  [98.8, 'The five questions'],
  [128.6, 'The filter'],
  [141.0, 'Task to AI'],
  [182.3, 'Level 2 in practice'],
  [197.5, 'The next shift'],
  [205.5, 'The foundation'],
];
const Scene = makeScene(SCENE_CUES.map((s) => s[0]));

// The VO was re-recorded after the cues were written. VO_WARP maps each word of the current VO (seconds)
// to the same word in the first one, so `t` below stays in cue seconds and every reveal lands on its word.
const warp = (x: number, pairs: [number, number][]) => {
  if (x <= pairs[0][0]) return pairs[0][1] + (x - pairs[0][0]);
  for (let i = 1; i < pairs.length; i++) {
    const [a0, b0] = pairs[i - 1], [a1, b1] = pairs[i];
    if (x <= a1) return b0 + ((x - a0) / (a1 - a0)) * (b1 - b0);
  }
  const [aL, bL] = pairs[pairs.length - 1];
  return bL + (x - aL);
};
const toCue = (voSeconds: number) => warp(voSeconds, VO_WARP);

// Scene starts in VO seconds (for the preview's scene list). Regenerated with the warp table.
export const DESIGNING_WORKFLOW_SCENES: [number, string][] = [
  [0.0, 'Where do I use AI?'],
  [14.66, 'Level 1 to Level 2'],
  [31.82, 'Two shifts'],
  [39.59, 'Shift 1: tool to team member'],
  [59.15, 'Shift 2: a team of AI'],
  [77.53, 'The question changes'],
  [91.5, 'GED-RT'],
  [106.96, 'The five questions'],
  [138.95, 'The filter'],
  [150.38, 'Task to AI'],
  [192.43, 'Level 2 in practice'],
  [209.15, 'The next shift'],
  [218.57, 'The foundation'],
];

// ---------- small pieces ----------

const abs = (left: number, top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: 'absolute', left, top, ...extra });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const AiGlyph: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx="12" cy="12" r="12" fill={LIME} />
    <path d="M12 4.5 C12.6 9.4 14.6 11.4 19.5 12 C14.6 12.6 12.6 14.6 12 19.5 C11.4 14.6 9.4 12.6 4.5 12 C9.4 11.4 11.4 9.4 12 4.5Z" fill="#fff" />
  </svg>
);
const YouGlyph: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx="12" cy="12" r="12" fill={INK} />
    <circle cx="12" cy="9.3" r="3.6" fill="#fff" />
    <path d="M5.6 19.2c1.2-3.3 3.6-4.9 6.4-4.9s5.2 1.6 6.4 4.9" fill="#fff" />
  </svg>
);
const Wrench: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3.4 17.6a1.9 1.9 0 0 0 2.7 2.7l5.4-5.4a4.5 4.5 0 0 0 5.9-5.9l-2.6 2.6-2.4-.3-.3-2.4z" fill="#EDEDE8" stroke="#9A9A92" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);
const Bubble: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" fill="#fff" stroke={GREEN} strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="7.5" y="7.5" width="9" height="1.8" rx=".9" fill={LIME} />
    <rect x="7.5" y="11" width="6" height="1.8" rx=".9" fill={LINE} />
  </svg>
);
const Sheet: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="3.5" y="4" width="17" height="16" rx="2" fill="#fff" stroke={GREEN} strokeWidth="1.5" />
    <path d="M3.5 9.3h17M3.5 14.6h17M9.2 4v16M14.8 4v16" stroke={GREEN} strokeWidth="1.1" />
    <rect x="9.8" y="10" width="4.4" height="4" fill={LIME_SOFT} />
  </svg>
);
const Gear: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    {[0, 45, 90, 135].map((a) => (
      <rect key={a} x="10.4" y="2.5" width="3.2" height="19" rx="1.2" fill={GREEN} transform={`rotate(${a} 12 12)`} />
    ))}
    <circle cx="12" cy="12" r="6.6" fill={GREEN} />
    <circle cx="12" cy="12" r="3" fill="#fff" />
  </svg>
);

const TaskCard: React.FC<{ label: string; style?: React.CSSProperties; accent?: string; fontSize?: number; children?: React.ReactNode }> = ({ label, style, accent = LINE, fontSize = 25, children }) => (
  <div
    className="kit-card kit-ui"
    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', height: 72, borderRadius: 16, fontSize, fontWeight: 600, boxShadow: '0 6px 18px rgba(0,0,0,.05)', whiteSpace: 'nowrap', ...style }}
  >
    <span style={{ width: 8, height: 30, borderRadius: 4, background: accent, flex: 'none' }} />
    <span style={{ flex: 1 }}>{label}</span>
    {children}
  </div>
);

const Tile: React.FC<{ ch: string; size: number; on?: number; style?: React.CSSProperties }> = ({ ch, size, on = 0, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.18,
      border: `3px solid ${on > 0.5 ? GREEN : LINE}`,
      background: on > 0.5 ? LIME_SOFT : '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'IBM Plex Serif',
      fontSize: size * 0.62,
      color: on > 0.5 ? GREEN : '#B5B5AE',
      boxSizing: 'border-box',
      flex: 'none',
      ...style,
    }}
  >
    {ch}
  </div>
);

const Strike: React.FC<{ p: number; color?: string }> = ({ p, color = RED }) => (
  <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: color, borderRadius: 2, transformOrigin: 'left', transform: `scaleX(${p})` }} />
);

// ---------- data ----------

const WEEK: [string, string[]][] = [
  ['Mon', ['Inbox triage', '1:1 coaching']],
  ['Tue', ['Rewrite team update', 'Policy questions']],
  ['Wed', ['Weekly status report']],
  ['Thu', ['Vendor comparison', 'Board negotiation']],
  ['Fri', ['Inbox triage', 'Weekly status report']],
];
const AI_TYPES = ['Chat-based AI', 'Embedded AI', 'Automation', 'Retrieval AI', 'Analyst AI'];
const WORK_AREAS = ['Writing', 'Email & docs', 'Routine workflows', 'Knowledge', 'Analysis'];
const FILTER_TASKS: [string, boolean][] = [
  ['Inbox triage', true],
  ['1:1 coaching', false],
  ['Rewrite team update', true],
  ['Policy questions', true],
  ['Board negotiation', false],
  ['Weekly status report', true],
  ['Vendor comparison', true],
];
const CRITERIA: { ch: string; name: string; def: string; at: number }[] = [
  { ch: 'G', name: 'General', def: 'No hidden or highly specialized context needed', at: 99.94 },
  { ch: 'E', name: 'Error-friendly', def: 'Mistakes are easy to review and edit', at: 106.92 },
  { ch: 'D', name: 'Digital', def: 'Happens in documents, messages, spreadsheets, systems', at: 111.88 },
  { ch: 'R', name: 'Recurring', def: 'Shows up often, or eats outsized time', at: 116.96 },
  { ch: 'T', name: 'Toil', def: "Low-joy work you wouldn't miss", at: 123.36 },
];
const MATCHES: { task: string; ex: string; taskAt: number; ai: string; aiAt: number; chips: [string, number][] }[] = [
  { task: 'Fast thinking, drafting, rewriting', ex: 'Rewrite team update', taskAt: 143.2, ai: 'Chat-based AI', aiAt: 146.04, chips: [] },
  { task: 'Lives in email and documents', ex: 'Inbox triage', taskAt: 150.02, ai: 'Embedded AI', aiAt: 153.34, chips: [['Gemini', 156.86], ['Copilot', 158.0]] },
  { task: 'Same workflow every week or month', ex: 'Weekly status report', taskAt: 160.08, ai: 'Automation', aiAt: 162.78, chips: [] },
  { task: 'Answers from many internal documents', ex: 'Policy questions', taskAt: 166.78, ai: 'Retrieval AI', aiAt: 169.82, chips: [['Gemini Notebook', 172.14]] },
  { task: 'Comparison or structured analysis', ex: 'Vendor comparison', taskAt: 174.94, ai: 'Analyst AI', aiAt: 177.3, chips: [['Deep research', 180.16]] },
];

// ---------- scenes ----------

const SceneQuestion: React.FC<{ t: number }> = ({ t }) => {
  const buzzIn = prog(t, 10.8, 0.6);
  const buzzOut = prog(t, 12.1, 1.0, IN_OUT);
  const gridDim = 1 - 0.55 * buzzIn * (1 - buzzOut);
  const q = 'Where do I actually use AI in my ';
  const qa = 'day-to-day work?';
  const all = typed(t, 4.6, q + qa, 2.8);
  let k = 0;
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 0.4, { y: 12 }))}>The most practical question</div>
      <div className="kit-h2" style={abs(80, 150, { width: 1760, fontSize: 68 })}>
        {all.slice(0, q.length)}
        <span className="kit-mark" style={markStyle(t, 7.3)}>{all.slice(q.length)}</span>
        {t > 4.6 && t < 7.6 && <span style={{ display: 'inline-block', width: 4, height: 62, background: INK, marginLeft: 4, verticalAlign: -8 }} />}
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: gridDim, filter: `blur(${3 * buzzIn * (1 - buzzOut)}px)` }}>
        {WEEK.map(([day, tasks], c) => (
          <div key={day} style={abs(80 + c * 357, 330, { width: 332 })}>
            <div className="kit-ui" style={{ fontSize: 24, fontWeight: 600, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', paddingBottom: 12, borderBottom: `3px solid ${LINE}`, ...enter(t, 0.3 + c * 0.08, { y: 10 }) }}>{day}</div>
            {tasks.map((task, r) => {
              const at = 0.7 + k++ * 0.36;
              return <TaskCard key={task + r} label={task} style={{ marginTop: 18, ...enter(t, at, { y: -40, easing: BACK, dur: 0.5 }) }} />;
            })}
          </div>
        ))}
      </div>
      {[
        ['Agents', 300, 520],
        ['Prompts', 760, 470],
        ['Models', 1240, 540],
        ['Copilots', 520, 680],
        ['Automation', 1010, 700],
        ['Reasoning', 1480, 660],
      ].map(([w, x, y], i) => (
        <div
          key={w as string}
          className="kit-pill"
          style={abs(x as number, (y as number) - buzzOut * 200, {
            fontSize: 34,
            opacity: prog(t, 10.8 + i * 0.09, 0.4) * (1 - buzzOut),
            filter: `blur(${buzzOut * 10}px)`,
            transform: `scale(${0.8 + 0.2 * prog(t, 10.8 + i * 0.09, 0.4, BACK)})`,
            boxShadow: '0 10px 30px rgba(0,0,0,.08)',
            color: MUTED,
          })}
        >
          {w}
        </div>
      ))}
      <div className="kit-ui" style={abs(80, 860, { fontSize: 30, color: MUTED, fontStyle: 'italic', ...enter(t, 12.2, { y: 10 }), opacity: prog(t, 12.2) })}>
        Until you can answer it, everything else stays theoretical.
      </div>
    </>
  );
};

const SceneFluency: React.FC<{ t: number }> = ({ t }) => {
  const names = ['Experimentation', 'Collaboration'];
  const on1 = prog(t, 16.8, 0.5);
  const on2 = prog(t, 19.46, 0.5);
  const thread = prog(t, 25.26, 1.6, IN_OUT);
  const dayX = (i: number) => 256 + i * 352;
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 13.6, { y: 12 }))}>Lead with AI Fluency matrix</div>
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 130 + i * 85;
        const active = i === 0 ? on1 * (1 - on2 * 0.6) : i === 1 ? on2 : 0;
        return (
          <div
            key={i}
            style={abs(80 + i * 355, 600 - h, {
              width: 340,
              height: h,
              borderRadius: '18px 18px 0 0',
              background: i === 1 && on2 > 0.5 ? LIME : active > 0.3 ? LIME_SOFT : '#F3F3EF',
              border: `2px solid ${active > 0.3 ? GREEN : LINE}`,
              boxSizing: 'border-box',
              padding: 24,
              ...enter(t, 13.8 + i * 0.12, { y: 30 }),
            })}
          >
            <div className="kit-ui" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '.1em', color: i < 2 ? INK : '#A9A9A2' }}>LEVEL {i + 1}</div>
            {i < 2 && (
              <div className="kit-h3" style={{ fontSize: 36, marginTop: 8, ...enter(t, i === 0 ? 16.8 : 19.46, { y: 10 }) }}>
                {names[i]}
              </div>
            )}
          </div>
        );
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${250} ${600 - 160} C ${330} ${330}, ${520} ${300}, ${580} ${600 - 230}`} fill="none" stroke={GREEN} strokeWidth={5} strokeLinecap="round" strokeDasharray="460" strokeDashoffset={460 * (1 - prog(t, 18.6, 0.9, IN_OUT))} />
        <line x1={80} y1={790} x2={1840} y2={790} stroke={LINE} strokeWidth={6} strokeLinecap="round" opacity={prog(t, 21.7)} />
        {thread > 0.01 && <line x1={80} y1={790} x2={80 + 1760 * thread} y2={790} stroke={LIME} strokeWidth={10} strokeLinecap="round" />}
        {[0.12, 0.47, 0.83].map((f, i) => (
          <circle key={f} cx={80 + 1760 * f} cy={790} r={14 * prog(t, 23.7 + i * 0.25, 0.4, BACK)} fill={LIME} opacity={1 - thread * 0.0} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={dayX(i)} cy={790} r={12 * prog(t, 25.6 + i * 0.25, 0.4, BACK)} fill={GREEN} />
        ))}
      </svg>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => (
        <div key={d} className="kit-ui" style={abs(dayX(i) - 60, 820, { width: 120, textAlign: 'center', fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.1em', opacity: prog(t, 21.8) })}>
          {d.toUpperCase()}
        </div>
      ))}
      <div className="kit-h3" style={abs(80, 680, { fontSize: 38, opacity: prog(t, 22.0) * (1 - prog(t, 25.0, 0.3)) })}>Something you try occasionally</div>
      <div className="kit-h3" style={abs(80, 680, { fontSize: 38, opacity: prog(t, 25.3, 0.5) })}>
        Part of how <span className="kit-mark" style={markStyle(t, 26.4)}>work actually gets done</span>
      </div>
    </>
  );
};

const SceneTwoShifts: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div className="kit-label" style={abs(80, 90, enter(t, 28.4, { y: 12 }))}>Before the how</div>
    <div className="kit-h2" style={abs(80, 150, { width: 900, ...enter(t, 29.6, { y: 20 }) })}>
      First, change how we <span className="kit-mark" style={markStyle(t, 33.2)}>think about AI.</span>
    </div>
    <div style={abs(110, 330, { fontFamily: 'IBM Plex Serif', fontSize: 440, lineHeight: 1, color: GREEN, ...enter(t, 31.5, { scale: 0.6, y: 0, easing: BACK }) })}>2</div>
    <div className="kit-h3" style={abs(400, 560, { fontSize: 48, ...enter(t, 32.3, { x: -20, y: 0 }) })}>major shifts</div>
    {['Shift 1', 'Shift 2'].map((s, i) => (
      <div
        key={s}
        className="kit-card"
        style={abs(1020 + i * 420, 290, {
          width: 380,
          height: 500,
          background: i === 0 ? LIME_SOFT : '#F3F3EF',
          borderColor: i === 0 ? GREEN : LINE,
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 16px 40px rgba(0,0,0,.08)',
          ...enter(t, 32.3 + i * 0.25, { y: 60, easing: BACK }),
          transform: `${enter(t, 32.3 + i * 0.25, { y: 60, easing: BACK }).transform} rotate(${i === 0 ? -3 : 3}deg)`,
        })}
      >
        <div className="kit-h3" style={{ fontSize: 46 }}>{s}</div>
      </div>
    ))}
  </>
);

const SceneShift1: React.FC<{ t: number }> = ({ t }) => {
  const flip = prog(t, 37.9, 0.7, IN_OUT);
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const badge = flip >= 0.5;
  const role2 = prog(t, 47.94, 0.5);
  const sw = prog(t, 50.96, 0.5);
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 34.8, { y: 12 }))}>Shift 1</div>
      <div className="kit-h2" style={abs(80, 150, { width: 1760 })}>
        <span style={enter(t, 35.0, { y: 16 })}>From AI as a </span>
        <span style={{ ...enter(t, 37.04, { y: 16 }), display: 'inline-block' }}>tool</span>
        <span style={enter(t, 37.6, { y: 16 })}> to AI as a </span>
        <span style={{ ...enter(t, 38.4, { y: 16 }), display: 'inline-block' }}>
          <span className="kit-mark" style={markStyle(t, 38.7)}>team member</span>
        </span>
      </div>
      <div
        className="kit-card"
        style={abs(160, 310, {
          width: 600,
          height: 520,
          transform: `scaleX(${sx})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          background: badge ? '#fff' : '#FAFAF7',
          borderColor: badge ? GREEN : LINE,
          boxShadow: '0 20px 50px rgba(0,0,0,.08)',
          opacity: prog(t, 36.3, 0.5),
        })}
      >
        {badge ? (
          <>
            <div style={{ width: 600, height: 54, background: LIME, borderRadius: '20px 20px 0 0', position: 'absolute', top: 0 }} />
            <AiGlyph size={170} />
            <div className="kit-h2" style={{ fontSize: 64 }}>AI</div>
            <div style={{ position: 'relative', height: 50, width: 520, textAlign: 'center' }}>
              <div className="kit-ui" style={{ position: 'absolute', inset: 0, fontSize: 36, fontWeight: 600, color: GREEN, opacity: 1 - role2 }}>Team member</div>
              <div className="kit-ui" style={{ position: 'absolute', inset: 0, fontSize: 36, fontWeight: 600, color: GREEN, opacity: role2 }}>Digital teammate</div>
            </div>
          </>
        ) : (
          <>
            <Wrench size={210} />
            <div className="kit-h2" style={{ fontSize: 64, color: MUTED }}>Tool</div>
          </>
        )}
      </div>
      <div style={abs(900, 330, { width: 940, display: 'flex', flexDirection: 'column', gap: 40 })}>
        <div style={enter(t, 40.26, { y: 14 })}>
          <span className="kit-tag" style={{ fontSize: 24, padding: '10px 22px' }}>Top 1% of AI leaders</span>
        </div>
        <div className="kit-row" style={{ gap: 22, ...enter(t, 44.1, { y: 14 }), opacity: prog(t, 44.1) * (1 - 0.45 * prog(t, 46.8)) }}>
          <Cross size={44} />
          <span className="kit-body" style={{ position: 'relative', fontSize: 40 }}>
            A one-off tool, used now and then
            <Strike p={prog(t, 46.74, 0.5)} />
          </span>
        </div>
        <div className="kit-row" style={{ gap: 22, ...enter(t, 47.94, { y: 14 }) }}>
          <Check size={44} />
          <span className="kit-body" style={{ fontSize: 40, fontWeight: 600 }}>A digital teammate</span>
        </div>
        <div className="kit-body" style={{ fontSize: 40, ...enter(t, 49.56, { y: 14 }) }}>
          <span style={{ position: 'relative', color: sw > 0.5 ? MUTED : INK }}>
            something
            <Strike p={sw} color={MUTED} />
          </span>
          <span style={{ ...enter(t, 50.96, { y: 10 }), display: 'inline-block', marginLeft: 16 }}>
            <span className="kit-mark" style={{ ...markStyle(t, 51.3), fontWeight: 600 }}>someone</span>
          </span>
          <span style={{ ...enter(t, 52.2, { y: 10 }), display: 'inline-block', marginLeft: 12 }}>to collaborate with</span>
        </div>
      </div>
    </>
  );
};

const RoleBadge: React.FC<{ name: string; nameOn: number; style?: React.CSSProperties; w?: number }> = ({ name, nameOn, style, w = 300 }) => (
  <div className="kit-card" style={{ width: w, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, borderColor: nameOn > 0.5 ? GREEN : LINE, boxShadow: '0 14px 34px rgba(0,0,0,.07)', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 30, background: LIME }} />
    <AiGlyph size={104} />
    <div className="kit-ui" style={{ position: 'relative', height: 40, width: w, textAlign: 'center', fontSize: 30, fontWeight: 700 }}>
      <span style={{ position: 'absolute', inset: 0, opacity: 1 - nameOn }}>AI</span>
      <span style={{ position: 'absolute', inset: 0, opacity: nameOn, color: GREEN }}>{name}</span>
    </div>
  </div>
);

const SceneShift2: React.FC<{ t: number }> = ({ t }) => {
  const split = prog(t, 63.22, 1.0, IN_OUT);
  const sweep = prog(t, 66.9, 0.7, IN_OUT);
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 54.0, { y: 12 }))}>Shift 2</div>
      <div className="kit-h2" style={abs(80, 150, { width: 1760 })}>
        <span style={enter(t, 57.9, { y: 16 })}>From one AI </span>
        <span style={{ ...enter(t, 63.0, { y: 16 }), display: 'inline-block' }}>
          to <span className="kit-mark" style={markStyle(t, 63.6)}>a team of AI</span>
        </span>
      </div>
      {['Chatbot #7', 'Another app', 'New plugin', 'AI add-on', 'Yet another tool', 'Browser extension'].map((p, i) => (
        <div
          key={p}
          className="kit-pill"
          style={abs([140, 560, 980, 1400, 360, 1180][i] + sweep * 500, [290, 270, 300, 280, 380, 375][i], {
            fontSize: 26,
            color: MUTED,
            opacity: prog(t, 65.82 + i * 0.1, 0.3) * (1 - sweep),
            transform: `rotate(${[-4, 3, -2, 5, 2, -3][i]}deg) scale(${0.85 + 0.15 * prog(t, 65.82 + i * 0.1, 0.4, BACK)})`,
            boxShadow: '0 8px 20px rgba(0,0,0,.08)',
            zIndex: 5,
          })}
        >
          {p}
        </div>
      ))}
      {AI_TYPES.map((name, i) => {
        const finalX = 80 + i * 365;
        const x = lerp(810, finalX, split);
        const visible = i === 2 ? prog(t, 57.9, 0.6) : split;
        return (
          <div key={name} style={abs(x, 500, { opacity: visible, zIndex: i === 2 ? 3 : 2 })}>
            <div className="kit-ui" style={{ position: 'absolute', top: -90, width: 300, textAlign: 'center', fontSize: 26, fontWeight: 700, color: INK, paddingBottom: 10, borderBottom: `5px solid ${LIME}`, ...enter(t, 69.22 + i * 0.15, { y: 10 }) }}>
              {WORK_AREAS[i]}
            </div>
            <RoleBadge name={name} nameOn={prog(t, 67.52 + i * 0.15, 0.4)} style={{ position: 'relative' }} />
          </div>
        );
      })}
    </>
  );
};

const SceneQuestionChanges: React.FC<{ t: number }> = ({ t }) => {
  const old = 'Which AI tool should I be using today?';
  const struck = prog(t, 77.7, 0.5);
  const seg: [string, number, boolean][] = [
    ['Which parts of ', 77.9, false],
    ['my work', 78.6, true],
    [' deserve AI support, ', 79.8, false],
    ['and what kind of AI', 81.6, true],
    [' is best for it?', 82.7, false],
  ];
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 72.6, { y: 12 }))}>The question changes</div>
      <div className="kit-card" style={abs(80, 240, { width: 1760, padding: '34px 44px', borderRadius: 26, opacity: prog(t, 73.4) * (1 - 0.5 * struck), background: '#FAFAF7' })}>
        <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.1em', marginBottom: 12 }}>FROM</div>
        <div className="kit-h2" style={{ fontSize: 60, position: 'relative', display: 'inline-block', minHeight: 70 }}>
          {typed(t, 74.9, old, 2.3)}
          <Strike p={struck} />
        </div>
      </div>
      <div className="kit-card" style={abs(80, 520, { width: 1760, padding: '34px 44px', borderRadius: 26, borderColor: GREEN, boxShadow: '0 20px 50px rgba(0,0,0,.07)', ...enter(t, 77.6, { y: 30 }) })}>
        <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: GREEN, letterSpacing: '.1em', marginBottom: 12 }}>TO</div>
        <div className="kit-h2" style={{ fontSize: 68 }}>
          {seg.map(([s, at, mark]) => (
            <span key={s} style={{ opacity: prog(t, at, 0.5) }}>
              {mark ? <span className="kit-mark" style={markStyle(t, at + 0.4)}>{s}</span> : s}
            </span>
          ))}
        </div>
      </div>
    </>
  );
};

const GEDRT = ['G', 'E', 'D', '-', 'R', 'T'];
const GedrtRow: React.FC<{ t: number; size: number; stampAt?: number; pulseAt?: number }> = ({ t, size, stampAt, pulseAt }) => {
  let li = 0;
  return (
    <div className="kit-row" style={{ gap: size * 0.13 }}>
      {GEDRT.map((ch, i) => {
        if (ch === '-') return <div key={i} style={{ width: size * 0.22, height: size * 0.06, background: GREEN, borderRadius: 4, opacity: stampAt ? prog(t, stampAt + 0.55, 0.3) : 1 }} />;
        const k = li++;
        const st = stampAt !== undefined ? stampAt + k * 0.25 : -1;
        const pulse = pulseAt !== undefined ? Math.sin(Math.PI * prog(t, pulseAt + k * 0.1, 0.5, IN_OUT)) : 0;
        return (
          <Tile
            key={i}
            ch={ch}
            size={size}
            on={1}
            style={{ ...(stampAt !== undefined ? enter(t, st, { scale: 1.6, y: 0, dur: 0.4, easing: BACK }) : {}), transform: `${stampAt !== undefined ? enter(t, st, { scale: 1.6, y: 0, dur: 0.4, easing: BACK }).transform : ''} scale(${1 + pulse * 0.1})` }}
          />
        );
      })}
    </div>
  );
};

const SceneGedrt: React.FC<{ t: number }> = ({ t }) => {
  const m = prog(t, 90.3, 0.9, IN_OUT);
  return (
    <>
      <div className="kit-label" style={abs(80, 90, { ...enter(t, 85.8, { y: 12 }), opacity: prog(t, 85.8) })}>Our framework for AI adoption</div>
      <div style={abs(0, lerp(390, 150, m), { width: 1920, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(1, 0.55, m)})`, transformOrigin: 'top center' })}>
        <GedrtRow t={t} size={230} stampAt={87.84} pulseAt={95.38} />
      </div>
      <div className="kit-body" style={abs(80, 420, { width: 1760, textAlign: 'center', fontSize: 44, color: MUTED, ...enter(t, 90.6, { y: 14 }) })}>
        Before choosing a tool or a feature,
      </div>
      <div className="kit-h1" style={abs(80, 490, { width: 1760, textAlign: 'center', ...enter(t, 93.2, { y: 20 }) })}>
        <span className="kit-mark" style={markStyle(t, 93.7)}>choose the task.</span>
      </div>
      <div className="kit-row" style={abs(80, 740, { width: 1760, justifyContent: 'center', gap: 22 })}>
        {['Inbox triage', 'Rewrite team update', 'Policy questions', 'Weekly status report', 'Vendor comparison'].map((s, i) => (
          <TaskCard key={s} label={s} fontSize={23} style={{ ...enter(t, 94.3 + i * 0.15, { x: -60, y: 0 }) }} />
        ))}
      </div>
    </>
  );
};

const CriteriaVisual: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  if (i === 0)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, width: 600 }}>
        <div className="kit-ui" style={{ fontSize: 26, fontWeight: 600, color: MUTED, letterSpacing: '.1em', ...enter(t, 101.2, { y: 10 }) }}>DOESN'T DEPEND ON</div>
        {[
          ['Hidden context', 102.86],
          ['Specialist skills', 103.96],
        ].map(([s, at]) => (
          <div key={s as string} className="kit-row kit-card" style={{ gap: 22, padding: '26px 30px', ...enter(t, at as number, { x: 40, y: 0 }) }}>
            <Cross size={46} />
            <span className="kit-body" style={{ fontSize: 38 }}>{s as string}</span>
          </div>
        ))}
      </div>
    );
  if (i === 1) {
    const fixed = prog(t, 110.14, 0.4);
    return (
      <div className="kit-card" style={{ width: 620, padding: 40, borderRadius: 22, boxShadow: '0 16px 40px rgba(0,0,0,.07)' }}>
        {[1, 0.7].map((w, k) => (
          <div key={k} style={{ height: 18, width: `${w * 100}%`, background: '#EDEDE8', borderRadius: 9, marginBottom: 22 }} />
        ))}
        <div className="kit-body" style={{ fontSize: 40, margin: '10px 0 26px' }}>
          Revenue grew 12% in{' '}
          <span style={{ position: 'relative', display: 'inline-block', padding: '0 8px', borderRadius: 8, outline: prog(t, 109.26, 0.3) > 0.5 ? `3px solid ${GREEN}` : 'none' }}>
            <span style={{ color: fixed > 0.5 ? GREEN : RED, fontWeight: 700, borderBottom: fixed > 0.5 ? 'none' : `4px wavy ${prog(t, 108.48, 0.3) > 0.5 ? RED : 'transparent'}` }}>{fixed > 0.5 ? 'Q3' : 'Q2'}</span>
          </span>
          .
        </div>
        <div className="kit-row" style={{ gap: 16 }}>
          <span className="kit-tag" style={enter(t, 109.26, { y: 8 })}>Review</span>
          <span className="kit-tag" style={enter(t, 110.14, { y: 8 })}>Edit</span>
        </div>
      </div>
    );
  }
  if (i === 2)
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '300px 300px', gap: 30 }}>
        {(
          [
            ['Documents', 113.38, <FileIcon key="f" size={80} accent />],
            ['Messages', 113.98, <Bubble key="b" size={80} />],
            ['Spreadsheets', 114.46, <Sheet key="s" size={80} />],
            ['Systems', 115.12, <Gear key="g" size={80} />],
          ] as [string, number, React.ReactNode][]
        ).map(([s, at, icon]) => (
          <div key={s} className="kit-card" style={{ height: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, ...enter(t, at, { scale: 0.7, y: 0, easing: BACK, dur: 0.5 }) }}>
            {icon}
            <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600 }}>{s}</div>
          </div>
        ))}
      </div>
    );
  if (i === 3) {
    let k = 0;
    return (
      <div style={{ width: 620 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
          {['M', 'T', 'W', 'T', 'F'].map((d, c) => (
            <div key={c} className="kit-ui" style={{ textAlign: 'center', fontSize: 22, fontWeight: 600, color: MUTED }}>{d}</div>
          ))}
          {Array.from({ length: 20 }).map((_, n) => {
            const hit = n % 5 === 0 || n % 5 === 3;
            const at = hit ? 117.9 + k++ * 0.13 : 0;
            return (
              <div key={n} style={{ height: 62, borderRadius: 12, background: '#F3F3EF', display: 'grid', placeItems: 'center' }}>
                {hit && <div style={{ width: 30, height: 30, borderRadius: 15, background: LIME, transform: `scale(${prog(t, at, 0.35, BACK)})` }} />}
              </div>
            );
          })}
        </div>
        <div className="kit-ui" style={{ fontSize: 26, fontWeight: 600, marginTop: 40, ...enter(t, 120.3, { y: 10 }) }}>Time spent</div>
        <div style={{ height: 40, borderRadius: 20, background: '#F3F3EF', marginTop: 14, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${85 * prog(t, 120.7, 1.2, IN_OUT)}%`, background: GREEN, borderRadius: 20 }} />
        </div>
      </div>
    );
  }
  const joy = interpolate(t, [124.44, 125.6], [0.75, 0.12], { ...clamp, easing: IN_OUT });
  return (
    <div style={{ width: 620, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <TaskCard label="Reformat the deck. Again." fontSize={30} style={{ height: 96, ...enter(t, 123.5, { y: 14 }), opacity: prog(t, 123.5) * (1 - 0.4 * prog(t, 125.2)) }} />
      <div style={enter(t, 124.3, { y: 10 })}>
        <div className="kit-ui" style={{ fontSize: 26, fontWeight: 600, marginBottom: 14 }}>Joy</div>
        <div style={{ height: 40, borderRadius: 20, background: '#F3F3EF', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${joy * 100}%`, background: joy > 0.4 ? LIME : '#B9B9B0', borderRadius: 20 }} />
        </div>
      </div>
      <div className="kit-row" style={{ gap: 18, ...enter(t, 126.66, { scale: 0.7, y: 0, easing: BACK }) }}>
        <Check size={48} />
        <span className="kit-body" style={{ fontSize: 38, fontWeight: 600 }}>Happy to hand it off</span>
      </div>
    </div>
  );
};

const SceneCriteria: React.FC<{ t: number }> = ({ t }) => {
  const active = CRITERIA.reduce((a, c, i) => (t >= c.at - 0.2 ? i : a), -1);
  return (
    <>
      {CRITERIA.map((c, i) => {
        const on = prog(t, c.at, 0.4);
        const dim = i < active ? 0.45 : 1;
        return (
          <div key={c.ch} className="kit-row" style={abs(80, 120 + i * 156, { gap: 30, width: 900, opacity: prog(t, 98.9 + i * 0.1) * (on > 0 ? dim : 0.5) })}>
            <Tile ch={c.ch} size={120} on={on} style={{ transform: `scale(${1 + 0.08 * Math.sin(Math.PI * prog(t, c.at, 0.5))})` }} />
            <div>
              <div className="kit-h3" style={{ fontSize: 46, opacity: on }}>{c.name}</div>
              <div className="kit-body" style={{ fontSize: 27, color: MUTED, marginTop: 4, ...enter(t, c.at + 0.6, { y: 8 }) }}>{c.def}</div>
            </div>
          </div>
        );
      })}
      <div style={abs(1060, 120, { width: 780, height: 776, borderRadius: 30, background: '#FAFAF7', border: `2px solid ${LINE}`, opacity: prog(t, 99.5) })}>
        {CRITERIA.map((c, i) => {
          const next = i + 1 < CRITERIA.length ? CRITERIA[i + 1].at : 999;
          const o = prog(t, c.at - 0.1, 0.4) * (1 - prog(t, next - 0.35, 0.3));
          if (o <= 0) return null;
          return (
            <div key={c.ch} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: o }}>
              <CriteriaVisual t={t} i={i} />
            </div>
          );
        })}
      </div>
    </>
  );
};

const SceneFilter: React.FC<{ t: number }> = ({ t }) => {
  let passIdx = 0;
  const glow = prog(t, 136.3, 0.5);
  return (
    <>
      <div className="kit-label" style={abs(80, 70, enter(t, 128.8, { y: 12 }))}>The filter</div>
      <div className="kit-h3" style={abs(80, 120, { fontSize: 44, width: 1760, ...enter(t, 137.46, { y: 12 }) })}>
        Once a task passes, choosing the AI becomes <span className="kit-mark" style={markStyle(t, 139.9)}>much simpler.</span>
      </div>
      <div className="kit-ui" style={abs(80, 210, { fontSize: 24, fontWeight: 600, color: MUTED, letterSpacing: '.1em', opacity: prog(t, 128.8) })}>YOUR TASKS</div>
      <div className="kit-ui" style={abs(1470, 210, { fontSize: 24, fontWeight: 600, color: GREEN, letterSpacing: '.1em', ...enter(t, 131.8, { y: 8 }) })}>STRONG CANDIDATES</div>
      <div className="kit-card" style={abs(870, 250, { width: 180, height: 640, borderRadius: 30, borderColor: GREEN, background: LIME_SOFT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: prog(t, 128.7) })}>
        {['G', 'E', 'D', 'R', 'T'].map((ch) => (
          <Tile key={ch} ch={ch} size={100} on={1} />
        ))}
      </div>
      {FILTER_TASKS.map(([label, pass], k) => {
        const t0 = 129.0 + k * 0.7;
        const a = prog(t, t0, 0.5, IN_OUT);
        const b = prog(t, t0 + 0.55, 0.5, IN_OUT);
        const sx = 80, sy = 250 + k * 88;
        const gx = 795, gy = 530;
        let x = lerp(sx, gx, a), y = lerp(sy, gy, a);
        if (pass) {
          const tx = 1470, ty = 250 + passIdx++ * 100;
          x = lerp(x, tx, b);
          y = lerp(y, ty, b);
        } else {
          x = lerp(x, sx, b);
          y = lerp(y, sy, b);
        }
        const done = b > 0.95;
        return (
          <div key={label + k} style={abs(x, y, { width: 370, zIndex: 10, opacity: prog(t, 128.7 + k * 0.05) * (!pass && done ? 0.55 : 1) })}>
            <TaskCard label={label} fontSize={24} style={{ borderColor: pass && glow > 0.5 ? GREEN : LINE, background: pass && glow > 0.5 ? LIME_SOFT : '#fff' }}>
              {done && (pass ? <Check size={34} /> : <Cross size={34} />)}
            </TaskCard>
          </div>
        );
      })}
    </>
  );
};

const SceneMatch: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div className="kit-label" style={abs(80, 70, enter(t, 141.4, { y: 12 }))}>Match the task to the AI</div>
    <div className="kit-ui" style={abs(80, 140, { fontSize: 24, fontWeight: 600, color: MUTED, letterSpacing: '.1em', opacity: prog(t, 141.6) })}>TASK TYPE</div>
    <div className="kit-ui" style={abs(1120, 140, { fontSize: 24, fontWeight: 600, color: GREEN, letterSpacing: '.1em', opacity: prog(t, 141.6) })}>BEST AI FIT</div>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {MATCHES.map((m, i) => {
        const y = 190 + i * 140 + 55;
        const p = prog(t, m.aiAt - 0.6, 0.7, IN_OUT);
        return (
          <g key={i}>
            {p > 0.01 && <line x1={800} y1={y} x2={800 + 300 * p} y2={y} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />}
            <circle cx={800} cy={y} r={10 * prog(t, m.taskAt + 0.3, 0.3)} fill={GREEN} />
            <circle cx={1100} cy={y} r={10 * prog(t, m.aiAt, 0.3)} fill={GREEN} />
          </g>
        );
      })}
    </svg>
    {MATCHES.map((m, i) => {
      const y = 190 + i * 140;
      const lit = prog(t, m.aiAt, 0.4);
      return (
        <React.Fragment key={i}>
          <div className="kit-card" style={abs(80, y, { width: 720, height: 110, padding: '0 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderRadius: 18, ...enter(t, m.taskAt, { x: -40, y: 0 }) })}>
            <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700 }}>{m.task}</div>
            <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 4 }}>e.g. {m.ex}</div>
          </div>
          <div className="kit-card" style={abs(1120, y, { width: 720, height: 110, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 18, borderRadius: 18, borderColor: lit > 0.5 ? GREEN : LINE, ...enter(t, m.aiAt, { x: 40, y: 0 }) })}>
            <AiGlyph size={56} />
            <span className="kit-ui" style={{ fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap' }}>{m.ai}</span>
            <span style={{ flex: 1 }} />
            {m.chips.map(([c, at]) => (
              <span key={c} className="kit-tag" style={{ fontSize: 19, letterSpacing: '.04em', textTransform: 'none', ...enter(t, at, { scale: 0.6, y: 0, easing: BACK, dur: 0.45 }) }}>{c}</span>
            ))}
          </div>
        </React.Fragment>
      );
    })}
  </>
);

// Workflow lane shared by scenes 11 and 12. `tl` drives the reveal; `shuffle` 0..1 reorders the steps.
const LANE: { label: string; at: number; you?: boolean }[] = [
  { label: 'Prepare', at: 189.54 },
  { label: 'Organize', at: 190.3 },
  { label: 'Accelerate', at: 191.14 },
  { label: 'Judge & feedback', at: 195.42, you: true },
];
const LANE_X = [250, 670, 1090, 1560];
const Lane: React.FC<{ tl: number; y: number; shuffle?: number; order?: number[] }> = ({ tl, y, shuffle = 0, order = [0, 1, 2, 3] }) => {
  const baton = interpolate(tl, [189.54, 193.4], [LANE_X[0], LANE_X[3]], { ...clamp, easing: IN_OUT });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={LANE_X[0]} y1={y} x2={LANE_X[3]} y2={y} stroke={LINE} strokeWidth={6} strokeDasharray={shuffle > 0.05 ? '14 14' : undefined} opacity={prog(tl, 186.5)} />
        <line x1={LANE_X[0]} y1={y} x2={baton} y2={y} stroke={LIME} strokeWidth={8} strokeLinecap="round" opacity={(1 - shuffle) * prog(tl, 189.4, 0.2)} />
      </svg>
      {LANE.map((s, i) => {
        const tx = LANE_X[order[i]];
        const x = lerp(LANE_X[i], tx, shuffle);
        const lift = Math.sin(Math.PI * shuffle) * (i % 2 ? 110 : -110);
        const appear = s.you ? prog(tl, 193.48, 0.5, BACK) : prog(tl, s.at, 0.5, BACK);
        return (
          <div
            key={s.label}
            className="kit-card"
            style={abs(x - 170, y - 95 + lift, {
              width: 340,
              height: 190,
              borderRadius: 22,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              borderColor: s.you ? INK : GREEN,
              boxShadow: '0 14px 34px rgba(0,0,0,.08)',
              opacity: Math.min(1, appear),
              transform: `scale(${0.7 + 0.3 * appear})`,
            })}
          >
            {s.you ? <YouGlyph size={64} /> : <AiGlyph size={64} />}
            <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, opacity: s.you ? prog(tl, s.at, 0.5) : 1 }}>{s.label}</div>
            {s.you && <div className="kit-ui" style={{ position: 'absolute', top: -46, fontSize: 24, fontWeight: 700, letterSpacing: '.08em', color: INK }}>YOU, THE LEADER</div>}
          </div>
        );
      })}
    </>
  );
};

const SceneLevel2: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div className="kit-label" style={abs(80, 90, enter(t, 182.9, { y: 12 }))}>Level 2 · Collaboration</div>
    <div className="kit-h2" style={abs(80, 150, { width: 1760, ...enter(t, 183.4, { y: 20 }) })}>
      AI is a <span className="kit-mark" style={markStyle(t, 185.6)}>consistent collaborator</span> in your GED-RT work.
    </div>
    <Lane tl={t} y={600} />
    <div className="kit-body" style={abs(80, 800, { width: 1760, textAlign: 'center', fontSize: 34, color: MUTED, ...enter(t, 194.2, { y: 10 }) })}>
      AI prepares the work. You step back in to judge and give feedback.
    </div>
  </>
);

const SceneNext: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div className="kit-label" style={abs(80, 90, enter(t, 197.9, { y: 12 }))}>What's next</div>
    <div className="kit-h2" style={abs(80, 150, { width: 1760, ...enter(t, 198.5, { y: 20 }) })}>
      The next shift is <span className="kit-mark" style={markStyle(t, 199.7)}>even bigger.</span>
    </div>
    <Lane tl={196.6} y={560} shuffle={prog(t, 200.96, 1.3, IN_OUT)} order={[2, 0, 3, 1]} />
    <div className="kit-row" style={abs(80, 800, { width: 1760, justifyContent: 'center', gap: 20 })}>
      <span className="kit-tag" style={{ fontSize: 24, padding: '10px 22px', ...enter(t, 201.5, { y: 10 }) }}>Next: rethinking the entire workflow</span>
      <span className="kit-body" style={{ fontSize: 32, color: MUTED, ...enter(t, 203.6, { y: 10 }) }}>now that AI is part of the system</span>
    </div>
  </>
);

const MiniIcon: React.FC<{ i: number }> = ({ i }) => {
  if (i === 0)
    return (
      <div className="kit-row" style={{ gap: 8, alignItems: 'flex-end', height: 70 }}>
        {[40, 62, 30, 54, 46].map((h, k) => (
          <div key={k} style={{ width: 30, height: h, borderRadius: 6, background: k === 1 ? LIME : '#E7E7E1' }} />
        ))}
      </div>
    );
  if (i === 1)
    return (
      <div className="kit-row" style={{ gap: 6, height: 70 }}>
        {['G', 'E', 'D', 'R', 'T'].map((c) => (
          <Tile key={c} ch={c} size={46} on={1} />
        ))}
      </div>
    );
  if (i === 2)
    return (
      <svg width={200} height={70} viewBox="0 0 200 70">
        <rect x={2} y={17} width={60} height={36} rx={8} fill="#fff" stroke={LINE} strokeWidth={3} />
        <line x1={62} y1={35} x2={138} y2={35} stroke={GREEN} strokeWidth={5} />
        <circle cx={168} cy={35} r={26} fill={LIME} />
      </svg>
    );
  return (
    <svg width={220} height={70} viewBox="0 0 220 70">
      <line x1={14} y1={35} x2={206} y2={35} stroke={LIME} strokeWidth={6} strokeLinecap="round" />
      {[14, 78, 142, 206].map((x, k) => (
        <circle key={x} cx={x} cy={35} r={13} fill={k === 3 ? INK : GREEN} />
      ))}
    </svg>
  );
};

const SceneFoundation: React.FC<{ t: number }> = ({ t }) => {
  const steps: [string, number][] = [
    ['Know the work', 208.4],
    ['Choose the right tasks', 209.82],
    ['Match tasks to the right AI', 211.7],
    ['Place AI into the flow', 214.34],
  ];
  return (
    <>
      <div className="kit-label" style={abs(80, 90, enter(t, 205.8, { y: 12 }))}>The foundation</div>
      <div className="kit-h2" style={abs(80, 150, { width: 1760, ...enter(t, 206.04, { y: 20 }) })}>Four moves, in order.</div>
      {steps.map(([s, at], i) => (
        <div
          key={s}
          className="kit-card"
          style={abs(80 + i * 450, 340, {
            width: 410,
            height: 430,
            borderRadius: 26,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: i === 3 && t > 214.6 ? GREEN : LINE,
            boxShadow: '0 16px 40px rgba(0,0,0,.06)',
            ...enter(t, at, { y: 50, easing: BACK }),
          })}
        >
          <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 64, color: GREEN }}>{String(i + 1).padStart(2, '0')}</div>
          <MiniIcon i={i} />
          <div className="kit-h3" style={{ fontSize: 40 }}>
            {i === 3 ? (
              <>
                Place AI into <span className="kit-mark" style={markStyle(t, 215.5)}>the flow</span>
              </>
            ) : (
              s
            )}
          </div>
        </div>
      ))}
    </>
  );
};

// ---------- composition ----------

const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = toCue(frame / fps);
  const scenes = [SceneQuestion, SceneFluency, SceneTwoShifts, SceneShift1, SceneShift2, SceneQuestionChanges, SceneGedrt, SceneCriteria, SceneFilter, SceneMatch, SceneLevel2, SceneNext, SceneFoundation];
  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/day4-designing-the-workflow.mp3')} />}
      {scenes.map((S, i) => (
        <Scene key={i} t={t} index={i} pad={false}>
          <S t={t} />
        </Scene>
      ))}
      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const DesigningWorkflow: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={DESIGNING_WORKFLOW_TITLE_FRAMES}>
      <TitleCardGreen label="DAY 4" title="Designing the workflow" />
    </Sequence>
    <Sequence from={DESIGNING_WORKFLOW_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
