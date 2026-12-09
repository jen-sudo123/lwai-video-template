import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  Arrow,
  BACK,
  Check,
  Composer,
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
  clamp,
  enter,
  makeScene,
  markStyle,
  prog,
} from '../kit';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// Advanced Models (tool-agnostic intro) — custom concept composition (Lead with AI).
// Every cue is in SECONDS of the VO (audio/advanced-models-intro.mp3, Daan on ElevenLabs v4, 128.03s),
// taken from the Scribe word timestamps in src/data/advanced-models-intro.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
//  #  scene                               start   VO cue
//  1  Quick asks, fast answers            0.00    "Most of us start with AI…"
//  2  The strategy memo                   10.44   "Now think about a strategy memo."
//  3  What advanced models are            28.92   "That's where advanced models come in."
//  4  Two levers + auto                   39.92   "Switching models is one way…"
//  5  When deeper reasoning is worth it   56.64   "So when is deeper reasoning worth it?"
//  6  The trade-off                       75.36   "It might take a little longer."
//  7  Example: give AI the context        82.16   "Here's how that changes what you ask for."
//  8  The prompt                          92.48   "Then ask it to compare three options…"
//  9  Something you can test              109.04  "Now you have something you can test."
//  10 Closing                             118.88  "Match the model and the thinking level…"

export const ADVANCED_MODELS_INTRO_DURATION_S = 130.0;
export const ADVANCED_MODELS_INTRO_TITLE_FRAMES = 90;

const STARTS = [0, 10.44, 28.92, 39.92, 56.64, 75.36, 82.16, 92.48, 109.04, 118.88];
const Scene = makeScene(STARTS, 0.5);

// ── Small concept pieces ────────────────────────────────────────────────────

