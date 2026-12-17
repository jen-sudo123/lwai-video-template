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
  RED,
  enter,
  makeScene,
  markStyle,
  prog,
} from '../kit';

loadSerif();
loadSans();

// HeyGen avatars: custom screenshot demo (Lead with AI), built with src/kit.
// Every cue is in SECONDS of the VO (audio/heygen-avatars.mp3, Daan on ElevenLabs v4, 251.76s),
// from the Scribe word timestamps in src/data/heygen-avatars.transcript.json. A 90-frame green title
// card opens the video; the VO and every scene start after it.
// Screenshots: heygen-avatars/images/01..14.jpg (1920x958). 05 (blank) and 15 (shows a copyrighted
// cartoon character) are deliberately not used.

export const HEYGEN_AVATARS_DURATION_S = 253.2;
export const HEYGEN_AVATARS_TITLE_FRAMES = 90;

// [start, label] — the label list feeds the preview page's scene list.
export const HEYGEN_AVATARS_SCENES: [number, string][] = [
  [0, 'Record yourself less'],
  [12.4, 'The same explanation, again'],
  [21.9, 'Scripts, not cameras'],
  [34.7, 'One avatar, dozens of videos'],
  [43.9, 'How it works'],
  [76.9, 'Dashboard > Avatar'],
  [83.4, 'My Avatars > New Avatar'],
  [92.2, 'Myself or a new character'],
  [106.4, 'Get started'],
  [111.4, 'Upload or generate'],
  [118.1, 'Describe the look'],
  [137.1, 'Generate preview + save'],
  [142.8, 'Choose a voice'],
  [154.2, 'Use in a video'],
  [158.7, 'Guided creation'],
  [161.9, '1 · Look'],
  [172.9, '2 · Script'],
  [188.7, '3 · Delivery'],
  [200.2, 'Voice, preview, pronunciation'],
  [216.4, 'Avatar model'],
  [222.6, 'Generate video'],
  [226.0, 'Use it anywhere'],
  [232.7, 'Review before sharing'],
  [241.4, 'Be transparent'],
];
const STARTS = HEYGEN_AVATARS_SCENES.map(([s]) => s);
const Scene = makeScene(STARTS, 0.5);

const IMG_H = 958;
const WIN = { top: 118, width: 1440, title: 'app.heygen.com', imgH: IMG_H } as const;

// Browser previews inject the images as data URIs through the staticFile shim.
const shot = (n: string): string => staticFile(`heygen-avatars/images/${n}.jpg`);

// ── Small visual pieces ────────────────────────────────────────────────────
const CameraIcon: React.FC<{ size?: number; rec?: boolean }> = ({ size = 56, rec }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <rect x="2" y="6" width="14" height="12" rx="2.5" fill="#fff" stroke={INK} strokeWidth="1.5" />
    <path d="M16 10.5l5-3v9l-5-3z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    {rec && <circle cx="6" cy="10" r="1.8" fill={RED} />}
  </svg>
);
const DocIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M5 2.5h10l4 4v15H5z" fill="#fff" stroke={GREEN} strokeWidth="1.5" strokeLinejoin="round" />
    {[9, 12, 15, 18].map((y, i) => (
      <rect key={y} x="8" y={y - 0.6} width={i === 3 ? 5 : 8} height="1.3" rx=".6" fill={i === 0 ? LIME : '#B8B8B0'} />
    ))}
  </svg>
);
const Wave: React.FC<{ t: number; at: number; w?: number; h?: number; bars?: number; color?: string }> = ({ t, at, w = 180, h = 50, bars = 18, color = LIME }) => {
  const on = prog(t, at, 0.5);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: w, height: h, opacity: on }}>
      {Array.from({ length: bars }).map((_, i) => {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + t * 7 + i * i * 0.3));
        return <div key={i} style={{ flex: 1, height: h * a * on, borderRadius: 3, background: color }} />;
      })}
    </div>
  );
};
const Thumb: React.FC<{ w: number; style?: React.CSSProperties; pos?: string; play?: boolean }> = ({ w, style, pos = '50% 40%', play = true }) => (
  <div style={{ width: w, height: (w * 9) / 16, borderRadius: Math.max(6, w / 22), overflow: 'hidden', position: 'relative', boxShadow: '0 8px 24px rgba(20,40,10,.14)', flex: 'none', ...style }}>
    <Img src={shot('alex-wide')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} />
    {play && (
      <div style={{ position: 'absolute', left: '50%', top: '50%', width: w / 5, height: w / 5, marginLeft: -w / 10, marginTop: -w / 10, borderRadius: '50%', background: 'rgba(255,255,255,.88)', display: 'grid', placeItems: 'center' }}>
        <div style={{ width: 0, height: 0, borderTop: `${w / 30}px solid transparent`, borderBottom: `${w / 30}px solid transparent`, borderLeft: `${w / 20}px solid ${INK}`, marginLeft: w / 90 }} />
      </div>
    )}
  </div>
);
const Face: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', flex: 'none', border: `4px solid #fff`, boxShadow: `0 0 0 3px ${LIME}, 0 12px 30px rgba(20,40,10,.18)`, ...style }}>
    <Img src={shot('alex-face')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  </div>
);
const Section: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => (
  <div className="kit-label" style={{ position: 'absolute', left: 240, top: 48, margin: 0, ...enter(t, at, { y: 10 }) }}>
    {text}
  </div>
);
const Btn: React.FC<{ t: number; at: number; label: string; dark?: boolean }> = ({ t, at, label, dark = true }) => {
  const p = t >= at && t < at + 0.3 ? 1 - 0.08 * Math.sin(((t - at) / 0.3) * Math.PI) : 1;
  return (
    <div className="kit-ui" style={{ display: 'inline-flex', padding: '16px 34px', borderRadius: 999, fontSize: 26, fontWeight: 600, background: dark ? INK : '#fff', color: dark ? '#fff' : INK, border: `2px solid ${dark ? INK : LINE}`, transform: `scale(${p})` }}>
      {label}
    </div>
  );
};

