import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  AppWindow,
  Arrow,
  BACK,
  Check,
  Cross,
  FileIcon,
  GREEN,
  INK,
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
} from '../kit';

loadSerif();
loadSans();

// Create a presentation with Gemini — custom screenshot demo (Lead with AI), built with src/kit.
// Clock: t = VO seconds of audio/gemini-presentations.mp3 (Daan, eleven_v4, 325.5s). Every cue is the
// start of the word it names, from src/data/gemini-presentations.transcript.json. A 90-frame green
// title card opens the video; the VO and every scene start after it.
// Screenshots: gemini-presentations/images/*.jpg, all 1920x958.
//
//  #  scene                                 start
//  1  Two places                            0.00
//  2  One brief, a 10-slide deck            13.08
//  3  Slides welcome screen                 22.76
//  4  Ask Gemini panel                      36.24
//  5  @ Skills menu                         42.80
//  6  What a Skill holds                    47.76
//  7  Match presentation style              59.52
//  8  Pick the reference deck (Drive)       67.20
//  9  Skill for rules, reference for look   70.48
//  10 Paste the brief                       82.72
//  11 Gemini works through it               100.61
//  12 It may check in first                 113.76
//  13 The finished deck                     127.68
//  14 Slide 7: four stages, not five        149.65
//  15 A source is not a guarantee           160.24
//  16 The fix prompt                        167.20
//  17 Corrected matrix                      185.60
//  18 Add / image / Enhance this slide      195.48
//  19 Enhance preview + Replace             206.60
//  20 Part 2: Gemini web app                214.80
//  21 Paste + send                          218.60
//  22 Preview in the chat                   226.24
//  23 Make the pilot concrete               238.07
//  24 Export                                254.93
//  25 Slides / PDF / PPTX                   257.50
//  26 Open Slides                           264.70
//  27 Keep editing in Slides                266.80
//  28 Practical notes                       272.56
//  29 One final pass                        313.68

export const GEMINI_PRESENTATIONS_TITLE_FRAMES = 90;
export const GEMINI_PRESENTATIONS_DURATION_S = 327.0;
export const GEMINI_PRESENTATIONS_FRAMES =
  GEMINI_PRESENTATIONS_TITLE_FRAMES + Math.ceil(GEMINI_PRESENTATIONS_DURATION_S * 30);

const STARTS = [
  0, 13.08, 22.76, 36.24, 42.8, 47.76, 59.52, 67.2, 70.48, 82.72, 100.61, 113.76, 127.68, 149.65, 160.24, 167.2,
  185.6, 195.48, 206.6, 214.8, 218.6, 226.24, 238.07, 254.93, 257.5, 264.7, 266.8, 272.56, 313.68,
];
const LABELS = [
  'Two places', 'One brief, a 10-slide deck', 'Slides welcome screen', 'Ask Gemini panel', '@ Skills menu',
  'What a Skill holds', 'Match presentation style', 'Pick the reference deck', 'Skill vs reference deck',
  'Paste the brief', 'Gemini works through it', 'It may check in first', 'The finished deck',
  'Slide 7: four stages', 'A source is not a guarantee', 'The fix prompt', 'Corrected matrix',
  'Enhance this slide', 'Enhance preview + Replace', 'Part 2: Gemini web app', 'Paste + send',
  'Preview in the chat', 'Make the pilot concrete', 'Export', 'Slides / PDF / PPTX', 'Open Slides',
  'Keep editing in Slides', 'Practical notes', 'One final pass',
];
// For the browser preview page: [seconds on the video clock, label].
export const GEMINI_PRESENTATIONS_SCENES: [number, string][] = [
  [0, 'Title'],
  ...STARTS.map((s, i) => [Math.round((s + GEMINI_PRESENTATIONS_TITLE_FRAMES / 30) * 100) / 100, LABELS[i]] as [number, string]),
];

const Scene = makeScene(STARTS, 0.5);
const IMG_H = 958;
const shot = (n: string) => staticFile(`gemini-presentations/images/Gemini-Slides-${n}.jpg`);
const SLIDES = 'docs.google.com/presentation';
const WEB = 'gemini.google.com/app';

// ── small visual pieces ─────────────────────────────────────────────────────
const MiniSlide: React.FC<{ w: number; dark?: boolean; bars?: number; style?: React.CSSProperties; band?: boolean }> = ({ w, dark, bars = 3, style, band }) => (
  <div style={{ width: w, height: w * 0.5625, borderRadius: w * 0.04, background: dark ? '#141B26' : '#fff', border: `2px solid ${dark ? '#141B26' : LINE}`, boxSizing: 'border-box', padding: w * 0.08, display: 'flex', flexDirection: 'column', gap: w * 0.035, overflow: 'hidden', position: 'relative', ...style }}>
    <div style={{ width: '22%', height: w * 0.018, background: LIME, borderRadius: 4 }} />
    <div style={{ width: '70%', height: w * 0.05, background: dark ? '#fff' : INK, borderRadius: 4, opacity: 0.85 }} />
    {Array.from({ length: bars }).map((_, i) => (
      <div key={i} style={{ width: `${80 - i * 14}%`, height: w * 0.025, background: dark ? '#4A5568' : '#D9DDD2', borderRadius: 4 }} />
    ))}
    {band && <div style={{ position: 'absolute', left: 0, right: 0, bottom: w * 0.1, height: w * 0.12, background: LIME_SOFT }} />}
  </div>
);

