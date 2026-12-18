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

// ChatGPT Images for decks — custom screenshot demo (Lead with AI), built with src/kit.
// One clock: t = VO seconds (audio/chatgpt-images-deck.mp3, Daan on ElevenLabs v4, 230.8s of speech).
// Every cue is the second of the word it names, from src/data/chatgpt-images-deck.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// Screenshots: public/chatgpt-images-deck/images (1920x958 unless noted); derived/ holds crops and the
// GIF's six frames (0.65s each).
//
//  #  scene                              start   VO cue
//  0  Complex idea -> first draft        0.00    "When you have a complex idea…"
//  1  Two ways in (chat / Images page)   15.28   "I'll open ChatGPT in my browser…"
//  2  Source + skill + CODO prompt       23.28   "For this demo, I'll turn The Co-Pilot Economy…"
//  3  Type @, pick the skill, paste      36.55   "I'll type the at sign…"
//  4  Layout + boundary                  43.44   "The brief gives ChatGPT a layout…"
//  5  Style reference / Sketch           52.48   "You can also attach a style reference…"
//  6  Four checks                        61.82   "When the draft comes back…"
//  7  Focused edit (chat)                76.21   "The bottom section feels crowded…"
//  8  Before / after                     81.50   "More white space…"
//  9  Comment                            88.68   "For a local edit…"
// 10  Re-check + download                95.52   "I'll check the whole image again…"
// 11  My images                          101.52  "I can also find it later…"
// 12  Still -> GIF                       106.30  "You can also turn a visual into a GIF…"
// 13  GIF prompt                         113.20  "I'll stay in the same chat…"
// 14  Watch the loop                     124.78  "I'll watch the full loop…"
// 15  Playback speed                     135.12  "If the timing feels rushed…"
// 16  Same subject, every time           143.57  "If I often create visuals…"
// 17  Save the reference                 150.64  "With memory turned on…"
// 18  Saved                              157.80  (confirmation)
// 19  Images > My images > Add           159.20  "…go to Images, open My images…"
// 20  @ the reference                    169.44  "Now I'll go back to the conversation…"
// 21  Keynote prompt                     179.56  "Since the infographic is already…"
// 22  Same style                         184.90  "…an illustration of that person…"
// 23  Reuse in other chats               190.28  "I can reuse the saved reference…"
// 24  Aspect ratio + editable labels     198.00  "Choose the aspect ratio up front…"
// 25  Plan limits                        209.52  "Image generation limits vary by plan…"
// 26  Closing                            217.42  "For your next keynote…"

export const CHATGPT_IMAGES_DECK_DURATION_S = 232.6;
export const CHATGPT_IMAGES_DECK_TITLE_FRAMES = 90;

const STARTS = [
  0, 15.28, 23.28, 36.55, 43.44, 52.48, 61.82, 76.21, 81.5, 88.68, 95.52, 101.52, 106.3, 113.2, 124.78, 135.12,
  143.57, 150.64, 157.8, 159.2, 169.44, 179.56, 184.9, 190.28, 198.0, 209.52, 217.42,
];
const Scene = makeScene(STARTS, 0.5);

const CHAPTERS: [number, string][] = [
  [15.28, 'Step 1 · Generate a first draft'],
  [76.21, 'Step 2 · Adjust the image'],
  [106.3, 'Turn a visual into a GIF'],
  [143.57, 'Save and reuse a reference photo'],
  [198.0, 'Practical notes'],
  [217.42, 'When to use ChatGPT Images'],
];

const img = (n: string) => staticFile(`chatgpt-images-deck/images/${n}`);
const SHOT = {
  prompt: img('derived/prompt-crop.jpg'), // 910x410
  draft: img('derived/draft.jpg'), // 1122x748
  revised: img('derived/revised.jpg'), // 1330x748
  keynote: img('derived/keynote.jpg'), // 1122x740
  smiley: img('derived/smiley.jpg'),
  gif: [1, 2, 3, 4, 5, 6].map((i) => img(`derived/gif-${i}.png`)), // 724x362
  comment: img('04_ChatGPT_Images_Comment_Pin.jpg'),
  editPrompt: img('05_ChatGPT_Images_Edit_Prompt.jpg'),
  revisedView: img('06_ChatGPT_Images_Revised_Infographic.jpg'),
  gifPrompt: img('07_ChatGPT_Images_GIF_Prompt.jpg'),
  gifPlayback: img('08_ChatGPT_Images_GIF_Playback.jpg'),
  speed: img('09_ChatGPT_Images_Playback_Speed.jpg'),
  imagesPage: img('11_ChatGPT_Images_Images.jpg'),
  sketchMenu: img('12_ChatGPT_Images_Sketch_Menu.jpg'),
  myImages: img('13_ChatGPT_Images_My_Images.jpg'), // 970x425
  addRef: img('14_ChatGPT_Images_Add_Reference.jpg'), // 500x627
  saveReq: img('15_ChatGPT_Images_Save_Request.jpg'),
  saved: img('16_ChatGPT_Images_Saved_Reference.jpg'),
  picker: img('17_ChatGPT_Images_Reference_Picker.jpg'), // 850x302
  keynotePrompt: img('18_ChatGPT_Images_Keynote_Prompt.jpg'),
  styleAttach: img('20_ChatGPT_Images_Style_Attachment.jpg'),
  sketchEditor: img('22_ChatGPT_Images_Sketch_Editor.jpg'),
};

// Standard full-width window for the 1920x958 screenshots
const WIN = { top: 96, width: 1500, imgW: 1920, imgH: 958, title: 'chatgpt.com', numbered: false } as const;

// GIF frame on the clock: 6 frames x 0.65s, looping from `from`
const gifFrame = (t: number, from: number) => Math.floor(Math.max(0, t - from) / 0.65) % 6;

// ── small pieces ────────────────────────────────────────────────────────────
const ChatBox: React.FC<{ text: string; caret?: boolean; w?: number; placeholder?: string; children?: React.ReactNode; attach?: React.ReactNode }> = ({
  text,
  caret,
  w = 640,
  placeholder = 'Ask ChatGPT',
  children,
  attach,
}) => (
  <div className="kit-card kit-ui" style={{ width: w, padding: '18px 22px 14px', borderRadius: 28, boxShadow: '0 12px 34px rgba(0,0,0,.07)', position: 'relative', background: '#fff' }}>
    {attach}
    <div style={{ fontSize: 27, minHeight: 38, lineHeight: 1.4, color: text ? INK : '#A8A8A8' }}>
      {text || placeholder}
      {caret && <span style={{ display: 'inline-block', width: 2, height: 30, background: INK, marginLeft: 3, verticalAlign: -5 }} />}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
      <div style={{ fontSize: 34, color: '#444', lineHeight: 1, fontWeight: 300 }}>+</div>
      <div style={{ width: 42, height: 42, borderRadius: '50%', background: INK, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 22 }}>↑</div>
    </div>
    {children}
  </div>
);

