import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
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
  Toggle,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();

// Gemini Deep Research: custom screenshot demo (Lead with AI), built with the LWAI demo kit (src/kit).
// One clock: t = VO seconds (audio/gemini-deep-research.mp3, Daan on ElevenLabs v4, 289.92s of speech). Every cue
// is the start second of the word it names, from src/data/gemini-deep-research.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// Screenshots: gemini-deep-research/images/01..11.jpg (2880x1556); 12.jpg (1784x1004, Share & Export) and 13.jpg
// (1728x804, Create menu) are Canvas-panel captures at their own size. 09 and 10 are no longer used.
// The screenshots already contain the presenter's cursor, so screenshot scenes use camera + rings, not the kit cursor.
//
//  #  scene                                 start   VO cue
//  0  Question -> plan -> report            0.00    "Gemini Deep Research takes a broad question…"
//  1  The demo: board brief                 16.20   "In this demo…"
//  2  [01] More tools > Deep research       22.10   "I'm in the Gemini web app…"            STEP 1
//  3  [02] Sources                          31.10   "Before I enter my prompt, I open Sources…" STEP 2
//  4  Choose what Gemini draws on           46.00   "For this brief, I'll keep Google Search on…" (+ approved-only)
//  5  [03] More uploads > Notebooks         72.50   "And if I've already gathered…"           STEP 4
//  6  Prompt -> brief outline               84.10   "Here's the prompt I'll use…"             STEP 5
//  7  [05] Research plan                    112.20  "When I submit the prompt…"               STEP 6
//  8  Edit plan (animated plan card)        126.80  "So I click Edit plan…"                   STEP 7
//  9  [06] Revised plan                     139.00  "Gemini then generates a revised plan."
//  10 [07] Start research + timing          144.10  "I click Start research. A report typically…" STEP 8
//  11 [08] Show thinking / Sources browsed  156.70  "While it runs…"                          STEP 9
//  12 Canvas panel opens                    166.10  "Once the report is ready…"
//  13 [12] Recommendation + citation check  172.80  "I'll go straight to the recommendation…"
//  14 Revise: condense to one page          183.20  "I can also ask Gemini to revise…"
//  15 [12] Share & Export                   194.50  "When I'm ready to share…"                STEP 10-11
//  16 [13] Create > Audio Overview          211.10  "And if I'd prefer to listen…"           STEP 12
//  17 Four things to keep in mind           218.40  "A few things to keep in mind…"
//  18 1 Continue the research               222.10  "First, you can continue the research…"
//  19 2 Visual content                      239.90  "Second, you can turn research into visual content…"
//  20 3 Account + org limits                262.60  "Third, be aware of account and organizational limits…"
//  21 4 Always verify                       277.30  "And finally… always verify the findings…"

export const GEMINI_DEEP_RESEARCH_DURATION_S = 291.6;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const GEMINI_DEEP_RESEARCH_SCENES: [number, string][] = [
  [0, "Question to report"],
  [16.2, "The demo"],
  [22.1, "Open Deep research"],
  [31.1, "Sources"],
  [46.0, "Search + uploads"],
  [72.5, "Notebooks"],
  [84.1, "The prompt"],
  [112.2, "Research plan"],
  [126.8, "Edit plan"],
  [139.0, "Revised plan"],
  [144.1, "Start research"],
  [156.7, "Show thinking"],
  [166.1, "Canvas"],
  [172.8, "Check citations"],
  [183.2, "Revise the report"],
  [194.5, "Share & Export"],
  [211.1, "Audio Overview"],
  [218.4, "Four things"],
  [222.1, "1 Keep researching"],
  [239.9, "2 Make it visual"],
  [262.6, "3 Know your limits"],
  [277.3, "4 Verify"],
];
export const GEMINI_DEEP_RESEARCH_TITLE_FRAMES = 90;

const STARTS = [
  0, 16.2, 22.1, 31.1, 46.0, 72.5, 84.1, 112.2, 126.8, 139.0, 144.1, 156.7, 166.1, 172.8, 183.2, 194.5, 211.1,
  218.4, 222.1, 239.9, 262.6, 277.3,
];
const Scene = makeScene(STARTS, 0.5);

const IMG_W = 2880;
const IMG_H = 1556;
const BLUE = '#1A73E8';
const BLUE_SOFT = '#E8F0FE';
const shot = (n: string) => staticFile(`gemini-deep-research/images/${n}.jpg`);

// Screenshot in the animated window. Times are VO seconds.
const Shot: React.FC<{
  t: number;
  start: number;
  n: string;
  cam?: AppWindowCam[];
  rings?: AppWindowRing[];
  steps?: AppWindowStep[];
  stepStart?: number;
  left?: number;
  top?: number;
  width?: number;
  imgW?: number;
  imgH?: number;
}> = ({ t, start, n, imgW = IMG_W, imgH = IMG_H, ...rest }) => (
  <AppWindow t={t} start={start} src={shot(n)} imgW={imgW} imgH={imgH} title="gemini.google.com" {...rest} />
);

