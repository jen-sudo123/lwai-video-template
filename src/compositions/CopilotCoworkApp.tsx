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

// Copilot Cowork: build an app with the built-in App skill (Lead with AI).
// Custom demo built with the LWAI kit (src/kit). Every cue is in SECONDS of the VO
// (audio/copilot-cowork-app.mp3, Daan on ElevenLabs v4, 211.84s of speech), taken from the Scribe word
// timestamps in src/data/copilot-cowork-app.transcript.json. A 90-frame green title card opens the video.
//
// Screenshots: copilot-cowork-app/images/NN-*.jpg, all 1920x958 (pixel coordinates below are in that space).
//
//  #  scene                                  start   VO cue
//  0  Copilot Cowork                         0.00    "Copilot Cowork is a dedicated workspace…"
//  1  Matrix -> self-assessment              15.30   "In this demo, I'll use Cowork…"
//  2  Three steps                            23.90   "I'll do it in three steps."
//  3  Step 1: brainstorm a PRD               37.60   "Step one. I brainstorm the app…"
//  4  Share the Matrix          (04)         50.30   "I share my app idea and the AI Fluency Matrix."
//  5  Copilot's questions       (03)         54.10   "Then I work through Copilot's questions…"
//  6  What this version does                 60.00   "This version uses twelve…"
//  7  Scoring note + PRD        (06)         70.60   "One note on scoring."
//  8  Step 2: switch on Cowork  (01)         83.30   "Step two. I stay in Microsoft 365 Copilot…"
//  9  App skill                 (08)         89.30   "Now I'll use the App skill…"
//  10 (replaced by spliced clip B, see SpliceB below)
//  11 The build request                      106.80  "With the PRD as the brief…"
//  12 Step 3: app loads         (10)         122.00  "Step three. Once the app loads…"
//  13 Three answer patterns     (14/15/17)   126.80  "Someone who rarely uses AI…"
//  14 Level capped              (17)         136.50  "Frequent use alone shouldn't earn…"
//  15 Change an answer          (11 -> 12)   147.20  "I also check the experience."
//  16 Review choices            (13)         151.40  "…and review my choices?"
//  17 Before edit               (15)         153.20  "And when I edit an answer…"
//  18 Scores update             (16)         155.50  "…do the scores update correctly?"
//  19 Refinement request        (18)         157.50  "For one refinement…"
//  20 Test again                (19)         167.60  "Then I test it again in preview."
//  21 Select Publish            (21)         170.40  "When I'm happy with it, I select Publish."
//  22 Published                 (22)         173.20  "People only get the latest version…"
//  23 Share with org            (23)         180.20  "If I want, I can create a link…"
//  24 Sign-in + permissions     (24)         185.30  "They'll still need to sign in…"
//  25 Organizational data                    191.60  "The app can also use organizational data…"
//  26 Closing                                199.20  "So treat this first version as a pilot."

// ── Spliced VO ──────────────────────────────────────────────────────────────
// The audio is the original take with two lines spliced in (public/audio/splice/):
//   clip A "Before you start, check your access…"  inserted at 15.25s (new prerequisites scene)
//   clip B "One thing to watch. Cowork may publish the first build automatically…"  at 109.25s,
//     replacing the original scene-10 line (old 94.6–106.3).
// All scene cues below stay on the ORIGINAL VO clock (`t`); toOld() maps the new audio time onto it,
// and the two spliced scenes run on their own clip clocks (seconds from the clip start).
const A_IN = 14.9; // audio time where the original was cut for clip A
const A_START = 15.25; // clip A first word
const A_OUT = 29.15; // original resumes (old 14.9)
const B_IN = 108.85; // original cut (old 94.6)
const B_START = 109.25; // clip B first word
const B_OUT = 119.5; // original resumes (old 106.3)
const toOld = (tv: number) => {
  if (tv < A_IN) return tv;
  if (tv < A_OUT) return A_IN;
  if (tv < B_IN) return tv - (A_OUT - A_IN);
  if (tv < B_OUT) return 94.6;
  return tv - (B_OUT - 106.3);
};

export const COPILOT_COWORK_APP_DURATION_S = 213.4 + (B_OUT - 106.3);
export const COPILOT_COWORK_APP_TITLE_FRAMES = 90;

const STARTS = [
  0, 15.3, 23.9, 37.6, 50.3, 54.1, 60.0, 70.6, 83.3, 89.3, 95.0, 106.8, 122.0, 126.8, 136.5, 147.2, 151.4, 153.2,
  155.5, 157.5, 167.6, 170.4, 173.2, 180.2, 185.3, 191.6, 199.2,
];
const Scene = makeScene(STARTS, 0.5);
const IMG_H = 958;
const URL = 'copilot.cloud.microsoft';

// Browser previews can inject the screenshots as data URIs via globalThis.COWORK_SHOTS; renders use public/.
const SHOTS: Record<string, string> = {
  '01': '01-copilot-cowork-toggle',
  '03': '03-cowork-prd-in-progress',
  '04': '04-matrix-reference',
  '06': '06-prd-ready',
  '08': '08-built-in-app-skill-active',
  '10': '10-assessment-welcome',
  '11': '11-question-progress-and-disabled-next',
  '12': '12-back-preserves-answer',
  '13': '13-review-answers',
  '14': '14-rare-use-results',
  '15': '15-effective-collaboration-results',
  '16': '16-edited-answer-recalculates-result',
  '17': '17-frequent-use-no-verification-results',
  '18': '18-dimension-explanation-refinement-request',
  '19': '19-refined-dimension-explanations-results',
  '21': '21-publishing-tested-refinement',
  '22': '22-refined-app-published',
  '23': '23-organization-sharing-options',
  '24': '24-published-app-live',
  '05': '05-official-app-skill-requirements',
};
const shot = (n: string): string =>
  (globalThis as { COWORK_SHOTS?: Record<string, string> }).COWORK_SHOTS?.[n] ??
  staticFile(`copilot-cowork-app/images/${SHOTS[n]}.jpg`);

// ── Small pieces ────────────────────────────────────────────────────────────

// Caption under a default-size AppWindow: "STEP n" tag + the latest text whose cue has passed.
const Cap: React.FC<{ t: number; step?: number; tag?: string; items: { at: number; text: string }[]; top?: number }> = ({ t, step, tag, items, top = 898 }) => {
  const cur = [...items].reverse().find((i) => t >= i.at);
  if (!cur) return null;
  const idx = items.indexOf(cur);
  return (
    <div key={idx} style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', zIndex: 5, ...enter(t, cur.at, { dur: 0.45, y: 12 }) }}>
      <div className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 26px 12px 14px', borderRadius: 999, background: '#fff', border: `2px solid ${LINE}`, fontSize: 28, fontWeight: 500 }}>
        <span style={{ background: LIME, color: '#fff', borderRadius: 999, padding: '4px 14px', fontSize: 18, fontWeight: 700, letterSpacing: '.1em' }}>{tag ?? `STEP ${step}`}</span>
        {cur.text}
      </div>
    </div>
  );
};