const Callout: React.FC<{ style: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div className="kit-card kit-ui" style={{ position: 'absolute', padding: '22px 28px', boxShadow: '0 24px 60px rgba(20,40,10,.22)', zIndex: 5, ...style }}>{children}</div>
);

const LevelBars: React.FC<{ n: number; t: number; at: number }> = ({ n, t, at }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ height: 18, borderRadius: 6, background: i % 2 ? '#DCEFC9' : LIME_SOFT, width: `${55 + i * 9}%`, ...enter(t, at + i * 0.12, { x: -14, y: 0, dur: 0.4 }) }} />
    ))}
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-presentations.mp3')} />}

      {/* 1 — Two places */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Gemini · Presentations</div>
        <div className="kit-h2" style={enter(t, 0.3, { dur: 0.9, y: 30 })}>
          A full deck with Gemini, <span className="kit-mark" style={markStyle(t, 2.8)}>in two places.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 80 }}>
          <div className="kit-card kit-ui" style={{ width: 500, padding: '30px 34px', ...enter(t, 5.44, { y: 30, easing: BACK }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 46, height: 46, borderRadius: 10, background: '#F6B400', display: 'grid', placeItems: 'center' }}><div style={{ width: 26, height: 18, border: '3px solid #fff', borderRadius: 3 }} /></div>
              <div className="kit-h3">Google Slides</div>
            </div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 14 }}>Work directly in the deck</div>
          </div>
          <div className="kit-ui" style={{ fontSize: 30, color: MUTED, fontWeight: 600, ...enter(t, 7.0, { y: 0 }) }}>or</div>
          <div className="kit-card kit-ui" style={{ width: 500, padding: '30px 34px', ...enter(t, 9.04, { y: 30, easing: BACK }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <svg width="46" height="46" viewBox="0 0 24 24"><path d="M12 1c.6 5.6 5.4 10.4 11 11-5.6.6-10.4 5.4-11 11-.6-5.6-5.4-10.4-11-11 5.6-.6 10.4-5.4 11-11z" fill="#4C8DF6" /></svg>
              <div className="kit-h3">Gemini web app</div>
            </div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 14 }}>Paste a prompt, get a draft</div>
          </div>
          <div style={{ opacity: prog(t, 10.5, 0.15) }}><Arrow t={t} at={10.5} w={120} /></div>
          <div className="kit-pill" style={{ borderColor: GREEN, background: LIME_SOFT, ...enter(t, 11.84, { y: 0, scale: 0.7, easing: BACK }) }}>Open in Slides</div>
        </div>
      </Scene>

      {/* 2 — One brief, a 10-slide deck */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 14.48, { y: 14 })}>Part 1 · Google Slides</div>
        <div className="kit-h2" style={enter(t, 13.3, { dur: 0.9, y: 30 })}>
          A <span className="kit-mark" style={markStyle(t, 17.16)}>10-slide deck</span> for my leadership team.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 70 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 200px)', gap: 22 }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ position: 'relative', ...enter(t, 17.2 + i * 0.1, { y: 20, scale: 0.8, dur: 0.5, easing: BACK }) }}>
                <MiniSlide w={200} band={i === 9} bars={i % 3 + 1} style={{ borderColor: t > 21.2 ? LIME : LINE }} />
                <div className="kit-ui" style={{ position: 'absolute', left: 10, bottom: 6, fontSize: 14, color: MUTED }}>{i + 1}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="kit-pill" style={enter(t, 18.88, { x: 30, y: 0 })}>Leadership team</div>
            <div className="kit-pill" style={{ borderColor: GREEN, ...enter(t, 21.2, { x: 30, y: 0, easing: BACK }) }}><Check size={30} /> On brand</div>
          </div>
        </div>
      </Scene>

      {/* 3 — Slides welcome screen */}
      <Scene t={t} index={2} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={22.76} src={shot('01-Start')} title={SLIDES}
          cam={[{ at: 22.76, x: 960, y: 528, s: 1.12, dur: 0.01 }, { at: 25.3, x: 870, y: 560, s: 1.35, dur: 1.2 }, { at: 32.4, x: 1300, y: 420, s: 1.25, dur: 0.9 }]}
          cursor={[{ at: 25.0, x: 1100, y: 760 }, { at: 26.6, x: 570, y: 450, dur: 0.7 }, { at: 30.6, x: 946, y: 668, click: true, dur: 0.8 }, { at: 32.5, x: 1638, y: 132, click: true, dur: 0.8 }]}
          rings={[
            { at: 27.2, until: 30.2, x: 480, y: 350, w: 182, h: 202 },
            { at: 31.4, until: 32.6, x: 866, y: 588, w: 162, h: 160 },
            { at: 33.36, x: 1618, y: 114, w: 40, h: 38 },
          ]}
          steps={[{ at: 27.2, text: 'Presentation: generate a full deck' }, { at: 31.36, text: 'Or a blank slide' }, { at: 32.88, text: 'Ask Gemini' }]}
        />
      </Scene>

      {/* 4 — Ask Gemini panel */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={36.24} src={shot('02-Ask-Gemini')} title={SLIDES}
          cam={[{ at: 37.2, x: 1500, y: 640, s: 1.6, dur: 1.2 }]}
          rings={[{ at: 38.08, x: 1552, y: 640, w: 340, h: 260, spot: true }]}
          steps={[{ at: 38.08, text: 'Guide Gemini before you prompt' }]}
        />
      </Scene>

      {/* 5 — @ Skills menu */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={36.24} src={shot('03-Skills')} title={SLIDES}
          cam={[{ at: 42.8, x: 1500, y: 640, s: 1.6, dur: 0.01 }, { at: 43.3, x: 1640, y: 700, s: 2.3, dur: 1.0 }]}
          cursor={[{ at: 44.6, x: 1640, y: 880 }, { at: 45.2, x: 1572, y: 836, click: true, dur: 0.6 }, { at: 46.4, x: 1660, y: 612, click: true, dur: 0.7 }]}
          rings={[{ at: 45.84, until: 46.6, x: 1560, y: 822, w: 30, h: 28 }, { at: 46.2, x: 1560, y: 572, w: 312, h: 76, spot: true }]}
          steps={[{ at: 45.84, text: 'Type @' }, { at: 46.8, text: 'Select your presentation Skill' }]}
        />
      </Scene>

      {/* 6 — What a Skill holds */}
      <Scene t={t} index={5}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <div style={{ width: 760, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 47.9, { y: 14 })}>Skills</div>
            <div className="kit-h2" style={enter(t, 48.0, { dur: 0.8, y: 30 })}>
              A Skill gives Gemini <span className="kit-mark" style={markStyle(t, 49.2)}>reusable instructions.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 34, ...enter(t, 51.2, { y: 14 }) }}>Write the rules once. Use them in every deck.</p>
          </div>
          <div className="kit-card kit-ui" style={{ width: 680, padding: '30px 34px', borderColor: GREEN, ...enter(t, 48.4, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="kit-mono" style={{ fontSize: 30, color: GREEN, fontWeight: 600 }}>@</span>
              <FileIcon size={34} accent />
              <div style={{ fontSize: 30, fontWeight: 600 }}>Leadership deck</div>
              <span className="kit-tag" style={{ marginLeft: 'auto', fontSize: 14 }}>Skill</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 30 }}>
              {[
                ['Use our approved terminology', 53.84],
                ['Keep headlines short', 55.52],
                ['End with a clear decision', 57.6],
              ].map(([w, at]) => (
                <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, ...enter(t, at as number, { x: -24, y: 0 }) }}>
                  <Check size={34} /> {w as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 7 — Match presentation style */}
      <Scene t={t} index={6} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={59.52} src={shot('04-Match-style')} title={SLIDES}
          cam={[{ at: 60.4, x: 1660, y: 760, s: 2.2, dur: 1.2 }]}
          cursor={[{ at: 61.0, x: 1760, y: 640 }, { at: 62.6, x: 1641, y: 873, click: true, dur: 0.8 }, { at: 65.0, x: 1712, y: 836, click: true, dur: 0.8 }]}
          rings={[{ at: 63.44, until: 65.6, x: 1628, y: 795, w: 214, h: 63 }, { at: 65.84, x: 1640, y: 822, w: 190, h: 30, spot: true }]}
          steps={[{ at: 63.44, text: 'Match presentation style' }, { at: 65.84, text: 'Add from Drive' }]}
        />
      </Scene>

      {/* 8 — Pick the reference deck */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={59.52} src={shot('05-Drive-reference')} title={SLIDES}
          cam={[{ at: 67.2, x: 700, y: 330, s: 1.5, dur: 0.01 }]}
          cursor={[{ at: 67.4, x: 900, y: 500 }, { at: 67.6, x: 410, y: 240, click: true, dur: 0.8 }]}
          rings={[{ at: 68.4, x: 315, y: 155, w: 175, h: 172, spot: true }]}
          steps={[{ at: 67.48, text: 'Select an existing company deck' }]}
        />
      </Scene>

      {/* 9 — Skill for rules, reference for look */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 70.6, { y: 14 })}>Keep it on brand</div>
        <div className="kit-h2" style={enter(t, 70.7, { dur: 0.8, y: 30 })}>
          <span className="kit-mark" style={markStyle(t, 75.36)}>Skill for the rules.</span>{' '}
          <span className="kit-mark" style={markStyle(t, 78.48)}>Reference for the look.</span>
        </div>
        <div style={{ display: 'flex', gap: 50, marginTop: 64 }}>
          <div className="kit-card kit-ui" style={{ width: 820, padding: '30px 34px', borderColor: t >= 75.36 && t < 78.4 ? GREEN : LINE, ...enter(t, 75.36, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <FileIcon size={36} accent /> <div className="kit-h3">Skill</div>
            </div>
            <div style={{ fontSize: 28, color: MUTED, marginTop: 8 }}>Captures the rules we want to reuse</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 26 }}>
              {['Terminology', 'Headline length', 'How every deck ends'].map((w, i) => (
                <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, ...enter(t, 76.48 + i * 0.3, { x: -20, y: 0 }) }}><Check size={28} /> {w}</div>
              ))}
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ width: 820, padding: '30px 34px', borderColor: t >= 78.48 ? GREEN : LINE, ...enter(t, 70.96, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <MiniSlide w={56} bars={1} /> <div className="kit-h3">Reference deck</div>
            </div>
            <div style={{ fontSize: 28, color: MUTED, marginTop: 8 }}>Shows how our brand looks on the page</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 26 }}>
              <div style={{ display: 'flex', gap: 8, ...enter(t, 72.76, { y: 16, easing: BACK }) }}>
                {[LIME, GREEN, INK, '#F4F5F1'].map((c) => <div key={c} style={{ width: 40, height: 40, borderRadius: 10, background: c, border: `2px solid ${LINE}` }} />)}
              </div>
              <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 52, lineHeight: 1, ...enter(t, 73.24, { y: 16, easing: BACK }) }}>Aa</div>
              <div style={{ display: 'grid', gridTemplateColumns: '40px 40px', gap: 6, ...enter(t, 74.16, { y: 16, easing: BACK }) }}>
                {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: i === 0 ? 40 : 17, gridRow: i === 0 ? 'span 2' : undefined, background: i === 0 ? LIME_SOFT : '#E9EBE4', borderRadius: 4 }} />)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20, fontSize: 20, color: MUTED }}>
              <span style={enter(t, 72.76, { y: 0 })}>Colors</span>·<span style={enter(t, 73.24, { y: 0 })}>Typography</span>·<span style={enter(t, 74.16, { y: 0 })}>Layouts</span>
            </div>
          </div>
        </div>
      </Scene>

      {/* 10 — Paste the brief */}
      <Scene t={t} index={9} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={82.72} src={shot('06-Slides-brief')} title={SLIDES} left={80} top={190} width={1000}
          cam={[{ at: 83.2, x: 1700, y: 760, s: 2.2, dur: 1.2 }]}
          rings={[{ at: 83.84, x: 1552, y: 687, w: 330, h: 168 }]}
        />
        <div style={{ position: 'absolute', left: 1140, top: 150, width: 700 }}>
          <div className="kit-label" style={enter(t, 83.4, { y: 14 })}>The brief</div>
          <div className="kit-card kit-ui" style={{ padding: '26px 30px', fontSize: 24, lineHeight: 1.5, background: '#FBFBF8', ...enter(t, 83.84, { y: 24 }) }}>
            Create a <span className="kit-mark" style={markStyle(t, 85.72)}>10-slide presentation for my leadership team</span>. Use the third edition of the{' '}
            <span className="kit-mark" style={markStyle(t, 87.12)}>Lead with AI Fluency Matrix</span> to explain why AI fluency matters and how we can use the matrix to understand where our teams are today.
            <br />
            Include a slide called <span className="kit-mark" style={markStyle(t, 90.64)}>“Three execution gaps that can stall an AI strategy.”</span> Cover strategy without the skills to execute it, tool rollouts without changes in how people work, and governance without the fluency to apply it.
            <br />
            Keep each slide focused on one idea. End by asking the leadership team to <span className="kit-mark" style={markStyle(t, 96.0)}>approve a pilot to assess AI fluency in one team.</span>
          </div>
        </div>
      </Scene>

      {/* 11 — Gemini works through it */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={100.61} src={shot('07-Planning')} title={SLIDES}
          cam={[{ at: 101.4, x: 1640, y: 380, s: 2.1, dur: 1.2 }]}
          rings={[
            { at: 104.84, until: 106.9, x: 1552, y: 292, w: 338, h: 218 },
            { at: 107.04, until: 108.2, x: 1560, y: 388, w: 300, h: 26 },
            { at: 108.32, until: 109.9, x: 1560, y: 417, w: 300, h: 26 },
            { at: 110.08, until: 111.7, x: 1560, y: 446, w: 300, h: 26 },
            { at: 111.84, x: 1560, y: 475, w: 300, h: 26 },
          ]}
          steps={[{ at: 101.76, text: 'Send the brief' }, { at: 107.04, text: 'Plans the narrative' }, { at: 108.32, text: 'Applies the reference style' }, { at: 110.08, text: 'Generates the slides' }, { at: 111.84, text: 'Reviews the layout' }]}
        />
      </Scene>

      {/* 12 — It may check in first */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 113.9, { y: 14 })}>Depends on your version</div>
        <div className="kit-h2" style={enter(t, 114.0, { dur: 0.8, y: 30 })}>Gemini may check in first.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 64 }}>
          <div className="kit-pill" style={{ fontSize: 30, ...enter(t, 114.48, { x: -20, y: 0 }) }}><Spark size={30} /> Your prompt</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {[
              ['Asks follow-up questions', 118.0, false],
              ['Gives you an outline to approve', 120.4, false],
              ['Goes straight to the deck', 124.48, true],
            ].map(([w, at, mine]) => (
              <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ opacity: prog(t, (at as number) - 0.5, 0.15) }}><Arrow t={t} at={(at as number) - 0.5} w={140} dashed={!mine} /></div>
                <div className="kit-pill" style={{ fontSize: 30, borderColor: mine && t >= 124.48 ? GREEN : LINE, background: mine && t >= 124.48 ? LIME_SOFT : '#fff', ...enter(t, at as number, { x: -20, y: 0 }) }}>
                  {w as string}
                </div>
                {mine && <span className="kit-tag" style={enter(t, 123.68, { y: 0, scale: 0.6, easing: BACK })}>In my case</span>}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 13 — The finished deck */}
      <Scene t={t} index={12} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={127.68} src={shot('08-Native-deck')} title={SLIDES}
          cam={[{ at: 136.9, x: 790, y: 330, s: 1.45, dur: 1.0 }, { at: 144.0, x: 960, y: 479, s: 1, dur: 1.2 }]}
          cursor={[{ at: 137.6, x: 900, y: 700 }, { at: 138.0, x: 420, y: 300, dur: 0.7 }, { at: 140.0, x: 1000, y: 260, dur: 0.6 }, { at: 140.9, x: 1000, y: 400, dur: 0.5 }]}
          rings={[
            { at: 128.6, until: 131.4, x: 30, y: 90, w: 150, h: 800 },
            { at: 131.84, until: 136.6, x: 214, y: 140, w: 1216, h: 688, spot: true },
            { at: 138.64, until: 140.3, x: 255, y: 258, w: 340, h: 88 },
            { at: 140.56, until: 141.2, x: 648, y: 210, w: 722, h: 98 },
            { at: 141.32, until: 143.6, x: 648, y: 342, w: 722, h: 112 },
            { at: 146.24, x: 214, y: 140, w: 1216, h: 688 },
          ]}
          steps={[{ at: 128.4, text: 'A complete 10-slide deck' }, { at: 131.84, text: 'Reference style picked up' }, { at: 137.28, text: 'Everything is editable' }, { at: 146.24, text: 'First: check it against the source' }]}
        />
      </Scene>

      {/* 14 — Slide 7: four stages, not five */}
      <Scene t={t} index={13} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={127.68} src={shot('09a-Source-error')} title={SLIDES}
          cam={[{ at: 152.3, x: 822, y: 520, s: 1.45, dur: 1.0 }]}
          cursor={[{ at: 149.9, x: 700, y: 520 }, { at: 150.5, x: 105, y: 572, click: true, dur: 0.8 }]}
          rings={[{ at: 151.44, until: 152.4, x: 37, y: 532, w: 140, h: 80 }, { at: 153.96, x: 274, y: 425, w: 252, h: 245, spot: true }]}
        />
        <Callout style={{ right: 120, top: 560, width: 520, ...enter(t, 155.2, { y: 24, easing: BACK }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600 }}><Cross size={36} /> Gemini’s slide: 4 stages</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, marginTop: 18, ...enter(t, 158.32, { x: -16, y: 0 }) }}><Check size={36} /> The article: 5 levels</div>
        </Callout>
      </Scene>

      {/* 15 — A source is not a guarantee */}
      <Scene t={t} index={14}>
        <div className="kit-label" style={enter(t, 160.4, { y: 14 })}>A good reminder</div>
        <div className="kit-h2" style={enter(t, 160.5, { dur: 0.8, y: 30 })}>
          A source <span className="kit-mark" style={markStyle(t, 162.88)}>doesn’t guarantee accuracy.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 70 }}>
          <div className="kit-card kit-ui" style={{ width: 460, padding: '26px 30px', ...enter(t, 161.6, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 600 }}><FileIcon size={32} accent /> Source article</div>
            <div style={{ fontSize: 22, color: MUTED, marginTop: 6 }}>AI Fluency Matrix · 5 levels</div>
            <LevelBars n={5} t={t} at={161.9} />
          </div>
          <div style={{ opacity: prog(t, 163.3, 0.15) }}><Arrow t={t} at={163.3} w={200} label="Gemini" /></div>
          <div className="kit-card kit-ui" style={{ width: 460, padding: '26px 30px', borderColor: RED, ...enter(t, 164.24, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 600 }}><MiniSlide w={44} bars={0} /> Slide 7</div>
            <div style={{ fontSize: 22, color: MUTED, marginTop: 6 }}>4 stages</div>
            <LevelBars n={4} t={t} at={164.5} />
          </div>
          <div style={enter(t, 165.52, { scale: 0.4, y: 0, easing: BACK })}><Cross size={64} /></div>
        </div>
      </Scene>

      {/* 16 — The fix prompt */}
      <Scene t={t} index={15} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={167.2} src={shot('09b-Revision-request')} title={SLIDES} left={80} top={190} width={1000}
          cam={[{ at: 167.2, x: 1700, y: 200, s: 2.4, dur: 0.01 }, { at: 176.0, x: 1700, y: 380, s: 2.4, dur: 1.0 }]}
          rings={[{ at: 168.0, until: 175.6, x: 1672, y: 112, w: 218, h: 98 }, { at: 176.24, x: 1560, y: 416, w: 300, h: 26, spot: true }]}
        />
        <div style={{ position: 'absolute', left: 1140, top: 150, width: 700 }}>
          <div className="kit-label" style={enter(t, 167.6, { y: 14 })}>One prompt, two changes</div>
          <div className="kit-card kit-ui" style={{ padding: '24px 30px', ...enter(t, 168.64, { y: 24 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, ...enter(t, 173.12, { x: -16, y: 0 }) }}>
              <span className="kit-tag">1</span> Cut body text by about 20%
            </div>
            <div style={{ fontSize: 22, color: MUTED, margin: '6px 0 0 52px', ...enter(t, 174.4, { y: 0 }) }}>Slides 1–9 · keep the evidence, design and final slide</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, marginTop: 26, ...enter(t, 176.24, { x: -16, y: 0 }) }}>
              <span className="kit-tag">2</span> Slide 7: the five levels
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16, marginLeft: 52 }}>
              {[
                ['0', 'Avoiding', 180.12],
                ['1', 'Chatting', 180.88],
                ['2', 'Collaborating', 181.68],
                ['3', 'Integrating', 182.8],
                ['4', 'Transforming', 184.16],
              ].map(([n, w, at]) => (
                <div key={w as string} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, padding: '6px 14px', borderRadius: 10, background: LIME_SOFT, ...enter(t, at as number, { x: -20, y: 0, easing: BACK }) }}>
                  <span style={{ color: GREEN, fontWeight: 700, width: 92 }}>Level {n as string}</span> {w as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 17 — Corrected matrix */}
      <Scene t={t} index={16} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={167.2} src={shot('09c-Corrected-matrix')} title={SLIDES}
          cam={[{ at: 185.6, x: 1700, y: 380, s: 2.0, dur: 0.01 }, { at: 189.9, x: 822, y: 520, s: 1.45, dur: 1.1 }]}
          rings={[{ at: 186.24, until: 189.6, x: 1552, y: 292, w: 338, h: 200 }, { at: 191.56, until: 193.6, x: 274, y: 402, w: 284, h: 292, spot: true }, { at: 193.84, x: 558, y: 402, w: 812, h: 292 }]}
          steps={[{ at: 186.24, text: 'Changes made in the deck' }, { at: 191.56, text: 'Five levels, corrected' }, { at: 193.84, text: 'Tighter supporting text' }]}
        />
      </Scene>

      {/* 18 — Add / image / Enhance this slide */}
      <Scene t={t} index={17} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={195.48} src={shot('08-Native-deck')} title={SLIDES}
          cam={[{ at: 196.0, x: 1300, y: 330, s: 1.6, dur: 1.0 }, { at: 202.6, x: 820, y: 700, s: 1.5, dur: 1.0 }]}
          cursor={[{ at: 196.4, x: 1200, y: 500 }, { at: 196.7, x: 1484, y: 278, dur: 0.6 }, { at: 198.3, x: 1484, y: 335, dur: 0.5 }, { at: 199.8, x: 1200, y: 520, dur: 0.7 }, { at: 203.9, x: 800, y: 887, click: true, dur: 0.9 }]}
          rings={[
            { at: 197.36, until: 198.4, x: 1455, y: 262, w: 58, h: 50 },
            { at: 198.52, until: 199.8, x: 1455, y: 318, w: 58, h: 50 },
            { at: 199.92, until: 202.2, x: 214, y: 140, w: 1216, h: 688 },
            { at: 204.96, x: 728, y: 872, w: 190, h: 30, spot: true },
          ]}
          steps={[{ at: 197.36, text: 'Add a new slide' }, { at: 198.52, text: 'Generate an image' }, { at: 199.92, text: 'Improve one slide' }, { at: 204.96, text: 'Enhance this slide' }]}
        />
      </Scene>

      {/* 19 — Enhance preview + Replace */}
      <Scene t={t} index={18} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={195.48} src={shot('16-Enhance-preview')} title={SLIDES}
          cam={[{ at: 211.2, x: 1100, y: 760, s: 1.7, dur: 1.0 }]}
          cursor={[{ at: 210.6, x: 900, y: 500 }, { at: 212.2, x: 1293, y: 852, click: true, dur: 0.8 }]}
          rings={[{ at: 208.0, until: 211.0, x: 212, y: 140, w: 1218, h: 745 }, { at: 212.4, x: 1255, y: 837, w: 77, h: 31, spot: true }]}
          steps={[{ at: 208.0, text: 'A redesigned version' }, { at: 210.0, text: 'Review the preview' }, { at: 213.04, text: 'Replace' }]}
        />
      </Scene>

      {/* 20 — Part 2: Gemini web app */}
      <Scene t={t} index={19}>
        <div className="kit-label" style={enter(t, 214.9, { y: 14 })}>Part 2 · Gemini web app</div>
        <div className="kit-h1" style={enter(t, 215.0, { dur: 0.9, y: 34 })}>
          Same brief. <span className="kit-mark" style={markStyle(t, 216.64)}>Gemini web app.</span>
        </div>
      </Scene>

      {/* 21 — Paste + send */}
      <Scene t={t} index={20} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={218.6} src={shot('10-Web-prompt')} title={WEB}
          cam={[{ at: 218.6, x: 960, y: 528, s: 1.12, dur: 0.01 }, { at: 219.2, x: 880, y: 530, s: 1.7, dur: 1.0 }]}
          cursor={[{ at: 219.6, x: 1000, y: 760 }, { at: 220.3, x: 1110, y: 606, click: true, dur: 0.8 }]}
          rings={[{ at: 219.68, until: 221.4, x: 610, y: 438, w: 526, h: 192 }]}
          steps={[{ at: 219.68, text: 'Paste the same brief' }, { at: 221.2, text: 'Send' }]}
        />
        <Callout style={{ right: 140, top: 660, display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, ...enter(t, 223.28, { y: 20, easing: BACK }) }}>
          <Check size={36} /> No need to pick Canvas or a tool first
        </Callout>
      </Scene>

      {/* 22 — Preview in the chat */}
      <Scene t={t} index={21} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={226.24} src={shot('11-Web-preview')} title={WEB}
          cam={[{ at: 226.8, x: 980, y: 560, s: 1.35, dur: 1.0 }]}
          cursor={[{ at: 230.6, x: 1000, y: 700 }, { at: 231.0, x: 692, y: 405, click: true, dur: 0.7 }, { at: 232.0, x: 692, y: 405, click: true, dur: 0.2 }, { at: 233.8, x: 900, y: 885, dur: 0.7 }]}
          rings={[{ at: 228.8, until: 231.2, x: 558, y: 318, w: 852, h: 540 }, { at: 231.64, until: 233.2, x: 614, y: 388, w: 104, h: 34 }, { at: 234.48, x: 688, y: 860, w: 592, h: 54, spot: true }]}
          steps={[{ at: 228.8, text: 'Preview the deck in the chat' }, { at: 231.64, text: 'Move through the slides' }, { at: 234.48, text: 'Ask for revisions' }]}
        />
      </Scene>

      {/* 23 — Make the pilot concrete */}
      <Scene t={t} index={22} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={226.24} src={shot('13-Refine-pilot')} title={WEB}
          cam={[{ at: 238.07, x: 980, y: 560, s: 1.35, dur: 0.01 }, { at: 238.6, x: 1066, y: 160, s: 2.0, dur: 1.1 }, { at: 246.6, x: 975, y: 278, s: 1.9, dur: 1.0 }]}
          rings={[{ at: 239.44, until: 246.4, x: 840, y: 87, w: 453, h: 96 }, { at: 247.64, x: 665, y: 236, w: 620, h: 84, spot: true }]}
          steps={[{ at: 240.48, text: 'Make the pilot more concrete' }, { at: 247.64, text: 'Gemini updates the deck' }]}
        />
        <div style={{ position: 'absolute', right: 140, top: 640, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-end', zIndex: 5 }}>
          {[
            ['What we’d assess', 243.12, 250.48],
            ['What we bring back', 244.6, 252.08],
          ].map(([w, at, hit]) => (
            <div key={w as string} className="kit-pill" style={{ boxShadow: '0 16px 40px rgba(20,40,10,.18)', borderColor: t >= (hit as number) ? GREEN : LINE, ...enter(t, at as number, { x: 30, y: 0, easing: BACK }) }}>
              {t >= (hit as number) ? <Check size={30} /> : null} {w as string}
            </div>
          ))}
        </div>
      </Scene>

      {/* 24 — Export */}
      <Scene t={t} index={23} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={254.93} src={shot('11-Web-preview')} title={WEB}
          cam={[{ at: 255.0, x: 1150, y: 430, s: 2.0, dur: 1.0 }]}
          cursor={[{ at: 255.4, x: 1000, y: 600 }, { at: 256.1, x: 1239, y: 348, click: true, dur: 0.8 }]}
          rings={[{ at: 256.88, x: 1185, y: 333, w: 112, h: 30 }]}
          steps={[{ at: 256.88, text: 'Export' }]}
        />
      </Scene>

      {/* 25 — Slides / PDF / PPTX */}
      <Scene t={t} index={24} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={254.93} src={shot('12-Export-options')} title={WEB}
          cam={[{ at: 257.5, x: 1150, y: 430, s: 2.0, dur: 0.01 }]}
          cursor={[{ at: 257.5, x: 1239, y: 352 }, { at: 263.2, x: 1243, y: 396, click: true, dur: 0.8 }]}
          rings={[
            { at: 259.12, until: 260.1, x: 1192, y: 380, w: 106, h: 112 },
            { at: 260.28, until: 260.8, x: 1196, y: 384, w: 96, h: 26 },
            { at: 260.88, until: 261.9, x: 1196, y: 420, w: 96, h: 26 },
            { at: 262.08, until: 263.4, x: 1196, y: 456, w: 96, h: 26 },
            { at: 264.0, x: 1196, y: 384, w: 96, h: 26, spot: true },
          ]}
          steps={[{ at: 257.5, text: 'Export' }, { at: 259.12, text: 'Slides, PDF or PPTX' }, { at: 264.0, text: 'Choose Slides' }]}
        />
      </Scene>

      {/* 26 — Open Slides */}
      <Scene t={t} index={25} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={254.93} src={shot('14-Open-Slides')} title={WEB}
          cam={[{ at: 264.7, x: 1600, y: 200, s: 2.0, dur: 0.01 }]}
          cursor={[{ at: 264.7, x: 1300, y: 300 }, { at: 264.9, x: 1808, y: 47, click: true, dur: 0.75 }]}
          rings={[{ at: 264.9, x: 1590, y: 27, w: 308, h: 41 }]}
          steps={[{ at: 265.6, text: 'Open Slides' }]}
        />
      </Scene>

      {/* 27 — Keep editing in Slides */}
      <Scene t={t} index={26} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={266.8} src={shot('15-Exported-deck')} title={SLIDES}
          cursor={[{ at: 267.4, x: 900, y: 600 }, { at: 268.0, x: 1481, y: 30, dur: 0.6 }, { at: 268.9, x: 1765, y: 30, dur: 0.6 }]}
          rings={[{ at: 266.96, until: 268.0, x: 214, y: 140, w: 1216, h: 686 }, { at: 268.24, until: 269.2, x: 1462, y: 8, w: 40, h: 38 }, { at: 269.28, x: 1712, y: 8, w: 104, h: 38 }]}
          steps={[{ at: 266.96, text: 'Keep editing' }, { at: 268.24, text: 'Add comments' }, { at: 269.28, text: 'Collaborate in Google Slides' }]}
        />
      </Scene>

      {/* 28 — Practical notes */}
      <Scene t={t} index={27}>
        <div className="kit-label" style={enter(t, 272.6, { y: 14 })}>Practical notes</div>
        <div className="kit-h2" style={enter(t, 272.7, { dur: 0.8, y: 30 })}>A few things to keep in mind.</div>
        <div style={{ display: 'flex', gap: 36, marginTop: 56 }}>
          {[
            { n: '1', title: 'Availability varies', at: 274.88, end: 287.9, lines: [['Slides: depends on your Google plan', 279.6], ['Web app: more broadly available', 282.64], ['Check what your account supports', 285.44]] },
            { n: '2', title: 'Brand consistency', at: 288.0, end: 302.4, lines: [['A strong reference deck', 291.68], ['Skills for recurring rules', 294.08], ['Less formatting and rewriting', 299.12]] },
            { n: '3', title: 'Check the sources', at: 302.48, end: 999, lines: [['Review against the originals', 304.08], ['Good design can hide a wrong fact', 308.8]] },
          ].map((c) => {
            const on = t >= c.at && t < c.end;
            return (
              <div key={c.n} className="kit-card kit-ui" style={{ width: 556, padding: '28px 32px', borderColor: on ? GREEN : LINE, background: on ? '#FAFDF6' : '#fff', opacity: t >= c.end ? 0.55 : 1, ...enter(t, c.at, { y: 30 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: on ? LIME : '#ECEDE8', color: on ? '#fff' : INK, display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 700 }}>{c.n}</div>
                  <div className="kit-h3" style={{ fontSize: 36 }}>{c.title}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26 }}>
                  {c.lines.map(([w, at]) => (
                    <div key={w as string} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, fontSize: 25, lineHeight: 1.35, ...enter(t, at as number, { x: -16, y: 0 }) }}>
                      <Check size={26} /> <span>{w as string}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 29 — One final pass */}
      <Scene t={t} index={28} padStyle={{ opacity: 1 - prog(t, 325.9, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 313.8, { y: 14 })}>Before you share</div>
        <div className="kit-h1" style={enter(t, 313.9, { dur: 0.9, y: 34 })}>
          One <span className="kit-mark" style={markStyle(t, 315.84)}>final pass.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 60 }}>
          {[
            ['The information is accurate', 318.4],
            ['The design follows our brand', 319.68],
            ['The last slide makes the decision clear', 322.96],
          ].map(([w, at]) => (
            <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 40, ...enter(t, at as number, { x: -24, y: 0 }) }}>
              <div style={{ transform: `scale(${0.6 + 0.4 * prog(t, (at as number) + 0.2, 0.4, BACK)})` }}><Check size={46} /></div> {w as string}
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

// audioSrc: 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const GeminiPresentations: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_PRESENTATIONS_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI" title="Create a presentation with Gemini" />
    </Sequence>
    <Sequence from={GEMINI_PRESENTATIONS_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);

