import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  Arrow,
  BACK,
  Check,
  GREEN,
  INK,
  KIT_CSS,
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

// Voice Conversation and Dictation — custom concept composition (Lead with AI), built with src/kit.
// VO: audio/ai-voice-dictation.mp3 (Daan, ElevenLabs v4, one take, 168.36s), script in
// src/data/ai-voice-dictation.script.txt. Every cue is in SECONDS of the VO, from the Scribe word timestamps
// in src/data/ai-voice-dictation.transcript.json. A 90-frame green title card opens the video.
//
//  #  scene                          start   VO cue
//  1  Talk it through                0.00    "When an idea is still taking shape…"
//  2  Two ways to use voice          12.24   "There are two ways to use voice…"
//  3  You speak, AI speaks back      23.80   "In a voice conversation, you speak…"
//  4  Rehearse a hard conversation   36.72   "Say you're preparing for a difficult conversation…"
//  5  Sounding sure vs being right   52.72   "A natural-sounding response…"
//  6  Ask for a written draft        75.84   "When you're ready to turn the conversation…"
//  7  AI dictation                   88.32   "Sometimes, you already know what you want to say."
//  8  Speech becomes editable text   99.90   "Dictation turns your speech into editable text."
//  9  Spoken list to action items    114.40  "For example, after a meeting…"
//  10 Where you'll find it           134.52  "You'll find voice conversation and dictation…"
//  11 Know where your audio goes     150.20  "Some tools process audio in the cloud…"
//  12 Which one to use               160.30  "If you're still working out what you think…"

export const AI_VOICE_DICTATION_DURATION_S = 170.0;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const AI_VOICE_DICTATION_SCENES: [number, string][] = [
  [0, "Talk it through"],
  [12.24, "Two ways to use voice"],
  [23.8, "You speak, AI speaks back"],
  [36.72, "Prepare a difficult conversation"],
  [52.72, "Natural-sounding isn't certain"],
  [75.84, "Ask for a written draft"],
  [88.32, "AI dictation"],
  [99.9, "Speech becomes editable text"],
  [114.4, "Spoken list to action items"],
  [134.52, "Built into many AI tools"],
  [150.2, "Know where your audio goes"],
  [160.3, "Which one to use"],
];
export const AI_VOICE_DICTATION_TITLE_FRAMES = 90;

const STARTS = [0, 12.24, 23.8, 36.72, 52.72, 75.84, 88.32, 99.9, 114.4, 134.52, 150.2, 160.3];
const Scene = makeScene(STARTS, 0.5);

// ── Small pieces ────────────────────────────────────────────────────────────
const speaking = (t: number, from: number, to: number) => prog(t, from, 0.2) * (1 - prog(t, to, 0.3));

const Wave: React.FC<{ t: number; on: number; bars?: number; h?: number; w?: number; color?: string }> = ({
  t,
  on,
  bars = 22,
  h = 48,
  w = 6,
  color = GREEN,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: h }}>
    {Array.from({ length: bars }).map((_, i) => {
      const a = Math.abs(Math.sin(t * 7.3 + i * 0.9) * Math.sin(t * 2.9 + i * 1.7));
      const v = 0.14 + 0.86 * a * on;
      return <div key={i} style={{ width: w, height: Math.max(w, h * v), borderRadius: w, background: color, opacity: 0.4 + 0.6 * on }} />;
    })}
  </div>
);

const Mic: React.FC<{ size?: number; color?: string }> = ({ size = 34, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
const DocIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2h9l5 5v15H6z" />
    <path d="M15 2v5h5M9 12h8M9 16h8" stroke={GREEN} />
  </svg>
);
const ChatIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 5h12v8H8l-4 3v-3H3z" />
    <path d="M18 9h3v8h-1v3l-4-3h-5v-2" stroke={GREEN} />
  </svg>
);
const Cloud: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z" />
  </svg>
);
const Shield: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </svg>
);
const Warn: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l10 18H2z" />
    <path d="M12 10v5M12 18v.01" />
  </svg>
);