// Two-segment model picker; `adv` 0→1 slides the highlight from Default to Advanced.
const ModelSwitch: React.FC<{ adv: number; w?: number }> = ({ adv, w = 520 }) => {
  const half = (w - 12) / 2;
  return (
    <div className="kit-ui" style={{ position: 'relative', width: w, height: 84, borderRadius: 999, border: `2px solid ${LINE}`, background: '#F6F6F3', padding: 6, boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', top: 6, left: 6 + adv * half, width: half, height: 68, borderRadius: 999, background: adv > 0.5 ? LIME_SOFT : '#fff', border: `2px solid ${adv > 0.5 ? GREEN : LINE}`, boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(0,0,0,.06)' }} />
      <div style={{ position: 'relative', display: 'flex', height: '100%' }}>
        {['Default', 'Advanced'].map((l, i) => (
          <div key={l} style={{ width: half, display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 600, color: (i === 1) === adv > 0.5 ? INK : MUTED }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

// Horizontal "thinking level" slider; `v` 0 (low) → 1 (high).
const ThinkingSlider: React.FC<{ v: number; w?: number; label?: string }> = ({ v, w = 520, label = 'Thinking level' }) => (
  <div className="kit-ui" style={{ width: w }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.08em', textTransform: 'uppercase' }}>
      <span>{label}</span>
      <span style={{ color: v > 0.66 ? GREEN : MUTED }}>{v < 0.34 ? 'Low' : v < 0.67 ? 'Medium' : 'High'}</span>
    </div>
    <div style={{ position: 'relative', height: 40, marginTop: 16 }}>
      <div style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 12, borderRadius: 6, background: LINE }} />
      <div style={{ position: 'absolute', top: 14, left: 0, width: `${v * 100}%`, height: 12, borderRadius: 6, background: LIME }} />
      <div style={{ position: 'absolute', top: 0, left: `calc(${v * 100}% - 20px)`, width: 40, height: 40, borderRadius: '50%', background: '#fff', border: `3px solid ${GREEN}`, boxShadow: '0 3px 10px rgba(0,0,0,.15)', boxSizing: 'border-box' }} />
    </div>
  </div>
);

// Grey placeholder text lines (a document body).
const Lines: React.FC<{ n: number; p: number; w?: number[] }> = ({ n, p, w = [100, 94, 98, 70] }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ height: 14, borderRadius: 7, background: '#E9E9E4', width: `${w[i % w.length] * Math.min(1, Math.max(0, p * n - i))}%` }} />
    ))}
  </div>
);

// Brand-neutral icons (no AI-vendor marks: this video is tool-agnostic).
const Bolt: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M13.5 2 4.5 13.5h6L9.5 22l10-12.5h-6.2L13.5 2Z" fill={LIME} stroke={GREEN} strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);
const Depth: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx="12" cy="12" r="10.5" fill={LIME_SOFT} stroke={GREEN} strokeWidth="1.5" />
    {[7.5, 12, 16.5].map((y, i) => (
      <rect key={y} x="6.5" y={y - 1} width={5 + i * 2.75} height="2" rx="1" fill={GREEN} />
    ))}
  </svg>
);

const Dot: React.FC<{ c: string }> = ({ c }) => <span style={{ display: 'inline-block', width: 18, height: 18, borderRadius: '50%', background: c }} />;

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/advanced-models-intro.mp3')} />}

      {/* 1 — Quick asks, fast answers */}
      <Scene t={t} index={0}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 720px', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Everyday AI</div>
            <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
              Quick asks,
              <br />
              <span className="kit-mark" style={markStyle(t, 7.2)}>fast answers.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 40, ...enter(t, 5.76, { y: 14 }) }}>
              For everyday work, that's often all you need.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {[
              ['Quick question', 2.08, 'Answered'],
              ['Quick draft', 3.28, 'Drafted'],
              ['Quick summary', 4.4, 'Summarized'],
            ].map(([q, at, done]) => {
              const fast = prog(t, 7.2 + ((at as number) - 2.08) * 0.15, 0.35);
              return (
                <div key={q as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '24px 30px', ...enter(t, at as number, { x: 50, y: 0, easing: BACK }) }}>
                  <Bolt size={34} />
                  <div style={{ fontSize: 32, fontWeight: 600 }}>{q as string}</div>
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, opacity: fast, transform: `scale(${0.7 + 0.3 * fast})` }}>
                    <span style={{ fontSize: 24, color: GREEN, fontWeight: 600 }}>{done as string}</span>
                    <Check size={34} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 2 — The strategy memo */}
      <Scene t={t} index={1}>
        <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 70, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 10.6, { y: 14 })}>A harder task</div>
            <div className="kit-h2" style={enter(t, 10.8, { dur: 0.8, y: 30 })}>
              Now think about a <span className="kit-mark" style={markStyle(t, 11.36)}>strategy memo.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, 15.04, { x: -24, y: 0 }) }}>
                <Check size={34} /> <span>Opening paragraph: <b>straightforward</b></span>
              </div>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, 21.6, { x: -24, y: 0 }) }}>
                <Depth size={34} /> <span>Comparing options: <b>takes more thought</b></span>
              </div>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, 24.32, { x: -24, y: 0 }) }}>
                <Depth size={34} /> <span>AI has to <span className="kit-mark" style={markStyle(t, 24.4)}>weigh</span> and <span className="kit-mark" style={markStyle(t, 25.6)}>explain</span></span>
              </div>
            </div>
          </div>
          {/* the memo */}
          <div className="kit-card kit-ui" style={{ padding: '34px 40px', background: '#FBFBF8', ...enter(t, 11.4, { y: 40 }) }}>
            <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 34, marginBottom: 18 }}>Strategy memo</div>
            <div style={{ padding: '14px 16px', borderRadius: 12, background: t >= 15.04 && t < 16.24 ? LIME_SOFT : 'transparent' }}>
              <Lines n={3} p={prog(t, 12.88, 1.6, Easing.linear)} />
            </div>
            <div style={{ marginTop: 22, border: `2px solid ${LINE}`, borderRadius: 14, overflow: 'hidden', background: '#fff', ...enter(t, 16.24, { y: 20 }) }}>
              {(() => {
                const cols = [['Cost', 18.48], ['Risk', 19.44], ['Timeline', 20.0]] as const;
                const rows = ['Option A', 'Option B', 'Option C'];
                const marks = [
                  [GREEN, RED, LIME],
                  [LIME, LIME, RED],
                  [RED, GREEN, GREEN],
                ];
                return (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '170px repeat(3, 1fr)', background: '#F3F3EE', fontSize: 22, fontWeight: 600, color: MUTED }}>
                      <div style={{ padding: '12px 16px' }} />
                      {cols.map(([c, at]) => (
                        <div key={c} style={{ padding: '12px 16px', ...enter(t, at, { y: -10, dur: 0.4 }) }}>{c}</div>
                      ))}
                    </div>
                    {rows.map((r, ri) => (
                      <div key={r} style={{ display: 'grid', gridTemplateColumns: '170px repeat(3, 1fr)', borderTop: `2px solid ${LINE}`, fontSize: 24, alignItems: 'center' }}>
                        <div style={{ padding: '14px 16px', fontWeight: 600, ...enter(t, 16.88 + ri * 0.25, { x: -12, y: 0, dur: 0.4 }) }}>{r}</div>
                        {cols.map(([c, at], ci) => (
                          <div key={c} style={{ padding: '14px 16px', ...enter(t, at + 0.1 + ri * 0.12, { y: 0, scale: 0.4, dur: 0.4, easing: BACK }) }}>
                            <Dot c={marks[ri][ci]} />
                          </div>
                        ))}
                      </div>
                    ))}
                  </>
                );
              })()}
            </div>
            <div style={{ marginTop: 22, padding: '18px 22px', borderRadius: 14, border: `2px dashed ${GREEN}`, display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 27.28, { y: 16, easing: BACK }) }}>
              <span className="kit-tag">Recommendation</span>
              <span style={{ fontSize: 24, color: MUTED }}>…and why</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 3 — What advanced models are */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 29.0, { y: 14 })}>What are advanced models?</div>
        <div className="kit-h2" style={{ maxWidth: 1400, ...enter(t, 29.2, { dur: 0.8, y: 30 }) }}>
          <span className="kit-mark" style={markStyle(t, 31.84)}>More capable models</span> you can choose for harder tasks.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 70, marginTop: 70 }}>
          <div style={enter(t, 32.6, { y: 20 })}>
            <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: MUTED, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 14 }}>Model</div>
            <ModelSwitch adv={prog(t, 33.04, 0.6, IN_OUT)} />
          </div>
          <Arrow t={t} at={33.6} w={120} />
          <div style={{ display: 'flex', gap: 30 }}>
            <div className="kit-card kit-ui" style={{ width: 460, padding: '26px 30px', ...enter(t, 35.12, { y: 30, easing: BACK }) }}>
              <div style={{ fontSize: 30, fontWeight: 600 }}>Weighing trade-offs</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 70, marginTop: 20 }}>
                {[0.5, 0.85, 0.65].map((h, i) => (
                  <div key={i} style={{ width: 70, height: 70 * h * prog(t, 35.92 + i * 0.15, 0.5), borderRadius: 8, background: i === 1 ? LIME : LINE }} />
                ))}
              </div>
            </div>
            <div className="kit-card kit-ui" style={{ width: 460, padding: '26px 30px', ...enter(t, 36.96, { y: 30, easing: BACK }) }}>
              <div style={{ fontSize: 30, fontWeight: 600 }}>Step by step</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 30 }}>
                {[1, 2, 3].map((n, i) => (
                  <React.Fragment key={n}>
                    <div style={{ width: 50, height: 50, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 700, border: `3px solid ${GREEN}`, background: t >= 38.16 + i * 0.35 ? LIME_SOFT : '#fff', ...enter(t, 38.16 + i * 0.35, { y: 0, scale: 0.5, dur: 0.4, easing: BACK }) }}>{n}</div>
                    {i < 2 && <div style={{ width: 50 * prog(t, 38.35 + i * 0.35, 0.3), height: 4, background: GREEN, borderRadius: 2 }} />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 4 — Two levers + auto */}
      <Scene t={t} index={3}>
        <div className="kit-label" style={enter(t, 40.0, { y: 14 })}>Two ways to go deeper</div>
        <div className="kit-h2" style={enter(t, 40.2, { dur: 0.8, y: 30 })}>Switch the model, or turn up its thinking.</div>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 40, marginTop: 60 }}>
          <div className="kit-card kit-ui" style={{ width: 780, padding: '36px 40px', ...enter(t, 40.32, { y: 30 }) }}>
            <span className="kit-tag">Option 1</span>
            <div className="kit-h3" style={{ marginTop: 16 }}>Switch models</div>
            <div style={{ marginTop: 34 }}>
              <ModelSwitch adv={prog(t, 41.7, 0.7, IN_OUT)} w={680} />
            </div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center', fontFamily: 'IBM Plex Serif', fontSize: 40, color: MUTED, ...enter(t, 44.96, { y: 0 }) }}>or</div>
          <div className="kit-card kit-ui" style={{ width: 780, padding: '36px 40px', ...enter(t, 44.96, { y: 30 }) }}>
            <span className="kit-tag">Option 2</span>
            <div className="kit-h3" style={{ marginTop: 16 }}>Same model, more thinking</div>
            <div style={{ marginTop: 30 }}>
              <ThinkingSlider v={interpolate(t, [46.68, 47.9], [0.15, 0.92], { ...clamp, easing: IN_OUT })} w={680} />
            </div>
            <div style={{ marginTop: 22, fontSize: 26, color: MUTED, ...enter(t, 48.64, { y: 10 }) }}>
              Controls how much <span className="kit-mark" style={{ color: INK, ...markStyle(t, 50.08) }}>effort</span> goes into your request.
            </div>
          </div>
        </div>
        <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 44, fontSize: 30, ...enter(t, 52.72, { y: 14 }) }}>
          <Toggle on={prog(t, 55.12, 0.4)} w={80} />
          <span>
            Some tools choose for you, <b>automatically</b>.
          </span>
        </div>
      </Scene>

      {/* 5 — When deeper reasoning is worth it */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={enter(t, 56.7, { y: 14 })}>When is it worth it?</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 10 }}>
          {(() => {
            const dimL = prog(t, 66.28, 0.6);
            return (
              <div className="kit-card kit-ui" style={{ padding: '40px 44px', opacity: 1 - dimL * 0.45, ...enter(t, 59.44, { y: 30 }) }}>
                <div className="kit-h3">Default settings are fine</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 30 }}>
                  {[
                    ['Rewriting a paragraph', 59.84],
                    ['Summarizing a short document', 61.52],
                  ].map(([w, at]) => (
                    <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                      <Check size={34} /> {w as string}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 40, ...enter(t, 63.52, { y: 10 }) }}>
                  <ThinkingSlider v={0.15} w={520} />
                </div>
              </div>
            );
          })()}
          <div className="kit-card kit-ui" style={{ padding: '40px 44px', borderColor: t >= 66.28 ? GREEN : LINE, background: t >= 71.64 ? '#F7FBF2' : '#fff', ...enter(t, 66.28, { y: 30 }) }}>
            <div className="kit-h3">Go deeper</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 30 }}>
              {[
                ['Working through several steps', 67.36],
                ['Making sense of conflicting information', 69.92],
              ].map(([w, at]) => (
                <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                  <Depth size={34} /> {w as string}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 26 }}>
              <div style={enter(t, 71.64, { y: 10 })}>
                <ThinkingSlider v={interpolate(t, [71.64, 72.9], [0.15, 0.92], { ...clamp, easing: IN_OUT })} w={520} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...enter(t, 73.08, { y: 10 }) }}>
                <span style={{ fontSize: 24, fontWeight: 600, color: MUTED, letterSpacing: '.08em' }}>OR</span>
                <ModelSwitch adv={prog(t, 73.6, 0.6, IN_OUT)} w={420} />
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 6 — The trade-off */}
      <Scene t={t} index={5}>
        <div className="kit-label" style={enter(t, 75.4, { y: 14 })}>The trade-off</div>
        <div className="kit-h2" style={enter(t, 75.6, { dur: 0.8, y: 30 })}>It might take a little longer.</div>
        <div className="kit-ui" style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 56, width: 1300 }}>
          {[
            ['Default', 0.22, 75.9, MUTED],
            ['Deeper thinking', 0.75, 76.32, GREEN],
          ].map(([l, w, at, c]) => (
            <div key={l as string} style={{ display: 'grid', gridTemplateColumns: '300px 1fr', alignItems: 'center', ...enter(t, at as number, { y: 0, x: -20 }) }}>
              <div style={{ fontSize: 30, fontWeight: 600, color: c as string }}>{l as string}</div>
              <div style={{ height: 30, borderRadius: 15, background: '#F1F1EC' }}>
                <div style={{ height: 30, borderRadius: 15, background: l === 'Default' ? '#CFCFC8' : LIME, width: `${(w as number) * prog(t, at as number, 1.0) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 70, ...enter(t, 77.16, { y: 16 }) }}>
          Save it for moments when a closer look
          <br />
          could <span className="kit-mark" style={markStyle(t, 79.92)}>change what you do next.</span>
        </p>
      </Scene>

      {/* 7 — Example: give AI the context */}
      <Scene t={t} index={6}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 760px', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 82.2, { y: 14 })}>Example</div>
            <div className="kit-h2" style={enter(t, 84.8, { dur: 0.8, y: 30 })}>
              Should we <span className="kit-mark" style={markStyle(t, 86.72)}>expand the pilot?</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 36, ...enter(t, 88.32, { y: 14 }) }}>
              First, give AI the context.
            </p>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', gap: 18, marginBottom: 26 }}>
              {[
                ['pilot-results.xlsx', 89.12],
                ['budget.pdf', 90.4],
                ['timeline.docx', 91.2],
              ].map(([f, at]) => {
                const drop = prog(t, (at as number) + 0.9, 0.5, IN_OUT);
                return (
                  <div key={f as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', fontSize: 22, borderRadius: 14, transform: `translateY(${drop * 20}px)`, ...enter(t, at as number, { y: -30, easing: BACK }) }}>
                    <FileIcon size={26} accent /> <span className="kit-mono" style={{ fontSize: 20 }}>{f as string}</span>
                  </div>
                );
              })}
            </div>
            <div style={enter(t, 83.6, { y: 30 })}>
              <Composer text="" w={760} sendColor={GREEN}>
                <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                  {[
                    ['Pilot results', 89.12],
                    ['Budget', 90.4],
                    ['Timeline', 91.2],
                  ].map(([f, at]) => (
                    <span key={f as string} className="kit-tag" style={{ fontSize: 16, ...enter(t, (at as number) + 1.1, { y: 0, scale: 0.6, easing: BACK, dur: 0.4 }) }}>
                      {f as string}
                    </span>
                  ))}
                </div>
              </Composer>
            </div>
          </div>
        </div>
      </Scene>

      {/* 8 — The prompt */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 92.5, { y: 14 })}>Then ask</div>
        <div className="kit-card kit-ui" style={{ padding: '44px 54px', background: '#FBFBF8', fontSize: 38, lineHeight: 1.55, maxWidth: 1600, ...enter(t, 92.6, { y: 30 }) }}>
          <span style={enter(t, 93.36, { y: 8 })}>
            <b>Compare three options.</b>{' '}
          </span>
          <span style={enter(t, 95.2, { y: 8 })}>
            Should we <span className="kit-mark" style={markStyle(t, 95.44)}>expand now</span>, <span className="kit-mark" style={markStyle(t, 96.96)}>run a second pilot</span>, or{' '}
            <span className="kit-mark" style={markStyle(t, 98.24)}>pause</span>?{' '}
          </span>
          <span style={enter(t, 99.28, { y: 8 })}>
            Look at the <b style={{ color: t >= 100.0 ? GREEN : INK }}>cost</b>, <b style={{ color: t >= 100.8 ? GREEN : INK }}>readiness</b>, and{' '}
            <b style={{ color: t >= 101.6 ? GREEN : INK }}>risk</b> of each option.{' '}
          </span>
          <span style={enter(t, 103.12, { y: 8 })}>
            Tell me which <span className="kit-mark" style={markStyle(t, 103.92)}>assumptions drive your recommendation</span> and what{' '}
            <span className="kit-mark" style={markStyle(t, 106.96)}>evidence would change it</span>.
          </span>
        </div>
        <div className="kit-ui" style={{ display: 'flex', gap: 22, marginTop: 40 }}>
          {[
            ['3 options', 95.44],
            ['3 criteria', 100.0],
            ['Assumptions', 103.92],
            ['What would change it', 106.96],
          ].map(([l, at]) => (
            <div key={l as string} className="kit-pill" style={{ fontSize: 26, ...enter(t, at as number, { y: 14, easing: BACK }) }}>
              <Check size={28} /> {l as string}
            </div>
          ))}
        </div>
      </Scene>

      {/* 9 — Something you can test */}
      <Scene t={t} index={8}>
        <div style={{ display: 'grid', gridTemplateColumns: '620px 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 109.1, { y: 14 })}>What you get back</div>
            <div className="kit-h2" style={enter(t, 109.3, { dur: 0.8, y: 30 })}>
              Something you can <span className="kit-mark" style={markStyle(t, 110.48)}>test.</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {[
              ['Which trade-offs matter', 112.08, 'Cost vs. readiness'],
              ['Which assumptions need checking', 113.64, 'Adoption holds at scale?'],
              ['Where you need more evidence', 116.48, 'Second-site data'],
            ].map(([h, at, ex]) => (
              <div key={h as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '28px 34px', borderColor: t >= (at as number) ? GREEN : LINE, ...enter(t, at as number, { x: 40, y: 0, easing: BACK }) }}>
                <Check size={38} />
                <div>
                  <div style={{ fontSize: 32, fontWeight: 600 }}>{h as string}</div>
                  <div style={{ fontSize: 24, color: MUTED, marginTop: 4 }}>e.g. {ex as string}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 10 — Closing */}
      <Scene t={t} index={9} padStyle={{ opacity: 1 - prog(t, 129.0, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 118.9, { y: 14 })}>Advanced models</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 10 }}>
          {[
            ['Match the model and thinking level to the task.', 118.88, 119.36],
            ['Give AI the context and criteria it needs.', 122.08, 123.2],
            ['Check the evidence before you act.', 125.52, 126.4],
          ].map(([l, at, mk], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34, ...enter(t, at as number, { y: 24, dur: 0.8 }) }}>
              <div style={{ width: 76, height: 76, flex: 'none', borderRadius: '50%', background: LIME_SOFT, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', fontFamily: 'IBM Plex Serif', fontSize: 38, color: GREEN }}>{i + 1}</div>
              <div className="kit-h2" style={{ fontSize: 64 }}>
                <span className="kit-mark" style={markStyle(t, mk as number)}>{l as string}</span>
              </div>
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
export const AdvancedModelsIntro: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={ADVANCED_MODELS_INTRO_TITLE_FRAMES}>
      <TitleCardGreen label="CHOOSING THE RIGHT MODEL" title="Getting Out of Auto Mode" />
    </Sequence>
    <Sequence from={ADVANCED_MODELS_INTRO_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
