import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import { Arrow, BACK, Check, Cross, GREEN, INK, IN_OUT, KIT_CSS, LIME, LIME_SOFT, LINE, MUTED, RED, enter, makeScene, markStyle, prog } from '../kit';

loadSerif();
loadSans();

// Tasks, not Tools — custom concept composition (Lead with AI), built with src/kit.
// VO: audio/tasks-not-tools.mp3 (Daan, ElevenLabs v4, 194.19s). Every cue is in VO SECONDS (t), taken from the
// Scribe word timestamps in src/data/tasks-not-tools.transcript.json. A 90-frame green title card opens the
// video; the VO and every scene start after it.
//
//  #  scene                                  start   VO cue
//  1  Wrong place: with tools                0.00    "When it comes to AI adoption…"
//  2  Tool overload (tiles rain, questions)  7.00    "Everyone is pitching…"
//  3  Fluency matrix, zoom to Level 1        20.30   "This is Level 1 AI leadership."
//  4  The shift: tasks first, then tools     29.40   "The shift we need to make is simple."
//  5  The study: workflow literacy           41.10   "A Stanford and Carnegie Mellon study…"
//  6  Map the workflow, place AI             49.55   "Before you can bring AI into your work…"
//  7  Race: 24% faster vs 18% longer         68.40   "The same study found…"
//  8  Hybrid workflow (study Figure 7c)      85.40   "A hybrid workflow lets you…"
//  9  Agents + the line is moving            93.85   "That said, even these limits are shifting."
//  10 Pass work back and forth               113.20  "So for now, the goal isn't…"
//  11 A specialized tool for every task      127.25  "Once you start thinking in tasks…"
//  12 Core platforms, a fraction used        133.55  "Most leaders can already do…"
//  13 Absorbed into the platform             145.95  "And over time, specialized tools…"
//  14 One question: wrapper? Go deep         162.40  "So when you evaluate any AI tool…"
//  15 Start with tasks, not tools            180.56  "In short…"
//  16 Close: workflow literacy               187.68  "And to do that…"

export const TASKS_NOT_TOOLS_TITLE_FRAMES = 90;
export const TASKS_NOT_TOOLS_DURATION_S = 196.0;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const TASKS_NOT_TOOLS_SCENES: [number, string][] = [
  [0, "Most teams start with tools"],
  [7.0, "Tool overload"],
  [20.3, "Level 1: overwhelmed by choice"],
  [29.4, "The shift: tasks first"],
  [41.1, "Workflow literacy"],
  [49.55, "Map your workflow, place AI"],
  [68.4, "24% faster vs 18% longer"],
  [85.4, "Hybrid workflow"],
  [93.85, "Agents; the line is moving"],
  [113.2, "Pass work back and forth"],
  [127.25, "A tool for every task"],
  [133.55, "Core platforms"],
  [145.95, "Absorbed"],
  [162.4, "One question"],
  [180.56, "Start with tasks, not tools"],
  [187.68, "Close"],
];

const STARTS = [0, 7.0, 20.3, 29.4, 41.1, 49.55, 68.4, 85.4, 93.85, 113.2, 127.25, 133.55, 145.95, 162.4, 180.56, 187.68];
const Scene = makeScene(STARTS, 0.5);

// ── Small parts ─────────────────────────────────────────────────────────────
const HUES = ['#E8F5D9', '#E6EEFB', '#FBEDE3', '#F1E9FA', '#FDF3D7', '#E3F4F1'];
const GLYPH = ['#66C61C', '#3B6FD6', '#D9773A', '#8A5CC9', '#C99A10', '#2C9C8A'];

const Tile: React.FC<{ label: string; i: number; size?: number; style?: React.CSSProperties; muted?: number }> = ({ label, i, size = 150, style, muted = 0 }) => (
  <div
    className="kit-ui"
    style={{
      width: size, height: size, borderRadius: size * 0.2, background: '#fff', border: `2px solid ${LINE}`,
      boxShadow: '0 10px 24px rgba(0,0,0,.07)', display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: size * 0.08, filter: `grayscale(${muted})`, ...style,
    }}
  >
    <div style={{ width: size * 0.36, height: size * 0.36, borderRadius: size * 0.1, background: HUES[i % 6], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: size * 0.14, height: size * 0.14, borderRadius: i % 2 ? '50%' : size * 0.03, background: GLYPH[i % 6], transform: i % 3 === 2 ? 'rotate(45deg)' : undefined }} />
    </div>
    <div style={{ fontSize: size * 0.13, fontWeight: 600, textAlign: 'center', lineHeight: 1.15, padding: '0 8px' }}>{label}</div>
  </div>
);

// Generic AI sparkle (brand-neutral; not any vendor's logo)
const AiStar: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill={LIME} />
  </svg>
);

const Person: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx="12" cy="7.5" r="4.2" fill="none" stroke={color} strokeWidth="1.6" />
    <path d="M3.8 21.5c.6-4.6 4-7.4 8.2-7.4s7.6 2.8 8.2 7.4" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const AiBadge: React.FC<{ style?: React.CSSProperties; text?: string }> = ({ style, text = 'AI' }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: LIME, color: '#fff', fontWeight: 700, fontSize: 24, ...style }}>
    <svg width={20} height={20} viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#fff" /></svg>
    {text}
  </div>
);
const YouBadge: React.FC<{ style?: React.CSSProperties; text?: string }> = ({ style, text = 'You' }) => (
  <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: INK, color: '#fff', fontWeight: 700, fontSize: 24, ...style }}>
    <Person size={22} color="#fff" />
    {text}
  </div>
);

