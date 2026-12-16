import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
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
} from '../kit';

loadSerif();
loadSans();

// Gemini Nano Banana: custom screenshot demo (Lead with AI), built with the LWAI demo kit (src/kit).
// Every cue is in SECONDS of the VO (audio/gemini-nano-banana.mp3, Daan on ElevenLabs v4, 264.8s),
// from the Scribe word timestamps in src/data/gemini-nano-banana.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
//
//  #  scene                               start   VO cue
//  1  Turn ideas into visual assets       0.00    "Nano Banana is Google's AI model…"
//  2  Refine, don't restart               16.5    "What makes it especially practical…"
//  3  Article to infographic              26.0    "Let me show you how it works…"
//  4  gemini.google.com > Images          34.1    "I go to gemini.google.com…"
//  5  Styles, reference, text prompt      40.3    "Here, I can explore different visual styles…"
//  6  The prompt, annotated               51.6    "Create a single-page infographic…" / "Notice that I've specified…"
//  7  First draft                         74.6    "And here's the result…" / "It's a good starting point…"
//  8  Follow-up prompt                    91.4    "The first way to refine an image…"
//  9  Building on the image               110.4   "I'm building on the existing image…"
//  10 Draft vs revised                    115.9   "And you can see the difference…"
//  11 Edit                                124.5   "But what if I only want to change one element?"
//  12 Editing tools                       131.3   "On the left, I have several editing tools…"
//  13 Select                              143.6   "Let me show you the Select tool…"
//  14 Element options                     159.4   "I select the closing message…"
//  15 Editor prompt box                   166.4   "For a more specific design change…"
//  16 The banner prompt                   176.6   "Turn the existing 'The Bottom Line'…"
//  17 Navy banner result                  189.9   "And here's the result…"
//  18 Four checks                         199.5   "Before downloading or sharing…"
//  19 Unintended changes                  217.4   "Even when you're editing a specific element…"
//  20 Download / copy / share             226.4   "Once I'm happy with the result…"
//  21 Practical notes                     234.4   "A couple of practical notes…"
//  22 Create your own style               243.6   "And if you're creating visuals regularly…"
//  23 Iterative process                   253.4   "The key is to treat image generation…"

export const GEMINI_NANO_BANANA_DURATION_S = 266.6;
export const GEMINI_NANO_BANANA_TITLE_FRAMES = 90;

const STARTS = [
  0, 16.5, 26.0, 34.1, 40.3, 51.6, 74.6, 91.4, 110.4, 115.9, 124.5, 131.3, 143.6, 159.4, 166.4, 176.6, 189.9, 199.5, 217.4,
  226.4, 234.4, 243.6, 253.4,
];
const Scene = makeScene(STARTS, 0.5);

const IMG_W = 1920;
const IMG_H = 958;
const NAVY = '#14213D';
const CREAM = '#F6F3EC';
const PEACH = '#F4D9C6';

// Browser previews inject the screenshots as data URIs through staticFile (preview/remotion-shim.ts).
const shot = (n: string) => staticFile(`gemini-nano-banana/images/${n}.jpg`);

// A marker sweep in any colour (kit's markStyle is lime only).
const Mark: React.FC<{ t: number; at: number; color?: string; children: React.ReactNode }> = ({ t, at, color = LIME_SOFT, children }) => (
  <span
    style={{
      backgroundImage: `linear-gradient(${color}, ${color})`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: '0 88%',
      backgroundSize: `${prog(t, at, 0.8, IN_OUT) * 100}% 42%`,
      padding: '0 .05em',
      margin: '0 -.05em',
    }}
  >
    {children}
  </span>
);

// Small "card" illustrations for the intro.
const MiniInfographic = () => (
  <div style={{ width: '100%', height: '100%', background: CREAM, padding: 18, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ height: 14, width: '70%', background: NAVY, borderRadius: 4 }} />
    <div style={{ height: 8, width: '45%', background: '#C9C2B4', borderRadius: 4 }} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, flex: 1, marginTop: 6 }}>
      {['01', '02', '03', '04'].map((n) => (
        <div key={n} style={{ background: '#fff', borderRadius: 6, border: `1.5px solid ${PEACH}`, padding: 6 }}>
          <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 16, color: NAVY }}>{n}</div>
          <div style={{ height: 5, width: '80%', background: '#DDD6CA', borderRadius: 3, marginTop: 4 }} />
          <div style={{ height: 5, width: '60%', background: '#DDD6CA', borderRadius: 3, marginTop: 4 }} />
        </div>
      ))}
    </div>
  </div>
);
const MiniIllustration = () => (
  <svg viewBox="0 0 200 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="200" height="150" fill="#E8F1FB" />
    <circle cx="150" cy="42" r="20" fill="#F2B84B" />
    <path d="M0 120 L55 70 L95 105 L135 60 L200 118 L200 150 L0 150Z" fill="#7FA6D9" />
    <path d="M0 150 L0 128 Q60 104 120 126 T200 124 L200 150Z" fill={LIME} />
  </svg>
);
const MiniSlide = () => (
  <div style={{ width: '100%', height: '100%', background: '#fff', padding: 18, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ height: 14, width: '60%', background: INK, borderRadius: 4 }} />
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flex: 1, padding: '6px 4px 0', borderBottom: `2px solid ${LINE}` }}>
      {[40, 62, 50, 84, 70].map((h, i) => (
        <div key={i} style={{ flex: 1, height: `${h}%`, background: i === 3 ? LIME : '#CFE6BC', borderRadius: '4px 4px 0 0' }} />
      ))}
    </div>
  </div>
);

