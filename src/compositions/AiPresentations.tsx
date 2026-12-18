import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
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
  RED,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();
loadMono();

// AI for Presentations ("Beat the Presentation Tax"). Custom concept composition built with src/kit.
// VO: public/audio/ai-presentations.mp3 (eleven_v4, Daan, 218.75s). Script: src/data/ai-presentations.script.txt.
// Every cue is the VO second of the word it names, from src/data/ai-presentations.transcript.json.
// A 90-frame green title card precedes the VO.

export const AI_PRESENTATIONS_DURATION_S = 220.5;
export const AI_PRESENTATIONS_TITLE_FRAMES = 90;

// [start (VO s), label] — the label list also drives the preview page's scene index
export const AI_PRESENTATIONS_SCENES: [number, string][] = [
  [0, 'The presentation tax'],
  [12.8, 'The time sink'],
  [22.8, 'Two ways AI helps'],
  [42.0, 'Bad decks are a logic problem'],
  [56.6, 'AI for the story'],
  [75.7, 'AI for the slides'],
  [91.2, 'Think in an AI chat'],
  [100.0, 'Three ways to produce'],
  [119.7, 'A consistent workflow'],
  [125.9, '1 · Set a target'],
  [134.3, '2 · Provide inputs'],
  [144.15, '3 · Outline + stress-test'],
  [160.9, '4 · Generate the slides'],
  [170.9, '5 · Finalize with accountability'],
  [181.2, 'Bad output signals'],
  [195.0, 'The headline test'],
  [202.8, 'The payoff'],
  [212.8, 'The judgment is yours'],
];
const STARTS = AI_PRESENTATIONS_SCENES.map(([s]) => s);
const Scene = makeScene(STARTS, 0.5);

// Reveal slightly ahead of the spoken word so it's readable on the onset
const LEAD = 0.12;
const e = (t: number, at: number, o?: Parameters<typeof enter>[2]) => enter(t, at - LEAD, o);
const RED_SOFT = '#FDE7DC';

const CSS = `
  .ap-slide { background: #fff; border: 2px solid ${LINE}; border-radius: 16px; box-shadow: 0 18px 50px rgba(0,0,0,.08); overflow: hidden; position: relative; box-sizing: border-box; }
  .ap-line { height: 14px; border-radius: 7px; background: #E9E9E4; }
  .ap-flag { display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px; border-radius: 999px; background: ${RED_SOFT}; color: ${RED}; font-family: 'Public Sans'; font-weight: 700; font-size: 22px; white-space: nowrap; }
  .ap-ok { display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px; border-radius: 999px; background: ${LIME_SOFT}; color: ${GREEN}; font-family: 'Public Sans'; font-weight: 700; font-size: 22px; white-space: nowrap; }
  .ap-row { display: flex; align-items: center; gap: 20px; font-family: 'Public Sans'; font-size: 34px; color: ${INK}; }
  .ap-num { font-family: 'IBM Plex Serif'; font-size: 30px; color: ${GREEN}; letter-spacing: .02em; margin-bottom: 14px; }
  .ap-note { position: absolute; width: 230px; padding: 22px 22px 26px; background: #FFF6C8; box-shadow: 0 8px 18px rgba(0,0,0,.10); font-family: 'Public Sans'; font-size: 25px; line-height: 1.25; color: #3a3a30; box-sizing: border-box; }
`;

// ── Shared pieces ────────────────────────────────────────────────────────────

const Diag: React.FC<{ t: number; at: number; text: string; ok?: boolean; size?: number }> = ({ t, at, text, ok, size = 34 }) => (
  <div className="ap-row" style={{ fontSize: size, ...e(t, at, { x: -24, y: 0, dur: 0.5 }) }}>
    <div style={{ transform: `scale(${0.4 + 0.6 * prog(t, at - LEAD, 0.5, BACK)})` }}>{ok ? <Check size={size + 6} /> : <Cross size={size + 6} />}</div>
    {text}
  </div>
);

const StepHead: React.FC<{ t: number; n: number; at: number; title: string; children?: React.ReactNode }> = ({ t, n, at, title, children }) => (
  <div style={{ width: 760, flex: 'none' }}>
    <div className="ap-num" style={e(t, at - 0.3, { y: 10 })}>Step 0{n}</div>
    <div className="kit-h2" style={e(t, at, { y: 26, dur: 0.8 })}>{title}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 44 }}>{children}</div>
  </div>
);

const Q: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <div className="kit-body" style={{ fontSize: 34, color: '#333', ...e(t, at, { x: -18, y: 0, dur: 0.5 }) }}>{children}</div>
);

