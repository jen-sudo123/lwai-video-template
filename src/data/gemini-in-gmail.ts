import { Scene, VideoData } from '../scenes/types';

// Gemini in Gmail: screenshot walkthrough (app-window scenes) over the Daan eleven_v4 VO.
// Audio: audio/gemini-in-gmail.mp3 (230.7s). Word times: src/data/gemini-in-gmail.transcript.json.
// Screenshots: gemini-in-gmail/images-blur/ (outside names, emails and avatars blurred with
// scripts/blur-names.py; originals in gemini-in-gmail/images/). All screenshots are 1920x958.
//
// Every time below is ABSOLUTE VO seconds (the transcript's clock); `win` converts cues to scene-local
// seconds and scene spans to frames, so each cue is just the second of the word it names.

const FPS = 30;
const IMG = (n: string) => `gemini-in-gmail/images-blur/${n}.jpg`;
const f = (s: number) => Math.round(s * FPS);

type Cam = { at: number; x: number; y: number; s: number; dur?: number };
type Cur = { at: number; x: number; y: number; click?: boolean; dur?: number };
type Ring = { at: number; until?: number; x: number; y: number; w: number; h: number; spot?: boolean };
type Step = { at: number; text: string; badge?: string };

const win = (
  image: string,
  from: number,
  to: number,
  o: { camera?: Cam[]; cursor?: Cur[]; rings?: Ring[]; steps?: Step[]; badge?: string } = {},
): Scene => {
  const rel = <T extends { at: number; until?: number }>(a?: T[]) =>
    a?.map((k) => ({ ...k, at: +(k.at - from).toFixed(2), ...(k.until ? { until: +(k.until - from).toFixed(2) } : {}) }));
  return {
    layout: 'app-window',
    image: IMG(image),
    imageWidth: 1920,
    imageHeight: 958,
    windowTitle: 'mail.google.com',
    camera: rel(o.camera),
    cursor: rel(o.cursor),
    rings: rel(o.rings),
    steps: rel(o.steps)?.map((st) => ({ ...st, badge: st.badge ?? o.badge ?? '' })),
    durationInFrames: f(to) - f(from),
  };
};

// Reusable screen regions (screenshot pixels)
const PANEL = { x: 1500, y: 60, w: 370, h: 880 };           // Gemini side panel
const SUMMARIZE_BTN = { x: 356, y: 166, w: 190, h: 44 };     // "Summarize this email"
const OVERVIEW_THREAD = { x: 356, y: 166, w: 1100, h: 118 }; // AI Overview card in the thread
const PANEL_CAM = { x: 1685, y: 520, s: 1.55 };