// Prompt text, split into annotated segments: [text, category | null]
const PROMPT: [string, string | null][] = [
  ['Create a single-page infographic in a ', null],
  ['clean, modern editorial style', 'style'],
  [' that summarizes the concept of The Co-Pilot Economy, ', null],
  ['based strictly on the content below.', 'constraints'],
  [' ', null],
  ['Use a clear visual hierarchy', 'hierarchy'],
  [' with ', null],
  ['a title at the top, four numbered sections arranged for easy scanning, simple icons, and short labels.', 'structure'],
  [' Keep the density moderate. ', null],
  ['Do not add any content that is not in the source.', 'constraints'],
];
const CATS: Record<string, { label: string; color: string; at: number }> = {
  style: { label: 'Style', color: '#FFE08A', at: 64.8 },
  structure: { label: 'Structure', color: '#BFE3FF', at: 65.88 },
  hierarchy: { label: 'Visual hierarchy', color: '#F8C9D8', at: 66.64 },
  constraints: { label: 'Constraints', color: LIME_SOFT, at: 67.92 },
};
const FIRST_SENTENCE = PROMPT.slice(0, 4).reduce((n, [s]) => n + s.length, 0);
const PROMPT_LEN = PROMPT.reduce((n, [s]) => n + s.length, 0);

const BANNER_PROMPT: [string, number | null][] = [
  ['Turn the existing “THE BOTTOM LINE” statement at the very bottom into a ', null],
  ['full-width dark navy banner with white text.', 181.2],
  [' ', null],
  ['Preserve the exact original wording', 184.64],
  [' of the statement. ', null],
  ['Keep everything else the same.', 188.0],
];
const BANNER_LEN = BANNER_PROMPT.reduce((n, [s]) => n + s.length, 0);

