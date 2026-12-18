import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import { TitleCardGreen } from '../scenes/TitleCardGreen';
import {
  AppWindow,
  BACK,
  Check,
  Cross,
  GREEN,
  INK,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  enter,
  makeScene,
  markStyle,
  prog,
} from '../kit';

loadSerif();
loadSans();

// ChatGPT for Email (Outlook version). Same drafting + scheduling demo as ChatGPTEmail.tsx, but the
// connection section uses Outlook Email and ends at Microsoft's "Need admin approval" screen.
// Every cue is in SECONDS of the VO (audio/chatgpt-email-outlook.mp3, Daan on ElevenLabs v4, take 1),
// taken from the Scribe word timestamps in src/data/chatgpt-email-outlook.transcript.json.
// o4-admin-approval has the account email blurred. 13-schedule-task-outlook has the instruction text
// re-typeset to say "use Outlook" (the original screenshot said Gmail).
//
//  #  scene                         start    VO cue
//  1  Three ways                    0.00     "Most people start using ChatGPT for email…"
//  2  Paste the email               18.60    "I'll start with the simplest option."
//  3  Prompt + output               33.00    "Then I ask ChatGPT to summarize…"
//  4  Check the draft               59.50    "Before I use the draft…"
//  5  Plugins list                  74.80    "I open Plugins…"
//  6  Outlook Email page > Connect  79.20    "…select Outlook Email. Its page shows…"
//  7  Choose Microsoft plugins      89.30    "ChatGPT asks which Microsoft plugins…"
//  8  Need admin approval           108.50   "Then Microsoft asks me to sign in."
//  9  Talk to IT                    124.90   "So the next step is a conversation with IT."
//  10 Your actual inbox             138.10   "Once you're connected…"
//  11 Example asks                  144.30   "You can ask it to summarize a long thread…"
//  12 Scheduled > New task          159.70   "Then you can turn it into a routine."
//  13 Task instructions + repeat    165.95   "In the instructions…"
//  14 Scheduled                     195.05   "ChatGPT confirms the task is scheduled…"
//  15 Practical notes               205.20   "A few practical notes."
//  16 Closing                       236.10   "Start with recent, tightly scoped searches…"

export const CHATGPT_EMAIL_OUTLOOK_DURATION_S = 252.0;
export const CHATGPT_EMAIL_OUTLOOK_TITLE_FRAMES = 90;

const STARTS = [0, 18.6, 33.0, 59.5, 74.8, 79.2, 89.3, 108.5, 124.9, 138.1, 144.3, 159.7, 165.95, 195.05, 205.2, 236.1];
const Scene = makeScene(STARTS, 0.5);
const WIN = { imgW: 1920, imgH: 958, title: 'chatgpt.com' };

// Browser previews can inject the screenshots (data URIs) via globalThis.CHATGPT_EMAIL_SHOTS.
const shot = (n: string): string =>
  (globalThis as { CHATGPT_EMAIL_SHOTS?: Record<string, string> }).CHATGPT_EMAIL_SHOTS?.[n] ??
  staticFile(`chatgpt-email/images/${n}.jpg`);

const NumBadge: React.FC<{ n: number; on?: boolean }> = ({ n, on }) => (
  <div style={{ width: 54, height: 54, borderRadius: '50%', background: on ? LIME : LIME_SOFT, color: on ? '#fff' : INK, display: 'grid', placeItems: 'center', fontFamily: 'Public Sans', fontWeight: 700, fontSize: 28 }}>
    {n}
  </div>
);