const Who: React.FC<{ who: 'You' | 'AI' }> = ({ who }) => (
  <div className="kit-ui" style={{ fontSize: 17, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: MUTED, marginBottom: 8 }}>
    {who}
  </div>
);

const Bubble: React.FC<{ who: 'You' | 'AI'; style?: React.CSSProperties; children: React.ReactNode; fontSize?: number }> = ({
  who,
  style,
  children,
  fontSize = 28,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: who === 'You' ? 'flex-end' : 'flex-start', ...style }}>
    <Who who={who} />
    <div
      className="kit-ui"
      style={{
        maxWidth: 640,
        padding: '18px 26px',
        borderRadius: 26,
        fontSize,
        lineHeight: 1.35,
        background: who === 'You' ? LIME_SOFT : '#F2F2EE',
        borderBottomRightRadius: who === 'You' ? 8 : 26,
        borderBottomLeftRadius: who === 'AI' ? 8 : 26,
      }}
    >
      {children}
    </div>
  </div>
);

const Panel: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div className="kit-card" style={{ padding: '34px 38px', boxShadow: '0 18px 50px rgba(0,0,0,.07)', ...style }}>
    {children}
  </div>
);

const Row: React.FC<{ icon: React.ReactNode; children: React.ReactNode; style?: React.CSSProperties; size?: number }> = ({
  icon,
  children,
  style,
  size = 32,
}) => (
  <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: size, ...style }}>
    {icon}
    <span>{children}</span>
  </div>
);

// Two-column scene: text left, visual right
const Split: React.FC<{ left: React.ReactNode; right: React.ReactNode; rightW?: number }> = ({ left, right, rightW = 820 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `1fr ${rightW}px`, gap: 80, alignItems: 'center' }}>
    <div>{left}</div>
    <div>{right}</div>
  </div>
);