// Renders segments up to `count` characters, with a caret while typing.
const TypedSegments: React.FC<{ segs: { text: string; mark?: React.ReactNode; color?: string; at?: number }[]; count: number; t: number; caret: boolean }> = ({
  segs,
  count,
  t,
  caret,
}) => {
  let left = count;
  return (
    <>
      {segs.map((s, i) => {
        if (left <= 0) return null;
        const part = s.text.slice(0, left);
        left -= s.text.length;
        return s.at !== undefined ? (
          <Mark key={i} t={t} at={s.at} color={s.color}>
            {part}
          </Mark>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
      {caret && <span style={{ display: 'inline-block', width: 3, height: '1.05em', background: INK, marginLeft: 2, verticalAlign: '-0.15em', opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} />}
    </>
  );
};

// Circular magnifier over an image: shows (x, y) of the image (fractions) at `zoom`.
const Magnifier: React.FC<{ src: string; imgW: number; imgH: number; x: number; y: number; size: number; zoom: number; opacity: number }> = ({ src, imgW, imgH, x, y, size, zoom, opacity }) => (
  <div
    style={{
      position: 'absolute',
      left: x * imgW - size / 2,
      top: y * imgH - size / 2,
      width: size,
      height: size,
      borderRadius: '50%',
      overflow: 'hidden',
      border: `6px solid ${LIME}`,
      boxShadow: '0 18px 40px rgba(0,0,0,.28)',
      background: '#fff',
      opacity,
    }}
  >
    <Img
      src={src}
      style={{
        position: 'absolute',
        width: imgW * zoom,
        height: imgH * zoom,
        left: size / 2 - x * imgW * zoom - 6,
        top: size / 2 - y * imgH * zoom - 6,
        maxWidth: 'none',
      }}
    />
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const GeminiNanoBananaBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Prompt typing (scene 6): spoken first sentence types in sync, the rest drops in after it.
  const promptCount =
    t < 62.3 ? Math.round(prog(t, 51.95, 10.2, Easing.linear) * FIRST_SENTENCE) : FIRST_SENTENCE + Math.round(prog(t, 62.3, 1.3, Easing.linear) * (PROMPT_LEN - FIRST_SENTENCE));
  const bannerCount = Math.round(prog(t, 176.95, 12.3, Easing.linear) * BANNER_LEN);

  // Review lens path (scene 18), fractions of the infographic.
  const lens = lerpKeys(
    t,
    [
      { at: 204.2, x: 0.33, y: 0.11, dur: 0.9 },
      { at: 207.2, x: 0.5, y: 0.25, dur: 0.9 },
      { at: 210.0, x: 0.2, y: 0.78, dur: 0.9 },
      { at: 214.1, x: 0.78, y: 0.8, dur: 0.9 },
    ],
    { x: 0.5, y: 0.5 },
    ['x', 'y'],
    0.9,
  );
  const checks: [string, number][] = [
    ['Is the text accurate and free from typos?', 204.48],
    ['Does it communicate the intended message?', 207.44],
    ['Is anything missing, inaccurate or overstated?', 210.24],
    ['Any unwanted visual changes or distortions?', 214.4],
  ];
  const activeCheck = [...checks].reverse().findIndex(([, at]) => t >= at);
  const activeIdx = activeCheck < 0 ? -1 : checks.length - 1 - activeCheck;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/gemini-nano-banana.mp3')} />}

      {/* 1 — Turn ideas into visual assets */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Gemini · Nano Banana</div>
        <div className="kit-h1" style={enter(t, 0.4, { dur: 0.9, y: 34 })}>
          Turn ideas into <span className="kit-mark" style={markStyle(t, 9.84)}>visual assets.</span>
        </div>
        <p className="kit-body kit-muted" style={{ marginTop: 28, ...enter(t, 1.68, { y: 14 }) }}>
          Google's AI model for generating and editing images, built into Gemini.
        </p>
        <div style={{ display: 'flex', gap: 44, marginTop: 64 }}>
          {[
            ['Infographics', 11.96, <MiniInfographic key="a" />],
            ['Illustrations', 13.2, <MiniIllustration key="b" />],
            ['Presentation graphics', 14.32, <MiniSlide key="c" />],
          ].map(([label, at, art]) => (
            <div key={label as string} style={{ width: 360, ...enter(t, at as number, { y: 40, scale: 0.85, easing: BACK }) }}>
              <div className="kit-card" style={{ height: 230, overflow: 'hidden', boxShadow: '0 14px 34px rgba(0,0,0,.07)' }}>{art as React.ReactNode}</div>
              <div className="kit-ui" style={{ fontSize: 28, fontWeight: 600, marginTop: 16 }}>{label as string}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 2 — Refine, don't restart */}
      <Scene t={t} index={1}>
        <div className="kit-h2" style={enter(t, 16.7, { dur: 0.8, y: 30 })}>
          Refine it. <span style={{ color: MUTED }}>Don't start over.</span>
        </div>
        <div style={{ position: 'relative', height: 560, marginTop: 50 }}>
          {/* image in the middle */}
          <div
            className="kit-card"
            style={{ position: 'absolute', left: 520, top: 40, width: 760, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.12)', ...enter(t, 17.2, { y: 30 }) }}
          >
            <Img src={shot('revised_infographic')} style={{ width: 760, display: 'block' }} />
            {/* refresh sweep when the conversation refines it */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(100deg, transparent 0%, rgba(102,198,28,.0) 35%, rgba(102,198,28,.28) 50%, rgba(102,198,28,0) 65%, transparent 100%)`,
                transform: `translateX(${(prog(t, 21.0, 1.1, IN_OUT) * 2 - 1) * 100}%)`,
                opacity: t > 21 && t < 22.2 ? 1 : 0,
              }}
            />
            {/* targeted element */}
            <div
              style={{
                position: 'absolute',
                left: 8,
                top: 393,
                width: 744,
                height: 30,
                border: `4px solid ${LIME}`,
                borderRadius: 8,
                boxShadow: `0 0 0 4000px rgba(16,24,10,${0.35 * prog(t, 22.5, 0.5)})`,
                ...enter(t, 22.32, { y: 0, scale: 1.15, easing: BACK, dur: 0.5 }),
              }}
            />
          </div>
          {/* left: conversation */}
          <div style={{ position: 'absolute', left: 0, top: 120, width: 440, ...enter(t, 20.8, { x: -40, y: 0 }) }}>
            <div className="kit-tag">Conversation</div>
            <div className="kit-card kit-ui" style={{ marginTop: 16, padding: '20px 24px', borderRadius: '22px 22px 6px 22px', fontSize: 26, lineHeight: 1.35, background: '#F1F3F4', border: 'none' }}>
              “Simplify the visual slightly…”
            </div>
            <div style={{ marginTop: 18, marginLeft: 300 }}>
              <Arrow t={t} at={21.0} w={110} />
            </div>
          </div>
          {/* right: target one element */}
          <div style={{ position: 'absolute', left: 1330, top: 330, width: 430, ...enter(t, 22.4, { x: 40, y: 0 }) }}>
            <div className="kit-tag">Individual elements</div>
            <div className="kit-body" style={{ fontSize: 28, marginTop: 14 }}>Change one part, keep the rest.</div>
          </div>
          {/* start over, crossed out */}
          <div style={{ position: 'absolute', left: 0, top: 440, display: 'flex', alignItems: 'center', gap: 16, ...enter(t, 24.4, { y: 14 }) }}>
            <Cross size={40} />
            <span className="kit-pill" style={{ position: 'relative', color: MUTED }}>
              Start over
              <span style={{ position: 'absolute', left: 18, right: 18, top: '50%', height: 4, background: RED, transform: `scaleX(${prog(t, 24.7, 0.5, IN_OUT)})`, transformOrigin: 'left' }} />
            </span>
          </div>
        </div>
      </Scene>

      {/* 3 — Article -> infographic */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 26.2, { y: 14 })}>The demo</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 10 }}>
          <div className="kit-card kit-ui" style={{ width: 420, height: 520, padding: 34, flex: 'none', boxShadow: '0 14px 34px rgba(0,0,0,.06)', ...enter(t, 28.3, { x: -30, y: 0 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: MUTED, fontSize: 18, fontWeight: 600, letterSpacing: '.1em' }}>
              <FileIcon size={26} accent /> ARTICLE
            </div>
            <div style={{ fontFamily: 'IBM Plex Serif', fontSize: 34, lineHeight: 1.15, marginTop: 18 }}>The Co-Pilot Economy is worth fighting for</div>
            {[96, 88, 92, 70, 0, 94, 86, 90, 60].map((w, i) => (
              <div key={i} style={{ height: w ? 11 : 6, width: `${w}%`, background: '#E7E7E2', borderRadius: 6, marginTop: 16 }} />
            ))}
          </div>
          <Arrow t={t} at={28.9} w={150} label="Nano Banana" />
          <div style={{ flex: 'none', ...enter(t, 29.2, { scale: 0.8, y: 0, easing: BACK, dur: 0.8 }) }}>
            <div className="kit-card" style={{ width: 800, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.12)' }}>
              <Img src={shot('final_infographic')} style={{ width: 800, display: 'block' }} />
            </div>
            <div style={{ display: 'flex', gap: 18, marginTop: 28, justifyContent: 'center' }}>
              {[
                ['Reuse in documents', 31.88],
                ['Reuse in presentations', 32.4],
              ].map(([l, at]) => (
                <span key={l as string} className="kit-pill" style={{ fontSize: 26, ...enter(t, at as number, { y: 16, easing: BACK }) }}>
                  <Check size={28} /> {l as string}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 4 — gemini.google.com > Images */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow
          t={t}
          start={34.1}
          title="gemini.google.com"
          src={shot('01_start_c')}
          imgW={1704}
          imgH={IMG_H}
          cam={[
            { at: 34.7, x: 380, y: 160, s: 2.0, dur: 1.0 },
            { at: 37.0, x: 300, y: 300, s: 2.0, dur: 0.9 },
          ]}
          cursor={[
            { at: 34.5, x: 700, y: 400 },
            { at: 36.3, x: 20, y: 168, dur: 0.7 },
            { at: 37.4, x: 21, y: 246, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 34.92, until: 36.8, x: 136, y: 46, w: 146, h: 22 },
            { at: 36.96, until: 37.9, x: 8, y: 155, w: 26, h: 152 },
            { at: 38.88, x: 8, y: 233, w: 26, h: 26, spot: true },
          ]}
          steps={[
            { at: 34.92, text: 'Go to gemini.google.com' },
            { at: 37.0, text: 'Open the sidebar' },
            { at: 38.88, text: 'Select Images' },
          ]}
        />
      </Scene>

      {/* 5 — Styles, reference image, text prompt */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow
          t={t}
          start={40.3}
          title="gemini.google.com/image"
          src={shot('02_Gemini_NanoBanana_Images')}
          imgH={IMG_H}
          cam={[
            { at: 41.0, x: 980, y: 260, s: 1.7, dur: 1.0 },
            { at: 44.6, x: 980, y: 780, s: 1.7, dur: 1.0 },
          ]}
          cursor={[
            { at: 40.8, x: 1500, y: 500 },
            { at: 41.4, x: 1006, y: 32, dur: 0.8 },
            { at: 44.8, x: 716, y: 908, dur: 0.9 },
            { at: 48.4, x: 900, y: 871, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 41.32, until: 44.7, x: 744, y: 18, w: 478, h: 28 },
            { at: 45.36, until: 47.9, x: 702, y: 894, w: 30, h: 30 },
            { at: 49.2, x: 688, y: 848, w: 590, h: 86, spot: true },
          ]}
          steps={[
            { at: 41.32, text: 'Explore visual styles' },
            { at: 45.36, text: 'Or upload a reference image' },
            { at: 49.2, text: 'Start with a text prompt' },
          ]}
        />
      </Scene>

      {/* 6 — The prompt, annotated */}
      <Scene t={t} index={5}>
        <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <div className="kit-label" style={enter(t, 51.8, { y: 14 })}>The prompt</div>
            <div
              className="kit-card kit-ui"
              style={{ padding: '38px 44px', borderRadius: 28, fontSize: 33, lineHeight: 1.55, boxShadow: '0 18px 44px rgba(0,0,0,.07)', minHeight: 470, ...enter(t, 51.9, { y: 24 }) }}
            >
              <TypedSegments
                t={t}
                count={promptCount}
                caret={promptCount < PROMPT_LEN}
                segs={PROMPT.map(([text, cat]) => (cat ? { text, color: CATS[cat].color, at: CATS[cat].at } : { text }))}
              />
              <div style={{ marginTop: 22, ...enter(t, 63.0, { y: 10 }) }}>
                <span className="kit-tag" style={{ background: '#F1F1EC', color: MUTED }}>+ Source: the article text</span>
              </div>
            </div>
          </div>
          <div style={{ width: 400, flex: 'none', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {Object.entries(CATS).map(([k, c]) => (
              <div key={k} className="kit-pill" style={{ fontSize: 28, gap: 16, ...enter(t, c.at, { x: 40, y: 0, easing: BACK }) }}>
                <span style={{ width: 26, height: 26, borderRadius: 8, background: c.color, flex: 'none' }} />
                {c.label}
              </div>
            ))}
            <div className="kit-body" style={{ fontSize: 28, marginTop: 26, lineHeight: 1.4, ...enter(t, 70.16, { y: 14 }) }}>
              <Mark t={t} at={70.3}>Clear direction</Mark>,
            </div>
            <div className="kit-body" style={{ fontSize: 28, lineHeight: 1.4, marginTop: -10, ...enter(t, 71.48, { y: 14 }) }}>
              with room for <Mark t={t} at={72.72}>design decisions.</Mark>
            </div>
          </div>
        </div>
      </Scene>

      {/* 7 — First draft (and too dense for a slide) */}
      <Scene t={t} index={6} pad={false}>
        <AppWindow
          t={t}
          start={74.6}
          title="gemini.google.com/image"
          src={shot('04_Gemini_NanoBanana_Draft')}
          imgH={IMG_H}
          cam={[
            { at: 75.4, x: 940, y: 520, s: 1.65, dur: 1.1 },
            { at: 80.2, x: 1073, y: 440, s: 2.8, dur: 0.9 },
            { at: 81.5, x: 1040, y: 540, s: 3.4, dur: 0.8 },
            { at: 85.6, x: 808, y: 530, s: 2.6, dur: 1.2 },
          ]}
          rings={[
            { at: 78.64, until: 80.2, x: 688, y: 402, w: 238, h: 36 },
            { at: 78.84, until: 81.4, x: 954, y: 402, w: 238, h: 36 },
            { at: 79.04, until: 80.2, x: 688, y: 646, w: 238, h: 36 },
            { at: 79.24, until: 80.2, x: 954, y: 646, w: 238, h: 36 },
            { at: 81.92, until: 85.4, x: 950, y: 460, w: 36, h: 156, spot: true },
            { at: 86.88, x: 688, y: 462, w: 240, h: 132, spot: true },
          ]}
          steps={[
            { at: 78.64, text: 'Four numbered sections' },
            { at: 80.56, text: 'Clear headings' },
            { at: 81.92, text: 'Supporting icons' },
            { at: 86.88, text: 'Still dense for a slide' },
          ]}
        />
      </Scene>

      {/* 8 — Follow-up prompt */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow
          t={t}
          start={91.4}
          title="gemini.google.com/image"
          src={shot('06_Gemini_NanoBanana_Simplify')}
          imgH={IMG_H}
          cam={[{ at: 95.4, x: 960, y: 790, s: 2.2, dur: 1.1 }]}
          cursor={[
            { at: 92.0, x: 1500, y: 500 },
            { at: 95.2, x: 1060, y: 808, dur: 0.9 },
            { at: 109.0, x: 1251, y: 842, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 95.12, until: 98.4, x: 688, y: 742, w: 590, h: 170 },
            { at: 98.8, until: 102.4, x: 704, y: 750, w: 476, h: 22 },
            { at: 102.56, until: 106.9, x: 704, y: 772, w: 476, h: 22 },
            { at: 107.0, until: 109.4, x: 704, y: 794, w: 172, h: 22 },
          ]}
          steps={[
            { at: 92.44, text: 'Refine through conversation' },
            { at: 98.8, text: 'Simplify, more white space' },
            { at: 102.56, text: 'Stronger headers, less density' },
            { at: 107.84, text: 'Easier to scan on a slide' },
          ]}
        />
      </Scene>

      {/* 9 — Building on the existing image */}
      <Scene t={t} index={8} pad={false}>
        <AppWindow
          t={t}
          start={110.4}
          title="gemini.google.com/image"
          src={shot('07_Gemini_NanoBanana_Revision')}
          imgH={IMG_H}
          cam={[
            { at: 110.4, x: 1066, y: 133, s: 2.2, dur: 0.01 },
            { at: 111.2, x: 985, y: 410, s: 1.7, dur: 1.2 },
          ]}
          rings={[
            { at: 110.7, until: 111.3, x: 840, y: 86, w: 452, h: 94 },
            { at: 111.36, x: 668, y: 238, w: 632, h: 354, spot: true },
          ]}
          steps={[{ at: 111.36, text: 'Builds on the existing image' }]}
        />
      </Scene>

      {/* 10 — Draft vs revised */}
      <Scene t={t} index={9}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 46 }}>
          <div style={{ flex: 'none', ...enter(t, 116.2, { x: -30, y: 0 }) }}>
            <div className="kit-tag" style={{ background: '#F1F1EC', color: MUTED }}>Draft</div>
            <div className="kit-card" style={{ width: 470, height: 461, overflow: 'hidden', marginTop: 16, opacity: 0.85 }}>
              <Img src={shot('draft_infographic')} style={{ width: 470, display: 'block' }} />
            </div>
          </div>
          <Arrow t={t} at={116.9} w={110} />
          <div style={{ flex: 'none', ...enter(t, 117.84, { x: 30, y: 0, scale: 0.9 }) }}>
            <div className="kit-tag">Revised</div>
            <div className="kit-card" style={{ width: 960, overflow: 'hidden', marginTop: 16, boxShadow: '0 24px 60px rgba(0,0,0,.12)' }}>
              <Img src={shot('revised_infographic')} style={{ width: 960, display: 'block' }} />
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
              {[
                ['More white space', 119.36],
                ['Clearer hierarchy', 120.48],
                ['Easier to scan', 122.72],
              ].map(([l, at]) => (
                <span key={l as string} className="kit-pill" style={{ fontSize: 25, ...enter(t, at as number, { y: 16, easing: BACK }) }}>
                  <Check size={28} /> {l as string}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 11 — Edit */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow
          t={t}
          start={124.5}
          title="gemini.google.com/image"
          src={shot('07_Gemini_NanoBanana_Revision')}
          imgH={IMG_H}
          cam={[{ at: 125.4, x: 1100, y: 330, s: 1.9, dur: 1.1 }]}
          cursor={[
            { at: 124.9, x: 900, y: 480 },
            { at: 127.5, x: 1229, y: 261, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 126.0, until: 127.4, x: 668, y: 238, w: 632, h: 354 },
            { at: 128.4, x: 1212, y: 250, w: 36, h: 22, spot: true },
          ]}
          steps={[
            { at: 126.0, text: 'Change just one element?' },
            { at: 128.32, text: 'Click Edit' },
          ]}
        />
      </Scene>

      {/* 12 — Editing tools */}
      <Scene t={t} index={11} pad={false}>
        <AppWindow
          t={t}
          start={131.3}
          title="Image editor"
          src={shot('09_Gemini_NanoBanana_Editor')}
          imgH={IMG_H}
          cam={[
            { at: 132.2, x: 300, y: 470, s: 2.2, dur: 1.1 },
            { at: 134.6, x: 120, y: 470, s: 3.0, dur: 0.8 },
          ]}
          cursor={[
            { at: 132.0, x: 700, y: 600 },
            { at: 134.4, x: 46, y: 398, dur: 0.6 },
            { at: 137.0, x: 46, y: 541, dur: 0.6 },
            { at: 139.9, x: 46, y: 612, dur: 0.6 },
          ]}
          rings={[
            { at: 132.72, until: 134.6, x: 22, y: 312, w: 46, h: 320 },
            { at: 134.96, until: 137.2, x: 22, y: 375, w: 46, h: 44, spot: true },
            { at: 137.52, until: 140.1, x: 22, y: 518, w: 46, h: 44, spot: true },
            { at: 140.48, until: 143.5, x: 22, y: 589, w: 46, h: 44, spot: true },
          ]}
          steps={[
            { at: 132.72, text: 'Editing tools on the left' },
            { at: 134.96, text: 'Restyle: change the visual style' },
            { at: 137.52, text: 'Resize: adjust the aspect ratio' },
            { at: 140.48, text: 'Erase: remove unwanted elements' },
          ]}
        />
      </Scene>

      {/* 13 — Select */}
      <Scene t={t} index={12} pad={false}>
        <AppWindow
          t={t}
          start={143.6}
          title="Image editor"
          src={shot('10_Gemini_NanoBanana_Select')}
          imgH={IMG_H}
          cam={[
            { at: 147.2, x: 560, y: 480, s: 1.45, dur: 1.0 },
            { at: 157.4, x: 1080, y: 690, s: 1.6, dur: 1.0 },
          ]}
          cursor={[
            { at: 144.0, x: 600, y: 600 },
            { at: 145.5, x: 45, y: 468, click: true, dur: 0.8 },
            { at: 154.0, x: 380, y: 423, dur: 0.6 },
          ]}
          rings={[
            { at: 146.32, until: 147.6, x: 24, y: 448, w: 42, h: 42 },
            { at: 149.16, until: 154.3, x: 88, y: 302, w: 322, h: 392 },
            { at: 154.64, until: 155.6, x: 88, y: 386, w: 322, h: 74, spot: true },
            { at: 155.76, until: 157.6, x: 88, y: 470, w: 322, h: 74 },
            { at: 155.9, until: 157.6, x: 88, y: 303, w: 322, h: 74 },
            { at: 157.84, x: 630, y: 773, w: 890, h: 26, rot: 1.96, spot: true },
          ]}
          steps={[
            { at: 146.32, text: 'Select' },
            { at: 149.16, text: 'Gemini identifies the elements' },
            { at: 154.64, text: 'Main title' },
            { at: 155.76, text: 'Individual sections' },
            { at: 157.84, text: 'Closing message' },
          ]}
        />
      </Scene>

      {/* 14 — Element options */}
      <Scene t={t} index={13} pad={false}>
        <AppWindow
          t={t}
          start={159.4}
          title="Image editor"
          src={shot('11_Gemini_NanoBanana_BottomLine')}
          imgH={IMG_H}
          cam={[
            { at: 159.4, x: 1080, y: 690, s: 1.6, dur: 0.01 },
            { at: 160.4, x: 320, y: 390, s: 1.9, dur: 1.1 },
          ]}
          rings={[
            { at: 159.7, until: 160.6, x: 630, y: 773, w: 890, h: 26, rot: 1.96 },
            { at: 161.0, until: 163.3, x: 88, y: 263, w: 232, h: 30 },
            { at: 163.52, until: 164.1, x: 132, y: 338, w: 44, h: 44, spot: true },
            { at: 164.28, until: 165.3, x: 88, y: 428, w: 322, h: 76, spot: true },
            { at: 165.52, x: 380, y: 264, w: 30, h: 30, spot: true },
          ]}
          steps={[
            { at: 160.48, text: 'Bottom Line Statement selected' },
            { at: 163.52, text: 'Change its color' },
            { at: 164.28, text: 'Edit its text' },
            { at: 165.52, text: 'Or delete it' },
          ]}
        />
      </Scene>

      {/* 15 — Editor prompt box */}
      <Scene t={t} index={14} pad={false}>
        <AppWindow
          t={t}
          start={166.4}
          title="Image editor"
          src={shot('14_Gemini_NanoBanana_CorrectedPrompt')}
          imgH={IMG_H}
          cam={[{ at: 167.4, x: 960, y: 830, s: 1.7, dur: 1.2 }]}
          cursor={[
            { at: 166.8, x: 1300, y: 600 },
            { at: 169.4, x: 940, y: 912, dur: 0.8 },
          ]}
          rings={[
            { at: 169.84, until: 172.8, x: 800, y: 882, w: 322, h: 60, spot: true },
            { at: 173.48, x: 350, y: 800, w: 1222, h: 36 },
          ]}
          steps={[
            { at: 169.84, text: 'Prompt box in the editor' },
            { at: 173.48, text: 'Make the closing message stand out' },
          ]}
        />
      </Scene>

      {/* 16 — The banner prompt */}
      <Scene t={t} index={15}>
        <div style={{ display: 'flex', gap: 56, alignItems: 'center' }}>
          <div style={{ width: 860, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 176.8, { y: 14 })}>Edit prompt</div>
            <div className="kit-card kit-ui" style={{ padding: '36px 42px', borderRadius: 28, fontSize: 34, lineHeight: 1.55, minHeight: 380, boxShadow: '0 18px 44px rgba(0,0,0,.07)', ...enter(t, 176.9, { y: 24 }) }}>
              <TypedSegments
                t={t}
                count={bannerCount}
                caret={bannerCount < BANNER_LEN}
                segs={BANNER_PROMPT.map(([text, at]) => (at !== null ? { text, at, color: LIME_SOFT } : { text }))}
              />
            </div>
          </div>
          <div style={{ flex: 1, ...enter(t, 177.6, { x: 30, y: 0 }) }}>
            <div className="kit-card" style={{ position: 'relative', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.12)' }}>
              <Img src={shot('revised_infographic')} style={{ width: '100%', display: 'block' }} />
              {/* target: the bottom line strip */}
              <div
                style={{
                  position: 'absolute',
                  left: '2%',
                  right: '2%',
                  bottom: '1.4%',
                  height: '6%',
                  border: `4px dashed ${LIME}`,
                  borderRadius: 8,
                  boxShadow: `0 0 0 4000px rgba(16,24,10,${0.3 * prog(t, 181.4, 0.6)})`,
                  opacity: prog(t, 178.2, 0.5),
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 26, flexWrap: 'wrap' }}>
              {[
                ['Navy banner', 182.4],
                ['Same wording', 185.84],
                ['Everything else unchanged', 188.24],
              ].map(([l, at]) => (
                <span key={l as string} className="kit-pill" style={{ fontSize: 24, padding: '12px 22px', ...enter(t, at as number, { y: 14, easing: BACK }) }}>
                  <Check size={26} /> {l as string}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 17 — Navy banner result */}
      <Scene t={t} index={16} pad={false}>
        <AppWindow
          t={t}
          start={189.9}
          title="Image editor"
          src={shot('15_Gemini_NanoBanana_NavyBanner')}
          imgH={IMG_H}
          cam={[
            { at: 190.6, x: 960, y: 760, s: 1.9, dur: 1.1 },
            { at: 195.7, x: 960, y: 479, s: 1, dur: 1.2 },
          ]}
          rings={[
            { at: 192.56, until: 195.6, x: 309, y: 798, w: 1303, h: 48, spot: true },
            { at: 196.4, x: 309, y: 113, w: 1303, h: 733 },
          ]}
          steps={[
            { at: 192.56, text: 'The closing message stands out' },
            { at: 196.32, text: 'Wording and layout preserved' },
          ]}
        />
      </Scene>

      {/* 18 — Four checks */}
      <Scene t={t} index={17}>
        <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 900, height: 506, flex: 'none', ...enter(t, 199.7, { y: 24 }) }}>
            <div className="kit-card" style={{ width: 900, height: 506, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.12)' }}>
              <Img src={shot('final_infographic')} style={{ width: 900, display: 'block' }} />
            </div>
            <Magnifier src={shot('final_infographic')} imgW={900} imgH={506} x={lens.x} y={lens.y} size={250} zoom={2.4} opacity={prog(t, 203.8, 0.5)} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="kit-label" style={enter(t, 199.8, { y: 14 })}>Before you share</div>
            <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 200.0, { y: 24 }) }}>
              Check <span className="kit-mark" style={markStyle(t, 202.8)}>four things.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40 }}>
              {checks.map(([q, at], i) => {
                const done = i < activeIdx || t > 216.6;
                const on = i === activeIdx && !done;
                return (
                  <div
                    key={q}
                    className="kit-ui"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      fontSize: 27,
                      padding: '14px 18px',
                      borderRadius: 14,
                      background: on ? LIME_SOFT : 'transparent',
                      ...enter(t, at, { x: -24, y: 0 }),
                    }}
                  >
                    {done ? (
                      <Check size={34} />
                    ) : (
                      <span style={{ width: 34, height: 34, borderRadius: '50%', border: `3px solid ${on ? GREEN : LINE}`, display: 'grid', placeItems: 'center', fontSize: 17, fontWeight: 700, color: on ? GREEN : MUTED, flex: 'none', boxSizing: 'border-box' }}>
                        {i + 1}
                      </span>
                    )}
                    {q}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Scene>

      {/* 19 — Unintended changes (a real slip from this demo: the edit prompt rendered as text) */}
      <Scene t={t} index={18} pad={false}>
        <AppWindow
          t={t}
          start={217.4}
          title="Image editor"
          src={shot('13_Gemini_NanoBanana_LiteralText')}
          imgH={IMG_H}
          cam={[
            { at: 220.0, x: 1000, y: 470, s: 1.25, dur: 1.0 },
            { at: 223.6, x: 1060, y: 780, s: 2.3, dur: 1.0 },
          ]}
          rings={[
            { at: 220.8, until: 223.4, x: 500, y: 120, w: 1200, h: 720 },
            { at: 224.32, x: 830, y: 777, w: 450, h: 26, rot: 1.85, spot: true },
          ]}
          steps={[
            { at: 220.4, text: 'Review the entire image' },
            { at: 224.32, text: 'Unintended change: the prompt was written into the image' },
          ]}
        />
      </Scene>

      {/* 20 — Download / copy / share */}
      <Scene t={t} index={19} pad={false}>
        {(() => {
          const cam = [{ at: 227.0, x: 1080, y: 330, s: 2.1, dur: 1.1 }];
          const cursor = [
            { at: 226.9, x: 900, y: 520 },
            { at: 228.0, x: 1189, y: 265, click: true, dur: 0.7 },
            { at: 230.3, x: 1130, y: 305, dur: 0.5 },
            { at: 231.2, x: 1120, y: 337, dur: 0.5 },
            { at: 232.3, x: 1140, y: 370, dur: 0.5 },
          ];
          const menuOn = prog(t, 228.75, 0.2);
          return (
            <>
              <AppWindow t={t} start={226.4} title="gemini.google.com/image" src={shot('04_Gemini_NanoBanana_Draft')} imgH={IMG_H} cam={cam} cursor={menuOn < 1 ? cursor : []} />
              <div style={{ position: 'absolute', inset: 0, opacity: menuOn }}>
                <AppWindow
                  t={t}
                  start={200}
                  title="gemini.google.com/image"
                  src={shot('05_Gemini_NanoBanana_More')}
                  imgH={IMG_H}
                  cam={cam}
                  cursor={cursor}
                  rings={[
                    { at: 230.72, until: 231.5, x: 1082, y: 292, w: 104, h: 24 },
                    { at: 231.6, until: 232.4, x: 1082, y: 324, w: 64, h: 24 },
                    { at: 232.64, x: 1082, y: 357, w: 116, h: 24, spot: true },
                  ]}
                  steps={[
                    { at: 228.8, text: 'Three-dot menu' },
                    { at: 230.72, text: 'Download' },
                    { at: 231.6, text: 'Copy' },
                    { at: 232.64, text: 'Share via Google Drive' },
                  ]}
                />
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 21 — Practical notes */}
      <Scene t={t} index={20}>
        <div className="kit-label" style={enter(t, 234.6, { y: 14 })}>Practical notes</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 20 }}>
          <div className="kit-card kit-ui" style={{ width: 700, padding: '40px 44px', ...enter(t, 236.48, { y: 30 }) }}>
            {/* laptop */}
            <svg width="150" height="100" viewBox="0 0 150 100">
              <rect x="22" y="8" width="106" height="68" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
              <rect x="32" y="18" width="86" height="48" rx="2" fill={LIME_SOFT} />
              <path d="M8 84h134l-8 10H16z" fill={INK} />
            </svg>
            <div className="kit-h3" style={{ marginTop: 18 }}>
              Shown on <Mark t={t} at={237.52}>desktop</Mark>
            </div>
            <div className="kit-body kit-muted" style={{ fontSize: 26, marginTop: 10 }}>The same steps at gemini.google.com in a browser.</div>
          </div>
          <div className="kit-card kit-ui" style={{ width: 860, padding: '40px 44px', ...enter(t, 239.24, { y: 30 }) }}>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', height: 100, alignItems: 'center' }}>
              {['Restyle', 'Resize', 'Erase', 'Select', 'Styles'].map((n, i) => {
                const off = (i === 1 || i === 4) && t > 240.88;
                return (
                  <span key={n} className="kit-pill" style={{ fontSize: 22, padding: '10px 18px', opacity: off ? 0.35 : 1, ...enter(t, 239.4 + i * 0.12, { y: 10, dur: 0.4 }) }}>
                    {n}
                  </span>
                );
              })}
            </div>
            <div className="kit-h3" style={{ marginTop: 18 }}>
              Tools <Mark t={t} at={240.88}>may vary</Mark>
            </div>
            <div className="kit-body kit-muted" style={{ fontSize: 26, marginTop: 10, ...enter(t, 241.68, { y: 10 }) }}>
              Depending on your account and subscription.
            </div>
          </div>
        </div>
      </Scene>

      {/* 22 — Create your own style */}
      <Scene t={t} index={21}>
        <div className="kit-label" style={enter(t, 243.8, { y: 14 })}>Creating visuals regularly?</div>
        <div className="kit-h2" style={enter(t, 244.0, { y: 24 })}>
          Explore <span className="kit-mark" style={markStyle(t, 247.44)}>Create your own style.</span>
        </div>
        <div style={{ display: 'flex', gap: 36, marginTop: 60, alignItems: 'flex-end' }}>
          {[
            { label: 'Infographic', w: 420, h: 280 },
            { label: 'Slide', w: 460, h: 260 },
            { label: 'Social post', w: 280, h: 280 },
          ].map((c, i) => {
            const unify = prog(t, 250.4, 0.9, IN_OUT);
            const accents = ['#D9534F', '#3B82F6', '#A855F7'];
            const accent = unify > 0.5 ? NAVY : accents[i];
            const bg = unify > 0.5 ? CREAM : '#fff';
            return (
              <div key={c.label} style={{ ...enter(t, 248.9 + i * 0.25, { y: 30, easing: BACK }) }}>
                <div className="kit-card" style={{ width: c.w, height: c.h, background: bg, padding: 22, display: 'flex', flexDirection: 'column', gap: 12, borderColor: unify > 0.5 ? PEACH : LINE }}>
                  <div style={{ height: 18, width: '65%', background: accent, borderRadius: 4 }} />
                  <div style={{ height: 9, width: '40%', background: '#D9D3C7', borderRadius: 4 }} />
                  <div style={{ display: 'flex', gap: 10, flex: 1, marginTop: 6 }}>
                    {[0, 1, 2].slice(0, i === 2 ? 2 : 3).map((k) => (
                      <div key={k} style={{ flex: 1, background: '#fff', border: `2px solid ${unify > 0.5 ? PEACH : LINE}`, borderRadius: 8, padding: 8 }}>
                        <div style={{ width: 22, height: 22, borderRadius: 6, background: unify > 0.5 ? LIME : accents[(i + k) % 3] }} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="kit-ui" style={{ fontSize: 24, fontWeight: 600, marginTop: 12 }}>{c.label}</div>
              </div>
            );
          })}
          <div style={{ marginLeft: 20, marginBottom: 60, ...enter(t, 251.04, { x: 30, y: 0, easing: BACK }) }}>
            <span className="kit-pill" style={{ fontSize: 28, borderColor: GREEN, background: LIME_SOFT }}>
              <Check size={30} /> Consistent visual identity
            </span>
          </div>
        </div>
      </Scene>

      {/* 23 — Iterative process */}
      <Scene t={t} index={22} padStyle={{ opacity: 1 - prog(t, 265.6, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 253.6, { y: 14 })}>Nano Banana</div>
        <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 253.8, { dur: 0.9, y: 34 }) }}>
          Treat it as an <span className="kit-mark" style={markStyle(t, 256.24)}>iterative process.</span>
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 0, marginTop: 90 }}>
          {[
            ['Instruct', 'Start with clear instructions', 257.92],
            ['Refine', 'Improve the design', 260.08],
            ['Review', 'Check before you use it', 261.96],
          ].map(([h, sub, at], i) => {
            const on = t >= (at as number) && (i === 2 || t < [260.08, 261.96][i]);
            return (
              <React.Fragment key={h as string}>
                {i > 0 && <Arrow t={t} at={(at as number) - 0.5} w={120} />}
                <div
                  className="kit-card kit-ui"
                  style={{
                    width: 430,
                    padding: '30px 34px',
                    borderColor: on ? GREEN : LINE,
                    background: on ? LIME_SOFT : '#fff',
                    ...enter(t, at as number, { y: 30, scale: 0.9, easing: BACK }),
                  }}
                >
                  <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.12em', color: on ? GREEN : MUTED }}>0{i + 1}</div>
                  <div className="kit-h3" style={{ fontSize: 46, marginTop: 6 }}>{h as string}</div>
                  <div style={{ fontSize: 24, color: MUTED, marginTop: 8 }}>{sub as string}</div>
                </div>
              </React.Fragment>
            );
          })}
          {/* loop back from Review to Instruct */}
          <svg width="1530" height="120" style={{ position: 'absolute', left: 215, top: '100%', overflow: 'visible' }}>
            <path
              d="M1290 0 C1290 90, 1290 90, 1100 90 L190 90 C0 90, 0 90, 0 8"
              fill="none"
              stroke={GREEN}
              strokeWidth={5}
              strokeDasharray="12 10"
              pathLength={1}
              style={{ strokeDasharray: `${prog(t, 263.2, 1.4, IN_OUT)} 1` }}
            />
            {prog(t, 263.2, 1.4) > 0.97 && <path d="M-14 22 L0 2 L14 22" fill="none" stroke={GREEN} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const GeminiNanoBanana: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={GEMINI_NANO_BANANA_TITLE_FRAMES}>
      <TitleCardGreen label="GEMINI" title="Nano Banana: Create and Edit Images" />
    </Sequence>
    <Sequence from={GEMINI_NANO_BANANA_TITLE_FRAMES}>
      <GeminiNanoBananaBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