const Slide: React.FC<{ w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div style={{ width: w, height: h, background: '#fff', borderRadius: 14, boxShadow: '0 24px 60px rgba(20,40,10,.16), 0 0 0 2px #E6E8E1', overflow: 'hidden', position: 'relative', flex: 'none', ...style }}>
    {children}
  </div>
);

const Fill: React.FC<{ src: string; fit?: 'contain' | 'cover'; style?: React.CSSProperties }> = ({ src, fit = 'contain', style }) => (
  <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, ...style }} />
);

// A lime box drawn inside an AppWindow (screenshot pixels)
const Box: React.FC<{ x: number; y: number; w: number; h: number; a: number; fill?: boolean }> = ({ x, y, w, h, a, fill }) =>
  a <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x - 6,
        top: y - 6,
        width: w + 12,
        height: h + 12,
        borderRadius: 12,
        border: `4px solid ${LIME}`,
        background: fill ? 'rgba(102,198,28,.12)' : 'transparent',
        opacity: Math.min(1, a),
      }}
    />
  );

const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; on?: boolean }> = ({ children, style, on }) => (
  <div className="kit-pill" style={{ background: on ? LIME_SOFT : '#fff', borderColor: on ? LIME : LINE, ...style }}>
    {children}
  </div>
);

// Simple line icons for the concept scenes
const Icon: React.FC<{ kind: 'person' | 'box' | 'doc' | 'spark' | 'chip' | 'pen' | 'desktop' | 'phone' | 'clip' | 'gauge' | 'user'; size?: number }> = ({ kind, size = 56 }) => {
  const p = { fill: 'none', stroke: INK, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      {kind === 'person' && (
        <>
          <circle cx="12" cy="8" r="4" {...p} />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" {...p} />
        </>
      )}
      {kind === 'user' && (
        <>
          <circle cx="12" cy="9" r="3.4" {...p} />
          <path d="M5.5 20c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2" {...p} />
          <circle cx="12" cy="12" r="10" {...p} />
        </>
      )}
      {kind === 'box' && (
        <>
          <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z" {...p} />
          <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" {...p} />
        </>
      )}
      {kind === 'doc' && (
        <>
          <path d="M6 2.8h8.5L19 7.3v13.9H6z" {...p} />
          <path d="M14 2.8v4.7h5M9 11h7M9 14h7M9 17h4.5" {...p} />
        </>
      )}
      {kind === 'chip' && (
        <>
          <rect x="6" y="6" width="12" height="12" rx="2" {...p} stroke={GREEN} />
          <path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" {...p} stroke={GREEN} />
        </>
      )}
      {kind === 'spark' && <path d="M12 2.5l2.3 6.4 6.4 2.3-6.4 2.3L12 20l-2.3-6.5-6.4-2.3 6.4-2.3z" {...p} />}
      {kind === 'pen' && <path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 013 3L8 18.5zM13.5 7l3 3" {...p} />}
      {kind === 'desktop' && (
        <>
          <rect x="2.5" y="4" width="19" height="12.5" rx="1.6" {...p} />
          <path d="M9 20.5h6M12 16.5v4" {...p} />
        </>
      )}
      {kind === 'phone' && (
        <>
          <rect x="7" y="2.5" width="10" height="19" rx="2.2" {...p} />
          <path d="M11 18.5h2" {...p} />
        </>
      )}
      {kind === 'clip' && <path d="M20 11.5l-8 8a5 5 0 01-7-7l8.5-8.5a3.3 3.3 0 014.7 4.7l-8.4 8.4a1.7 1.7 0 01-2.4-2.4L15 7" {...p} />}
      {kind === 'gauge' && (
        <>
          <path d="M3.5 17a8.5 8.5 0 0117 0" {...p} />
          <path d="M12 17l4-5" {...p} />
          <circle cx="12" cy="17" r="1.2" fill={INK} />
        </>
      )}
    </svg>
  );
};

// ── Body ────────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const chapter = [...CHAPTERS].reverse().find(([at]) => t >= at);

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/chatgpt-images-deck.mp3')} />}

      {/* 0 — Complex idea → first draft */}
      <Scene t={t} index={0} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 0, bottom: 150, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>ChatGPT Images</div>
          <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
            From a complex idea to a <span className="kit-mark" style={markStyle(t, 5.92)}>first draft.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18, marginTop: 56 }}>
            {[
              ['Layout and labels', 8.24, 'pen'],
              ['Refine in the same chat', 9.84, 'spark'],
              ['A short animation', 13.52, 'gauge'],
            ].map(([label, at]) => (
              <div key={label as string} style={enter(t, at as number, { x: -40, y: 0, easing: BACK })}>
                <Pill on={t >= (at as number) && t < (at as number) + 1.6}>
                  <Check size={30} /> {label as string}
                </Pill>
              </div>
            ))}
          </div>
        </div>
        {(() => {
          // Scattered source fragments fly into the slide on "ChatGPT Images" (3.2), the draft appears behind them.
          const fly = prog(t, 3.2, 1.2, IN_OUT);
          const frags: [string, number, number, number][] = [
            ['Four possible futures', -60, -250, -6],
            ['80% less task time', 330, -170, 5],
            ['Five no-regret strategies', -20, 210, 4],
            ['40% of skills change', 380, 150, -5],
            ['Human accountability', 120, -40, 3],
          ];
          const animate = t >= 14.08;
          return (
            <div style={{ position: 'absolute', left: 940, top: 230, width: 900, height: 506 }}>
              <div style={{ ...enter(t, 0.5, { y: 30 }) }}>
                <Slide w={900} h={506}>
                  <div style={{ position: 'absolute', inset: 0, opacity: prog(t, 3.9, 0.8) }}>
                    <Fill src={animate ? SHOT.gif[gifFrame(t, 14.08)] : SHOT.revised} />
                  </div>
                  {prog(t, 3.9, 0.8) < 1 && (
                    <div className="kit-ui" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#B9B9B0', fontSize: 26, opacity: 1 - prog(t, 3.9, 0.8) }}>
                      Your slide
                    </div>
                  )}
                </Slide>
              </div>
              {frags.map(([txt, x, y, r], i) => {
                const inA = enter(t, 0.64 + i * 0.22, { y: 18, scale: 0.8, easing: BACK });
                const f = fly;
                return (
                  <div
                    key={txt}
                    className="kit-pill"
                    style={{
                      position: 'absolute',
                      left: 450 + x * (1 - f) - 130,
                      top: 253 + y * (1 - f) - 30,
                      fontSize: 24,
                      padding: '10px 20px',
                      opacity: (inA.opacity as number) * (1 - prog(t, 3.9, 0.5)),
                      transform: `rotate(${r * (1 - f)}deg) scale(${1 - 0.5 * f})`,
                      boxShadow: '0 8px 24px rgba(0,0,0,.08)',
                    }}
                  >
                    {txt}
                  </div>
                );
              })}
              {animate && (
                <span className="kit-tag" style={{ position: 'absolute', right: 18, top: -18, background: INK, color: '#fff', ...enter(t, 14.08, { y: 0, scale: 0.5, easing: BACK }) }}>
                  GIF
                </span>
              )}
            </div>
          );
        })()}
      </Scene>

      {/* 1 — Two ways in */}
      <Scene t={t} index={1} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 150, width: 700 }}>
          <div className="kit-h2" style={enter(t, 15.4, { dur: 0.8, y: 30 })}>
            Ask for an image <span className="kit-mark" style={markStyle(t, 18.76)}>right in the chat.</span>
          </div>
          <div style={{ marginTop: 70, ...enter(t, 16.0, { y: 30 }) }}>
            <ChatBox w={680} text={typed(t, 17.72, 'Create an image that explains…', 1.3)} caret={t > 17.6 && t < 20.4} />
          </div>
          <p className="kit-body kit-muted" style={{ marginTop: 50, ...enter(t, 20.56, { y: 14 }) }}>
            Or start from the <b style={{ color: INK }}>Images</b> page.
          </p>
        </div>
        <AppWindow
          t={t}
          start={20.4}
          src={SHOT.imagesPage}
          imgW={1920}
          imgH={958}
          left={880}
          top={190}
          width={960}
          title="chatgpt.com/images"
          cam={[{ at: 21.2, x: 560, y: 320, s: 1.6 }]}
          rings={[{ at: 21.44, x: 300, y: 30, w: 320, h: 80, spot: true }]}
        />
      </Scene>

      {/* 2 — Source + skill + prompt */}
      <Scene t={t} index={2}>
        <div className="kit-h2" style={{ textAlign: 'center', ...enter(t, 23.4, { dur: 0.8, y: 30 }) }}>
          One idea, <span className="kit-mark" style={markStyle(t, 26.48)}>one infographic.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 80 }}>
          {[
            ['doc', 'The Co-Pilot Economy', 'Source material', 24.8],
            ['chip', 'LWAI Design', 'Skill: brand guidance', 29.12],
            ['pen', 'CODO prompt', 'What the visual includes', 32.56],
          ].map(([icon, name, sub, at], i) => (
            <React.Fragment key={name as string}>
              {i > 0 && (
                <div className="kit-h2" style={{ color: MUTED, ...enter(t, (at as number) - 0.2, { y: 0, scale: 0.5 }) }}>
                  +
                </div>
              )}
              <div
                className="kit-card kit-ui"
                style={{
                  width: 300,
                  height: 250,
                  padding: '28px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderColor: t >= (at as number) && t < (at as number) + 3 ? LIME : LINE,
                  ...enter(t, at as number, { y: 30, easing: BACK }),
                }}
              >
                <Icon kind={icon as 'doc'} size={60} />
                <div>
                  <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>{name as string}</div>
                  <div style={{ fontSize: 22, color: MUTED, marginTop: 8 }}>{sub as string}</div>
                </div>
              </div>
            </React.Fragment>
          ))}
          <Arrow t={t} at={34.0} w={130} />
          <div style={enter(t, 34.4, { y: 20, scale: 0.9, easing: BACK })}>
            <Slide w={420} h={280}>
              <Fill src={SHOT.draft} />
            </Slide>
          </div>
        </div>
      </Scene>

      {/* 3 — Type @, pick the skill, paste */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow
          t={t}
          start={36.55}
          src={SHOT.prompt}
          imgW={910}
          imgH={410}
          top={140}
          width={1500}
          title="chatgpt.com"
          numbered="dot" dotSize={14}
          cam={[
            { at: 36.6, x: 300, y: 150, s: 1.4 },
            { at: 39.9, x: 455, y: 205, s: 1 },
          ]}
          cursor={[
            { at: 36.6, x: 420, y: 200 },
            { at: 37.44, x: 170, y: 118, click: true },
          ]}
          rings={[
            { at: 38.24, until: 40.0, x: 114, y: 102, w: 116, h: 24, spot: true },
            { at: 40.16, until: 41.6, x: 110, y: 100, w: 690, h: 126 },
            { at: 41.68, x: 110, y: 255, w: 690, h: 80 },
          ]}
          steps={[
            { at: 36.76, text: 'Type @' },
            { at: 38.24, text: 'Select LWAI Design' },
            { at: 40.16, text: 'Paste the prompt and the source' },
          ]}
        />
      </Scene>

      {/* 4 — Layout + boundary */}
      <Scene t={t} index={4}>
        <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-label" style={enter(t, 43.5, { y: 14 })}>The brief</div>
            <div className="kit-h2" style={enter(t, 45.2, { dur: 0.7, y: 30 })}>
              A <span className="kit-mark" style={markStyle(t, 45.2)}>layout</span> to follow.
            </div>
            <div className="kit-h2" style={{ marginTop: 10, ...enter(t, 46.64, { dur: 0.7, y: 30 }) }}>
              A <span style={{ borderBottom: `6px dashed ${GREEN}`, paddingBottom: 2, borderBottomColor: t >= 46.96 ? GREEN : 'transparent' }}>boundary</span> for the content.
            </div>
            <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, marginTop: 56, ...enter(t, 48.72, { x: -24, y: 0 }) }}>
              <Check size={36} /> Every label and claim comes from the source.
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '34px 38px', fontSize: 27, lineHeight: 1.6, background: '#FBFBF8', ...enter(t, 43.6, { y: 30 }) }}>
            <span style={{ color: '#2F6FD6', fontWeight: 600 }}>@LWAI Design</span> Create a single-page infographic that summarizes the concept of “The Co-Pilot Economy”{' '}
            <span className="kit-mark" style={{ ...markStyle(t, 46.96), backgroundImage: 'linear-gradient(#CFE8BF, #CFE8BF)' }}>based strictly on the content below.</span> Use{' '}
            <span className="kit-mark" style={markStyle(t, 45.2)}>
              a clear visual hierarchy with a main title at the top, four numbered sections arranged for easy scanning, simple line icons, and short labels
            </span>{' '}
            throughout. Keep the layout clean and the density moderate.{' '}
            <span className="kit-mark" style={{ ...markStyle(t, 47.36), backgroundImage: 'linear-gradient(#CFE8BF, #CFE8BF)' }}>
              Do not add any content not present in the source material.
            </span>
            <div style={{ marginTop: 18, color: MUTED, fontStyle: 'italic' }}>[Source content]</div>
          </div>
        </div>
      </Scene>

      {/* 5 — Style reference / Sketch */}
      <Scene t={t} index={5} pad={false}>
        {t < 55.8 && (
          <AppWindow
            t={t}
            start={52.48}
            src={SHOT.styleAttach}
            {...WIN}
            cam={[{ at: 52.6, x: 985, y: 760, s: 1.6 }]}
            rings={[{ at: 53.16, x: 612, y: 642, w: 128, h: 130, spot: true }]}
            steps={[{ at: 53.16, text: 'Attach a style reference' }]}
          />
        )}
        {t >= 55.12 && t < 58.2 && (
          <AppWindow
            t={t}
            start={55.12}
            src={SHOT.sketchMenu}
            {...WIN}
            cam={[{ at: 55.12, x: 985, y: 690, s: 1.5, dur: 0.01 }]}
            cursor={[
              { at: 55.2, x: 900, y: 900 },
              { at: 56.08, x: 672, y: 708, click: true },
            ]}
            rings={[{ at: 56.88, x: 614, y: 693, w: 742, h: 28, spot: true }]}
            steps={[{ at: 55.3, text: 'Or type @ and pick Sketch' }]}
          />
        )}
        {t >= 57.6 && (
          <AppWindow
            t={t}
            start={57.6}
            src={SHOT.sketchEditor}
            {...WIN}
            cam={[{ at: 57.6, x: 960, y: 480, s: 1.25, dur: 0.01 }]}
            steps={[{ at: 57.7, text: 'Draw a rough layout' }]}
          />
        )}
        <div style={{ position: 'absolute', right: 130, top: 560, display: 'flex', flexDirection: 'column', gap: 16, zIndex: 5 }}>
          {[
            ['desktop', 'Desktop', 59.28],
            ['phone', 'Mobile', 60.4],
          ].map(([icon, label, at]) => (
            <div key={label as string} style={enter(t, at as number, { x: 30, y: 0, easing: BACK })}>
              <Pill style={{ boxShadow: '0 10px 30px rgba(0,0,0,.12)' }}>
                <Icon kind={icon as 'phone'} size={34} /> {label as string}
              </Pill>
            </div>
          ))}
        </div>
      </Scene>

      {/* 6 — Four checks */}
      <Scene t={t} index={6} pad={false}>
        {(() => {
          const ring = (at: number, until: number) => prog(t, at, 0.45, BACK) * (1 - prog(t, until, 0.4));
          const checks: [string, number, number][] = [
            ['Labels spelled correctly?', 65.2, 66.96],
            ['Layout guides the eye in order?', 67.28, 70.0],
            ['Anything missing or overstated?', 70.24, 72.84],
            ['Clear to someone new?', 73.44, 99],
          ];
          return (
            <>
              <AppWindow t={t} start={61.82} src={SHOT.draft} imgW={1122} imgH={748} left={80} top={170} width={1020} title="chatgpt.com" numbered="dot" dotSize={14}>
                <Box x={241} y={9} w={835} h={45} a={ring(65.2, 66.96)} />
                {[
                  [28, 109],
                  [563, 109],
                  [28, 433],
                  [563, 429],
                ].map(([x, y], i) => (
                  <Box key={i} x={x} y={y} w={46} h={46} a={ring(67.84 + i * 0.45, 70.0)} fill />
                ))}
                <Box x={761} y={194} w={320} h={75} a={ring(70.64, 72.84)} />
                <Box x={241} y={54} w={640} h={30} a={ring(73.44, 99)} />
              </AppWindow>
              <div style={{ position: 'absolute', left: 1180, top: 190, width: 660 }}>
                <div className="kit-label" style={enter(t, 62.0, { y: 14 })}>Before it goes in the deck</div>
                <div className="kit-h2" style={enter(t, 63.36, { dur: 0.8, y: 30 })}>
                  Check <span className="kit-mark" style={markStyle(t, 63.68)}>four things.</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 44 }}>
                  {checks.map(([label, at, until], i) => {
                    const on = t >= at && t < until;
                    return (
                      <div
                        key={label}
                        className="kit-card kit-ui"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 18,
                          padding: '18px 22px',
                          fontSize: 28,
                          borderColor: on ? LIME : LINE,
                          background: on ? '#F6FBF1' : '#fff',
                          ...enter(t, at, { x: 30, y: 0 }),
                        }}
                      >
                        <span style={{ width: 40, height: 40, borderRadius: '50%', background: on ? LIME : '#F1F1EC', color: on ? '#fff' : MUTED, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 22, flex: 'none' }}>
                          {i + 1}
                        </span>
                        {label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 7 — Focused edit in the same chat */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow
          t={t}
          start={76.21}
          src={SHOT.editPrompt}
          {...WIN}
          cam={[
            { at: 76.21, x: 843, y: 190, s: 1.6, dur: 0.01 },
            { at: 78.4, x: 1100, y: 383, s: 1.6 },
          ]}
          rings={[
            { at: 76.56, until: 78.6, x: 843, y: 140, w: 240, h: 112, spot: true },
            { at: 79.36, x: 833, y: 335, w: 537, h: 98, spot: true },
          ]}
          steps={[
            { at: 76.56, text: 'The bottom section feels crowded' },
            { at: 79.36, text: 'Ask for a focused edit in the same chat' },
          ]}
        />
      </Scene>

      {/* 8 — Before / after */}
      <Scene t={t} index={8} pad={false}>
        {(() => {
          const wipe = prog(t, 81.6, 2.6, IN_OUT);
          const W = 1360;
          const H = 765;
          return (
            <>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 84, display: "flex", justifyContent: "center", gap: 18 }}>
                {[
                  ['More white space', 81.6],
                  ['Stronger section headers', 83.04],
                  ['Lighter bottom section', 84.72],
                ].map(([label, at]) => (
                  <div key={label as string} style={enter(t, at as number, { y: -16, easing: BACK })}>
                    <Pill on>
                      <Check size={28} /> {label as string}
                    </Pill>
                  </div>
                ))}
              </div>
              <div style={{ position: 'absolute', left: (1920 - W) / 2, top: 172, ...enter(t, 81.5, { y: 20 }) }}>
                <Slide w={W} h={H}>
                  <Fill src={SHOT.draft} />
                  <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, background: '#fff' }}>
                    <Fill src={SHOT.revised} />
                  </div>
                  {wipe > 0 && wipe < 1 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: wipe * W - 3, width: 6, background: LIME, boxShadow: '0 0 20px rgba(102,198,28,.6)' }} />}
                  <span className="kit-tag" style={{ position: 'absolute', left: 18, bottom: 18, background: INK, color: '#fff', opacity: 1 - prog(t, 83.2, 0.4) }}>
                    Before
                  </span>
                  <span className="kit-tag" style={{ position: 'absolute', right: 18, bottom: 18, opacity: prog(t, 83.6, 0.4) }}>
                    After
                  </span>
                  {/* "lighter bottom section" — strategy row of the revised image */}
                  <div
                    style={{
                      position: 'absolute',
                      left: (553 / 1330) * W,
                      top: (437 / 748) * H,
                      width: (760 / 1330) * W,
                      height: (230 / 748) * H,
                      borderRadius: 16,
                      border: `4px solid ${LIME}`,
                      opacity: prog(t, 85.12, 0.45) * (1 - prog(t, 88.0, 0.4)),
                    }}
                  />
                </Slide>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 9 — Comment */}
      <Scene t={t} index={9} pad={false}>
        <AppWindow
          t={t}
          start={88.68}
          src={SHOT.comment}
          {...WIN}
          cam={[{ at: 92.4, x: 1260, y: 600, s: 2.0 }]}
          cursor={[
            { at: 88.9, x: 1000, y: 700 },
            { at: 90.64, x: 1300, y: 862, click: true },
            { at: 92.0, x: 1162, y: 556, click: true, dur: 0.7 },
          ]}
          rings={[
            { at: 91.44, until: 92.3, x: 1124, y: 845, w: 370, h: 34 },
            { at: 92.96, x: 1148, y: 533, w: 336, h: 44, spot: true },
          ]}
          steps={[
            { at: 90.16, text: 'Open the image' },
            { at: 91.44, text: 'Comment' },
            { at: 92.24, text: 'Point to the exact spot' },
          ]}
        />
      </Scene>

      {/* 10 — Re-check + download */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow
          t={t}
          start={95.52}
          src={SHOT.revisedView}
          {...WIN}
          cursor={[
            { at: 99.2, x: 1300, y: 600 },
            { at: 99.88, x: 1714, y: 28, click: true },
          ]}
          rings={[
            { at: 97.6, until: 99.7, x: 846, y: 494, w: 755, h: 230 },
            { at: 100.68, x: 1697, y: 10, w: 34, h: 34, spot: true },
          ]}
          steps={[
            { at: 95.76, text: 'Check the whole image again' },
            { at: 100.68, text: 'Download' },
          ]}
        >
          {(() => {
            const p = prog(t, 95.76, 2.2, IN_OUT);
            if (p <= 0 || p >= 1) return null;
            return <div style={{ position: 'absolute', left: 295, width: 1330, top: 61 + p * 748 - 3, height: 6, background: LIME, boxShadow: '0 0 30px 8px rgba(102,198,28,.35)' }} />;
          })()}
        </AppWindow>
      </Scene>

      {/* 11 — My images */}
      <Scene t={t} index={11} pad={false}>
        <div className="kit-h2" style={{ position: 'absolute', left: 80, top: 160, width: 520, ...enter(t, 101.7, { dur: 0.8, y: 30 }) }}>
          Find it later in <span className="kit-mark" style={markStyle(t, 104.16)}>My images.</span>
        </div>
        <AppWindow
          t={t}
          start={101.52}
          src={SHOT.myImages}
          imgW={970}
          imgH={425}
          left={680}
          top={190}
          width={1160}
          title="chatgpt.com/images"
          numbered="dot" dotSize={14}
          rings={[
            { at: 103.2, until: 104.0, x: 10, y: 205, w: 32, h: 32 },
            { at: 104.16, x: 512, y: 77, w: 104, h: 34, spot: true },
          ]}
          steps={[
            { at: 103.2, text: 'Images' },
            { at: 104.16, text: 'My images' },
          ]}
        />
      </Scene>

      {/* 12 — Still → GIF */}
      <Scene t={t} index={12} pad={false}>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 120, textAlign: 'center' }}>
          <div className="kit-h2" style={enter(t, 106.4, { dur: 0.8, y: 30 })}>
            Turn a visual into a <span className="kit-mark" style={markStyle(t, 108.08)}>GIF.</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60 }}>
          <div style={{ ...enter(t, 109.44, { y: 30, easing: BACK }) }}>
            <div className="kit-label">From a prompt</div>
            <ChatBox w={620} text={typed(t, 109.92, 'Make a short looping GIF of…', 1.0)} caret={t > 109.8 && t < 111.0} />
          </div>
          <div className="kit-h3" style={{ color: MUTED, ...enter(t, 110.68, { y: 0 }) }}>or</div>
          <div style={enter(t, 110.96, { y: 30, easing: BACK })}>
            <div className="kit-label">Animate a still image</div>
            <Slide w={720} h={360}>
              <Fill src={t < 111.84 ? SHOT.gif[0] : SHOT.gif[gifFrame(t, 111.84)]} />
              <span className="kit-tag" style={{ position: 'absolute', right: 14, top: 14, background: t < 111.84 ? '#fff' : INK, color: t < 111.84 ? INK : '#fff', border: `2px solid ${LINE}` }}>
                {t < 111.84 ? 'Still' : '▶ GIF'}
              </span>
            </Slide>
          </div>
        </div>
      </Scene>

      {/* 13 — GIF prompt */}
      <Scene t={t} index={13} pad={false}>
        <AppWindow
          t={t}
          start={113.2}
          src={SHOT.gifPrompt}
          {...WIN}
          cam={[
            { at: 113.4, x: 1100, y: 280, s: 1.6 },
            { at: 123.3, x: 986, y: 560, s: 1.15 },
          ]}
          rings={[
            { at: 116.72, until: 120.4, x: 843, y: 233, w: 515, h: 52 },
            { at: 121.44, until: 122.6, x: 843, y: 233, w: 515, h: 52, spot: true },
            { at: 122.8, until: 123.6, x: 843, y: 259, w: 515, h: 52, spot: true },
          ]}
          steps={[
            { at: 113.44, text: 'Same chat' },
            { at: 121.44, text: 'Say what moves' },
            { at: 122.8, text: 'Say what stays fixed' },
          ]}
        />
      </Scene>

      {/* 14 — Watch the loop */}
      <Scene t={t} index={14} pad={false}>
        {(() => {
          const f = gifFrame(t, 124.78);
          const cols = [
            [930, 107],
            [1042, 92],
            [1135, 81],
            [1220, 99],
            [1322, 95],
          ];
          const order = prog(t, 128.32, 0.4) * (1 - prog(t, 130.2, 0.3));
          return (
            <AppWindow
              t={t}
              start={124.78}
              src={SHOT.gifPlayback}
              {...WIN}
              rings={[
                { at: 130.4, until: 132.5, x: 728, y: 188, w: 475, h: 52 },
                { at: 130.88, until: 132.5, x: 512, y: 196, w: 92, h: 26 },
                { at: 132.72, x: 707, y: 703, w: 505, h: 48, spot: true },
              ]}
              steps={[
                { at: 125.0, text: 'Watch the full loop' },
                { at: 128.32, text: 'Strategies light up in order' },
                { at: 130.4, text: 'Text and logos stay steady' },
                { at: 132.72, text: 'The loop restarts smoothly' },
              ]}
            >
              <Img src={SHOT.gif[f]} style={{ position: 'absolute', left: 480, top: 182, width: 960, height: 480, borderRadius: 14 }} />
              {f > 0 && <Box x={cols[f - 1][0]} y={504} w={cols[f - 1][1]} h={86} a={order} />}
              {/* playhead on the frame strip */}
              <div style={{ position: 'absolute', left: 757 + ((f + 0.5) / 6) * 350, top: 707, width: 3, height: 40, background: '#2F80ED' }} />
            </AppWindow>
          );
        })()}
      </Scene>

      {/* 15 — Playback speed */}
      <Scene t={t} index={15} pad={false}>
        <AppWindow
          t={t}
          start={135.12}
          src={SHOT.speed}
          {...WIN}
          cam={[
            { at: 135.3, x: 1150, y: 560, s: 1.6 },
            { at: 139.3, x: 960, y: 800, s: 1.5 },
          ]}
          cursor={[
            { at: 135.5, x: 900, y: 640 },
            { at: 136.32, x: 1140, y: 728, click: true },
            { at: 137.9, x: 1150, y: 458, click: true, dur: 0.6 },
          ]}
          rings={[
            { at: 137.12, until: 139.2, x: 1117, y: 395, w: 76, h: 302, spot: true },
            { at: 139.84, x: 578, y: 883, w: 765, h: 50 },
          ]}
          steps={[
            { at: 137.12, text: 'Adjust the playback speed' },
            { at: 139.84, text: 'Or ask ChatGPT to slow it down' },
          ]}
        >
          {t >= 139.84 && (
            <div className="kit-ui" style={{ position: 'absolute', left: 622, top: 892, width: 520, height: 32, background: '#fff', fontSize: 17, lineHeight: '32px', color: INK }}>
              {typed(t, 139.84, 'Slow the animation down.', 1.4)}
            </div>
          )}
        </AppWindow>
      </Scene>

      {/* 16 — Same subject, every time */}
      <Scene t={t} index={16}>
        <div className="kit-h2" style={{ textAlign: 'center', ...enter(t, 143.7, { dur: 0.8, y: 30 }) }}>
          The same subject, <span className="kit-mark" style={markStyle(t, 145.6)}>every time.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, marginTop: 90 }}>
          {[
            ['person', 'Person', 145.92],
            ['box', 'Product', 146.8],
            ['mascot', 'Mascot', 147.28],
          ].map(([icon, label, at], i) => {
            const merge = prog(t, 148.48, 0.8, IN_OUT);
            return (
              <div
                key={label as string}
                style={{
                  ...enter(t, at as number, { y: 30, easing: BACK }),
                  transform: `${enter(t, at as number, { y: 30, easing: BACK }).transform} translateX(${merge * (1 - i) * 290}px) scale(${1 - merge * 0.3})`,
                  opacity: (enter(t, at as number).opacity as number) * (1 - merge),
                }}
              >
                <div className="kit-card kit-ui" style={{ width: 250, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
                  {icon === 'mascot' ? <Img src={SHOT.smiley} style={{ width: 110, height: 108, borderRadius: 12 }} /> : <Icon kind={icon as 'box'} size={96} />}
                  <div style={{ fontSize: 30, fontWeight: 600 }}>{label as string}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: -150, ...enter(t, 149.08, { y: 20, scale: 0.7, easing: BACK }) }}>
          <Pill on style={{ fontSize: 34, padding: '18px 34px', boxShadow: '0 16px 40px rgba(0,0,0,.12)' }}>
            <Img src={SHOT.smiley} style={{ width: 56, height: 55, borderRadius: 8 }} /> Saved reference photo
          </Pill>
        </div>
      </Scene>

      {/* 17 — Save the reference */}
      <Scene t={t} index={17} pad={false}>
        <AppWindow
          t={t}
          start={150.64}
          src={SHOT.saveReq}
          {...WIN}
          cam={[{ at: 150.8, x: 970, y: 450, s: 1.5 }]}
          rings={[
            { at: 152.4, until: 154.4, x: 615, y: 357, w: 122, h: 120, spot: true },
            { at: 154.56, x: 617, y: 503, w: 705, h: 52, spot: true },
          ]}
          steps={[
            { at: 152.4, text: 'Upload the photo in a regular chat' },
            { at: 154.56, text: 'Ask ChatGPT to save it as a reference' },
            { at: 157.44, text: 'Give it a name' },
          ]}
        >
          <div style={{ position: 'absolute', left: 1044, top: 505, width: 96, height: 24, background: 'rgba(102,198,28,.35)', borderRadius: 4, opacity: prog(t, 157.44, 0.3) }} />
        </AppWindow>
        <div style={{ position: 'absolute', right: 80, top: 28, zIndex: 5, ...enter(t, 150.7, { y: -16, easing: BACK }) }}>
          <Pill style={{ fontSize: 24, padding: '8px 18px 8px 22px', boxShadow: '0 8px 24px rgba(0,0,0,.08)' }}>
            Memory <Toggle on={prog(t, 151.4, 0.3)} w={56} />
          </Pill>
        </div>
      </Scene>

      {/* 18 — Saved */}
      <Scene t={t} index={18} pad={false}>
        <AppWindow
          t={t}
          start={157.8}
          src={SHOT.saved}
          {...WIN}
          cam={[{ at: 157.8, x: 870, y: 470, s: 1.6, dur: 0.01 }]}
          rings={[{ at: 158.0, x: 601, y: 406, w: 282, h: 28, spot: true }]}
          steps={[{ at: 157.9, text: 'Saved as DemoSmiley' }]}
        />
      </Scene>

      {/* 19 — Images > My images > Add reference */}
      <Scene t={t} index={19} pad={false}>
        <AppWindow
          t={t}
          start={159.2}
          src={SHOT.myImages}
          imgW={970}
          imgH={425}
          left={240}
          top={110}
          width={1440}
          title="chatgpt.com/images"
          numbered="dot" dotSize={14}
          cursor={[
            { at: 159.4, x: 300, y: 330 },
            { at: 160.3, x: 560, y: 94, click: true, dur: 0.6 },
            { at: 161.5, x: 348, y: 194, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 159.36, until: 160.5, x: 10, y: 205, w: 32, h: 32 },
            { at: 160.9, until: 162.1, x: 512, y: 77, w: 104, h: 34 },
            { at: 162.3, until: 163.6, x: 308, y: 176, w: 80, h: 36, spot: true },
          ]}
        />
        <div style={{ position: 'absolute', left: 1180, top: 150, zIndex: 4, ...enter(t, 162.88, { y: 40, scale: 0.9, easing: BACK }) }}>
          <Img src={SHOT.addRef} style={{ width: 430, borderRadius: 22, boxShadow: '0 30px 80px rgba(0,0,0,.25)', display: 'block' }} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center', zIndex: 5, ...enter(t, 164.08, { y: 24 }) }}>
          <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px', fontSize: 30, boxShadow: '0 16px 40px rgba(0,0,0,.1)' }}>
            <Cross size={36} /> Saving references isn't available in{' '}
            <span className="kit-mark" style={{ ...markStyle(t, 167.12), fontWeight: 600 }}>
              Temporary Chat
            </span>
          </div>
        </div>
      </Scene>

      {/* 20 — @ the reference */}
      <Scene t={t} index={20} pad={false}>
        {t < 174.0 && (
          <AppWindow
            t={t}
            start={169.44}
            src={SHOT.editPrompt}
            {...WIN}
            cam={[{ at: 169.6, x: 700, y: 260, s: 1.35 }]}
            rings={[{ at: 170.72, x: 76, y: 12, w: 162, h: 30, spot: true }]}
            steps={[{ at: 170.72, text: 'Back to the infographic conversation' }]}
          />
        )}
        {t >= 173.4 && (
          <AppWindow
            t={t}
            start={173.4}
            src={SHOT.picker}
            imgW={850}
            imgH={302}
            left={235}
            top={200}
            width={1450}
            title="chatgpt.com"
            numbered="dot" dotSize={14}
            cursor={[
              { at: 176.2, x: 560, y: 120 },
              { at: 176.96, x: 128, y: 274, click: true },
            ]}
            rings={[{ at: 177.76, x: 62, y: 257, w: 750, h: 32, spot: true }]}
            steps={[
              { at: 174.04, text: 'Type @ and the first few letters' },
              { at: 177.76, text: 'Select the saved reference' },
            ]}
          >
            {/* types "@DemoS" on the clock */}
            <div style={{ position: 'absolute', left: 294 + prog(t, 174.04, 2.0, Easing.linear) * 82, top: 176, width: 84 - prog(t, 174.04, 2.0, Easing.linear) * 82, height: 28, background: '#fff' }} />
            <div style={{ position: 'absolute', left: 52, top: 220, width: 770, height: 82, background: '#fff', opacity: 1 - prog(t, 175.4, 0.3) }} />
          </AppWindow>
        )}
      </Scene>

      {/* 21 — Keynote prompt */}
      <Scene t={t} index={21} pad={false}>
        <AppWindow
          t={t}
          start={179.56}
          src={SHOT.keynotePrompt}
          {...WIN}
          cam={[{ at: 179.7, x: 985, y: 470, s: 1.5 }]}
          rings={[{ at: 183.16, x: 617, y: 430, w: 672, h: 52, spot: true }]}
          steps={[
            { at: 179.96, text: 'The infographic is already in this chat' },
            { at: 183.16, text: 'Ask for the illustration' },
          ]}
        />
      </Scene>

      {/* 22 — Same style */}
      <Scene t={t} index={22} pad={false}>
        <div className="kit-h2" style={{ position: 'absolute', left: 80, right: 80, top: 90, textAlign: 'center', ...enter(t, 185.0, { dur: 0.8, y: 30 }) }}>
          A keynote illustration, <span className="kit-mark" style={markStyle(t, 188.44)}>in the same style.</span>
        </div>
        <div style={{ position: 'absolute', left: 110, top: 300, ...enter(t, 185.2, { x: -40, y: 0 }) }}>
          <div className="kit-label">Infographic</div>
          <Slide w={640} h={360}>
            <Fill src={SHOT.revised} />
          </Slide>
        </div>
        <div style={{ position: 'absolute', left: 860, top: 260, ...enter(t, 186.08, { x: 40, y: 0, easing: BACK }) }}>
          <div className="kit-label">Illustration</div>
          <Slide w={940} h={620}>
            <Fill src={SHOT.keynote} fit="cover" />
          </Slide>
        </div>
        <div style={{ position: 'absolute', left: 110, top: 760, display: 'flex', gap: 14, flexWrap: 'wrap', width: 680 }}>
          {[
            [LIME, 'Green accents'],
            [INK, 'Black line icons'],
            ['#fff', 'White background'],
          ].map(([c, label], i) => (
            <div key={label} style={enter(t, 188.64 + i * 0.25, { y: 14, easing: BACK })}>
              <Pill style={{ fontSize: 22, padding: '10px 18px' }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: c, border: `2px solid ${LINE}` }} /> {label}
              </Pill>
            </div>
          ))}
        </div>
      </Scene>

      {/* 23 — Reuse in other chats */}
      <Scene t={t} index={23} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 130, width: 760 }}>
          <div className="kit-h2" style={enter(t, 190.4, { dur: 0.8, y: 30 })}>
            Reuse it <span className="kit-mark" style={markStyle(t, 192.24)}>in other chats.</span>
          </div>
          <div style={{ position: 'relative', marginTop: 70, height: 420 }}>
            <div style={{ position: 'absolute', left: 0, top: 160, ...enter(t, 190.6, { y: 20, easing: BACK }) }}>
              <Pill on style={{ fontSize: 28 }}>
                <Img src={SHOT.smiley} style={{ width: 46, height: 45, borderRadius: 8 }} /> DemoSmiley
              </Pill>
            </div>
            <svg width={760} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
              {[40, 210, 380].map((y, i) => {
                const p = prog(t, 192.24 + i * 0.25, 0.6, IN_OUT);
                return <path key={y} d={`M 270 192 C 360 192, 360 ${y}, ${270 + 170 * p} ${192 + (y - 192) * p}`} stroke={LIME} strokeWidth={4} fill="none" opacity={p > 0 ? 1 : 0} />;
              })}
            </svg>
            {['Keynote deck', 'All-hands slides', 'Strategy review'].map((name, i) => (
              <div key={name} className="kit-card kit-ui" style={{ position: 'absolute', left: 460, top: [10, 180, 350][i], width: 290, padding: '14px 20px', fontSize: 24, display: 'flex', alignItems: 'center', gap: 12, ...enter(t, 192.5 + i * 0.25, { x: 24, y: 0 }) }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: LIME }} /> {name}
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 300, ...enter(t, 193.6, { y: 30 }) }}>
          <div className="kit-label">Not in the suggestions?</div>
          <ChatBox
            w={760}
            text={t < 195.84 ? typed(t, 193.84, '@Demo', 0.6) : 'Create a flat illustration of this character'}
            caret
            attach={
              t >= 195.84 ? (
                <div style={{ marginBottom: 12, ...enter(t, 195.84, { y: -60, scale: 0.6, easing: BACK }) }}>
                  <Img src={SHOT.smiley} style={{ width: 96, height: 94, borderRadius: 14, border: `2px solid ${LINE}` }} />
                </div>
              ) : null
            }
          >
            {t >= 194.4 && t < 195.84 && (
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: 0, top: '100%', marginTop: 10, width: 760, padding: '16px 22px', fontSize: 24, color: MUTED, ...enter(t, 194.4, { y: -10, dur: 0.3 }) }}>
                No matching references
              </div>
            )}
          </ChatBox>
          <div style={{ marginTop: 26, ...enter(t, 195.84, { y: 14 }) }}>
            <Pill on style={{ fontSize: 26 }}>
              <Icon kind="clip" size={30} /> Attach it directly
            </Pill>
          </div>
        </div>
      </Scene>

      {/* 24 — Aspect ratio + editable labels */}
      <Scene t={t} index={24} pad={false}>
        {(() => {
          const wide = prog(t, 201.68, 1.0, IN_OUT);
          const w = 560 + (960 - 560) * wide;
          const h = 560 + (540 - 560) * wide;
          return (
            <>
              <div style={{ position: 'absolute', left: 80, top: 170, width: 640 }}>
                <div className="kit-h2" style={enter(t, 198.1, { dur: 0.8, y: 30 })}>
                  Choose the <span className="kit-mark" style={markStyle(t, 198.4)}>aspect ratio</span> up front.
                </div>
                <div style={{ marginTop: 50, ...enter(t, 202.92, { y: 20 }) }}>
                  <ChatBox w={620} text={typed(t, 202.92, '…for a 16:9 widescreen slide.', 1.0)} />
                </div>
                <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, marginTop: 50, ...enter(t, 204.4, { x: -24, y: 0 }) }}>
                  <Icon kind="pen" size={40} /> Labels you update often: editable text in the slide.
                </div>
              </div>
              <div style={{ position: 'absolute', left: 820 + (960 - w) / 2, top: 180 + (560 - h) / 2, ...enter(t, 198.3, { y: 30 }) }}>
                <Slide w={w} h={h}>
                  <Fill src={SHOT.revised} />
                  <span className="kit-tag" style={{ position: 'absolute', right: 14, top: 14, background: INK, color: '#fff' }}>
                    {wide < 0.5 ? '1:1' : '16:9'}
                  </span>
                  {t >= 206.24 && (
                    <div
                      className="kit-ui"
                      style={{
                        position: 'absolute',
                        right: 24,
                        bottom: 24,
                        padding: '10px 16px',
                        background: '#fff',
                        border: '3px dashed #2F80ED',
                        borderRadius: 8,
                        fontSize: 26,
                        fontWeight: 600,
                        ...enter(t, 206.24, { y: 10, scale: 0.8, easing: BACK }),
                      }}
                    >
                      {typed(t, 206.8, 'Updated: Q3 2026', 0.9)}
                      <span style={{ display: 'inline-block', width: 2, height: 26, background: '#2F80ED', marginLeft: 3, verticalAlign: -4 }} />
                    </div>
                  )}
                </Slide>
              </div>
            </>
          );
        })()}
      </Scene>

      {/* 25 — Plan limits */}
      <Scene t={t} index={25}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 760px', gap: 80, alignItems: 'center' }}>
          <div>
            <div className="kit-h2" style={enter(t, 209.6, { dur: 0.8, y: 30 })}>
              Limits <span className="kit-mark" style={markStyle(t, 210.8)}>vary by plan.</span>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 212.0, { y: 14 }) }}>
              Check the account you'll actually use.
            </p>
          </div>
          <div className="kit-card kit-ui" style={{ padding: '34px 40px', ...enter(t, 209.8, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600 }}>
              <Icon kind="gauge" size={44} /> Image generation
            </div>
            <div style={{ height: 14, borderRadius: 7, background: '#F1F1EC', marginTop: 18, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${20 + 55 * prog(t, 210.4, 1.4, IN_OUT)}%`, background: LIME, borderRadius: 7 }} />
            </div>
            <div style={{ height: 2, background: LINE, margin: '30px 0' }} />
            {[
              ['GIFs', 212.72],
              ['Saved references', 213.36],
            ].map(([label, at]) => (
              <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, marginBottom: 18, ...enter(t, at as number, { x: 24, y: 0 }) }}>
                <div style={{ transform: `scale(${prog(t, 214.68, 0.45, BACK)})` }}>
                  <Check size={36} />
                </div>
                {label as string}
                <span style={{ marginLeft: 'auto', color: MUTED, fontSize: 24, opacity: prog(t, 214.68, 0.4) }}>available?</span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: MUTED, marginTop: 10, ...enter(t, 215.4, { y: 10 }) }}>
              <Icon kind="user" size={34} /> In the account you'll use
            </div>
          </div>
        </div>
      </Scene>

      {/* 26 — Closing */}
      <Scene t={t} index={26} padStyle={{ opacity: 1 - prog(t, 231.6, 0.9, Easing.in(Easing.quad)) }}>
        <div style={{ display: 'flex', gap: 16 }}>
          {[
            ['Keynote', 218.0],
            ['All-hands', 218.84],
            ['Strategy review', 219.76],
          ].map(([label, at]) => (
            <div key={label as string} style={enter(t, at as number, { y: 14, easing: BACK })}>
              <Pill style={{ fontSize: 26, padding: '10px 22px' }}>{label as string}</Pill>
            </div>
          ))}
        </div>
        <div className="kit-h1" style={{ fontSize: 88, marginTop: 40, ...enter(t, 221.08, { dur: 0.9, y: 34 }) }}>
          Pick <span className="kit-mark" style={markStyle(t, 221.44)}>one idea</span> your audience needs to understand.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 70 }}>
          {[
            ['Start with the source', 224.56],
            ['Give a clear brief', 225.84],
            ['Check the visual', 228.32],
          ].map(([label, at], i) => (
            <React.Fragment key={label as string}>
              {i > 0 && <div style={{ fontSize: 40, color: MUTED, ...enter(t, at as number, { y: 0 }) }}>→</div>}
              <div style={enter(t, at as number, { y: 20, easing: BACK })}>
                <Pill on={t >= (at as number)}>
                  <span style={{ width: 34, height: 34, borderRadius: '50%', background: LIME, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 700 }}>{i + 1}</span>
                  {label as string}
                </Pill>
              </div>
            </React.Fragment>
          ))}
          <div style={{ marginLeft: 20, ...enter(t, 229.72, { x: 40, y: 0, easing: BACK }) }}>
            <Slide w={300} h={169}>
              <Fill src={SHOT.revised} />
            </Slide>
          </div>
        </div>
      </Scene>

      {/* Chapter chip (the on-screen step markers; the VO doesn't say them) */}
      {chapter && t >= 15.0 && (
        <div style={{ position: 'absolute', left: 80, top: 30, zIndex: 50, ...enter(t, chapter[0], { y: -14, dur: 0.6 }) }}>
          <div className="kit-label" style={{ margin: 0, fontSize: 20, background: '#fff', padding: '8px 18px 8px 0', borderRadius: 8 }}>
            {chapter[1]}
          </div>
        </div>
      )}

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const ChatGPTImagesDeck: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CHATGPT_IMAGES_DECK_TITLE_FRAMES}>
      <TitleCardGreen label="CHATGPT" title="ChatGPT Images for your deck" />
    </Sequence>
    <Sequence from={CHATGPT_IMAGES_DECK_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
