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
  IN_OUT,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  RED,
  Spark,
  Toggle,
  enter,
  makeScene,
  markStyle,
  prog,
  typed,
} from '../kit';

loadSerif();
loadSans();

// Claude Meetings — custom screenshot demo (Lead with AI), built with src/kit.
// Every cue is in SECONDS of the VO (audio/claude-meetings.mp3, Daan on ElevenLabs v4, 218.72s of speech),
// from the Scribe word timestamps in src/data/claude-meetings.transcript.json. A 90-frame green title card
// opens the video; the VO and every scene start after it.
//
//  #  scene                          start   VO cue
//  1  Claude, in the meeting         0.00    "Claude Meetings brings Claude directly into your meetings…"
//  2  What it does, live             9.90    "You can ask questions, clarify decisions…"
//  3  Availability                   19.60   "Claude Meetings is in beta for Team and Enterprise…"
//  4  Meetings in the sidebar        31.00   "In Claude, I select Meetings…"
//  5  Settings > Capabilities        37.60   "In Settings, under Capabilities…"
//  6  Day / Week                     54.20   "Back in Meetings, I can see what's coming up…"
//  7  New meeting menu               59.60   "Under New meeting…"
//  8  Paste a Meet link              65.30   "…add Claude to an existing meeting by pasting the link."
//  9  Add Claude (consent first)     67.60   "Now I'm in an internal team meeting…"
//  10 Claude joins, Taking notes     79.40   "Claude joins as a participant…"
//  11 Shared meeting workspace       91.40   "This is a shared meeting workspace…"
//  12 Chat with Claude (prompt 1)    103.50  "I can also chat with Claude here…"
//  13 Say "Claude," + connected apps 116.90  "On internal calls, I can also just say Claude…"
//  14 Build the follow-up now        132.60  "This is where Claude Meetings gets really useful…"
//  15 Prompt 2                       142.30  "I ask Claude to turn our discussion into…"
//  16 Doc + whiteboard               149.50  "Claude creates an editable document…"
//  17 After the meeting              159.20  "After the meeting, I go back to Meetings…"
//  18 External guests                171.30  "A few things to keep in mind…"
//  19 What's saved                   186.50  "Claude saves the transcript…"
//  20 Connected apps + review        197.10  "Be mindful of what you ask Claude to pull…"
//  21 Closing                        209.10  "The real value of Claude Meetings…"

export const CLAUDE_MEETINGS_DURATION_S = 220.5;

// Scene index for the browser preview (preview/build-composition.mjs): [start second in the VO, label].
export const CLAUDE_MEETINGS_SCENES: [number, string][] = [
  [0, "Claude, in your meetings"],
  [9.9, "What it does, live"],
  [19.6, "Who can use it"],
  [31.0, "Meetings in the sidebar"],
  [37.6, "Settings › Capabilities"],
  [54.2, "Day or Week view"],
  [59.6, "New meeting menu"],
  [65.3, "Paste a Meet link"],
  [67.6, "Add Claude (consent first)"],
  [79.4, "Claude joins · Taking notes"],
  [91.4, "Shared meeting workspace"],
  [103.5, "Ask Claude mid-meeting"],
  [116.9, "Say \"Claude, …\""],
  [132.6, "Follow-up before the call ends"],
  [142.3, "The prompt"],
  [149.5, "Doc + whiteboard"],
  [159.2, "After the meeting"],
  [171.3, "External guests"],
  [186.5, "What Claude keeps"],
  [197.1, "Visible answers · review"],
  [209.1, "Closing"],
];
export const CLAUDE_MEETINGS_TITLE_FRAMES = 90;

const STARTS = [
  0, 9.9, 19.6, 31.0, 37.6, 54.2, 59.6, 65.3, 67.6, 79.4, 91.4, 103.5, 116.9, 132.6, 142.3, 149.5, 159.2, 171.3,
  186.5, 197.1, 209.1,
];
const Scene = makeScene(STARTS, 0.5);

const shot = (n: string): string => staticFile(`claude-meetings/images/${n}`);

const CLAUDE_ORANGE = '#D97757';
const MEET_BG = '#202124';
const MEET_TILE = '#3C4043';

// ── Small mocks ─────────────────────────────────────────────────────────────

const Avatar: React.FC<{ letter: string; color: string; size?: number }> = ({ letter, color, size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 600, fontSize: size * 0.42, flex: 'none' }}>
    {letter}
  </div>
);

const ClaudeBadge: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: '#FBEDE7', display: 'grid', placeItems: 'center', flex: 'none' }}>
    <Spark size={size * 0.62} />
  </div>
);