const Person: React.FC<{ size?: number; color?: string }> = ({ size = 40, color = MUTED }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke={color} strokeWidth="2.2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke={color} strokeWidth="2.2" />
  </svg>
);
const Shield: React.FC<{ size?: number; draw?: number }> = ({ size = 120, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M24 4 41 10v13c0 11-7.4 18.4-17 21C14.4 41.4 7 34 7 23V10z" fill={LIME_SOFT} stroke={GREEN} strokeWidth="2.5" strokeDasharray="130" strokeDashoffset={130 * (1 - draw)} />
    <path d="m16.5 24.5 5 5 10-11" stroke={GREEN} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - draw)} />
  </svg>
);
const Envelope: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <svg width="120" height="90" viewBox="0 0 60 45" fill="none">
    <rect x="4" y="6" width="52" height="34" rx="4" stroke={INK} strokeWidth="2.5" />
    <path d="m5 8 25 18L55 8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M6 42 54 3" stroke={RED} strokeWidth="4" strokeLinecap="round" strokeDasharray="62" strokeDashoffset={62 * (1 - prog(t, at, 0.45, IN_OUT))} />
  </svg>
);
const LoopIcon: React.FC<{ t: number; size?: number }> = ({ t, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ transform: `rotate(${t * 120}deg)` }}>
    <path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6" stroke={GREEN} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M18 2.5v4.2h-4.2M6 21.5v-4.2h4.2" stroke={GREEN} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LEVELS = ['Avoiding', 'Chatting', 'Collaborating', 'Integrating', 'Transforming'];

// Mini ladder like the app's own: five steps, optional highlighted level.
const Ladder: React.FC<{ t: number; at: number; w?: number; h?: number; you?: number; youAt?: number; labels?: boolean }> = ({ t, at, w = 620, h = 300, you = -1, youAt = 0, labels = true }) => {
  const bw = (w - 4 * 14) / 5;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: h + (labels ? 44 : 0) }}>
      {LEVELS.map((l, i) => {
        const p = prog(t, at + i * 0.18, 0.6, BACK);
        const on = you === i && t >= youAt;
        const bh = (h * (0.22 + i * 0.195)) * p;
        return (
          <div key={l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: bw }}>
            <div style={{ width: bw, height: bh, borderRadius: 8, background: on ? GREEN : '#F1F2EE', border: `2px solid ${on ? GREEN : '#E3E5DE'}`, position: 'relative', transition: 'none' }}>
              <span className="kit-ui" style={{ position: 'absolute', left: 10, top: 6, fontSize: 22, fontWeight: 700, color: on ? '#fff' : INK, opacity: p }}>{i}</span>
            </div>
            {labels && <div className="kit-ui" style={{ fontSize: 17, color: MUTED, opacity: p, whiteSpace: 'nowrap' }}>{l}</div>}
          </div>
        );
      })}
    </div>
  );
};

// Wireframe tile for the build-request scene.
const Tile: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({ t, at, label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, ...enter(t, at, { dur: 0.55, y: 40, scale: 0.85, easing: BACK }) }}>
    <div className="kit-card" style={{ width: 300, height: 220, padding: 18, boxShadow: t >= at && t < at + 1.2 ? `0 0 0 6px ${LIME_SOFT}` : '0 10px 30px rgba(0,0,0,.05)', borderColor: t >= at && t < at + 1.2 ? LIME : LINE, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {children}
    </div>
    <div className="kit-ui" style={{ fontSize: 24, fontWeight: 600, textAlign: 'center', width: 300 }}>{label}</div>
  </div>
);
const Bar: React.FC<{ w: number | string; h?: number; c?: string }> = ({ w, h = 12, c = '#E7E8E3' }) => <div style={{ width: w, height: h, borderRadius: 6, background: c }} />;

// Cropped piece of a screenshot (orig pixel box) shown at a given width.
const Crop: React.FC<{ n: string; x: number; y: number; w: number; h: number; width: number }> = ({ n, x, y, w, h, width }) => {
  const s = width / w;
  return (
    <div style={{ width, height: h * s, overflow: 'hidden', position: 'relative', borderRadius: 10, border: `1px solid ${LINE}` }}>
      <Img src={shot(n)} style={{ position: 'absolute', left: -x * s, top: -y * s, width: 1920 * s, height: IMG_H * s }} />
    </div>
  );
};

// ── Spliced scenes (clip clocks) ───────────────────────────────────────────

// Clip A (13.55s): "Before you start, check your access. Whether you can use Cowork depends on your
// organization. You need a Microsoft 365 Copilot license, access to Cowork, and usage-based billing turned on."
const SpliceA: React.FC<{ tl: number; op: number }> = ({ tl, op }) => {
  if (op <= 0) return null;
  const reqs = [
    { at: 6.72, h: 'Microsoft 365 Copilot license', y: 637 },
    { at: 9.76, h: 'Access to Cowork', y: 665 },
    { at: 11.44, h: 'Usage-based billing turned on', y: 694 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: '#fff', opacity: op, zIndex: 40 }}>
      <div style={{ position: 'absolute', left: 80, top: 0, bottom: 150, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="kit-label" style={enter(tl, -0.2, { y: 14 })}>Before you start</div>
        <div className="kit-h2" style={enter(tl, 0.0, { dur: 0.8, y: 30 })}>
          Check your <span className="kit-mark" style={markStyle(tl, 1.68)}>access.</span>
        </div>
        <p className="kit-body" style={{ marginTop: 26, fontSize: 32, ...enter(tl, 2.88, { y: 14 }) }}>
          Cowork availability depends on <span className="kit-mark" style={markStyle(tl, 4.96)}>your organization's settings.</span>
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 44 }}>
          {reqs.map((r) => (
            <div key={r.h} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: 600, ...enter(tl, r.at, { x: -24, y: 0 }) }}>
              <Check size={36} color={GREEN} /> {r.h}
            </div>
          ))}
        </div>
      </div>
      <AppWindow
        imgH={IMG_H}
        t={tl}
        start={-0.4}
        title="learn.microsoft.com"
        src={shot('05')}
        left={840}
        top={230}
        width={1000}
        cam={[{ at: 0.4, x: 800, y: 640, s: 2.1, dur: 1.2 }]}
        rings={reqs.map((r, i) => ({ at: r.at, until: i < 2 ? reqs[i + 1].at : undefined, x: 630, y: r.y, w: 305, h: 26, spot: true }))}
      />
    </AbsoluteFill>
  );
};