// ── Body ───────────────────────────────────────────────────────────────────
const HeygenAvatarsBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/heygen-avatars.mp3')} />}

      {/* 1 — Record yourself less */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 1.0, { y: 14 })}>HeyGen · AI avatars and video</div>
        <div className="kit-h1" style={enter(t, 2.2, { dur: 0.9, y: 34 })}>
          Record yourself <span className="kit-mark" style={markStyle(t, 7.0)}>less often.</span>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 110 }}>
          {[
            ['Presentations', 8.88],
            ['Updates', 10.2],
            ['Explainers', 10.72],
          ].map(([label, at]) => (
            <div key={label as string} className="kit-card" style={{ width: 520, padding: '40px 40px', display: 'flex', alignItems: 'center', gap: 26, ...enter(t, at as number, { y: 30, easing: BACK }) }}>
              <CameraIcon size={84} rec />
              <div className="kit-h3" style={{ fontSize: 46 }}>{label as string}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 2 — The same explanation, again */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 12.6, { y: 14 })}>The problem</div>
        <div className="kit-h2" style={enter(t, 12.8, { dur: 0.8, y: 30 })}>
          The same explanation, <span className="kit-mark" style={markStyle(t, 15.6)}>again and again.</span>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 80 }}>
          {[
            ['Deck walkthrough', 17.36, 7],
            ['Async update', 18.64, 12],
            ['Onboarding explainer', 20.0, 5],
          ].map(([label, at, n]) => {
            const take = Math.max(1, Math.round(prog(t, (at as number) + 0.4, 1.6, Easing.out(Easing.quad)) * (n as number)));
            return (
              <div key={label as string} className="kit-card" style={{ width: 560, padding: '38px 40px', ...enter(t, at as number, { y: 30 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <CameraIcon size={72} rec />
                  <span className="kit-tag" style={{ background: '#FDECE4', color: RED, fontSize: 22 }}>Take {take}</span>
                </div>
                <div className="kit-h3" style={{ marginTop: 28, fontSize: 46 }}>{label as string}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 18 }}>
                  {Array.from({ length: n as number }).map((_, i) => (
                    <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: i < take ? '#F3B9A0' : '#EFEFEA' }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 3 — Scripts, not cameras */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 22.1, { y: 14 })}>With HeyGen</div>
        <div className="kit-h2" style={enter(t, 22.3, { dur: 0.8, y: 30 })}>Create your avatar once.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 64 }}>
          <div style={{ display: 'flex', gap: 30 }}>
            <div className="kit-card" style={{ width: 380, padding: 34, textAlign: 'center', ...enter(t, 25.6, { y: 30, easing: BACK }) }}>
              <Face size={190} style={{ margin: '0 auto' }} />
              <div className="kit-h3" style={{ fontSize: 40, marginTop: 24 }}>A digital you</div>
            </div>
            <div className="kit-card" style={{ width: 380, padding: 34, textAlign: 'center', ...enter(t, 27.52, { y: 30, easing: BACK }) }}>
              <div style={{ width: 190, height: 190, margin: '0 auto', borderRadius: '50%', background: LIME_SOFT, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 3px ${LIME}` }}>
                <svg width="116" height="116" viewBox="0 0 24 24">
                  <circle cx="12" cy="8.5" r="4" fill="#fff" stroke={GREEN} strokeWidth="1.4" />
                  <path d="M4 21c.8-4.4 4-6.5 8-6.5s7.2 2.1 8 6.5" fill="#fff" stroke={GREEN} strokeWidth="1.4" />
                  <path d="M19 2.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill={LIME} />
                </svg>
              </div>
              <div className="kit-h3" style={{ fontSize: 40, marginTop: 24 }}>A new character</div>
            </div>
          </div>
          <div style={{ flex: 1, ...enter(t, 30.0, { x: 30, y: 0 }) }}>
            <div className="kit-ui" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>FROM THEN ON</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 26 }}>
              <div style={{ position: 'relative', opacity: 1 - 0.5 * prog(t, 32.2, 0.5) }}>
                <CameraIcon size={110} />
                <div style={{ position: 'absolute', right: -14, bottom: -6, ...enter(t, 32.2, { y: 0, scale: 0.4, easing: BACK }) }}><Cross size={44} /></div>
              </div>
              <Arrow t={t} at={31.0} w={130} />
              <div style={{ position: 'relative', ...enter(t, 31.32, { y: 0, scale: 0.6, easing: BACK }) }}>
                <DocIcon size={120} />
                <div style={{ position: 'absolute', right: -10, bottom: -4 }}><Check size={44} /></div>
              </div>
            </div>
            <p className="kit-body" style={{ marginTop: 30, ...enter(t, 31.5, { y: 14 }) }}>
              You <span className="kit-mark" style={markStyle(t, 31.6)}>write scripts</span>, not set up cameras.
            </p>
          </div>
        </div>
      </Scene>

      {/* 4 — One avatar, dozens of videos */}
      <Scene t={t} index={3}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 560, flex: 'none' }}>
            <Face size={220} style={enter(t, 35.28, { y: 0, scale: 0.6, easing: BACK })} />
            <div className="kit-h2" style={{ marginTop: 40, ...enter(t, 35.5, { y: 24 }) }}>One avatar.</div>
            <div className="kit-h2" style={{ ...enter(t, 36.88, { y: 24 }) }}>Dozens of videos.</div>
            <p className="kit-body kit-muted" style={{ marginTop: 30, ...enter(t, 38.8, { y: 14 }) }}>
              With a <span className="kit-mark" style={markStyle(t, 39.36)}>consistent presence</span> every time.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 18 }}>
            {Array.from({ length: 20 }).map((_, i) => {
              const hl = i === 12 && t >= 41.04;
              return (
                <div key={i} style={{ position: 'relative', ...enter(t, 36.9 + i * 0.07, { y: 0, scale: 0.5, dur: 0.45, easing: BACK }) }}>
                  <Thumb w={196} play={false} pos={`${30 + (i % 5) * 10}% ${30 + (i % 3) * 8}%`} style={{ boxShadow: hl ? `0 0 0 5px ${LIME}` : undefined, opacity: t >= 41.04 && !hl ? 0.45 : 1 }} />
                </div>
              );
            })}
          </div>
        </div>
        <div className="kit-tag" style={{ position: 'absolute', right: 80, top: 80, fontSize: 20, ...enter(t, 41.04, { y: -10, easing: BACK }) }}>Like the avatar you're watching</div>
      </Scene>

      {/* 5 — How it works */}
      <Scene t={t} index={4}>
        <div className="kit-label" style={enter(t, 44.04, { y: 14 })}>Behind the scenes</div>
        <div className="kit-h2" style={enter(t, 44.2, { dur: 0.8, y: 30 })}>Three main steps.</div>
        <div style={{ display: 'flex', gap: 34, marginTop: 56 }}>
          {[
            { n: 1, at: 48.12, end: 56.4, title: 'Build the avatar' },
            { n: 2, at: 56.5, end: 68.2, title: 'Animate the script' },
            { n: 3, at: 68.24, end: 999, title: 'Render the video' },
          ].map((c) => {
            const active = t >= c.at && t < c.end;
            return (
              <div key={c.n} className="kit-card" style={{ flex: 1, height: 520, padding: '28px 30px', borderColor: active ? LIME : LINE, background: active ? '#FBFDF7' : '#fff', boxShadow: active ? '0 18px 50px rgba(60,120,20,.14)' : 'none', ...enter(t, c.at, { y: 30 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 46, height: 46, borderRadius: '50%', background: active ? LIME : '#EDEDE8', color: active ? '#fff' : MUTED, display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 700, fontSize: 24 }}>{c.n}</div>
                  <div className="kit-h3" style={{ fontSize: 36 }}>{c.title}</div>
                </div>
                <div style={{ height: 400, position: 'relative', marginTop: 20 }}>
                  {c.n === 1 && (
                    <>
                      <div style={{ position: 'absolute', left: 10, top: 30, ...enter(t, 50.0, { x: -20, y: 0 }) }}>
                        <Thumb w={190} play={false} />
                        <div className="kit-ui" style={{ fontSize: 20, color: MUTED, marginTop: 10 }}>Images or footage</div>
                      </div>
                      <div style={{ position: 'absolute', right: 10, top: 44, width: 180, ...enter(t, 52.8, { x: 20, y: 0 }) }}>
                        <Wave t={t} at={52.8} w={180} h={78} bars={14} />
                        <div className="kit-ui" style={{ fontSize: 20, color: MUTED, marginTop: 10 }}>Selected or cloned voice</div>
                      </div>
                      <div style={{ position: 'absolute', left: '50%', top: 200, transform: 'translateX(-50%)', textAlign: 'center', ...enter(t, 54.96, { y: 20, scale: 0.6, easing: BACK }) }}>
                        <Face size={130} style={{ margin: '0 auto' }} />
                        <div className="kit-ui" style={{ fontSize: 24, fontWeight: 600, marginTop: 14 }}>Your digital avatar</div>
                      </div>
                    </>
                  )}
                  {c.n === 2 && (
                    <>
                      <div className="kit-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 16, ...enter(t, 57.52, { y: 14 }) }}>
                        <DocIcon size={44} />
                        <Wave t={t} at={59.44} w={300} h={40} bars={22} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 30 }}>
                        <Face size={120} style={{ ...enter(t, 60.44, { y: 0, scale: 0.7 }), transform: `${enter(t, 60.44, { y: 0, scale: 0.7 }).transform} rotate(${t > 61 && t < 68 ? Math.sin(t * 5) * 3 : 0}deg)` }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {[
                            ['Lip sync', 61.44],
                            ['Expressions', 62.52],
                            ['Gestures', 63.76],
                          ].map(([l, at]) => (
                            <div key={l as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, fontWeight: 600, ...enter(t, at as number, { x: -16, y: 0, easing: BACK }) }}>
                              <Check size={26} /> {l as string}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="kit-tag" style={{ marginTop: 34, ...enter(t, 66.64, { y: 10 }) }}>Depends on the model</div>
                    </>
                  )}
                  {c.n === 3 && (
                    <>
                      <div style={{ position: 'relative', width: 400, height: 225, margin: '10px auto 0' }}>
                        {/* background layer */}
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, overflow: 'hidden', transform: `translate(${(1 - prog(t, 70.72, 0.8, IN_OUT)) * 40}px, ${(1 - prog(t, 70.72, 0.8, IN_OUT)) * 40}px)`, opacity: prog(t, 70.72, 0.5) }}>
                          <Img src={shot('alex-wide')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(3px) brightness(1.05)' }} />
                        </div>
                        {/* avatar layer */}
                        <div style={{ position: 'absolute', left: 130, top: 30, ...enter(t, 69.68, { y: -30, x: -30 }) }}>
                          <Face size={140} />
                        </div>
                        {/* layout layer */}
                        <div style={{ position: 'absolute', left: 16, bottom: 16, right: 16, display: 'flex', justifyContent: 'space-between', ...enter(t, 71.28, { y: 20 }) }}>
                          <div style={{ background: '#fff', borderRadius: 8, padding: '6px 12px', fontFamily: 'Public Sans', fontWeight: 700, fontSize: 16 }}>Team update</div>
                          <div style={{ width: 34, height: 34, borderRadius: 8, background: LIME }} />
                        </div>
                      </div>
                      <div className="kit-ui" style={{ fontSize: 20, color: MUTED, textAlign: 'center', marginTop: 14, ...enter(t, 71.3, { y: 8 }) }}>Avatar + background + layout</div>
                      <div style={{ marginTop: 36, ...enter(t, 73.24, { y: 10 }) }}>
                        <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 600 }}>
                          <span>Rendering…</span>
                          <span>{Math.round(prog(t, 73.4, 3.4, Easing.inOut(Easing.quad)) * 100)}%</span>
                        </div>
                        <div style={{ height: 12, borderRadius: 6, background: '#EEEEE9', marginTop: 10, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${prog(t, 73.4, 3.4, Easing.inOut(Easing.quad)) * 100}%`, background: LIME }} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 6 — Dashboard > Avatar */}
      <Scene t={t} index={5} pad={false}>
        <Section t={t} at={77.1} text="Create an avatar" />
        <AppWindow
          {...WIN} t={t} start={76.9} src={shot('01')}
          cam={[{ at: 79.9, x: 420, y: 300, s: 1.6 }]}
          cursor={[{ at: 79.0, x: 900, y: 500 }, { at: 80.4, x: 50, y: 135, click: true }]}
          rings={[{ at: 81.2, x: 18, y: 108, w: 60, h: 62, spot: true }]}
          steps={[{ at: 78.76, text: 'HeyGen dashboard' }, { at: 81.2, text: 'Avatar' }]}
        />
      </Scene>

      {/* 7 — My Avatars > New Avatar */}
      <Scene t={t} index={6} pad={false}>
        <Section t={t} at={83.4} text="Create an avatar" />
        <AppWindow
          {...WIN} t={t} start={83.4} src={shot('02')}
          cam={[{ at: 83.6, x: 940, y: 260, s: 1.35 }, { at: 88.2, x: 1500, y: 160, s: 1.8 }]}
          cursor={[{ at: 85.0, x: 1000, y: 470 }, { at: 88.96, x: 1640, y: 46, click: true }]}
          rings={[
            { at: 84.16, until: 85.9, x: 553, y: 26, w: 112, h: 40 },
            { at: 86.12, until: 88.0, x: 558, y: 142, w: 755, h: 314 },
            { at: 89.76, x: 1570, y: 24, w: 136, h: 40, spot: true },
          ]}
          steps={[{ at: 84.16, text: 'My Avatars' }, { at: 89.76, text: 'New Avatar' }]}
        />
      </Scene>

      {/* 8 — Myself or a new character */}
      <Scene t={t} index={7} pad={false}>
        <Section t={t} at={92.2} text="Create an avatar" />
        <AppWindow
          {...WIN} t={t} start={92.2} src={shot('03')}
          cam={[{ at: 92.4, x: 960, y: 500, s: 1.75 }]}
          cursor={[{ at: 100.0, x: 1300, y: 760 }, { at: 104.2, x: 1120, y: 480, click: true }]}
          rings={[
            { at: 94.56, until: 98.7, x: 651, y: 382, w: 299, h: 268, spot: true },
            { at: 98.96, x: 970, y: 382, w: 299, h: 268, spot: true },
          ]}
          steps={[{ at: 94.56, text: 'Myself' }, { at: 98.96, text: 'A new character' }]}
        />
      </Scene>

      {/* 9 — Get started */}
      <Scene t={t} index={8} pad={false}>
        <Section t={t} at={106.4} text="Create an avatar" />
        <AppWindow
          {...WIN} t={t} start={106.4} src={shot('04')}
          cam={[{ at: 106.4, x: 900, y: 450, s: 1.7, dur: 0.01 }]}
          cursor={[{ at: 107.6, x: 1120, y: 520 }, { at: 109.6, x: 805, y: 495, click: true }]}
          rings={[{ at: 108.84, x: 748, y: 421, w: 112, h: 141, spot: true }]}
          steps={[{ at: 106.8, text: 'Get started' }, { at: 108.84, text: 'Appearance' }]}
        />
      </Scene>

      {/* 10 — Upload or generate */}
      <Scene t={t} index={9}>
        <div className="kit-label" style={enter(t, 111.5, { y: 14 })}>Appearance</div>
        <div className="kit-h2" style={enter(t, 111.6, { dur: 0.8, y: 30 })}>Upload a photo, or generate one.</div>
        <div style={{ display: 'flex', gap: 44, marginTop: 70 }}>
          <div className="kit-card" style={{ width: 640, padding: '34px 38px', opacity: t >= 116.96 ? 0.5 : 1, ...enter(t, 111.92, { y: 30 }) }}>
            <div className="kit-h3">Upload a photo</div>
            <div style={{ display: 'flex', gap: 40, marginTop: 34 }}>
              {[
                ['Computer', 113.04, 'M3 5h18v11H3zM8 20h8M12 16v4'],
                ['Phone', 113.84, 'M8 2.5h8a1.5 1.5 0 011.5 1.5v16a1.5 1.5 0 01-1.5 1.5H8A1.5 1.5 0 016.5 20V4A1.5 1.5 0 018 2.5zM11 18.5h2'],
              ].map(([l, at, d]) => (
                <div key={l as string} style={{ textAlign: 'center', ...enter(t, at as number, { y: 16, easing: BACK }) }}>
                  <svg width="90" height="90" viewBox="0 0 24 24"><path d={d as string} fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div className="kit-ui" style={{ fontSize: 24, marginTop: 8 }}>{l as string}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="kit-card" style={{ width: 640, padding: '34px 38px', borderColor: t >= 116.96 ? LIME : LINE, background: t >= 116.96 ? '#FBFDF7' : '#fff', position: 'relative', ...enter(t, 115.36, { y: 30 }) }}>
            <div className="kit-h3">Generate with AI</div>
            <div style={{ display: 'flex', gap: 18, marginTop: 34, alignItems: 'center' }}>
              <svg width="90" height="90" viewBox="0 0 24 24"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill={LIME} /></svg>
              <div className="kit-ui" style={{ fontSize: 26, color: MUTED }}>Describe it. AI creates it.</div>
            </div>
            <div style={{ position: 'absolute', right: 26, top: 26, ...enter(t, 116.96, { y: 0, scale: 0.4, easing: BACK }) }}><Check size={44} /></div>
          </div>
        </div>
      </Scene>

      {/* 11 — Describe the look */}
      <Scene t={t} index={10} pad={false}>
        <Section t={t} at={118.1} text="Create an avatar" />
        <AppWindow
          {...WIN} t={t} start={118.1} src={shot('06')}
          cam={[
            { at: 118.1, x: 950, y: 340, s: 1.7, dur: 0.01 },
            { at: 121.6, x: 950, y: 560, s: 2.0 },
            { at: 132.6, x: 950, y: 760, s: 1.6 },
          ]}
          rings={[
            { at: 119.28, until: 119.9, x: 662, y: 311, w: 281, h: 37 },
            { at: 120.4, until: 121.8, x: 662, y: 286, w: 581, h: 146 },
            { at: 124.08, until: 132.5, x: 662, y: 537, w: 581, h: 82, spot: true },
            { at: 134.6, until: 135.4, x: 662, y: 671, w: 581, h: 40 },
            { at: 135.52, until: 136.1, x: 662, y: 759, w: 581, h: 40 },
            { at: 136.16, x: 662, y: 847, w: 581, h: 40 },
          ]}
          overlay={
            <>
              {/* typed-in prompt: white covers that wipe off each line in time with the VO */}
              <div style={{ position: 'absolute', top: 543, height: 24, background: '#fff', left: 670 + prog(t, 124.08, 5.2, Easing.linear) * 545, width: 545 - prog(t, 124.08, 5.2, Easing.linear) * 545 }} />
              <div style={{ position: 'absolute', top: 565, height: 22, background: '#fff', left: 670 + prog(t, 130.16, 2.0, Easing.linear) * 215, width: 215 - prog(t, 130.16, 2.0, Easing.linear) * 215 }} />
            </>
          }
          steps={[{ at: 119.28, text: 'Name and characteristics' }, { at: 122.04, text: 'Describe the look' }, { at: 133.52, text: 'Orientation, pose, style' }]}
        />
      </Scene>

      {/* 12 — Generate preview + save */}
      <Scene t={t} index={11}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="kit-h2" style={enter(t, 137.2, { y: 24 })}>Pick a preview.</div>
          <div style={{ display: 'flex', gap: 20, ...enter(t, 137.3, { y: 10 }) }}>
            <Btn t={t} at={138.24} label="Generate Preview" dark={t < 141.0} />
            <div style={enter(t, 140.6, { x: 20, y: 0 })}><Btn t={t} at={141.6} label="Save" /></div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, marginTop: 50, width: 1100, marginLeft: 'auto', marginRight: 'auto' }}>
          {[
            ['50% 35%', 'saturate(1)'],
            ['40% 30%', 'saturate(.85) brightness(1.06)'],
            ['60% 45%', 'contrast(1.05) saturate(1.1)'],
            ['48% 25%', 'brightness(1.04) hue-rotate(-6deg)'],
          ].map(([pos, filter], i) => {
            const chosen = i === 1 && t >= 140.04;
            return (
              <div key={i} style={{ position: 'relative', ...enter(t, 138.7 + i * 0.18, { y: 20, scale: 0.85, easing: BACK }) }}>
                <div style={{ height: 300, borderRadius: 20, overflow: 'hidden', boxShadow: chosen ? `0 0 0 6px ${LIME}` : '0 8px 24px rgba(0,0,0,.08)', opacity: t >= 140.04 && !chosen ? 0.45 : 1 }}>
                  <Img src={shot('alex-wide')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter, transform: `scale(${1.1 + i * 0.06})` }} />
                </div>
                {chosen && <div style={{ position: 'absolute', right: 18, top: 18, ...enter(t, 140.04, { y: 0, scale: 0.4, easing: BACK }) }}><Check size={46} /></div>}
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 13 — Choose a voice */}
      <Scene t={t} index={12} pad={false}>
        <div style={{ position: 'absolute', left: 80, top: 200, width: 600 }}>
          <div className="kit-label" style={enter(t, 143.0, { y: 14 })}>Voice</div>
          <div className="kit-h2" style={enter(t, 143.2, { y: 24 })}>Choose a voice.</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 44 }}>
            {[
              ['Suggested voices', 145.64],
              ['Public voice library', 147.16],
              ['Design your own', 149.6],
            ].map(([l, at]) => (
              <div key={l as string} className="kit-pill" style={{ alignSelf: 'flex-start', ...enter(t, at as number, { x: -30, y: 0, easing: BACK }) }}>
                <Wave t={t} at={at as number} w={44} h={26} bars={5} /> {l as string}
              </div>
            ))}
          </div>
          <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600, marginTop: 50, color: GREEN, ...enter(t, 152.32, { y: 14, easing: BACK }) }}>
            <Check size={40} /> Avatar created
          </div>
        </div>
        <AppWindow
          t={t} start={142.8} src={shot('07')} imgH={IMG_H} title="app.heygen.com" left={760} top={190} width={1080}
          cam={[{ at: 143.2, x: 1270, y: 360, s: 1.7 }]}
          rings={[{ at: 143.84, x: 1173, y: 229, w: 196, h: 196, spot: true }]}
        />
      </Scene>

      {/* 14 — Use in a video */}
      <Scene t={t} index={13} pad={false}>
        <Section t={t} at={154.4} text="Create a video" />
        <AppWindow
          {...WIN} t={t} start={154.2} src={shot('08')}
          cam={[{ at: 154.4, x: 760, y: 330, s: 1.5 }]}
          cursor={[{ at: 155.0, x: 1000, y: 600 }, { at: 156.1, x: 668, y: 450, click: true }]}
          rings={[{ at: 156.88, x: 553, y: 428, w: 228, h: 40, spot: true }]}
          steps={[{ at: 156.88, text: 'Use in a video' }]}
        />
      </Scene>

      {/* 15 — Guided creation */}
      <Scene t={t} index={14} pad={false}>
        <Section t={t} at={158.7} text="Create a video" />
        <AppWindow
          {...WIN} t={t} start={158.7} src={shot('09')}
          cam={[{ at: 158.9, x: 960, y: 480, s: 1.4 }]}
          cursor={[{ at: 159.6, x: 1100, y: 760 }, { at: 160.9, x: 744, y: 676, click: true }]}
          rings={[{ at: 159.36, x: 538, y: 309, w: 413, h: 399, spot: true }]}
          steps={[{ at: 159.5, text: 'Guided Creation' }]}
        />
        <div style={{ position: 'absolute', right: 240, top: 44, display: 'flex', gap: 12 }}>
          {['Look', 'Script', 'Delivery'].map((s, i) => (
            <div key={s} className="kit-tag" style={{ fontSize: 18, ...enter(t, 160.72 + i * 0.15, { y: -10, easing: BACK }) }}>{i + 1} · {s}</div>
          ))}
        </div>
      </Scene>

      {/* 16 — 1 · Look */}
      <Scene t={t} index={15} pad={false}>
        <Section t={t} at={161.9} text="Create a video · 1 of 3" />
        <AppWindow
          {...WIN} t={t} start={161.9} src={shot('10')}
          cam={[
            { at: 161.9, x: 1620, y: 80, s: 2.4, dur: 0.01 },
            { at: 163.3, x: 1640, y: 300, s: 1.7 },
            { at: 165.2, x: 760, y: 560, s: 1.5 },
            { at: 169.2, x: 1650, y: 780, s: 1.6 },
          ]}
          cursor={[{ at: 165.6, x: 900, y: 640 }, { at: 166.3, x: 676, y: 702 }, { at: 167.5, x: 755, y: 702 }, { at: 169.9, x: 1686, y: 897, click: true }]}
          rings={[
            { at: 162.2, until: 163.3, x: 1540, y: 40, w: 80, h: 22 },
            { at: 163.84, until: 165.3, x: 1484, y: 229, w: 132, h: 130 },
            { at: 165.72, until: 167.9, x: 660, y: 688, w: 66, h: 30 },
            { at: 168.0, until: 169.3, x: 740, y: 688, w: 66, h: 30 },
            { at: 170.72, x: 1489, y: 873, w: 394, h: 48, spot: true },
          ]}
          steps={[{ at: 162.08, text: 'Look' }, { at: 165.72, text: 'Landscape or portrait' }, { at: 168.0, text: 'Framing' }, { at: 170.72, text: 'Next: Script' }]}
        />
      </Scene>

      {/* 17 — 2 · Script */}
      <Scene t={t} index={16} pad={false}>
        <Section t={t} at={172.9} text="Create a video · 2 of 3" />
        <AppWindow
          {...WIN} t={t} start={172.9} src={shot('11')}
          cam={[
            { at: 172.9, x: 1620, y: 80, s: 2.4, dur: 0.01 },
            { at: 174.0, x: 1685, y: 220, s: 1.8 },
            { at: 179.6, x: 730, y: 330, s: 1.3 },
            { at: 185.6, x: 1690, y: 790, s: 1.6 },
          ]}
          cursor={[{ at: 186.0, x: 1500, y: 700 }, { at: 186.6, x: 1727, y: 897, click: true }]}
          rings={[
            { at: 174.8, until: 176.4, x: 1490, y: 176, w: 128, h: 34 },
            { at: 176.56, until: 177.9, x: 1625, y: 176, w: 125, h: 34 },
            { at: 178.08, until: 179.5, x: 1757, y: 176, w: 123, h: 34 },
            { at: 187.4, x: 1571, y: 873, w: 312, h: 48, spot: true },
          ]}
          overlay={
            // the pasted script: a white cover over the page that wipes away top to bottom on "paste"
            <div style={{ position: 'absolute', left: 340, top: 120 + prog(t, 180.72, 0.9, IN_OUT) * 420, width: 780, height: 420 - prog(t, 180.72, 0.9, IN_OUT) * 420, background: '#fff' }} />
          }
          steps={[{ at: 173.52, text: 'Script' }, { at: 174.8, text: 'Write, upload, or record' }, { at: 180.72, text: 'Paste the team update' }, { at: 187.12, text: 'Next: Delivery' }]}
        />
      </Scene>

      {/* 18 — 3 · Delivery */}
      <Scene t={t} index={17} pad={false}>
        <Section t={t} at={188.7} text="Create a video · 3 of 3" />
        <AppWindow
          {...WIN} t={t} start={188.7} src={shot('12')}
          cam={[{ at: 188.7, x: 1620, y: 80, s: 2.4, dur: 0.01 }, { at: 190.6, x: 1685, y: 280, s: 1.7 }]}
          cursor={[{ at: 194.6, x: 1600, y: 500 }, { at: 195.3, x: 1700, y: 204, click: true }]}
          rings={[
            { at: 191.36, until: 194.9, x: 1488, y: 169, w: 395, h: 220 },
            { at: 195.16, x: 1488, y: 169, w: 395, h: 67, spot: true },
          ]}
          steps={[{ at: 190.16, text: 'Delivery' }, { at: 195.44, text: 'Gestures and Tone' }]}
        />
      </Scene>

      {/* 19 — Voice, preview, pronunciation */}
      <Scene t={t} index={18} pad={false}>
        <Section t={t} at={200.2} text="Create a video · 3 of 3" />
        <AppWindow
          {...WIN} t={t} start={200.2} src={shot('13')}
          cam={[
            { at: 200.2, x: 1685, y: 300, s: 1.7, dur: 0.01 },
            { at: 205.6, x: 1685, y: 500, s: 1.7 },
            { at: 209.5, x: 600, y: 820, s: 1.6 },
          ]}
          rings={[
            { at: 200.72, until: 202.7, x: 1486, y: 140, w: 178, h: 26 },
            { at: 202.88, until: 204.1, x: 1500, y: 325, w: 370, h: 52 },
            { at: 205.28, until: 206.6, x: 1500, y: 270, w: 370, h: 28 },
            { at: 206.88, until: 208.1, x: 1500, y: 433, w: 370, h: 52 },
            { at: 208.16, until: 208.6, x: 1500, y: 502, w: 370, h: 52 },
            { at: 208.68, until: 209.7, x: 1500, y: 570, w: 370, h: 52 },
            { at: 210.08, until: 211.4, x: 473, y: 862, w: 520, h: 46 },
            { at: 211.52, until: 212.6, x: 338, y: 804, w: 112, h: 30 },
            { at: 212.8, x: 456, y: 804, w: 151, h: 30, spot: true },
          ]}
          steps={[
            { at: 200.72, text: 'Voice and speed' },
            { at: 206.88, text: 'Expressiveness, pitch, inflection' },
            { at: 210.08, text: 'Preview the narration' },
            { at: 211.52, text: 'Add pauses' },
            { at: 212.8, text: 'Fix pronunciation' },
          ]}
        />
      </Scene>

      {/* 20 — Avatar model */}
      <Scene t={t} index={19} pad={false}>
        <Section t={t} at={216.4} text="Create a video · 3 of 3" />
        <AppWindow
          {...WIN} t={t} start={216.4} src={shot('14')}
          cam={[{ at: 216.4, x: 1685, y: 380, s: 1.6, dur: 0.01 }]}
          rings={[
            { at: 217.52, until: 218.9, x: 1488, y: 155, w: 395, h: 460 },
            { at: 219.04, until: 221.0, x: 1533, y: 242, w: 331, h: 37 },
            { at: 221.2, x: 1531, y: 292, w: 218, h: 28, spot: true },
          ]}
          steps={[{ at: 217.52, text: 'Avatar model' }, { at: 219.04, text: 'Animation and realism' }, { at: 221.2, text: 'Resolution' }]}
        />
      </Scene>

      {/* 21 — Generate video */}
      <Scene t={t} index={20} pad={false}>
        <Section t={t} at={222.6} text="Create a video" />
        <AppWindow
          {...WIN} t={t} start={222.6} src={shot('12')}
          cam={[{ at: 222.6, x: 1690, y: 800, s: 1.7, dur: 0.01 }]}
          cursor={[{ at: 222.9, x: 1500, y: 650 }, { at: 223.6, x: 1740, y: 897, click: true }]}
          rings={[{ at: 224.4, x: 1571, y: 873, w: 312, h: 48, spot: true }]}
          steps={[{ at: 224.4, text: 'Generate video' }]}
        />
      </Scene>

      {/* 22 — Use it anywhere */}
      <Scene t={t} index={21}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ position: 'relative', ...enter(t, 226.16, { y: 30, scale: 0.9 }) }}>
            <Thumb w={760} />
            <div className="kit-tag" style={{ position: 'absolute', left: 18, top: 18, background: '#fff' }}>Ready</div>
            <div style={{ position: 'absolute', right: 18, bottom: 18, ...enter(t, 227.48, { y: 10, easing: BACK }) }}>
              <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, background: INK, color: '#fff', borderRadius: 999, padding: '10px 20px', fontSize: 22, fontWeight: 600 }}>
                <svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 20h16" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Download
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {/* presentation */}
            <div className="kit-card" style={{ width: 760, padding: 24, display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 229.04, { x: 40, y: 0, easing: BACK }) }}>
              <div style={{ width: 200, height: 112, border: `2px solid ${LINE}`, borderRadius: 8, padding: 10, boxSizing: 'border-box', display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ height: 10, width: '80%', background: INK, borderRadius: 3 }} />
                  {[0, 1, 2].map((i) => <div key={i} style={{ height: 6, background: '#D8D8D2', borderRadius: 3 }} />)}
                </div>
                <Thumb w={86} play={false} style={{ alignSelf: 'center' }} />
              </div>
              <div className="kit-h3" style={{ fontSize: 40 }}>A presentation</div>
            </div>
            {/* chat update */}
            <div className="kit-card" style={{ width: 760, padding: 24, display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 229.76, { x: 40, y: 0, easing: BACK }) }}>
              <div style={{ width: 200, height: 112, border: `2px solid ${LINE}`, borderRadius: 8, padding: 10, boxSizing: 'border-box' }}>
                <div className="kit-ui" style={{ fontSize: 13, fontWeight: 700, color: MUTED }}># team-updates</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: LIME_SOFT }} />
                  <Thumb w={110} play={false} />
                </div>
              </div>
              <div className="kit-h3" style={{ fontSize: 40 }}>A Slack update</div>
            </div>
            {/* memo */}
            <div className="kit-card" style={{ width: 760, padding: 24, display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 231.52, { x: 40, y: 0, easing: BACK }) }}>
              <div style={{ width: 200, height: 112, border: `2px solid ${LINE}`, borderRadius: 8, padding: 10, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ height: 8, width: '60%', background: INK, borderRadius: 3 }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <Thumb w={80} play={false} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>{[0, 1, 2].map((i) => <div key={i} style={{ height: 6, background: '#D8D8D2', borderRadius: 3 }} />)}</div>
                </div>
                {[0, 1].map((i) => <div key={i} style={{ height: 6, background: '#D8D8D2', borderRadius: 3 }} />)}
              </div>
              <div className="kit-h3" style={{ fontSize: 40 }}>A leadership memo</div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 23 — Review before sharing */}
      <Scene t={t} index={22}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 760, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 232.94, { y: 14 })}>A practical note</div>
            <div className="kit-h2" style={enter(t, 234.32, { y: 26 })}>
              <span className="kit-mark" style={markStyle(t, 234.8)}>Review</span> before you share.
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 34, ...enter(t, 238.48, { y: 14 }) }}>
              Especially when you're communicating <span className="kit-mark" style={{ ...markStyle(t, 240.0), color: INK }}>important decisions.</span>
            </p>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: 30, ...enter(t, 234.8, { x: 30, y: 0 }) }}>
            <Thumb w={820} style={{ width: '100%', height: 'auto', aspectRatio: '16 / 9' }} />
            <div style={{ display: 'flex', gap: 28, marginTop: 26 }}>
              {[
                ['Looks right', 235.44],
                ['Sounds right', 235.92],
                ['Says what you mean', 237.2],
              ].map(([l, at]) => (
                <div key={l as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, fontWeight: 600, ...enter(t, at as number, { y: 10, easing: BACK }) }}>
                  <Check size={30} /> {l as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 24 — Be transparent */}
      <Scene t={t} index={23} padStyle={{ opacity: 1 - prog(t, 251.9, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-h1" style={enter(t, 241.6, { dur: 0.9, y: 34 })}>
          Be <span className="kit-mark" style={markStyle(t, 241.9)}>transparent.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 70 }}>
          <div style={{ position: 'relative', ...enter(t, 242.7, { y: 24 }) }}>
            <Thumb w={680} play={false} />
            <div className="kit-ui" style={{ position: 'absolute', left: 20, bottom: 20, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.95)', borderRadius: 999, padding: '10px 20px', fontSize: 26, fontWeight: 700, ...enter(t, 243.44, { x: -20, y: 0, easing: BACK }) }}>
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z" fill={LIME} /></svg>
              AI-generated avatar
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="kit-card" style={{ width: 860, padding: '32px 36px', display: 'flex', alignItems: 'center', gap: 22, ...enter(t, 245.44, { x: 30, y: 0 }) }}>
              <Check size={40} />
              <div>
                <div className="kit-h3" style={{ fontSize: 40 }}>Scale routine communication</div>
              </div>
            </div>
            <div className="kit-card" style={{ width: 860, padding: '32px 36px', display: 'flex', alignItems: 'center', gap: 22, borderColor: t >= 248.8 ? GREEN : LINE, background: t >= 248.8 ? LIME_SOFT : '#fff', ...enter(t, 247.48, { x: 30, y: 0 }) }}>
              <svg width="40" height="40" viewBox="0 0 24 24" style={{ flex: 'none' }}><path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 16.4 12 21 12 21z" fill={RED} /></svg>
              <div className="kit-h3" style={{ fontSize: 40 }}>Be there in person when it matters most</div>
            </div>
          </div>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const HeygenAvatars: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={HEYGEN_AVATARS_TITLE_FRAMES}>
      <TitleCardGreen label="HEYGEN" title="AI Avatars with HeyGen" />
    </Sequence>
    <Sequence from={HEYGEN_AVATARS_TITLE_FRAMES}>
      <HeygenAvatarsBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
