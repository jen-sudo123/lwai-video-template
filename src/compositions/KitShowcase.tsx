import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { LogoFooter } from '../Logo';
import {
  BeforeAfter,
  Check,
  Device,
  DocZoom,
  FileIcon,
  GREEN,
  INK,
  JourneyPath,
  KIT_CSS,
  LIME,
  LIME_SOFT,
  LINE,
  MUTED,
  Morph,
  StatBars,
  StatReveal,
  Words,
  enter,
  makeScene,
  markStyle,
  prog,
} from '../kit';
import { KIT_SHOWCASE_DURATION_S, KIT_SHOWCASE_SCENES } from './kit-showcase.timeline';

loadSerif();
loadSans();

// Kit showcase: one short scene per newer kit component (src/kit), on sample content, so a creative
// direction can be judged before it is used in a real video. Silent; t = seconds.
// Screenshots borrowed from public/chatgpt-platform-overview/images.
export { KIT_SHOWCASE_DURATION_S };

const Scene = makeScene(KIT_SHOWCASE_SCENES.map(([s]) => s), 0.5);
const shot = (n: string) => staticFile(`chatgpt-platform-overview/images/${n}-2026-12-18.jpg`);

const Label: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <div className="kit-label" style={{ position: 'absolute', left: 80, top: 70, ...enter(t, at, { y: 10 }) }}>{children}</div>
);

// Morph scene data: six task pills that scatter, line up in a grid, then fold into one card.
const PILLS = ['Collect notes', 'Pull metrics', 'Draft summary', 'Check tone', 'Add owners', 'Send update'];
const scatter: [number, number, number][] = [
  [180, 250, -8], [1280, 210, 6], [640, 620, 4], [1460, 640, -5], [300, 760, 7], [980, 330, -3],
];