// A Google Meet-style call: three people + a Claude tile that joins at `joinAt`.
const MeetCall: React.FC<{ t: number; joinAt: number; w: number; h: number; live?: boolean }> = ({ t, joinAt, w, h, live }) => {
  const people = [
    ['A', '#5B8DEF', 'Alex'],
    ['S', '#8E6CCF', 'Sam'],
    ['P', '#2E9E7B', 'Priya'],
  ] as const;
  const j = prog(t, joinAt, 0.6, BACK);
  const pulse = 1 + 0.06 * Math.sin(t * 5) * (t > joinAt + 0.6 ? 1 : 0);
  return (
    <div style={{ width: w, height: h, background: MEET_BG, borderRadius: 26, padding: 18, boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 14, position: 'relative', boxShadow: '0 30px 80px rgba(0,0,0,.18)' }}>
      {people.map(([l, c, name]) => (
        <div key={name} style={{ background: MEET_TILE, borderRadius: 16, display: 'grid', placeItems: 'center', position: 'relative' }}>
          <Avatar letter={l} color={c} size={h * 0.16} />
          <div className="kit-ui" style={{ position: 'absolute', left: 14, bottom: 10, color: '#fff', fontSize: 18 }}>{name}</div>
        </div>
      ))}
      <div style={{ background: MEET_TILE, borderRadius: 16, display: 'grid', placeItems: 'center', position: 'relative', opacity: j > 0 ? 1 : 0.35, outline: j > 0.5 ? `4px solid ${CLAUDE_ORANGE}` : 'none' }}>
        <div style={{ transform: `scale(${Math.max(0, j) * pulse})` }}>
          <div style={{ width: h * 0.2, height: h * 0.2, borderRadius: '50%', background: CLAUDE_ORANGE, display: 'grid', placeItems: 'center' }}>
            <svg width={h * 0.12} height={h * 0.12} viewBox="0 0 24 24">
              {[0, 30, 60, 90, 120, 150].map((a) => (
                <rect key={a} x="11" y="1.5" width="2" height="21" rx="1" fill="#fff" transform={`rotate(${a} 12 12)`} />
              ))}
            </svg>
          </div>
        </div>
        <div className="kit-ui" style={{ position: 'absolute', left: 14, bottom: 10, color: '#fff', fontSize: 18, opacity: j }}>Claude</div>
      </div>
      {live && (
        <div className="kit-ui" style={{ position: 'absolute', top: -18, right: 24, background: RED, color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: '.12em', padding: '6px 16px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fff', opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> LIVE
        </div>
      )}
    </div>
  );
};

const Bubble: React.FC<{ who: 'me' | 'claude'; name?: string; style?: React.CSSProperties; children: React.ReactNode; dark?: boolean }> = ({ who, name, style, children, dark }) => (
  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', ...style }}>
    {who === 'claude' ? <ClaudeBadge size={52} /> : <Avatar letter="D" color="#2E7D4F" size={52} />}
    <div style={{ flex: 1 }}>
      <div className="kit-ui" style={{ fontSize: 18, fontWeight: 700, color: dark ? '#E8EAED' : MUTED, marginBottom: 6 }}>{name ?? (who === 'claude' ? 'Claude' : 'You')}</div>
      <div className="kit-ui" style={{ fontSize: 25, lineHeight: 1.45, color: dark ? '#E8EAED' : INK, background: dark ? '#303134' : who === 'claude' ? '#fff' : '#F4F5F1', border: dark ? 'none' : `2px solid ${LINE}`, borderRadius: 18, padding: '16px 22px' }}>
        {children}
      </div>
    </div>
  </div>
);

const Tag: React.FC<{ kind: 'ok' | 'maybe'; style?: React.CSSProperties }> = ({ kind, style }) => (
  <span className="kit-ui" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '.08em', padding: '4px 12px', borderRadius: 999, background: kind === 'ok' ? LIME_SOFT : '#FDEBD3', color: kind === 'ok' ? GREEN : '#9A5B00', marginRight: 12, verticalAlign: 3, ...style }}>
    {kind === 'ok' ? 'CONFIRMED' : 'TENTATIVE'}
  </span>
);