const Header: React.FC<{ t: number; at: number; label: string; children: React.ReactNode; size?: number; width?: number }> = ({ t, at, label, children, size = 64, width = 1500 }) => (
  <div style={{ position: 'absolute', left: 80, top: 80, width }}>
    <div className="kit-label" style={enter(t, at, { y: 14 })}>{label}</div>
    <div className="kit-h2" style={{ fontSize: size, ...enter(t, at + 0.2, { y: 26, dur: 0.8 }) }}>{children}</div>
  </div>
);

const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// ── Scene 6 / 16 workflow ───────────────────────────────────────────────────
const STEPS = ['Gather inputs', 'Analyse', 'Draft', 'Decide', 'Review & send'];
const TIME = [0.85, 0.6, 0.95, 0.3, 0.45];
const KIND: Array<'rep' | 'judg'> = ['rep', 'rep', 'rep', 'judg', 'judg'];

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const img = (p: string) => staticFile(`tasks-not-tools/images/${p}`);

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/tasks-not-tools.mp3')} />}

      {/* 1 — Most teams start in the wrong place: with tools */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.05, { y: 14 })}>AI adoption</div>
        <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 0.15, { y: 30, dur: 0.9 }) }}>
          Most teams start in the wrong place:{' '}
          <span className="kit-mark" style={{ ...markStyle(t, 5.1), opacity: prog(t, 4.9, 0.4) }}>with tools.</span>
        </div>
        <div style={{ display: 'flex', gap: 28, marginTop: 70 }}>
          {['Chat Assistant', 'AI Writer', 'Slide Maker', 'Note Taker', 'Image Gen', 'Research Bot', 'Agent'].map((l, i) => (
            <div key={l} style={enter(t, 5.0 + i * 0.12, { y: -60, scale: 0.6, easing: BACK, dur: 0.6 })}>
              <Tile label={l} i={i} size={170} />
            </div>
          ))}
        </div>
      </Scene>

      {/* 2 — Tool overload */}
      <Scene t={t} index={1} pad={false}>
        <Header t={t} at={7.15} label="Tool overload" size={68}>
          The next big AI <span className="kit-mark" style={markStyle(t, 9.28)}>app</span>,{' '}
          <span className="kit-mark" style={markStyle(t, 10.12)}>model</span>, or{' '}
          <span className="kit-mark" style={markStyle(t, 10.64)}>feature</span>
        </Header>
        {Array.from({ length: 16 }).map((_, i) => {
          const labels = ['AI Writer', 'Meeting Notes', 'Slide Maker', 'Chat Assistant', 'Image Gen', 'Research Agent', 'Email AI', 'Data Analyst', 'Transcriber', 'Code Helper', 'Translator', 'Video AI', 'Note Taker', 'Workflow Bot', 'Doc Chat', 'Sales AI'];
          const col = i % 4, row = Math.floor(i / 4);
          const at = 8.0 + ((i * 7) % 16) * 0.32;
          const rot = ((i * 37) % 11) - 5;
          return (
            <div key={i} style={{ position: 'absolute', left: 1060 + col * 195 + (row % 2) * 30, top: 300 + row * 165, transform: `rotate(${rot}deg)` }}>
              <div style={enter(t, at, { y: -380, dur: 0.7, easing: BACK })}>
                <Tile label={labels[i]} i={i} size={150} />
              </div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 110, top: 430, ...enter(t, 11.6, { y: 20 }) }}>
          <Person size={190} />
          <div className="kit-ui" style={{ textAlign: 'center', fontSize: 26, fontWeight: 600, color: MUTED, marginTop: 6 }}>Leaders</div>
        </div>
        {[
          ['Which one should we use?', 14.48],
          ['Where should we invest?', 16.08],
          ['Do we really need all of these?', 17.56],
        ].map(([q, at], i) => (
          <div key={q as string} className="kit-ui" style={{ position: 'absolute', left: 360, top: 390 + i * 130, padding: '22px 34px', borderRadius: 28, borderTopLeftRadius: 6, background: '#F4F4F0', fontSize: 38, fontWeight: 600, ...enter(t, at as number, { x: -30, y: 0, scale: 0.85, easing: BACK, dur: 0.5 }) }}>
            {q as string}
          </div>
        ))}
      </Scene>

      {/* 3 — Fluency matrix: zoom to Level 1 */}
      <Scene t={t} index={2} pad={false}>
        {(() => {
          const W = 1380, H = W * (1333 / 2000), L = (1920 - W) / 2, T = 60;
          const p = prog(t, 21.2, 1.4, IN_OUT);
          const s = lerp(p, 1, 2.05);
          const k = W / 2000;
          const dx = 633 * k, dy = 905 * k; // Level 1 step centre, in display px
          const tx = lerp(p, 0, W / 2 - dx * s), ty = lerp(p, 0, 430 - dy * s);
          const ring = prog(t, 22.6, 0.6);
          return (
            <>
              <div style={{ position: 'absolute', left: L, top: T, width: W, height: 790, overflow: 'hidden', ...enter(t, 20.35, { y: 20 }) }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
                  <Img src={img('fluency-matrix.webp')} style={{ width: W, height: H, display: 'block' }} />
                  <div style={{ position: 'absolute', left: 445 * k, top: 720 * k, width: 375 * k, height: 410 * k, border: `${4 / s}px solid ${LIME}`, borderRadius: 14 * k, opacity: ring, boxShadow: `0 0 0 ${2000 * (1 - ring)}px rgba(255,255,255,0)` }} />
                </div>
              </div>
              <div style={{ position: 'absolute', right: 80, top: 640, ...enter(t, 25.52, { x: 40, y: 0, easing: BACK }) }}>
                <div className="kit-card kit-ui" style={{ padding: '26px 34px', boxShadow: '0 16px 40px rgba(0,0,0,.1)' }}>
                  <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '.1em', color: MUTED, textTransform: 'uppercase' }}>Level 1 leaders</div>
                  <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 48, marginTop: 6 }}>
                    <span className="kit-mark" style={markStyle(t, 25.9)}>Overwhelmed by choice</span>
                  </div>
                  <div style={{ fontSize: 28, color: MUTED, marginTop: 8, ...enter(t, 27.28, { y: 8 }) }}>Unsure where to focus</div>
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 4 — The shift: tasks first, then the right tool */}
      <Scene t={t} index={3} pad={false}>
        <Header t={t} at={29.5} label="The shift" size={72}>
          Not <span style={{ textDecoration: t > 33.92 ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 6 }}>chasing tools</span>.{' '}
          <span className="kit-mark" style={markStyle(t, 35.68)}>The tasks</span> you need done.
        </Header>
        {/* left: tools pile */}
        <div style={{ position: 'absolute', left: 80, top: 360, width: 640 }}>
          <div className="kit-ui" style={{ fontSize: 26, fontWeight: 700, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 22, ...enter(t, 31.84) }}>Chasing tools</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, opacity: 1 - 0.65 * prog(t, 33.92, 0.6) }}>
            {['AI Writer', 'Slide Maker', 'Chat Bot', 'Image Gen', 'Agent', 'Note Taker'].map((l, i) => (
              <div key={l} style={enter(t, 31.9 + i * 0.1, { y: 30, scale: 0.7, easing: BACK, dur: 0.5 })}>
                <Tile label={l} i={i} size={180} muted={prog(t, 33.92, 0.6)} />
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', left: 250, top: 190, ...enter(t, 34.1, { scale: 0.3, y: 0, easing: BACK }) }}><Cross size={120} /></div>
        </div>
        <div style={{ position: 'absolute', left: 790, top: 560 }}><Arrow t={t} at={35.3} w={150} /></div>
        {/* right: tasks with tools attached */}
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 1000, top: 360, width: 840, padding: '34px 40px', boxShadow: '0 16px 40px rgba(0,0,0,.08)', ...enter(t, 35.6, { x: 40, y: 0 }) }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: GREEN, marginBottom: 18 }}>Your tasks</div>
          {[
            ['Prepare the board update', 'Document chat'],
            ['Summarise customer feedback', 'Data analysis'],
            ['Research a new market', 'Deep research'],
          ].map(([task, tool], i) => (
            <div key={task} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 0', borderTop: i ? `2px solid ${LINE}` : undefined, ...enter(t, 35.9 + i * 0.3, { x: -20, y: 0 }) }}>
              <Check size={36} />
              <div style={{ fontSize: 32, fontWeight: 600, flex: 1 }}>{task}</div>
              <div style={{ ...enter(t, 38.48 + i * 0.35, { x: 30, y: 0, easing: BACK, dur: 0.5 }) }}>
                <AiBadge text={tool} style={{ fontSize: 21, padding: '7px 14px' }} />
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 5 — The study: workflow literacy */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={enter(t, 41.2, { y: 14 })}>The research</div>
        <div className="kit-card kit-ui" style={{ display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: 26, padding: '26px 36px', ...enter(t, 41.36, { y: 24 }) }}>
          <div style={{ width: 70, height: 88, borderRadius: 8, border: `3px solid ${INK}`, position: 'relative' }}>
            {[18, 32, 46, 60].map((y) => <div key={y} style={{ position: 'absolute', left: 12, right: 12, top: y, height: 4, background: y === 18 ? LIME : LINE }} />)}
          </div>
          <div>
            <div style={{ fontSize: 40, fontWeight: 700 }}>
              <span style={enter(t, 41.36, { y: 0 })}>Stanford</span> <span style={{ color: MUTED, ...enter(t, 41.84, { y: 0 }) }}>×</span>{' '}
              <span style={enter(t, 42.0, { y: 0 })}>Carnegie Mellon</span>
            </div>
            <div style={{ fontSize: 30, color: MUTED, marginTop: 4, ...enter(t, 43.44, { y: 8 }) }}>Study of AI in the workplace</div>
          </div>
        </div>
        <div className="kit-ui" style={{ fontSize: 34, color: MUTED, marginTop: 70, ...enter(t, 44.72, { y: 12 }) }}>What makes the shift possible:</div>
        <div className="kit-h1" style={{ fontSize: 150, marginTop: 10, ...enter(t, 47.6, { y: 30, dur: 0.8, scale: 0.94 }) }}>
          <span className="kit-mark" style={markStyle(t, 48.08)}>Workflow literacy</span>
        </div>
      </Scene>

      {/* 6 — Map the workflow, then place AI */}
      <Scene t={t} index={5} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 80, width: 1700 }}>
          <div className="kit-label" style={enter(t, 49.65, { y: 14 })}>Workflow literacy</div>
          <div style={{ position: 'relative', height: 90 }}>
            <div className="kit-h2" style={{ position: 'absolute', fontSize: 66, ...enter(t, 49.8, { y: 26 }), opacity: prog(t, 49.8, 0.7) * (1 - prog(t, 61.85, 0.5)) }}>
              Know how your work <span className="kit-mark" style={markStyle(t, 53.92)}>actually gets done</span>
            </div>
            <div className="kit-h2" style={{ position: 'absolute', fontSize: 66, opacity: prog(t, 62.1, 0.6) }}>
              Then make precise choices about <span className="kit-mark" style={markStyle(t, 66.24)}>where AI fits</span>
            </div>
          </div>
        </div>
        {STEPS.map((s, i) => {
          const x = 80 + i * 360, y = 380;
          const tagAt = KIND[i] === 'judg' ? 58.72 + (i - 3) * 0.2 : 60.16 + i * 0.15;
          const placeAt = KIND[i] === 'rep' ? 66.48 + i * 0.25 : 67.3 + (i - 3) * 0.2;
          return (
            <React.Fragment key={s}>
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: x, top: y, width: 320, height: 150, padding: '22px 26px', boxShadow: '0 10px 28px rgba(0,0,0,.06)', ...enter(t, 55.76 + i * 0.16, { y: 30, easing: BACK, dur: 0.55 }) }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: MUTED, letterSpacing: '.1em' }}>STEP {i + 1}</div>
                <div style={{ fontSize: 34, fontWeight: 600, marginTop: 8 }}>{s}</div>
              </div>
              {i < 4 && (
                <div style={{ position: 'absolute', left: x + 322, top: y + 60, width: 36, height: 4, background: LINE, opacity: prog(t, 55.9 + i * 0.16, 0.4) }} />
              )}
              {/* where the time goes */}
              <div style={{ position: 'absolute', left: x, top: y + 172, width: 320 }}>
                <div style={{ height: 22, borderRadius: 11, background: '#F1F1EC' }}>
                  <div style={{ height: 22, borderRadius: 11, width: `${TIME[i] * 100 * prog(t, 57.12 + i * 0.1, 0.9)}%`, background: '#C9C9C2' }} />
                </div>
              </div>
              {/* judgment / repetition */}
              <div style={{ position: 'absolute', left: x, top: y + 222, ...enter(t, tagAt, { y: 14, scale: 0.8, easing: BACK, dur: 0.45 }) }}>
                <div className="kit-ui" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, border: `2px solid ${KIND[i] === 'judg' ? INK : '#C9C9C2'}`, fontSize: 22, fontWeight: 700, color: KIND[i] === 'judg' ? INK : MUTED }}>
                  {KIND[i] === 'judg' ? 'Judgment' : '↻ Repetition'}
                </div>
              </div>
              {/* where AI fits */}
              <div style={{ position: 'absolute', left: x + 70, top: y + 300, ...enter(t, placeAt, { y: -50, easing: BACK, dur: 0.5 }) }}>
                {KIND[i] === 'rep' ? <AiBadge style={{ fontSize: 30, padding: '12px 24px' }} /> : <YouBadge style={{ fontSize: 30, padding: '12px 24px' }} />}
              </div>
            </React.Fragment>
          );
        })}
        <div className="kit-ui" style={{ position: 'absolute', left: 80, top: 336, fontSize: 22, fontWeight: 700, letterSpacing: '.1em', color: MUTED, ...enter(t, 55.6, { y: 8 }) }}>YOUR WORKFLOW</div>
      </Scene>

      {/* 7 — Race: 24% faster vs 18% longer */}
      <Scene t={t} index={6} pad={false}>
        <Header t={t} at={68.5} label="Same study" size={66}>
          Support steps, or <span className="kit-mark" style={markStyle(t, 77.84)}>automate the whole task</span>?
        </Header>
        {(() => {
          const X = 520, BASE = 1000; // baseline (human-only time) = 1000px
          const a = prog(t, 70.48, 3.6, IN_OUT) * 0.76;
          const b = prog(t, 77.84, 5.0, Easing.inOut(Easing.quad)) * 1.18;
          const lane = (y: number, label: string, sub: string, w: number, color: string, at: number) => (
            <div style={{ position: 'absolute', left: 80, top: y, ...enter(t, at, { y: 20 }) }}>
              <div className="kit-ui" style={{ position: 'absolute', left: 0, top: 6, width: 400 }}>
                <div style={{ fontSize: 34, fontWeight: 700 }}>{label}</div>
                <div style={{ fontSize: 24, color: MUTED, marginTop: 4 }}>{sub}</div>
              </div>
              <div style={{ position: 'absolute', left: X - 80, top: 18, width: BASE * 1.22, height: 64, borderRadius: 14, background: '#F4F4F0' }} />
              <div style={{ position: 'absolute', left: X - 80, top: 18, width: BASE * w, height: 64, borderRadius: 14, background: color }} />
            </div>
          );
          return (
            <>
              <div style={{ position: 'absolute', left: X + BASE, top: 330, width: 0, height: 470, borderLeft: `3px dashed ${MUTED}`, opacity: prog(t, 69.6, 0.5) }} />
              <div className="kit-ui" style={{ position: 'absolute', left: X + BASE - 120, top: 290, width: 240, textAlign: 'center', fontSize: 22, fontWeight: 700, color: MUTED, letterSpacing: '.08em', opacity: prog(t, 69.6, 0.5) }}>WITHOUT AI</div>
              {lane(380, 'AI supports specific steps', 'Steps in your workflow', a, LIME, 69.9)}
              {lane(620, 'AI automates the whole task', 'End to end', b, b > 1 ? RED : '#F2A36B', 77.0)}
              <div className="kit-h2" style={{ position: 'absolute', left: X + BASE * 0.76 + 30, top: 380, fontSize: 64, color: GREEN, ...enter(t, 74.8, { x: -20, y: 0, easing: BACK }) }}>24% faster</div>
              <div className="kit-h2" style={{ position: 'absolute', left: X + BASE * 0.6, top: 720, fontSize: 64, color: RED, ...enter(t, 83.2, { y: 20, easing: BACK }) }}>18% longer</div>
            </>
          );
        })()}
      </Scene>

      {/* 8 — Hybrid workflow: the study's handoff panel */}
      <Scene t={t} index={7} pad={false}>
        <Header t={t} at={85.5} label="Hybrid workflow" size={62} width={1760}>
          AI takes <span className="kit-mark" style={markStyle(t, 87.6)}>specific steps</span>. People keep <span className="kit-mark" style={markStyle(t, 89.56)}>decisions and review</span>.
        </Header>
        {(() => {
          const W = 1700, k = W / 910, L = 110, T = 300;
          const ring = (x: number, y: number, w: number, h: number, at: number, color: string) => (
            <div style={{ position: 'absolute', left: L + x * k, top: T + y * k, width: w * k, height: h * k, border: `5px solid ${color}`, borderRadius: 16, opacity: prog(t, at, 0.4), transform: `scale(${lerp(prog(t, at, 0.5, BACK), 1.15, 1)})` }} />
          );
          return (
            <>
              <Img src={img('study-handoff.png')} style={{ position: 'absolute', left: L, top: T, width: W, ...enter(t, 85.6, { y: 30 }) }} />
              {ring(296, 54, 246, 80, 87.6, LIME)}
              {ring(118, 138, 178, 74, 89.56, INK)}
              <div className="kit-ui" style={{ position: 'absolute', left: L, top: T + 268 * k + 10, fontSize: 22, color: MUTED, opacity: prog(t, 86.4, 0.6) }}>
                Source: Stanford and Carnegie Mellon study of AI in the workplace, Figure 7c
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 9 — Agents now do multi-step work; the line is moving */}
      <Scene t={t} index={8} pad={false}>
        <Header t={t} at={93.95} label="The limits are shifting" size={64}>
          Agents now carry out <span className="kit-mark" style={markStyle(t, 101.28)}>multi-step tasks</span>
        </Header>
        {[
          ['Claude Cowork', 97.52],
          ['ChatGPT agent mode', 98.68],
        ].map(([name, at], r) => (
          <div key={name as string} className="kit-card kit-ui" style={{ position: 'absolute', left: 80, top: 300 + r * 150, width: 1760, height: 120, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', ...enter(t, at as number, { x: -40, y: 0 }) }}>
            <div style={{ width: 380, fontSize: 36, fontWeight: 700 }}>{name as string}</div>
            {['Open app', 'Find data', 'Website', 'Fill in', 'Report'].map((s, i) => {
              const on = prog(t, 101.3 + i * 0.45 + r * 0.2, 0.35);
              return (
                <React.Fragment key={s}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 12, border: `2px solid ${on > 0.5 ? LIME : LINE}`, background: on > 0.5 ? LIME_SOFT : '#fff', fontSize: 24, fontWeight: 600 }}>
                    {on > 0.5 ? <Check size={24} /> : <div style={{ width: 24, height: 24, borderRadius: 12, border: `2px solid ${LINE}` }} />}
                    {s}
                  </div>
                  {i < 4 && <div style={{ width: 30, height: 3, background: LINE }} />}
                </React.Fragment>
              );
            })}
          </div>
        ))}
        {(() => {
          const split = lerp(prog(t, 108.72, 3.0, IN_OUT), 0.66, 0.34);
          const BW = 1760;
          return (
            <div style={{ position: 'absolute', left: 80, top: 690, width: BW, ...enter(t, 104.64, { y: 20 }) }}>
              <div style={{ display: 'flex', height: 110, borderRadius: 20, overflow: 'hidden' }}>
                <div className="kit-ui" style={{ width: BW * split, background: '#E9E9E4', display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 32, fontWeight: 700, color: INK, whiteSpace: 'nowrap' }}>Human-only work</div>
                <div className="kit-ui" style={{ flex: 1, background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 30, fontSize: 32, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>AI-capable work</div>
              </div>
              <div style={{ position: 'absolute', left: BW * split - 3, top: -16, width: 6, height: 142, background: INK, borderRadius: 3 }} />
              <div className="kit-ui" style={{ position: 'absolute', left: 0, top: 130, fontSize: 26, color: MUTED, ...enter(t, 104.7, { y: 8 }) }}>
                <span style={{ fontWeight: 700, color: INK }}>Cost</span> still makes it impractical for everything
              </div>
              <div className="kit-ui" style={{ position: 'absolute', left: BW * split - 160, top: -64, width: 320, textAlign: 'center', fontSize: 28, fontWeight: 700, color: GREEN, ...enter(t, 111.2, { y: 10 }) }}>
                ← shrinking fast
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 10 — Pass work back and forth */}
      <Scene t={t} index={9} pad={false}>
        <Header t={t} at={113.3} label="For now" size={68}>
          Don't hand over the whole project. <span className="kit-mark" style={markStyle(t, 117.2)}>Pass it back and forth.</span>
        </Header>
        {(() => {
          const LANE_AI = 330, LANE_P = 560, X0 = 420;
          const hops: Array<[number, 'ai' | 'p']> = [[117.2, 'p'], [117.6, 'ai'], [118.05, 'ai'], [118.5, 'p'], [118.9, 'ai'], [119.3, 'ai'], [119.7, 'p']];
          let x = X0 + 40, y = LANE_P + 50;
          hops.forEach(([at, lane], i) => {
            const p = prog(t, at, 0.38, IN_OUT);
            const nx = X0 + 40 + i * 205, ny = (lane === 'ai' ? LANE_AI : LANE_P) + 50;
            x = lerp(p, x, nx); y = lerp(p, y, ny);
          });
          return (
            <>
              {[
                [LANE_AI, 'AI', LIME_SOFT, 114.2],
                [LANE_P, 'People', '#EFEFEA', 114.4],
              ].map(([top, name, bg, at]) => (
                <div key={name as string} style={{ position: 'absolute', left: 80, top: top as number, width: 1760, height: 140, borderRadius: 24, background: bg as string, ...enter(t, at as number, { x: -30, y: 0 }) }}>
                  <div className="kit-ui" style={{ position: 'absolute', left: 34, top: 40, display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 700 }}>
                    {name === 'AI' ? <AiStar size={44} /> : <Person size={50} />} {name as string}
                  </div>
                </div>
              ))}
              <div style={{ position: 'absolute', left: x - 28, top: y - 28 + 20, width: 56, height: 56, borderRadius: 28, background: INK, boxShadow: '0 8px 18px rgba(0,0,0,.25)', opacity: prog(t, 116.9, 0.3) }} />
              <div className="kit-ui" style={{ position: 'absolute', left: 1160, top: LANE_AI + 44, fontSize: 32, fontWeight: 600, color: GREEN, ...enter(t, 120.72, { x: 30, y: 0 }) }}>Small, repeatable steps</div>
              <div style={{ position: 'absolute', left: 80, top: 760, display: 'flex', gap: 24, alignItems: 'center' }}>
                <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, color: MUTED, marginRight: 10, ...enter(t, 122.56, { y: 10 }) }}>People keep</div>
                {[
                  ['Judgment', 123.64],
                  ['Context', 124.76],
                  ['Accountability', 125.52],
                ].map(([w, at]) => (
                  <div key={w as string} style={enter(t, at as number, { y: 20, scale: 0.7, easing: BACK, dur: 0.5 })}>
                    <YouBadge text={w as string} style={{ fontSize: 34, padding: '14px 28px' }} />
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 11 — The next mistake: a specialized tool for every task */}
      <Scene t={t} index={10} pad={false}>
        <Header t={t} at={127.35} label="Deep, not wide" size={72}>
          The next mistake: a specialized tool <span className="kit-mark" style={markStyle(t, 132.16)}>for every task</span>
        </Header>
        {['Board update', 'Customer feedback', 'Market research', 'Meeting notes'].map((task, i) => (
          <React.Fragment key={task}>
            <div className="kit-card kit-ui" style={{ position: 'absolute', left: 80, top: 330 + i * 150, width: 560, height: 116, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px', fontSize: 34, fontWeight: 600, ...enter(t, 128.6 + i * 0.12, { x: -30, y: 0 }) }}>
              <Check size={34} /> {task}
            </div>
            <div style={{ position: 'absolute', left: 680, top: 358 + i * 150 }}><Arrow t={t} at={130.2 + i * 0.12} w={220} /></div>
            <div style={{ position: 'absolute', left: 950 + (i % 2) * 40, top: 324 + i * 150, display: 'flex', gap: 16 }}>
              {[0, 1, 2].map((j) => (
                <div key={j} style={enter(t, 130.88 + i * 0.15 + j * 0.12, { y: -40, scale: 0.6, easing: BACK, dur: 0.45 })}>
                  <Tile label={['Tool', 'App', 'Plug-in'][j]} i={i * 3 + j} size={124} />
                </div>
              ))}
            </div>
          </React.Fragment>
        ))}
      </Scene>

      {/* 12 — Core platforms; most use a fraction */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 133.65, { y: 14 })}>Deep, not wide</div>
        <div className="kit-h2" style={{ fontSize: 76, ...enter(t, 133.8, { y: 26 }) }}>
          One <span className="kit-mark" style={markStyle(t, 137.12)}>core platform</span> covers almost everything.
        </div>
        <div style={{ display: 'flex', gap: 26, marginTop: 56 }}>
          {[
            ['ChatGPT', 138.24],
            ['Gemini', 139.4],
            ['Copilot', 140.08],
            ['Claude', 141.0],
          ].map(([n, at]) => (
            <div key={n as string} className="kit-pill" style={{ fontSize: 40, padding: '22px 44px', ...enter(t, at as number, { y: 24, scale: 0.7, easing: BACK, dur: 0.5 }) }}>{n as string}</div>
          ))}
        </div>
        <div style={{ marginTop: 80, ...enter(t, 141.9, { y: 20 }) }}>
          <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 600, color: MUTED, marginBottom: 14 }}>
            <span>What these platforms offer</span>
          </div>
          <div style={{ position: 'relative', height: 90, borderRadius: 18, border: `3px solid ${INK}`, overflow: 'hidden', display: 'flex' }}>
            {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ flex: 1, borderRight: i < 11 ? `2px solid ${LINE}` : undefined }} />)}
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${11 * prog(t, 143.2, 0.7)}%`, background: LIME }} />
          </div>
          <div className="kit-ui" style={{ marginTop: 16, fontSize: 32, fontWeight: 700, color: GREEN, ...enter(t, 143.52, { y: 10 }) }}>
            ↑ What most leaders use: a fraction
          </div>
        </div>
      </Scene>

      {/* 13 — Specialized tools get absorbed */}
      <Scene t={t} index={12} pad={false}>
        <Header t={t} at={146.05} label="Deep, not wide" size={68} width={1000}>
          Specialized tools get <span className="kit-mark" style={markStyle(t, 148.16)}>absorbed</span>
        </Header>
        {(() => {
          const PX = 1180, PY = 300; // platform box
          const feats: Array<[string, number]> = [['Chat and writing', 146.3], ['Search and research', 146.5], ['Chat with documents', 153.32], ['Image creation', 158.9]];
          const fly = (sx: number, sy: number, at: number) => {
            const p = prog(t, at, 0.9, IN_OUT);
            return { left: lerp(p, sx, PX + 200), top: lerp(p, sy, PY + 250), transform: `scale(${lerp(p, 1, 0.2)})`, opacity: 1 - prog(t, at + 0.6, 0.3) } as React.CSSProperties;
          };
          return (
            <>
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: PX, top: PY, width: 660, height: 600, padding: '34px 40px', boxShadow: '0 20px 50px rgba(0,0,0,.08)', border: `3px solid ${INK}`, ...enter(t, 146.2, { x: 40, y: 0 }) }}>
                <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>YOUR CORE PLATFORM</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 26 }}>
                  {feats.map(([f, at]) => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600, padding: '12px 16px', borderRadius: 14, background: t > at && t < at + 2.5 ? LIME_SOFT : 'transparent', ...enter(t, at, { x: -20, y: 0 }) }}>
                      <Check size={36} /> {f}
                      {at > 150 && <span className="kit-tag" style={{ marginLeft: 'auto', fontSize: 16 }}>Built in</span>}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ position: 'absolute', ...fly(240, 400, 152.3) }}>
                <div style={enter(t, 149.76, { y: 30, scale: 0.6, easing: BACK })}>
                  <Tile label="ChatPDF" i={2} size={210} />
                </div>
                <div className="kit-tag" style={{ marginTop: 16, ...enter(t, 151.09, { y: 8 }) }}>Breakout hit</div>
              </div>
              {['Image tool', 'Logo maker', 'Photo AI', 'Art app', 'Image gen', 'Avatar AI'].map((l, i) => (
                <div key={l} style={{ position: 'absolute', ...fly(80 + (i % 3) * 200, 380 + Math.floor(i / 3) * 210, 158.32 + i * 0.08) }}>
                  <div style={enter(t, 156.72 + i * 0.1, { y: 30, scale: 0.6, easing: BACK, dur: 0.45 })}>
                    <Tile label={l} i={i + 3} size={170} />
                  </div>
                </div>
              ))}
              <div className="kit-ui" style={{ position: 'absolute', left: 80, top: 820, fontSize: 36, fontWeight: 700, ...enter(t, 160.16, { y: 14 }) }}>
                Whole categories, <span className="kit-mark" style={markStyle(t, 161.52)}>unnecessary overnight</span>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 14 — One question: game-changing, or a wrapper? Then go deep */}
      <Scene t={t} index={13} pad={false}>
        <Header t={t} at={162.5} label="Ask one question" size={64} width={1760}>
          Genuinely <span className="kit-mark" style={markStyle(t, 168.8)}>game-changing</span>, or just a <span className="kit-mark" style={markStyle(t, 171.76)}>wrapper</span>?
        </Header>
        {(() => {
          const open = prog(t, 171.76, 0.9, IN_OUT);
          const shift = prog(t, 174.3, 0.8, IN_OUT);
          return (
            <>
              {/* the tool, peeled open */}
              <div style={{ position: 'absolute', left: lerp(shift, 660, 160), top: 330, width: 600, height: 480, ...enter(t, 163.2, { y: 30 }) }}>
                <div className="kit-ui" style={{ position: 'absolute', left: 110, top: 130, width: 380, height: 240, borderRadius: 26, background: INK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: open }}>
                  <div style={{ fontSize: 56, fontWeight: 800 }}>LLM</div>
                  <div style={{ fontSize: 22, opacity: 0.8, textAlign: 'center', padding: '0 20px' }}>the same model you already have</div>
                </div>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 480, transform: `translateY(${-open * 120}px) rotate(${-open * 6}deg)`, opacity: 1 - open }}>
                  <div className="kit-card kit-ui" style={{ width: 600, height: 480, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, boxShadow: '0 20px 50px rgba(0,0,0,.1)' }}>
                    <Tile label="New AI tool" i={4} size={210} />
                    <div style={{ fontSize: 30, fontWeight: 600, color: MUTED }}>"Revolutionary AI for…"</div>
                  </div>
                </div>
              </div>
              {/* verdicts */}
              <div style={{ position: 'absolute', left: 1360, top: 380, opacity: 1 - shift }}>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, ...enter(t, 168.08, { x: 30, y: 0 }) }}><Check size={40} /> New capability?</div>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, marginTop: 30, ...enter(t, 171.76, { x: 30, y: 0 }) }}><Cross size={40} /> Just a wrapper?</div>
              </div>
              {/* deeper, not wider */}
              <div style={{ position: 'absolute', left: 900, top: 330, width: 940, opacity: prog(t, 174.6, 0.6) }}>
                <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, color: MUTED, letterSpacing: '.08em', ...enter(t, 175.4, { y: 10 }) }}>PICK A CORE PLATFORM</div>
                <div style={{ display: 'flex', gap: 60, marginTop: 30, alignItems: 'flex-start' }}>
                  <div style={{ opacity: lerp(prog(t, 179.2, 0.6), 1, 0.35) }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ width: 60, height: 60, borderRadius: 10, background: '#E9E9E4', ...enter(t, 175.8 + i * 0.07, { y: -20, dur: 0.4 }) }} />)}
                    </div>
                    <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, marginTop: 16 }}>Wider</div>
                  </div>
                  <div>
                    <div style={{ width: 120, height: 380, borderRadius: 16, background: '#F4F4F0', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${100 * prog(t, 178.16, 1.2, IN_OUT)}%`, background: LIME }} />
                    </div>
                    <div className="kit-ui" style={{ fontSize: 30, fontWeight: 700, marginTop: 16, color: GREEN }}>
                      <span className="kit-mark" style={markStyle(t, 178.48)}>Deeper</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 15 — Start with tasks, not tools */}
      <Scene t={t} index={14}>
        <div className="kit-label" style={enter(t, 180.66, { y: 14 })}>From tools to tasks</div>
        <div className="kit-h1" style={{ fontSize: 140, ...enter(t, 181.5, { y: 30, dur: 0.8 }) }}>
          Start with <span className="kit-mark" style={markStyle(t, 182.4)}>tasks</span>,
        </div>
        <div className="kit-h1" style={{ fontSize: 140, color: MUTED, ...enter(t, 182.9, { y: 30, dur: 0.8 }) }}>
          not{' '}
          <span style={{ position: 'relative' }}>
            tools.
            <span style={{ position: 'absolute', left: 0, top: '55%', height: 10, borderRadius: 5, background: RED, width: `${100 * prog(t, 183.4, 0.5)}%` }} />
          </span>
        </div>
        <p className="kit-body" style={{ fontSize: 42, marginTop: 50, ...enter(t, 184.64, { y: 16 }) }}>The most future-proof way to tap into AI.</p>
      </Scene>

      {/* 16 — Close: workflow literacy */}
      <Scene t={t} index={15} padStyle={{ opacity: 1 - prog(t, 195.2, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 187.8, { y: 14 })}>Workflow literacy</div>
        <div className="kit-h1" style={{ fontSize: 100, ...enter(t, 188.0, { y: 30, dur: 0.8 }) }}>
          Know how your work <span className="kit-mark" style={markStyle(t, 192.72)}>actually gets done.</span>
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 70, alignItems: 'center' }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className="kit-card kit-ui" style={{ padding: '18px 22px', fontSize: 28, fontWeight: 600, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start', ...enter(t, 189.2 + i * 0.18, { y: 24 }) }}>
                {s}
                {KIND[i] === 'rep' ? <AiBadge style={{ fontSize: 20, padding: '6px 12px' }} /> : <YouBadge style={{ fontSize: 20, padding: '6px 12px' }} />}
              </div>
              {i < 4 && <div style={{ width: 24, height: 4, background: LINE }} />}
            </React.Fragment>
          ))}
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};


// audioSrc: 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const TasksNotTools: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={TASKS_NOT_TOOLS_TITLE_FRAMES}>
      <TitleCardGreen label="AI ADOPTION" title="Tasks, not Tools" />
    </Sequence>
    <Sequence from={TASKS_NOT_TOOLS_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
