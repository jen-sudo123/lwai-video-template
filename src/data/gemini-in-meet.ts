import { VideoData } from '../scenes/types';

// Gemini in Google Meet: screenshot walkthrough (app-window scenes) + concept cards.
// Audio: audio/gemini-in-meet.mp3 = ElevenLabs v4 (Daan) take, pre-padded with 3.0s silence for the
// 90-frame title card (audioStartFrame 90). Unpadded original: audio/gemini-in-meet-raw.mp3 (199.16s).
// Timing: src/data/gemini-in-meet.transcript.json (word timestamps on the UNPADDED audio).
// Screenshots: public/gemini-in-meet/images/ (Meet 1920x958, Quick notes doc 1903x832).
// app-window times are seconds from scene start; coordinates are screenshot pixels.
//
//  #  scene                               | VO start (s) | end (s) | frames
//  0  title card (silent)                  |      -       |    -    |   90
//  1  intro cards                          |     0.00     |  13.24  |  397
//  2  Take notes for me (01)               |    13.24     |  25.28  |  361
// 2b  Notes settings (02b)                 |    25.28     |  32.48  |  216
//  3  Notes on + host controls (02)        |    32.48     |  46.24  |  413
//  4  Meeting tools > Transcribe (03)      |    46.24     |  53.20  |  209
//  5  Start transcription (04)             |    53.20     |  61.44  |  247
//  6  Ask Gemini (05)                      |    61.44     |  70.52  |  273
//  7  example questions typed (05)       |    70.52     |  78.32  |  234
//  8  private to you (05)                  |    78.32     |  87.72  |  282
//  9  join late / catch me up (02)         |    87.72     |  94.88  |  214
// 10  translation concept                  |    94.88     | 110.92  |  482
// 11  Captions and translation (06)        |   110.92     | 121.76  |  325
// 12  Speech translation settings (07)     |   121.76     | 130.60  |  265
// 13  recap email                          |   130.60     | 141.20  |  318
// 14  sharing options                      |   141.20     | 155.88  |  440
// 15  Quick notes (doc)                   |   155.88     | 168.40  |  376
// 15b Full notes (doc)                    |   168.40     | 175.56  |  215
// 16  before you share: next steps (10)  |   175.56     | 192.61  |  511
// 17  close                                |   192.61     | 201.00  |  252

const IMG = 'gemini-in-meet/images/';
const MEET = { imageWidth: 1920, imageHeight: 958, windowTitle: 'meet.google.com' };

