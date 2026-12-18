import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  AppWindow,
  Arrow,
  BACK,
  Check,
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
  Spark,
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

// Claude Projects: "Larry, the weekly leadership update" — custom demo composition (Lead with AI).
// Built with the LWAI demo kit (src/kit). Every cue is in SECONDS of the VO (audio/claude-projects-larry.mp3,
// Daan on ElevenLabs v4, 263.9s), taken from src/data/claude-projects-larry.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
// Screenshots (claude-projects-larry/images/0x-*.png, 1920x958) play in an AppWindow. Every UI step uses a
// real screenshot; concept scenes are diagrams, not mock UIs.
//
//  #  scene                               start   VO cue
//  1  A home for recurring work           0.00    "If there's work you do every week…"
//  2  Instructions, files, memory         13.12   "Think of it this way."
//  3  Let's build Larry                   30.96   "So let's build one."
//  4  Projects in the sidebar             38.22   "I'll open Projects in the sidebar…"
//  5  New project dialog                  40.60   "…click New project." (name, coordinator, Private, Create)
//  7  Project page → Instructions         72.94   "Now that we're in…"
//  8  The CODO prompt                     77.00   "…paste in my CODO prompt."
//  9  The weekly input                    92.00   "What changes each week is the input…"
//  10 Files → Add                         104.06  "Next, let's give Larry something to work from."
//  11 A previous update                   117.31  "I'm adding one of my previous leadership updates."
//  12 Test it                             126.24  "Time to test it."
//  13 Check the draft                     138.29  "When the draft comes back…"
//  14 Which files did you use?            145.65  "I'll also ask Larry which files it used…"
//  15 Next week                           155.15  "And next week…"
//  16 Share with colleagues               162.27  "My workspace lets me share projects…"
//  17 Share dialog                        167.73  "I'll click Share in the top right…"
//  18 View or edit                        172.34  "If they just need to use it…"
//  19 Scheduled tasks                     186.59  "Here's one more thing you can try…"
//  20 New scheduled task                  194.67  "Inside Larry, I'll go to Scheduled…"
//  21 A draft every Friday                222.38  "Now, every Friday afternoon…"
//  22 Tips                                230.59  "Before you build your own, a few tips."
//  23 Closing                             259.05  "Most of all, read the draft…"

export const CLAUDE_PROJECTS_DURATION_S = 265.5;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const CLAUDE_PROJECTS_SCENES: [number, string][] = [
  [0, "A home for recurring work"],
  [13.12, "Instructions, files, memory"],
  [30.96, "Let's build Larry"],
  [38.22, "Projects in the sidebar"],
  [40.6, "New project setup"],
  [72.94, "Project page"],
  [77.0, "The CODO prompt"],
  [92.0, "The weekly input"],
  [104.06, "Files → Add"],
  [117.31, "A previous update"],
  [126.24, "Test it"],
  [138.29, "Check the draft"],
  [145.65, "Which files did you use?"],
  [155.15, "Next week"],
  [162.27, "Share with colleagues"],
  [167.73, "Share dialog"],
  [172.34, "View or edit"],
  [186.59, "Scheduled tasks"],
  [194.67, "Scheduled → Add"],
  [197.5, "New scheduled task"],
  [222.38, "A draft every Friday"],
  [230.59, "Tips"],
  [259.05, "Closing"],
];
export const CLAUDE_PROJECTS_TITLE_FRAMES = 90;

const STARTS = [
  0, 13.12, 30.96, 38.22, 40.6, 72.94, 77.0, 92.0, 104.06, 117.31, 126.24, 138.29, 145.65, 155.15, 162.27,
  167.73, 172.34, 186.59, 194.67, 197.5, 222.38, 230.59, 259.05,
];
const Scene = makeScene(STARTS, 0.5);
const IMG_H = 958;
const PROJECT = 'Larry - The weekly leadership update';

// Browser previews inject the screenshots as data URIs via globalThis.CLAUDE_PROJECTS_SHOTS; renders use public/.
const shot = (n: string): string =>
  (globalThis as { CLAUDE_PROJECTS_SHOTS?: Record<string, string> }).CLAUDE_PROJECTS_SHOTS?.[n] ??
  staticFile(`claude-projects-larry/images/${n}.png`);

// ── Small building blocks ───────────────────────────────────────────────────
const Ico: React.FC<{ kind: 'instr' | 'files' | 'memory' | 'clock' | 'lock' | 'eye' | 'user'; size?: number; color?: string }> = ({ kind, size = 30, color = INK }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      {kind === 'instr' && (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2.5" {...p} />
          <path d="M8 8h8M8 12h8M8 16h5" {...p} />
        </>
      )}
      {kind === 'files' && (
        <>
          <path d="M8 3h7l4 4v11a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2z" {...p} />
          <path d="M15 3v4h4M4 7v12a3 3 0 003 3h8" {...p} />
        </>
      )}
      {kind === 'memory' && (
        <>
          <path d="M12 4a5 5 0 00-5 5c0 2 1 3 1 5v2h8v-2c0-2 1-3 1-5a5 5 0 00-5-5z" {...p} />
          <path d="M9.5 19h5M10.5 21.5h3" {...p} />
        </>
      )}
      {kind === 'clock' && (
        <>
          <circle cx="12" cy="12" r="9" {...p} />
          <path d="M12 7v5l3 2" {...p} />
        </>
      )}
      {kind === 'lock' && (
        <>
          <rect x="5" y="10.5" width="14" height="10" rx="2" {...p} />
          <path d="M8 10.5V7.5a4 4 0 018 0v3" {...p} />
        </>
      )}
      {kind === 'eye' && (
        <>
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" {...p} />
          <circle cx="12" cy="12" r="3" {...p} />
        </>
      )}
      {kind === 'user' && (
        <>
          <circle cx="12" cy="8" r="4" {...p} />
          <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" {...p} />
        </>
      )}
    </svg>
  );
};

const Chip: React.FC<{ kind: 'instr' | 'files'; small?: boolean; style?: React.CSSProperties }> = ({ kind, small, style }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: small ? 8 : 12, padding: small ? '6px 14px' : '12px 22px', borderRadius: 999, background: LIME_SOFT, fontSize: small ? 18 : 26, fontWeight: 600, whiteSpace: 'nowrap', ...style }}>
    <Ico kind={kind} size={small ? 20 : 28} color={GREEN} />
    {kind === 'instr' ? 'Instructions' : 'Files'}
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; dark?: boolean; on?: boolean; style?: React.CSSProperties }> = ({ children, dark, on, style }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 24px', borderRadius: 12, fontSize: 24, fontWeight: 600, background: dark ? INK : on ? LIME_SOFT : '#fff', color: dark ? '#fff' : INK, border: `2px solid ${dark ? INK : on ? GREEN : LINE}`, ...style }}>
    {children}
  </div>
);