export const geminiInGmail: VideoData = {
  audioSrc: 'audio/gemini-in-gmail.mp3',
  scenes: [
    // 1. Hook (0 → 8.92) "Gemini in Gmail helps you summarize..., find..., draft..., and spot..."
    { layout: 'title-card-green', title: 'Gemini in Gmail', label: 'Gemini in Google Workspace', durationInFrames: f(8.92) },

    // 2. Why (8.92 → 23.01) "Instead of rereading a twenty-message thread ... you can simply ask."
    win('09_Gmail_Full_Thread', 8.92, 23.01, {
      badge: 'WHY',
      camera: [{ at: 10.6, x: 880, y: 520, s: 1.25, dur: 2.5 }, { at: 15.3, x: 1685, y: 700, s: 1.7 }],
      rings: [{ at: 15.6, x: 1515, y: 815, w: 340, h: 85, spot: true }],
      steps: [{ at: 11.3, text: 'A long thread to reread' }, { at: 15.6, text: 'Or simply ask Gemini' }],
    }),

    // 3. Inbox (23.01 → 36.48) "look for Ask Gemini in the top-right corner. That opens the Gemini side panel"
    win('02_Gmail_Full_Ask_Gemini', 23.01, 36.48, {
      badge: 'INBOX',
      camera: [{ at: 27.6, x: 1560, y: 160, s: 2.2 }, { at: 31.4, x: PANEL_CAM.x, y: 500, s: 1.4 }],
      cursor: [{ at: 24.0, x: 1100, y: 500 }, { at: 27.8, x: 1706, y: 29, click: true }],
      rings: [{ at: 28.4, until: 31.2, x: 1686, y: 9, w: 40, h: 40 }, { at: 31.7, ...PANEL, spot: true }],
      steps: [{ at: 26.64, text: 'From your inbox' }, { at: 28.32, text: 'Ask Gemini, top right' }, { at: 31.68, text: 'The Gemini side panel' }],
    }),

    // 4. Thread (36.48 → 39.4) "From an open thread, click Summarize this email"
    win('09_Gmail_Full_Thread', 36.48, 39.4, {
      badge: 'THREAD',
      camera: [{ at: 36.48, x: 700, y: 300, s: 1.5, dur: 0.01 }],
      cursor: [{ at: 36.6, x: 900, y: 420 }, { at: 37.7, x: 450, y: 188, click: true }],
      rings: [{ at: 38.4, ...SUMMARIZE_BTN }],
      steps: [{ at: 36.7, text: 'From an open thread' }],
    }),
    // 5. (39.4 → 46.96) "...for a quick overview. For a more tailored summary, ask Gemini in the side panel."
    win('10_Gmail_Full_Quick_Summary', 39.4, 46.96, {
      badge: 'THREAD',
      camera: [{ at: 39.4, x: 700, y: 300, s: 1.5, dur: 0.01 }, { at: 43.6, x: PANEL_CAM.x, y: 700, s: 1.6 }],
      rings: [{ at: 40.9, until: 43.5, ...OVERVIEW_THREAD }, { at: 44.6, x: 1515, y: 690, w: 340, h: 205, spot: true }],
      steps: [{ at: 40.88, text: 'Summarize this email' }, { at: 44.56, text: 'Or ask for a tailored summary' }],
    }),

    // 6. Draft (46.96 → 50.8) "And from a draft, open a new email or a reply."
    win('03_Gmail_Full_Compose', 46.96, 50.8, {
      badge: 'DRAFT',
      camera: [{ at: 48.4, x: 1215, y: 620, s: 1.35 }],
      cursor: [{ at: 47.0, x: 400, y: 300 }, { at: 47.8, x: 134, y: 89, click: true }],
      steps: [{ at: 47.6, text: 'From a draft' }],
    }),
    // 7. (50.8 → 57.68) "Type your instructions in the prompt bar ... or click Help me write."
    win('04_Gmail_Full_Describe_Message', 50.8, 57.68, {
      badge: 'DRAFT',
      camera: [{ at: 50.8, x: 1215, y: 620, s: 1.35, dur: 0.01 }, { at: 51.6, x: 1200, y: 860, s: 2.0 }],
      cursor: [{ at: 50.9, x: 1250, y: 700 }, { at: 55.1, x: 1103, y: 915, click: true }],
      rings: [{ at: 52.24, until: 55.4, x: 960, y: 848, w: 490, h: 40 }, { at: 55.84, x: 1090, y: 900, w: 28, h: 30 }],
      steps: [{ at: 52.24, text: 'Prompt bar in the compose window' }, { at: 55.84, text: 'Help me write' }],
    }),

    // 8. Skills (57.68 → 75.06) "use Skills in the side panel ... type the at sign and pick the one you want"
    win('05_Gmail_Full_Skills', 57.68, 75.06, {
      badge: 'SKILLS',
      camera: [{ at: 60.2, x: 1680, y: 740, s: 2.1 }],
      cursor: [{ at: 58.0, x: 1200, y: 500 }, { at: 66.2, x: 1560, y: 836, click: true }],
      rings: [{ at: 66.8, until: 67.8, x: 1515, y: 818, w: 175, h: 36 }, { at: 67.84, x: 1526, y: 697, w: 318, h: 118, spot: true }],
      steps: [{ at: 60.56, text: 'Skills in the side panel' }, { at: 66.8, text: 'Type @ to pick a Skill' }, { at: 70.04, text: 'Reusable instructions' }],
    }),

    // 9. Search (75.06 → 90.5) "find information buried across multiple conversations ... in Gmail's search bar"
    win('06_Gmail_Full_Search_Question', 75.06, 90.5, {
      badge: 'SEARCH',
      camera: [{ at: 80.4, x: 620, y: 80, s: 2.0 }],
      rings: [{ at: 80.96, x: 300, y: 8, w: 640, h: 44 }],
      steps: [{ at: 76.16, text: 'Find information across your inbox' }, { at: 88.8, text: "Ask in Gmail's search bar" }],
    }),
    // 10. (90.5 → 94.5) "An AI Overview summarizes the answer above your results"
    win('07_Gmail_Full_AI_Overview', 90.5, 94.5, {
      badge: 'SEARCH',
      camera: [{ at: 90.5, x: 700, y: 210, s: 1.6, dur: 0.01 }],
      rings: [{ at: 91.04, x: 300, y: 165, w: 830, h: 110 }],
      steps: [{ at: 90.6, text: 'AI Overview: no date in the email, so none given' }],
    }),
    // 11. (94.5 → 96.53) "so you can check it against the original emails"
    win('08_Gmail_Full_Overview_Source', 94.5, 96.53, {
      badge: 'SEARCH',
      camera: [{ at: 94.5, x: 900, y: 210, s: 1.4, dur: 0.01 }],
      cursor: [{ at: 94.5, x: 600, y: 300, dur: 0.4 }, { at: 94.6, x: 362, y: 262, click: true, dur: 0.4 }],
      rings: [{ at: 95.0, x: 1180, y: 168, w: 286, h: 90 }],
      steps: [{ at: 94.64, text: 'Check the source email' }],
    }),

    // 12. Demo (96.53 → 102.4) "Let's see it in action. I'll open a long back-and-forth thread... and click Summarize"
    win('09_Gmail_Full_Thread', 96.53, 102.4, {
      badge: 'DEMO 1',
      camera: [{ at: 98.4, x: 880, y: 470, s: 1.2 }, { at: 100.8, x: 700, y: 300, s: 1.5 }],
      cursor: [{ at: 97.0, x: 900, y: 600 }, { at: 101.3, x: 450, y: 188, click: true }],
      rings: [{ at: 102.08, ...SUMMARIZE_BTN }],
      steps: [{ at: 97.44, text: 'A long back-and-forth thread' }],
    }),
    // 13. (102.4 → 105.36) "...for a quick overview."
    win('10_Gmail_Full_Quick_Summary', 102.4, 105.36, {
      badge: 'DEMO 1',
      camera: [{ at: 102.4, x: 700, y: 300, s: 1.5, dur: 0.01 }],
      rings: [{ at: 102.6, ...OVERVIEW_THREAD }],
      steps: [{ at: 102.5, text: 'Quick overview' }],
    }),
    // 14. (105.36 → 116.9) "But I want something I can act on. So I open the side panel and ask: Summarize this thread in a table..."
    win('11_Gmail_Full_Table_Prompt', 105.36, 116.9, {
      badge: 'DEMO 2',
      camera: [{ at: 107.6, x: 1685, y: 760, s: 2.0 }],
      rings: [{ at: 110.0, x: 1515, y: 730, w: 340, h: 165, spot: true }],
      steps: [{ at: 106.56, text: 'Something I can act on' }, { at: 110.0, text: 'Decisions, questions, owners, due dates' }],
    }),
    // 15. (116.9 → 124.4) "Flag anything that needs my response today. If an owner or deadline hasn't been specified, leave it blank."
    win('12_Gmail_Full_Table_Result', 116.9, 124.4, {
      badge: 'DEMO 2',
      camera: [{ at: 116.9, x: 1685, y: 760, s: 2.0, dur: 0.01 }, { at: 117.4, x: PANEL_CAM.x, y: 540, s: 1.55, dur: 1.2 }],
      rings: [{ at: 118.4, x: 1515, y: 280, w: 340, h: 525, spot: true }, { at: 120.8, x: 1604, y: 325, w: 88, h: 480 }],
      steps: [{ at: 117.6, text: 'An action table' }, { at: 120.8, text: 'Blanks where nothing was specified' }],
    }),

    // 16. Reply (124.4 → 138.6) "I open a reply. I can use the prompt bar, Help me write, or keep going in the side panel. I ask: Draft my reply..."
    win('13_Gmail_Full_Reply_Prompt', 124.4, 138.6, {
      badge: 'DEMO 3',
      camera: [{ at: 124.4, x: 1000, y: 700, s: 1.2, dur: 0.01 }, { at: 130.9, x: 1685, y: 780, s: 2.0 }],
      cursor: [{ at: 124.6, x: 800, y: 700 }, { at: 125.8, x: 400, y: 913, click: true }],
      rings: [{ at: 126.48, until: 130.6, x: 356, y: 895, w: 95, h: 38 }, { at: 133.4, x: 1515, y: 775, w: 340, h: 80, spot: true }],
      steps: [{ at: 125.0, text: 'Draft the reply' }, { at: 133.4, text: 'Concise, decisive, yet friendly' }],
    }),
    // 17. (138.6 → 142.46) "...flag what I can't, and propose next steps."
    win('14_Gmail_Full_Reply_Result', 138.6, 142.46, {
      badge: 'DEMO 3',
      camera: [{ at: 138.6, x: PANEL_CAM.x, y: 470, s: 1.55, dur: 0.8 }],
      rings: [{ at: 139.4, x: 1508, y: 270, w: 350, h: 470, spot: true }],
      steps: [{ at: 138.8, text: 'A draft in your tone' }],
    }),
    // 18. Refine (142.46 → 148.9) "Then I refine it. Make it more conversational... or, mention the Friday deadline."
    win('15_Gmail_Full_Tone_Prompt', 142.46, 148.9, {
      badge: 'DEMO 4',
      camera: [{ at: 142.46, x: PANEL_CAM.x, y: 470, s: 1.55, dur: 0.01 }, { at: 143.6, x: 1685, y: 760, s: 2.0 }],
      rings: [{ at: 144.64, x: 1515, y: 815, w: 340, h: 45, spot: true }],
      steps: [{ at: 143.68, text: 'Refine' }, { at: 147.04, text: 'Or: mention the Friday deadline' }],
    }),
    // 19. (148.9 → 153.81) "use the editing options to formalize, shorten, or adjust the tone."
    win('16_Gmail_Full_Tone_Result', 148.9, 153.81, {
      badge: 'DEMO 4',
      camera: [{ at: 148.9, x: PANEL_CAM.x, y: 420, s: 1.55, dur: 0.8 }],
      rings: [{ at: 149.4, x: 1508, y: 240, w: 350, h: 380, spot: true }],
      steps: [{ at: 149.0, text: 'More conversational' }, { at: 150.96, text: 'Formalize, shorten, adjust the tone' }],
    }),
    // 20. Check (153.81 → 161.2) "Before I hit send, I check that the dates, commitments, and next steps match..."
    win('14_Gmail_Full_Reply_Result', 153.81, 161.2, {
      badge: 'DEMO 5',
      camera: [{ at: 153.81, x: 1685, y: 520, s: 2.0, dur: 0.8 }],
      rings: [{ at: 156.72, x: 1535, y: 495, w: 322, h: 115, spot: true }],
      steps: [{ at: 155.0, text: 'Check before sending' }, { at: 156.72, text: 'Fill in placeholders, verify dates' }],
    }),

    // 21. Counsel (161.2 → 169.92) "Gemini is also useful when you need counsel on a tricky topic ... without paying the toggle tax"
    {
      layout: 'big-statement',
      label: 'TRICKY TOPICS',
      text: 'Get counsel inside your inbox,\nwithout the toggle tax',
      highlight: 'toggle tax',
      animation: 'fade',
      lineTimings: [f(163.44 - 161.2), f(166.84 - 161.2)],
      durationInFrames: f(169.92) - f(161.2),
    },
    // 22. (169.92 → 177.9) "Say you receive an email asking you to pay a membership fee. ... challenge Gemini first"
    win('17_Gmail_Full_Membership_Email', 169.92, 177.9, {
      badge: 'ADVICE',
      camera: [{ at: 170.0, x: 900, y: 360, s: 1.3, dur: 1.6 }],
      rings: [{ at: 172.24, x: 350, y: 275, w: 1100, h: 32 }, { at: 172.24, x: 350, y: 386, w: 1100, h: 32 }],
      steps: [{ at: 170.88, text: 'A request to pay a membership fee' }, { at: 176.2, text: 'Challenge Gemini first' }],
    }),
    // 23. (177.9 → 188.88) "Let's brainstorm. Imagine you are Chris Voss... Propose options first."
    win('18_Gmail_Full_Negotiation_Prompt', 177.9, 188.88, {
      badge: 'ADVICE',
      camera: [{ at: 177.9, x: 1685, y: 760, s: 2.0, dur: 1.0 }],
      rings: [{ at: 178.2, x: 1515, y: 752, w: 340, h: 98, spot: true }],
      steps: [{ at: 178.2, text: 'Brainstorm as a top negotiator' }, { at: 187.0, text: 'Options first, no email yet' }],
    }),
    // 24. (188.88 → 192.53) "Now you have structured advice before you draft a single word."
    win('19_Gmail_Full_Negotiation_Options', 188.88, 192.53, {
      badge: 'ADVICE',
      camera: [{ at: 188.88, x: PANEL_CAM.x, y: 460, s: 1.55, dur: 0.8 }],
      rings: [{ at: 189.76, x: 1508, y: 400, w: 350, h: 400, spot: true }],
      steps: [{ at: 189.76, text: 'Structured advice before you draft' }],
    }),

    // 25. Practical notes (192.53 → 208.45)
    {
      layout: 'label-title-body',
      label: 'BEYOND READING AND WRITING',
      title: 'More Gemini in Gmail',
      body: [
        'Organize your inbox',
        'Apply labels to emails',
        'Suggest meeting times from your Google Calendar',
        'Personalize drafts with your past emails and Drive files',
      ],
      bodyTimings: [f(195.68 - 192.53), f(197.2 - 192.53), f(198.4 - 192.53), f(203.52 - 192.53)],
      durationInFrames: f(208.45) - f(192.53),
    },

    // 26. Close (208.45 → 211.52) "And that's Gemini in Gmail."
    { layout: 'title-card-green', title: 'Gemini in Gmail', durationInFrames: f(211.52) - f(208.45) },

    // 27. Access (211.52 → 232.5) "...depend on your account type... turn on Google Workspace smart features... your administrator..."
    win('20_Gmail_Full_General_Settings', 211.52, 232.5, {
      badge: 'ACCESS',
      camera: [{ at: 219.0, x: 1000, y: 480, s: 1.5, dur: 1.6 }],
      cursor: [{ at: 219.4, x: 1100, y: 700 }, { at: 222.4, x: 765, y: 539, click: true }],
      rings: [{ at: 222.56, x: 612, y: 425, w: 1180, h: 38 }, { at: 223.12, x: 615, y: 519, w: 300, h: 40, spot: true }],
      steps: [
        { at: 212.32, text: 'Account, subscription, language, region' },
        { at: 222.16, text: 'Turn on Workspace smart features' },
        { at: 227.56, text: 'Admins may control access' },
      ],
    }),
  ],
};