// Clip B (9.85s): "One thing to watch. Cowork may publish the first build automatically.
// So I explicitly ask it to keep the app in preview until I've tested it."
const SpliceB: React.FC<{ tl: number; op: number }> = ({ tl, op }) => {
  if (op <= 0) return null;
  const auto = tl >= 2.56 && tl < 7.92; // the risky path: build goes straight to colleagues
  const held = tl >= 7.92;
  return (
    <AbsoluteFill style={{ backgroundColor: '#fff', opacity: op, zIndex: 40 }}>
      <div className="kit-pad">
        <div className="kit-label" style={enter(tl, -0.2, { y: 14 })}>One thing to watch</div>
        <div className="kit-h2" style={enter(tl, 0.0, { dur: 0.8, y: 30 })}>
          Cowork may <span className="kit-mark" style={markStyle(tl, 2.56)}>publish the first build automatically.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 64 }}>
          <div className="kit-card kit-ui" style={{ width: 420, padding: '24px 26px', borderColor: held ? LIME : LINE, boxShadow: held ? `0 0 0 6px ${LIME_SOFT}` : '0 12px 30px rgba(0,0,0,.06)', ...enter(tl, 1.68, { y: 30 }) }}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>AI Fluency Self-Assessment</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
              {held ? (
                <span className="kit-tag" style={{ fontSize: 15, background: LIME, color: '#fff' }}>Preview</span>
              ) : auto ? (
                <span className="kit-tag" style={{ fontSize: 15, background: '#FCE3D6', color: RED }}>Publishing…</span>
              ) : (
                <span className="kit-tag" style={{ fontSize: 15, background: '#F1F2EE' }}>First build</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, color: MUTED, marginTop: 18 }}>
              {held ? <Lock size={22} color={GREEN} /> : <Person size={22} />} {held ? 'Only you, until tested' : 'Visible to people with access'}
            </div>
          </div>
          {/* the path to colleagues */}
          <div style={{ position: 'relative', width: 340, height: 60, ...enter(tl, 2.3, { y: 0 }) }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 28,
                height: 5,
                borderRadius: 3,
                background: auto ? `repeating-linear-gradient(90deg, ${RED} 0 18px, transparent 18px 28px)` : `repeating-linear-gradient(90deg, ${LINE} 0 12px, transparent 12px 22px)`,
                backgroundPosition: `${auto ? tl * 120 : 0}px 0`,
              }}
            />
            {held && (
              <div style={{ position: 'absolute', left: '50%', top: 0, marginLeft: -32, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `3px solid ${GREEN}`, display: 'grid', placeItems: 'center', ...enter(tl, 8.68, { y: 0, scale: 0.5, easing: BACK }) }}>
                <Lock size={30} />
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...enter(tl, 2.0, { y: 20 }) }}>
            <div style={{ display: 'flex', gap: 4, opacity: auto ? 1 : 0.45 }}>
              <Person size={54} color={auto ? RED : MUTED} />
              <Person size={54} color={auto ? RED : MUTED} />
              <Person size={54} color={auto ? RED : MUTED} />
            </div>
            <div className="kit-ui" style={{ fontSize: 21, color: MUTED }}>Your colleagues</div>
          </div>
        </div>
        <div className="kit-card kit-ui" style={{ marginTop: 50, width: 900, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, ...enter(tl, 5.3, { y: 20 }) }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: '#F1F2EE', display: 'grid', placeItems: 'center', color: MUTED, fontSize: 24 }}>+</div>
          <span>{typed(tl, 5.6, "Keep the app in preview until I've tested it.", 2.6)}</span>
          {tl >= 9.64 && <span style={{ marginLeft: 'auto', ...enter(tl, 9.64, { y: 0, scale: 0.6, easing: BACK }) }}><Check size={30} color={GREEN} /></span>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Body ────────────────────────────────────────────────────────────────────
const CopilotCoworkAppBody: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = frame / fps; // time in the (spliced) audio
  const t = toOld(tv); // original VO clock used by every scene cue

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>
      {audioSrc !== 'none' && <Audio src={audioSrc ?? staticFile('audio/copilot-cowork-app.mp3')} />}

      {/* 0 — Copilot Cowork */}
      <Scene t={t} index={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, ...enter(t, 0.1, { y: 14 }) }}>
          <div className="kit-label" style={{ margin: 0 }}>Microsoft 365 Copilot</div>
          <div className="kit-ui" style={{ position: 'relative', display: 'flex', background: '#F1F2EE', borderRadius: 999, padding: 5, fontSize: 22, fontWeight: 600 }}>
            <div style={{ position: 'absolute', top: 5, bottom: 5, left: 5 + 98 * prog(t, 0.7, 0.5, IN_OUT), width: 112, borderRadius: 999, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.12)' }} />
            <div style={{ position: 'relative', width: 98, textAlign: 'center', padding: '8px 0', color: t < 0.95 ? INK : MUTED }}>Chat</div>
            <div style={{ position: 'relative', width: 112, textAlign: 'center', padding: '8px 0', color: t >= 0.95 ? GREEN : MUTED }}>Cowork</div>
          </div>
        </div>
        <div className="kit-h1" style={{ marginTop: 30, ...enter(t, 0.3, { dur: 0.9, y: 34 }) }}>Copilot Cowork</div>
        <p className="kit-body" style={{ marginTop: 22, fontSize: 40, ...enter(t, 1.52, { y: 16 }) }}>
          A dedicated workspace for <span className="kit-mark" style={markStyle(t, 6.88)}>complex, multi-step tasks.</span>
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 70 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {['Plan', 'Research', 'Draft', 'Check'].map((s, i) => {
              const at = 7.84 + i * 0.4;
              const done = t >= at + 0.5;
              return (
                <React.Fragment key={s}>
                  {i > 0 && <div style={{ width: 36, height: 3, background: done ? LIME : LINE }} />}
                  <div className="kit-pill" style={{ padding: '12px 22px', fontSize: 26, borderColor: done ? LIME : LINE, background: done ? LIME_SOFT : '#fff', ...enter(t, at, { y: 0, scale: 0.7, dur: 0.45, easing: BACK }) }}>
                    {done && <Check size={26} color={GREEN} />}
                    {s}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <Arrow t={t} at={10.9} w={120} />
          <div style={{ position: 'relative', ...enter(t, 11.44, { y: 0, scale: 0.6, easing: BACK }) }}>
            <div className="kit-card kit-ui" style={{ width: 300, padding: 18, boxShadow: '0 16px 40px rgba(20,40,10,.12)' }}>
              <div style={{ display: 'flex', gap: 7, marginBottom: 14 }}>
                {['#E46B5F', '#E8BC4A', '#62BF55'].map((c) => <div key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />)}
              </div>
              <Bar w="80%" h={14} c={INK} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ height: 26, borderRadius: 8, border: `2px solid ${i === 1 && t > 12.4 ? GREEN : LINE}`, background: i === 1 && t > 12.4 ? LIME_SOFT : '#fff' }} />
                ))}
              </div>
              <div style={{ marginTop: 12, width: 80, height: 28, borderRadius: 8, background: GREEN }} />
            </div>
            <div className="kit-tag" style={{ position: 'absolute', top: -18, right: -26, fontSize: 18, background: LIME, color: '#fff', ...enter(t, 13.84, { y: 0, scale: 0.5, easing: BACK }) }}>App skill</div>
          </div>
        </div>
      </Scene>

      {/* 1 — AI Fluency Matrix -> self-assessment */}
      <Scene t={t} index={1}>
        <div className="kit-label" style={enter(t, 15.5, { y: 14 })}>The demo</div>
        <div className="kit-h2" style={enter(t, 15.7, { dur: 0.8, y: 30 })}>
          From framework to <span className="kit-mark" style={markStyle(t, 21.28)}>self-assessment.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 70 }}>
          <div style={enter(t, 18.0, { y: 20 })}>
            <div className="kit-h3" style={{ marginBottom: 26 }}>AI Fluency Matrix</div>
            <Ladder t={t} at={18.2} w={620} h={260} />
          </div>
          <Arrow t={t} at={19.6} w={150} />
          <div className="kit-card kit-ui" style={{ width: 640, padding: '28px 32px', boxShadow: '0 18px 50px rgba(20,40,10,.12)', ...enter(t, 20.88, { y: 0, scale: 0.8, easing: BACK }) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, color: MUTED }}>
              <span>Question 1 of 12</span>
              <span className="kit-tag" style={{ fontSize: 14, ...enter(t, 22.4, { y: 0, scale: 0.6, easing: BACK }) }}>For working professionals</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: '#EEF0EA', marginTop: 12 }}>
              <div style={{ height: 8, borderRadius: 4, background: GREEN, width: `${8 + 4 * prog(t, 21.4, 0.6)}%` }} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, margin: '22px 0 18px' }}>How often do you use AI tools for work tasks?</div>
            {['Several times a week', 'Never or almost never', 'Daily, across different kinds of tasks', 'A few times a month'].map((o, i) => {
              const sel = i === 2 && t >= 22.0;
              return (
                <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, padding: '11px 16px', marginTop: 9, borderRadius: 10, border: `2px solid ${sel ? GREEN : LINE}`, background: sel ? '#F3F6EF' : '#fff' }}>
                  <div style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${sel ? GREEN : '#B9BCB4'}`, display: 'grid', placeItems: 'center' }}>
                    {sel && <div style={{ width: 8, height: 8, borderRadius: 4, background: GREEN }} />}
                  </div>
                  <b>{'ABCD'[i]}</b> {o}
                </div>
              );
            })}
          </div>
        </div>
      </Scene>

      {/* 2 — Three steps */}
      <Scene t={t} index={2}>
        <div className="kit-label" style={enter(t, 24.1, { y: 14 })}>The process</div>
        <div className="kit-h2" style={enter(t, 24.3, { dur: 0.8, y: 30 })}>
          Three steps
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 70 }}>
          {[
            { at: 26.24, n: 1, title: 'Clarify the idea', sub: 'Create a PRD', subAt: 28.4, until: 30.3 },
            { at: 30.32, n: 2, title: 'Build the app', sub: 'with Copilot Cowork', subAt: 32.0, until: 33.7 },
            { at: 33.76, n: 3, title: 'Test, refine, publish', sub: '', subAt: 0, until: 99 },
          ].map((c) => {
            const on = t >= c.at && t < c.until;
            return (
              <div key={c.n} className="kit-card" style={{ flex: 1, padding: '40px 40px 44px', borderColor: on ? LIME : LINE, background: on ? '#FAFCF6' : '#fff', boxShadow: on ? `0 0 0 6px ${LIME_SOFT}` : 'none', ...enter(t, c.at, { y: 40, dur: 0.6, easing: BACK }) }}>
                <div className="kit-ui" style={{ width: 70, height: 70, borderRadius: 35, background: on ? GREEN : INK, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 700 }}>{c.n}</div>
                <div className="kit-h3" style={{ marginTop: 30, fontSize: 44 }}>{c.title}</div>
                {c.sub ? (
                  <div className="kit-ui" style={{ fontSize: 28, color: GREEN, marginTop: 12, fontWeight: 600, ...enter(t, c.subAt, { y: 10 }) }}>{c.sub}</div>
                ) : (
                  <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                    {[['Test', 34.68], ['Refine', 35.24], ['Publish', 36.08]].map(([w, at]) => (
                      <span key={w as string} className="kit-tag" style={{ fontSize: 17, ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>{w as string}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Scene>

      {/* 3 — Step 1: brainstorm a PRD */}
      <Scene t={t} index={3}>
        <div style={{ display: 'flex', gap: 80, alignItems: 'center' }}>
          <div style={{ width: 760, flex: 'none' }}>
            <div className="kit-label" style={enter(t, 37.8, { y: 14 })}>Step 1 · Clarify the idea</div>
            <div className="kit-h2" style={enter(t, 38.0, { dur: 0.8, y: 30 })}>
              Brainstorm a <span className="kit-mark" style={markStyle(t, 43.68)}>PRD</span> with Copilot
            </div>
            <p className="kit-body kit-muted" style={{ marginTop: 26, ...enter(t, 41.72, { y: 14 }) }}>Product Requirements Document: a clear brief.</p>
            <div className="kit-ui" style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 44 }}>
              <div style={{ alignSelf: 'flex-end', maxWidth: 520, padding: '14px 20px', borderRadius: 18, background: '#F1F2EE', fontSize: 24, ...enter(t, 39.12, { x: 30, y: 0 }) }}>
                Here's my app idea…
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: MUTED, ...enter(t, 40.24, { x: -30, y: 0 }) }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: GREEN }} /> Who is it for? How should scoring work?
              </div>
            </div>
          </div>
          <div className="kit-card kit-ui" style={{ flex: 1, padding: '30px 36px', boxShadow: '0 18px 50px rgba(20,40,10,.10)', ...enter(t, 44.0, { y: 40 }) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, color: MUTED, borderBottom: `2px solid ${LINE}`, paddingBottom: 16 }}>
              <span className="kit-tag" style={{ fontSize: 14 }}>MD</span> AI_Fluency_Self_Assessment_PRD.md
            </div>
            {[
              { at: 46.8, h: 'What to build', body: 'A 12-question AI fluency self-assessment' },
              { at: 47.52, h: "Who it's for", body: 'Working professionals' },
              { at: 48.64, h: 'How it should work', body: 'Answer, score, level, next steps' },
            ].map((s) => (
              <div key={s.h} style={{ marginTop: 26, ...enter(t, s.at, { x: -20, y: 0, dur: 0.5 }) }}>
                <div style={{ fontSize: 28, fontWeight: 700 }}>{s.h}</div>
                <div style={{ fontSize: 24, color: '#444', marginTop: 8, minHeight: 32 }}>{typed(t, s.at + 0.2, s.body, 0.8)}</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <Bar w={180} h={10} />
                  <Bar w={110} h={10} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 4 — Share the Matrix */}
      <Scene t={t} index={4} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={50.3}
          title="leadwithai.co"
          src={shot('04')}
          cam={[{ at: 51.6, x: 955, y: 700, s: 1.55, dur: 1.2 }]}
          rings={[{ at: 52.4, x: 489, y: 560, w: 930, h: 390, spot: true }]}
        />
        <Cap t={t} step={1} items={[{ at: 50.5, text: 'Share the app idea' }, { at: 52.24, text: 'Add the AI Fluency Matrix as reference' }]} />
      </Scene>

      {/* 5 — Copilot's questions */}
      <Scene t={t} index={5} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={54.1}
          title={URL}
          src={shot('03')}
          cam={[{ at: 54.4, x: 900, y: 330, s: 1.55, dur: 1.0 }]}
          rings={[
            { at: 54.6, until: 55.9, x: 706, y: 78, w: 544, h: 236 },
            { at: 56.0, x: 528, y: 375, w: 735, h: 210, spot: true },
          ]}
        />
        <Cap
          t={t}
          step={1}
          items={[
            { at: 54.2, text: "Work through Copilot's questions" },
            { at: 56.96, text: 'About the assessment' },
            { at: 57.68, text: 'About the scoring' },
            { at: 58.56, text: 'About the results' },
          ]}
        />
      </Scene>

      {/* 6 — What this version does */}
      <Scene t={t} index={6}>
        <div className="kit-label" style={enter(t, 60.2, { y: 14 })}>This version</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 20 }}>
          <div className="kit-card" style={{ flex: 1, padding: '44px 44px', ...enter(t, 61.0, { y: 40, easing: BACK }) }}>
            <div className="kit-ui" style={{ fontSize: 170, fontWeight: 700, lineHeight: 1, color: GREEN, fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(12 * prog(t, 61.2, 0.9, Easing.out(Easing.quad)))}
            </div>
            <div className="kit-h3" style={{ marginTop: 24 }}>behavior-based questions</div>
            <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 12, ...enter(t, 62.4, { y: 10 }) }}>About how you actually work with AI</div>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: '44px 44px', ...enter(t, 63.9, { y: 40, easing: BACK }) }}>
            <div style={{ height: 170, display: 'flex', alignItems: 'center' }}>
              <Envelope t={t} at={66.48} />
            </div>
            <div className="kit-h3" style={{ marginTop: 24 }}>Results immediately</div>
            <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 12, ...enter(t, 65.96, { y: 10 }) }}>No email asked for</div>
          </div>
          <div className="kit-card" style={{ flex: 1, padding: '44px 44px', ...enter(t, 67.7, { y: 40, easing: BACK }) }}>
            <div style={{ height: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, ...enter(t, 68.3 + i * 0.3, { x: -20, y: 0, dur: 0.4 }) }}>
                  <div className="kit-ui" style={{ width: 36, height: 36, borderRadius: 18, background: GREEN, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 20 }}>{i + 1}</div>
                  <Bar w={[240, 200, 260][i]} h={14} />
                </div>
              ))}
            </div>
            <div className="kit-h3" style={{ marginTop: 24 }}>
              <span className="kit-mark" style={markStyle(t, 68.08)}>Personalized</span> next steps
            </div>
            <div className="kit-ui" style={{ fontSize: 24, color: MUTED, marginTop: 12, ...enter(t, 69.0, { y: 10 }) }}>Based on your weakest areas</div>
          </div>
        </div>
      </Scene>

      {/* 7 — Scoring note + PRD */}
      <Scene t={t} index={7} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={70.6}
          title={URL}
          src={shot('06')}
          cam={[
            { at: 71.0, x: 1280, y: 220, s: 1.55, dur: 1.0 },
            { at: 77.2, x: 1200, y: 790, s: 1.5, dur: 1.2 },
          ]}
          rings={[
            { at: 72.32, until: 76.8, x: 696, y: 214, w: 1172, h: 48, spot: true },
            { at: 79.12, x: 696, y: 750, w: 778, h: 208, spot: true },
          ]}
        />
        <div
          className="kit-ui"
          style={{
            position: 'absolute',
            left: 1210,
            top: 520,
            zIndex: 4,
            padding: '18px 30px',
            border: `5px solid ${RED}`,
            borderRadius: 14,
            color: RED,
            fontSize: 34,
            fontWeight: 800,
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            background: 'rgba(255,255,255,.92)',
            transform: `rotate(-7deg) scale(${1.6 - 0.6 * prog(t, 74.4, 0.35, BACK)})`,
            opacity: prog(t, 74.4, 0.2) * (1 - prog(t, 77.0, 0.4)),
          }}
        >
          Not official or validated
        </div>
        <Cap
          t={t}
          step={1}
          items={[
            { at: 71.36, text: 'Scoring is inspired by the Matrix' },
            { at: 77.28, text: 'The PRD defines scoring and level calculation' },
            { at: 80.8, text: '…plus sample results for testing' },
          ]}
        />
      </Scene>

      {/* 8 — Step 2: switch on Cowork */}
      <Scene t={t} index={8} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={83.3}
          title={URL}
          src={shot('01')}
          cam={[
            { at: 83.3, x: 960, y: 530, s: 1.14, dur: 0.01 },
            { at: 86.2, x: 965, y: 560, s: 2.3, dur: 1.2 },
          ]}
          cursor={[
            { at: 84.7, x: 1250, y: 820 },
            { at: 87.3, x: 783, y: 584, click: true, dur: 0.8 },
          ]}
          rings={[{ at: 88.2, x: 752, y: 568, w: 58, h: 30, spot: true }]}
        />
        <Cap t={t} step={2} items={[{ at: 84.56, text: 'Stay in Microsoft 365 Copilot' }, { at: 87.44, text: 'Switch on Cowork' }]} />
      </Scene>

      {/* 9 — App skill */}
      <Scene t={t} index={9} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={89.3}
          title={URL}
          src={shot('08')}
          cam={[
            { at: 89.5, x: 1560, y: 230, s: 1.9, dur: 1.0 },
            { at: 91.9, x: 900, y: 560, s: 1.55, dur: 1.1 },
          ]}
          rings={[
            { at: 90.24, until: 91.8, x: 1666, y: 276, w: 64, h: 28, spot: true },
            { at: 92.5, x: 525, y: 508, w: 320, h: 185 },
          ]}
        />
        <Cap t={t} step={2} items={[{ at: 89.84, text: 'The built-in App skill' }, { at: 91.92, text: 'Reviewed PRD → interactive app' }]} />
      </Scene>

      {/* 11 — The build request */}
      <Scene t={t} index={11}>
        <div className="kit-label" style={enter(t, 107.0, { y: 14 })}>Step 2 · The build request</div>
        <div className="kit-h2" style={enter(t, 107.2, { dur: 0.8, y: 30 })}>
          With the <span className="kit-mark" style={markStyle(t, 107.9)}>PRD as the brief</span>
        </div>
        <div style={{ display: 'flex', gap: 26, marginTop: 50 }}>
          <Tile t={t} at={109.44} label="Welcome screen">
            <Bar w="45%" h={10} />
            <Bar w="85%" h={18} c={INK} />
            <Bar w="70%" h={10} />
            <div style={{ marginTop: 'auto', width: 80, height: 30, borderRadius: 8, background: GREEN }} />
          </Tile>
          <Tile t={t} at={110.64} label="Multiple-choice questions">
            <Bar w="80%" h={14} c={INK} />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: 24, borderRadius: 6, border: `2px solid ${i === 2 && t > 111.6 ? GREEN : LINE}`, background: i === 2 && t > 111.6 ? LIME_SOFT : '#fff' }} />
            ))}
          </Tile>
          <Tile t={t} at={112.56} label="Progress indicators">
            <div className="kit-ui" style={{ fontSize: 18, color: MUTED }}>Question {Math.max(1, Math.round(12 * prog(t, 112.8, 3.5, Easing.linear)))} of 12</div>
            <div style={{ height: 12, borderRadius: 6, background: '#EEF0EA' }}>
              <div style={{ height: 12, borderRadius: 6, background: GREEN, width: `${Math.max(1, Math.round(12 * prog(t, 112.8, 3.5, Easing.linear))) * (100 / 12)}%` }} />
            </div>
            <Bar w="80%" h={14} c={INK} />
            <Bar w="60%" h={10} />
          </Tile>
          <Tile t={t} at={114.24} label="Answer review">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="kit-ui" style={{ fontSize: 14, fontWeight: 700 }}>Q{i + 1}</span>
                <Bar w="60%" h={10} />
                <span className="kit-ui" style={{ marginLeft: 'auto', fontSize: 13, padding: '2px 8px', border: `1.5px solid ${LINE}`, borderRadius: 6 }}>Edit</span>
              </div>
            ))}
          </Tile>
          <Tile t={t} at={115.44} label="Immediate results">
            <div className="kit-ui" style={{ fontSize: 20, fontWeight: 700 }}>Level 2 · Collaborating</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
              <Ladder t={t} at={115.6} w={262} h={110} you={2} youAt={116.4} labels={false} />
            </div>
          </Tile>
        </div>
        <div className="kit-card kit-ui" style={{ marginTop: 44, alignSelf: 'flex-start', padding: '18px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 30, borderColor: '#E9D58A', background: '#FFF9E6', ...enter(t, 118.24, { y: 20, easing: BACK }) }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            <path d="M5 21V4M5 4h12l-2.5 4L17 12H5" stroke="#B7791F" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <b>Flag missing rules</b>
          <span style={{ color: MUTED }}>rather than</span>
          <span style={{ position: 'relative', color: MUTED }}>
            invent them
            <span style={{ position: 'absolute', left: 0, top: '55%', height: 4, background: RED, width: `${prog(t, 120.4, 0.5, IN_OUT) * 100}%` }} />
          </span>
        </div>
      </Scene>

      {/* 12 — Step 3: the app loads */}
      <Scene t={t} index={12} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={122.0}
          title={URL}
          src={shot('10')}
          cam={[{ at: 123.4, x: 1296, y: 430, s: 1.45, dur: 1.1 }]}
          rings={[{ at: 122.3, until: 123.3, x: 942, y: 15, w: 66, h: 26 }]}
          cursor={[
            { at: 124.0, x: 1500, y: 760 },
            { at: 124.6, x: 852, y: 625, click: true, dur: 0.7 },
          ]}
        />
        <Cap t={t} step={3} items={[{ at: 122.3, text: 'The app loads in preview' }, { at: 124.72, text: 'Test different answer patterns' }]} />
      </Scene>

      {/* 13 — Three answer patterns */}
      <Scene t={t} index={13}>
        <div className="kit-label" style={enter(t, 127.0, { y: 14 })}>Step 3 · Three test patterns</div>
        <div style={{ display: 'flex', gap: 34, marginTop: 20 }}>
          {[
            { at: 126.96, who: 'Rarely uses AI', n: '14', y: 158, res: 128.4, tag: 'Level 1 · Chatting', score: '8 of 36', warn: false },
            { at: 129.36, who: 'Collaborates with it effectively', n: '15', y: 158, res: 130.92, tag: 'Level 2 · Collaborating', score: '24 of 36', warn: false },
            { at: 132.04, who: 'Uses AI a lot, but skips verification', n: '17', y: 46, res: 134.8, tag: 'Capped at Chatting', score: '18 of 36', warn: true },
          ].map((p) => (
            <div key={p.n} className="kit-card kit-ui" style={{ flex: 1, padding: '30px 30px 28px', borderColor: p.warn && t >= p.res ? RED : LINE, ...enter(t, p.at, { y: 40, easing: BACK }) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 64, height: 64, borderRadius: 32, background: '#F1F2EE', display: 'grid', placeItems: 'center', flex: 'none' }}>
                  <Person size={40} color={INK} />
                </div>
                <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>{p.who}</div>
              </div>
              <div style={{ marginTop: 26, ...enter(t, p.res - 0.3, { y: 16 }) }}>
                <Crop n={p.n} x={1280} y={p.y} w={505} h={190} width={480} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, ...enter(t, p.res, { y: 0, scale: 0.7, easing: BACK }) }}>
                <span className="kit-tag" style={{ fontSize: 17, background: p.warn ? '#FCE3D6' : LIME_SOFT, color: p.warn ? RED : INK }}>{p.tag}</span>
                <span style={{ fontSize: 20, color: MUTED }}>Score {p.score}</span>
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 14 — Level capped */}
      <Scene t={t} index={14} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={136.5}
          title={URL}
          src={shot('17')}
          cam={[
            { at: 136.7, x: 1290, y: 220, s: 1.6, dur: 1.0 },
            { at: 141.0, x: 1180, y: 560, s: 1.65, dur: 1.0 },
          ]}
          rings={[
            { at: 137.3, until: 138.9, x: 1486, y: 93, w: 94, h: 107, spot: true },
            { at: 139.0, until: 141.0, x: 802, y: 255, w: 976, h: 102, spot: true },
            { at: 141.52, until: 142.35, x: 801, y: 543, w: 468, h: 32 },
            { at: 142.36, until: 143.5, x: 801, y: 593, w: 468, h: 34 },
            { at: 143.52, x: 801, y: 643, w: 468, h: 34 },
          ]}
        />
        <Cap
          t={t}
          step={3}
          items={[
            { at: 136.7, text: 'The score alone pointed to Collaborating' },
            { at: 139.0, text: 'A gate caps the level at Chatting' },
            { at: 141.52, text: 'Judgment, safety, real work' },
          ]}
        />
      </Scene>

      {/* 15 — Change an answer */}
      <Scene t={t} index={15} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={147.2}
          title={URL}
          src={shot('11')}
          cam={[{ at: 147.4, x: 1296, y: 380, s: 1.6, dur: 1.0 }]}
          rings={[{ at: 148.1, until: 149.5, x: 936, y: 142, w: 720, h: 40 }]}
          cursor={[
            { at: 148.6, x: 1500, y: 720 },
            { at: 149.7, x: 1100, y: 500, click: true, dur: 0.8 },
          ]}
        />
        <div style={{ position: 'absolute', inset: 0, opacity: prog(t, 150.5, 0.25) }}>
          <AppWindow
            imgH={IMG_H}
            t={t}
            start={140}
            title={URL}
            src={shot('12')}
            cam={[{ at: 147.4, x: 1296, y: 380, s: 1.6, dur: 1.0 }]}
            rings={[{ at: 150.6, x: 936, y: 470, w: 720, h: 58 }]}
            cursor={[{ at: 140, x: 1100, y: 500 }]}
          />
        </div>
        <Cap t={t} step={3} items={[{ at: 147.48, text: 'Check the experience' }, { at: 149.6, text: 'Go back and change an answer' }]} />
      </Scene>

      {/* 16 — Review choices */}
      <Scene t={t} index={16} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={151.4}
          title={URL}
          src={shot('13')}
          cam={[{ at: 151.4, x: 1290, y: 380, s: 1.5, dur: 0.01 }]}
          rings={[{ at: 151.6, x: 930, y: 202, w: 717, h: 78 }]}
          cursor={[
            { at: 151.7, x: 1400, y: 560 },
            { at: 152.2, x: 1598, y: 233, click: true, dur: 0.7 },
          ]}
        />
        <Cap t={t} step={3} items={[{ at: 151.52, text: 'Review my choices' }]} />
      </Scene>

      {/* 17 — Before the edit */}
      <Scene t={t} index={17} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={153.2}
          title={URL}
          src={shot('15')}
          cam={[{ at: 153.2, x: 1180, y: 400, s: 1.55, dur: 0.01 }]}
          rings={[
            { at: 153.6, x: 808, y: 322, w: 132, h: 22 },
            { at: 154.0, x: 808, y: 429, w: 468, h: 34 },
          ]}
        />
        <Cap t={t} step={3} items={[{ at: 153.24, text: 'Edit an answer' }]} />
      </Scene>

      {/* 18 — Scores update */}
      <Scene t={t} index={18} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={150}
          title={URL}
          src={shot('16')}
          cam={[{ at: 150, x: 1180, y: 400, s: 1.55, dur: 0.01 }]}
          rings={[
            { at: 150, x: 808, y: 322, w: 132, h: 22 },
            { at: 150, x: 808, y: 429, w: 468, h: 34 },
            { at: 156.3, x: 1317, y: 547, w: 466, h: 78 },
          ]}
        />
        <div
          className="kit-ui"
          style={{
            position: 'absolute',
            left: 690,
            top: 372,
            zIndex: 4,
            padding: '8px 18px',
            borderRadius: 999,
            background: GREEN,
            color: '#fff',
            fontSize: 26,
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(0,0,0,.18)',
            ...enter(t, 155.7, { y: 0, scale: 0.5, easing: BACK }),
          }}
        >
          24 → 25
        </div>
        <Cap t={t} step={3} items={[{ at: 155.6, text: 'Scores and next steps recalculate' }]} />
      </Scene>

      {/* 19 — Refinement request */}
      <Scene t={t} index={19} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={157.5}
          title={URL}
          src={shot('18')}
          cam={[{ at: 157.7, x: 980, y: 330, s: 1.75, dur: 1.0 }]}
          rings={[{ at: 158.2, x: 706, y: 192, w: 544, h: 176, spot: true }]}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center', gap: 18, zIndex: 4 }}>
          {[
            ['Questions', 164.08],
            ['Scoring', 164.64],
            ['Recommendations', 165.52],
          ].map(([w, at]) => (
            <div key={w as string} className="kit-pill" style={{ fontSize: 26, padding: '12px 24px', boxShadow: '0 10px 26px rgba(0,0,0,.12)', ...enter(t, at as number, { y: 20, scale: 0.7, easing: BACK }) }}>
              <Lock size={26} /> {w as string}
            </div>
          ))}
          <div className="kit-pill" style={{ fontSize: 26, padding: '12px 24px', background: LIME_SOFT, borderColor: LIME, ...enter(t, 166.32, { y: 20, scale: 0.7, easing: BACK }) }}>unchanged</div>
        </div>
        <Cap
          t={t}
          step={3}
          items={[
            { at: 158.04, text: 'Refine: a short explanation under each dimension score' },
            { at: 163.52, text: 'Keep everything else as it is' },
          ]}
        />
      </Scene>

      {/* 20 — Test again */}
      <Scene t={t} index={20} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={167.6}
          title={URL}
          src={shot('19')}
          cam={[{ at: 167.6, x: 1040, y: 690, s: 1.6, dur: 0.01 }]}
          rings={[{ at: 168.1, x: 801, y: 555, w: 470, h: 400, spot: true }]}
        />
        <Cap t={t} step={3} items={[{ at: 167.68, text: 'Test it again in preview' }]} />
      </Scene>

      {/* 21 — Select Publish */}
      <Scene t={t} index={21} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={170.4}
          title={URL}
          src={shot('21')}
          cam={[{ at: 170.6, x: 1500, y: 170, s: 1.8, dur: 0.9 }]}
          cursor={[
            { at: 170.8, x: 1300, y: 480 },
            { at: 171.6, x: 1790, y: 30, click: true, dur: 0.8 },
          ]}
          rings={[{ at: 172.6, x: 1522, y: 45, w: 315, h: 100 }]}
        />
        <Cap t={t} step={3} items={[{ at: 171.84, text: 'Select Publish' }]} />
      </Scene>

      {/* 22 — Published */}
      <Scene t={t} index={22} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={165}
          title={URL}
          src={shot('22')}
          cam={[{ at: 165, x: 1500, y: 170, s: 1.8, dur: 0.01 }]}
          rings={[{ at: 173.5, x: 1522, y: 45, w: 317, h: 150, spot: true }]}
        />
        <div className="kit-card kit-ui" style={{ position: 'absolute', left: 260, top: 560, zIndex: 4, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 20, fontSize: 30, fontWeight: 600, boxShadow: '0 18px 44px rgba(0,0,0,.18)', ...enter(t, 176.56, { y: 30, easing: BACK }) }}>
          <LoopIcon t={t} />
          <span>Change</span>
          <span style={{ color: MUTED }}>→</span>
          <span>Test</span>
          <span style={{ color: MUTED }}>→</span>
          <span style={{ color: GREEN }}>
            <span className="kit-mark" style={markStyle(t, 177.12)}>Publish again</span>
          </span>
        </div>
        <Cap
          t={t}
          step={3}
          items={[
            { at: 173.28, text: 'People only get the latest published version' },
            { at: 177.12, text: 'Publish again after every change' },
          ]}
        />
      </Scene>

      {/* 23 — Share with the org */}
      <Scene t={t} index={23} pad={false}>
        <AppWindow
          imgH={IMG_H}
          t={t}
          start={180.2}
          title={URL}
          src={shot('23')}
          cam={[{ at: 180.4, x: 960, y: 480, s: 1.7, dur: 1.0 }]}
          cursor={[
            { at: 180.7, x: 1250, y: 760 },
            { at: 181.0, x: 1150, y: 588, click: true, dur: 0.8 },
          ]}
          rings={[
            { at: 181.6, until: 182.6, x: 1102, y: 573, w: 104, h: 28 },
            { at: 182.64, x: 690, y: 573, w: 220, h: 28, spot: true },
          ]}
        />
        <Cap t={t} step={3} items={[{ at: 181.52, text: 'Create a link' }, { at: 182.64, text: 'Share with people in your organization' }]} />
      </Scene>

      {/* 24 — Sign-in + permissions */}
      <Scene t={t} index={24} pad={false}>
        <AppWindow imgH={IMG_H} t={t} start={185.3} title="Published app" src={shot('24')} left={80} top={250} width={980} cam={[{ at: 185.5, x: 700, y: 420, s: 1.25, dur: 1.2 }]} />
        <div style={{ position: 'absolute', left: 1140, right: 80, top: 0, bottom: 150, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="kit-label" style={enter(t, 185.44, { y: 14 })}>Shared users still need</div>
          {[
            { at: 186.24, h: 'Microsoft sign-in', sub: 'Their work account' },
            { at: 188.32, h: 'Data-source permissions', sub: "Whatever the app's data sources require" },
          ].map((r) => (
            <div key={r.h} className="kit-ui" style={{ display: 'flex', gap: 20, marginTop: 36, ...enter(t, r.at, { x: -24, y: 0 }) }}>
              <div style={{ flex: 'none', width: 56, height: 56, borderRadius: 14, background: LIME_SOFT, display: 'grid', placeItems: 'center' }}>
                <Lock size={30} />
              </div>
              <div>
                <div style={{ fontSize: 36, fontWeight: 700 }}>{r.h}</div>
                <div style={{ fontSize: 24, color: MUTED, marginTop: 6 }}>{r.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </Scene>

      {/* 25 — Organizational data */}
      <Scene t={t} index={25}>
        <div className="kit-label" style={enter(t, 191.8, { y: 14 })}>Organizational data</div>
        <div className="kit-h2" style={enter(t, 192.0, { dur: 0.8, y: 30 })}>
          Subject to <span className="kit-mark" style={markStyle(t, 196.4)}>your organization's policies.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 70, gap: 0, position: 'relative', alignSelf: 'center' }}>
          {/* shield over the middle of the flow lines */}
          <div style={{ position: 'absolute', left: 260 + 260 - 70, top: '50%', marginTop: -95, zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 140, ...enter(t, 195.36, { y: 0, scale: 0.6, easing: BACK }) }}>
            <div style={{ background: '#fff', borderRadius: 70, padding: 5 }}>
              <Shield size={130} draw={prog(t, 195.4, 1.0, IN_OUT)} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                ['Permissions', 196.4],
                ['Security policies', 196.96],
              ].map(([w, at]) => (
                <span key={w as string} className="kit-tag" style={{ fontSize: 16, whiteSpace: 'nowrap', ...enter(t, at as number, { y: 0, scale: 0.6, easing: BACK }) }}>{w as string}</span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {['Documents', 'Spreadsheets', 'Lists'].map((d, i) => (
              <div key={d} className="kit-pill" style={{ fontSize: 26, width: 260, justifyContent: 'flex-start', ...enter(t, 193.04 + i * 0.25, { x: -40, y: 0, easing: BACK }) }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="3" width="16" height="18" rx="3" stroke={GREEN} strokeWidth="2.2" />
                  <path d={i === 1 ? 'M4 9h16M4 15h16M10 3v18' : 'M8 9h8M8 13h8M8 17h5'} stroke={GREEN} strokeWidth="2" />
                </svg>
                {d}
              </div>
            ))}
          </div>
          {/* flow lines through the shield */}
          <svg width="520" height="260" viewBox="0 0 520 260" style={{ flex: 'none' }}>
            {[40, 130, 220].map((y, i) => (
              <path
                key={y}
                d={`M0 ${y} C120 ${y}, 160 130, 260 130 S 400 130, 520 130`}
                stroke={t >= 196.96 ? LIME : LINE}
                strokeWidth="4"
                fill="none"
                strokeDasharray="10 12"
                strokeDashoffset={-((t - 193) * 60) + i * 7}
                opacity={prog(t, 193.6, 0.6)}
              />
            ))}
          </svg>
          <div className="kit-card kit-ui" style={{ width: 340, padding: '26px 28px', boxShadow: '0 18px 44px rgba(20,40,10,.12)', ...enter(t, 191.92, { y: 0, scale: 0.8, easing: BACK }) }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>AI Fluency Self-Assessment</div>
            <div style={{ marginTop: 14 }}>
              <Ladder t={t} at={192.2} w={280} h={90} you={2} youAt={194} labels={false} />
            </div>
          </div>
        </div>
      </Scene>

      {/* 26 — Closing */}
      <Scene t={t} index={26} padStyle={{ opacity: 1 - prog(t, 212.4, 0.8, Easing.in(Easing.quad)) }}>
        <div className="kit-label" style={enter(t, 199.4, { y: 14 })}>Copilot Cowork</div>
        <div className="kit-h1" style={enter(t, 199.6, { dur: 0.9, y: 34 })}>
          Treat v1 as a <span className="kit-mark" style={markStyle(t, 201.44)}>pilot.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 90 }}>
          <div className="kit-pill" style={{ fontSize: 32, ...enter(t, 203.84, { y: 0, scale: 0.7, easing: BACK }) }}>Idea</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className="kit-ui" style={{ fontSize: 20, color: MUTED, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', ...enter(t, 202.48, { y: 8 }) }}>Vibe coding · fast</div>
            <Arrow t={t} at={204.3} w={190} />
          </div>
          <div className="kit-pill" style={{ fontSize: 32, borderColor: LIME, background: LIME_SOFT, ...enter(t, 204.28, { y: 0, scale: 0.7, easing: BACK }) }}>Tangible app</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className="kit-ui" style={{ fontSize: 20, color: MUTED, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', ...enter(t, 206.32, { y: 8 }) }}>Takes work</div>
            <Arrow t={t} at={206.5} w={190} dashed />
          </div>
          <div className="kit-pill" style={{ fontSize: 32, background: GREEN, color: '#fff', borderColor: GREEN, ...enter(t, 207.16, { y: 0, scale: 0.7, easing: BACK }) }}>Dependable product</div>
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 50, marginLeft: 520 }}>
          {[
            ['Clear requirements', 208.72],
            ['Testing', 210.32],
            ['Refinement', 210.92],
          ].map(([w, at]) => (
            <div key={w as string} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 30, fontWeight: 600, ...enter(t, at as number, { y: 14, easing: BACK }) }}>
              <Check size={32} color={GREEN} /> {w as string}
            </div>
          ))}
        </div>
      </Scene>

      <SpliceA tl={tv - A_START} op={prog(tv, A_IN, 0.5, IN_OUT) * (1 - prog(tv, A_OUT + 0.7, 0.4, IN_OUT))} />
      <SpliceB tl={tv - B_START} op={prog(tv, B_IN, 0.5, IN_OUT) * (1 - prog(tv, B_OUT + 0.8, 0.4, IN_OUT))} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
    </AbsoluteFill>
  );
};

// audioSrc: optional override. 'none' drops the VO (the browser preview plays it outside the player).
export const CopilotCoworkApp: React.FC<{ audioSrc?: string }> = ({ audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: '#fff' }}>
    <Sequence durationInFrames={COPILOT_COWORK_APP_TITLE_FRAMES}>
      <TitleCardGreen label="COPILOT COWORK" title="Build an App with Copilot Cowork" />
    </Sequence>
    <Sequence from={COPILOT_COWORK_APP_TITLE_FRAMES}>
      <CopilotCoworkAppBody audioSrc={audioSrc} />
    </Sequence>
  </AbsoluteFill>
);
