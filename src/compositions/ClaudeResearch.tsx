import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';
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
  Composer,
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
  Spark,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// Claude Research — custom screenshot demo (Lead with AI), built with the LWAI demo kit (src/kit).
// Every cue is in SECONDS of the VO (audio/claude-research.mp3, Daan on ElevenLabs v4, 231.08s),
// taken from the Scribe word timestamps in src/data/claude-research.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// Screenshots: claude-research/images/*.jpeg, 1920x958. They already contain the recorded mouse
// pointer, so no kit cursor is drawn (it would show two pointers); camera + rings do the pointing.
//
//  #  scene                               start   VO cue
//  1  More than a quick search             0.00   "Claude Research helps you investigate…"
//  2  The board's decision                14.76   "In this demo, I'll use it to prepare…"
//  3  Plus > Research                     29.13   "I'm in Claude on the web."
//  4  Anatomy of the prompt               35.30   "The blue Research icon tells me it's on."
//  5  Follow-up questions (or not)        52.80   "Depending on how much context…"
//  6  Progress card > research panel      61.81   "While Claude is working…"
//  7  Searches and sources                75.69   "I can also click the source count…"
//  8  It builds as it goes                82.67   "What makes Research useful…"
//  9  The report                          99.20   "Once the research is complete…"
//  10 Comparison table + citations       114.88   "I'll start with the comparison table…"
//  11 Companies vs locations             123.20   "For example, if Claude uses the number of employers…"
//  12 Ask a follow-up                    136.42   "I can also continue the conversation…"
//  13 Assumptions + how to test          148.16   "Claude revisits its analysis…"
//  14 From information to decision       156.80   "This is where Research earns its place."
//  15 Note 1: availability + usage       166.21   "A few things to keep in mind."
//  16 Note 2: connected sources          182.44   "Second, connected sources."
//  17 Note 3: ask for Research           206.44   "Third, if Claude replies without…"
//  18 Note 4: verify the evidence        213.84   "And finally, always verify the evidence."

export const CLAUDE_RESEARCH_DURATION_S = 232.8;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const CLAUDE_RESEARCH_SCENES: [number, string][] = [
  [0, "More than a quick search"],
  [14.76, "The board’s decision"],
  [29.13, "Plus > Research"],
  [35.3, "Anatomy of the prompt"],
  [52.8, "Follow-up questions"],
  [61.81, "Research panel"],
  [75.69, "Searches + sources"],
  [82.67, "Builds as it goes"],
  [99.2, "The report"],
  [114.88, "Table + citations"],
  [123.2, "Companies vs locations"],
  [136.42, "Ask a follow-up"],
  [148.16, "Assumptions to test"],
  [156.8, "Information to decision"],
  [166.21, "Note 1 · Availability"],
  [182.44, "Note 2 · Connected sources"],
  [206.44, "Note 3 · Ask for Research"],
  [213.84, "Note 4 · Verify"],
];
export const CLAUDE_RESEARCH_TITLE_FRAMES = 90;

const STARTS = [
  0, 14.76, 29.13, 35.3, 52.8, 61.81, 75.69, 82.67, 99.2, 114.88, 123.2, 136.42, 148.16, 156.8, 166.21, 182.44,
  206.44, 213.84,
];
const Scene = makeScene(STARTS, 0.5);
const IMG_W = 1920;
const IMG_H = 958;

// Browser previews inject the screenshots as data URIs via staticFile (preview/remotion-shim.ts).
const shot = (n: string) => staticFile(`claude-research/images/Claude-Research-${n}`);
const SHOTS = {
  menu: shot('01-Menu.jpeg'),
  prompt: shot('02-Prompt.jpg'),
  starting: shot('03-Starting-research.jpeg'),
  card: shot('04-Source-count.jpeg'),
  panel: shot('05-Research-panel.jpeg'),
  sources: shot('06-Sources.jpeg'),
  brief: shot('07-Board-brief.jpeg'),
  table: shot('08-Comparison.jpeg'),
  citation: shot('09-Citation.jpeg'),
  bebop: shot('10-Source-check.jpeg'),
  followup: shot('11-Follow-up.jpeg'),
  answer: shot('12-Assumption-test.jpeg'),
};

// One screenshot in the window, fading in at `from` (to swap shots inside one scene).
const Shot: React.FC<{
  t: number;
  start: number;
  src: string;
  from?: number;
  until?: number;
  cam?: AppWindowCam[];
  rings?: AppWindowRing[];
  steps?: AppWindowStep[];
  left?: number;
  top?: number;
  width?: number;
}> = ({ t, from, until, ...p }) => {
  const o = (from === undefined ? 1 : prog(t, from, 0.45, IN_OUT)) * (until === undefined ? 1 : 1 - prog(t, until, 0.45, IN_OUT));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AppWindow t={t} imgW={IMG_W} imgH={IMG_H} {...p} />
    </AbsoluteFill>
  );
};