const Line: React.FC<{ w: number | string; h?: number; c?: string; style?: React.CSSProperties }> = ({ w, h = 12, c = '#E7E7E1', style }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: c, ...style }} />
);

// Highlighted span that switches on at `at`.
const Hi: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <span style={{ background: t >= at ? LIME_SOFT : 'transparent', borderRadius: 6, padding: '0 4px', margin: '0 -4px', boxShadow: t >= at ? `inset 0 -3px 0 ${LIME}` : 'none' }}>{children}</span>
);

// ── Body ────────────────────────────────────────────────────────────────────
const ClaudeProjectsBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/claude-projects-larry.mp3')} />}

      {/* 1 — A home for recurring work */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Claude Projects</div>
        <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
          A <span className="kit-mark" style={markStyle(t, 3.76)}>home</span> for the work you do every week.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, marginTop: 70 }}>
          <div className="kit-card" style={{ width: 520, padding: '28px 30px', background: '#FBFBF8', ...enter(t, 2.8, { y: 30, easing: BACK }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600 }}>
              <FolderIcon size={40} open /> Your project
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
              <div style={enter(t, 5.64, { y: 14, easing: BACK })}><Chip kind="instr" /></div>
              <div style={enter(t, 6.64, { y: 14, easing: BACK })}><Chip kind="files" /></div>
            </div>
            <div className="kit-tag" style={{ marginTop: 22, ...enter(t, 7.12, { y: 0, scale: 0.6, easing: BACK }) }}>Set up once</div>
          </div>
          <Arrow t={t} at={7.9} w={170} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[8.24, 8.64, 8.95].map((at, i) => (
              <div key={i} className="kit-card kit-ui" style={{ width: 560, padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 16, ...enter(t, at, { x: 40, y: 0, easing: BACK }) }}>
                <div style={{ fontSize: 24, fontWeight: 600, width: 150 }}>New chat</div>
                <div style={{ display: 'flex', gap: 10, ...enter(t, 10.8 + i * 0.15, { y: 0, scale: 0.7, easing: BACK }) }}>
                  <Chip kind="instr" small />
                  <Chip kind="files" small />
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 34, ...enter(t, 11.04, { y: 10 }) }}>
          Every new chat starts with them <span className="kit-mark" style={markStyle(t, 11.04)}>already in place.</span>
        </p>
      </Scene>

      {/* 2 — Instructions, files, memory */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 13.2, { y: 14 })}>How a project works</div>
        <div className="kit-h2" style={enter(t, 13.4, { dur: 0.8, y: 30 })}>Three things Claude can draw on.</div>
        <div style={{ display: 'flex', gap: 34, marginTop: 70, position: 'relative' }}>
          {(
            [
              ['instr', 'Instructions', 'How to do the job', 14.64, false],
              ['files', 'Files', 'Material to work from', 17.84, false],
              ['memory', 'Memory', 'Earlier conversations, depending on your settings', 20.32, true],
            ] as const
          ).map(([k, name, desc, at, dashed]) => {
            const fade = dashed ? 1 - 0.55 * prog(t, 25.04, 0.6) : 1;
            const lit = !dashed && t >= 27.92;
            return (
              <div key={name} className="kit-card kit-ui" style={{ width: 540, height: 300, padding: '34px 36px', borderStyle: dashed ? 'dashed' : 'solid', borderColor: lit ? GREEN : dashed ? '#B9B9B0' : LINE, background: lit ? '#F7FBF1' : '#fff', opacity: fade, ...enter(t, at, { y: 30, easing: BACK }) }}>
                <Ico kind={k} size={52} color={dashed ? MUTED : GREEN} />
                <div className="kit-h3" style={{ marginTop: 22 }}>{name}</div>
                <div style={{ fontSize: 28, color: MUTED, marginTop: 12, lineHeight: 1.35 }}>{desc}</div>
                {lit && <div className="kit-tag" style={{ marginTop: 18, ...enter(t, 27.92, { y: 0, scale: 0.6, easing: BACK }) }}>Used every time</div>}
              </div>
            );
          })}
        </div>
        <p className="kit-body" style={{ marginTop: 50, ...enter(t, 25.04, { y: 12 }) }}>
          Want it used every time? <span className="kit-mark" style={markStyle(t, 28.4)}>Put it in the instructions or the files.</span>
        </p>
      </Scene>

      {/* 3 — Let's build Larry */}
      <Scene t={t} index={2}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 700px', gap: 60, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 31.0, { y: 14 })}>The demo</div>
            <div className="kit-h1" style={enter(t, 31.44, { dur: 0.9, y: 34 })}>Let's build Larry.</div>
            <p className="kit-body" style={{ fontSize: 42, marginTop: 40, ...enter(t, 32.64, { y: 18 }) }}>
              A <b>reusable</b> assistant for my <span className="kit-mark" style={markStyle(t, 35.92)}>weekly leadership update.</span>
            </p>
          </div>
          <div style={{ position: 'relative', height: 560 }}>
            <div style={{ position: 'absolute', left: 230, top: 30, width: 240, height: 240, borderRadius: '50%', background: LIME_SOFT, display: 'grid', placeItems: 'center', ...enter(t, 31.68, { y: 0, scale: 0.4, easing: BACK }) }}>
              <div style={{ width: 170, height: 170, borderRadius: '50%', background: '#fff', border: `4px solid ${LIME}`, display: 'grid', placeItems: 'center', fontFamily: 'IBM Plex Serif', fontSize: 96, color: GREEN }}>L</div>
            </div>
            {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((w, i) => (
              <div key={w} className="kit-card kit-ui" style={{ position: 'absolute', left: i * 170, top: 330, width: 150, height: 190, padding: 16, boxSizing: 'border-box', ...enter(t, 33.6 + i * 0.35, { y: 40, easing: BACK }) }}>
                <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 14 }}>{w}</div>
                <Line w="90%" />
                <Line w="70%" style={{ marginTop: 10 }} />
                <Line w="80%" style={{ marginTop: 10 }} />
                <Line w="55%" style={{ marginTop: 10 }} />
                <div style={{ position: 'absolute', right: 12, bottom: 12 }}><Check size={28} /></div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 4 — Projects in the sidebar */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow
          t={t}
          start={38.22}
          src={shot('00-sidebar')}
          imgW={1439}
          imgH={593}
          top={120}
          cam={[{ at: 38.22, x: 720, y: 296, s: 1, dur: 0.01 }, { at: 38.5, x: 300, y: 200, s: 1.7, dur: 0.9 }]}
          cursor={[
            { at: 38.3, x: 700, y: 420 },
            { at: 38.4, x: 66, y: 132, click: true, dur: 0.75 },
          ]}
          rings={[{ at: 38.72, x: 4, y: 118, w: 254, h: 26, spot: true }]}
          steps={[{ at: 38.72, text: 'Projects, in the sidebar' }]}
        />
      </Scene>

      {/* 5 — New project dialog: name, description, coordinator, Private, Create */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow
          t={t}
          start={40.6}
          src={shot('00-new-project')}
          imgW={757}
          imgH={799}
          left={130}
          top={60}
          width={700}
          title="claude.ai/projects"
          cam={[
            { at: 40.6, x: 378, y: 400, s: 1, dur: 0.01 },
            { at: 42.4, x: 385, y: 230, s: 1.45, dur: 0.9 },
            { at: 50.6, x: 385, y: 560, s: 1.45, dur: 1.0 },
            { at: 66.6, x: 385, y: 520, s: 1.3, dur: 0.9 },
            { at: 69.9, x: 378, y: 400, s: 1, dur: 1.0 },
          ]}
          cursor={[
            { at: 40.7, x: 420, y: 420 },
            { at: 42.2, x: 380, y: 160, click: true, dur: 0.7 },
            { at: 45.9, x: 380, y: 270, click: true, dur: 0.6 },
            { at: 58.7, x: 603, y: 624, click: true, dur: 0.8 },
            { at: 66.6, x: 158, y: 521, click: true, dur: 0.6 },
            { at: 70.1, x: 563, y: 710, click: true, dur: 0.85 },
          ]}
          rings={[
            { at: 43.2, until: 46.4, x: 149, y: 141, w: 472, h: 39 },
            { at: 46.64, until: 49.6, x: 149, y: 237, w: 472, h: 80 },
            { at: 51.52, until: 66.3, x: 145, y: 576, w: 480, h: 70, spot: true },
            { at: 67.28, until: 70.5, x: 145, y: 506, w: 400, h: 44, spot: true },
            { at: 70.96, x: 505, y: 695, w: 116, h: 28 },
          ]}
          overlay={
            <div style={{ fontFamily: 'Public Sans', color: INK }}>
              {t >= 42.9 && (
                <div style={{ position: 'absolute', left: 150, top: 142, width: 470, height: 37, borderRadius: 10, background: '#F2F2F2', fontSize: 15, lineHeight: '37px', paddingLeft: 16, boxSizing: 'border-box' }}>
                  {typed(t, 43.2, PROJECT, 1.8)}
                </div>
              )}
              {t >= 46.4 && (
                <div style={{ position: 'absolute', left: 150, top: 238, width: 470, height: 76, borderRadius: 10, background: '#F2F2F2', fontSize: 15, lineHeight: '22px', padding: '9px 12px', boxSizing: 'border-box' }}>
                  {typed(t, 46.64, 'Turn weekly notes into a concise leadership update with decisions, risks and next steps.', 1.9)}
                </div>
              )}
              {t < 59.9 && (
                <div style={{ position: 'absolute', left: 584, top: 613, width: 38, height: 22, borderRadius: 11, background: '#2F6FEB', opacity: 1 - prog(t, 59.5, 0.4) }}>
                  <div style={{ position: 'absolute', top: 2, left: 18 - 16 * prog(t, 59.5, 0.4, IN_OUT), width: 18, height: 18, borderRadius: '50%', background: '#fff' }} />
                </div>
              )}
            </div>
          }
        />
        <div style={{ position: 'absolute', left: 930, top: 140, width: 910 }}>
          {t < 49.73 ? (
            <div key="a">
              <div className="kit-label" style={enter(t, 40.9, { y: 14 })}>New project</div>
              <div className="kit-h2" style={enter(t, 41.1, { dur: 0.8, y: 30 })}>Name it, and say what it's for.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 44 }}>
                <div className="kit-pill" style={enter(t, 43.2, { x: 30, y: 0, easing: BACK })}>Larry - The weekly leadership update</div>
                <div className="kit-ui" style={{ fontSize: 28, color: MUTED, ...enter(t, 47.36, { y: 10 }) }}>
                  A short description makes it <span className="kit-mark" style={{ color: INK, ...markStyle(t, 47.8) }}>easy to find later.</span>
                </div>
              </div>
            </div>
          ) : t < 66.53 ? (
            <div key="b">
              <div className="kit-label" style={enter(t, 49.8, { y: 14 })}>Project coordinator</div>
              <div className="kit-h2" style={enter(t, 50.0, { dur: 0.8, y: 30 })}>Splits bigger jobs into parallel pieces.</div>
              <div style={{ position: 'relative', height: 250, marginTop: 36 }}>
                {[0, 1, 2].map((i) => {
                  const split = prog(t, 54.32, 0.9, IN_OUT);
                  const off = prog(t, 59.6, 0.5);
                  const fill = prog(t, 55.9 + i * 0.25, 1.6 + i * 0.4, Easing.linear);
                  return (
                    <div key={i} style={{ position: 'absolute', left: 0, top: split * i * 80, width: 760, height: 64, borderRadius: 14, background: '#fff', border: `2px solid ${LINE}`, opacity: i === 0 ? 1 : split, overflow: 'hidden', filter: `grayscale(${off})`, ...enter(t, 53.44, { y: 20 }) }}>
                      <div style={{ width: `${fill * 100}%`, height: '100%', background: LIME_SOFT }} />
                      <div className="kit-ui" style={{ position: 'absolute', left: 22, top: 17, fontSize: 24, fontWeight: 600 }}>{split < 0.5 ? 'One big job' : `Piece ${i + 1}`}</div>
                    </div>
                  );
                })}
              </div>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, ...enter(t, 63.12, { x: -20, y: 0 }) }}>
                <Ico kind="lock" size={34} color={MUTED} /> Sharing isn't available while it's on.
              </div>
              <div className="kit-ui" style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 600, ...enter(t, 59.6, { x: -20, y: 0 }) }}>
                <Check size={34} /> Off for Larry, so I can share it later.
              </div>
            </div>
          ) : (
            <div key="c">
              <div className="kit-label" style={enter(t, 66.6, { y: 14 })}>Visibility</div>
              <div className="kit-h2" style={enter(t, 66.8, { dur: 0.8, y: 30 })}>
                Keep it <span className="kit-mark" style={markStyle(t, 67.28)}>Private.</span>
              </div>
              <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 68.08, { y: 12 }) }}>You decide who gets access.</p>
              <div className="kit-ui" style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, fontWeight: 600, ...enter(t, 70.96, { x: -20, y: 0 }) }}>
                <Check size={38} /> Create project
              </div>
            </div>
          )}
        </div>
      </Scene>

      {/* 7 — Project page → Instructions */}
      <Scene t={t} index={5} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={72.94}
          src={shot('01-project')}
          cam={[{ at: 73.3, x: 1100, y: 260, s: 1.8, dur: 1.2 }]}
          cursor={[
            { at: 73.0, x: 900, y: 500 },
            { at: 74.4, x: 1268, y: 196 },
            { at: 75.4, x: 1493, y: 196, click: true, dur: 0.75 },
          ]}
          rings={[
            { at: 73.6, until: 74.4, x: 403, y: 70, w: 590, h: 60 },
            { at: 74.48, x: 1186, y: 178, w: 320, h: 30, spot: true },
          ]}
          steps={[
            { at: 73.0, text: 'Your new project' },
            { at: 74.48, text: 'Instructions → Add' },
          ]}
        />
      </Scene>

      {/* 8 — The CODO prompt */}
      <Scene t={t} index={6} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={77.0}
          src={shot('02-instructions')}
          left={70}
          top={150}
          width={1060}
          cam={[{ at: 77.0, x: 960, y: 480, s: 1.85, dur: 0.01 }]}
          rings={[
            { at: 77.6, until: 84.6, x: 626, y: 334, w: 668, h: 314 },
            { at: 84.72, until: 86.0, x: 630, y: 342, w: 350, h: 36, spot: true },
            { at: 86.08, until: 87.6, x: 630, y: 402, w: 382, h: 36, spot: true },
            { at: 87.72, until: 89.2, x: 630, y: 462, w: 640, h: 56, spot: true },
            { at: 89.28, until: 91.6, x: 630, y: 542, w: 656, h: 56, spot: true },
          ]}
        />
        <div style={{ position: 'absolute', left: 1200, top: 170, width: 640 }}>
          <div className="kit-label" style={enter(t, 77.2, { y: 14 })}>Project instructions</div>
          <div className="kit-h3" style={{ fontSize: 46, ...enter(t, 77.4, { y: 20 }) }}>Paste in your CODO prompt.</div>
          <div className="kit-tag" style={{ marginTop: 18, ...enter(t, 80.16, { y: 0, scale: 0.6, easing: BACK }) }}>Already tested</div>
          <p className="kit-ui" style={{ fontSize: 28, marginTop: 40, color: MUTED, ...enter(t, 81.6, { y: 10 }) }}>
            The part that <span className="kit-mark" style={{ color: INK, ...markStyle(t, 82.16) }}>stays the same every week:</span>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }}>
            {[
              ['Role', 'Who Larry is', 84.72],
              ['Objective', 'What the update is for', 86.08],
              ['Rules', 'Which rules to follow', 87.72],
              ['Output', 'What finished looks like', 89.28],
            ].map(([n, d, at], i, arr) => {
              const active = t >= (at as number) && (i === arr.length - 1 || t < (arr[i + 1][2] as number));
              return (
                <div key={n as string} className="kit-card kit-ui" style={{ padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 18, borderColor: active ? GREEN : LINE, background: active ? '#F7FBF1' : '#fff', ...enter(t, at as number, { x: 30, y: 0 }) }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: active ? LIME : LIME_SOFT, color: active ? '#fff' : GREEN, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 22 }}>{i + 1}</div>
                  <div>
                    <div style={{ fontSize: 26, fontWeight: 600 }}>{n as string}</div>
                    <div style={{ fontSize: 21, color: MUTED }}>{d as string}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 9 — The weekly input */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 92.1, { y: 14 })}>Week by week</div>
        <div className="kit-h2" style={enter(t, 92.2, { dur: 0.8, y: 30 })}>
          What changes each week is <span className="kit-mark" style={markStyle(t, 93.68)}>the input.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 40, marginTop: 60 }}>
          <div className="kit-card" style={{ width: 640, padding: '26px 30px', background: '#FBFBF8', ...enter(t, 92.6, { y: 30 }) }}>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, fontWeight: 600, color: MUTED, textTransform: 'uppercase', letterSpacing: '.08em' }}>
              <Ico kind="lock" size={26} color={MUTED} /> Saved in the project
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 20 }}>
              {['Role', 'Objective', 'Rules', 'Output'].map((n) => (
                <div key={n} className="kit-card kit-ui" style={{ padding: '18px 20px', fontSize: 26, fontWeight: 600 }}>{n}</div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
              <Btn dark style={{ fontSize: 22, transform: `scale(${t >= 102.3 && t < 102.55 ? 0.95 : 1})` }}>Save instructions</Btn>
              {t >= 102.72 && <div style={enter(t, 102.72, { y: 0, scale: 0.5, easing: BACK })}><Check size={40} /></div>}
            </div>
          </div>
          <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 90, color: LIME, alignSelf: 'center', ...enter(t, 93.3, { y: 0, scale: 0.5 }) }}>+</div>
          <div className="kit-card" style={{ flex: 1, padding: '26px 30px', borderStyle: 'dashed', borderColor: t >= 94.6 ? GREEN : '#B9B9B0', ...enter(t, 93.5, { y: 30 }) }}>
            <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: MUTED, textTransform: 'uppercase', letterSpacing: '.08em' }}>5 · This week's input</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 24 }}>
              {[
                ['Progress', 95.36],
                ['Decisions', 96.04],
                ['Risks', 97.04],
                ['Next steps', 97.68],
              ].map(([n, at]) => (
                <div key={n as string} className="kit-pill" style={enter(t, at as number, { y: 16, scale: 0.7, easing: BACK })}>{n as string}</div>
              ))}
            </div>
            <div className="kit-ui" style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, ...enter(t, 99.12, { y: 10 }) }}>
              <span className="kit-tag">In the chat</span> Added each week when I start a chat
            </div>
          </div>
        </div>
      </Scene>

      {/* 10 — Files → Add */}
      <Scene t={t} index={8} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={104.06}
          src={shot('03-files')}
          cam={[
            { at: 104.06, x: 1100, y: 260, s: 1.8, dur: 0.01 },
            { at: 108.9, x: 1350, y: 320, s: 2.3, dur: 1.0 },
          ]}
          cursor={[
            { at: 104.3, x: 1000, y: 420 },
            { at: 107.2, x: 1240, y: 248 },
            { at: 107.95, x: 1492, y: 248, click: true, dur: 0.75 },
          ]}
          rings={[
            { at: 107.12, until: 108.8, x: 1176, y: 222, w: 340, h: 46, spot: true },
            { at: 110.0, until: 111.4, x: 1338, y: 274, w: 166, h: 22, spot: true },
            { at: 111.44, until: 113.0, x: 1338, y: 302, w: 150, h: 22, spot: true },
            { at: 113.04, x: 1338, y: 338, w: 166, h: 80, spot: true },
          ]}
          steps={[
            { at: 104.4, text: 'Give Larry something to work from' },
            { at: 107.44, text: 'Files → Add' },
            { at: 110.0, text: 'Upload from your computer' },
            { at: 111.44, text: 'Paste in text' },
            { at: 113.04, text: 'Google Drive or another connected service' },
          ]}
        />
      </Scene>

      {/* 11 — A previous update */}
      <Scene t={t} index={9}>
        <div className="kit-label" style={enter(t, 117.4, { y: 14 })}>Reference file</div>
        <div className="kit-h2" style={enter(t, 117.5, { dur: 0.8, y: 30 })}>A previous update, as the example.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 50 }}>
          <div className="kit-card kit-ui" style={{ width: 700, padding: '28px 34px', boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...enter(t, 118.24, { y: 40, easing: BACK }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: MUTED }}>
              <FileIcon size={28} accent /> previous-leadership-update.docx
            </div>
            <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 34, marginTop: 18, padding: '4px 8px', margin: '18px -8px 0', borderRadius: 8, background: t >= 121.6 ? LIME_SOFT : 'transparent' }}>
              Leadership update, week 47
            </div>
            <div style={{ fontSize: 22, fontStyle: 'italic', color: '#444', marginTop: 8, padding: '4px 8px', margin: '8px -8px 0', borderRadius: 8, background: t >= 121.6 ? LIME_SOFT : 'transparent' }}>
              Main takeaway: we're on track, with one decision needed this week.
            </div>
            {['Progress', 'Decisions', 'Risks', 'Next steps'].map((h, i) => (
              <div key={h} style={{ marginTop: 16 }}>
                <div style={{ fontSize: 20, fontWeight: 700, display: 'inline-block', padding: '2px 8px', margin: '0 -8px', borderRadius: 6, outline: t >= 122.4 ? `3px solid ${LIME}` : 'none' }}>{h}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8, opacity: t >= 123.96 ? 1 : 0.7 }}>
                  <Line w={i % 2 ? '80%' : '92%'} h={10} c={t >= 123.96 ? '#CFE9B4' : '#E7E7E1'} />
                  <Line w={i % 2 ? '64%' : '72%'} h={10} c={t >= 123.96 ? '#CFE9B4' : '#E7E7E1'} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div className="kit-ui" style={{ fontSize: 28, color: MUTED, ...enter(t, 120.4, { y: 10 }) }}>So Larry can see…</div>
            {[
              ['The tone', 121.6],
              ['The structure', 122.4],
              ['The level of detail', 123.96],
            ].map(([n, at]) => (
              <div key={n as string} className="kit-pill" style={{ fontSize: 36, padding: '20px 34px', ...enter(t, at as number, { x: -30, y: 0, easing: BACK }) }}>
                <Check size={34} /> {n as string}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 12 — Test it */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={126.24}
          src={shot('01-project')}
          cam={[
            { at: 126.24, x: 960, y: 300, s: 1.2, dur: 0.01 },
            { at: 127.4, x: 765, y: 240, s: 2.0, dur: 1.0 },
          ]}
          cursor={[
            { at: 126.4, x: 1000, y: 450 },
            { at: 127.4, x: 640, y: 186, click: true, dur: 0.8 },
            { at: 136.9, x: 1100, y: 290, click: true, dur: 0.8 },
          ]}
          steps={[
            { at: 127.4, text: 'Start a new chat inside Larry' },
            { at: 129.92, text: "Paste in this week's notes" },
            { at: 131.76, text: 'Ask for the draft' },
          ]}
          overlay={
            t >= 128.2 ? (
              <div style={{ position: 'absolute', left: 404, top: 161, width: 720, height: 148, background: '#fff', border: '1px solid #D9D9D9', borderRadius: 12, boxSizing: 'border-box', padding: '10px 14px', fontFamily: 'Public Sans', color: INK, ...enter(t, 128.2, { y: 0, dur: 0.3 }) }}>
                {t >= 129.92 && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: '1px solid #E2E2E2', background: '#FAFAF8', fontSize: 12, ...enter(t, 129.92, { y: 4, scale: 0.8, easing: BACK, dur: 0.4 }) }}>
                    <FileIcon size={14} accent /> <b>This week's notes</b> <span style={{ color: MUTED }}>Pasted</span>
                  </div>
                )}
                <div style={{ fontSize: 15, lineHeight: '21px', marginTop: 8, minHeight: 42 }}>
                  {t < 131.76 ? <span style={{ color: '#9A9A9A' }}>New session in {PROJECT}</span> : typed(t, 131.76, "Use the notes below to draft this week's leadership update. Follow the project instructions and flag anything that needs my confirmation.", 4.6)}
                </div>
                <div style={{ position: 'absolute', left: 14, right: 14, bottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 18, color: MUTED }}>
                  <span>+</span>
                  <div style={{ width: 26, height: 26, borderRadius: 7, background: t >= 136.4 ? '#D97757' : '#E8E8E8', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 14 }}>↑</div>
                </div>
              </div>
            ) : null
          }
        />
      </Scene>

      {/* 13 — Check the draft */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 138.4, { y: 14 })}>Review</div>
        <div className="kit-h2" style={enter(t, 138.5, { dur: 0.8, y: 30 })}>Check the draft against your notes.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 40, marginTop: 44 }}>
          <div className="kit-card kit-ui" style={{ padding: '24px 28px', background: '#FBFBF8', fontSize: 23, lineHeight: 1.55, ...enter(t, 139.6, { x: -30, y: 0 }) }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>My notes</div>
            <div>• Pilot live in 3 regions, 2 weeks early</div>
            <div>• <Hi t={t} at={141.88}>Pause vendor B renewal</Hi>, <Hi t={t} at={143.2}>Mai</Hi></div>
            <div>• Hiring plan sign-off: <Hi t={t} at={143.2}>Tom</Hi>, <Hi t={t} at={144.08}>by 20 Dec</Hi></div>
            <div>• Data access still delayed</div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '24px 30px', fontSize: 23, lineHeight: 1.5, boxShadow: '0 20px 50px rgba(0,0,0,.07)', ...enter(t, 138.6, { x: 30, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
              <Spark size={24} /> Larry's draft
            </div>
            <div style={{ fontWeight: 700 }}>The pilot is ahead of plan; one approval is needed.</div>
            <div style={{ marginTop: 6 }}><b>Decisions:</b> <Hi t={t} at={141.88}>Vendor B renewal paused</Hi> (<Hi t={t} at={143.2}>Mai</Hi>).</div>
            <div><b>Next steps:</b> Hiring plan sign-off, <Hi t={t} at={143.2}>Tom</Hi>, <Hi t={t} at={144.08}>by 20 Dec</Hi>.</div>
            <div style={{ color: MUTED, marginTop: 6 }}>To confirm: new date for data access?</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 40 }}>
          {[
            ['Decisions', 141.88],
            ['Owners', 143.2],
            ['Deadlines', 144.08],
          ].map(([n, at]) => (
            <div key={n as string} className="kit-pill" style={enter(t, at as number, { y: 16, scale: 0.7, easing: BACK })}>
              <Check size={30} /> {n as string}
            </div>
          ))}
        </div>
      </Scene>

      {/* 14 — Which files did you use? */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={enter(t, 145.7, { y: 14 })}>Check the sources</div>
        <div className="kit-card kit-ui" style={{ padding: '26px 32px', borderRadius: 22, fontSize: 34, boxShadow: '0 10px 30px rgba(0,0,0,.06)', minHeight: 60, ...enter(t, 145.9, { y: 20 }) }}>
          {typed(t, 146.24, 'Which project files did you draw on, and how did you use them?', 2.0)}
          {t < 148.6 && <span style={{ display: 'inline-block', width: 2, height: 36, background: INK, marginLeft: 2, verticalAlign: -6 }} />}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '560px 220px 1fr', rowGap: 34, alignItems: 'center', marginTop: 60 }}>
          {[
            ['Previous update', 'files', 'Writing style', 150.48],
            ["This week's notes", 'instr', 'The facts', 153.12],
          ].map(([src, , out, at]) => (
            <React.Fragment key={src as string}>
              <div className="kit-card kit-ui" style={{ padding: '22px 28px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, ...enter(t, (at as number) - 0.4, { x: -30, y: 0 }) }}>
                <FileIcon size={36} accent /> {src as string}
              </div>
              <Arrow t={t} at={at as number} w={200} />
              <div className="kit-h3" style={{ fontSize: 52, ...enter(t, (at as number) + 0.3, { x: 30, y: 0 }) }}>
                <span className="kit-mark" style={markStyle(t, (at as number) + 0.5)}>{out as string}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </Scene>

      {/* 15 — Next week */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 155.2, { y: 14 })}>Next week</div>
        <div className="kit-h2" style={enter(t, 155.3, { dur: 0.8, y: 30 })}>New chat, new notes. That's it.</div>
        <div className="kit-card kit-ui" style={{ marginTop: 56, padding: '20px 30px', display: 'flex', alignItems: 'center', gap: 20, background: t >= 160.2 ? '#F7FBF1' : '#FBFBF8', borderColor: t >= 160.2 ? GREEN : LINE, ...enter(t, 155.6, { y: 20 }) }}>
          <FolderIcon size={40} open />
          <div style={{ fontSize: 30, fontWeight: 600 }}>Larry</div>
          <Chip kind="instr" small />
          <Chip kind="files" small />
          <div style={{ marginLeft: 'auto', fontSize: 26 }}>
            <span className="kit-mark" style={markStyle(t, 160.2)}>Already set up</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 30, marginTop: 30 }}>
          {[
            ['Week 48', 156.32],
            ['Week 49', 157.56],
            ['Week 50', 158.76],
          ].map(([w, at], i) => (
            <div key={w as string} className="kit-card kit-ui" style={{ flex: 1, padding: '24px 28px', borderColor: i === 2 ? GREEN : LINE, ...enter(t, at as number, { y: 30, easing: BACK }) }}>
              <div style={{ fontSize: 22, color: MUTED, fontWeight: 600 }}>{w as string}</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 10 }}>New chat</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, marginTop: 12 }}>
                <FileIcon size={24} accent /> Latest notes
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, marginTop: 10, color: GREEN, fontWeight: 600 }}>
                <Check size={24} /> Draft update
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 16 — Share with colleagues */}
      <Scene t={t} index={14}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 760px', gap: 60, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 162.3, { y: 14 })}>Share the project</div>
            <div className="kit-h2" style={enter(t, 162.5, { dur: 0.8, y: 30 })}>One Larry, the whole team.</div>
            <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 164.96, { y: 12 }) }}>
              Colleagues use it for <span className="kit-mark" style={{ color: INK, ...markStyle(t, 166.24) }}>their own updates.</span>
            </p>
            <div className="kit-tag" style={{ marginTop: 26, ...enter(t, 163.36, { y: 0, scale: 0.6, easing: BACK }) }}>If your workspace allows project sharing</div>
          </div>
          <div style={{ position: 'relative', height: 560 }}>
            <div className="kit-card kit-ui" style={{ position: 'absolute', left: 230, top: 200, width: 300, padding: '26px 24px', textAlign: 'center', background: '#F7FBF1', borderColor: GREEN, ...enter(t, 162.6, { y: 0, scale: 0.6, easing: BACK }) }}>
              <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 64, color: GREEN }}>L</div>
              <div style={{ fontSize: 26, fontWeight: 600 }}>Larry</div>
            </div>
            {[
              ['A', 'Ops', 20, 40, 164.96],
              ['M', 'Sales', 560, 40, 165.2],
              ['S', 'Product', 20, 420, 165.44],
              ['R', 'Finance', 560, 420, 165.68],
            ].map(([ini, team, x, y, at]) => (
              <div key={ini as string} className="kit-card kit-ui" style={{ position: 'absolute', left: x as number, top: y as number, width: 180, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, ...enter(t, at as number, { y: 0, scale: 0.5, easing: BACK }) }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: LIME_SOFT, color: GREEN, fontWeight: 700, fontSize: 22, display: 'grid', placeItems: 'center' }}>{ini as string}</div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 600 }}>{team as string}</div>
                  <div style={{ fontSize: 16, color: MUTED, opacity: prog(t, 166.56, 0.5) }}>Weekly update</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 17 — Share dialog */}
      <Scene t={t} index={15} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={167.73}
          src={shot('05-share')}
          cam={[
            { at: 167.73, x: 1600, y: 140, s: 2.2, dur: 0.01 },
            { at: 168.9, x: 960, y: 470, s: 1.7, dur: 1.0 },
          ]}
          cursor={[
            { at: 167.73, x: 1650, y: 200 },
            { at: 167.75, x: 1874, y: 24, click: true, dur: 0.5 },
            { at: 169.3, x: 1000, y: 430, dur: 0.8 },
          ]}
          rings={[
            { at: 168.24, until: 168.9, x: 1838, y: 8, w: 76, h: 28 },
            { at: 170.44, x: 722, y: 388, w: 476, h: 32, spot: true },
          ]}
          steps={[
            { at: 168.24, text: 'Share, top right' },
            { at: 170.44, text: 'Add names or email addresses' },
          ]}
        />
      </Scene>

      {/* 18 — View or edit */}
      <Scene t={t} index={16} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={172.34}
          src={shot('05-share')}
          left={70}
          top={150}
          width={1060}
          cam={[{ at: 172.34, x: 960, y: 480, s: 2.4, dur: 0.01 }]}
          rings={[
            { at: 172.4, until: 180.5, x: 722, y: 388, w: 476, h: 32 },
            { at: 182.16, until: 185.3, x: 722, y: 466, w: 476, h: 46 },
            { at: 185.52, x: 1138, y: 608, w: 60, h: 30, spot: true },
          ]}
        />
        <div style={{ position: 'absolute', left: 1200, top: 170, width: 640 }}>
          <div className="kit-label" style={enter(t, 172.4, { y: 14 })}>Choose their access</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[
              ['eye', 'Can view', 'Use the project for their own updates', 174.32],
              ['instr', 'Can edit', 'Also update its instructions and files', 179.12],
            ].map(([k, n, d, at]) => {
              const on = t >= (at as number);
              return (
                <div key={n as string} className="kit-card kit-ui" style={{ padding: '22px 26px', borderColor: on ? GREEN : LINE, background: on ? '#F7FBF1' : '#fff', ...enter(t, (at as number) - 0.5, { x: 30, y: 0, easing: BACK }) }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Ico kind={k as 'eye' | 'instr'} size={38} color={GREEN} />
                    <div className="kit-h3" style={{ fontSize: 36 }}>{n as string}</div>
                  </div>
                  <div style={{ fontSize: 25, color: MUTED, marginTop: 8 }}>{d as string}</div>
                </div>
              );
            })}
          </div>
          <div className="kit-ui" style={{ marginTop: 34, fontSize: 27, lineHeight: 1.4, ...enter(t, 180.64, { y: 14 }) }}>
            Before you send the invitations, <span className="kit-mark" style={markStyle(t, 182.16)}>check which files they'll see.</span>
          </div>
          <div className="kit-ui" style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, ...enter(t, 185.52, { x: -20, y: 0 }) }}>
            <Check size={34} /> Then click Share
          </div>
        </div>
      </Scene>

      {/* 19 — Scheduled tasks */}
      <Scene t={t} index={17}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 640px', gap: 60, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 186.7, { y: 14 })}>Optional: scheduled tasks</div>
            <div className="kit-h1" style={{ fontSize: 88, ...enter(t, 187.0, { dur: 0.9, y: 30 }) }}>
              Let Claude write the first draft, <span className="kit-mark" style={markStyle(t, 193.44)}>automatically.</span>
            </div>
            <div className="kit-tag" style={{ marginTop: 34, ...enter(t, 188.8, { y: 0, scale: 0.6, easing: BACK }) }}>If your workspace has scheduled tasks</div>
          </div>
          <div style={{ position: 'relative', height: 520 }}>
            {(() => {
              const sweep = prog(t, 189.6, 4.2, Easing.linear);
              return (
                <svg width="260" height="260" viewBox="0 0 100 100" style={{ position: 'absolute', left: 0, top: 0, ...enter(t, 189.52, { y: 0, scale: 0.5, easing: BACK }) }}>
                  <circle cx="50" cy="50" r="44" fill="#fff" stroke={LINE} strokeWidth="4" />
                  <circle cx="50" cy="50" r="44" fill="none" stroke={LIME} strokeWidth="6" strokeDasharray={`${sweep * 276} 276`} transform="rotate(-90 50 50)" strokeLinecap="round" />
                  <line x1="50" y1="50" x2={50 + 30 * Math.sin(sweep * Math.PI * 2)} y2={50 - 30 * Math.cos(sweep * Math.PI * 2)} stroke={INK} strokeWidth="4" strokeLinecap="round" />
                  <circle cx="50" cy="50" r="4" fill={INK} />
                </svg>
              );
            })()}
            <div className="kit-card kit-ui" style={{ position: 'absolute', left: 190, top: 150, width: 430, padding: '24px 28px', boxShadow: '0 20px 50px rgba(0,0,0,.08)', ...enter(t, 191.2, { y: 30, easing: BACK }) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, color: MUTED, fontWeight: 600 }}>
                <Spark size={22} /> Draft in progress
              </div>
              <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 30, marginTop: 12 }}>Leadership update</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                {[0.92, 0.78, 0.86, 0.6, 0.74].map((w, i) => (
                  <Line key={i} w={`${w * 100 * prog(t, 191.7 + i * 0.4, 0.5)}%`} h={11} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 20 — Inside Larry: Scheduled → Add */}
      <Scene t={t} index={18} pad={false}>
        <AppWindow
          t={t}
          start={194.67}
          src={shot('06a-project-scheduled')}
          imgW={1262}
          imgH={419}
          top={150}
          cam={[{ at: 195.2, x: 960, y: 290, s: 2.0, dur: 1.0 }]}
          cursor={[
            { at: 194.8, x: 600, y: 300 },
            { at: 196.4, x: 1108, y: 307, click: true, dur: 0.8 },
          ]}
          rings={[{ at: 195.84, x: 800, y: 290, w: 328, h: 32, spot: true }]}
          steps={[{ at: 195.84, text: 'Inside Larry: Scheduled → Add' }]}
        />
      </Scene>

      {/* 21 — New scheduled task (real form, 3:00 pm set) */}
      <Scene t={t} index={19} pad={false}>
        <AppWindow
          t={t}
          start={197.5}
          src={shot('06b-schedule-3pm')}
          imgW={853}
          imgH={859}
          left={130}
          top={60}
          width={700}
          cam={[
            { at: 197.5, x: 426, y: 430, s: 1, dur: 0.01 },
            { at: 197.9, x: 426, y: 230, s: 1.22, dur: 0.9 },
            { at: 200.9, x: 426, y: 330, s: 1.22, dur: 0.9 },
            { at: 215.0, x: 400, y: 545, s: 1.5, dur: 1.0 },
            { at: 219.8, x: 426, y: 430, s: 1, dur: 1.0 },
          ]}
          cursor={[
            { at: 197.6, x: 520, y: 420 },
            { at: 198.0, x: 430, y: 182, click: true, dur: 0.6 },
            { at: 201.3, x: 430, y: 300, click: true, dur: 0.6 },
            { at: 215.8, x: 303, y: 539, click: true, dur: 0.9 },
            { at: 220.4, x: 725, y: 753, click: true, dur: 0.85 },
          ]}
          rings={[
            { at: 198.24, until: 200.9, x: 86, y: 167, w: 671, h: 29 },
            { at: 201.04, until: 214.6, x: 86, y: 242, w: 671, h: 136 },
            { at: 216.4, until: 220.4, x: 148, y: 522, w: 305, h: 32, spot: true },
            { at: 221.2, x: 692, y: 738, w: 66, h: 30 },
          ]}
          steps={[
            { at: 198.24, text: 'Name the task' },
            { at: 201.04, text: 'Write the instructions' },
            { at: 211.76, text: 'Link your notes document' },
            { at: 216.4, text: 'Set the schedule' },
            { at: 221.2, text: 'Create' },
          ]}
          overlay={
            <div style={{ fontFamily: 'Public Sans', color: INK }}>
              {t >= 198.6 && (
                <div style={{ position: 'absolute', left: 87, top: 169, width: 669, height: 26, borderRadius: 8, background: '#F2F2F2', fontSize: 15, lineHeight: '26px', paddingLeft: 11, boxSizing: 'border-box' }}>
                  {typed(t, 198.8, 'Weekly Leadership Update', 1.3)}
                </div>
              )}
              {t >= 202.0 && (
                <div style={{ position: 'absolute', left: 87, top: 243, width: 669, height: 134, borderRadius: 8, background: '#F2F2F2', fontSize: 15, lineHeight: '21px', padding: '9px 12px', boxSizing: 'border-box', whiteSpace: 'pre-wrap' }}>
                  {typed(t, 202.24, "Draft my weekly leadership update using this project's instructions and the latest entries in my connected weekly notes document. Flag any missing inputs and leave the draft for my review.", 8.0)}
                  {t >= 211.76 && (
                    <>
                      {'\n\n'}
                      <span style={{ color: '#2F6FCE', textDecoration: 'underline' }}>{typed(t, 211.76, 'Weekly notes: docs.google.com/document/d/…/weekly-notes', 1.4)}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          }
        />
        <div style={{ position: 'absolute', left: 930, top: 150, width: 910 }}>
          <div className="kit-label" style={enter(t, 197.6, { y: 14 })}>New scheduled task</div>
          <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 197.8, { dur: 0.8, y: 30 }) }}>Larry drafts it for you.</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40 }}>
            {[
              ['Name', 'Weekly Leadership Update', 198.8],
              ['Instructions', 'Draft from the latest notes, flag missing inputs, leave it for my review', 202.24],
              ['Source', 'A link to my weekly notes document', 211.76],
            ].map(([k, v, at]) => (
              <div key={k as string} className="kit-ui" style={{ display: 'flex', alignItems: 'flex-start', gap: 16, fontSize: 27, lineHeight: 1.35, ...enter(t, at as number, { x: -24, y: 0 }) }}>
                <Check size={32} />
                <div>
                  <b>{k as string}:</b> {v as string}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 34 }}>
            {[
              ['Weekly', 216.88],
              ['Friday', 217.28],
              ['3:00 pm', 217.92],
              ['Vietnam time', 218.64],
            ].map(([l, at]) => (
              <div key={l as string} className="kit-pill" style={{ fontSize: 28, padding: '12px 24px', background: LIME_SOFT, borderColor: GREEN, ...enter(t, at as number, { y: 14, scale: 0.7, easing: BACK }) }}>
                {l as string}
              </div>
            ))}
          </div>
          <div className="kit-ui" style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, ...enter(t, 221.44, { x: -20, y: 0 }) }}>
            <Spark size={34} /> Review, then Create
          </div>
        </div>
      </Scene>

      {/* 21 — A draft every Friday */}
      <Scene t={t} index={20}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 720px', gap: 60, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 222.45, { y: 14 })}>Every week</div>
            <div className="kit-h1" style={{ fontSize: 90, ...enter(t, 222.6, { dur: 0.9, y: 30 }) }}>A draft waiting every Friday.</div>
            <p className="kit-body" style={{ fontSize: 40, marginTop: 36, ...enter(t, 227.92, { y: 14 }) }}>
              <span className="kit-mark" style={markStyle(t, 228.4)}>Ready for you to review</span> before it goes out.
            </p>
          </div>
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, ...enter(t, 222.9, { y: 20 }) }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
                <div key={d} className="kit-card kit-ui" style={{ height: 110, padding: 12, fontSize: 20, fontWeight: 600, color: d === 'Fri' ? GREEN : MUTED, borderColor: d === 'Fri' && t >= 223.2 ? GREEN : LINE, background: d === 'Fri' && t >= 223.2 ? '#F7FBF1' : '#fff' }}>
                  {d}
                  {d === 'Fri' && t >= 223.6 && <div style={{ marginTop: 18, ...enter(t, 223.6, { y: 0, scale: 0.5, easing: BACK }) }}><Ico kind="clock" size={36} color={GREEN} /></div>}
                </div>
              ))}
            </div>
            <div className="kit-card kit-ui" style={{ marginTop: 30, padding: '24px 28px', boxShadow: '0 20px 50px rgba(0,0,0,.1)', ...enter(t, 224.56, { y: 30, easing: BACK }) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, color: MUTED, fontWeight: 600 }}>
                <Ico kind="clock" size={24} color={MUTED} /> Friday, 3:00 pm · Weekly Leadership Update
              </div>
              <div style={{ fontSize: 30, fontWeight: 600, marginTop: 10 }}>Your draft is ready for review</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 14 }}>
                <Line w="88%" h={10} />
                <Line w="72%" h={10} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16, fontSize: 21, color: GREEN, fontWeight: 600, ...enter(t, 226.32, { y: 8 }) }}>
                <FileIcon size={24} accent /> Based on the latest notes
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 22 — Tips */}
      <Scene t={t} index={21}>
        <div className="kit-label" style={enter(t, 230.66, { y: 14 })}>Good to know</div>
        <div className="kit-h2" style={enter(t, 230.8, { dur: 0.8, y: 30 })}>Before you build your own.</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 56 }}>
          {[
            {
              icon: 'files' as const,
              name: 'Files',
              at: 233.17,
              until: 243.47,
              rows: [
                ['Templates, examples, guidelines', 236.08],
                ['Check the file limits for your account', 239.36],
              ],
            },
            {
              icon: 'eye' as const,
              name: 'Visuals',
              at: 243.49,
              until: 253.26,
              rows: [
                ['Ask Claude what it sees', 246.16],
                ['Missing details? Upload it as an image', 248.56],
              ],
            },
            {
              icon: 'clock' as const,
              name: 'Scheduled tasks',
              at: 253.28,
              until: 999,
              rows: [
                ['Claude can reach your notes', 254.96],
                ['Notes are kept up to date', 257.6],
              ],
            },
          ].map((c) => {
            const active = t >= c.at && t < c.until;
            const done = t >= c.until;
            return (
              <div key={c.name} className="kit-card kit-ui" style={{ flex: 1, padding: '30px 32px', minHeight: 420, borderColor: active ? GREEN : LINE, background: active ? '#F7FBF1' : '#fff', opacity: done ? 0.55 : 1, ...enter(t, c.at - 0.3, { y: 30, easing: BACK }) }}>
                <Ico kind={c.icon} size={50} color={GREEN} />
                <div className="kit-h3" style={{ marginTop: 18 }}>{c.name}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 26 }}>
                  {c.rows.map(([r, at]) => (
                    <div key={r as string} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, fontSize: 26, lineHeight: 1.3, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                      <Check size={30} /> {r as string}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 23 — Closing */}
      <Scene t={t} index={22} padStyle={{ opacity: 1 - prog(t, 264.6, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 259.1, { y: 14 })}>Claude Projects</div>
        <div className="kit-h1" style={enter(t, 259.2, { dur: 0.9, y: 34 })}>
          <span className="kit-mark" style={markStyle(t, 260.16)}>Read the draft</span> before you send it.
        </div>
        <p className="kit-body" style={{ fontSize: 48, marginTop: 50, ...enter(t, 262.37, { y: 18 }) }}>
          It's still your update.
        </p>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const ClaudeProjects: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CLAUDE_PROJECTS_TITLE_FRAMES}>
      <TitleCardGreen label="CLAUDE" title="Claude Projects" />
    </Sequence>
    <Sequence from={CLAUDE_PROJECTS_TITLE_FRAMES}>
      <ClaudeProjectsBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