// ── Body ────────────────────────────────────────────────────────────────────
const ClaudeMeetingsBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/claude-meetings.mp3')} />}

      {/* 1 — Claude, in the meeting */}
      <Scene t={t} index={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 760, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>Claude Meetings</div>
            <div className="kit-h1" style={{ fontSize: 96, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>
              Claude, <span className="kit-mark" style={markStyle(t, 2.3)}>in your meetings.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 60 }}>
              <div className="kit-pill" style={{ position: 'relative', color: MUTED, ...enter(t, 4.1, { y: 14 }) }}>
                Note-taking
                <span style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 4, background: RED, transformOrigin: 'left', transform: `scaleX(${prog(t, 4.7, 0.5, IN_OUT)})` }} />
              </div>
              <Arrow t={t} at={5.4} w={110} />
              <div className="kit-pill" style={{ borderColor: GREEN, background: LIME_SOFT, ...enter(t, 6.4, { scale: 0.7, y: 0, easing: BACK }) }}>
                Live support
              </div>
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 40, ...enter(t, 8.5, { y: 14 }) }}>
              While the conversation is still happening.
            </p>
          </div>
          <div style={enter(t, 0.6, { x: 40, y: 0 })}>
            <MeetCall t={t} joinAt={1.2} w={860} h={560} live={t > 8.4} />
          </div>
        </div>
      </Scene>

      {/* 2 — What it does, live */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 10.0, { y: 14 })}>During the call</div>
        <div className="kit-h2" style={enter(t, 10.2, { dur: 0.8, y: 30 })}>
          Work with Claude <span className="kit-mark" style={markStyle(t, 17.7)}>while everyone's still in the room.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 64 }}>
          <MeetCall t={t} joinAt={-5} w={620} h={420} live />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, flex: 1 }}>
            {[
              ['?', 'Ask questions', 11.0],
              ['✓', 'Clarify decisions', 12.2],
              ['↗', 'Pull up information', 13.68],
              ['▤', 'Create documents', 15.84],
              ['◫', 'Build whiteboards', 16.56],
            ].map(([icon, label, at]) => (
              <div key={label as string} className="kit-card kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '22px 26px', fontSize: 30, fontWeight: 600, ...enter(t, at as number, { x: 40, y: 0, easing: BACK }) }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: LIME_SOFT, color: GREEN, display: 'grid', placeItems: 'center', fontSize: 28, flex: 'none' }}>{icon as string}</div>
                {label as string}
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 3 — Availability */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 19.7, { y: 14 })}>Before you start</div>
        <div className="kit-h2" style={enter(t, 19.9, { dur: 0.8, y: 30 })}>Who can use it today</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 36, marginTop: 70 }}>
          {[
            ['Beta', 'Team and Enterprise plans', 21.44],
            ['Google Meet', 'The supported meeting app', 24.48],
            ['Admin settings', 'Your organization decides if it is on', 28.36],
          ].map(([h, s, at], i) => (
            <div key={h as string} className="kit-card" style={{ padding: '40px 40px 44px', ...enter(t, at as number, { y: 40, easing: BACK }) }}>
              <div className="kit-tag" style={{ marginBottom: 26 }}>{['Plan', 'Works with', 'Depends on'][i]}</div>
              <div className="kit-h3" style={{ fontSize: 48 }}>{h as string}</div>
              <div className="kit-ui" style={{ fontSize: 26, color: MUTED, marginTop: 14 }}>{s as string}</div>
            </div>
          ))}
        </div>
        <p className="kit-body" style={{ marginTop: 60, ...enter(t, 29.6, { y: 14 }) }}>
          Let's see <span className="kit-mark" style={markStyle(t, 30.1)}>how it works.</span>
        </p>
      </Scene>

      {/* 4 — Meetings in the sidebar + connect Google Calendar */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow
          t={t} start={31.0} src={shot('01-sidebar.jpg')} imgW={1920} imgH={958}
          cam={[{ at: 31.9, x: 360, y: 260, s: 1.9 }, { at: 35.3, x: 960, y: 479, s: 1 }]}
          cursor={[{ at: 31.6, x: 700, y: 520 }, { at: 32.5, x: 80, y: 168, click: true }]}
          rings={[{ at: 33.3, until: 35.3, x: 10, y: 152, w: 256, h: 30 }]}
          steps={[{ at: 33.28, text: 'Open Meetings' }, { at: 35.44, text: 'Connect Google Calendar' }]}
        />
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 1060, top: 380, width: 600, padding: '30px 34px', boxShadow: '0 30px 70px rgba(0,0,0,.18)', ...enter(t, 35.6, { y: 30, easing: BACK }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 64, height: 64, borderRadius: 14, border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 700, color: '#1A73E8' }}>31</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 30, fontWeight: 600 }}>Google Calendar</div>
              <div style={{ fontSize: 21, color: t > 37.0 ? GREEN : MUTED, marginTop: 4 }}>{t > 37.0 ? 'Connected' : 'Not connected'}</div>
            </div>
            <Toggle on={prog(t, 36.6, 0.4, IN_OUT)} />
          </div>
        </div>
      </Scene>

      {/* 5 — Settings > Capabilities */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow
          t={t} start={37.6} src={shot('03-capabilities.jpg')} imgW={1920} imgH={958}
          cam={[{ at: 38.6, x: 760, y: 330, s: 1.5 }, { at: 43.9, x: 1064, y: 330, s: 1.8 }]}
          cursor={[{ at: 38.4, x: 900, y: 600 }, { at: 39.0, x: 540, y: 351, click: true }]}
          rings={[
            { at: 39.7, until: 43.6, x: 464, y: 336, w: 186, h: 30 },
            { at: 41.4, until: 43.6, x: 684, y: 140, w: 762, h: 58 },
            { at: 47.68, until: 49.9, x: 684, y: 220, w: 762, h: 96 },
            { at: 50.0, until: 52.6, x: 684, y: 380, w: 762, h: 28 },
            { at: 52.64, x: 684, y: 428, w: 762, h: 48 },
          ]}
          steps={[
            { at: 39.68, text: 'Settings › Capabilities' },
            { at: 47.68, text: 'Auto-join' },
            { at: 50.0, text: 'Meetings with external guests' },
            { at: 52.64, text: 'Connectors in meetings' },
          ]}
        />
        <div className="kit-ui" style={{ position: 'absolute', right: 80, top: 70, ...enter(t, 44.0, { y: -10 }) }}>
          <span className="kit-tag">Depends on your admin</span>
        </div>
      </Scene>

      {/* 6 — Day / Week views */}
      <Scene t={t} index={5} pad={false}>
        <AppWindow
          t={t} start={54.2} src={shot('04-calendar-views.jpg')} imgW={1920} imgH={958}
          cam={[{ at: 54.25, x: 960, y: 479, s: 1, dur: 0.01 }, { at: 57.0, x: 1560, y: 220, s: 2.0 }]}
          cursor={[{ at: 55.0, x: 1100, y: 500 }, { at: 57.1, x: 1760, y: 140 }]}
          rings={[
            { at: 56.5, until: 57.6, x: 1255, y: 320, w: 606, h: 130 },
            { at: 57.92, x: 1614, y: 166, w: 176, h: 24 },
            { at: 58.64, x: 1614, y: 194, w: 176, h: 24 },
          ]}
          steps={[{ at: 56.48, text: "What's coming up" }, { at: 57.92, text: 'Day or Week view' }]}
        />
      </Scene>

      {/* 7 — New meeting menu */}
      <Scene t={t} index={6} pad={false}>
        <AppWindow
          t={t} start={59.6} src={shot('05-new-meeting.jpg')} imgW={1920} imgH={958}
          cam={[{ at: 59.65, x: 1560, y: 220, s: 2.0, dur: 0.01 }, { at: 60.1, x: 1620, y: 140, s: 2.6 }]}
          cursor={[{ at: 59.7, x: 1700, y: 150 }, { at: 60.0, x: 1812, y: 70, click: true }]}
          rings={[
            { at: 61.2, until: 63.0, x: 1704, y: 97, w: 166, h: 24 },
            { at: 63.12, until: 64.5, x: 1704, y: 125, w: 166, h: 24 },
            { at: 64.56, x: 1704, y: 162, w: 166, h: 24 },
          ]}
          steps={[
            { at: 60.08, text: 'New meeting' },
            { at: 61.2, text: 'Start a Google Meet' },
            { at: 63.12, text: 'Schedule a meeting' },
            { at: 64.56, text: 'Add Claude to a meeting' },
          ]}
        />
      </Scene>

      {/* 8 — Paste a Meet link */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow
          t={t} start={65.3} src={shot('06-meet-link.jpg')} imgW={1920} imgH={958}
          cam={[{ at: 65.35, x: 960, y: 479, s: 1.3, dur: 0.01 }, { at: 65.5, x: 960, y: 480, s: 2.2 }]}
          cursor={[{ at: 65.6, x: 1100, y: 560 }, { at: 66.1, x: 880, y: 512, click: true }, { at: 66.9, x: 1130, y: 512, click: true }]}
          rings={[{ at: 66.56, x: 724, y: 498, w: 330, h: 28 }]}
          steps={[{ at: 66.56, text: 'Paste the Google Meet link' }]}
        />
      </Scene>

      {/* 9 — Add Claude, after a consent check */}
      <Scene t={t} index={8} pad={false}>
        <AppWindow
          t={t} start={67.6} src={shot('07-add-claude.png')} imgW={1908} imgH={953} title="meet.google.com"
          cam={[{ at: 72.3, x: 330, y: 800, s: 2.2 }]}
          cursor={[{ at: 70.0, x: 900, y: 600 }, { at: 72.2, x: 95, y: 905 }, { at: 77.8, x: 95, y: 908, click: true }]}
          rings={[{ at: 72.88, x: 12, y: 884, w: 146, h: 48 }]}
          steps={[{ at: 69.44, text: 'Internal team meeting' }, { at: 72.56, text: 'Add Claude' }]}
        />
        <div className="kit-card kit-ui" style={{ position: 'absolute', right: 150, top: 190, width: 620, padding: '32px 36px', boxShadow: '0 30px 70px rgba(0,0,0,.2)', ...enter(t, 75.12, { y: 30, easing: BACK }) }}>
          <div style={{ fontSize: 18, letterSpacing: '.12em', fontWeight: 700, color: MUTED }}>FIRST, ASK THE ROOM</div>
          <div className="kit-h3" style={{ marginTop: 12, fontSize: 36 }}>Everyone OK with a transcript?</div>
          <div style={{ display: 'flex', gap: 26, marginTop: 26 }}>
            {[
              ['A', '#5B8DEF', 76.0],
              ['S', '#8E6CCF', 76.5],
              ['P', '#2E9E7B', 77.0],
            ].map(([l, c, at]) => (
              <div key={l as string} style={{ position: 'relative' }}>
                <Avatar letter={l as string} color={c as string} size={70} />
                <div style={{ position: 'absolute', right: -8, bottom: -6, ...enter(t, at as number, { scale: 0.3, y: 0, easing: BACK, dur: 0.4 }) }}>
                  <Check size={32} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 10 — Claude joins, Taking notes, chat message */}
      <Scene t={t} index={9} pad={false}>
        <AppWindow
          t={t} start={79.4} src={shot('08-claude-joined.png')} imgW={1895} imgH={908} title="meet.google.com"
          cam={[{ at: 79.45, x: 330, y: 760, s: 2.2, dur: 0.01 }, { at: 79.8, x: 948, y: 454, s: 1 }, { at: 81.9, x: 330, y: 790, s: 2.4 }, { at: 84.6, x: 1700, y: 600, s: 2.1 }]}
          cursor={[{ at: 88.6, x: 1500, y: 700 }, { at: 89.6, x: 1700, y: 610, click: true }]}
          rings={[
            { at: 80.2, until: 81.8, x: 640, y: 290, w: 255, h: 255 },
            { at: 83.12, until: 84.6, x: 10, y: 840, w: 160, h: 48 },
            { at: 85.4, x: 1556, y: 525, w: 290, h: 172 },
            { at: 88.32, x: 1603, y: 590, w: 235, h: 36 },
          ]}
          steps={[
            { at: 80.08, text: 'Claude joins as a participant' },
            { at: 83.12, text: 'Taking notes' },
            { at: 85.36, text: 'What Claude captures + meeting page link' },
          ]}
        />
      </Scene>

      {/* 11 — The shared meeting workspace */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow
          t={t} start={91.4} src={shot('09-meeting-page.png')} imgW={1910} imgH={911} title="claude.ai/meetings"
          cam={[{ at: 94.2, x: 330, y: 200, s: 2.2 }, { at: 98.0, x: 1000, y: 260, s: 1.7 }]}
          cursor={[{ at: 92.0, x: 900, y: 600 }, { at: 96.0, x: 40, y: 20, click: true }, { at: 96.7, x: 140, y: 20, click: true }, { at: 98.9, x: 900, y: 226 }]}
          rings={[
            { at: 96.08, until: 97.8, x: 2, y: 6, w: 188, h: 30 },
            { at: 99.2, until: 100.6, x: 805, y: 172, w: 240, h: 66 },
            { at: 100.72, x: 805, y: 270, w: 260, h: 34 },
          ]}
          steps={[
            { at: 92.4, text: 'Shared meeting workspace' },
            { at: 96.08, text: 'Chat or Transcript' },
            { at: 99.04, text: 'Agenda items' },
            { at: 100.72, text: "Claude's notes" },
          ]}
        />
        <div className="kit-card kit-ui" style={{ position: 'absolute', right: 140, top: 500, width: 600, padding: '26px 30px', boxShadow: '0 24px 60px rgba(0,0,0,.16)', ...enter(t, 101.4, { y: 30 }) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 18, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: RED, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> CLAUDE'S NOTES · LIVE
          </div>
          {['Q1 launch date moves to March 3', 'Pricing page needs one more review', 'Sam to share the draft brief'].map((l, i) => (
            <div key={l} style={{ fontSize: 24, marginTop: 12, display: 'flex', gap: 12 }}>
              <span style={{ color: LIME }}>•</span>
              {typed(t, 101.9 + i * 0.6, l, 0.6)}
            </div>
          ))}
        </div>
      </Scene>

      {/* 12 — Chat with Claude: prompt 1 */}
      <Scene t={t} index={11}>
        <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
          <div style={{ width: 600, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 103.6, { y: 14 })}>Meeting page chat</div>
            <div className="kit-h2" style={enter(t, 103.8, { dur: 0.8, y: 30 })}>
              Ask Claude <span className="kit-mark" style={markStyle(t, 104.64)}>mid‑meeting.</span>
            </div>
            <div className="kit-ui" style={{ marginTop: 40, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 20px', borderRadius: 14, border: `2px solid ${LINE}`, fontSize: 24, ...enter(t, 106.36, { y: 14 }) }}>
              <span style={{ fontSize: 26 }}>👥</span> Your team and Claude see this chat
            </div>
            <p className="kit-body" style={{ marginTop: 40, ...enter(t, 112.64, { y: 14 }) }}>
              Catch misunderstandings <span className="kit-mark" style={markStyle(t, 115.2)}>while there's still time.</span>
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 26 }}>
            <Bubble who="me" style={enter(t, 109.2, { y: 20 })}>
              {(() => {
                // Typed in, then the phrases that map to Claude's reply light up (lime marker sweep).
                const parts: [string, number | null][] = [
                  ['Summarize ', null], ["what we've agreed on so far", 110.9], ['. Distinguish ', null], ['confirmed decisions', 112.2],
                  [' from ', null], ['tentative proposals', 113.6], [', and include ', null], ['supporting quotes', 112.6], [' from the discussion.', null],
                ];
                let n = typed(t, 109.3, parts.map(([x]) => x).join(''), 2.4).length;
                return parts.map(([x, at], i) => {
                  const vis = x.slice(0, Math.max(0, n));
                  n -= x.length;
                  return at === null ? <span key={i}>{vis}</span> : (
                    <span key={i} className="kit-mark" style={{ ...markStyle(t, at), backgroundSize: `${prog(t, at, 0.7, IN_OUT) * 100}% 100%`, borderRadius: 4, fontWeight: t > at ? 600 : 400 }}>{vis}</span>
                  );
                });
              })()}
            </Bubble>
            <Bubble who="claude" style={enter(t, 111.9, { y: 20 })}>
              <div style={enter(t, 112.2, { y: 8, dur: 0.4 })}><Tag kind="ok" />Launch moves to March 3</div>
              <div style={{ fontSize: 21, color: MUTED, fontStyle: 'italic', margin: '4px 0 12px', ...enter(t, 112.6, { y: 8, dur: 0.4 }) }}>"Let's lock March 3, everyone's fine with that." (Alex)</div>
              <div style={enter(t, 113.1, { y: 8, dur: 0.4 })}><Tag kind="ok" />Sam owns the pricing page review</div>
              <div style={{ marginTop: 12, padding: '6px 10px', margin: '12px -10px 0', borderRadius: 10, background: t > 114.24 ? '#FFF4E0' : 'transparent', ...enter(t, 113.6, { y: 8, dur: 0.4 }) }}>
                <Tag kind="maybe" />Add a webinar to the launch?
              </div>
            </Bubble>
          </div>
        </div>
      </Scene>

      {/* 13 — Say "Claude," + connected apps */}
      <Scene t={t} index={12}>
        <div className="kit-label" style={enter(t, 117.0, { y: 14 })}>On internal calls</div>
        <div className="kit-h2" style={enter(t, 117.2, { dur: 0.8, y: 30 })}>
          Just say <span className="kit-mark" style={markStyle(t, 119.68)}>"Claude, …"</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 50, marginTop: 56 }}>
          <div style={{ width: 700, background: MEET_BG, borderRadius: 26, padding: 36, boxSizing: 'border-box', position: 'relative', ...enter(t, 117.6, { y: 30 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <Avatar letter="D" color="#2E7D4F" size={84} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 60 }}>
                {Array.from({ length: 18 }).map((_, i) => {
                  const speaking = t > 119.5 && t < 121.7;
                  const h = speaking ? 14 + 34 * Math.abs(Math.sin(t * 9 + i * 0.8)) : 8;
                  return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: speaking ? '#8AB4F8' : '#5F6368' }} />;
                })}
              </div>
            </div>
            <div className="kit-ui" style={{ marginTop: 30, fontSize: 32, lineHeight: 1.4, color: '#E8EAED', ...enter(t, 119.68, { y: 12 }) }}>
              "<b style={{ color: '#F6C9B6' }}>Claude</b>, {typed(t, 120.4, 'what did we decide about the launch date?', 1.2)}"
            </div>
          </div>
          <Arrow t={t} at={122.1} w={120} />
          <div style={{ flex: 1, background: MEET_BG, borderRadius: 26, padding: '28px 30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20, ...enter(t, 122.24, { x: 30, y: 0 }) }}>
            <div className="kit-ui" style={{ color: '#E8EAED', fontSize: 20, fontWeight: 700, letterSpacing: '.1em' }}>IN-CALL MESSAGES</div>
            <Bubble who="claude" dark style={enter(t, 123.28, { y: 14 })}>
              You agreed on March 3. Alex confirmed it at 10:14.
            </Bubble>
            <Bubble who="claude" dark style={enter(t, 127.76, { y: 14 })}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <FileIcon size={40} accent />
                <div>
                  <div style={{ fontWeight: 600 }}>Previous project brief</div>
                  <div style={{ fontSize: 19, color: '#9AA0A6' }}>From your connected apps</div>
                </div>
              </div>
            </Bubble>
          </div>
        </div>
      </Scene>

      {/* 14 — Build the follow-up during the call */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 132.8, { y: 14 })}>Deliverables</div>
        <div className="kit-h2" style={enter(t, 133.0, { dur: 0.8, y: 30 })}>
          Start the follow-up <span className="kit-mark" style={markStyle(t, 141.2)}>before the call ends.</span>
        </div>
        {(() => {
          const W = 1600;
          const meetEnd = 1000;
          const move = prog(t, 140.3, 1.0, IN_OUT);
          const docX = 1140 + (560 - 1140) * move;
          return (
            <div style={{ position: 'relative', width: W, height: 330, marginTop: 70 }}>
              <div style={{ position: 'absolute', left: 0, top: 120, width: meetEnd, height: 90, borderRadius: 18, background: MEET_BG, color: '#fff', display: 'flex', alignItems: 'center', padding: '0 30px', boxSizing: 'border-box', gap: 16, ...enter(t, 133.6, { x: -30, y: 0 }) }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: RED }} />
                <span className="kit-ui" style={{ fontSize: 28, fontWeight: 600 }}>Meeting</span>
              </div>
              <div className="kit-ui" style={{ position: 'absolute', left: meetEnd + 20, top: 140, fontSize: 28, color: MUTED, ...enter(t, 137.12, { y: 0 }) }}>After the call…</div>
              <div style={{ position: 'absolute', left: 0, top: 230, width: W, height: 4, background: LINE }} />
              <div style={{ position: 'absolute', left: meetEnd, top: 100, width: 3, height: 150, background: '#BDBDBD' }} />
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: docX, top: move > 0.5 ? 0 : 230 + 30, width: 380, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16, borderColor: move > 0.5 ? GREEN : LINE, background: move > 0.5 ? LIME_SOFT : '#fff', fontSize: 26, fontWeight: 600, boxShadow: '0 16px 40px rgba(0,0,0,.1)', ...enter(t, 137.4, { y: 20 }) }}>
                <FileIcon size={36} accent={move > 0.5} /> Follow-up doc
                {move > 0.9 && <span className="kit-tag" style={{ marginLeft: 'auto', fontSize: 14 }}>Now</span>}
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 15 — Prompt 2 */}
      <Scene t={t} index={14}>
        <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
          <div style={{ width: 560, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 142.4, { y: 14 })}>The prompt</div>
            <div className="kit-h2" style={enter(t, 142.6, { dur: 0.8, y: 30 })}>
              One shared <span className="kit-mark" style={markStyle(t, 145.36)}>follow-up document.</span>
            </div>
            <p className="kit-body" style={{ marginTop: 36, ...enter(t, 146.8, { y: 14 }) }}>
              Only what we <span className="kit-mark" style={markStyle(t, 148.0)}>actually agreed.</span>
            </p>
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '32px 38px', background: '#FBFBF8', fontSize: 25, lineHeight: 1.5, ...enter(t, 142.8, { x: 30, y: 0 }) }}>
            <div style={{ fontSize: 17, letterSpacing: '.12em', fontWeight: 700, color: MUTED, marginBottom: 14 }}>MESSAGE EVERYONE AND CLAUDE</div>
            <div style={enter(t, 143.0, { y: 8, dur: 0.4 })}>Create a shared document based on our discussion. Include:</div>
            {['Confirmed decisions', 'Outstanding questions', 'Action items, owners, and deadlines', 'A short follow-up email'].map((l, i) => (
              <div key={l} style={{ display: 'flex', gap: 12, marginLeft: 10, ...enter(t, 143.6 + i * 0.45, { x: -12, y: 0, dur: 0.4 }) }}>
                <span style={{ color: LIME }}>•</span> {l}
              </div>
            ))}
            <div style={{ marginTop: 14, padding: '6px 10px', margin: '14px -10px 0', borderRadius: 10, background: t > 147.04 ? LIME_SOFT : 'transparent', ...enter(t, 145.6, { y: 8, dur: 0.4 }) }}>
              Use only information confirmed during our discussion. Flag anything that still needs to be decided, and don't invent owners or deadlines.
            </div>
          </div>
        </div>
      </Scene>

      {/* 16 — Editable doc + whiteboard */}
      <Scene t={t} index={15}>
        {(() => {
          const shrink = prog(t, 154.9, 0.9, IN_OUT);
          return (
            <div style={{ position: 'relative', height: 760 }}>
              <div className="kit-label" style={{ position: 'absolute', left: 0, top: 0, ...enter(t, 149.7, { y: 14 }) }}>Built during the call</div>
              <div className="kit-card kit-ui" style={{ position: 'absolute', left: 125 * (1 - shrink), top: 90, width: 1000 - 200 * shrink, transform: `scale(${1 + 0.35 * (1 - shrink)})`, transformOrigin: 'top left', padding: '36px 44px', boxShadow: '0 24px 60px rgba(0,0,0,.1)', ...enter(t, 149.9, { y: 30 }) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="kit-h3" style={{ fontSize: 42 }}>Follow-up · Launch sync</div>
                  <span className="kit-tag" style={{ marginLeft: 'auto', fontSize: 14, ...enter(t, 150.8, { y: 0, scale: 0.6, easing: BACK }) }}>Editable</span>
                </div>
                {[
                  ['Confirmed decisions', 'Launch moves to March 3', 150.6],
                  ['Open questions', 'Webinar as part of the launch? (to decide)', 151.1],
                  ['Action items', 'Pricing page review · Sam · Friday', 151.6],
                  ['Follow-up email', 'Hi all, thanks for today. Here is what we agreed…', 152.1],
                ].map(([h, l, at]) => (
                  <div key={h as string} style={{ marginTop: 22, ...enter(t, at as number, { y: 10, dur: 0.45 }) }}>
                    <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '.08em', color: GREEN, textTransform: 'uppercase' }}>{h as string}</div>
                    <div style={{ fontSize: 26, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{typed(t, (at as number) + 0.2, l as string, 0.6)}</div>
                  </div>
                ))}
                {/* collaborators refining */}
                {[
                  ['Sam', '#8E6CCF', 600, 270, 152.3],
                  ['Priya', '#2E9E7B', 420, 400, 152.7],
                ].map(([n, c, x, y, at]) => (
                  <div key={n as string} style={{ position: 'absolute', left: (x as number) - 200 * shrink + 14 * Math.sin(t * 2 + (y as number)), top: y as number, ...enter(t, at as number, { scale: 0.5, y: 0, easing: BACK, dur: 0.4 }) }}>
                    <svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 2l15.5 9.2-6.6 1.4 3.8 7.3-2.9 1.5-3.8-7.3-4.9 4.6z" fill={c as string} /></svg>
                    <span style={{ background: c as string, color: '#fff', fontSize: 16, fontWeight: 600, padding: '2px 10px', borderRadius: 8, marginLeft: 4 }}>{n as string}</span>
                  </div>
                ))}
              </div>
              {/* whiteboard */}
              <div className="kit-card kit-ui" style={{ position: 'absolute', right: 0, top: 90, width: 860, height: 640, padding: 30, boxSizing: 'border-box', background: '#FAFAF7', backgroundImage: 'radial-gradient(#DADAD2 1.5px, transparent 1.5px)', backgroundSize: '28px 28px', boxShadow: '0 24px 60px rgba(0,0,0,.12)', ...enter(t, 155.12, { x: 60, y: 0 }) }}>
                <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '.1em', color: MUTED }}>WHITEBOARD</div>
                {[
                  ['Ideas', '#FFF1A8', 40, 80, 156.2],
                  ['Launch email', '#FFD6C9', 40, 230, 156.5],
                  ['Webinar?', '#D9ECFF', 40, 380, 156.8],
                ].map(([l, c, x, y, at]) => (
                  <div key={l as string} style={{ position: 'absolute', left: x as number, top: y as number, width: 200, height: 110, background: c as string, borderRadius: 6, boxShadow: '0 6px 14px rgba(0,0,0,.1)', padding: 16, boxSizing: 'border-box', fontSize: 24, fontWeight: 600, ...enter(t, at as number, { scale: 0.5, y: 0, easing: BACK, dur: 0.45 }) }}>
                    {l as string}
                  </div>
                ))}
                {['Week 1', 'Week 2', 'Launch'].map((l, i) => (
                  <div key={l} style={{ position: 'absolute', left: 330 + i * 170, top: 260, width: 140, padding: '14px 0', textAlign: 'center', borderRadius: 12, border: `3px solid ${GREEN}`, background: '#fff', fontSize: 22, fontWeight: 600, ...enter(t, 157.8 + i * 0.3, { y: 14, dur: 0.4 }) }}>
                    {l}
                  </div>
                ))}
                <svg width={860} height={640} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
                  <path d="M250 285 C 290 285, 300 300, 328 300" stroke={GREEN} strokeWidth={4} fill="none" strokeDasharray="200" strokeDashoffset={200 * (1 - prog(t, 157.9, 0.6))} />
                </svg>
              </div>
            </div>
          );
        })()}
      </Scene>

      {/* 17 — After the meeting */}
      <Scene t={t} index={16} pad={false}>
        <AppWindow
          t={t} start={159.2} src={shot('10-meeting-notes.png')} imgW={1521} imgH={958} width={1300} title="claude.ai/meetings"
          cam={[{ at: 164.4, x: 750, y: 770, s: 1.6 }, { at: 167.2, x: 720, y: 430, s: 1.55 }, { at: 169.3, x: 760, y: 330, s: 2.2 }]}
          rings={[
            { at: 166.44, until: 167.4, x: 412, y: 655, w: 680, h: 232 },
            { at: 168.56, until: 169.5, x: 420, y: 260, w: 600, h: 360 },
            { at: 169.6, x: 783, y: 261, w: 56, h: 20 },
            { at: 169.8, x: 771, y: 289, w: 56, h: 20 },
            { at: 170.0, x: 796, y: 317, w: 56, h: 20 },
          ]}
          steps={[
            { at: 162.72, text: 'Open the completed meeting' },
            { at: 166.44, text: 'Summary' },
            { at: 168.56, text: 'Action items checklist, with owners' },
          ]}
        />
      </Scene>

      {/* 18 — External guests */}
      <Scene t={t} index={17}>
        <div className="kit-label" style={enter(t, 171.4, { y: 14 })}>Keep in mind · 1</div>
        <div className="kit-h2" style={enter(t, 172.4, { dur: 0.8, y: 30 })}>When external guests join</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 36, marginTop: 64 }}>
          {[
            ['ok', 'Still takes notes', 'If your organization allows it', 177.32],
            ['no', 'No replies in the Meet chat', 'Claude stays quiet in the call', 180.28],
            ['ok', 'Meeting page still works', 'Your internal team keeps working with Claude', 183.28],
          ].map(([k, h, s, at]) => (
            <div key={h as string} className="kit-card" style={{ padding: '36px 36px 40px', borderColor: k === 'no' ? '#F2C4B0' : LINE, ...enter(t, at as number, { y: 40, easing: BACK }) }}>
              {k === 'ok' ? <Check size={56} /> : <Cross size={56} />}
              <div className="kit-h3" style={{ marginTop: 24, fontSize: 40 }}>{h as string}</div>
              <div className="kit-ui" style={{ fontSize: 25, color: MUTED, marginTop: 12 }}>{s as string}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 19 — What's saved */}
      <Scene t={t} index={18}>
        <div className="kit-label" style={enter(t, 186.6, { y: 14 })}>Keep in mind · 2</div>
        <div className="kit-h2" style={enter(t, 186.8, { dur: 0.8, y: 30 })}>What Claude keeps</div>
        <div style={{ display: 'flex', gap: 80, marginTop: 60, alignItems: 'flex-start' }}>
          <div className="kit-card kit-ui" style={{ width: 760, padding: '20px 36px' }}>
            {[
              ['ok', 'Transcript', 188.64],
              ['ok', 'Descriptions of shared screens', 189.68],
              ['no', 'Audio recording', 192.24],
            ].map(([k, l, at], i) => (
              <div key={l as string} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '20px 0', borderTop: i ? `2px solid ${LINE}` : 'none', fontSize: 32, fontWeight: 600, ...enter(t, at as number, { x: -20, y: 0 }) }}>
                {k === 'ok' ? <Check size={44} /> : <Cross size={44} />}
                <span style={{ color: k === 'no' ? MUTED : INK, textDecoration: k === 'no' && t > 192.6 ? 'line-through' : 'none' }}>{l as string}</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }}>
            <div className="kit-ui" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '.1em', color: MUTED, ...enter(t, 193.6, { y: 10 }) }}>ANY TIME, YOU CAN ASK IT TO</div>
            <div style={{ display: 'flex', gap: 22, marginTop: 24 }}>
              <div className="kit-pill" style={enter(t, 194.48, { scale: 0.7, y: 0, easing: BACK })}>⏸ Stop listening</div>
              <div className="kit-pill" style={enter(t, 195.6, { scale: 0.7, y: 0, easing: BACK })}>↩ Leave</div>
            </div>
          </div>
        </div>
      </Scene>

      {/* 20 — Connected apps + review */}
      <Scene t={t} index={19}>
        <div className="kit-label" style={enter(t, 197.2, { y: 14 })}>Keep in mind · 3</div>
        <div style={{ display: 'flex', gap: 80, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 197.4, { dur: 0.8, y: 30 }) }}>
              Answers can be <span className="kit-mark" style={markStyle(t, 203.52)}>seen by others.</span>
            </div>
            <div className="kit-card kit-ui" style={{ marginTop: 44, padding: '26px 30px', position: 'relative', ...enter(t, 200.16, { y: 20 }) }}>
              <Bubble who="claude">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <FileIcon size={36} accent /> Here's the Q3 budget from your drive…
                </div>
              </Bubble>
              <div style={{ display: 'flex', gap: 12, marginTop: 20, alignItems: 'center', ...enter(t, 202.4, { y: 10 }) }}>
                {['#5B8DEF', '#8E6CCF', '#2E9E7B', '#E0A030'].map((c, i) => (
                  <Avatar key={c} letter={'ASPX'[i]} color={c} size={44} />
                ))}
                <span style={{ fontSize: 22, color: '#9A5B00', fontWeight: 600, marginLeft: 8 }}>👁 Visible to participants</span>
              </div>
            </div>
          </div>
          <div style={{ width: 660, flex: 'none' }}>
            <div className="kit-h2" style={{ fontSize: 60, ...enter(t, 204.9, { dur: 0.8, y: 30 }) }}>
              <span className="kit-mark" style={markStyle(t, 205.7)}>Review</span> before you act.
            </div>
            <div className="kit-card kit-ui" style={{ marginTop: 44, padding: '22px 30px', position: 'relative', ...enter(t, 205.6, { y: 20 }) }}>
              {['Decisions', 'Action items', 'Owners and deadlines'].map((l, i) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '12px 0', fontSize: 28 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', background: t > 206.4 + i * 0.45 ? LIME : '#fff', color: '#fff', fontWeight: 800 }}>
                    {t > 206.4 + i * 0.45 ? '✓' : ''}
                  </div>
                  {l}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* 21 — Closing */}
      <Scene t={t} index={20} padStyle={{ opacity: 1 - prog(t, 219.6, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 209.2, { y: 14 })}>Claude Meetings</div>
        <div className="kit-h1" style={{ position: 'relative', color: t > 213.6 ? MUTED : INK, ...enter(t, 210.2, { dur: 0.9, y: 34 }) }}>
          <span style={{ position: 'relative' }}>
            Not just better notes.
            <span style={{ position: 'absolute', left: 0, top: '55%', height: 7, background: RED, width: `${prog(t, 213.2, 0.6, IN_OUT) * 100}%` }} />
          </span>
        </div>
        <div className="kit-h1" style={{ marginTop: 30, ...enter(t, 213.84, { dur: 0.9, y: 34 }) }}>
          Conversations into <span className="kit-mark" style={markStyle(t, 215.76)}>real work.</span>
        </div>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 44, ...enter(t, 216.92, { y: 18 }) }}>Before the meeting even ends.</p>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const ClaudeMeetings: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CLAUDE_MEETINGS_TITLE_FRAMES}>
      <TitleCardGreen label="CLAUDE" title="Claude Meetings" />
    </Sequence>
    <Sequence from={CLAUDE_MEETINGS_TITLE_FRAMES}>
      <ClaudeMeetingsBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