const Body: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/chatgpt-email-outlook.mp3')} />}

      {/* 1 — Three ways */}
      <Scene t={t} index={0}>
        <div className="kit-label" style={enter(t, 0.1, { y: 14 })}>ChatGPT for Email</div>
        <div className="kit-h1" style={enter(t, 0.3, { dur: 0.9, y: 34 })}>
          From drafting to <span className="kit-mark" style={markStyle(t, 12.64)}>inbox automation.</span>
        </div>
        <div style={{ display: 'flex', gap: 34, marginTop: 80 }}>
          {[
            ['Paste an email, draft a reply', 'No connection needed', 3.28],
            ['Connect Outlook', 'Work with your inbox', 9.92],
            ['Schedule a daily review', 'Every weekday, automatically', 12.64],
          ].map(([h, s, at], i) => {
            const on = t >= 14.6 + i * 0.25;
            return (
              <div
                key={h as string}
                className="kit-card kit-ui"
                style={{ flex: 1, padding: '30px 32px', borderColor: on ? LIME : LINE, transition: 'none', ...enter(t, at as number, { y: 30, easing: BACK }) }}
              >
                <NumBadge n={i + 1} on={on} />
                <div style={{ fontSize: 34, fontWeight: 600, marginTop: 22, lineHeight: 1.2 }}>{h as string}</div>
                <div style={{ fontSize: 24, color: MUTED, marginTop: 10 }}>{s as string}</div>
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 2 — Paste the email */}
      <Scene t={t} index={1} pad={false}>
        <AppWindow
          t={t}
          start={18.6}
          src={shot('01-drafting-prompt')}
          {...WIN}
          cam={[{ at: 23.4, x: 955, y: 390, s: 1.5 }]}
          rings={[
            { at: 24.32, until: 28.55, x: 610, y: 318, w: 414, h: 28 },
            { at: 28.72, until: 30.05, x: 778, y: 396, w: 326, h: 28 },
            { at: 30.16, until: 32.45, x: 893, y: 448, w: 292, h: 28 },
          ]}
          steps={[
            { at: 21.04, text: 'Paste the email into a new chat' },
            { at: 24.32, text: 'Agenda by Friday' },
            { at: 28.72, text: 'Will it be recorded?' },
            { at: 30.16, text: 'How long is access?' },
          ]}
        />
      </Scene>

      {/* 3 — Prompt + output */}
      <Scene t={t} index={2} pad={false}>
        <AppWindow
          t={t}
          start={33.0}
          src={shot('04-drafting-summary')}
          {...WIN}
          cam={[
            { at: 33.0, dur: 0.01, x: 1100, y: 140, s: 1.8 },
            { at: 47.8, dur: 1.2, x: 985, y: 420, s: 1.15 },
          ]}
          rings={[
            { at: 34.8, until: 37.3, x: 845, y: 74, w: 385, h: 24 },
            { at: 37.44, until: 40.1, x: 845, y: 100, w: 240, h: 24 },
            { at: 40.24, until: 47.0, x: 845, y: 126, w: 505, h: 50 },
            { at: 49.2, until: 50.7, x: 600, y: 228, w: 770, h: 84 },
            { at: 50.8, until: 52.9, x: 600, y: 340, w: 770, h: 184 },
            { at: 53.04, until: 55.2, x: 600, y: 546, w: 770, h: 330 },
            { at: 55.32, x: 630, y: 402, w: 700, h: 24, spot: true },
          ]}
          steps={[
            { at: 33.52, text: 'Add your instructions' },
            { at: 41.76, text: 'Direct, calm, specific. Under 120 words' },
            { at: 47.8, text: 'Summary, risks and a draft reply' },
            { at: 54.4, text: 'Flags what isn’t confirmed yet' },
          ]}
        />
      </Scene>

      {/* 4 — Check the draft */}
      <Scene t={t} index={3} pad={false}>
        <AppWindow
          t={t}
          start={59.5}
          src={shot('05-draft-reply')}
          {...WIN}
          cam={[{ at: 59.7, x: 985, y: 470, s: 1.35 }]}
          rings={[
            { at: 61.28, until: 62.95, x: 602, y: 240, w: 768, h: 458 },
            { at: 63.12, until: 64.7, x: 618, y: 478, w: 700, h: 104 },
            { at: 64.8, until: 69.5, x: 618, y: 478, w: 412, h: 26, spot: true },
          ]}
          steps={[
            { at: 61.28, text: 'Check the facts and commitments' },
            { at: 64.8, text: 'Can you really hit Friday?' },
            { at: 67.24, text: 'Works only from the text you pasted' },
          ]}
        />
        <div
          className="kit-ui"
          style={{
            position: 'absolute',
            right: 120,
            top: 120,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: INK,
            color: '#fff',
            borderRadius: 999,
            padding: '14px 28px',
            fontSize: 28,
            fontWeight: 600,
            boxShadow: '0 16px 40px rgba(0,0,0,.2)',
            ...enter(t, 70.68, { y: 0, scale: 0.7, easing: BACK }),
          }}
        >
          <Check size={30} /> No inbox connection required
        </div>
      </Scene>

      {/* 5 — Plugins list (1268x488) */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow
          t={t}
          start={74.8}
          src={shot('o1-plugins-list')}
          imgW={1268}
          imgH={488}
          title="chatgpt.com"
          cam={[{ at: 77.9, dur: 0.9, x: 470, y: 330, s: 1.45 }]}
          cursor={[
            { at: 75.4, x: 900, y: 140 },
            { at: 78.0, x: 300, y: 420 },
            { at: 78.7, x: 345, y: 375, click: true },
          ]}
          rings={[
            { at: 76.0, until: 77.8, x: 238, y: 20, w: 100, h: 38, spot: true },
            { at: 78.64, x: 238, y: 349, w: 380, h: 52, spot: true },
          ]}
          steps={[
            { at: 76.0, text: 'Plugins' },
            { at: 78.64, text: 'Outlook Email' },
          ]}
        />
      </Scene>

      {/* 6 — Outlook Email page > Connect (1858x958) */}
      <Scene t={t} index={5} pad={false}>
        <AppWindow
          t={t}
          start={79.2}
          src={shot('o2-outlook-email-page')}
          imgW={1858}
          imgH={958}
          title="chatgpt.com"
          cam={[
            { at: 79.2, dur: 0.01, x: 929, y: 330, s: 1.25 },
            { at: 81.6, dur: 0.9, x: 925, y: 560, s: 1.6 },
            { at: 87.3, dur: 0.9, x: 1000, y: 170, s: 1.6 },
          ]}
          cursor={[
            { at: 87.6, x: 1050, y: 260 },
            { at: 88.4, x: 1234, y: 102, click: true },
          ]}
          rings={[
            { at: 79.4, until: 81.5, x: 628, y: 72, w: 260, h: 60 },
            { at: 82.16, until: 87.2, x: 556, y: 538, w: 730, h: 48, spot: true },
            { at: 88.56, x: 1178, y: 80, w: 113, h: 44, spot: true },
          ]}
          steps={[
            { at: 79.4, text: 'Outlook Email, by OpenAI' },
            { at: 82.16, text: 'Triage, summarize, pull out actions, draft' },
            { at: 88.56, text: 'Connect' },
          ]}
        />
      </Scene>

      {/* 7 — Choose Microsoft plugins (1863x901) */}
      <Scene t={t} index={6} pad={false}>
        <AppWindow
          t={t}
          start={89.3}
          src={shot('o3-choose-microsoft-plugins')}
          imgW={1863}
          imgH={901}
          title="chatgpt.com"
          cam={[{ at: 89.5, dur: 0.9, x: 904, y: 478, s: 1.5 }]}
          cursor={[
            { at: 103.0, x: 980, y: 760 },
            { at: 104.3, x: 905, y: 707, click: true },
          ]}
          rings={[
            { at: 90.0, until: 93.5, x: 780, y: 302, w: 250, h: 62 },
            { at: 93.68, until: 94.75, x: 757, y: 412, w: 300, h: 48 },
            { at: 94.8, until: 96.0, x: 757, y: 477, w: 300, h: 48 },
            { at: 96.08, until: 96.95, x: 757, y: 542, w: 300, h: 48 },
            { at: 97.04, until: 98.0, x: 757, y: 607, w: 300, h: 48 },
            { at: 98.08, until: 100.6, x: 1006, y: 413, w: 52, h: 236 },
            { at: 100.72, until: 101.7, x: 757, y: 412, w: 300, h: 48, spot: true },
            { at: 101.76, until: 104.1, x: 1010, y: 484, w: 44, h: 32 },
            { at: 101.76, until: 104.1, x: 1010, y: 549, w: 44, h: 32 },
            { at: 101.76, until: 104.1, x: 1010, y: 614, w: 44, h: 32 },
            { at: 104.24, x: 757, y: 682, w: 295, h: 52, spot: true },
          ]}
          steps={[
            { at: 90.0, text: 'Choose Microsoft plugins to connect' },
            { at: 98.08, text: 'All four are on by default' },
            { at: 100.72, text: 'Only need email? Switch the rest off' },
            { at: 104.24, text: 'Connect selected plugins' },
            { at: 106.32, text: 'You can change this later in settings' },
          ]}
        />
      </Scene>

      {/* 8 — Need admin approval (1914x894, email blurred) */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow
          t={t}
          start={108.5}
          src={shot('o4-admin-approval')}
          imgW={1914}
          imgH={894}
          title="login.microsoftonline.com"
          cam={[{ at: 108.7, dur: 0.9, x: 954, y: 436, s: 1.6 }]}
          rings={[
            { at: 113.68, until: 114.7, x: 734, y: 219, w: 440, h: 435 },
            { at: 114.8, until: 116.6, x: 772, y: 336, w: 256, h: 38, spot: true },
            { at: 116.72, until: 122.4, x: 772, y: 432, w: 362, h: 86 },
          ]}
          steps={[
            { at: 109.6, text: 'Sign in with Microsoft' },
            { at: 114.8, text: 'Need admin approval' },
            { at: 116.72, text: 'Only an admin can grant access' },
            { at: 122.52, text: 'A safeguard, not an error' },
          ]}
        />
      </Scene>

      {/* 9 — Talk to IT */}
      <Scene t={t} index={8}>
        <div className="kit-label" style={enter(t, 125.0, { y: 14 })}>On a work account</div>
        <div className="kit-h2" style={enter(t, 125.1, { dur: 0.8, y: 30 })}>
          The next step is a <span className="kit-mark" style={markStyle(t, 126.16)}>conversation with IT.</span>
        </div>
        <div style={{ display: 'flex', gap: 34, marginTop: 80 }}>
          {[
            ['Ask your admin to approve ChatGPT', 128.16],
            ['Say which plugins you need, and why', 131.36],
            ['Once approved, sign in again', 134.32],
          ].map(([h, at], i) => (
            <div key={h as string} className="kit-card kit-ui" style={{ flex: 1, padding: '30px 32px', ...enter(t, at as number, { y: 30, easing: BACK }) }}>
              <NumBadge n={i + 1} on={t >= (at as number)} />
              <div style={{ fontSize: 34, fontWeight: 600, marginTop: 22, lineHeight: 1.25 }}>{h as string}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 10 — Your actual inbox */}
      <Scene t={t} index={9}>
        <div className="kit-label" style={enter(t, 138.2, { y: 14 })}>Once you’re connected</div>
        <div className="kit-h2" style={enter(t, 138.4, { dur: 0.8, y: 30 })}>
          ChatGPT works from <span className="kit-mark" style={markStyle(t, 140.96)}>your actual inbox.</span>
        </div>
        <div style={{ display: 'flex', gap: 50, marginTop: 70, alignItems: 'stretch' }}>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '34px 38px', background: '#FAFAF8', opacity: 0.85, ...enter(t, 142.24, { y: 24 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600, color: MUTED }}>
              <Cross size={38} /> Text you paste in
            </div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 14 }}>One message at a time, copied by hand</div>
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '34px 38px', borderColor: LIME, ...enter(t, 140.96, { y: 24, easing: BACK }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600 }}>
              <Check size={38} /> Your connected inbox
            </div>
            <div style={{ fontSize: 26, color: MUTED, marginTop: 14 }}>Search, summarize and reply across threads</div>
          </div>
        </div>
      </Scene>

      {/* 11 — Example asks, from the Outlook Email page */}
      <Scene t={t} index={10} pad={false}>
        <AppWindow
          t={t}
          start={144.3}
          src={shot('o2-outlook-email-page')}
          imgW={1858}
          imgH={958}
          title="chatgpt.com"
          cam={[
            { at: 144.3, dur: 0.01, x: 925, y: 336, s: 1.85 },
            { at: 152.2, dur: 1.0, x: 900, y: 660, s: 1.7 },
          ]}
          rings={[
            { at: 145.12, until: 146.8, x: 675, y: 184, w: 500, h: 96 },
            { at: 146.88, until: 148.95, x: 675, y: 288, w: 500, h: 96 },
            { at: 149.04, until: 152.0, x: 675, y: 392, w: 500, h: 96, spot: true },
            { at: 154.32, x: 785, y: 693, w: 110, h: 24, spot: true },
          ]}
          steps={[
            { at: 145.12, text: 'Summarize a long thread' },
            { at: 146.88, text: 'Draft a reply' },
            { at: 149.04, text: 'Find the top 5 to answer today' },
            { at: 154.32, text: 'Send and organize, with permission' },
            { at: 157.84, text: 'Some actions ask for your approval first' },
          ]}
        />
      </Scene>

      {/* 12 — Scheduled > New task (ChatGPT desktop app, 2000x1000 crop) */}
      <Scene t={t} index={11} pad={false}>
        <AppWindow
          t={t}
          start={159.7}
          src={shot('12-scheduled-sidebar')}
          imgW={2000}
          imgH={1000}
          title="ChatGPT"
          cam={[{ at: 162.6, x: 420, y: 200, s: 1.9 }]}
          cursor={[
            { at: 162.9, x: 520, y: 330 },
            { at: 163.0, x: 36, y: 157, click: true, dur: 0.6 },
            { at: 164.22, x: 160, y: 97, click: true },
          ]}
          rings={[
            { at: 163.52, until: 164.9, x: 94, y: 24, w: 134, h: 34, spot: true },
            { at: 164.96, x: 96, y: 81, w: 128, h: 32, spot: true },
          ]}
          steps={[
            { at: 160.6, text: 'Turn it into a routine' },
            { at: 163.52, text: 'Scheduled' },
            { at: 164.96, text: 'New task' },
          ]}
        />
      </Scene>

      {/* 13 — Schedule a task: instructions + repeat settings (1412x708 crop) */}
      <Scene t={t} index={12} pad={false}>
        <AppWindow
          t={t}
          start={165.95}
          src={shot('13-schedule-task-outlook')}
          imgW={1412}
          imgH={708}
          title="ChatGPT"
          cam={[
            { at: 165.95, dur: 0.01, x: 620, y: 150, s: 1.6 },
            { at: 187.46, dur: 1.0, x: 620, y: 380, s: 1.3 },
          ]}
          cursor={[
            { at: 192.92, x: 760, y: 470 },
            { at: 193.8, x: 903, y: 509, click: true },
          ]}
          rings={[
            { at: 168.72, until: 172.7, x: 318, y: 112, w: 512, h: 22 },
            { at: 172.84, until: 175.1, x: 828, y: 112, w: 58, h: 22 },
            { at: 172.84, until: 175.1, x: 318, y: 132, w: 251, h: 22 },
            { at: 175.28, until: 178.4, x: 565, y: 132, w: 307, h: 22 },
            { at: 178.56, until: 183.3, x: 868, y: 132, w: 38, h: 22 },
            { at: 178.56, until: 183.3, x: 318, y: 152, w: 513, h: 22 },
            { at: 186.16, until: 187.4, x: 828, y: 152, w: 70, h: 22 },
            { at: 186.16, until: 187.4, x: 318, y: 172, w: 214, h: 22 },
            { at: 188.4, until: 188.95, x: 305, y: 244, w: 628, h: 30 },
            { at: 189.04, until: 190.0, x: 818, y: 295, w: 72, h: 24 },
            { at: 190.08, until: 192.4, x: 738, y: 343, w: 152, h: 24 },
            { at: 192.48, until: 193.5, x: 845, y: 390, w: 46, h: 24 },
            { at: 194.48, x: 865, y: 491, w: 78, h: 36, spot: true },
          ]}
          steps={[
            { at: 166.56, text: 'Write the instructions' },
            { at: 175.28, text: 'Skip newsletters and promotions' },
            { at: 178.56, text: 'Sender, subject, reason to follow up' },
            { at: 186.16, text: 'Nothing urgent? “All clear.”' },
            { at: 188.4, text: 'Repeat on weekdays' },
            { at: 190.08, text: '7:00 AM in your time zone' },
            { at: 192.48, text: 'No end date' },
            { at: 194.48, text: 'Create' },
          ]}
        />
      </Scene>

      {/* 14 — Scheduled */}
      <Scene t={t} index={13} pad={false}>
        <AppWindow
          t={t}
          start={195.05}
          src={shot('11-schedule-confirmed')}
          {...WIN}
          cam={[{ at: 195.9, x: 985, y: 340, s: 1.55 }]}
          cursor={[
            { at: 201.88, x: 1100, y: 520 },
            { at: 202.42, x: 1329, y: 423, click: true },
          ]}
          rings={[
            { at: 196.88, until: 199.6, x: 600, y: 340, w: 490, h: 24, spot: true },
            { at: 199.8, x: 602, y: 388, w: 768, h: 72 },
          ]}
          steps={[
            { at: 196.88, text: 'Your task is scheduled' },
            { at: 199.8, text: 'Weekdays at 7:00 AM' },
            { at: 203.04, text: 'Open, then Pause to stop it' },
          ]}
        />
      </Scene>

      {/* 15 — Practical notes */}
      <Scene t={t} index={14}>
        <div className="kit-label" style={enter(t, 206.05, { y: 14 })}>Practical notes</div>
        <div className="kit-h2" style={enter(t, 206.22, { dur: 0.8, y: 30 })}>
          Before you <span className="kit-mark" style={markStyle(t, 213.2)}>rely on it</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 46 }}>
          {[
            ['Plugins and tasks depend on your plan and workspace settings', 207.92],
            ['Work account? Expect to need admin approval', 213.2],
            ['Review the Microsoft access request before you connect', 216.52],
            ['Unread doesn’t always mean it needs your reply', 220.0],
            ['Check drafts: facts, recipients, commitments', 226.16],
            ['Follow your organization’s policies for work inboxes', 232.0],
          ].map(([w, at]) => (
            <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 32, ...enter(t, at as number, { x: -24, y: 0 }) }}>
              <Check size={34} /> {w as string}
            </div>
          ))}
        </div>
      </Scene>

      {/* 16 — Closing */}
      <Scene t={t} index={15} padStyle={{ opacity: 1 - prog(t, 251.1, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 237.0, { y: 14 })}>ChatGPT for Email</div>
        <div className="kit-h2" style={enter(t, 237.1, { dur: 0.9, y: 34 })}>
          Start with recent, <span className="kit-mark" style={markStyle(t, 238.36)}>tightly scoped</span> searches.
        </div>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 60, color: MUTED, ...enter(t, 241.52, { y: 18 }) }}>
          The value isn’t writing emails faster.
        </p>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 14, ...enter(t, 244.8, { y: 18 }) }}>
          It’s <span className="kit-mark" style={markStyle(t, 245.44)}>less time sorting</span> your inbox,
        </p>
        <p className="kit-body" style={{ fontSize: 44, marginTop: 6, ...enter(t, 247.52, { y: 18 }) }}>
          and more time on the conversations that <span style={{ color: GREEN, fontWeight: 600 }}>need you.</span>
        </p>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const ChatGPTEmailOutlook: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={CHATGPT_EMAIL_OUTLOOK_TITLE_FRAMES}>
      <TitleCardGreen label="CHATGPT" title="ChatGPT for Email" />
    </Sequence>
    <Sequence from={CHATGPT_EMAIL_OUTLOOK_TITLE_FRAMES}>
      <Body audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