// ── Body ────────────────────────────────────────────────────────────────────
const AiVoiceDictationBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/ai-voice-dictation.mp3')} />}

      {/* 1 — Talk it through */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Voice in your work</div>
        <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          <span className="kit-mark" style={markStyle(t, 3.5)}>Talk it through</span>
          <br />
          before you type it out.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 80 }}>
          {[
            ['Start with what you know', 6.24],
            ['Hear a response', 7.8],
            ['Refine your thinking', 9.2],
          ].map(([label, at], i) => (
            <React.Fragment key={label as string}>
              {i > 0 && (
                <div style={enter(t, (at as number) - 0.3, { y: 0, dur: 0.4 })}>
                  <Arrow t={t} at={(at as number) - 0.3} w={70} />
                </div>
              )}
              <div className="kit-pill" style={{ ...enter(t, at as number, { y: 0, scale: 0.85, easing: BACK }), background: i === 2 && t > 9.2 ? LIME_SOFT : '#fff' }}>
                {i === 0 && <Mic size={30} />}
                {i === 1 && <Wave t={t} on={speaking(t, 7.8, 9.1)} bars={7} h={30} w={4} />}
                {label as string}
              </div>
            </React.Fragment>
          ))}
        </div>
      </Scene>

      {/* 2 — Two ways to use voice */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 12.3, { y: 14 })}>Two ways</div>
        <div className="kit-h2" style={enter(t, 12.4, { dur: 0.8, y: 30 })}>
          Two ways to use <span className="kit-mark" style={markStyle(t, 13.6)}>voice</span> in your work.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginTop: 64 }}>
          <Panel style={{ ...enter(t, 15.6, { y: 30 }), borderColor: t > 15.8 && t < 19.4 ? GREEN : LINE }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <ChatIcon size={54} />
              <div className="kit-h3">Voice conversation</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 30 }}>
              <Wave t={t} on={speaking(t, 15.8, 16.9)} bars={12} h={44} />
              <div className="kit-ui" style={{ fontSize: 30, color: MUTED }}>⇄</div>
              <Wave t={t} on={speaking(t, 17.0, 18.5)} bars={12} h={44} color={INK} />
            </div>
            <p className="kit-body" style={{ marginTop: 26, ...enter(t, 17.12, { y: 12 }) }}>
              Explore an idea
            </p>
          </Panel>
          <Panel style={{ ...enter(t, 19.4, { y: 30 }), borderColor: t > 19.6 ? GREEN : LINE }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Mic size={54} />
              <div className="kit-h3">Dictation</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 30 }}>
              <Wave t={t} on={speaking(t, 19.6, 21.5)} bars={12} h={44} />
              <div className="kit-ui" style={{ fontSize: 30, color: MUTED }}>→</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[200, 160, 180].map((w, i) => (
                  <div key={i} style={{ width: w * prog(t, 21.0 + i * 0.3, 0.5), height: 9, borderRadius: 5, background: '#CFCFCF' }} />
                ))}
              </div>
            </div>
            <p className="kit-body" style={{ marginTop: 26, ...enter(t, 21.84, { y: 12 }) }}>
              Turn what you say into written text
            </p>
          </Panel>
        </div>
      </Scene>

      {/* 3 — You speak, the AI speaks back */}
      <Scene t={t} index={2}>
        <Split
          left={
            <>
              <div className="kit-label" style={enter(t, 23.9, { y: 14 })}>Voice as a thinking partner</div>
              <div className="kit-h2" style={enter(t, 24.0, { dur: 0.8, y: 30 })}>
                You speak.
                <br />
                <span style={enter(t, 26.3, { y: 16 })}>
                  The AI <span className="kit-mark" style={markStyle(t, 26.9)}>speaks back.</span>
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
                {[
                  ['Ask follow-up questions', 28.44],
                  ['Redirect the conversation', 30.16],
                  ['Interrupt when it goes off track', 33.6],
                ].map(([label, at]) => (
                  <Row key={label as string} icon={<Check size={32} />} style={enter(t, at as number, { x: -24, y: 0 })}>
                    {label as string}
                  </Row>
                ))}
              </div>
            </>
          }
          right={
            <Panel style={{ ...enter(t, 24.6, { y: 30 }), display: 'flex', flexDirection: 'column', gap: 16, minHeight: 640 }}>
              <Bubble who="You" style={enter(t, 25.2, { y: 14 })}>
                <Wave t={t} on={speaking(t, 25.28, 26.0)} bars={14} h={36} />
              </Bubble>
              <Bubble who="AI" style={enter(t, 26.3, { y: 14 })}>
                <Wave t={t} on={speaking(t, 26.4, 27.7)} bars={18} h={36} color={INK} />
              </Bubble>
              <Bubble who="You" style={enter(t, 28.4, { y: 14 })} fontSize={25}>
                Can you say more about that?
              </Bubble>
              <Bubble who="You" style={enter(t, 30.1, { y: 14 })} fontSize={25}>
                Actually, let's focus on the budget.
              </Bubble>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, ...enter(t, 31.6, { y: 14 }) }}>
                <Bubble who="AI">
                  <Wave t={t} on={speaking(t, 31.7, 33.6)} bars={18} h={36} color={INK} />
                </Bubble>
                <span className="kit-tag" style={{ marginBottom: 14, ...enter(t, 33.6, { y: 0, scale: 0.6, easing: BACK }) }}>
                  Interrupted
                </span>
              </div>
            </Panel>
          }
        />
      </Scene>

      {/* 4 — Rehearse a difficult conversation */}
      <Scene t={t} index={3}>
        <Split
          left={
            <>
              <div className="kit-label" style={enter(t, 36.8, { y: 14 })}>Example</div>
              <div className="kit-h2" style={enter(t, 36.9, { dur: 0.8, y: 30 })}>
                Prepare for a <span className="kit-mark" style={markStyle(t, 37.84)}>difficult conversation.</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
                {[
                  ['Correct the context', 47.92],
                  ['Try out how you might open', 49.36],
                ].map(([label, at]) => (
                  <Row key={label as string} icon={<Check size={32} />} style={enter(t, at as number, { x: -24, y: 0 })}>
                    {label as string}
                  </Row>
                ))}
              </div>
            </>
          }
          right={
            <Panel style={{ ...enter(t, 37.4, { y: 30 }), display: 'flex', flexDirection: 'column', gap: 20, minHeight: 600 }}>
              <Bubble who="You" style={enter(t, 40.3, { y: 14 })}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Wave t={t} on={speaking(t, 40.4, 41.7)} bars={10} h={32} />
                  <span>Here's what happened…</span>
                </div>
              </Bubble>
              <Bubble who="You" style={enter(t, 42.6, { y: 14 })}>
                {typed(t, 42.72, 'What assumptions am I making about their perspective?', 2.9)}
              </Bubble>
              <Bubble who="AI" style={enter(t, 45.8, { y: 14 })}>
                <Wave t={t} on={speaking(t, 45.92, 47.5)} bars={20} h={36} color={INK} />
              </Bubble>
              <Bubble who="You" style={enter(t, 49.3, { y: 14 })} fontSize={25}>
                {typed(t, 49.4, 'Let me try my opening line…', 1.2)}
              </Bubble>
            </Panel>
          }
        />
      </Scene>

      {/* 5 — Sounding sure vs being right */}
      <Scene t={t} index={4}>
        <Split
          rightW={760}
          left={
            <>
              <div className="kit-label" style={enter(t, 52.8, { y: 14 })}>Watch out</div>
              <div className="kit-h2" style={enter(t, 52.9, { dur: 0.8, y: 30 })}>
                Natural-sounding isn't the same as <span className="kit-mark" style={markStyle(t, 56.0)}>certain.</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 50 }}>
                {[
                  ['It may misunderstand a detail', 58.24],
                  ['It may fill in a gap', 59.92],
                  ['Emphasis and tone can get lost', 63.48],
                ].map(([label, at]) => (
                  <Row key={label as string} icon={<Warn size={32} />} style={enter(t, at as number, { x: -24, y: 0 })}>
                    {label as string}
                  </Row>
                ))}
              </div>
            </>
          }
          right={
            <Panel style={enter(t, 67.0, { y: 30 })}>
              <div className="kit-tag" style={enter(t, 68.56, { y: 0, scale: 0.6, easing: BACK })}>Say it explicitly</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 26 }}>
                <Mic size={34} />
                <Wave t={t} on={speaking(t, 71.12, 75.7)} bars={20} h={40} />
              </div>
              <div className="kit-ui" style={{ fontSize: 40, lineHeight: 1.4, marginTop: 26, fontWeight: 500 }}>
                <div style={enter(t, 71.0, { y: 12 })}>
                  Friday is our <span className="kit-mark" style={markStyle(t, 72.0)}>target.</span>
                </div>
                <div style={enter(t, 72.8, { y: 12 })}>
                  Monday is the <span className="kit-mark" style={markStyle(t, 73.84)}>actual deadline.</span>
                </div>
              </div>
            </Panel>
          }
        />
      </Scene>

      {/* 6 — Ask for a written draft */}
      <Scene t={t} index={5}>
        <Split
          rightW={760}
          left={
            <>
              <div className="kit-label" style={enter(t, 75.9, { y: 14 })}>Make it usable</div>
              <div className="kit-h2" style={enter(t, 76.0, { dur: 0.8, y: 30 })}>
                Turn the conversation into a <span className="kit-mark" style={markStyle(t, 79.84)}>written draft.</span>
              </div>
              <p className="kit-body kit-muted" style={{ marginTop: 40, ...enter(t, 82.84, { y: 14 }) }}>
                Check that a decision summary reflects:
              </p>
            </>
          }
          right={
            <Panel style={{ ...enter(t, 79.2, { y: 30 }), minHeight: 560 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <DocIcon size={40} />
                <div className="kit-h3">{typed(t, 81.6, 'Decision summary', 0.8) || ' '}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
                {[520, 600, 440].map((w, i) => (
                  <div key={i} style={{ width: w * prog(t, 80.2 + i * 0.25, 0.5), height: 10, borderRadius: 5, background: '#E2E2E2' }} />
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 34 }}>
                {[
                  ['What you decided', 84.16],
                  ["Who's responsible", 85.04],
                  ["What's still open", 86.4],
                ].map(([label, at]) => (
                  <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 18px', borderRadius: 14, border: `2px solid ${t > (at as number) ? GREEN : LINE}`, background: t > (at as number) ? LIME_SOFT : '#fff', ...enter(t, (at as number) - 0.15, { x: 24, y: 0 }) }}>
                    <Check size={30} />
                    <span className="kit-ui" style={{ fontSize: 30, fontWeight: 600 }}>{label as string}</span>
                  </div>
                ))}
              </div>
            </Panel>
          }
        />
      </Scene>

      {/* 7 — AI dictation */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 88.4, { y: 14 })}>AI dictation</div>
        <div className="kit-h1" style={{ fontSize: 92, ...enter(t, 88.5, { dur: 0.9, y: 34 }) }}>
          You already know
          <br />
          what you want to say.
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 64 }}>
          {[
            ['Drafting an email', 91.84],
            ['Capturing ideas after a meeting', 93.08],
            ['Composing a prompt', 95.52],
          ].map(([label, at]) => (
            <div key={label as string} className="kit-pill" style={enter(t, at as number, { y: 0, scale: 0.85, easing: BACK })}>
              {label as string}
            </div>
          ))}
        </div>
        <div className="kit-h3" style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 18, ...enter(t, 96.9, { y: 14 }) }}>
          <Mic size={40} />
          <span>
            That's where <span className="kit-mark" style={markStyle(t, 97.52)}>dictation</span> comes in.
          </span>
        </div>
      </Scene>

      {/* 8 — Speech becomes editable text */}
      <Scene t={t} index={7}>
        <div className="kit-label" style={enter(t, 100.0, { y: 14 })}>What dictation does</div>
        <div className="kit-h2" style={enter(t, 100.1, { dur: 0.8, y: 30 })}>
          Your speech becomes <span className="kit-mark" style={markStyle(t, 101.76)}>editable text.</span>
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 34 }}>
          {[
            ['Removes filler words', 106.4],
            ['Cleans up restarts', 107.48],
            ['Formats lists', 109.84],
          ].map(([label, at]) => (
            <span key={label as string} className="kit-tag" style={{ fontSize: 17, ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>
              {label as string}
            </span>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 1fr', gap: 24, alignItems: 'center', marginTop: 34 }}>
          <Panel style={{ ...enter(t, 101.0, { y: 24 }), minHeight: 330, padding: '28px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <Mic size={30} />
              <span className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>WHAT YOU SAY</span>
            </div>
            <div className="kit-ui" style={{ fontSize: 28, lineHeight: 1.5, color: '#444' }}>
              {(
                [
                  ['So,', 0],
                  ['um,', 106.4],
                  ['we should,', 107.48],
                  ['uh…', 106.4],
                  ['we need to move the review.', 0],
                  ['First, book a new date.', 0],
                  ['Second, tell the team.', 0],
                  ['Third, update the deck.', 0],
                ] as [string, number][]
              ).map(([w, cut], i) => {
                const c = cut ? prog(t, cut, 0.4) : 0;
                return (
                  <span key={i} style={{ color: c > 0 ? RED : undefined, textDecoration: c > 0.2 ? 'line-through' : 'none', opacity: 1 - 0.55 * c }}>
                    {w}{' '}
                  </span>
                );
              })}
            </div>
          </Panel>
          <div style={enter(t, 102.3, { x: -20, y: 0 })}>
            <Arrow t={t} at={102.3} w={70} />
          </div>
          <Panel style={{ ...enter(t, 102.4, { y: 24 }), minHeight: 330, padding: '28px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <DocIcon size={30} />
              <span className="kit-ui" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>WHAT YOU GET</span>
            </div>
            <div className="kit-ui" style={{ fontSize: 28, lineHeight: 1.5 }}>
              <div style={enter(t, 107.6, { y: 10 })}>We need to move the review.</div>
              <div style={{ marginTop: 8 }}>
                {[
                  ['Book a new date', 111.52],
                  ['Tell the team', 112.24],
                  ['Update the deck', 112.96],
                ].map(([label, at], i) => (
                  <div key={label as string} style={{ display: 'flex', gap: 14, ...enter(t, at as number, { x: -16, y: 0 }) }}>
                    <span style={{ color: GREEN, fontWeight: 700 }}>{i + 1}.</span> {label as string}
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </Scene>

      {/* 9 — Spoken list to action items */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 114.5, { y: 14 })}>Example</div>
        <div className="kit-h2" style={enter(t, 114.6, { dur: 0.8, y: 30 })}>
          After a meeting, <span className="kit-mark" style={markStyle(t, 116.6)}>just say it.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 1fr', gap: 24, alignItems: 'center', marginTop: 54 }}>
          <Bubble who="You" style={{ alignItems: 'flex-start', ...enter(t, 117.0, { y: 20 }) }} fontSize={30}>
            <div style={{ marginBottom: 12 }}>
              <Wave t={t} on={speaking(t, 117.36, 123.6)} bars={16} h={34} />
            </div>
            {typed(t, 117.36, '"First, send the revised timeline on Thursday. Second, confirm who owns the rollout."', 6.1)}
          </Bubble>
          <div style={enter(t, 124.4, { x: -20, y: 0 })}>
            <Arrow t={t} at={124.4} w={90} />
          </div>
          <Panel style={{ ...enter(t, 124.6, { y: 24 }), padding: '28px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="kit-h3">Action items</div>
              <span className="kit-tag" style={enter(t, 129.76, { y: 0, scale: 0.6, easing: BACK })}>Check before sharing</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 24 }}>
              {[
                [
                  <>
                    Send the revised timeline on <span className="kit-mark" style={markStyle(t, 130.36)}>Thursday</span>
                  </>,
                  126.64,
                  130.5,
                ],
                [
                  <>
                    Confirm who <span className="kit-mark" style={markStyle(t, 131.64)}>owns the rollout</span>
                  </>,
                  127.36,
                  131.8,
                ],
              ].map(([label, at, ok], i) => (
                <div key={i} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 29, ...enter(t, at as number, { x: 20, y: 0 }) }}>
                  <div style={{ width: 34, height: 34, flex: 'none', borderRadius: 8, border: `2px solid ${t > (ok as number) ? GREEN : '#BDBDBD'}`, display: 'grid', placeItems: 'center' }}>
                    <div style={{ opacity: prog(t, ok as number, 0.3), transform: `scale(${0.5 + 0.5 * prog(t, ok as number, 0.4, BACK)})` }}>
                      <Check size={26} color={GREEN} />
                    </div>
                  </div>
                  <span>
                    {i + 1}. {label as React.ReactNode}
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </Scene>

      {/* 10 — Where you'll find it */}
      <Scene t={t} index={9}>
        <div className="kit-label" style={enter(t, 134.6, { y: 14 })}>Where to find it</div>
        <div className="kit-h2" style={enter(t, 134.7, { dur: 0.8, y: 30 })}>
          Built into <span className="kit-mark" style={markStyle(t, 137.4)}>many AI tools.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 64 }}>
          <Panel style={{ ...enter(t, 138.96, { y: 24 }), padding: '26px 32px', display: 'flex', alignItems: 'center', gap: 18 }}>
            <Mic size={46} />
            <div>
              <div className="kit-h3">Standalone dictation</div>
              <div className="kit-ui" style={{ fontSize: 22, color: MUTED, marginTop: 4 }}>Types straight into supported apps</div>
            </div>
          </Panel>
          <div style={enter(t, 141.0, { x: -20, y: 0 })}>
            <Arrow t={t} at={141.0} w={110} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              ['Email', 144.08],
              ['Document editor', 144.64],
            ].map(([label, at]) => (
              <div key={label as string} className="kit-pill" style={enter(t, at as number, { x: 24, y: 0, easing: BACK })}>
                <DocIcon size={28} /> {label as string}
              </div>
            ))}
          </div>
        </div>
        <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 64, fontSize: 30, ...enter(t, 146.2, { y: 14 }) }}>
          <span style={{ color: MUTED }}>Features vary by</span>
          {[
            ['tool', 147.12],
            ['device', 148.04],
            ['account', 148.56],
          ].map(([label, at]) => (
            <span key={label as string} className="kit-tag" style={{ fontSize: 20, ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>
              {label as string}
            </span>
          ))}
        </div>
      </Scene>

      {/* 11 — Know where your audio goes */}
      <Scene t={t} index={10}>
        <div className="kit-label" style={enter(t, 150.3, { y: 14 })}>Privacy</div>
        <div className="kit-h2" style={enter(t, 150.4, { dur: 0.8, y: 30 })}>
          Know where your <span className="kit-mark" style={markStyle(t, 151.36)}>audio</span> goes.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginTop: 64 }}>
          <Panel style={{ ...enter(t, 151.9, { y: 24 }), display: 'flex', alignItems: 'center', gap: 26 }}>
            <Cloud size={80} />
            <div>
              <div className="kit-h3">Some tools process audio in the cloud</div>
              <div className="kit-body kit-muted" style={{ fontSize: 28, marginTop: 8, ...enter(t, 152.88, { y: 10 }) }}>
                Storage settings vary
              </div>
            </div>
          </Panel>
          <Panel style={{ ...enter(t, 154.6, { y: 24 }), display: 'flex', alignItems: 'center', gap: 26, borderColor: t > 157.88 ? GREEN : LINE }}>
            <Shield size={80} />
            <div>
              <div className="kit-h3">Sensitive work?</div>
              <div className="kit-body" style={{ fontSize: 28, marginTop: 8, ...enter(t, 155.9, { y: 10 }) }}>
                Use a tool your organization has <span className="kit-mark" style={markStyle(t, 157.88)}>approved.</span>
              </div>
            </div>
          </Panel>
        </div>
      </Scene>

      {/* 12 — Which one to use */}
      <Scene t={t} index={11} padStyle={{ opacity: 1 - prog(t, 169.2, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 160.4, { y: 14 })}>Choosing how to use voice</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginTop: 20 }}>
          {[
            ['Still working out what you think?', 160.4, 'Try a voice conversation', 162.52, <ChatIcon size={56} key="c" />, 162.8, 164.3],
            ['Know what you want to say?', 164.4, 'Try dictation', 167.32, <Mic size={56} key="m" />, 167.6, 168.5],
          ].map(([q, qa, a, aa, icon, s0, s1]) => (
            <Panel key={q as string} style={{ ...enter(t, qa as number, { y: 30 }), minHeight: 440, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderColor: t > (aa as number) ? GREEN : LINE }}>
              <div className="kit-h2" style={{ fontSize: 60 }}>{q as string}</div>
              <div style={{ ...enter(t, aa as number, { y: 16 }), display: 'flex', alignItems: 'center', gap: 20 }}>
                {icon as React.ReactNode}
                <div className="kit-h3" style={{ fontSize: 44 }}>
                  <span className="kit-mark" style={markStyle(t, (aa as number) + 0.2)}>{a as string}</span>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <Wave t={t} on={speaking(t, s0 as number, s1 as number)} bars={8} h={36} />
                </div>
              </div>
            </Panel>
          ))}
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player and drives the frame from it).
export const AiVoiceDictation: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={AI_VOICE_DICTATION_TITLE_FRAMES}>
      <TitleCardGreen label="VOICE" title="Voice AI as a Thinking Partner and Capturing Modality" />
    </Sequence>
    <Sequence from={AI_VOICE_DICTATION_TITLE_FRAMES}>
      <AiVoiceDictationBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
