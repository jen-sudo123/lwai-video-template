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
  AppWindowCur,
  AppWindowRing,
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
  Toggle,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';
import { CGPT_DURATION_S, CGPT_SCENES, CGPT_TITLE_FRAMES } from './chatgpt-platform-overview.timeline';

loadSerif();
loadSans();
loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// ChatGPT: Platform Overview (Lead with AI). Custom demo composition built with src/kit.
// One clock: t = VO seconds (audio/chatgpt-platform-overview.mp3, Daan on ElevenLabs v4, 236.8s of speech).
// Every cue is the start of the word it names, from src/data/chatgpt-platform-overview.transcript.json.
// A 90-frame green title card opens the video; the VO and every scene start after it.
// Screenshots: public/chatgpt-platform-overview/images (Drive folder of 2026-12-18 captures).

export { CGPT_DURATION_S, CGPT_SCENES, CGPT_TITLE_FRAMES };

const Scene = makeScene(CGPT_SCENES.map(([s]) => s), 0.5);
const shot = (n: string) => staticFile(`chatgpt-platform-overview/images/${n}-2026-12-18.jpg`);

// Screenshot sizes (real pixels).
const S01 = { src: '01-Search', w: 1351, h: 928 };
const S02 = { src: '02-Deep-Research-official-demo', w: 1348, h: 926 };
const S03 = { src: '03-Voice-desktop-official-demo', w: 1363, h: 936 };
const S04 = { src: '04-Image-generation-gallery', w: 1351, h: 928 };
const S05 = { src: '05-Projects-official-demo', w: 1363, h: 936 };
const S06 = { src: '06-Skills-plugin-list', w: 1351, h: 928 };
const S07 = { src: '07-Apps-Google-Drive', w: 1351, h: 928 };
const S08 = { src: '08-Plugins-catalog', w: 1351, h: 928 };
const S09 = { src: '09-Complex-task-spreadsheet-official-demo', w: 1363, h: 936 };
const S11 = { src: '11-Codex-official-demo', w: 1348, h: 926 };
const S13 = { src: '13-Thinking-settings-official-demo', w: 1363, h: 936 };
const S14 = { src: '14-Privacy-data-controls', w: 1363, h: 936 };

// ── Shared pieces ──────────────────────────────────────────────────────────

// Screenshot window on the right, text column on the left.
const Win: React.FC<{
  t: number;
  start: number;
  s: { src: string; w: number; h: number };
  cam?: AppWindowCam[];
  cursor?: AppWindowCur[];
  rings?: AppWindowRing[];
  title?: string;
}> = ({ t, start, s, cam, cursor, rings, title = 'chatgpt.com' }) => (
  <AppWindow t={t} start={start} src={shot(s.src)} imgW={s.w} imgH={s.h} left={720} top={110} width={1120} cam={cam} cursor={cursor} rings={rings} title={title} />
);

const Col: React.FC<{ children: React.ReactNode; w?: number }> = ({ children, w = 570 }) => (
  <div style={{ position: 'absolute', left: 80, top: 0, bottom: 150, width: w, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{children}</div>
);

// Left text column for a key-feature scene: counter, name, one line.
const Feature: React.FC<{ t: number; start: number; n: number; name: string; lineAt: number; children?: React.ReactNode; line: React.ReactNode }> = ({ t, start, n, name, lineAt, line, children }) => (
  <Col>
    <div className="kit-label" style={enter(t, start + 0.1, { y: 14 })}>
      Key features · {String(n).padStart(2, '0')} / 08
    </div>
    <div style={{ display: 'flex', gap: 8, marginBottom: 26, ...enter(t, start + 0.1, { y: 0 }) }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ height: 6, flex: 1, borderRadius: 3, background: i < n - 1 ? GREEN : i === n - 1 ? LIME : LINE, opacity: i === n - 1 ? 0.4 + 0.6 * prog(t, start + 0.2, 0.6) : 1 }} />
      ))}
    </div>
    <div className="kit-h2" style={enter(t, start + 0.25, { dur: 0.8, y: 30 })}>{name}</div>
    <p className="kit-body" style={{ marginTop: 26, ...enter(t, lineAt, { y: 16 }) }}>{line}</p>
    {children}
  </Col>
);

const Pill: React.FC<{ t: number; at: number; children: React.ReactNode; on?: boolean; style?: React.CSSProperties }> = ({ t, at, children, on, style }) => (
  <div className="kit-pill" style={{ fontSize: 26, padding: '12px 22px', borderColor: on ? GREEN : LINE, background: on ? LIME_SOFT : '#fff', ...enter(t, at, { y: 0, scale: 0.7, dur: 0.5, easing: BACK }), ...style }}>
    {children}
  </div>
);

const Spinner: React.FC<{ t: number; size?: number }> = ({ t, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', transform: `rotate(${t * 360}deg)` }}>
    <circle cx="12" cy="12" r="9" fill="none" stroke={LINE} strokeWidth="3" />
    <path d="M12 3a9 9 0 019 9" fill="none" stroke={LIME} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Row that spins from `at`, then ticks at `done`.
const TaskRow: React.FC<{ t: number; at: number; done: number; children: React.ReactNode }> = ({ t, at, done, children }) => (
  <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 30, padding: '16px 20px', borderRadius: 14, background: t >= at && t < done ? '#F6F8F2' : 'transparent', ...enter(t, at, { x: -24, y: 0 }) }}>
    {t < done ? <Spinner t={t} size={34} /> : <div style={enter(t, done, { y: 0, scale: 0.5, dur: 0.4, easing: BACK })}><Check size={34} /></div>}
    <span style={{ color: t >= done ? INK : MUTED }}>{children}</span>
  </div>
);