// Small numbered "note" eyebrow for the practical-notes section.
const NoteLabel: React.FC<{ t: number; at: number; n: number; text: string }> = ({ t, at, n, text }) => (
  <div className="kit-label" style={enter(t, at, { y: 14 })}>
    Practical note {String(n).padStart(2, '0')} · {text}
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const ClaudeResearchBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/claude-research.mp3')} />}

      {/* 1 — More than a quick search: a chain of searches that ends in a cited report */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Claude Research</div>
        <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          For questions that need <span className="kit-mark" style={markStyle(t, 3.3)}>more than a quick search.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 90 }}>
          {[
            ['Search', 5.8],
            ['Find', 7.6],
            ['Decide where next', 8.4],
            ['Search again', 9.2],
          ].map(([label, at], i) => (
            <React.Fragment key={label as string}>
              {i > 0 && <Arrow t={t} at={(at as number) - 0.35} w={70} />}
              <div
                className="kit-pill"
                style={{
                  ...enter(t, at as number, { y: 0, scale: 0.7, easing: BACK }),
                  background: i === 2 ? LIME_SOFT : '#fff',
                  borderColor: i === 2 ? GREEN : LINE,
                }}
              >
                {label as string}
              </div>
            </React.Fragment>
          ))}
          <Arrow t={t} at={10.5} w={90} />
          <div
            className="kit-card kit-ui"
            style={{ width: 330, padding: '22px 26px', borderColor: GREEN, ...enter(t, 11.2, { y: 0, scale: 0.7, easing: BACK }) }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 700 }}>
              <FileIcon size={34} accent /> Report
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {['bls.gov', 'census.gov', 'atd.org'].map((c, i) => (
                <span
                  key={c}
                  className="kit-tag"
                  style={{ textTransform: 'none', letterSpacing: 0, fontSize: 17, ...enter(t, 12.64 + i * 0.22, { y: 0, scale: 0.5, easing: BACK }), background: t >= 13.76 && i === 0 ? LIME : LIME_SOFT, color: t >= 13.76 && i === 0 ? '#fff' : INK }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 60, ...enter(t, 12.64, { y: 14 }) }}>
          With citations you can <span className="kit-mark" style={{ ...markStyle(t, 13.76), color: INK }}>open and check.</span>
        </p>
      </Scene>

      {/* 2 — The board's decision */}
      <Scene t={t} index={1}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 90, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 15.0, { y: 14 })}>The demo</div>
            <div className="kit-h2" style={enter(t, 15.2, { dur: 0.8, y: 30 })}>
              A board discussion brief.
            </div>
            <p className="kit-body" style={{ marginTop: 36, ...enter(t, 19.8, { y: 16 }) }}>
              For a <span className="kit-mark" style={markStyle(t, 19.8)}>European AI training provider</span> selling to L&amp;D teams at mid-sized employers.
            </p>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '40px 46px', background: '#FBFBF8', ...enter(t, 18.0, { y: 30 }) }}>
            <div style={{ fontSize: 18, letterSpacing: '.12em', fontWeight: 700, color: MUTED }}>BOARD AGENDA · DECISIONS REQUESTED</div>
            {[
              ['1', 'Run a U.S. pilot in the next 12 months?', 22.92, 24.24],
              ['2', 'Which market do we test first?', 26.88, 27.12],
            ].map(([n, q, at, mark]) => (
              <div key={n as string} style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 30, ...enter(t, at as number, { x: -24, y: 0 }) }}>
                <div style={{ width: 52, height: 52, flex: 'none', borderRadius: 14, border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 700, background: '#fff' }}>{n as string}</div>
                <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.25 }}>
                  <span className="kit-mark" style={markStyle(t, mark as number)}>{q as string}</span>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 14, marginTop: 36, ...enter(t, 27.44, { y: 10 }) }}>
              {['Market A', 'Market B', 'Market C'].map((m, i) => (
                <span key={m} className="kit-pill" style={{ fontSize: 24, padding: '10px 22px', ...enter(t, 27.44 + i * 0.18, { y: 0, scale: 0.6, easing: BACK }) }}>
                  {m}
                </span>
              ))}
              <span className="kit-ui" style={{ fontSize: 34, color: MUTED, alignSelf: 'center', ...enter(t, 28.0, { y: 0 }) }}>?</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 3 — Plus > Research */}
      <Scene t={t} index={2} pad={false}>
        <Shot
          t={t}
          start={29.13}
          src={SHOTS.menu}
          cam={[{ at: 30.6, x: 760, y: 560, s: 2.0, dur: 1.2 }]}
          rings={[
            { at: 31.76, until: 33.6, x: 640, y: 484, w: 30, h: 30 },
            { at: 34.24, x: 648, y: 653, w: 216, h: 26, spot: true },
          ]}
          steps={[
            { at: 31.3, text: 'Click + in the prompt box' },
            { at: 34.24, text: 'Select Research' },
          ]}
        />
      </Scene>

      {/* 4 — Blue icon on, then the anatomy of the prompt */}
      <Scene t={t} index={3} pad={false}>
        {(() => {
          // The window starts full width on the Research icon, then slides left to make room for the labels.
          const slide = prog(t, 39.0, 1.0, IN_OUT);
          const width = 1560 - slide * (1560 - 1060);
          const left = 180 - slide * (180 - 80);
          const top = 54 + slide * 110;
          return (
            <Shot
              t={t}
              start={35.3}
              src={SHOTS.prompt}
              left={left}
              top={top}
              width={width}
              cam={[
                { at: 35.3, x: 760, y: 640, s: 2.2, dur: 0.01 },
                { at: 38.9, x: 958, y: 500, s: 2.5, dur: 1.2 },
              ]}
              rings={[
                { at: 35.6, until: 38.6, x: 674, y: 671, w: 24, h: 24, spot: true },
                { at: 41.44, until: 42.7, x: 642, y: 350, w: 640, h: 40 },
                { at: 42.8, until: 45.0, x: 642, y: 392, w: 640, h: 40 },
                { at: 45.04, until: 48.3, x: 642, y: 455, w: 640, h: 40 },
                { at: 48.4, x: 642, y: 518, w: 640, h: 60 },
              ]}
              steps={t < 39.0 ? [{ at: 35.6, text: 'Blue icon = Research is on' }] : []}
            />
          );
        })()}
        <div style={{ position: 'absolute', left: 1220, top: 190, width: 620 }}>
          <div className="kit-label" style={enter(t, 39.4, { y: 14 })}>Your prompt</div>
          <div className="kit-h3" style={{ fontSize: 46, ...enter(t, 39.6, { y: 20 }) }}>Brief it like an analyst.</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 36 }}>
            {[
              ['Business context', 41.44, 'Who we are, what we sell'],
              ['The decision', 42.8, 'Pilot or not, which market'],
              ['The criteria', 45.04, 'Employers, demand, competition, cost'],
              ['Evidence rules', 48.4, 'Cite claims, flag estimates and gaps'],
            ].map(([h, at, sub], i, arr) => {
              const next = i + 1 < arr.length ? (arr[i + 1][1] as number) : 999;
              const active = t >= (at as number) && t < next + 0.0;
              return (
                <div
                  key={h as string}
                  className="kit-card kit-ui"
                  style={{
                    padding: '16px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    borderColor: active ? GREEN : LINE,
                    background: active ? LIME_SOFT : '#fff',
                    ...enter(t, at as number, { x: 30, y: 0, easing: BACK }),
                  }}
                >
                  <Check size={30} color={active ? GREEN : LIME} />
                  <div>
                    <div style={{ fontSize: 27, fontWeight: 700 }}>{h as string}</div>
                    <div style={{ fontSize: 20, color: MUTED, marginTop: 2 }}>{sub as string}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 5 — Follow-up questions, or straight in */}
      <Scene t={t} index={4} pad={false}>
        <Shot
          t={t}
          start={52.8}
          src={SHOTS.starting}
          cam={[{ at: 53.2, x: 880, y: 430, s: 1.75, dur: 1.2 }]}
          rings={[
            { at: 56.4, until: 58.6, x: 592, y: 375, w: 390, h: 22 },
            { at: 58.8, until: 60.1, x: 592, y: 412, w: 580, h: 42 },
            { at: 60.24, x: 592, y: 472, w: 200, h: 22, spot: true },
          ]}
          steps={[
            { at: 56.4, text: 'Claude checks if it needs to ask anything' },
            { at: 60.24, text: 'Enough context: research starts' },
          ]}
        />
      </Scene>

      {/* 6 — Progress card > research panel */}
      <Scene t={t} index={5} pad={false}>
        <Shot
          t={t}
          start={61.81}
          src={SHOTS.card}
          until={66.7}
          cam={[{ at: 62.4, x: 960, y: 520, s: 1.5, dur: 1.2 }]}
          rings={[{ at: 64.28, x: 592, y: 476, w: 736, h: 120, spot: true }]}
          steps={[{ at: 64.28, text: 'Click the research progress card' }]}
        />
        <Shot
          t={t}
          start={66.64}
          from={66.64}
          src={SHOTS.panel}
          cam={[
            { at: 66.64, x: 960, y: 479, s: 1, dur: 0.01 },
            { at: 68.9, x: 760, y: 330, s: 1.35, dur: 1.2 },
          ]}
          rings={[
            { at: 69.44, until: 72.6, x: 970, y: 61, w: 180, h: 24 },
            { at: 70.32, until: 72.6, x: 128, y: 518, w: 270, h: 22 },
            { at: 73.4, x: 970, y: 102, w: 190, h: 24 },
          ]}
          steps={[
            { at: 66.64, text: 'The research panel opens' },
            { at: 69.44, text: 'Plan, source count, progress' },
          ]}
        />
      </Scene>

      {/* 7 — Searches and individual sources */}
      <Scene t={t} index={6} pad={false}>
        <Shot
          t={t}
          start={75.69}
          src={SHOTS.sources}
          cam={[
            { at: 75.69, x: 1100, y: 300, s: 1.25, dur: 0.01 },
            { at: 76.6, x: 1430, y: 290, s: 1.75, dur: 1.3 },
          ]}
          rings={[
            { at: 76.96, until: 78.3, x: 978, y: 50, w: 220, h: 26 },
            { at: 78.48, until: 80.3, x: 986, y: 112, w: 896, h: 24 },
            { at: 80.44, x: 986, y: 148, w: 896, h: 316, spot: true },
          ]}
          steps={[
            { at: 76.96, text: 'Click the source count' },
            { at: 78.48, text: 'Each search Claude ran' },
            { at: 80.44, text: 'And every source it found' },
          ]}
        />
      </Scene>

      {/* 8 — It builds on its findings as it goes */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 82.9, { y: 14 })}>How it works</div>
        <div className="kit-h2" style={enter(t, 83.0, { dur: 0.8, y: 30 })}>
          It <span className="kit-mark" style={markStyle(t, 85.12)}>builds on its findings</span> as it goes.
        </div>
        <div style={{ position: 'relative', height: 470, marginTop: 50 }}>
          {(() => {
            // A small research graph: question -> first search -> findings open new angles -> cross-check.
            const nodes: { id: string; x: number; y: number; label: string; at: number; kind?: 'q' | 'check' }[] = [
              { id: 'q', x: 0, y: 190, label: 'Pilot? Which metro?', at: 83.4, kind: 'q' },
              { id: 's1', x: 360, y: 60, label: 'L&D specialists by metro', at: 85.12 },
              { id: 's2', x: 360, y: 320, label: 'AI adoption by state', at: 88.48 },
              { id: 's3', x: 760, y: 0, label: 'Mid-sized employers per metro', at: 89.56 },
              { id: 's4', x: 760, y: 200, label: 'Training spend benchmarks', at: 90.16 },
              { id: 's5', x: 760, y: 390, label: 'Competitors selling remotely', at: 90.5 },
              { id: 'c', x: 1220, y: 190, label: 'Cross-checked', at: 91.52, kind: 'check' },
            ];
            const edges: [string, string, number][] = [
              ['q', 's1', 85.12],
              ['q', 's2', 88.48],
              ['s1', 's3', 89.56],
              ['s1', 's4', 90.16],
              ['s2', 's5', 90.5],
              ['s3', 'c', 91.52],
              ['s4', 'c', 91.7],
              ['s5', 'c', 91.9],
            ];
            const W = 300;
            const H = 74;
            const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));
            return (
              <>
                <svg width={1760} height={470} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                  {edges.map(([a, b, at]) => {
                    const A = pos[a];
                    const B = pos[b];
                    const x1 = A.x + W;
                    const y1 = A.y + H / 2;
                    const x2 = B.x;
                    const y2 = B.y + H / 2;
                    const p = prog(t, at - 0.3, 0.6, IN_OUT);
                    const len = Math.hypot(x2 - x1, y2 - y1) + 40;
                    return (
                      <path
                        key={a + b}
                        d={`M${x1},${y1} C${x1 + 40},${y1} ${x2 - 40},${y2} ${x2},${y2}`}
                        stroke={b === 'c' ? GREEN : '#C9CCC2'}
                        strokeWidth={3}
                        fill="none"
                        strokeDasharray={len}
                        strokeDashoffset={len * (1 - p)}
                      />
                    );
                  })}
                </svg>
                {nodes.map((n) => (
                  <div
                    key={n.id}
                    className="kit-card kit-ui"
                    style={{
                      position: 'absolute',
                      left: n.x,
                      top: n.y,
                      width: n.kind === 'check' ? 260 : W,
                      height: H,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '0 20px',
                      fontSize: 22,
                      fontWeight: n.kind ? 700 : 500,
                      borderColor: n.kind === 'check' ? GREEN : n.kind === 'q' ? INK : LINE,
                      background: n.kind === 'check' ? LIME_SOFT : '#fff',
                      ...enter(t, n.at, { y: 0, scale: 0.7, easing: BACK }),
                    }}
                  >
                    {n.kind === 'check' ? <Check size={30} /> : n.kind === 'q' ? <Spark size={28} /> : <span style={{ color: MUTED, fontSize: 24 }}>⌕</span>}
                    {n.label}
                  </div>
                ))}
              </>
            );
          })()}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...enter(t, 94.92, { y: 14 }) }}>
          <span className="kit-pill" style={{ fontSize: 24, padding: '10px 22px' }}>
            This run: <b style={{ marginLeft: 8 }}>6m 52s · 342 sources</b>
          </span>
          <span className="kit-ui" style={{ fontSize: 26, color: MUTED }}>
            Time depends on <span className="kit-mark" style={{ ...markStyle(t, 96.56), color: INK }}>scope and complexity.</span>
          </span>
        </div>
      </Scene>

      {/* 9 — The report */}
      <Scene t={t} index={8} pad={false}>
        <Shot
          t={t}
          start={99.2}
          src={SHOTS.brief}
          cam={[
            { at: 101.6, x: 450, y: 700, s: 1.6, dur: 1.1 },
            { at: 104.0, x: 1420, y: 300, s: 1.55, dur: 1.2 },
            { at: 109.0, x: 1420, y: 520, s: 1.45, dur: 1.2 },
            { at: 112.3, x: 1420, y: 230, s: 1.6, dur: 1.0 },
          ]}
          rings={[
            { at: 102.04, until: 103.8, x: 110, y: 618, w: 690, h: 196 },
            { at: 104.4, until: 107.6, x: 1090, y: 118, w: 670, h: 50 },
            { at: 107.84, until: 109.0, x: 1090, y: 350, w: 120, h: 28 },
            { at: 109.68, until: 112.0, x: 1130, y: 476, w: 610, h: 96 },
            { at: 112.56, x: 1090, y: 180, w: 660, h: 62, spot: true },
          ]}
          steps={[
            { at: 102.04, text: 'Summary in the conversation' },
            { at: 104.4, text: 'Full report in a separate panel' },
            { at: 112.56, text: 'A recommendation, from the evidence' },
          ]}
        />
      </Scene>

      {/* 10 — Comparison table, then the citation behind a claim */}
      <Scene t={t} index={9} pad={false}>
        <Shot
          t={t}
          start={114.88}
          src={SHOTS.table}
          until={120.2}
          cam={[
            { at: 114.88, x: 1420, y: 520, s: 1.3, dur: 0.01 },
            { at: 115.6, x: 1425, y: 790, s: 1.75, dur: 1.2 },
          ]}
          rings={[
            { at: 116.08, until: 117.8, x: 1092, y: 668, w: 190, h: 26 },
            { at: 117.92, x: 1092, y: 796, w: 666, h: 116, spot: true },
          ]}
          steps={[{ at: 116.08, text: 'Start with the comparison table' }]}
        />
        <Shot
          t={t}
          start={120.0}
          from={120.0}
          src={SHOTS.citation}
          cam={[
            { at: 120.0, x: 1300, y: 520, s: 1.6, dur: 0.01 },
            { at: 120.4, x: 1280, y: 510, s: 2.1, dur: 1.0 },
          ]}
          rings={[
            { at: 120.72, x: 1240, y: 557, w: 52, h: 22 },
            { at: 121.4, x: 1098, y: 450, w: 336, h: 100, spot: true },
          ]}
          steps={[{ at: 120.72, text: 'Open the citation behind the claim' }]}
        />
      </Scene>

      {/* 11 — Companies vs locations */}
      <Scene t={t} index={10} pad={false}>
        <Shot
          t={t}
          start={123.2}
          src={SHOTS.bebop}
          left={80}
          top={164}
          width={1000}
          cam={[{ at: 123.6, x: 930, y: 420, s: 2.4, dur: 1.2 }]}
          rings={[
            { at: 125.6, until: 128.2, x: 1032, y: 222, w: 130, h: 22 },
            { at: 126.4, x: 1030, y: 467, w: 52, h: 24 },
            { at: 129.52, x: 598, y: 222, w: 260, h: 22, spot: true },
          ]}
        />
        <div style={{ position: 'absolute', left: 1160, top: 180, width: 680 }}>
          <div className="kit-label" style={enter(t, 123.6, { y: 14 })}>Check the source</div>
          <div className="kit-h3" style={{ fontSize: 46, ...enter(t, 123.8, { y: 20 }) }}>
            What is it <span className="kit-mark" style={markStyle(t, 129.52)}>actually counting?</span>
          </div>
          <div style={{ display: 'flex', gap: 20, marginTop: 40 }}>
            <div className="kit-card kit-ui" style={{ flex: 1, padding: '24px 22px', ...enter(t, 130.56, { y: 20, easing: BACK }) }}>
              <div style={{ fontSize: 18, letterSpacing: '.1em', fontWeight: 700, color: MUTED }}>COMPANIES</div>
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Building on={t >= 130.56} />
                <div style={{ fontSize: 44, fontWeight: 700 }}>1</div>
              </div>
            </div>
            <div className="kit-card kit-ui" style={{ flex: 1.3, padding: '24px 22px', ...enter(t, 131.76, { y: 20, easing: BACK }) }}>
              <div style={{ fontSize: 18, letterSpacing: '.1em', fontWeight: 700, color: MUTED }}>BUSINESS LOCATIONS</div>
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={enter(t, 131.9 + i * 0.2, { y: -14, dur: 0.4, easing: BACK })}>
                    <Pin />
                  </div>
                ))}
                <div style={{ fontSize: 44, fontWeight: 700, marginLeft: 10 }}>3</div>
              </div>
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ marginTop: 26, padding: '22px 26px', background: '#FBFBF8', fontSize: 26, lineHeight: 1.4, ...enter(t, 132.96, { y: 16 }) }}>
            <b>5,390 “employers”</b> in DFW are <span className="kit-mark" style={markStyle(t, 134.08)}>establishments, not firms.</span>
            <div style={{ fontSize: 21, color: MUTED, marginTop: 8 }}>A 300-person site can belong to a 20,000-person company.</div>
          </div>
        </div>
      </Scene>

      {/* 12 — Ask a follow-up */}
      <Scene t={t} index={11} pad={false}>
        <Shot
          t={t}
          start={136.42}
          src={SHOTS.followup}
          cam={[
            { at: 136.42, x: 700, y: 600, s: 1.2, dur: 0.01 },
            { at: 137.4, x: 480, y: 830, s: 1.9, dur: 1.4 },
          ]}
          rings={[{ at: 141.28, x: 100, y: 826, w: 762, h: 44, spot: true }]}
          steps={[
            { at: 138.8, text: 'Challenge the analysis' },
            { at: 141.28, text: 'Ask a follow-up in the same chat' },
          ]}
        />
      </Scene>

      {/* 13 — The assumption that could flip it, and how to test it */}
      <Scene t={t} index={12} pad={false}>
        <Shot
          t={t}
          start={148.16}
          src={SHOTS.answer}
          cam={[
            { at: 148.16, x: 960, y: 480, s: 1.15, dur: 0.01 },
            { at: 148.6, x: 930, y: 560, s: 1.6, dur: 1.3 },
            { at: 154.2, x: 930, y: 740, s: 1.7, dur: 1.1 },
          ]}
          rings={[
            { at: 150.48, until: 154.3, x: 592, y: 494, w: 660, h: 76, spot: true },
            { at: 152.32, until: 154.3, x: 592, y: 588, w: 600, h: 22 },
            { at: 154.64, x: 626, y: 776, w: 340, h: 22, spot: true },
          ]}
          steps={[
            { at: 150.48, text: 'The assumption that could change the answer' },
            { at: 154.64, text: 'A cheap way to test it first' },
          ]}
        />
      </Scene>

      {/* 14 — From gathering information to a better decision */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 157.0, { y: 14 })}>Where Research earns its place</div>
        <div className="kit-h2" style={enter(t, 157.1, { dur: 0.8, y: 30 })}>From information to a decision.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginTop: 90 }}>
          {[
            ['Gather information', 160.0],
            ['Examine the evidence', 161.48],
            ['Challenge assumptions', 162.96],
            ['Make a better-informed decision', 164.48],
          ].map(([s, at], i) => {
            const last = i === 3;
            return (
              <React.Fragment key={s as string}>
                {i > 0 && <Arrow t={t} at={(at as number) - 0.4} w={70} />}
                <div
                  className="kit-card kit-ui"
                  style={{
                    width: last ? 390 : 330,
                    minHeight: 150,
                    padding: '24px 26px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    borderColor: last ? GREEN : LINE,
                    background: last ? LIME_SOFT : '#fff',
                    ...enter(t, at as number, { y: 24, easing: BACK }),
                  }}
                >
                  <div style={{ fontSize: 18, letterSpacing: '.1em', fontWeight: 700, color: last ? GREEN : MUTED }}>{String(i + 1).padStart(2, '0')}</div>
                  <div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2, marginTop: 14 }}>{s as string}</div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </Scene>

      {/* 15 — Note 1: availability + usage */}
      <Scene t={t} index={14}>
        <NoteLabel t={t} at={166.4} n={1} text="Availability and usage" />
        <div className="kit-h2" style={enter(t, 169.0, { dur: 0.8, y: 30 })}>
          On <span className="kit-mark" style={markStyle(t, 172.88)}>paid Claude plans.</span>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 50 }}>
          {[
            ['Web', 174.56],
            ['Desktop', 175.32],
            ['Mobile', 176.0],
          ].map(([s, at]) => (
            <span key={s as string} className="kit-pill" style={enter(t, at as number, { y: 0, scale: 0.6, easing: BACK })}>
              <Check size={28} /> {s as string}
            </span>
          ))}
        </div>
        <div className="kit-card kit-ui" style={{ marginTop: 60, width: 1100, padding: '30px 36px', ...enter(t, 176.88, { y: 20 }) }}>
          <div style={{ fontSize: 18, letterSpacing: '.1em', fontWeight: 700, color: MUTED }}>YOUR USUAL USAGE LIMITS</div>
          {[
            ['Standard chat', 0.18, 178.6, '#B9BDB2'],
            ['Research', 0.62, 180.56, RED],
          ].map(([label, amt, at, col]) => (
            <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 22 }}>
              <div style={{ width: 210, fontSize: 26, fontWeight: 600 }}>{label as string}</div>
              <div style={{ flex: 1, height: 22, borderRadius: 11, background: '#F1F1EC', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 11, background: col as string, width: `${prog(t, (at as number) - 0.6, 1.4, IN_OUT) * (amt as number) * 100}%` }} />
              </div>
            </div>
          ))}
          <div style={{ fontSize: 22, color: MUTED, marginTop: 18, ...enter(t, 180.96, { y: 8 }) }}>Illustrative: Research can use them up faster.</div>
        </div>
      </Scene>

      {/* 16 — Note 2: connected sources */}
      <Scene t={t} index={15}>
        <NoteLabel t={t} at={183.32} n={2} text="Connected sources" />
        <div className="kit-h2" style={enter(t, 183.5, { dur: 0.8, y: 30 })}>
          Web research <span className="kit-mark" style={markStyle(t, 187.36)}>plus your own tools.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 70, marginTop: 56, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <span className="kit-pill" style={enter(t, 186.56, { y: 0, scale: 0.6, easing: BACK })}>Web</span>
              <span className="kit-ui" style={{ fontSize: 34, color: MUTED, ...enter(t, 187.36, { y: 0 }) }}>+</span>
              <div className="kit-card kit-ui" style={{ padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 14, borderColor: GREEN, ...enter(t, 198.48, { y: 0, scale: 0.7, easing: BACK }) }}>
                <FileIcon size={40} accent />
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700 }}>Approved planning doc</div>
                  <div style={{ fontSize: 19, color: MUTED }}>Google Drive · budget, delivery constraints</div>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 40, ...enter(t, 195.24, { y: 20 }) }}>
              <div className="kit-ui" style={{ fontSize: 20, letterSpacing: '.1em', fontWeight: 700, color: MUTED, marginBottom: 14 }}>NAME THE SOURCE IN YOUR PROMPT</div>
              <Composer w={760} text={typed(t, 195.6, '…and use the approved planning doc in Google Drive for budget and delivery constraints.', 3.4)} caret={t < 199.4} />
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '30px 34px', ...enter(t, 190.2, { y: 24 }) }}>
            <div style={{ fontSize: 18, letterSpacing: '.1em', fontWeight: 700, color: MUTED }}>WHERE YOU START THE RESEARCH</div>
            {[
              ['Web', 192.96, true],
              ['Claude Desktop', 194.16, true],
              ['Mobile app', 203.04, false],
            ].map(([s, at, ok]) => (
              <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 24, fontSize: 30, fontWeight: 600, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                {ok ? <Check size={36} /> : <Cross size={36} />}
                <span style={{ flex: 1 }}>{s as string}</span>
                <span style={{ fontSize: 22, fontWeight: 500, color: ok ? GREEN : RED }}>{ok ? 'Web + connected tools' : 'Web only'}</span>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 17 — Note 3: ask for Research directly */}
      <Scene t={t} index={16}>
        <NoteLabel t={t} at={207.12} n={3} text="Activating Research" />
        <div className="kit-h2" style={enter(t, 207.3, { dur: 0.8, y: 30 })}>
          No research session? <span className="kit-mark" style={markStyle(t, 211.08)}>Ask for it.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 56, width: 1000 }}>
          <div className="kit-card kit-ui" style={{ padding: '20px 26px', background: '#FBFBF8', fontSize: 26, color: MUTED, ...enter(t, 208.4, { y: 16 }) }}>
            <span style={{ fontWeight: 700, color: INK }}>Claude</span> · answers straight away, without starting research
          </div>
          <div style={enter(t, 211.08, { y: 16 })}>
            <Composer w={1000} text={typed(t, 211.2, 'Please use the Research tool for this.', 1.6)} caret />
          </div>
        </div>
      </Scene>

      {/* 18 — Note 4: verify the evidence */}
      <Scene t={t} index={17} padStyle={{ opacity: 1 - prog(t, 231.6, 1.0, Easing.in(Easing.quad)) }}>
        <NoteLabel t={t} at={214.0} n={4} text="Verify the evidence" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 10 }}>
          <div className="kit-card kit-ui" style={{ padding: '26px 34px', textAlign: 'center', ...enter(t, 217.4, { y: 0, scale: 0.7, easing: BACK }) }}>
            <div className="kit-h1" style={{ fontSize: 96 }}>{Math.round(prog(t, 217.4, 1.6, IN_OUT) * 342)}</div>
            <div style={{ fontSize: 24, color: MUTED, fontWeight: 600 }}>sources</div>
          </div>
          <div>
            <div className="kit-h3" style={{ fontSize: 50, ...enter(t, 218.32, { y: 16 }) }}>
              = how widely Claude <span className="kit-mark" style={markStyle(t, 219.12)}>searched</span>
            </div>
            <div className="kit-h3" style={{ fontSize: 50, marginTop: 14, ...enter(t, 220.88, { y: 16 }) }}>
              <span style={{ color: RED }}>≠</span> how reliable the conclusion is
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 26, marginTop: 70 }}>
          {[
            ['Open the citations that matter most', 223.44],
            ['Check what they actually support', 226.32],
            ['Challenge the assumptions', 228.4],
          ].map(([s, at]) => (
            <div key={s as string} className="kit-card kit-ui" style={{ flex: 1, padding: '24px 26px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 600, ...enter(t, at as number, { y: 24, easing: BACK }) }}>
              <Check size={34} /> {s as string}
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

const Building: React.FC<{ on: boolean }> = ({ on }) => (
  <svg width={64} height={64} viewBox="0 0 24 24">
    <rect x="4" y="3" width="11" height="18" rx="1.5" fill={on ? LIME_SOFT : '#F1F1EC'} stroke={on ? GREEN : '#9A9A92'} strokeWidth="1.3" />
    <rect x="15" y="9" width="5" height="12" rx="1" fill={on ? LIME_SOFT : '#F1F1EC'} stroke={on ? GREEN : '#9A9A92'} strokeWidth="1.3" />
    {[6.5, 10, 13.5].map((y) => (
      <g key={y}>
        <rect x="6.5" y={y} width="2" height="2" fill="#9A9A92" />
        <rect x="10.5" y={y} width="2" height="2" fill="#9A9A92" />
      </g>
    ))}
  </svg>
);
const Pin: React.FC = () => (
  <svg width={48} height={60} viewBox="0 0 24 30">
    <path d="M12 29s9-9.6 9-16.5A9 9 0 003 12.5C3 19.4 12 29 12 29z" fill={LIME} stroke={GREEN} strokeWidth="1.2" />
    <circle cx="12" cy="12.5" r="3.4" fill="#fff" />
  </svg>
);

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const ClaudeResearch: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CLAUDE_RESEARCH_TITLE_FRAMES}>
      <TitleCardGreen label="CLAUDE" title="Claude Research" />
    </Sequence>
    <Sequence from={CLAUDE_RESEARCH_TITLE_FRAMES}>
      <ClaudeResearchBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