// ── Workflow pipeline (persistent across the five step scenes) ────────────────
const STEP_AT = [126.24, 134.45, 144.24, 161.12, 171.12];
const STEP_LABELS = ['Set a target', 'Provide inputs', 'Outline + stress-test', 'Generate slides', 'Finalize + own it'];
const Pipeline: React.FC<{ t: number }> = ({ t }) => {
  const vis = prog(t, 124.4, 0.6) * (1 - prog(t, 181.2, 0.5));
  if (vis <= 0) return null;
  const active = STEP_AT.filter((s) => t >= s - 0.3).length - 1;
  const W = 1760;
  const gap = W / 5;
  const fill = active <= 0 ? 0 : Math.max(0, (active - 1 + prog(t, STEP_AT[active] - 0.3, 0.8, IN_OUT)) / 4);
  return (
    <div style={{ position: 'absolute', left: 80, top: 70, width: W, height: 130, zIndex: 40, opacity: vis }}>
      <div style={{ position: 'absolute', left: gap / 2, right: gap / 2, top: 30, height: 6, borderRadius: 3, background: LINE }} />
      <div style={{ position: 'absolute', left: gap / 2, top: 30, height: 6, borderRadius: 3, background: LIME, width: (W - gap) * fill }} />
      {STEP_LABELS.map((label, i) => {
        const done = i < active;
        const on = i === active;
        const p = prog(t, 124.5 + i * 0.12, 0.5, BACK);
        return (
          <div key={label} style={{ position: 'absolute', left: gap * i, width: gap, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
            <div style={{ width: 66, height: 66, borderRadius: '50%', display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 700, fontSize: 28, background: on ? LIME : done ? LIME_SOFT : '#fff', border: `3px solid ${on || done ? GREEN : LINE}`, color: on ? '#fff' : done ? GREEN : MUTED, boxShadow: on ? '0 0 0 10px rgba(102,198,28,.18)' : 'none' }}>
              {done ? '✓' : i + 1}
            </div>
            <div style={{ fontFamily: 'Public Sans', fontWeight: on ? 700 : 500, fontSize: 24, color: on ? INK : MUTED, whiteSpace: 'nowrap' }}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const stepPad: React.CSSProperties = { paddingTop: 250, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' };

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS + CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-presentations.mp3')} />}

      {/* 1 — The presentation tax: a receipt prints the cost */}
      <Scene t={t} index={0} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 900 }}>
          <div className="kit-label" style={e(t, 0.1, { y: 14 })}>Lead with AI</div>
          <div className="kit-h1" style={e(t, 0.3, { dur: 0.9, y: 34 })}>
            Every leader pays the <span className="kit-mark" style={markStyle(t, 1.7)}>presentation tax.</span>
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 56 }}>
            <span className="kit-pill" style={e(t, 8.88, { y: 12, dur: 0.5 })}>⏱ Tight deadlines</span>
            <span className="kit-pill" style={e(t, 11.12, { y: 12, dur: 0.5 })}>◌ Incomplete inputs</span>
          </div>
        </div>
        <div style={{ width: 600, marginRight: 40, transform: `rotate(-2.5deg) translateY(${30 * (1 - prog(t, 3.2, 0.9))}px)`, opacity: prog(t, 3.2, 0.6) }}>
          <div style={{ background: '#fff', border: `2px solid ${LINE}`, borderBottom: 'none', borderRadius: '14px 14px 0 0', padding: '36px 40px 20px', boxShadow: '0 20px 50px rgba(0,0,0,.08)' }}>
            <div className="kit-mono" style={{ fontSize: 26, fontWeight: 700, letterSpacing: '.14em', textAlign: 'center' }}>PRESENTATION TAX</div>
            <div className="kit-mono" style={{ fontSize: 18, color: MUTED, textAlign: 'center', marginTop: 6, marginBottom: 26 }}>Receipt · every single week</div>
            {[
              ['Decks for decisions', 4.24, 0.8],
              ['Decks for alignment', 5.6, 0.62],
              ['Decks for updates', 7.2, 0.7],
              ['Deadline surcharge', 8.88, 0.45],
              ['Missing-inputs fee', 11.12, 0.55],
            ].map(([label, at, w]) => (
              <div key={label as string} className="kit-mono" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 23, padding: '12px 0', borderBottom: `2px dashed ${LINE}`, ...e(t, at as number, { y: -10, dur: 0.4 }) }}>
                <span style={{ flex: 'none', width: 300 }}>{label as string}</span>
                <span style={{ height: 14, borderRadius: 7, background: LIME, width: 200 * (w as number) * prog(t, at as number, 0.8, IN_OUT) }} />
              </div>
            ))}
            <div className="kit-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 700, paddingTop: 20, ...e(t, 11.7, { y: 8, dur: 0.5 }) }}>
              <span>TOTAL</span>
              <span style={{ color: RED }}>your week</span>
            </div>
          </div>
          <svg width={600} height={22} style={{ display: 'block' }}>
            <path d={`M0 0 ${Array.from({ length: 21 }, (_, i) => `L${i * 30 + 15} 20 L${(i + 1) * 30} 0`).join(' ')}`} fill="#fff" stroke={LINE} strokeWidth={2} />
          </svg>
        </div>
      </Scene>

      {/* 2 — The time sink: 7 hours a week, more than a third on formatting */}
      <Scene t={t} index={1} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 760 }}>
          <div className="kit-label" style={e(t, 13.2, { y: 14 })}>The time sink is real</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, ...e(t, 16.88, { y: 30, dur: 0.8 }) }}>
            <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 260, lineHeight: 1, letterSpacing: '-0.05em' }}>{Math.max(1, Math.round(prog(t, 16.88 - LEAD, 1.3, Easing.out(Easing.quad)) * 7))}</span>
            <span className="kit-h2" style={{ fontSize: 64 }}>hrs / week</span>
          </div>
          <div className="kit-body" style={{ fontSize: 40, marginTop: 20, ...e(t, 18.32, { y: 14 }) }}>in PowerPoint</div>
        </div>
        <div style={{ width: 900 }}>
          <div style={{ display: 'flex', gap: 14 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const fill = Math.max(0, Math.min(1, 2.5 - i)) * prog(t, 21.28 + i * 0.25 - LEAD, 0.5, IN_OUT);
              return (
                <div key={i} style={{ width: 112, height: 150, borderRadius: 16, border: `2px solid ${LINE}`, background: '#F6F6F2', position: 'relative', overflow: 'hidden', ...e(t, 17.0 + i * 0.12, { y: 20, dur: 0.4 }) }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: LIME }} />
                  <div className="kit-ui" style={{ position: 'absolute', bottom: 12, width: '100%', textAlign: 'center', fontSize: 20, fontWeight: 600, color: MUTED }}>{i + 1}h</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 18, ...e(t, 21.28, { y: 14 }) }}>
            <span className="ap-ok" style={{ fontSize: 28 }}>1/3+</span>
            <span className="kit-body" style={{ fontSize: 36 }}>of it goes to <span className="kit-mark" style={markStyle(t, 21.5)}>formatting alone</span></span>
          </div>
          <div className="kit-ui" style={{ marginTop: 70, fontSize: 21, color: MUTED, ...e(t, 17.5, { y: 0 }) }}>
            Source: survey of 1,000+ employees, EmpowerSuite (2020)
          </div>
        </div>
      </Scene>

      {/* 3 — Low leverage; AI helps in two ways; shift the time to the decision */}
      <Scene t={t} index={2}>
        <div style={{ position: 'relative', height: 100 }}>
          <div className="kit-h2" style={{ position: 'absolute', ...e(t, 23.4, { y: 24 }), opacity: prog(t, 23.3, 0.6) * (1 - prog(t, 28.4, 0.4)) }}>
            Constant work. <span className="kit-mark" style={markStyle(t, 27.44)}>Low leverage.</span>
          </div>
          <div className="kit-h2" style={{ position: 'absolute', ...e(t, 28.72, { y: 24 }) }}>
            AI can help in <span className="kit-mark" style={markStyle(t, 29.84)}>two ways.</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 56 }}>
          {[
            ['01', 'The thinking', 'Crafting the story', 31.08],
            ['02', 'The production', 'Producing the slides', 34.12],
          ].map(([n, h, s, at]) => (
            <div key={n as string} className="kit-card" style={{ flex: 1, padding: '36px 44px', display: 'flex', alignItems: 'center', gap: 34, ...e(t, at as number, { y: 30, dur: 0.6 }) }}>
              <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 80, color: LIME, lineHeight: 1 }}>{n}</div>
              <div>
                <div className="kit-h3">{h}</div>
                <div className="kit-body kit-muted" style={{ fontSize: 30, marginTop: 6 }}>{s}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 60, ...e(t, 36.16, { y: 20 }) }}>
          {(() => {
            const shift = prog(t, 37.84, 3.0, IN_OUT);
            const left = 72 - 44 * shift;
            return (
              <div style={{ display: 'flex', height: 92, borderRadius: 18, overflow: 'hidden', fontFamily: 'Public Sans', fontWeight: 600, fontSize: 28 }}>
                <div style={{ width: `${left}%`, background: '#ECECE6', color: MUTED, display: 'flex', alignItems: 'center', paddingLeft: 30, whiteSpace: 'nowrap', overflow: 'hidden' }}>Drafting + formatting</div>
                <div style={{ flex: 1, background: LIME, color: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 30, whiteSpace: 'nowrap', overflow: 'hidden' }}>Getting the decision right</div>
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 4 — Bad decks are a logic problem */}
      <Scene t={t} index={3} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 800 }}>
          <div className="kit-label" style={e(t, 42.4, { y: 14 })}>Bad decks are a logic problem</div>
          <div className="kit-h2" style={e(t, 43.84, { y: 26, dur: 0.8 })}>
            Polished… and still <span className="kit-mark" style={markStyle(t, 46.24)}>hard to follow.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 50 }}>
            <Diag t={t} at={47.44} text="Too many points" />
            <Diag t={t} at={48.64} text="No spine to the story" />
            <Diag t={t} at={50.48} text="Weak sequencing" />
            <Diag t={t} at={53.68} text="No clear ask at the end" />
          </div>
        </div>
        <div style={{ width: 820 }}>
          {(() => {
            const n = 4 + Math.round(prog(t, 47.44, 1.2) * 9);
            return (
              <div className="ap-slide" style={{ width: 820, height: 461, ...e(t, 44.08, { y: 30, scale: 0.95, dur: 0.8 }) }}>
                <div style={{ height: 110, background: `linear-gradient(120deg, ${GREEN}, ${LIME})`, display: 'flex', alignItems: 'center', padding: '0 40px' }}>
                  <div style={{ fontFamily: 'IBM Plex Serif', color: '#fff', fontSize: 40 }}>Q3 Strategic Overview</div>
                </div>
                <div style={{ padding: '26px 40px', display: 'flex', flexDirection: 'column', gap: Math.max(6, 22 - n) }}>
                  {Array.from({ length: n }, (_, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: i < 4 ? 1 : prog(t, 47.44 + (i - 4) * 0.12, 0.25) }}>
                      <div style={{ width: 10, height: 10, borderRadius: 5, background: i < 4 ? GREEN : RED, flex: 'none' }} />
                      <div className="ap-line" style={{ width: `${55 + ((i * 37) % 40)}%`, height: Math.max(8, 16 - n / 2) }} />
                    </div>
                  ))}
                </div>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(110deg, transparent 30%, rgba(255,255,255,.75) 45%, transparent 60%)', transform: `translateX(${-900 + 1800 * prog(t, 44.9, 1.0)}px)` }} />
              </div>
            );
          })()}
          <div style={{ display: 'flex', gap: 14, marginTop: 30 }}>
            {[3, 1, 5, 2, 4].map((n, i) => {
              const last = i === 4;
              const q = last ? prog(t, 53.68, 0.5) : 0;
              return (
                <div key={n} className="ap-slide" style={{ width: 152, height: 86, display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 700, fontSize: 30, color: q > 0.5 ? RED : MUTED, borderColor: q > 0.5 ? RED : LINE, background: q > 0.5 ? RED_SOFT : '#fff', ...e(t, 50.48 + i * 0.1, { y: 16, dur: 0.4 }), transform: `rotate(${[-4, 3, -2, 5, -3][i] * prog(t, 50.6, 0.6)}deg)` }}>
                  {q > 0.5 ? '?' : n}
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 5 — AI for the story: notes become an outline, then it gets edited */}
      <Scene t={t} index={4} padStyle={{ paddingTop: 70 }}>
        <div className="kit-label" style={e(t, 57.1, { y: 14 })}>Craft the story</div>
        <div className="kit-h2" style={{ fontSize: 64, ...e(t, 57.3, { y: 24 }) }}>
          Raw notes in. <span className="kit-mark" style={markStyle(t, 63.12)}>A clear argument out.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 40 }}>
          <div style={{ position: 'relative', width: 560, height: 520, flex: 'none' }}>
            {[
              ['pricing pushback', 0, 10, -5],
              ['churn data?', 290, 0, 4],
              ['Q3 numbers', 20, 180, 3],
              ['competitor move', 300, 170, -4],
              ['ask: budget??', 10, 350, -2],
              ['team concerns', 290, 340, 5],
            ].map(([txt, x, y, r], i) => (
              <div key={txt as string} className="ap-note" style={{ left: x as number, top: y as number, transform: `rotate(${r}deg)`, ...e(t, 60.32 + i * 0.18, { y: -20, dur: 0.4 }), opacity: prog(t, 60.32 + i * 0.18 - LEAD, 0.4) * (1 - 0.55 * prog(t, 63.0, 0.8)) }}>
                {txt as string}
              </div>
            ))}
          </div>
          <Arrow t={t} at={62.4} w={130} />
          <div className="kit-card" style={{ flex: 1, padding: '28px 36px', ...e(t, 62.9, { x: 30, y: 0 }) }}>
            <div style={{ background: '#F6F8F2', borderRadius: 14, padding: '16px 22px', marginBottom: 14, ...e(t, 64.32, { y: 12, dur: 0.5 }) }}>
              <span className="kit-tag">Executive summary</span>
              <div className="kit-ui" style={{ fontSize: 27, marginTop: 10, minHeight: 34 }}>{typed(t, 64.6, 'Fund the onboarding fix to cut churn.', 1.2)}</div>
            </div>
            {[
              ['1', 'Churn is rising', 63.12],
              ['2', 'Root cause: onboarding', 63.42],
              ['3', 'Market background', 63.72],
              ['4', 'The fix and its cost', 64.0],
              ['+', 'Why now', 72.56],
              ['5', 'Decision needed', 64.3],
            ].map(([n, label, at]) => {
              const inserted = n === '+';
              const h = inserted ? prog(t, (at as number) - LEAD, 0.6, IN_OUT) : 1;
              return (
                <div key={label as string} style={{ height: 62 * h, overflow: 'hidden', ...e(t, at as number, { x: -16, y: 0, dur: 0.4 }) }}>
                  <div className="kit-ui" style={{ height: 62, display: 'flex', alignItems: 'center', gap: 18, fontSize: 29, borderBottom: `1px solid ${LINE}`, background: inserted ? LIME_SOFT : 'transparent', paddingLeft: inserted ? 10 : 0, borderRadius: inserted ? 8 : 0 }}>
                    <span style={{ width: 30, fontWeight: 700, color: GREEN }}>{n as string}</span>
                    <span>{label as string}</span>
                    {n === '2' && <span className="ap-flag" style={{ marginLeft: 'auto', ...e(t, 67.48, { y: 0, scale: 0.6, easing: BACK, dur: 0.5 }) }}>Needs evidence</span>}
                    {n === '3' && (
                      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span className="kit-mono" style={{ fontSize: 22, color: MUTED }}>{t < 69.4 ? '4 slides' : '1 slide'}</span>
                        <span className="ap-ok" style={e(t, 69.2, { y: 0, scale: 0.6, easing: BACK, dur: 0.5 })}>Compressed</span>
                      </span>
                    )}
                    {inserted && <span className="ap-ok" style={{ marginLeft: 'auto', marginRight: 10 }}>Missing step added</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 6 — AI for the slides: a slide builds itself */}
      <Scene t={t} index={5} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 760 }}>
          <div className="kit-label" style={e(t, 76.0, { y: 14 })}>Produce the slides</div>
          <div className="kit-h2" style={e(t, 76.4, { y: 24 })}>
            Story first. <span className="kit-mark" style={markStyle(t, 79.44)}>Then slides.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 46 }}>
            <Diag t={t} ok at={81.2} size={32} text="Suggest layouts" />
            <Diag t={t} ok at={82.2} size={32} text="Generate slides + custom visuals" />
            <Diag t={t} ok at={84.68} size={32} text="Keep the theme consistent" />
            <Diag t={t} ok at={86.0} size={32} text="Handle quick rewrites" />
          </div>
          <div className="ap-ok" style={{ marginTop: 44, fontSize: 28, padding: '12px 26px', ...e(t, 88.96, { y: 12, scale: 0.8, easing: BACK }) }}>Manual formatting, off your plate</div>
        </div>
        {(() => {
          const grid = prog(t, 81.2 - LEAD, 0.6);
          const fill = prog(t, 82.48 - LEAD, 0.6);
          const theme = prog(t, 84.68 - LEAD, 0.8, IN_OUT);
          const head = t < 86.4 ? typed(t, 82.6, 'Q3 update', 0.6) : typed(t, 86.5, 'Fix onboarding to cut churn', 1.2);
          const accent = theme > 0.5 ? LIME : '#9AA4B2';
          return (
            <div style={{ width: 880 }}>
              <div className="ap-slide" style={{ width: 880, height: 495, padding: 40, ...e(t, 77.9, { y: 30, scale: 0.95 }) }}>
                <div style={{ height: 70, border: `2px dashed ${grid > 0 ? '#C9D7BB' : 'transparent'}`, opacity: grid, borderRadius: 10, display: 'flex', alignItems: 'center', padding: '0 18px' }}>
                  <span style={{ fontFamily: 'IBM Plex Serif', fontSize: 38, opacity: fill }}>{head}</span>
                  {t > 86.4 && t < 88.0 && <span style={{ width: 3, height: 36, background: INK, marginLeft: 4 }} />}
                </div>
                <div style={{ display: 'flex', gap: 30, marginTop: 26, height: 300 }}>
                  <div style={{ flex: 1, border: `2px dashed ${grid > 0 ? '#C9D7BB' : 'transparent'}`, opacity: grid, borderRadius: 10, padding: 22, display: 'flex', flexDirection: 'column', gap: 22 }}>
                    {[0.9, 0.7, 0.8, 0.55].map((w, i) => (
                      <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', opacity: prog(t, 82.6 + i * 0.12, 0.3) }}>
                        <div style={{ width: 12, height: 12, borderRadius: 6, background: accent }} />
                        <div className="ap-line" style={{ width: `${w * 100}%` }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ flex: 1, border: `2px dashed ${grid > 0 ? '#C9D7BB' : 'transparent'}`, opacity: grid, borderRadius: 10, padding: 22, display: 'flex', alignItems: 'flex-end', gap: 22 }}>
                    {[0.35, 0.55, 0.45, 0.85].map((h, i) => (
                      <div key={i} style={{ flex: 1, borderRadius: '8px 8px 0 0', background: i === 3 ? accent : theme > 0.5 ? LIME_SOFT : '#D5DAE1', height: `${h * 100 * prog(t, 83.36 - LEAD + i * 0.12, 0.6, BACK)}%` }} />
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 26 }}>
                {['#E07A5F', '#3D5A80', '#9AA4B2', '#F2CC8F', '#81B29A'].map((c, i) => (
                  <div key={i} className="ap-slide" style={{ width: 160, height: 90, borderRadius: 10, padding: 10, ...e(t, 84.2 + i * 0.06, { y: 14, dur: 0.4 }) }}>
                    <div style={{ height: 14, borderRadius: 4, background: theme > 0.4 + i * 0.1 ? LIME : c, width: '70%' }} />
                    <div className="ap-line" style={{ height: 8, marginTop: 12, width: '85%' }} />
                    <div className="ap-line" style={{ height: 8, marginTop: 8, width: '60%' }} />
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 7 — From story to slides: do the thinking in an AI chat */}
      <Scene t={t} index={6} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 740 }}>
          <div className="kit-label" style={e(t, 91.7, { y: 14 })}>From story to slides</div>
          <div className="kit-h2" style={e(t, 92.0, { y: 24 })}>
            For the thinking, <span className="kit-mark" style={markStyle(t, 93.44)}>work in an AI chat.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 46 }}>
            <Diag t={t} ok at={95.12} size={32} text="Develop the outline" />
            <Diag t={t} ok at={96.4} size={32} text="Test the logic" />
            <Diag t={t} ok at={97.6} size={32} text="Find what the audience needs" />
          </div>
        </div>
        <div className="kit-card kit-ui" style={{ width: 860, padding: 34, boxShadow: '0 18px 50px rgba(0,0,0,.07)', ...e(t, 92.6, { x: 40, y: 0 }) }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', ...e(t, 93.0, { y: 14, dur: 0.5 }) }}>
            <div style={{ background: '#F1F1EC', borderRadius: '22px 22px 6px 22px', padding: '18px 26px', fontSize: 26, maxWidth: 620, lineHeight: 1.4 }}>
              Here are my notes for the pricing review. The CFO will be in the room. Draft an outline.
            </div>
          </div>
          <div style={{ marginTop: 28, display: 'flex', gap: 18 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: LIME, flex: 'none', ...e(t, 94.4, { y: 0, scale: 0.5, easing: BACK }) }} />
            <div style={{ fontSize: 25, lineHeight: 1.5, color: '#333', flex: 1 }}>
              {[
                ['1. Margins are slipping on legacy plans', 95.12],
                ['2. Two options, with the trade-offs', 95.9],
                ['3. Recommendation and the ask', 96.6],
              ].map(([l, at]) => (
                <div key={l as string} style={{ minHeight: 38 }}>{typed(t, at as number, l as string, 0.7)}</div>
              ))}
              <div style={{ marginTop: 14, padding: '12px 18px', borderLeft: `5px solid ${LIME}`, background: '#F6F8F2', borderRadius: 8, ...e(t, 97.6, { y: 10, dur: 0.5 }) }}>
                The CFO will ask about payback. Add it to slide 2.
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 8 — Three ways to produce the slides, and the practical question */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={e(t, 100.3, { y: 14 })}>Producing the slides</div>
        <div className="kit-h2" style={e(t, 100.5, { y: 24 })}>
          A few <span className="kit-mark" style={markStyle(t, 102.08)}>options.</span>
        </div>
        <div style={{ display: 'flex', gap: 34, marginTop: 50 }}>
          {[
            ['Stay in the same tool', 'If your AI chat can generate a deck', 103.2, 'chat'],
            ['Built-in AI', 'Inside your presentation software', 106.16, 'app'],
            ['A dedicated tool', 'Turns an outline or source docs into slides', 109.6, 'docs'],
          ].map(([h, s, at, kind]) => (
            <div key={h as string} className="kit-card" style={{ flex: 1, padding: '34px 36px', ...e(t, at as number, { y: 30, dur: 0.6 }) }}>
              <div style={{ height: 96, display: 'flex', alignItems: 'center', gap: 14 }}>
                {kind === 'chat' && (
                  <>
                    <div style={{ width: 92, height: 66, borderRadius: '18px 18px 18px 4px', background: '#F1F1EC', border: `2px solid ${LINE}` }} />
                    <span style={{ fontSize: 34, color: GREEN }}>→</span>
                    <div className="ap-slide" style={{ width: 110, height: 62, borderRadius: 8, borderTop: `12px solid ${LIME}` }} />
                  </>
                )}
                {kind === 'app' && (
                  <div className="ap-slide" style={{ width: 200, height: 92, borderRadius: 10, display: 'flex' }}>
                    <div style={{ width: 46, background: '#F3F3EF', borderRight: `2px solid ${LINE}` }} />
                    <div style={{ flex: 1, position: 'relative' }}>
                      <span className="kit-tag" style={{ position: 'absolute', right: 8, top: 8, fontSize: 13 }}>✦ AI</span>
                    </div>
                  </div>
                )}
                {kind === 'docs' && (
                  <>
                    <FileIcon size={64} />
                    <FileIcon size={64} accent />
                    <span style={{ fontSize: 34, color: GREEN }}>→</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="ap-slide" style={{ width: 40, height: 56, borderRadius: 6, borderTop: `8px solid ${LIME}` }} />
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div className="kit-h3" style={{ marginTop: 22 }}>{h}</div>
              <div className="kit-body kit-muted" style={{ fontSize: 27, marginTop: 8 }}>{s}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'nowrap', ...e(t, 114.44, { y: 18 }) }}>
          <span className="kit-body" style={{ fontSize: 38 }}>Ask: where will you</span>
          {[
            ['edit', 116.72],
            ['share', 117.36],
            ['present', 117.92],
          ].map(([w, at]) => (
            <span key={w as string} className="kit-pill" style={{ fontSize: 34, background: t >= (at as number) - LEAD ? LIME_SOFT : '#fff', borderColor: t >= (at as number) - LEAD ? GREEN : LINE, ...e(t, at as number, { y: 0, scale: 0.7, easing: BACK, dur: 0.4 }) }}>
              {w as string}
            </span>
          ))}
          <span className="kit-body" style={{ fontSize: 38, ...e(t, 118.56, { y: 0 }) }}>the finished deck?</span>
        </div>
      </Scene>

      {/* 9 — A consistent workflow (intro; the pipeline arrives on "Five steps") */}
      <Scene t={t} index={8} padStyle={{ paddingTop: 220 }}>
        <div className="kit-label" style={e(t, 120.08, { y: 14 })}>A consistent workflow</div>
        <div className="kit-h1" style={e(t, 120.3, { y: 30, dur: 0.9 })}>
          The interfaces vary.
          <br />
          <span className="kit-mark" style={markStyle(t, 122.24)}>The workflow doesn't.</span>
        </div>
      </Scene>

      {/* 10 — Step 1: Set a target */}
      <Scene t={t} index={9} padStyle={stepPad}>
        <StepHead t={t} n={1} at={126.8} title="Set a target">
          <Q t={t} at={127.96}>Who's the audience?</Q>
          <Q t={t} at={129.2}>What decision are you driving?</Q>
          <Q t={t} at={131.36}>What's the one action you want?</Q>
        </StepHead>
        <div style={{ width: 760, height: 560, position: 'relative' }}>
          {[
            ['Audience', 280, 128.32, '#F4F4EF'],
            ['Decision', 190, 129.52, LIME_SOFT],
            ['One action', 92, 131.84, LIME],
          ].map(([label, r, at, bg]) => (
            <div key={label as string} style={{ position: 'absolute', left: 380 - (r as number), top: 280 - (r as number), width: (r as number) * 2, height: (r as number) * 2, borderRadius: '50%', background: bg as string, border: `3px solid ${label === 'One action' ? GREEN : '#D8DDCF'}`, ...e(t, at as number, { y: 0, scale: 0.6, easing: BACK, dur: 0.6 }) }}>
              <div className="kit-ui" style={{ position: 'absolute', top: label === 'One action' ? 'auto' : 26, bottom: label === 'One action' ? -46 : 'auto', left: -60, right: -60, textAlign: 'center', fontWeight: 700, fontSize: 26, color: GREEN }}>
                {label as string}
              </div>
            </div>
          ))}
          {(() => {
            const p = prog(t, 132.4, 0.5, Easing.in(Easing.quad));
            return (
              <svg width={760} height={560} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: p > 0 ? 1 : 0 }}>
                <g transform={`translate(${380 + 340 * (1 - p)}, ${280 - 240 * (1 - p)})`}>
                  <line x1={0} y1={0} x2={120} y2={-84} stroke={INK} strokeWidth={7} strokeLinecap="round" />
                  <path d="M120 -84 l26 -6 l-8 26 z" fill={RED} />
                  <circle cx={0} cy={0} r={8} fill={INK} />
                </g>
              </svg>
            );
          })()}
        </div>
      </Scene>

      {/* 11 — Step 2: Provide inputs */}
      <Scene t={t} index={10} padStyle={stepPad}>
        <StepHead t={t} n={2} at={135.08} title="Provide inputs">
          <Q t={t} at={136.4}>Notes, documents, constraints.</Q>
          <Q t={t} at={139.84}>What to include. What to leave out.</Q>
          <div className="kit-body kit-muted" style={{ fontSize: 30, ...e(t, 142.16, { y: 10 }) }}>
            Like any <span className="kit-mark" style={markStyle(t, 142.8)}>good prompt.</span>
          </div>
        </StepHead>
        <div style={{ width: 800 }}>
          <div className="kit-card" style={{ padding: 30, minHeight: 190, display: 'flex', gap: 24, alignItems: 'center', background: '#FAFAF7', ...e(t, 135.6, { y: 20 }) }}>
            {[
              ['Notes', 137.36],
              ['Documents', 138.2],
              ['Constraints', 138.72],
            ].map(([l, at]) => (
              <div key={l as string} className="kit-card kit-ui" style={{ flex: 1, padding: '22px 18px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 600, ...e(t, at as number, { y: -60, dur: 0.5, easing: BACK }) }}>
                <FileIcon size={40} accent={l === 'Constraints'} /> {l as string}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 24, marginTop: 24 }}>
            {[
              ['Include', ['Q3 numbers', 'Customer quotes', 'Board deadline'], 140.4, true],
              ['Leave out', ['Old pricing debate', 'Internal jargon'], 141.36, false],
            ].map(([h, items, at, ok]) => (
              <div key={h as string} className="kit-card" style={{ flex: 1, padding: '24px 28px', borderColor: ok ? '#CFE3BC' : '#F3CDBC', ...e(t, at as number, { y: 20, dur: 0.5 }) }}>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 26 }}>
                  {ok ? <Check size={30} /> : <Cross size={30} />} {h as string}
                </div>
                {(items as string[]).map((it, i) => (
                  <div key={it} className="kit-ui" style={{ fontSize: 24, color: '#444', marginTop: 12, textDecoration: ok ? 'none' : 'line-through', ...e(t, (at as number) + 0.3 + i * 0.15, { x: -10, y: 0, dur: 0.3 }) }}>
                    {it}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 12 — Step 3: Slide-by-slide outline, then stress-test it */}
      <Scene t={t} index={11} padStyle={stepPad}>
        <StepHead t={t} n={3} at={145.28} title="Get a slide-by-slide outline">
          <Q t={t} at={147.76}>A headline and intent for each slide.</Q>
          <Q t={t} at={150.48}>
            Then <span className="kit-mark" style={markStyle(t, 150.6)}>stress-test it.</span>
          </Q>
          <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
            {[
              ['CFO', 'cost-focused', 159.04],
              ['Head of Sales', 'protective of the team', 159.4],
            ].map(([who, note, at]) => (
              <div key={who as string} className="kit-card kit-ui" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 12, ...e(t, at as number, { y: 14, dur: 0.5 }) }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: LIME_SOFT, border: `2px solid ${GREEN}` }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 22 }}>{who as string}</div>
                  <div style={{ fontSize: 18, color: MUTED }}>{note as string}</div>
                </div>
              </div>
            ))}
          </div>
        </StepHead>
        <div className="kit-card kit-ui" style={{ width: 860, padding: '22px 30px', ...e(t, 145.5, { y: 20 }) }}>
          <div style={{ display: 'flex', fontSize: 19, fontWeight: 700, letterSpacing: '.1em', color: MUTED, textTransform: 'uppercase', padding: '6px 0 14px', borderBottom: `2px solid ${LINE}` }}>
            <span style={{ width: 50 }}>#</span>
            <span style={{ flex: 1.3, ...e(t, 147.76, { y: 0 }) }}>Headline</span>
            <span style={{ flex: 1, ...e(t, 148.56, { y: 0 }) }}>Intent</span>
          </div>
          {[
            ['Churn is up this quarter', 'Create urgency', 148.0, '', 0],
            ['Onboarding is the root cause', 'Show the evidence', 148.3, 'Evidence thin?', 152.08],
            ['The fix pays back in a year', 'Build confidence', 148.6, 'Objection: cost', 153.36],
            ['Approve the budget today', 'Drive the decision', 148.9, 'Skeptic: why now?', 155.44],
          ].map(([h, intent, at, flag, fat], i) => (
            <div key={h as string} style={{ borderBottom: i < 3 ? `1px solid ${LINE}` : 'none', padding: '16px 0', ...e(t, at as number, { x: -14, y: 0, dur: 0.4 }) }}>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: 26 }}>
                <span style={{ width: 50, fontWeight: 700, color: GREEN }}>{i + 1}</span>
                <span style={{ flex: 1.3, fontWeight: 600 }}>{h as string}</span>
                <span style={{ flex: 1, color: MUTED }}>{intent as string}</span>
              </div>
              {flag && (
                <div style={{ height: 50 * prog(t, (fat as number) - LEAD, 0.4, IN_OUT), overflow: 'hidden', paddingLeft: 50 }}>
                  <span className="ap-flag" style={{ marginTop: 10, ...e(t, fat as number, { y: 0, scale: 0.6, easing: BACK, dur: 0.5 }) }}>⚑ {flag as string}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Scene>

      {/* 13 — Step 4: Generate the slides */}
      <Scene t={t} index={12} padStyle={stepPad}>
        <StepHead t={t} n={4} at={161.92} title="Generate the slides">
          <Q t={t} at={163.6}>Once the outline holds up.</Q>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, ...e(t, 169.36, { y: 14 }) }}>
            <span className="kit-pill" style={{ fontSize: 26 }}>AI chat</span>
            <Arrow t={t} at={169.5} w={110} label="switch" />
            <span className="kit-pill" style={{ fontSize: 26, borderColor: GREEN, background: LIME_SOFT, ...e(t, 169.9, { y: 0, scale: 0.7, easing: BACK, dur: 0.4 }) }}>Deck tool</span>
          </div>
        </StepHead>
        <div style={{ width: 860 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {Array.from({ length: 6 }, (_, i) => {
              const lay = prog(t, 165.76 - LEAD + i * 0.06, 0.4);
              const vis = prog(t, 166.72 - LEAD + i * 0.06, 0.5, BACK);
              const fmt = prog(t, 167.36 - LEAD + i * 0.06, 0.4);
              return (
                <div key={i} className="ap-slide" style={{ height: 150, padding: 14, borderRadius: 12, ...e(t, 162.48 + i * 0.14, { y: 24, scale: 0.85, dur: 0.5, easing: BACK }) }}>
                  <div style={{ height: 14, width: '70%', borderRadius: 4, background: fmt > 0.5 ? GREEN : '#D8D8D2' }} />
                  <div style={{ display: 'flex', gap: 10, marginTop: 14, height: 90, opacity: 0.3 + 0.7 * lay }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[0.9, 0.7, 0.8].map((w, j) => (
                        <div key={j} className="ap-line" style={{ height: 8, width: `${w * 100}%` }} />
                      ))}
                    </div>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 6 }}>
                      {[0.4, 0.7, 0.55, 0.9].map((h, j) => (
                        <div key={j} style={{ flex: 1, height: `${h * 100 * vis}%`, background: j === 3 ? LIME : LIME_SOFT, borderRadius: '3px 3px 0 0' }} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 30 }}>
            {[
              ['Layouts', 165.76],
              ['Visuals', 166.72],
              ['Formatting', 167.36],
            ].map(([l, at]) => (
              <span key={l as string} className="ap-ok" style={{ fontSize: 26, padding: '10px 22px', ...e(t, at as number, { y: 0, scale: 0.6, easing: BACK, dur: 0.4 }) }}>✓ {l as string}</span>
            ))}
          </div>
        </div>
      </Scene>

      {/* 14 — Step 5: Finalize with accountability */}
      <Scene t={t} index={13} padStyle={stepPad}>
        <StepHead t={t} n={5} at={171.84} title="Finalize with accountability" />
        <div style={{ width: 780, position: 'relative' }}>
          <div className="kit-card" style={{ padding: '36px 44px', display: 'flex', flexDirection: 'column', gap: 30, ...e(t, 172.2, { y: 20 }) }}>
            <Diag t={t} ok at={174.08} text="Facts verified" />
            <Diag t={t} ok at={176.0} text="Tone fits the audience" />
            <Diag t={t} ok at={178.64} text="You own the message" />
          </div>
          {(() => {
            const p = prog(t, 180.0, 0.45, BACK);
            return (
              <div style={{ position: 'absolute', right: 30, bottom: -76, transform: `rotate(-10deg) scale(${2.2 - 1.2 * p})`, opacity: prog(t, 180.0, 0.2), border: `5px solid ${GREEN}`, borderRadius: 14, padding: '10px 24px', color: GREEN, background: 'rgba(255,255,255,.9)', fontFamily: 'Public Sans', fontWeight: 800, fontSize: 32, letterSpacing: '.12em' }}>
                OWNED BY YOU
              </div>
            );
          })()}
        </div>
      </Scene>

      {/* 15 — Bad output signals */}
      <Scene t={t} index={14} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 760 }}>
          <div className="kit-label" style={e(t, 181.6, { y: 14 })}>Watch for</div>
          <div className="kit-h2" style={e(t, 181.8, { y: 24 })}>
            Bad output <span className="kit-mark" style={markStyle(t, 182.48)}>signals</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 46 }}>
            <Diag t={t} at={184.56} size={32} text="Generic headlines" />
            <Diag t={t} at={186.24} size={32} text="Lots of buzzwords" />
            <Diag t={t} at={188.0} size={32} text="Everything is important" />
            <Diag t={t} at={190.56} size={32} text="Polished, but no clear ask" />
          </div>
        </div>
        {(() => {
          const loud = prog(t, 188.64 - LEAD, 0.4);
          const buzz = prog(t, 186.72 - LEAD, 0.4);
          const bw = (w: string) => (
            <span style={{ background: buzz > 0.5 ? RED_SOFT : 'transparent', color: buzz > 0.5 ? RED : 'inherit', borderRadius: 6, padding: '0 6px' }}>{w}</span>
          );
          return (
            <div className="ap-slide kit-ui" style={{ width: 880, height: 560, padding: '40px 48px', ...e(t, 182.8, { y: 30, scale: 0.95 }) }}>
              <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 40, lineHeight: 1.2, display: 'inline', backgroundImage: `linear-gradient(${RED}, ${RED})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 100%', backgroundSize: `${prog(t, 184.56 - LEAD, 0.6) * 100}% 4px` }}>
                Unlocking Synergies for Holistic Growth
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 34, fontSize: 27 }}>
                {[
                  <>{bw('Leverage')} our best-in-class capabilities</>,
                  <>Drive a {bw('paradigm shift')} in engagement</>,
                  <>Empower {bw('synergistic')} cross-functional alignment</>,
                  <>Optimize the {bw('end-to-end')} value chain</>,
                ].map((b, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'baseline', fontWeight: loud > 0.5 ? 800 : 400, color: loud > 0.5 ? '#000' : '#333' }}>
                    <span style={{ color: loud > 0.5 ? RED : GREEN, fontWeight: 800 }}>{loud > 0.5 ? '!!' : '•'}</span>
                    <span>{b}</span>
                  </div>
                ))}
              </div>
              <div style={{ position: 'absolute', left: 48, right: 48, bottom: 36, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 22px', borderRadius: 12, border: `2px dashed ${prog(t, 193.44, 0.3) > 0.5 ? RED : LINE}` }}>
                <span style={{ fontWeight: 700, fontSize: 24 }}>Next step:</span>
                <span style={{ fontSize: 24, color: MUTED }}>Thank you! Questions?</span>
                <span className="ap-flag" style={{ marginLeft: 'auto', ...e(t, 193.44, { y: 0, scale: 0.6, easing: BACK, dur: 0.5 }) }}>No clear ask</span>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 16 — The headline test: collapse to headlines, a spine appears */}
      <Scene t={t} index={15} padStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 720 }}>
          <div className="kit-label" style={e(t, 195.3, { y: 14 })}>A quick test</div>
          <div className="kit-h2" style={e(t, 195.5, { y: 24 })}>
            Read <span className="kit-mark" style={markStyle(t, 196.8)}>just the headlines.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 46 }}>
            <Diag t={t} ok at={198.56} size={32} text="Can you follow the argument?" />
            <Diag t={t} ok at={200.72} size={32} text="Do you know the decision?" />
          </div>
        </div>
        {(() => {
          const col = prog(t, 196.4 - LEAD, 0.9, IN_OUT);
          const spine = prog(t, 198.56 - LEAD, 1.2, IN_OUT);
          const H = ['Churn is up this quarter', 'Onboarding is the root cause', 'A fix pays back in a year', 'Two options, one clear winner', 'Decision: fund the onboarding fix'];
          const rowH = 140 - 56 * col;
          return (
            <div style={{ width: 880, position: 'relative', paddingLeft: 60 }}>
              <div style={{ position: 'absolute', left: 18, top: 30, width: 6, borderRadius: 3, background: LIME, height: (rowH + 14) * 4 * spine }} />
              {H.map((h, i) => {
                const last = i === 4;
                const lit = last ? prog(t, 200.72 - LEAD, 0.5) : 0;
                return (
                  <div key={h} style={{ position: 'relative', marginBottom: 14, ...e(t, 195.6 + i * 0.1, { x: 30, y: 0, dur: 0.5 }) }}>
                    <div style={{ position: 'absolute', left: -52, top: 18, width: 28, height: 28, borderRadius: '50%', background: spine > i / 4 ? LIME : '#fff', border: `3px solid ${spine > i / 4 ? GREEN : LINE}` }} />
                    <div className="ap-slide kit-ui" style={{ height: rowH, padding: '18px 26px', borderRadius: 12, background: lit > 0.5 ? LIME_SOFT : '#fff', borderColor: lit > 0.5 ? GREEN : LINE }}>
                      <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 30, fontWeight: lit > 0.5 ? 600 : 400 }}>{h}</div>
                      <div style={{ opacity: 1 - col, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="ap-line" style={{ height: 9, width: '80%' }} />
                        <div className="ap-line" style={{ height: 9, width: '55%' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </Scene>

      {/* 17 — The payoff: time moves from formatting to judgment */}
      <Scene t={t} index={16}>
        <div className="kit-label" style={e(t, 203.1, { y: 14 })}>The payoff</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 20 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="kit-card" style={{ padding: '30px 36px', ...e(t, 204.08, { y: 20 }) }}>
              <div className="kit-h3">Faster first draft</div>
              <div style={{ height: 14, borderRadius: 7, background: LINE, marginTop: 20, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${100 * prog(t, 204.3, 0.8, IN_OUT)}%`, background: LIME }} />
              </div>
            </div>
            <div className="kit-card" style={{ padding: '30px 36px', ...e(t, 205.6, { y: 20 }) }}>
              <div className="kit-h3">Less manual formatting</div>
              <div style={{ height: 14, borderRadius: 7, background: '#D8D8D2', marginTop: 20, width: `${100 - 70 * prog(t, 206.96, 0.9, IN_OUT)}%` }} />
            </div>
          </div>
          <Arrow t={t} at={207.7} w={140} label="reinvest" />
          <div style={{ flex: 1.15 }}>
            <div className="kit-h2" style={{ fontSize: 60, ...e(t, 208.0, { y: 24 }) }}>Use that time to</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30 }}>
              <Diag t={t} ok at={208.96} text="Sharpen the recommendation" />
              <Diag t={t} ok at={210.6} text="Prepare for the hard questions" />
            </div>
          </div>
        </div>
      </Scene>

      {/* 18 — Close */}
      <Scene t={t} index={17}>
        <div className="kit-label" style={e(t, 212.96, { y: 14 })}>Beat the presentation tax</div>
        <div className="kit-h1" style={{ fontSize: 92, ...e(t, 213.12, { dur: 0.9, y: 34 }) }}>The deck may be AI-assisted.</div>
        <div className="kit-h1" style={{ fontSize: 92, marginTop: 26, ...e(t, 215.2, { dur: 0.9, y: 34 }) }}>
          The judgment, and the consequences, <span className="kit-mark" style={markStyle(t, 217.88)}>remain yours.</span>
        </div>
      </Scene>

      <Pipeline t={t} />

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const AiPresentations: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_PRESENTATIONS_TITLE_FRAMES}>
      <TitleCardGreen label="AI FOR PRESENTATIONS" title="Beat the Presentation Tax" />
    </Sequence>
    <Sequence from={AI_PRESENTATIONS_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
