import { VideoData } from '../scenes/types';

// Notebooks in Gemini (build "Larry", a weekly leadership-update notebook) — tutorial / demo video
// Audio: audio/gemini-notebooks.mp3 (ElevenLabs v4, Daan), NOT padded: the title card plays over the VO
//        opening, audioStartFrame = 0, so comp_frame = round(t * 30) with t from gemini-notebooks.transcript.json.
// Screenshots: gemini-notebooks/images/*.jpg, 2880x1556 (Drive folder 1ne2xq-87etaJZMyWkPVGFY2ZfodFlX5c).
//   08-next-week-clean.jpg = 08-next-week.jpg with a download toast (top-right) patched out from 07.
// app-window times are seconds from the scene start; x/y/w/h are screenshot pixels (rings: top-left + size).
// No kit cursor: the screenshots already show the recording's cursor.
//
//  #  scene                                  | start (s) | dur (f)
//  ---------------------------------------------------------------
//  1  title card (over VO opening)           |    0.00   |    90
//  2  what a notebook is                     |    3.00   |   306
//  3  two similar names                      |   13.20   |   587
//  4  syncs between the two apps             |   32.77   |   228
//  5  same sources as the task changes       |   40.37   |   415
//  6  meet Larry                             |   54.21   |   185
//  7  facts change, format stays             |   60.37   |   261
//  8  01 create notebook                     |   69.08   |   609
//  9  02 click Add sources                   |   89.36   |    73
// 10  03 source options                      |   91.80   |   236
// 11  04 two sources                         |   99.65   |   333
// 12  05 three-dot menu / Notebook settings  |  110.77   |   305
// 13  06 instructions                        |  120.93   |   608
// 14  07 draft + check the Friday decision   |  141.20   |   788
// 15  08 the following week                  |  167.48   |   660
// 16  set up once, reuse                     |  189.45   |   202
// 17  02 Gemini Notebook link                |  196.21   |   227
// 18  09 Gemini Notebook app                 |  203.78   |   456
// 19  practical notes card                   |  218.96   |    81
// 20  note 1 sources organized               |  221.68   |   457
// 21  note 2 sharing limits                  |  236.90   |   419
// 22  note 3 what you upload                 |  250.85   |   349
//                                      total  7875 (VO ends 260.6s)

const IMG = 'gemini-notebooks/images/';
const W = 2880;
const H = 1556;
const GEMINI = 'gemini.google.com';