// Small UI helpers for the concept scenes
const DRIcon: React.FC<{ size?: number; color?: string }> = ({ size = 30, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <ellipse cx="12" cy="12" rx="10" ry="5" fill="none" stroke={color} strokeWidth="1.8" transform="rotate(45 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="5" fill="none" stroke={color} strokeWidth="1.8" transform="rotate(-45 12 12)" />
  </svg>
);
const Line: React.FC<{ w: number | string; h?: number; color?: string; style?: React.CSSProperties }> = ({ w, h = 12, color = '#ECECE8', style }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: color, ...style }} />
);
const Cite: React.FC<{ n: number; on?: boolean; style?: React.CSSProperties }> = ({ n, on, style }) => (
  <span className="kit-ui" style={{ display: 'inline-grid', placeItems: 'center', minWidth: 30, height: 30, padding: '0 8px', borderRadius: 8, fontSize: 18, fontWeight: 700, background: on ? LIME : BLUE_SOFT, color: on ? '#fff' : BLUE, ...style }}>
    {n}
  </span>
);
const Bubble: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div className="kit-ui" style={{ alignSelf: 'flex-end', maxWidth: 640, padding: '18px 26px', borderRadius: 26, background: '#F0F2F5', fontSize: 26, lineHeight: 1.4, ...style }}>
    {children}
  </div>
);
const Caret: React.FC = () => <span style={{ display: 'inline-block', width: 2, height: 26, background: INK, marginLeft: 2, verticalAlign: -4 }} />;