export const KitShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <style>{KIT_CSS}</style>

      {/* 1 — Words */}
      <Scene t={t} index={0} pad={false}>
        <Label t={t} at={0.1}>Words · kinetic statement</Label>
        <div style={{ position: 'absolute', left: 80, top: 300 }}>
          <Words
            t={t}
            size={124}
            words={[['Not', 0.5], ['every', 0.75], ['video', 1.0], ['should', 1.3], ['look', 1.55], ['the', 1.85], ['same.', 2.05]]}
            mark={['same']}
          />
          <p className="kit-body kit-muted" style={{ marginTop: 40, ...enter(t, 3.2, { y: 14 }) }}>Each word lands on the voiceover's own timestamp.</p>
        </div>
      </Scene>

      {/* 2 — Morph */}
      <Scene t={t} index={1} pad={false}>
        <Label t={t} at={6.1}>Morph · the layout tells the story</Label>
        {PILLS.map((p, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          return (
            <Morph
              key={p}
              t={t}
              keys={[
                { at: 6, x: scatter[i][0], y: scatter[i][1], w: 380, h: 96, r: scatter[i][2], o: 0 },
                { at: 6.2 + i * 0.08, o: 1, dur: 0.4 },
                { at: 8.2, x: 340 + col * 420, y: 330 + row * 140, r: 0 },
                { at: 10.4, x: 760, y: 420, s: 0.6, o: 0, dur: 0.7 },
              ]}
            >
              <div className="kit-pill" style={{ width: '100%', height: '100%', justifyContent: 'center', fontSize: 30 }}>{p}</div>
            </Morph>
          );
        })}
        <Morph t={t} keys={[{ at: 10.5, x: 610, y: 330, w: 700, h: 300, s: 0.6, o: 0 }, { at: 10.6, s: 1, o: 1, dur: 0.7 }]}>
          <div className="kit-card" style={{ width: '100%', height: '100%', borderColor: GREEN, background: LIME_SOFT, display: 'flex', alignItems: 'center', gap: 30, padding: 40 }}>
            <FileIcon size={110} accent />
            <div>
              <div className="kit-h2" style={{ fontSize: 58 }}>One skill</div>
              <div className="kit-ui" style={{ fontSize: 26, color: GREEN, marginTop: 8 }}>Six steps, packaged once</div>
            </div>
          </div>
        </Morph>
        <div className="kit-ui" style={{ position: 'absolute', left: 80, bottom: 170, fontSize: 24, color: MUTED, ...enter(t, 8.4, { y: 8 }) }}>Scattered tasks → ordered steps → one reusable card</div>
      </Scene>

      {/* 3 — DocZoom */}
      <Scene t={t} index={2} pad={false}>
        <Label t={t} at={13.1}>DocZoom · an annotated page</Label>
        <DocZoom
          t={t}
          start={13.2}
          src={shot('01-Search')}
          imgW={1351}
          imgH={928}
          left={520}
          top={150}
          width={880}
          height={720}
          tilt={-2}
          cam={[{ at: 14.0, x: 760, y: 420, s: 1.7 }]}
          notes={[
            { at: 15.0, x: 430, y: 304, side: 'left', text: 'Dated, specific headline' },
            { at: 16.4, x: 560, y: 498, side: 'right', text: 'Every point links its source' },
            { at: 17.8, x: 440, y: 684, side: 'left', text: 'A one-line bottom line' },
          ]}
        />
      </Scene>

      {/* 4 — BeforeAfter */}
      <Scene t={t} index={3} pad={false}>
        <Label t={t} at={20.1}>BeforeAfter · split wipe</Label>
        <BeforeAfter
          t={t}
          start={20.2}
          at={22.0}
          to={0.5}
          left={80}
          top={150}
          width={1760}
          height={740}
          beforeLabel="Before"
          afterLabel="After"
          before={
            <div style={{ position: 'absolute', inset: 0, background: '#FAFAF7' }}>
              {['Can you send the numbers?', 're: re: Q4 deck', 'Where is the latest version??', 'Notes from Tuesday', 'Quick question about owners', 'FW: draft v7 FINAL'].map((m, i) => (
                <div key={m} className="kit-card kit-ui" style={{ position: 'absolute', left: 940 + (i % 2) * 330 + (i * 37) % 60, top: 120 + i * 92, padding: '14px 20px', fontSize: 24, transform: `rotate(${((i * 53) % 9) - 4}deg)`, color: '#555' }}>
                  {m}
                </div>
              ))}
            </div>
          }
          after={
            <div style={{ position: 'absolute', inset: 0, background: '#fff', padding: '110px 70px' }}>
              <div className="kit-h2" style={{ fontSize: 56 }}>Weekly update</div>
              {['Numbers: on track, +4% week on week', 'Q4 deck: final version shared', 'Owners: confirmed for all items'].map((m, i) => (
                <div key={m} className="kit-ui" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, marginTop: 26, opacity: prog(t, 22.8 + i * 0.3, 0.4) }}>
                  <Check size={34} /> {m}
                </div>
              ))}
            </div>
          }
        />
      </Scene>

      {/* 5 — JourneyPath */}
      <Scene t={t} index={4} pad={false}>
        <Label t={t} at={26.6}>JourneyPath · a route with stops</Label>
        <JourneyPath
          t={t}
          start={26.7}
          points={[[200, 640], [520, 430], [860, 610], [1200, 380], [1460, 560], [1720, 420]]}
          stops={[
            { i: 0, at: 27.2, label: 'Brief' },
            { i: 1, at: 28.2, label: 'Research', sub: 'Web + files' },
            { i: 2, at: 29.2, label: 'Draft' },
            { i: 3, at: 30.2, label: 'Review', sub: 'You approve' },
            { i: 5, at: 31.4, label: 'Ship' },
          ]}
        />
      </Scene>

      {/* 6 — Device */}
      <Scene t={t} index={5} pad={false}>
        <Label t={t} at={33.1}>Device · phone and laptop</Label>
        <Device t={t} start={33.2} kind="laptop" left={190} top={230} size={920} src={shot('09-Complex-task-spreadsheet-official-demo')} imgW={1363} imgH={936} scroll={[{ at: 35.2, y: 260 }]} tilt={-3} />
        <Device t={t} start={33.8} kind="phone" left={1360} top={150} size={720} tilt={4}>
          <div className="kit-ui" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
            <div style={{ width: 150, height: 150, borderRadius: '50%', background: LIME, opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 2.4)), transform: `scale(${0.9 + 0.1 * Math.abs(Math.sin(t * 2.4))})` }} />
            <div style={{ fontSize: 24, color: MUTED }}>Listening…</div>
            <div style={{ display: 'flex', gap: 14 }}>
              {['Video', 'Share screen'].map((b) => (
                <div key={b} style={{ padding: '10px 18px', borderRadius: 999, border: `2px solid ${LINE}`, fontSize: 18, fontWeight: 600 }}>{b}</div>
              ))}
            </div>
          </div>
        </Device>
      </Scene>

      {/* 7 — StatReveal + StatBars */}
      <Scene t={t} index={6} pad={false}>
        <Label t={t} at={39.6}>StatReveal + StatBars · sample numbers</Label>
        <div style={{ position: 'absolute', left: 80, top: 230 }}>
          <StatReveal t={t} at={40.0} value={5.3} decimals={1} suffix="h" label="saved per week on status reporting" source="Sample figure for the showcase" size={230} />
        </div>
        <div style={{ position: 'absolute', left: 860, top: 330 }}>
          <StatBars
            t={t}
            at={41.6}
            width={700}
            rows={[
              { label: 'Before', value: 360, text: '6 hours' },
              { label: 'After', value: 40, text: '40 minutes', accent: true },
            ]}
          />
          <div className="kit-ui" style={{ fontSize: 24, marginTop: 30, color: INK, ...enter(t, 43.2, { y: 8 }) }}>
            Weekly update, <span className="kit-mark" style={markStyle(t, 43.4)}>start to send</span>
          </div>
        </div>
      </Scene>

      <div style={{ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' }}>
        <LogoFooter />
      </div>
      <div style={{ position: 'absolute', right: 80, bottom: 70, width: 160, height: 6, background: LINE, borderRadius: 3, zIndex: 60 }}>
        <div style={{ height: '100%', width: `${(t / KIT_SHOWCASE_DURATION_S) * 100}%`, background: LIME, borderRadius: 3 }} />
      </div>
    </AbsoluteFill>
  );
};