export const geminiNotebooks: VideoData = {
  audioSrc: 'audio/gemini-notebooks.mp3',
  audioStartFrame: 0,
  scenes: [
    // 1 — 0.00
    {
      layout: 'title-card-green',
      title: 'Notebooks in Gemini',
      label: 'GOOGLE GEMINI',
      durationInFrames: 90,
    },

    // 2 — 3.00 · "chats" 5.96 / "reference files" 6.84 / "instructions" 8.20
    {
      layout: 'label-title-body',
      label: 'NOTEBOOKS IN GEMINI',
      title: 'A dedicated workspace\nfor work you come back to',
      body: ['Your chats', 'Your reference files', 'Your instructions'],
      bodyTimings: [89, 115, 156],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['chat-bubble-left-right', 'pencil', 'sliders'],
      durationInFrames: 306,
    },

    // 3 — 13.20 · "Notebooks in Gemini" 16.24 / "Gemini Notebook" 24.40
    {
      layout: 'label-title-body',
      label: 'TWO SIMILAR NAMES',
      title: 'Same notebook,\ntwo places to use it',
      body: [
        'Notebooks in Gemini: inside the Gemini app, chat with your sources and use Gemini\'s other tools',
        'Gemini Notebook, formerly NotebookLM: the standalone app for exploring sources and Audio Overviews',
      ],
      bodyTimings: [91, 336],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['sparkles', 'lightbulb'],
      durationInFrames: 587,
    },

    // 4 — 32.77 · "start working in Gemini" 37.20 / "later in Gemini Notebook" 38.96
    {
      layout: 'label-title-body',
      label: 'IN SYNC',
      title: 'One notebook,\nsynced across both apps',
      body: ['Start working in Gemini', 'Pick it up later in Gemini Notebook'],
      bodyTimings: [133, 186],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['compare', 'clock'],
      durationInFrames: 228,
    },

    // 5 — 40.37 · "draft an update" 48.96 / "talking points" 50.24 / "next week" 52.72
    {
      layout: 'label-title-body',
      label: 'WHY IT STANDS OUT',
      title: 'Same sources and instructions,\nas the task changes',
      body: ['Draft an update', 'Turn it into talking points', 'Come back next week with fresh notes'],
      bodyTimings: [258, 296, 370],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['pencil', 'chat-bubble-left-right', 'clock'],
      durationInFrames: 415,
    },

    // 6 — 54.21 · "building Larry" 56.72
    {
      layout: 'title-card-green',
      label: 'THE DEMO',
      title: 'Meet Larry',
      subtitle: 'A reusable assistant for weekly leadership updates',
      durationInFrames: 185,
    },

    // 7 — 60.37 · "facts change" 65.28 / "audience and the format" 66.68
    {
      layout: 'label-title-body',
      label: 'THE WEEKLY JOB',
      title: 'A short update\nfor the leadership team',
      body: ['The facts change every week', 'The audience and format stay the same'],
      bodyTimings: [147, 189],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['trending', 'check'],
      durationInFrames: 261,
    },

    // 8 — 69.08 · Notebooks 70.00 / New notebook 72.80 / name it Larry 74.64 / Organize your ideas 80.00 /
    //            Create notebook 87.52
    {
      layout: 'app-window',
      image: IMG + '01-create-notebook.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [
        { at: 0.5, x: 420, y: 640, s: 2.0 },
        { at: 5.0, x: 1680, y: 690, s: 1.8 },
        { at: 9.8, x: 1500, y: 860, s: 1.7 },
        { at: 17.4, x: 1900, y: 700, s: 1.8 },
      ],
      rings: [
        { at: 3.72, until: 5.4, x: 18, y: 592, w: 540, h: 64, spot: true },
        { at: 5.56, until: 9.8, x: 1010, y: 620, w: 1270, h: 110 },
        { at: 10.92, until: 17.4, x: 1020, y: 806, w: 380, h: 274, spot: true },
        { at: 18.44, x: 2284, y: 636, w: 74, h: 74, spot: true },
      ],
      steps: [
        { at: 0.9, text: 'Notebooks in the sidebar' },
        { at: 3.72, text: 'New notebook' },
        { at: 5.56, text: 'Name it: Larry, The Weekly Leadership Update' },
        { at: 10.92, text: 'Keep "Organize your ideas" selected' },
        { at: 18.44, text: 'Create notebook' },
      ],
      durationInFrames: 609,
    },

    // 9 — 89.36 · "Add sources" 90.56
    {
      layout: 'app-window',
      image: IMG + '02-larry-workspace.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [{ at: 0.1, x: 1700, y: 620, s: 1.6, dur: 0.8 }],
      rings: [{ at: 1.0, x: 2206, y: 568, w: 228, h: 84, spot: true }],
      steps: [{ at: 0.6, text: 'Add sources' }],
      durationInFrames: 73,
    },

    // 10 — 91.80 · upload 92.64 / Google Drive 95.60 / websites 97.12 / paste text 98.40
    {
      layout: 'app-window',
      image: IMG + '03-add-sources.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [{ at: 0.0, x: 1440, y: 700, s: 1.7, dur: 0.01 }, { at: 0.3, x: 1100, y: 640, s: 1.9 }],
      rings: [
        { at: 0.84, until: 3.6, x: 600, y: 422, w: 350, h: 112 },
        { at: 3.8, until: 5.2, x: 600, y: 550, w: 350, h: 112 },
        { at: 5.32, until: 6.5, x: 600, y: 678, w: 350, h: 112 },
        { at: 6.6, x: 600, y: 806, w: 350, h: 112 },
      ],
      steps: [
        { at: 0.84, text: 'Upload files' },
        { at: 3.8, text: 'Add from Drive' },
        { at: 5.32, text: 'Add websites' },
        { at: 6.6, text: 'Copied text' },
      ],
      durationInFrames: 236,
    },

    // 11 — 99.65 · two files 102.00 / "Last week's update" 103.28 / "This week's team notes" 107.76
    {
      layout: 'app-window',
      image: IMG + '04-two-sources.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [{ at: 0.0, x: 1100, y: 640, s: 1.9, dur: 0.01 }, { at: 1.6, x: 1240, y: 540, s: 2.1 }],
      rings: [
        { at: 3.63, until: 7.9, x: 1000, y: 422, w: 220, h: 224, spot: true },
        { at: 8.11, x: 1256, y: 422, w: 224, h: 224, spot: true },
      ],
      steps: [
        { at: 2.35, text: 'Upload two files' },
        { at: 3.63, text: "Last week's update: tone and detail" },
        { at: 8.11, text: "This week's team notes: the facts" },
      ],
      durationInFrames: 333,
    },

    // 12 — 110.77 · three-dot menu 112.56 / Notebook settings 115.60
    {
      layout: 'app-window',
      image: IMG + '05-notebook-menu.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [{ at: 0.4, x: 2500, y: 260, s: 2.0 }],
      rings: [
        { at: 1.79, until: 4.6, x: 2770, y: 32, w: 64, h: 64, spot: true },
        { at: 4.83, x: 2456, y: 134, w: 364, h: 66, spot: true },
      ],
      steps: [
        { at: 1.79, text: 'Three-dot menu, top right' },
        { at: 4.83, text: 'Notebook settings' },
      ],
      durationInFrames: 305,
    },

    // 13 — 120.93 · "under 200 words" 124.04 / sections 125.92 / style reference 132.48 / current facts 134.00 /
    //             flag 136.32 / Save 139.92
    {
      layout: 'app-window',
      image: IMG + '06-instructions.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [
        { at: 0.2, x: 1440, y: 780, s: 1.6 },
        { at: 1.4, x: 1440, y: 906, s: 2.3 },
        { at: 17.9, x: 1660, y: 1060, s: 2.2 },
      ],
      rings: [
        { at: 1.6, until: 17.9, x: 968, y: 750, w: 944, h: 312 },
        { at: 18.99, x: 1752, y: 1104, w: 160, h: 80, spot: true },
      ],
      steps: [
        { at: 0.8, text: 'Save the weekly instructions' },
        { at: 3.11, text: 'Under 200 words' },
        { at: 4.99, text: 'Progress · Risks · Decisions needed' },
        { at: 11.55, text: 'Previous update as the style reference' },
        { at: 13.07, text: 'Latest notes for current facts' },
        { at: 15.39, text: 'Flag details to confirm' },
        { at: 18.99, text: 'Save' },
      ],
      durationInFrames: 608,
    },

    // 14 — 141.20 · ask 141.96 / structure 150.56 / reference materials 153.92 / check 158.00 /
    //             backup reviewer 161.04 / Friday 162.08 / deadline 166.72
    {
      layout: 'app-window',
      image: IMG + '07-friday-decision.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [
        { at: 0.2, x: 1900, y: 300, s: 2.0 },
        { at: 8.4, x: 1720, y: 740, s: 1.5 },
        { at: 16.6, x: 1720, y: 960, s: 1.9 },
      ],
      rings: [
        { at: 1.0, until: 8.4, x: 1404, y: 144, w: 1016, h: 174 },
        { at: 12.72, until: 16.4, x: 1024, y: 568, w: 292, h: 40 },
        { at: 19.84, x: 1010, y: 920, w: 1410, h: 100, spot: true },
      ],
      steps: [
        { at: 0.76, text: 'Ask for the draft in one sentence' },
        { at: 9.36, text: 'Follows the saved structure' },
        { at: 12.72, text: 'Draws on your sources' },
        { at: 16.8, text: 'Check it against the notes' },
        { at: 20.88, text: 'Decision needed: backup reviewer by Friday' },
      ],
      durationInFrames: 788,
    },

    // 15 — 167.48 · reopen Larry 169.84 / Sources 171.60 / new chat 175.04 / approved 182.88 /
    //             no longer lists it 186.72
    {
      layout: 'app-window',
      image: IMG + '08-next-week-clean.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [
        { at: 0.6, x: 520, y: 680, s: 2.0 },
        { at: 7.2, x: 1900, y: 300, s: 2.0 },
        { at: 13.0, x: 1720, y: 600, s: 1.7 },
        { at: 18.4, x: 1700, y: 800, s: 1.6 },
      ],
      rings: [
        { at: 2.36, until: 6.8, x: 16, y: 656, w: 544, h: 64, spot: true },
        { at: 7.56, until: 12.8, x: 1404, y: 144, w: 1016, h: 174 },
        { at: 13.96, until: 18.4, x: 1010, y: 480, w: 1370, h: 60, spot: true },
        { at: 19.08, x: 1010, y: 784, w: 770, h: 100, spot: true },
      ],
      steps: [
        { at: 2.36, text: 'The following week: reopen Larry' },
        { at: 4.12, text: 'Add the new notes to Sources' },
        { at: 7.56, text: 'New chat, new notes' },
        { at: 13.96, text: 'Backup reviewer: approved' },
        { at: 19.08, text: 'No decisions needed this week' },
      ],
      durationInFrames: 660,
    },

    // 16 — 189.45 · instructions 189.84 / style example 190.32 / what changed 193.52
    {
      layout: 'label-title-body',
      label: 'REUSE LARRY',
      title: 'Set it up once,\nupdate the facts weekly',
      body: ['Instructions: already saved', 'Style example: already there', 'You focus on what changed'],
      bodyTimings: [12, 26, 122],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['sliders', 'pencil', 'check'],
      durationInFrames: 202,
    },

    // 17 — 196.21 · open Larry 197.60 / Gemini Notebook icon 200.88
    {
      layout: 'app-window',
      image: IMG + '02-larry-workspace.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: GEMINI,
      camera: [{ at: 0.3, x: 2300, y: 220, s: 2.0 }],
      rings: [{ at: 4.67, x: 2430, y: 34, w: 290, h: 60, spot: true }],
      steps: [{ at: 1.39, text: 'Open Larry in Gemini Notebook' }],
      durationInFrames: 227,
    },

    // 18 — 203.78 · reference materials 203.92 / explore 209.76 / Audio Overview 214.40
    {
      layout: 'app-window',
      image: IMG + '09-gemini-notebook.jpg',
      imageWidth: W,
      imageHeight: H,
      windowTitle: 'Gemini Notebook',
      camera: [
        { at: 0.2, x: 640, y: 500, s: 2.0 },
        { at: 5.2, x: 1440, y: 778, s: 1.0 },
        { at: 9.8, x: 2500, y: 360, s: 2.0 },
      ],
      rings: [
        { at: 0.54, until: 5.2, x: 30, y: 490, w: 700, h: 220, spot: true },
        { at: 10.62, x: 2788, y: 200, w: 56, h: 56, spot: true },
      ],
      steps: [
        { at: 0.54, text: 'Same sources, already synced' },
        { at: 5.98, text: 'Explore the same information' },
        { at: 10.62, text: 'Audio Overview' },
      ],
      durationInFrames: 456,
    },

    // 19 — 218.96
    {
      layout: 'title-card-green',
      title: 'Practical notes',
      durationInFrames: 81,
    },

    // 20 — 221.68 · date 226.96 / latest file 229.04 / open vs resolved 233.16
    {
      layout: 'label-title-body',
      label: 'PRACTICAL NOTE 1',
      title: 'Keep your sources\norganized',
      body: [
        'Put the date on each set of notes',
        'Name the latest file in your prompt',
        'Gemini can tell open decisions from resolved ones',
      ],
      bodyTimings: [158, 221, 344],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['clock', 'pencil', 'check'],
      durationInFrames: 457,
    },

    // 21 — 236.90 · private 242.64 / personal assistant 246.92 / not your team yet 249.60
    {
      layout: 'label-title-body',
      label: 'PRACTICAL NOTE 2',
      title: 'Sharing is limited,\nfor now',
      body: [
        'Notebooks with Gemini chats are private',
        'Larry is your personal assistant',
        "You can't share it with your team yet",
      ],
      bodyTimings: [173, 300, 381],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['eye', 'user', 'x'],
      durationInFrames: 419,
    },

    // 22 — 250.85 · company information 254.96 / data policies 257.44 / allowed to share 259.60
    {
      layout: 'label-title-body',
      label: 'PRACTICAL NOTE 3',
      title: 'Be mindful of\nwhat you upload',
      body: ["Check your organization's data policies", "Know what you're allowed to share with Gemini"],
      bodyTimings: [198, 263],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['check', 'eye'],
      durationInFrames: 349,
    },
  ],
};