// Typed text with a caret while typing
const Typing: React.FC<{ t: number; at: number; text: string; dur: number }> = ({ t, at, text, dur }) => {
  const s = t < at ? '' : typed(t, at, text, dur);
  return (
    <>
      {s}
      {t >= at && t < at + dur + 0.6 && <Caret />}
    </>
  );
};

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-deep-research.mp3')} />}

      {/* 0 — Question -> plan -> report */}
      <Scene t={t} index={0} pad={false}>
        <Img
          src={staticFile('gemini-deep-research/images/bg.webp')}
          style={{ position: 'absolute', right: -120, top: -60, width: 1200, height: 1200, opacity: 0.9 * prog(t, 0, 1.2), transform: `scale(${1.08 - 0.08 * prog(t, 0, 16, Easing.linear)})` }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #fff 30%, rgba(255,255,255,.55) 62%, rgba(255,255,255,0) 100%)' }} />
        <div className="kit-pad" style={{ position: 'relative' }}>
          <div className="kit-label" style={enter(t, 0.0, { y: 14 })}>Gemini Deep Research</div>
          <div className="kit-h2" style={{ maxWidth: 1250, ...enter(t, 0.2, { dur: 0.9, y: 30 }) }}>
            From a broad question to a <span className="kit-mark" style={markStyle(t, 8.4)}>report you can check.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 130 }}>
            {/* question */}
            <div className="kit-card kit-ui" style={{ width: 380, padding: '24px 28px', fontSize: 26, lineHeight: 1.35, ...enter(t, 1.84, { y: 30, easing: BACK }) }}>
              <div className="kit-tag" style={{ marginBottom: 14 }}>Question</div>
              Where should we expand in the US next year?
            </div>
            <Arrow t={t} at={3.0} w={90} />
            {/* plan */}
            <div className="kit-card kit-ui" style={{ width: 400, padding: '24px 28px', position: 'relative', ...enter(t, 3.12, { y: 30, easing: BACK }) }}>
              <div className="kit-tag" style={{ marginBottom: 16 }}>Research plan</div>
              {['Research websites', 'Analyze results', 'Create report'].map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, padding: '6px 0', ...enter(t, 3.5 + i * 0.35, { x: -16, y: 0 }) }}>
                  {t >= 4.6 + i * 0.5 ? <Check size={26} /> : <div style={{ width: 26, height: 26, borderRadius: '50%', border: `2px solid ${LINE}` }} />}
                  {s}
                </div>
              ))}
              {/* added step on "refine the plan" */}
              <div style={{ overflow: 'hidden', maxHeight: 60 * prog(t, 13.52, 0.6) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, padding: '6px 10px', margin: '4px -10px 0', borderRadius: 10, background: LIME_SOFT, fontWeight: 600 }}>
                  <span style={{ width: 26, textAlign: 'center', color: GREEN, fontSize: 30, lineHeight: 1 }}>+</span> Your extra step
                </div>
              </div>
              {/* sources the user decides */}
              <div style={{ position: 'absolute', left: 0, right: 0, top: -74, display: 'flex', gap: 10, justifyContent: 'center' }}>
                {['Search', 'Gmail', 'Drive', 'Files'].map((s, i) => (
                  <span key={s} className="kit-pill" style={{ fontSize: 20, padding: '8px 16px', ...enter(t, 9.96 + i * 0.3, { y: 14, scale: 0.7, easing: BACK }), borderColor: i === 0 || i === 3 ? GREEN : LINE, background: i === 0 || i === 3 ? LIME_SOFT : '#fff' }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <Arrow t={t} at={5.3} w={90} />
            {/* report */}
            <div className="kit-card kit-ui" style={{ width: 400, padding: '24px 28px', ...enter(t, 6.48, { y: 30, easing: BACK }) }}>
              <div className="kit-tag" style={{ marginBottom: 16 }}>Report</div>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <Line w={i === 1 ? 210 : 250} />
                  <Cite n={i + 1} style={enter(t, 7.92 + i * 0.3, { y: 0, scale: 0.4, easing: BACK })} />
                </div>
              ))}
              <Line w={180} />
            </div>
          </div>
        </div>
      </Scene>

      {/* 1 — The demo: board brief */}
      <Scene t={t} index={1}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 700px', gap: 90, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 16.4, { y: 14 })}>The demo</div>
            <div className="kit-h1" style={enter(t, 16.6, { dur: 0.9, y: 30 })}>
              A board brief on <span className="kit-mark" style={markStyle(t, 19.68)}>US expansion.</span>
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '40px 44px', boxShadow: '0 30px 80px rgba(20,40,10,.12)', ...enter(t, 18.28, { y: 40, easing: BACK }) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="kit-tag">Board brief</span>
              <span style={{ fontSize: 20, color: MUTED }}>Next 12 months</span>
            </div>
            <div className="kit-h3" style={{ marginTop: 22, minHeight: 50 }}>{typed(t, 19.68, 'US expansion opportunities', 1.0)}</div>
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Line w="92%" /> <Line w="80%" /> <Line w="86%" />
            </div>
            <div style={{ marginTop: 30, border: `2px solid ${LINE}`, borderRadius: 14, overflow: 'hidden', ...enter(t, 20.56, { y: 16 }) }}>
              {[['Market', 'Demand', 'Risk'], ['A', '●●●', '●'], ['B', '●●', '●●'], ['C', '●', '●●●']].map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', padding: '10px 18px', fontSize: 20, background: i === 0 ? '#F6F6F2' : '#fff', fontWeight: i === 0 ? 700 : 400, borderTop: i ? `1px solid ${LINE}` : 'none', color: i ? GREEN : INK }}>
                  {r.map((c, j) => (
                    <span key={j} style={{ color: j === 0 || i === 0 ? INK : GREEN }}>{c}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 2 — [01] More tools > Deep research */}
      <Scene t={t} index={2} pad={false}>
        <Shot
          t={t}
          start={22.1}
          n="01"
          cam={[{ at: 24.4, x: 1340, y: 1150, s: 1.9, dur: 1.2 }]}
          rings={[
            { at: 26.0, until: 27.5, x: 860, y: 1310, w: 470, h: 74 },
            { at: 27.6, until: 29.2, x: 880, y: 1310, w: 448, h: 72 },
            { at: 29.36, x: 1346, y: 1240, w: 450, h: 70, spot: true },
          ]}
          steps={[{ at: 25.6, text: 'Plus icon, More tools' }, { at: 29.36, text: 'Choose Deep research' }]}
          stepStart={1}
        />
      </Scene>

      {/* 3 — [02] Sources */}
      <Scene t={t} index={3} pad={false}>
        <Shot
          t={t}
          start={31.1}
          n="02"
          cam={[{ at: 32.6, x: 1180, y: 1180, s: 1.9, dur: 1.2 }]}
          rings={[
            { at: 33.04, until: 34.5, x: 860, y: 920, w: 592, h: 68 },
            { at: 34.64, until: 37.9, x: 880, y: 1080, w: 400, h: 56, spot: true },
            { at: 38.16, x: 880, y: 1150, w: 400, h: 200, spot: true },
          ]}
          steps={[{ at: 33.04, text: 'Open Sources' }]}
          stepStart={3}
        />
      </Scene>

      {/* 4 — Choose what Gemini draws on (keep Search, upload files, approved-only) */}
      <Scene t={t} index={4}>
        {(() => {
          const approved = prog(t, 64.64, 0.6);
          const searchOn = 1 - prog(t, 68.48, 0.35, IN_OUT);
          const driveOn = prog(t, 70.08, 0.35, IN_OUT);
          const src: Array<[string, number, string]> = [
            ['Google Search', searchOn, 'Current market evidence'],
            ['Gmail', 0, ''],
            ['Drive', driveOn, 'Approved folder'],
            ['Chat', 0, ''],
          ];
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 80, alignItems: 'center' }}>
              <div>
                <div className="kit-label" style={enter(t, 46.2, { y: 14 })}>Sources</div>
                <div className="kit-h2" style={{ position: 'relative', ...enter(t, 46.3, { dur: 0.8, y: 30 }) }}>
                  <div style={{ opacity: 1 - approved }}>
                    Live evidence <span className="kit-mark" style={markStyle(t, 50.0)}>plus your context.</span>
                  </div>
                  <div style={{ position: 'absolute', top: 0, opacity: approved }}>
                    Or only <span className="kit-mark" style={markStyle(t, 66.32)}>approved materials.</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 50, flexWrap: 'wrap', opacity: 1 - approved }}>
                  {[['Priorities', 60.8], ['Earlier decisions', 61.84]].map(([s, at]) => (
                    <span key={s as string} className="kit-pill" style={{ fontSize: 26, ...enter(t, at as number, { y: 14, scale: 0.7, easing: BACK }) }}>
                      <Check size={26} /> {s as string}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                <div className="kit-card kit-ui" style={{ padding: '22px 30px', ...enter(t, 46.6, { y: 30 }) }}>
                  <div style={{ fontSize: 20, color: MUTED, marginBottom: 6 }}>Choose one or more sources</div>
                  {src.map(([name, on, note]) => (
                    <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '11px 0', borderTop: name === 'Google Search' ? 'none' : `1px solid ${LINE}`, fontSize: 28 }}>
                      <span style={{ flex: 1, fontWeight: on > 0.5 ? 600 : 400 }}>{name}</span>
                      {note && <span style={{ fontSize: 20, color: GREEN, opacity: on }}>{note}</span>}
                      <Toggle on={on} w={70} />
                    </div>
                  ))}
                </div>
                <div className="kit-card kit-ui" style={{ padding: '22px 30px', opacity: 1 - 0.65 * approved, ...enter(t, 53.28, { y: 30 }) }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 600 }}>
                    <span style={{ fontSize: 30, color: MUTED }}>+</span> Upload files
                  </div>
                  <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
                    {[['strategy-memo.pdf', 56.4], ['board-deck.pdf', 58.0]].map(([f, at]) => (
                      <div key={f as string} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 12, border: `2px solid ${GREEN}`, background: LIME_SOFT, fontSize: 22, ...enter(t, at as number, { x: 60, y: -20, scale: 0.6, easing: BACK }) }}>
                        <FileIcon size={26} accent /> {f as string}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
        <div className="kit-pill" style={{ position: 'absolute', left: 80, bottom: 170, fontSize: 24, ...enter(t, 53.76, { y: 12 }) }}>
          <span className="kit-tag" style={{ background: LIME, color: '#fff' }}>Step 4</span> Plus icon, Upload files
        </div>
      </Scene>

      {/* 5 — [03] More uploads > Notebooks */}
      <Scene t={t} index={5} pad={false}>
        <Shot
          t={t}
          start={72.5}
          n="03"
          cam={[{ at: 76.3, x: 1340, y: 440, s: 1.9, dur: 1.2 }]}
          rings={[
            { at: 78.44, until: 80.4, x: 884, y: 384, w: 448, h: 72 },
            { at: 80.64, x: 1352, y: 384, w: 444, h: 72, spot: true },
          ]}
          steps={[{ at: 76.8, text: 'Plus icon, More uploads' }, { at: 80.64, text: 'Choose Notebooks' }]}
          stepStart={5}
        />
      </Scene>

      {/* 6 — The prompt becomes the brief's outline */}
      <Scene t={t} index={6}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 640px', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 84.3, { y: 14 })}>Step 7 · The prompt</div>
            <div className="kit-card kit-ui" style={{ padding: '32px 38px', borderRadius: 28, boxShadow: '0 20px 60px rgba(0,0,0,.08)', ...enter(t, 84.6, { y: 30 }) }}>
              <div style={{ fontSize: 31, lineHeight: 1.55 }}>
                Prepare a <span className="kit-mark" style={markStyle(t, 87.28)}>board-ready brief</span> on US expansion opportunities over the{' '}
                <span className="kit-mark" style={markStyle(t, 90.6)}>next 12 months.</span> Use the{' '}
                <span className="kit-mark" style={markStyle(t, 92.8)}>attached documents</span> for company context and{' '}
                <span className="kit-mark" style={markStyle(t, 95.28)}>reputable external sources</span> for market evidence. Include an executive
                summary, key findings, risks, recommendations, and a table comparing the most promising opportunities.{' '}
                <span className="kit-mark" style={markStyle(t, 109.04)}>Cite the sources</span> behind each material claim.
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
                <span style={{ fontSize: 34, color: MUTED }}>+</span>
                <span className="kit-pill" style={{ fontSize: 22, padding: '8px 18px', background: '#F0F2F5', border: 'none' }}>
                  <DRIcon size={24} /> Deep research
                </span>
                <span style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
                  {['strategy-memo.pdf', 'board-deck.pdf'].map((f) => (
                    <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, padding: '6px 12px', borderRadius: 10, border: `1.5px solid ${t >= 92.8 && t < 95.2 ? GREEN : LINE}`, background: t >= 92.8 && t < 95.2 ? LIME_SOFT : '#fff' }}>
                      <FileIcon size={20} /> {f}
                    </span>
                  ))}
                </span>
              </div>
            </div>
          </div>
          {/* outline the prompt asks for */}
          <div className="kit-card kit-ui" style={{ padding: '30px 34px', background: '#FBFBF8', ...enter(t, 98.64, { y: 30 }) }}>
            <div style={{ fontSize: 20, color: MUTED, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 14 }}>The brief</div>
            {[
              ['Executive summary', 99.28],
              ['Key findings', 100.72],
              ['Risks', 101.92],
              ['Recommendations', 102.88],
            ].map(([s, at]) => (
              <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, padding: '9px 0', ...enter(t, at as number, { x: 40, y: 0, easing: BACK }) }}>
                <Check size={28} /> {s as string}
                {t >= 109.04 && <Cite n={['Executive summary', 'Key findings', 'Risks', 'Recommendations'].indexOf(s as string) + 1} style={{ marginLeft: 'auto', ...enter(t, 109.04 + 0.15 * ['Executive summary', 'Key findings', 'Risks', 'Recommendations'].indexOf(s as string), { y: 0, scale: 0.3, easing: BACK }) }} />}
              </div>
            ))}
            <div style={{ marginTop: 12, border: `2px solid ${LINE}`, borderRadius: 12, overflow: 'hidden', background: '#fff', ...enter(t, 104.24, { y: 20, easing: BACK }) }}>
              {[['Opportunity', 'Fit', 'Risk'], ['Option A', '', ''], ['Option B', '', ''], ['Option C', '', '']].map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', padding: '8px 16px', fontSize: 19, fontWeight: i === 0 ? 700 : 400, background: i === 0 ? '#F6F6F2' : '#fff', borderTop: i ? `1px solid ${LINE}` : 'none' }}>
                  <span>{r[0]}</span>
                  {i === 0 ? <><span>{r[1]}</span><span>{r[2]}</span></> : <><Line w={60} h={10} style={{ alignSelf: 'center' }} /><Line w={44} h={10} style={{ alignSelf: 'center' }} /></>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 7 — [05] Research plan */}
      <Scene t={t} index={7} pad={false}>
        <Shot
          t={t}
          start={112.2}
          n="05"
          cam={[{ at: 113.84, x: 1490, y: 920, s: 1.45, dur: 1.2 }]}
          rings={[
            { at: 114.32, until: 116.3, x: 784, y: 610, w: 1416, h: 660 },
            { at: 116.56, x: 830, y: 740, w: 1340, h: 280, spot: true },
          ]}
          steps={[{ at: 114.32, text: 'Review the research plan' }]}
          stepStart={8}
        />
        <div
          className="kit-pill"
          style={{ position: 'absolute', right: 120, top: 640, fontSize: 28, borderStyle: 'dashed', borderColor: GREEN, color: GREEN, background: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,.12)', zIndex: 5, ...enter(t, 123.72, { y: 20, scale: 0.7, easing: BACK }) }}
        >
          + Competitive landscape?
        </div>
      </Scene>

      {/* 8 — Edit plan (animated plan card) */}
      <Scene t={t} index={8}>
        {(() => {
          const ins = prog(t, 137.0, 0.8, IN_OUT);
          const steps: Array<[string, boolean]> = [
            ['Assess 12-month US demand for corporate AI training', false],
            ['Compare the most promising markets', false],
            ['How the competitive landscape changed in the past year', true],
            ['Analyze results', false],
            ['Create report', false],
          ];
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 860px', gap: 70, alignItems: 'center' }}>
              <div>
                <div className="kit-label" style={enter(t, 127.0, { y: 14 })}>Step 9 · Edit plan</div>
                <div className="kit-h2" style={enter(t, 127.1, { dur: 0.8, y: 30 })}>
                  Say what <span className="kit-mark" style={markStyle(t, 130.72)}>to add.</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', marginTop: 50, ...enter(t, 131.84, { y: 20 }) }}>
                  <Bubble style={{ alignSelf: 'flex-start' }}>
                    <Typing t={t} at={131.84} dur={5.2} text="Include an analysis of how the competitive landscape has changed over the past year, and what that means for our expansion strategy." />
                  </Bubble>
                </div>
              </div>
              <div className="kit-card kit-ui" style={{ padding: '30px 36px', background: '#F6F7F9', border: 'none', borderRadius: 30, ...enter(t, 127.2, { y: 30 }) }}>
                <div style={{ fontSize: 30, marginBottom: 16 }}>US AI Training Expansion Brief</div>
                {steps.map(([s, added], i) => {
                  const h = added ? ins : 1;
                  return (
                    <div key={s} style={{ overflow: 'hidden', maxHeight: 80 * h, opacity: h }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, padding: '10px 14px', margin: '2px -14px', borderRadius: 12, background: added ? LIME_SOFT : 'transparent', fontWeight: added ? 600 : 400 }}>
                        <span style={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 700, background: added ? LIME : '#fff', color: added ? '#fff' : MUTED, border: added ? 'none' : `2px solid ${LINE}`, flex: 'none' }}>
                          {added ? '+' : i < 2 ? i + 1 : i}
                        </span>
                        {s}
                      </div>
                    </div>
                  );
                })}
                <div style={{ display: 'flex', gap: 14, justifyContent: 'flex-end', marginTop: 20 }}>
                  <span
                    className="kit-pill"
                    style={{ fontSize: 22, padding: '10px 22px', background: t >= 127.92 && t < 131.6 ? LIME_SOFT : '#fff', borderColor: t >= 127.92 && t < 131.6 ? GREEN : LINE, transform: `scale(${t >= 127.92 && t < 128.2 ? 0.94 : 1})` }}
                  >
                    Edit plan
                  </span>
                  <span className="kit-pill" style={{ fontSize: 22, padding: '10px 22px', background: '#C2E7FF', border: 'none' }}>Start research</span>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 9 — [06] Revised plan */}
      <Scene t={t} index={9} pad={false}>
        <Shot
          t={t}
          start={139.0}
          n="06"
          cam={[{ at: 139.0, x: 1490, y: 560, s: 1.45, dur: 0.01 }, { at: 140.4, x: 1490, y: 900, s: 1.45, dur: 1.2 }]}
          rings={[
            { at: 139.4, until: 141.0, x: 1170, y: 184, w: 1012, h: 176 },
            { at: 141.28, x: 784, y: 552, w: 1416, h: 660, spot: true },
          ]}
        />
      </Scene>

      {/* 10 — [07] Start research + how long it takes */}
      <Scene t={t} index={10} pad={false}>
        <Shot
          t={t}
          start={144.1}
          n="07"
          cam={[{ at: 144.1, x: 700, y: 300, s: 1.8, dur: 0.01 }, { at: 146.0, x: 1440, y: 778, s: 1, dur: 1.4 }, { at: 152.6, x: 600, y: 560, s: 1.7, dur: 1.2 }]}
          rings={[
            { at: 144.4, until: 146.0, x: 672, y: 0, w: 236, h: 56, spot: true },
            { at: 146.4, until: 152.5, x: 1096, y: 50, w: 1684, h: 1410 },
            { at: 153.12, until: 154.7, x: 224, y: 450, w: 740, h: 140 },
            { at: 154.8, x: 224, y: 624, w: 732, h: 192, spot: true },
          ]}
          steps={[{ at: 144.4, text: 'Start research' }]}
          stepStart={10}
        />
        <div style={{ position: 'absolute', right: 150, top: 400, zIndex: 5, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14, opacity: 1 - prog(t, 152.4, 0.4) }}>
          <div className="kit-pill" style={{ fontSize: 40, padding: '20px 36px', boxShadow: '0 16px 40px rgba(0,0,0,.14)', ...enter(t, 147.76, { y: 20, scale: 0.7, easing: BACK }) }}>
            <svg width="40" height="40" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" fill="none" stroke={GREEN} strokeWidth="2.2" />
              <path d={`M12 12 L12 5`} stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${prog(t, 147.76, 4.5, Easing.linear) * 360} 12 12)`} />
            </svg>
            Typically 5 to 10 min
          </div>
          <div className="kit-pill" style={{ fontSize: 26, color: MUTED, ...enter(t, 149.76, { y: 14 }) }}>Complex requests: longer</div>
        </div>
      </Scene>

      {/* 11 — [08] Show thinking / Sources browsed */}
      <Scene t={t} index={11} pad={false}>
        <Shot
          t={t}
          start={156.7}
          n="08"
          cam={[{ at: 157.36, x: 1800, y: 300, s: 2.0, dur: 1.1 }]}
          rings={[
            { at: 158.56, until: 162.0, x: 1660, y: 180, w: 280, h: 58 },
            { at: 162.32, x: 1660, y: 278, w: 300, h: 56, spot: true },
          ]}
          steps={[{ at: 158.56, text: 'Show thinking' }, { at: 162.32, text: 'Sources browsed' }]}
          stepStart={11}
        />
      </Scene>

      {/* 12 — Report opens in the Canvas panel */}
      <Scene t={t} index={12}>
        {(() => {
          const open = prog(t, 168.56, 1.0, IN_OUT);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="kit-label" style={enter(t, 166.3, { y: 14 })}>The report</div>
              <div className="kit-h2" style={enter(t, 166.4, { dur: 0.8, y: 30 })}>
                Opens in <span className="kit-mark" style={markStyle(t, 168.56)}>Canvas</span>, next to the chat.
              </div>
              <div className="kit-card kit-ui" style={{ marginTop: 44, flex: 1, display: 'flex', gap: 30, padding: 26, background: '#FAFAF8', overflow: 'hidden', ...enter(t, 166.6, { y: 30 }) }}>
                <div style={{ width: 1600 - 1020 * open, flex: 'none', display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 10 }}>
                  <Bubble style={{ fontSize: 22 }}>Prepare a board-ready brief on US expansion…</Bubble>
                  <div className="kit-ui" style={{ fontSize: 22, lineHeight: 1.45, color: INK }}>I've completed your research. Feel free to ask me follow-up questions or request changes.</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 18, background: BLUE_SOFT, fontSize: 22, width: 440 }}>
                    <DRIcon size={28} color={BLUE} /> US Expansion Assessment
                  </div>
                </div>
                <div style={{ flex: 1, background: '#fff', borderRadius: 22, border: `2px solid ${LINE}`, padding: '30px 40px', opacity: open, transform: `translateX(${(1 - open) * 300}px)` }}>
                  <div className="kit-h3" style={{ fontSize: 36 }}>US Expansion Assessment: 12-Month Remote Pilot Strategy (Texas vs. New York)</div>
                  <div style={{ fontSize: 24, fontWeight: 600, marginTop: 22, ...enter(t, 170.48, { y: 10 }) }}>Executive Summary</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                    {[0.96, 0.9, 0.94, 0.6].map((w, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, ...enter(t, 170.6 + i * 0.2, { y: 0, x: -10 }) }}>
                        <Line w={`${w * 100}%`} />
                        {i % 2 === 0 && <Cite n={i + 1} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 13 — [11] Recommendation + citation check */}
      <Scene t={t} index={13} pad={false}>
        <Shot
          t={t}
          start={172.8}
          n="12"
          imgW={1784}
          imgH={1004}
          left={80}
          top={150}
          width={1080}
          rings={[{ at: 173.92, x: 108, y: 474, w: 1414, h: 92, spot: true }]}
        />
        <div style={{ position: 'absolute', left: 1220, top: 120, width: 620, zIndex: 5 }}>
          <div className="kit-label" style={enter(t, 173.0, { y: 14 })}>Go to the recommendation</div>
          <div className="kit-h3" style={{ fontSize: 46, ...enter(t, 173.2, { y: 20 }) }}>
            Does the evidence <span className="kit-mark" style={markStyle(t, 182.32)}>support it?</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 40 }}>
            {[0, 1, 2].map((i) => {
              const at = 178.64 + i * 0.45;
              const checked = t >= 181.92 + i * 0.35;
              return (
                <div key={i} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px', ...enter(t, at, { x: 40, y: 0, easing: BACK }), borderColor: checked ? GREEN : LINE }}>
                  <Cite n={i + 1} on={checked} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Line w={['80%', '66%', '74%'][i]} h={11} color="#DADAD4" />
                    <Line w={['55%', '70%', '48%'][i]} h={9} />
                  </div>
                  <div style={{ ...enter(t, 181.92 + i * 0.35, { y: 0, scale: 0.3, easing: BACK }) }}>
                    <Check size={34} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 20, ...enter(t, 178.64, { y: 10 }) }}>Open the citations behind it</div>
        </div>
      </Scene>

      {/* 14 — Revise: condense to one page */}
      <Scene t={t} index={14}>
        {(() => {
          const squash = prog(t, 188.08, 1.4, IN_OUT);
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 720px', gap: 80, alignItems: 'center' }}>
              <div>
                <div className="kit-label" style={enter(t, 183.4, { y: 14 })}>Revise the report</div>
                <div className="kit-h2" style={enter(t, 183.5, { dur: 0.8, y: 30 })}>
                  Ask for the version <span className="kit-mark" style={markStyle(t, 185.0)}>the board needs.</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', marginTop: 50, ...enter(t, 187.28, { y: 20 }) }}>
                  <Bubble style={{ alignSelf: 'flex-start' }}>
                    <Typing t={t} at={187.6} dur={4.6} text="Condense the findings into a one-page executive summary and make the decision we need from the board explicit." />
                  </Bubble>
                </div>
              </div>
              <div style={{ position: 'relative', height: 760 }}>
                {[3, 2, 1, 0].map((i) => (
                  <div
                    key={i}
                    className="kit-card"
                    style={{
                      position: 'absolute',
                      left: 60 + i * 34 * (1 - squash),
                      top: 20 + i * 30 * (1 - squash),
                      width: 560,
                      height: 720,
                      padding: '40px 44px',
                      boxShadow: '0 16px 40px rgba(0,0,0,.08)',
                      opacity: i === 0 ? 1 : 1 - squash,
                      ...enter(t, 183.8 + (3 - i) * 0.15, { y: 30 }),
                    }}
                  >
                    {i === 0 && (
                      <div className="kit-ui">
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span className="kit-tag">Executive summary</span>
                          <span style={{ fontSize: 20, color: MUTED, opacity: squash }}>1 page</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 34 }}>
                          {[0.95, 0.85, 0.9, 0.7, 0.88, 0.6].map((w, j) => (
                            <Line key={j} w={`${w * 100}%`} />
                          ))}
                        </div>
                        <div style={{ marginTop: 40, padding: '22px 24px', borderRadius: 16, border: `3px solid ${GREEN}`, background: LIME_SOFT, ...enter(t, 192.0, { y: 20, scale: 0.8, easing: BACK }) }}>
                          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.1em', color: GREEN }}>DECISION NEEDED</div>
                          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 8 }}>Approve the pilot market</div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 15 — [10] Share & Export */}
      <Scene t={t} index={15} pad={false}>
        <Shot
          t={t}
          start={194.5}
          n="12"
          imgW={1784}
          imgH={1004}
          width={1400}
          cam={[{ at: 197.2, x: 1230, y: 250, s: 1.7, dur: 1.2 }]}
          rings={[
            { at: 198.32, until: 201.1, x: 1112, y: 48, w: 274, h: 62 },
            { at: 201.36, until: 203.9, x: 1046, y: 188, w: 334, h: 62, spot: true },
            { at: 204.08, x: 1046, y: 252, w: 334, h: 62, spot: true },
          ]}
          steps={[{ at: 198.32, text: 'Share & Export, Export to Docs' }, { at: 204.08, text: 'Export to Notebook' }]}
          stepStart={13}
        />
      </Scene>

      {/* 16 — [09] Create > Audio Overview */}
      <Scene t={t} index={16} pad={false}>
        <Shot
          t={t}
          start={211.1}
          n="13"
          imgW={1728}
          imgH={804}
          cam={[{ at: 213.6, x: 1300, y: 260, s: 1.6, dur: 1.2 }]}
          rings={[
            { at: 215.2, until: 216.9, x: 1368, y: 14, w: 180, h: 60 },
            { at: 217.04, x: 1056, y: 376, w: 484, h: 62, spot: true },
          ]}
          steps={[{ at: 215.2, text: 'Create, then Audio Overview' }]}
          stepStart={15}
        />
      </Scene>

      {/* 17 — Four things to keep in mind */}
      <Scene t={t} index={17}>
        <div className="kit-label" style={enter(t, 218.5, { y: 14 })}>Practical notes</div>
        <div className="kit-h1" style={enter(t, 218.6, { dur: 0.8, y: 30 })}>
          Four things to <span className="kit-mark" style={markStyle(t, 219.36)}>keep in mind.</span>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 70 }}>
          {['Keep researching', 'Make it visual', 'Know your limits', 'Verify'].map((s, i) => (
            <div key={s} className="kit-pill" style={{ fontSize: 28, ...enter(t, 219.9 + i * 0.3, { y: 20, scale: 0.7, easing: BACK }) }}>
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: LIME, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22 }}>{i + 1}</span>
              {s}
            </div>
          ))}
        </div>
      </Scene>

      {/* 18 — 1 Continue the research */}
      <Scene t={t} index={18}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 860px', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 222.3, { y: 14 })}>1 · Keep researching</div>
            <div className="kit-h2" style={enter(t, 222.4, { dur: 0.8, y: 30 })}>
              Open question? <span className="kit-mark" style={markStyle(t, 226.84)}>Ask Gemini.</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 24px', background: BLUE_SOFT, border: 'none', fontSize: 24, ...enter(t, 222.8, { y: 20 }) }}>
              <DRIcon size={30} color={BLUE} /> US Expansion Assessment
              <span className="kit-tag" style={{ marginLeft: 'auto', background: '#fff', ...enter(t, 225.28, { y: 0, scale: 0.5, easing: BACK }) }}>1 open question</span>
            </div>
            <Bubble style={{ ...enter(t, 228.76, { y: 20 }) }}>
              <Typing t={t} at={229.68} dur={2.8} text="What recent regulatory changes could affect our top two markets?" />
            </Bubble>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, ...enter(t, 233.68, { y: 14 }) }}>
              <Toggle on={prog(t, 233.84, 0.4)} w={64} /> Web search on
            </div>
            <div style={{ display: 'flex', gap: 18 }}>
              {[['Build on the research already done', 235.76], ['Search the web again', 238.4]].map(([s, at]) => (
                <div key={s as string} className="kit-card kit-ui" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: '20px 22px', fontSize: 24, borderColor: GREEN, ...enter(t, at as number, { y: 20, easing: BACK }) }}>
                  <Check size={30} /> {s as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 19 — 2 Visual content */}
      <Scene t={t} index={19}>
        {(() => {
          const blocked = prog(t, 255.24, 0.6);
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 900px', gap: 60, alignItems: 'center' }}>
              <div>
                <div className="kit-label" style={enter(t, 240.1, { y: 14 })}>2 · Make it visual</div>
                <div className="kit-h2" style={enter(t, 240.2, { dur: 0.8, y: 30 })}>
                  Turn research into <span className="kit-mark" style={markStyle(t, 242.08)}>visual content.</span>
                </div>
                <div className="kit-card kit-ui" style={{ marginTop: 50, padding: '20px 24px', fontSize: 24, display: 'flex', alignItems: 'center', gap: 14, borderColor: blocked > 0.5 ? '#E8A07A' : LINE, ...enter(t, 255.24, { y: 20 }) }}>
                  <Cross size={30} /> Built-in visuals off when Gmail or Drive is a source
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
                {/* chart */}
                <div className="kit-card kit-ui" style={{ padding: 26, height: 300, display: 'flex', flexDirection: 'column', ...enter(t, 245.32, { y: 30, easing: BACK }) }}>
                  <div style={{ fontSize: 22, fontWeight: 600 }}>Chart</div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 18, marginTop: 14 }}>
                    {[0.55, 0.85, 0.4, 0.7].map((h, i) => (
                      <div key={i} style={{ flex: 1, height: `${h * 100 * prog(t, 245.6 + i * 0.12, 0.7, BACK)}%`, background: i === 1 ? LIME : '#CFE8B8', borderRadius: 8 }} />
                    ))}
                  </div>
                </div>
                {/* infographic */}
                <div className="kit-card kit-ui" style={{ padding: 26, height: 300, ...enter(t, 245.96, { y: 30, easing: BACK }) }}>
                  <div style={{ fontSize: 22, fontWeight: 600 }}>Infographic</div>
                  <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
                    {['72%', '3x', '12m'].map((s) => (
                      <div key={s} style={{ flex: 1, textAlign: 'center', padding: '16px 0', borderRadius: 14, background: LIME_SOFT, fontFamily: 'IBM Plex Serif', fontSize: 38 }}>{s}</div>
                    ))}
                  </div>
                  <Line w="90%" style={{ marginTop: 26 }} /> <Line w="70%" style={{ marginTop: 12 }} />
                </div>
                {/* Ultra built-ins */}
                <div className="kit-card kit-ui" style={{ gridColumn: '1 / 3', padding: '22px 26px', opacity: 1 - 0.55 * blocked, ...enter(t, 248.32, { y: 30 }) }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className="kit-tag">Google AI Ultra</span>
                    <span style={{ fontSize: 22, color: MUTED }}>Built into some reports</span>
                  </div>
                  <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
                    {[['Charts', 251.44], ['Diagrams', 252.16], ['Interactive visuals', 253.24]].map(([s, at]) => (
                      <span key={s as string} className="kit-pill" style={{ fontSize: 24, textDecoration: blocked > 0.5 ? 'line-through' : 'none', ...enter(t, at as number, { y: 12, scale: 0.7, easing: BACK }) }}>
                        {s as string}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 20 — 3 Account + organization limits */}
      <Scene t={t} index={20}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 820px', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 262.8, { y: 14 })}>3 · Know your limits</div>
            <div className="kit-h2" style={enter(t, 262.9, { dur: 0.8, y: 30 })}>
              Account and <span className="kit-mark" style={markStyle(t, 264.8)}>organization limits.</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="kit-card kit-ui" style={{ padding: '24px 28px', ...enter(t, 266.56, { y: 30 }) }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24 }}>
                <span style={{ fontWeight: 600 }}>Deep Research usage</span>
                <span style={{ color: MUTED, ...enter(t, 268.08, { y: 0 }) }}>Depends on your plan</span>
              </div>
              <div style={{ height: 18, borderRadius: 18, background: '#EEEEEA', marginTop: 18, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${30 + 40 * prog(t, 267.4, 2.0, IN_OUT)}%`, background: LIME, borderRadius: 18 }} />
              </div>
              <div style={{ fontSize: 20, color: MUTED, marginTop: 12, ...enter(t, 269.6, { y: 8 }) }}>Limits can change</div>
            </div>
            <div className="kit-card kit-ui" style={{ padding: '24px 28px', ...enter(t, 270.76, { y: 30 }) }}>
              <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 10 }}>Work account</div>
              {[
                ['Search', true, 271.96],
                ['Gmail', false, 272.3],
                ['Drive', true, 272.6],
              ].map(([s, on, at]) => (
                <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '8px 0', fontSize: 24, ...enter(t, at as number, { x: 20, y: 0 }) }}>
                  <span style={{ flex: 1 }}>{s as string}</span>
                  <span style={{ fontSize: 18, color: on ? GREEN : MUTED }}>{on ? 'Enabled by your org' : 'Not enabled'}</span>
                  <Toggle on={on ? 1 : 0} w={58} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 14, ...enter(t, 275.12, { y: 14 }) }}>
                {['pricing-model.xlsx', 'board-minutes.docx'].map((f, i) => (
                  <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, padding: '8px 14px', borderRadius: 10, border: `1.5px solid ${i ? '#E8A07A' : GREEN}`, background: i ? '#FFF4EE' : LIME_SOFT }}>
                    {i ? <Cross size={20} /> : <Check size={20} />} {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 21 — 4 Always verify */}
      <Scene t={t} index={21} padStyle={{ opacity: 1 - prog(t, 290.6, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 277.5, { y: 14 })}>4 · Verify</div>
        <div className="kit-h1" style={enter(t, 278.0, { dur: 0.9, y: 30 })}>
          <span className="kit-mark" style={markStyle(t, 279.2)}>Always verify</span> before you decide.
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 70 }}>
          {[
            ['Check the original sources', 282.32],
            ['Validate the numbers and comparisons', 284.08],
            ['Challenge the assumptions', 286.32],
          ].map(([s, at]) => (
            <div key={s as string} className="kit-card kit-ui" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, padding: '26px 28px', fontSize: 28, ...enter(t, at as number, { y: 24, easing: BACK }) }}>
              <Check size={36} /> {s as string}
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

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const GeminiDeepResearch: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_DEEP_RESEARCH_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI" title="Gemini Deep Research" />
    </Sequence>
    <Sequence from={GEMINI_DEEP_RESEARCH_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