export const geminiInMeet: VideoData = {
  audioSrc: 'audio/gemini-in-meet.mp3',
  audioStartFrame: 90,
  scenes: [
    // 0 — Title card
    {
      layout: 'title-card-green',
      title: 'Gemini in Google Meet',
      label: 'GOOGLE WORKSPACE',
      durationInFrames: 90,
    },

    // 1 — Intro (0.00 → 13.24). Cues: "take notes" 5.08, "catch up" 7.08, "editable recap" 10.16
    {
      layout: 'label-title-body',
      label: 'GEMINI IN MEET',
      title: 'Your note-taker, built into the call',
      body: [
        'Take notes: Gemini captures the discussion while you talk',
        'Catch up: ask questions during the call',
        'Editable recap: a doc you can use to follow up',
      ],
      bodyTimings: [152, 212, 305],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['pencil', 'chat-bubble-left-right', 'check'],
      durationInFrames: 397,
    },

    // 2 — Take notes for me (13.24 → 32.48)
    // "top-right" 21.76 (8.52) · "click Take notes for me" 23.2 (9.96) · "check the meeting language" 26.48 (13.24)
    // "Start taking notes" 30.72 (17.48)
    {
      layout: 'app-window',
      image: IMG + 'Meet-01-Overview-1920.jpg',
      ...MEET,
      cursor: [
        { at: 9.2, x: 1840, y: 110 },
        { at: 9.46, x: 1885, y: 32, click: true, dur: 0.5 },
      ],
      rings: [{ at: 10.0, x: 1858, y: 5, w: 54, h: 54, spot: true }],
      steps: [
        { at: 1.0, text: 'Open Google Meet' },
        { at: 10.0, text: 'Take notes for me' },
      ],
      durationInFrames: 361,
    },

    // 2b — Notes settings (25.28 → 32.48). Settings panel composited onto Meet-02 (x +1063, y +5) so it lines up with the other Meet shots.
    // "check the meeting language" 26.48 (1.2) · "who'll receive the notes" 27.92 (2.64) · "Start taking notes" 30.72 (5.44)
    {
      layout: 'app-window',
      image: IMG + 'Meet-02b-Notes-settings-full.jpg',
      continueFrom: IMG + 'Meet-01-Overview-1920.jpg',
      ...MEET,
      rings: [
        { at: 1.2, until: 2.5, x: 1599, y: 421, w: 288, h: 50, spot: true },
        { at: 2.6, until: 5.3, x: 1599, y: 221, w: 288, h: 66, spot: true },
      ],
      steps: [
        { at: 1.2, text: 'Check the meeting language' },
        { at: 2.6, text: 'Choose who gets the notes' },
        { at: 5.4, text: 'Start taking notes' },
      ],
      durationInFrames: 216,
    },

    // 3 — Notes on + host controls (32.48 → 46.24)
    // "lets everyone know" 32.88 (0.4) · "stop and restart" 39.52 (7.04) · "stay out of the recap" 44.16 (11.68)
    {
      layout: 'app-window',
      image: IMG + 'Meet-02-Notes.jpg',
      continueFrom: IMG + 'Meet-02b-Notes-settings-full.jpg',
      ...MEET,
      rings: [
        { at: 0.5, until: 6.8, x: 1595, y: 88, w: 300, h: 60 },
        { at: 7.0, x: 1598, y: 383, w: 290, h: 42, spot: true },
      ],
      steps: [
        { at: 0.5, text: 'Everyone sees that notes are on' },
        { at: 7.0, text: 'Host controls: stop and restart notes' },
      ],
      durationInFrames: 413,
    },

    // 4 — Meeting tools > Transcribe (46.24 → 53.20)
    // "open Meeting tools" 48.56 (2.32) · "bottom-right" 49.92 (3.68) · "Transcribe" 51.76 (5.52)
    {
      layout: 'app-window',
      image: IMG + 'Meet-03-Meeting-tools.jpg',
      continueFrom: IMG + 'Meet-02-Notes.jpg',
      ...MEET,
      cursor: [
        { at: 1.5, x: 1760, y: 860 },
        { at: 1.9, x: 1832, y: 914, click: true, dur: 0.5 },
        { at: 4.7, x: 1700, y: 297, click: true },
      ],
      rings: [
        { at: 2.4, until: 5.3, x: 1808, y: 890, w: 48, h: 48 },
        { at: 5.5, x: 1561, y: 265, w: 326, h: 64, spot: true },
      ],
      steps: [
        { at: 2.4, text: 'Meeting tools' },
        { at: 5.5, text: 'Transcribe' },
      ],
      durationInFrames: 209,
    },

    // 5 — Start transcription (53.20 → 61.44)
    // "Start transcription" 53.52 (0.32) · "saves the transcript" 56.56 (3.36) · "organizer's Google Drive" 58.96 (5.76)
    {
      layout: 'app-window',
      image: IMG + 'Meet-04-Transcription.jpg',
      continueFrom: IMG + 'Meet-03-Meeting-tools.jpg',
      ...MEET,
      cursor: [{ at: 0.0, x: 1724, y: 821, click: true, dur: 0.4 }],
      rings: [
        { at: 0.4, until: 3.2, x: 1577, y: 797, w: 294, h: 48 },
        { at: 3.3, x: 1574, y: 468, w: 300, h: 46, spot: true },
      ],
      steps: [
        { at: 0.4, text: 'Start transcription' },
        { at: 3.3, text: "Saved to the organizer's Drive" },
      ],
      durationInFrames: 247,
    },

    // 6 — Ask Gemini (61.44 → 70.52). Zooms into the Ask Gemini panel and stays zoomed through scene 8.
    // "Ask Gemini" 63.76 (2.32) · "suggested questions" 67.28 (5.84) · "type my own" 68.96 (7.52)
    {
      layout: 'app-window',
      image: IMG + 'Meet-05-Ask-Gemini.jpg',
      continueFrom: IMG + 'Meet-04-Transcription.jpg',
      ...MEET,
      camera: [{ at: 1.8, x: 440, y: 800, s: 1.9, dur: 1.2 }],
      rings: [
        { at: 5.8, until: 7.3, x: 160, y: 803, w: 340, h: 40, spot: true },
        { at: 7.5, x: 160, y: 860, w: 340, h: 40, spot: true },
      ],
      steps: [
        { at: 2.3, text: 'Ask Gemini' },
        { at: 5.8, text: 'Pick a suggested question' },
        { at: 7.5, text: 'Or type your own' },
      ],
      durationInFrames: 273,
    },

    // 7 — Example questions typed into Ask Gemini (70.52 → 78.32)
    // "what decisions" 72.48 (1.96) · "what did Molly say" 75.52 (5.0)
    {
      layout: 'app-window',
      image: IMG + 'Meet-05-Ask-Gemini.jpg',
      seamless: true,
      ...MEET,
      camera: [{ at: 0.01, dur: 0.01, x: 440, y: 800, s: 1.9 }],
      rings: [{ at: 0, x: 160, y: 860, w: 340, h: 40, spot: true }],
      typing: [
        { at: 1.9, until: 4.9, dur: 1.5, x: 186, y: 866, w: 290, h: 30, text: 'What decisions have we made so far?' },
        { at: 5.0, dur: 1.6, x: 186, y: 866, w: 290, h: 30, text: 'What did Molly say about the timeline?' },
      ],
      steps: [{ at: 0, text: 'Type your own question' }],
      durationInFrames: 234,
    },

    // 8 — Private to you (78.32 → 87.72). Starts zoomed, zooms back out before the cut to scene 9.
    // "live meeting captions" 80.64 (2.32) · "My questions" 83.68 (5.36) · "private to me" 86.16 (7.84)
    {
      layout: 'app-window',
      image: IMG + 'Meet-05-Ask-Gemini.jpg',
      seamless: true,
      ...MEET,
      camera: [
        { at: 0.01, dur: 0.01, x: 440, y: 800, s: 1.9 },
        { at: 8.4, x: 960, y: 479, s: 1, dur: 0.8 },
      ],
      typing: [{ at: 0, until: 8.4, dur: 0.01, x: 186, y: 866, w: 290, h: 30, text: 'What did Molly say about the timeline?' }],
      rings: [{ at: 5.3, until: 8.3, x: 170, y: 745, w: 340, h: 44, spot: true }],
      steps: [
        { at: 2.3, text: 'Answers come from live captions' },
        { at: 5.3, text: 'Only visible to you' },
      ],
      durationInFrames: 282,
    },

    // 9 — Join late (87.72 → 94.88). "ask what I missed" 89.32 (1.6) · "Take notes for me was already running" 91.04 (3.32)
    {
      layout: 'app-window',
      image: IMG + 'Meet-02-Notes.jpg',
      continueFrom: IMG + 'Meet-05-Ask-Gemini.jpg',
      ...MEET,
      cursor: [
        { at: 1.0, x: 1823, y: 432 },
        { at: 1.3, x: 1743, y: 352, click: true, dur: 0.5 },
      ],
      rings: [{ at: 1.8, x: 1598, y: 331, w: 290, h: 42, spot: true }],
      steps: [
        { at: 1.8, text: 'Joined late? Catch me up' },
        { at: 3.3, text: 'Works if notes were already on' },
      ],
      durationInFrames: 214,
    },

    // 10 — Translation concept (94.88 → 110.92)
    // "translated captions" 102.64 (233f) · "With Speech Translation" 107.52 (379f)
    {
      layout: 'label-title-body',
      label: 'LIVE TRANSLATION',
      title: 'Meet across languages',
      body: [
        "Translated captions: read what's said in your language",
        'Speech Translation: hear it in your language, where available',
      ],
      bodyTimings: [233, 379],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['eye', 'chat-bubble-left-right'],
      durationInFrames: 482,
    },

    // 11 — Captions and translation (110.92 → 121.76)
    // "click Captions and translation" 112.6 (1.68) · "turn on captions" 117.04 (6.12) · "Turn on speech translation" 119.28 (8.36)
    {
      layout: 'app-window',
      image: IMG + 'Meet-06-Translation.jpg',
      ...MEET,
      cursor: [
        { at: 1.0, x: 1100, y: 950 },
        { at: 1.3, x: 1027, y: 914, click: true, dur: 0.5 },
      ],
      rings: [
        { at: 1.8, until: 5.9, x: 999, y: 888, w: 56, h: 52 },
        { at: 6.1, until: 8.1, x: 663, y: 841, w: 268, h: 34, spot: true },
        { at: 8.3, x: 939, y: 841, w: 268, h: 34, spot: true },
      ],
      steps: [
        { at: 1.8, text: 'Captions and translation' },
        { at: 6.1, text: 'Turn on captions' },
        { at: 8.3, text: 'Translate speech' },
      ],
      durationInFrames: 325,
    },

    // 12 — Speech translation settings (121.76 → 130.60)
    // "choose the language" 124.04 (2.28) · "allow my own voice" 126.96 (5.2)
    {
      layout: 'app-window',
      image: IMG + 'Meet-07-Speech-settings.jpg',
      continueFrom: IMG + 'Meet-06-Translation.jpg',
      ...MEET,
      rings: [
        { at: 2.3, until: 5.0, x: 840, y: 321, w: 496, h: 58, spot: true },
        { at: 5.2, x: 1161, y: 497, w: 158, h: 42, spot: true },
      ],
      steps: [
        { at: 0.5, text: 'Speech translation settings' },
        { at: 2.3, text: 'Choose the language you hear' },
        { at: 5.2, text: 'Allow your voice to be translated' },
      ],
      durationInFrames: 265,
    },

    // 13 — Recap email (130.60 → 141.20). "organizer" 136.72 (184f) · "Google Docs" 140.08 (284f)
    {
      layout: 'label-title-body',
      label: 'AFTER THE MEETING',
      title: 'The recap comes to you',
      body: [
        'Email: the organizer and selected recipients get a link',
        'Google Docs: the notes open as a doc you can edit',
      ],
      bodyTimings: [184, 284],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['bolt', 'pencil'],
      durationInFrames: 318,
    },

    // 14 — Sharing options (141.20 → 155.88)
    // "hosts and co-hosts only" 144.72 (106f) · "invited guests inside" 147.0 (174f) · "all invited guests" 150.08 (266f)
    {
      layout: 'label-title-body',
      label: 'SCHEDULED MEETINGS',
      title: 'Choose who gets the recap',
      body: [
        'Hosts and co-hosts only',
        'Invited guests inside your organization',
        "All invited guests: including people who couldn't attend",
      ],
      bodyTimings: [106, 174, 266],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['user', 'eye', 'check'],
      durationInFrames: 440,
    },

    // 15 — The recap doc: Quick notes (155.88 → 168.40)
    // "two tabs" 157.72 (1.84) · "Quick notes" 159.76 (3.88) · "main takeaways" 161.0 (5.12)
    // "next steps" 164.84 (8.96) · "open Full notes" 168.32 (12.44) · "decisions we made" 171.4 (15.52)
    // Ends on the click on the Full notes tab; scene 15b crossfades to the Full notes screenshot.
    {
      layout: 'app-window',
      image: IMG + 'Meet-08-Quick-notes-full.png',
      imageWidth: 1903,
      imageHeight: 832,
      windowTitle: 'docs.google.com',
      cursor: [
        { at: 11.6, x: 156, y: 220 },
        { at: 11.9, x: 76, y: 140, click: true, dur: 0.5 },
      ],
      rings: [
        { at: 1.8, until: 3.7, x: 4, y: 82, w: 226, h: 80 },
        { at: 3.9, until: 4.9, x: 4, y: 85, w: 226, h: 38, spot: true },
        { at: 9.0, until: 11.4, x: 738, y: 736, w: 640, h: 96, spot: true },
      ],
      steps: [
        { at: 1.8, text: 'Two tabs: Quick notes and Full notes' },
        { at: 3.9, text: 'Quick notes: the main takeaways' },
        { at: 9.0, text: 'Next steps' },
      ],
      durationInFrames: 376,
    },

    // 15b — Full notes (168.40 → 175.56). Screenshot 1503x832 shifted (-3,-13) and padded to 1903x832
    // so the tab sidebar lines up with the Quick notes shot.
    // "detailed summary" 170.0 (1.6) · "decisions we made" 171.4 (3.0) · "further discussion" 173.92 (5.52)
    {
      layout: 'app-window',
      image: IMG + 'Meet-09-Full-notes-aligned.png',
      continueFrom: IMG + 'Meet-08-Quick-notes-full.png',
      imageWidth: 1903,
      imageHeight: 832,
      windowTitle: 'docs.google.com',
      rings: [
        { at: 0.3, until: 1.4, x: 4, y: 121, w: 226, h: 38, spot: true },
        { at: 1.6, until: 2.8, x: 538, y: 250, w: 640, h: 360, spot: true },
        { at: 3.0, until: 5.3, x: 538, y: 650, w: 640, h: 40, spot: true },
        { at: 5.5, x: 541, y: 703, w: 226, h: 34, spot: true },
      ],
      steps: [
        { at: 0.3, text: 'Full notes' },
        { at: 1.6, text: 'A more detailed summary' },
        { at: 3.0, text: 'Decisions' },
        { at: 5.5, text: 'Needs further discussion' },
      ],
      durationInFrames: 215,
    },

    // 16 — Before you share: Quick notes > Next steps (175.56 → 192.61). Screenshot 1487x489 padded at (+6,+43)
    // to 1903x832 so the tab sidebar lines up with the doc shots.
    // "working document" 179.76 (4.2) · "check the action items" 183.2 (7.64) · "correct anything" 186.56 (11.0)
    // "who owns each next step" 190.16 (14.6)
    {
      layout: 'app-window',
      image: IMG + 'Meet-10-Next-steps-aligned.png',
      continueFrom: IMG + 'Meet-09-Full-notes-aligned.png',
      imageWidth: 1903,
      imageHeight: 832,
      windowTitle: 'docs.google.com',
      camera: [{ at: 4.0, x: 870, y: 200, s: 1.7, dur: 1.4 }],
      rings: [
        { at: 7.6, until: 10.8, x: 560, y: 78, w: 616, h: 206, spot: true },
        { at: 11.0, until: 14.4, x: 562, y: 163, w: 612, h: 40, spot: true },
        { at: 14.6, x: 599, y: 80, w: 28, h: 200, spot: true },
      ],
      steps: [
        { at: 4.2, text: 'Edit the recap like any Google Doc' },
        { at: 7.6, text: 'Check the action items' },
        { at: 11.0, text: 'Correct anything Gemini got wrong' },
        { at: 14.6, text: 'Confirm who owns each next step' },
      ],
      durationInFrames: 511,
    },

    // 17 — Close (192.61 → 201.00)
    {
      layout: 'big-statement',
      text: 'What we agreed on,\nand what happens next.',
      highlight: 'what happens next.',
      animation: 'fade',
      lineTimings: [0, 150],
      durationInFrames: 252,
    },
  ],
};