// Section divider.
const Chapter: React.FC<{ t: number; start: number; num: string; title: string; items?: string[] }> = ({ t, start, num, title, items = [] }) => (
  <>
    <div style={{ position: 'absolute', right: 70, top: 30, fontFamily: 'IBM Plex Serif', fontSize: 520, lineHeight: 1, color: LIME_SOFT, letterSpacing: '-0.05em', ...enter(t, start, { dur: 1.0, x: 80, y: 0 }) }}>{num}</div>
    <div style={{ position: 'relative' }}>
      <div className="kit-label" style={enter(t, start + 0.1, { y: 14 })}>Part {num} of 04</div>
      <div className="kit-h1" style={enter(t, start + 0.25, { dur: 0.9, y: 34 })}>{title}</div>
      <div style={{ display: 'flex', gap: 14, marginTop: 50, flexWrap: 'wrap', maxWidth: 1400 }}>
        {items.map((it, i) => (
          <Pill key={it} t={t} at={start + 0.7 + i * 0.12}>{it}</Pill>
        ))}
      </div>
    </div>
  </>
);

// Small line icons for the intro tiles.
const Glyph: React.FC<{ d: string; size?: number }> = ({ d, size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const PEN = 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3';
const SEARCH = 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L20 20';
const CHART = 'M4 20h16M7 16v-5M12 16V7M17 16v-8';
const BOLT = 'M13 3L5 13h6l-1 8 8-10h-6l1-8z';

// ── Body ───────────────────────────────────────────────────────────────────
const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/chatgpt-platform-overview.mp3')} />}

      {/* 0 — More than a chatbot */}
      <Scene t={t} index={0} pad={false}>
        <Col w={760}>
          <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>ChatGPT · Platform overview</div>
          <div style={{ position: 'relative', height: 260 }}>
            <div className="kit-h1" style={{ position: 'absolute', ...enter(t, 0.3, { dur: 0.9, y: 34 }), opacity: prog(t, 0.3, 0.9) * (1 - prog(t, 5.1, 0.5)) }}>
              Not just a{' '}
              <span style={{ position: 'relative' }}>
                chatbot.
                <span style={{ position: 'absolute', left: 0, top: '56%', height: 7, background: '#C2410C', width: `${prog(t, 3.2, 0.6, IN_OUT) * 100}%` }} />
              </span>
            </div>
            <div className="kit-h1" style={{ position: 'absolute', ...enter(t, 5.6, { dur: 0.8, y: 30 }) }}>
              A <span className="kit-mark" style={markStyle(t, 5.7)}>workspace</span> for leaders.
            </div>
          </div>
          <p className="kit-body" style={{ fontSize: 40, marginTop: 20, ...enter(t, 11.1, { y: 16 }) }}>
            To <span className="kit-mark" style={markStyle(t, 11.4)}>get work done.</span>
          </p>
        </Col>
        {/* chat bubble that opens into a workspace grid */}
        <div style={{ position: 'absolute', left: 1000, top: 190, width: 840, height: 640 }}>
          <div
            className="kit-card kit-ui"
            style={{
              position: 'absolute',
              left: 180,
              top: 230,
              padding: '26px 34px',
              fontSize: 32,
              borderRadius: '28px 28px 28px 6px',
              boxShadow: '0 16px 40px rgba(0,0,0,.08)',
              ...enter(t, 0.6, { scale: 0.6, y: 0, easing: BACK }),
              opacity: prog(t, 0.6, 0.5) * (1 - prog(t, 5.4, 0.4)),
            }}
          >
            {typed(t, 1.0, 'How can I help you today?', 1.4)}
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
            {(
              [
                ['Write', PEN, 7.2],
                ['Research', SEARCH, 7.92],
                ['Analyze', CHART, 9.16],
                ['Automate', BOLT, 9.92],
              ] as [string, string, number][]
            ).map(([label, d, at]) => (
              <div
                key={label}
                className="kit-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 34,
                  background: t >= at && t < at + 1.2 ? LIME_SOFT : '#fff',
                  borderColor: t >= at ? GREEN : LINE,
                  ...enter(t, Math.min(at, 5.9 + 0.12 * ['Write', 'Research', 'Analyze', 'Automate'].indexOf(label)), { scale: 0.85, y: 20, easing: BACK }),
                }}
              >
                <Glyph d={d} size={64} />
                <div className="kit-h3" style={{ color: t >= at ? INK : '#B5B5AE' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 1 — Chapter: key features */}
      <Scene t={t} index={1}>
        <Chapter t={t} start={13.3} num="01" title="Key features" items={['Search', 'Deep Research', 'Voice', 'Image generation', 'Projects', 'Skills', 'Apps', 'Plugins']} />
      </Scene>

      {/* 2 — Search */}
      <Scene t={t} index={2} pad={false}>
        <Feature t={t} start={15.95} n={1} name="Search" lineAt={17.0} line={<><span className="kit-mark" style={markStyle(t, 17.2)}>Up-to-date</span> information from the web.</>} />
        <Win
          t={t}
          start={15.95}
          s={S01}
          cam={[{ at: 16.4, x: 790, y: 330, s: 1.45 }, { at: 18.2, x: 640, y: 800, s: 1.8 }]}
          rings={[{ at: 18.6, x: 466, y: 852, w: 120, h: 34 }]}
        />
      </Scene>

      {/* 3 — Deep Research */}
      <Scene t={t} index={3} pad={false}>
        <Feature t={t} start={19.76} n={2} name="Deep Research" lineAt={21.9} line={<>Many sources, one <span className="kit-mark" style={markStyle(t, 24.4)}>structured, cited report.</span></>}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 40 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Source A', 'Source B', 'Source C'].map((s, i) => {
                const m = prog(t, 24.0, 0.8, IN_OUT);
                return (
                  <div key={s} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, color: MUTED, ...enter(t, 22.8 + i * 0.15, { x: -20, y: 0 }), opacity: prog(t, 22.8 + i * 0.15, 0.5) * (1 - m * 0.5) }}>
                    <FileIcon size={28} /> {s}
                  </div>
                );
              })}
            </div>
            <Arrow t={t} at={23.9} w={90} />
            <div className="kit-card kit-ui" style={{ padding: '18px 22px', borderColor: GREEN, background: LIME_SOFT, ...enter(t, 24.4, { scale: 0.7, y: 0, easing: BACK }) }}>
              <div style={{ fontWeight: 700, fontSize: 24 }}>Report</div>
              {[0.9, 0.7, 0.8].map((w, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <div style={{ height: 8, width: 150 * w, borderRadius: 4, background: '#9FB98A' }} />
                  <span className="kit-tag" style={{ fontSize: 13, padding: '2px 8px', background: '#fff', ...enter(t, 25.7 + i * 0.15, { y: 0, scale: 0.5, easing: BACK }) }}>[{i + 1}]</span>
                </div>
              ))}
            </div>
          </div>
        </Feature>
        <Win
          t={t}
          start={19.76}
          s={S02}
          cam={[{ at: 20.2, x: 420, y: 420, s: 1.8 }, { at: 24.0, x: 880, y: 420, s: 1.45 }]}
          cursor={[{ at: 20.0, x: 600, y: 650 }, { at: 20.3, x: 300, y: 478, click: true }]}
          rings={[{ at: 21.2, until: 23.8, x: 252, y: 462, w: 110, h: 30 }, { at: 24.9, x: 748, y: 350, w: 380, h: 44 }]}
        />
      </Scene>

      {/* 4 — Voice */}
      <Scene t={t} index={4} pad={false}>
        <Feature t={t} start={27.4} n={3} name="Voice" lineAt={28.3} line={<>Speak <span className="kit-mark" style={markStyle(t, 28.7)}>naturally</span> with ChatGPT.</>}>
          {/* waveform */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 70, marginTop: 30, ...enter(t, 28.4, { y: 0 }) }}>
            {Array.from({ length: 28 }, (_, i) => (
              <div key={i} style={{ width: 8, borderRadius: 4, background: LIME, height: 10 + 50 * Math.abs(Math.sin(t * 5 + i * 0.7)) * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.3))) }} />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 34, ...enter(t, 31.2, { y: 20 }) }}>
            <div style={{ width: 92, height: 160, borderRadius: 20, border: `4px solid ${INK}`, position: 'relative', flex: 'none', background: '#F6F8F2' }}>
              <div style={{ position: 'absolute', left: 30, top: 8, width: 24, height: 5, borderRadius: 3, background: INK }} />
              <div style={{ position: 'absolute', left: 21, top: 56, width: 42, height: 42, borderRadius: '50%', background: LIME, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 3)) }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="kit-ui" style={{ fontSize: 22, color: MUTED, fontWeight: 600, letterSpacing: '.08em' }}>ON MOBILE</div>
              <Pill t={t} at={33.84} on={t >= 33.84}>Live video</Pill>
              <Pill t={t} at={35.04} on={t >= 35.04}>Screen sharing</Pill>
            </div>
          </div>
        </Feature>
        <Win
          t={t}
          start={27.4}
          s={S03}
          cam={[{ at: 27.9, x: 660, y: 500, s: 1.7 }, { at: 31.0, x: 650, y: 420, s: 1.3 }]}
          rings={[{ at: 28.5, until: 30.8, x: 600, y: 478, w: 130, h: 130 }]}
          title="chatgpt.com · Voice"
        />
      </Scene>

      {/* 5 — Image generation */}
      <Scene t={t} index={5} pad={false}>
        <Feature t={t} start={36.5} n={4} name="Image generation" lineAt={37.5} line="Creates and edits visuals.">
          <div style={{ display: 'flex', gap: 12, marginTop: 30, flexWrap: 'wrap' }}>
            <Pill t={t} at={38.72}>Mockups</Pill>
            <Pill t={t} at={39.6}>Diagrams</Pill>
            <Pill t={t} at={40.48}>Posters</Pill>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 34 }}>
            {(
              [
                ['Strong text rendering', 43.04],
                ['Follows instructions', 44.0],
              ] as [string, number][]
            ).map(([w, at]) => (
              <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, ...enter(t, at, { x: -20, y: 0 }) }}>
                <Check size={32} /> {w}
              </div>
            ))}
          </div>
        </Feature>
        <Win
          t={t}
          start={36.5}
          s={S04}
          cam={[{ at: 37.0, x: 760, y: 200, s: 1.7 }, { at: 38.6, x: 800, y: 520, s: 1.3 }]}
          cursor={[{ at: 36.9, x: 980, y: 320 }, { at: 37.2, x: 640, y: 182, click: true }]}
          rings={[{ at: 38.1, until: 38.6, x: 440, y: 164, w: 420, h: 36 }]}
        />
      </Scene>

      {/* 6 — Projects */}
      <Scene t={t} index={6} pad={false}>
        <Feature t={t} start={46.0} n={5} name="Projects" lineAt={46.9} line={<>Everything for <span className="kit-mark" style={markStyle(t, 50.2)}>ongoing work</span> in one place.</>}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 36 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(
                [
                  ['Chats', 47.6],
                  ['Files', 48.32],
                  ['Instructions', 49.28],
                ] as [string, number][]
              ).map(([w, at]) => {
                const m = prog(t, 50.2, 0.7, IN_OUT);
                return (
                  <div key={w} style={{ transform: `translateX(${m * 30}px)`, opacity: 1 - m * 0.4 }}>
                    <Pill t={t} at={at}>{w}</Pill>
                  </div>
                );
              })}
            </div>
            <Arrow t={t} at={49.9} w={80} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, ...enter(t, 50.2, { scale: 0.6, y: 0, easing: BACK }) }}>
              <FolderIcon size={110} open />
              <div className="kit-ui" style={{ fontSize: 22, fontWeight: 600, color: GREEN }}>Project</div>
            </div>
          </div>
        </Feature>
        <Win
          t={t}
          start={46.0}
          s={S05}
          cam={[{ at: 46.4, x: 660, y: 560, s: 1.9 }]}
          rings={[{ at: 47.0, until: 50.0, x: 474, y: 448, w: 384, h: 170, spot: true }, { at: 50.3, x: 474, y: 600, w: 384, h: 108, spot: true }]}
          title="chatgpt.com · Projects"
        />
      </Scene>

      {/* 7 — Skills (concept) */}
      <Scene t={t} index={7} pad={false}>
        <Feature t={t} start={52.2} n={6} name="Skills" lineAt={53.0} line={<>A recurring task, done <span className="kit-mark" style={markStyle(t, 57.1)}>the same way</span> every time.</>} />
        <div style={{ position: 'absolute', left: 760, top: 200, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div className="kit-card kit-ui" style={{ width: 470, padding: '28px 30px', borderColor: GREEN, ...enter(t, 52.6, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <FileIcon size={36} accent />
              <span className="kit-mono" style={{ fontSize: 26, fontWeight: 500 }}>your-skill</span>
            </div>
            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {['Gather the inputs', 'Apply your format', 'Check against the rules'].map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 25, ...enter(t, 53.5 + i * 0.35, { x: -16, y: 0 }) }}>
                  <span style={{ width: 36, height: 36, borderRadius: '50%', background: LIME_SOFT, color: GREEN, fontWeight: 700, display: 'grid', placeItems: 'center', fontSize: 20 }}>{i + 1}</span>
                  {s}
                </div>
              ))}
            </div>
          </div>
          <Arrow t={t} at={55.5} w={110} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {['Monday', 'Wednesday', 'Friday'].map((d, i) => (
              <div key={d} className="kit-card kit-ui" style={{ width: 360, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...enter(t, 55.8 + i * 0.25, { x: 30, y: 0 }) }}>
                <div>
                  <div style={{ fontSize: 16, color: MUTED, fontWeight: 600, letterSpacing: '.08em' }}>NEW CHAT · {d.toUpperCase()}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                    {[1, 2, 3].map((k) => (
                      <div key={k} style={{ height: 10, width: 56, borderRadius: 5, background: t >= 57.1 + i * 0.3 ? '#9FB98A' : LINE }} />
                    ))}
                  </div>
                </div>
                <div style={enter(t, 57.1 + i * 0.3, { y: 0, scale: 0.4, easing: BACK })}>
                  <Check size={36} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="kit-ui" style={{ position: 'absolute', left: 760, top: 700, fontSize: 26, color: GREEN, fontWeight: 600, ...enter(t, 58.3, { y: 12 }) }}>
          Same workflow, across conversations.
        </div>
      </Scene>

      {/* 8 — Apps */}
      <Scene t={t} index={8} pad={false}>
        <Feature t={t} start={60.2} n={7} name="Apps" lineAt={60.8} line="Connect ChatGPT to the tools you use.">
          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            <Pill t={t} at={63.04}>Google Drive</Pill>
            <Pill t={t} at={64.16}>Microsoft 365</Pill>
            <Pill t={t} at={66.0}>Slack</Pill>
            <Pill t={t} at={66.72}>GitHub</Pill>
          </div>
          <div className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', marginTop: 34, ...enter(t, 67.5, { y: 16 }) }}>
            <Toggle on={prog(t, 69.0, 0.35)} />
            <div style={{ fontSize: 26 }}>
              Only the <span className="kit-mark" style={markStyle(t, 68.5)}>permissions you grant</span>
            </div>
          </div>
        </Feature>
        <Win
          t={t}
          start={60.2}
          s={S07}
          cam={[{ at: 60.6, x: 720, y: 330, s: 1.35 }, { at: 67.4, x: 820, y: 300, s: 1.5 }]}
          cursor={[{ at: 67.6, x: 760, y: 420 }, { at: 68.3, x: 1120, y: 238, click: true }]}
          rings={[{ at: 61.3, until: 67.2, x: 448, y: 290, w: 712, h: 334 }, { at: 69.1, x: 1078, y: 218, w: 92, h: 40 }]}
          title="chatgpt.com · Apps"
        />
      </Scene>

      {/* 9 — Plugins */}
      <Scene t={t} index={9} pad={false}>
        <Feature t={t} start={70.5} n={8} name="Plugins" lineAt={71.4} line={<>Bring these capabilities <span className="kit-mark" style={markStyle(t, 72.6)}>together.</span></>}>
          <div className="kit-card kit-ui" style={{ marginTop: 34, padding: '20px 24px 24px', borderColor: GREEN, borderStyle: 'dashed', ...enter(t, 73.6, { y: 20 }) }}>
            <div style={{ fontSize: 18, color: GREEN, fontWeight: 700, letterSpacing: '.1em' }}>A PLUGIN</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
              {(
                [
                  ['Skills', 74.72],
                  ['Apps', 75.6],
                ] as [string, number][]
              ).map(([w, at]) => (
                <div key={w} className="kit-card" style={{ flex: 1, padding: '16px 18px', fontSize: 28, fontWeight: 600, textAlign: 'center', background: t >= 76.36 || (t >= at && t < at + 0.9) ? LIME_SOFT : '#fff', borderColor: t >= at ? GREEN : LINE, ...enter(t, at, { scale: 0.7, y: 0, easing: BACK }) }}>
                  {w}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 22, color: MUTED, marginTop: 14, ...enter(t, 76.36, { y: 8 }) }}>…or both.</div>
          </div>
          <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 22, ...enter(t, 77.5, { y: 10 }) }}>
            Availability depends on your plan and workspace settings.
          </div>
        </Feature>
        <div style={{ opacity: 1 - prog(t, 73.4, 0.5) }}>
          <Win t={t} start={70.5} s={S08} cam={[{ at: 70.9, x: 1060, y: 420, s: 1.35 }]} rings={[{ at: 71.6, x: 440, y: 186, w: 770, h: 440 }]} title="chatgpt.com · Plugins" />
        </div>
        {t >= 73.3 && (
          <div style={{ opacity: prog(t, 73.4, 0.5) }}>
            <Win
              t={t}
              start={73.4}
              s={S06}
              cam={[{ at: 73.3, x: 760, y: 360, s: 1.5, dur: 0.01 }]}
              rings={[{ at: 74.72, x: 436, y: 386, w: 650, h: 94 }, { at: 75.6, x: 436, y: 262, w: 150, h: 58 }]}
              title="chatgpt.com · Plugins"
            />
          </div>
        )}
      </Scene>

      {/* 10 — Beyond answering */}
      <Scene t={t} index={10} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 81.2, { y: 14 })}>Larger tasks</div>
          <div className="kit-h2" style={enter(t, 81.3, { dur: 0.8, y: 30 })}>
            Beyond <span className="kit-mark" style={markStyle(t, 83.7)}>answering questions.</span>
          </div>
          <p className="kit-body kit-muted" style={{ marginTop: 26, ...enter(t, 85.6, { y: 16 }) }}>ChatGPT works through the task, step by step.</p>
        </Col>
        <div className="kit-card" style={{ position: 'absolute', left: 820, top: 190, width: 900, padding: '30px 30px', boxShadow: '0 20px 60px rgba(0,0,0,.08)', ...enter(t, 82.0, { y: 30 }) }}>
          <div className="kit-ui" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px 18px', borderBottom: `2px solid ${LINE}`, marginBottom: 12 }}>
            <div style={{ fontSize: 28, fontWeight: 600 }}>Compare our three vendor quotes</div>
            <span className="kit-tag">{t < 91.3 ? 'Working' : 'Done'}</span>
          </div>
          <TaskRow t={t} at={86.24} done={87.4}>Research</TaskRow>
          <TaskRow t={t} at={86.8} done={88.3}>Analyze information</TaskRow>
          <TaskRow t={t} at={88.4} done={89.6}>Browse websites</TaskRow>
          <TaskRow t={t} at={89.6} done={91.3}>Work across connected apps and files</TaskRow>
        </div>
      </Scene>

      {/* 11 — Finished work */}
      <Scene t={t} index={11} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 92.2, { y: 14 })}>Larger tasks</div>
          <div className="kit-h2" style={enter(t, 92.3, { dur: 0.8, y: 30 })}>
            Produces <span className="kit-mark" style={markStyle(t, 93.1)}>finished work.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 34 }}>
            {(
              [
                ['Documents', 93.36],
                ['Spreadsheets', 94.24],
                ['Presentations', 95.36],
                ['Reports', 96.48],
                ['Websites', 97.52],
              ] as [string, number][]
            ).map(([w, at]) => (
              <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, padding: '6px 12px', borderRadius: 12, background: t >= at && t < at + 1.0 ? LIME_SOFT : 'transparent', ...enter(t, at, { x: -24, y: 0 }) }}>
                <FileIcon size={34} accent={t >= at} /> {w}
              </div>
            ))}
          </div>
        </Col>
        <Win
          t={t}
          start={92.1}
          s={S09}
          cam={[{ at: 92.5, x: 800, y: 300, s: 1.9 }, { at: 96.3, x: 650, y: 330, s: 1.25 }]}
          rings={[{ at: 94.3, until: 96.2, x: 580, y: 180, w: 460, h: 260 }]}
        />
      </Scene>

      {/* 12 — You stay in control */}
      <Scene t={t} index={12} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 99.3, { y: 14 })}>Along the way</div>
          <div className="kit-h2" style={enter(t, 99.4, { dur: 0.8, y: 30 })}>
            You stay <span className="kit-mark" style={markStyle(t, 100.4)}>in control.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 34 }}>
            {(
              [
                ['Follow its progress', 100.4],
                ['Answer its questions', 101.84],
                ['Redirect it', 103.12],
                ['Approve important actions', 104.24],
              ] as [string, number][]
            ).map(([w, at], i, arr) => {
              const next = arr[i + 1]?.[1] ?? 99999;
              const on = t >= at && t < next;
              return (
                <div key={w} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: on ? 600 : 400, color: on ? INK : MUTED, ...enter(t, at, { x: -20, y: 0 }) }}>
                  <div style={{ width: 12, height: 12, borderRadius: 6, background: on ? LIME : LINE }} /> {w}
                </div>
              );
            })}
          </div>
        </Col>
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 820, top: 130, width: 900, padding: 30, boxShadow: '0 20px 60px rgba(0,0,0,.08)', ...enter(t, 99.6, { y: 30 }) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: MUTED, fontWeight: 600 }}>
            <span>Vendor comparison</span>
            <span>Step {Math.min(5, 1 + Math.floor(prog(t, 100.4, 5.6, Easing.linear) * 4))} of 5</span>
          </div>
          <div style={{ height: 12, borderRadius: 6, background: LINE, marginTop: 12, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${20 + prog(t, 100.4, 5.6, Easing.linear) * 60}%`, background: LIME }} />
          </div>
          {/* question */}
          <div style={{ marginTop: 28, padding: '18px 22px', borderRadius: '20px 20px 20px 6px', background: '#F4F5F1', fontSize: 26, width: 'fit-content', ...enter(t, 101.84, { y: 14 }) }}>
            Should I include the 2025 quotes too?
          </div>
          <div style={{ marginTop: 14, marginLeft: 'auto', padding: '14px 22px', borderRadius: '20px 20px 6px 20px', background: LIME_SOFT, fontSize: 26, width: 'fit-content', ...enter(t, 102.5, { y: 14 }) }}>
            No, this year only.
          </div>
          <div style={{ marginTop: 14, marginLeft: 'auto', padding: '14px 22px', borderRadius: '20px 20px 6px 20px', background: LIME_SOFT, fontSize: 26, width: 'fit-content', minHeight: 36, ...enter(t, 103.12, { y: 14 }) }}>
            {typed(t, 103.2, 'And focus on delivery times.', 0.9)}
          </div>
          {/* approval */}
          <div style={{ marginTop: 24, padding: '20px 22px', borderRadius: 16, border: `2px solid ${t >= 105.3 ? GREEN : INK}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...enter(t, 104.24, { scale: 0.9, y: 10, easing: BACK }) }}>
            <div style={{ fontSize: 25 }}>
              <div style={{ fontWeight: 700 }}>Approval needed</div>
              <div style={{ color: MUTED, fontSize: 22, marginTop: 4 }}>Send the summary to the team?</div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ padding: '10px 20px', borderRadius: 10, border: `2px solid ${LINE}`, fontSize: 22 }}>Not now</div>
              <div style={{ padding: '10px 22px', borderRadius: 10, background: t >= 105.3 ? GREEN : INK, color: '#fff', fontSize: 22, fontWeight: 600, transform: `scale(${t >= 105.3 && t < 105.5 ? 0.92 : 1})` }}>
                {t >= 105.3 ? 'Approved ✓' : 'Approve'}
              </div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 13 — Same conversation */}
      <Scene t={t} index={13} pad={false}>
        <Col w={640}>
          <div className="kit-h2" style={enter(t, 107.0, { dur: 0.8, y: 30 })}>
            All in the <span className="kit-mark" style={markStyle(t, 108.4)}>same conversation.</span>
          </div>
        </Col>
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 860, top: 170, width: 860, padding: 30, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 20px 60px rgba(0,0,0,.08)', ...enter(t, 107.0, { y: 30 }) }}>
          <div style={{ marginLeft: 'auto', padding: '14px 22px', borderRadius: '20px 20px 6px 20px', background: '#F4F5F1', fontSize: 25 }}>Quick one: shorten this intro?</div>
          <div style={{ padding: '6px 4px', fontSize: 25, color: '#333' }}>Here's a tighter version…</div>
          <div style={{ marginLeft: 'auto', padding: '14px 22px', borderRadius: '20px 20px 6px 20px', background: '#F4F5F1', fontSize: 25, ...enter(t, 107.6, { y: 12 }) }}>Now build the board deck from Q4 data.</div>
          <div className="kit-card" style={{ padding: '16px 20px', borderColor: GREEN, display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, ...enter(t, 108.3, { y: 12, scale: 0.9, easing: BACK }) }}>
            <Spinner t={t} /> Working on it: researching, analyzing, building slides
          </div>
        </div>
      </Scene>

      {/* 14 — Codex */}
      <Scene t={t} index={14} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 110.7, { y: 14 })}>Software development</div>
          <div className="kit-h2" style={enter(t, 112.1, { dur: 0.8, y: 30 })}>Codex</div>
          <p className="kit-body" style={{ marginTop: 22, ...enter(t, 113.1, { y: 16 }) }}>
            A <span className="kit-mark" style={markStyle(t, 113.3)}>dedicated environment</span> for code.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 40 }}>
            {(
              [
                ['Write', 114.56],
                ['Review', 115.2],
                ['Debug', 116.2],
                ['Ship', 116.8],
              ] as [string, number][]
            ).map(([w, at], i) => (
              <React.Fragment key={w}>
                {i > 0 && <div style={{ width: 22, height: 4, borderRadius: 2, background: t >= at ? GREEN : LINE }} />}
                <Pill t={t} at={at} on={i === 3 && t >= at} style={{ fontSize: 24, padding: '10px 18px' }}>
                  {w}
                </Pill>
              </React.Fragment>
            ))}
          </div>
        </Col>
        <Win t={t} start={110.6} s={S11} cam={[{ at: 111.3, x: 680, y: 430, s: 1.3 }]} title="Codex" />
      </Scene>

      {/* 15 — Chapter: models */}
      <Scene t={t} index={15}>
        <Chapter t={t} start={118.5} num="02" title="Models and thinking" items={['Instant', 'Medium', 'High', 'Extra High', 'Pro']} />
      </Scene>

      {/* 16 — Thinking levels: a staircase of reasoning effort */}
      <Scene t={t} index={16}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="kit-label" style={enter(t, 121.0, { y: 14 })}>Models and thinking</div>
            <div className="kit-h2" style={enter(t, 121.1, { dur: 0.8, y: 30 })}>
              More thinking for <span className="kit-mark" style={markStyle(t, 133.8)}>harder problems.</span>
            </div>
          </div>
          <span className="kit-tag" style={{ marginTop: 20, fontSize: 20, ...enter(t, 123.76, { scale: 0.6, y: 0, easing: BACK }) }}>Depends on your plan</span>
        </div>
        {(() => {
          const stops: [string, number, string][] = [
            ['Instant', 126.4, 'Fast answers, simple tasks'],
            ['Medium', 130.88, ''],
            ['High', 131.6, ''],
            ['Extra High', 132.24, ''],
            ['Pro', 139.84, 'Especially demanding work'],
          ];
          const active = stops.filter(([, at]) => t >= at).length - 1;
          const W = 1700;
          const colW = W / 5;
          return (
            <div style={{ position: 'relative', width: W, height: 560, marginTop: 30 }}>
              {stops.map(([name, at, note], i) => {
                const h = 70 + i * 80;
                const on = i === active;
                return (
                  <div key={name} style={{ position: 'absolute', left: i * colW + 20, width: colW - 40, bottom: 120, ...enter(t, Math.min(at, 124.2 + i * 0.15), { y: 30 }) }}>
                    <div
                      style={{
                        height: h * (0.5 + 0.5 * prog(t, at, 0.6, BACK)),
                        borderRadius: '16px 16px 4px 4px',
                        background: t >= at ? (on ? LIME : '#BFDDA3') : '#F1F1EC',
                        border: on ? `3px solid ${GREEN}` : '3px solid transparent',
                        position: 'relative',
                      }}
                    >
                      {/* thinking dots */}
                      <div style={{ position: 'absolute', top: 16, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6 }}>
                        {Array.from({ length: i + 1 }, (_, k) => (
                          <div key={k} style={{ width: 10, height: 10, borderRadius: 5, background: '#fff', opacity: t >= at ? 0.5 + 0.5 * Math.abs(Math.sin(t * 3 + k)) : 0 }} />
                        ))}
                      </div>
                    </div>
                    <div className="kit-h3" style={{ fontSize: 38, marginTop: 18, textAlign: 'center', color: t >= at ? INK : '#B5B5AE' }}>{name}</div>
                    {note && (
                      <div className="kit-ui" style={{ position: 'absolute', top: '100%', marginTop: 70, left: -20, right: -20, textAlign: 'center', fontSize: 22, color: MUTED, ...enter(t, at + 0.9, { y: 8 }) }}>
                        {note}
                      </div>
                    )}
                  </div>
                );
              })}
              {/* bracket over the middle three */}
              <div style={{ position: 'absolute', left: colW + 20, width: colW * 3 - 40, bottom: 38, height: 14, borderLeft: `3px solid ${GREEN}`, borderRight: `3px solid ${GREEN}`, borderBottom: `3px solid ${GREEN}`, borderRadius: '0 0 10px 10px', opacity: prog(t, 133.04, 0.5) }} />
              <div className="kit-ui" style={{ position: 'absolute', left: colW, width: colW * 3, bottom: -6, textAlign: 'center', fontSize: 23, color: GREEN, fontWeight: 600, ...enter(t, 135.3, { y: 8 }) }}>
                More reasoning: connected steps, competing constraints
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 17 — Automatic or your choice */}
      <Scene t={t} index={17} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 143.8, { y: 14 })}>Models and thinking</div>
          <div className="kit-h2" style={enter(t, 143.9, { dur: 0.8, y: 30 })}>Automatic, or your call.</div>
          <div className="kit-card kit-ui" style={{ marginTop: 34, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center', borderColor: t < 148.8 ? GREEN : LINE, background: t < 148.8 ? LIME_SOFT : '#fff', ...enter(t, 144.88, { y: 14 }) }}>
            <Glyph d={BOLT} size={40} />
            <div style={{ fontSize: 26 }}>Steps up its reasoning when a task needs it</div>
          </div>
          <div className="kit-card kit-ui" style={{ marginTop: 16, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center', borderColor: t >= 148.8 ? GREEN : LINE, background: t >= 148.8 ? LIME_SOFT : '#fff', ...enter(t, 148.8, { y: 14 }) }}>
            <Glyph d="M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" size={40} />
            <div style={{ fontSize: 26 }}>Or pick the model and thinking level yourself</div>
          </div>
        </Col>
        <Win
          t={t}
          start={143.7}
          s={S13}
          cam={[{ at: 144.2, x: 860, y: 470, s: 2.1 }]}
          cursor={[{ at: 150.0, x: 760, y: 560 }, { at: 150.5, x: 940, y: 422, click: true }, { at: 151.9, x: 892, y: 503, click: true }]}
          rings={[{ at: 145.9, until: 150.3, x: 846, y: 456, w: 200, h: 66 }, { at: 151.3, x: 900, y: 410, w: 96, h: 26 }]}
          title="chatgpt.com"
        />
      </Scene>

      {/* 18 — Match the effort */}
      <Scene t={t} index={18}>
        <div className="kit-label" style={enter(t, 153.95, { y: 14 })}>The key</div>
        <div className="kit-h2" style={enter(t, 154.0, { dur: 0.8, y: 30 })}>
          Match the <span className="kit-mark" style={markStyle(t, 155.0)}>effort</span> to the <span className="kit-mark" style={markStyle(t, 156.5)}>task.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
          {(
            [
              ['Rewrite a short email', 'Instant', 155.2],
              ['Summarize a long report', 'Medium', 155.9],
              ['Plan a budget with competing constraints', 'High', 156.6],
            ] as [string, string, number][]
          ).map(([task, lvl, at]) => (
            <div key={task} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div className="kit-card kit-ui" style={{ width: 720, padding: '18px 26px', fontSize: 28, ...enter(t, at, { x: -30, y: 0 }) }}>{task}</div>
              <Arrow t={t} at={at + 0.3} w={110} />
              <Pill t={t} at={at + 0.8} on>{lvl}</Pill>
            </div>
          ))}
        </div>
        <p className="kit-body" style={{ marginTop: 44, ...enter(t, 158.0, { y: 16 }) }}>
          You don't always need <span className="kit-mark" style={markStyle(t, 159.4)}>the most advanced option.</span>
        </p>
      </Scene>

      {/* 19 — Chapter: privacy */}
      <Scene t={t} index={19}>
        <Chapter t={t} start={161.2} num="03" title="Privacy" />
      </Scene>

      {/* 20 — Personal plans: data controls */}
      <Scene t={t} index={20} pad={false}>
        <Col>
          <div className="kit-label" style={enter(t, 165.0, { y: 14 })}>Personal plans</div>
          <div className="kit-h2" style={enter(t, 165.1, { dur: 0.8, y: 30 })}>Your data, your settings.</div>
          <p className="kit-body" style={{ marginTop: 26, ...enter(t, 166.6, { y: 16 }) }}>
            Manage <span className="kit-mark" style={markStyle(t, 167.2)}>model training</span> and <span className="kit-mark" style={markStyle(t, 168.2)}>data sharing</span> in Settings.
          </p>
        </Col>
        <Win
          t={t}
          start={164.9}
          s={S14}
          cam={[{ at: 165.3, x: 820, y: 360, s: 1.7 }]}
          cursor={[{ at: 169.3, x: 700, y: 600 }, { at: 169.8, x: 1162, y: 378, click: true }]}
          rings={[{ at: 167.2, x: 446, y: 344, w: 750, h: 70, spot: true }, { at: 168.2, x: 446, y: 432, w: 750, h: 70 }]}
          title="chatgpt.com · Settings"
        />
      </Scene>

      {/* 21 — Business, Enterprise, Edu */}
      <Scene t={t} index={21}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 90 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 34 }}>
              <Pill t={t} at={171.68}>Business</Pill>
              <Pill t={t} at={172.32}>Enterprise</Pill>
              <Pill t={t} at={173.28}>Edu</Pill>
            </div>
            <div className="kit-h2" style={enter(t, 174.16, { dur: 0.8, y: 30 })}>
              Your organization's data is <span className="kit-mark" style={markStyle(t, 175.1)}>not used for training.</span>
            </div>
            <div style={{ marginTop: 30, ...enter(t, 178.6, { y: 0, scale: 0.6, easing: BACK }) }}>
              <span className="kit-tag" style={{ fontSize: 22 }}>By default</span>
            </div>
          </div>
          <svg width={360} height={420} viewBox="0 0 100 116" style={{ flex: 'none', ...enter(t, 171.6, { scale: 0.7, y: 0, easing: BACK }) }}>
            <path d="M50 4 L92 20 V58 C92 84 72 102 50 112 C28 102 8 84 8 58 V20 Z" fill={LIME_SOFT} stroke={GREEN} strokeWidth="3" strokeLinejoin="round" strokeDasharray="320" strokeDashoffset={320 * (1 - prog(t, 171.6, 1.2, IN_OUT))} />
            <path d="M32 58 L45 71 L70 44" fill="none" stroke={GREEN} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" strokeDashoffset={60 * (1 - prog(t, 175.4, 0.6, IN_OUT))} />
          </svg>
        </div>
      </Scene>

      {/* 22 — Whatever your plan */}
      <Scene t={t} index={22}>
        <div className="kit-label" style={enter(t, 180.0, { y: 14 })}>Whatever your plan</div>
        <div className="kit-h2" style={enter(t, 180.1, { dur: 0.8, y: 30 })}>Three habits to keep.</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 60 }}>
          {(
            [
              ['01', 'Follow your organization’s data policies', 181.36],
              ['02', 'Connect only the apps you trust', 184.0],
              ['03', 'Always verify important outputs', 186.24],
            ] as [string, string, number][]
          ).map(([n, w, at]) => (
            <div key={n} className="kit-card" style={{ flex: 1, padding: '36px 34px', minHeight: 300, borderColor: t >= at ? GREEN : LINE, ...enter(t, at, { y: 40, scale: 0.9, easing: BACK }) }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kit-mono" style={{ fontSize: 28, color: GREEN }}>{n}</span>
                <Check size={44} />
              </div>
              <div className="kit-h3" style={{ marginTop: 40 }}>{w}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 23 — Chapter: plans */}
      <Scene t={t} index={23}>
        <Chapter t={t} start={189.4} num="04" title="Plans and pricing" items={['Free', 'Go', 'Plus', 'Pro', 'Business', 'Enterprise']} />
      </Scene>

      {/* 24 — Personal plan ladder */}
      <Scene t={t} index={24}>
        <div className="kit-label" style={enter(t, 192.6, { y: 14 })}>Personal plans</div>
        <div className="kit-h2" style={enter(t, 192.6, { dur: 0.8, y: 30 })}>Pick the capacity you need.</div>
        <div style={{ position: 'relative', height: 500, marginTop: 10 }}>
          {(
            [
              ['Free', 192.64, 'Everyday chat and search', 'Limited access to extra tools', 195.36],
              ['Go', 198.67, 'Higher usage limits', 'For everyday tasks', 200.4],
              ['Plus', 202.72, 'Advanced reasoning and tools', 'For more complex work', 206.24],
              ['Pro', 208.56, 'Built for heavier use', 'Most advanced models, highest allowances', 212.96],
            ] as [string, number, string, string, number][]
          ).map(([name, at, a, b, bAt], i, arr) => {
            const next = arr[i + 1]?.[1] ?? 9999;
            const on = t >= at && t < next;
            return (
              <div
                key={name}
                className="kit-card kit-ui"
                style={{
                  position: 'absolute',
                  left: i * 430,
                  bottom: i * 70,
                  width: 400,
                  padding: '28px 30px',
                  minHeight: 270,
                  borderColor: on ? GREEN : LINE,
                  background: on ? LIME_SOFT : '#fff',
                  boxShadow: on ? '0 20px 50px rgba(63,122,31,.18)' : 'none',
                  ...enter(t, at, { y: 40 }),
                }}
              >
                <div className="kit-h2" style={{ fontSize: 60 }}>{name}</div>
                <div style={{ fontSize: 26, fontWeight: 600, marginTop: 14 }}>{a}</div>
                <div style={{ fontSize: 22, color: MUTED, marginTop: 8, ...enter(t, bAt, { y: 8 }) }}>{b}</div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 25 — Business & Enterprise */}
      <Scene t={t} index={25}>
        <div className="kit-label" style={enter(t, 215.4, { y: 14 })}>For organizations</div>
        <div className="kit-h2" style={enter(t, 215.44, { dur: 0.8, y: 30 })}>Business and Enterprise</div>
        <div style={{ display: 'flex', gap: 14, marginTop: 34, flexWrap: 'wrap' }}>
          <Pill t={t} at={219.12}>Shared workspaces</Pill>
          <Pill t={t} at={220.44}>Administration</Pill>
          <Pill t={t} at={221.44}>Security</Pill>
          <Pill t={t} at={222.0}>Governance controls</Pill>
        </div>
        <div style={{ display: 'flex', gap: 30, marginTop: 44 }}>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '28px 30px', borderColor: t >= 223.68 ? GREEN : LINE, ...enter(t, 215.6, { y: 30 }) }}>
            <div className="kit-h3">Business</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 20 }}>
              {(
                [
                  ['Standard seat', 225.36],
                  ['Premium seat', 225.9],
                ] as [string, number][]
              ).map(([s, at]) => (
                <div key={s} style={{ flex: 1, padding: '16px 18px', borderRadius: 14, border: `2px dashed ${GREEN}`, background: LIME_SOFT, fontSize: 24, fontWeight: 600, ...enter(t, at, { scale: 0.7, y: 0, easing: BACK }) }}>
                  {s}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 22, color: MUTED, marginTop: 14, ...enter(t, 226.4, { y: 8 }) }}>Seat types for different usage needs</div>
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '28px 30px', ...enter(t, 216.0, { y: 30 }) }}>
            <div className="kit-h3">Enterprise</div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 20 }}>Organization-wide rollout, with enterprise-grade controls.</div>
          </div>
        </div>
      </Scene>

      {/* 26 — Closing */}
      <Scene t={t} index={26} padStyle={{ opacity: 1 - prog(t, 237.6, 0.9, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 229.2, { y: 14 })}>ChatGPT · Platform overview</div>
        <div className="kit-h1" style={enter(t, 229.3, { dur: 0.9, y: 34 })}>
          Plans <span className="kit-mark" style={markStyle(t, 231.44)}>change often.</span>
        </div>
        <p className="kit-body" style={{ fontSize: 40, marginTop: 40, ...enter(t, 232.6, { y: 16 }) }}>
          Check the official ChatGPT pricing page for the latest.
        </p>
        <div className="kit-card kit-ui" style={{ marginTop: 50, width: 'fit-content', padding: '16px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, ...enter(t, 233.76, { y: 16 }) }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
          <span>ChatGPT pricing</span>
          <span style={{ color: GREEN, fontWeight: 700 }}>→</span>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const ChatGPTPlatformOverview: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CGPT_TITLE_FRAMES}>
      <TitleCardGreen label="CHATGPT" title="ChatGPT: Platform Overview" />
    </Sequence>
    <Sequence from={CGPT_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
