import { VideoData } from '../scenes/types';

// Tasks, not Tools
// Audio: audio/tasks-not-tools.mp3 (ElevenLabs v4, Daan), 194.19s, no lead-in padding.
// Timings from src/data/tasks-not-tools.transcript.json (ElevenLabs Scribe word timestamps).
// Scenes cut at the pause before each VO paragraph. Every in-scene cue is the word it names:
// local frame = round(word_t * 30) - round(scene_start * 30).

const FPS = 30;
// Scene start times (VO seconds). Last entry = end of video.
const B = [
  0, // 1  hook
  7.0, // 2  tool overload
  20.3, // 3  Level 1 (fluency matrix)
  29.4, // 4  the shift: tasks, not tools
  41.1, // 5  workflow literacy (study)
  49.55, // 6  know your work
  61.8, // 7  precise choices
  68.4, // 8  24% faster vs 18% longer
  85.4, // 9  hybrid workflow (study figure, handoff panel)
  93.85, // 10 the line is moving
  104.62, // 11 cost / line shrinking
  113.2, // 12 pass work back and forth
  127.25, // 13 deep, not wide
  133.55, // 14 core platforms
  145.95, // 15 absorbed
  162.4, // 16 one question
  180.56, // 17 summary
  187.68, // 18 close
  196.0, // end (VO ends 194.32)
];
const fr = (t: number) => Math.round(t * FPS);
const dur = (i: number) => fr(B[i + 1]) - fr(B[i]);
// Local frame within scene i for VO time t.
const at = (i: number, t: number) => fr(t) - fr(B[i]);

export const tasksNotTools: VideoData = {
  audioSrc: 'audio/tasks-not-tools.mp3',
  scenes: [
    // 1 — VO: "When it comes to AI adoption, most teams start in the wrong place... with tools."
    {
      layout: 'big-statement',
      label: 'AI ADOPTION',
      text: 'Most teams start in the wrong place:\nwith tools.',
      highlight: 'with tools.',
      animation: 'fade',
      lineTimings: [at(0, 2.08), at(0, 5.0)],
      durationInFrames: dur(0),
    },

    // 2 — VO: "Everyone is pitching the next big AI app, model, or feature... Which one should we use?
    //      Where should we invest? Do we really need all of these?"
    {
      layout: 'label-title-body',
      label: 'TOOL OVERLOAD',
      title: 'The next big AI app, model, or feature',
      body: ['Which one should we use?', 'Where should we invest?', 'Do we really need all of these?'],
      bodyTimings: [at(1, 14.48), at(1, 16.08), at(1, 17.56)],
      bodyRight: true,
      durationInFrames: dur(1),
    },

    // 3 — VO: "This is Level 1 AI leadership. You know AI matters, but you're overwhelmed by choice..."
    // Full matrix, then zoom to the Level 1 "Chatting" step on "Level".
    {
      layout: 'centered-image-caption',
      image: 'tasks-not-tools/images/fluency-matrix.webp',
      objectFit: 'contain',
      caption: 'Level 1: overwhelmed by choice',
      imageZoomKeyframes: [{ startFrame: at(2, 21.2), centerX: 0.12, centerY: 0.76, scale: 2 }],
      durationInFrames: dur(2),
    },

    // 4 — VO: "AI adoption isn't about chasing tools. It's about the tasks you're trying to get done..."
    {
      layout: 'split-contrast',
      leftLabel: 'NOT',
      leftTitle: 'Chasing tools',
      rightLabel: 'BUT',
      rightTitle: 'The tasks you need done',
      rightBody: 'and the right tool or feature to support them',
      rightBodyDelay: at(3, 37.6),
      highlights: [
        { from: 0, value: 'left' },
        { from: at(3, 35.68), value: 'right' },
      ],
      durationInFrames: dur(3),
    },

    // 5 — VO: "A Stanford and Carnegie Mellon study... put a name to what makes this possible: workflow literacy."
    {
      layout: 'big-statement',
      label: 'STANFORD + CARNEGIE MELLON',
      text: 'Workflow literacy',
      highlight: 'literacy',
      animation: 'fade',
      lineTimings: [at(4, 47.7)],
      durationInFrames: dur(4),
    },

    // 6 — VO: "...understand how that work actually gets done. What the steps are. Where the time goes.
    //      What needs judgment, and what's just repetition."
    {
      layout: 'label-title-body',
      label: 'WORKFLOW LITERACY',
      title: 'How your work actually gets done',
      body: [
        'Steps: What the steps are',
        'Time: Where the time goes',
        'Judgment: What needs judgment',
        'Repetition: What is just repetition',
      ],
      bodyTimings: [at(5, 55.76), at(5, 57.12), at(5, 58.48), at(5, 59.68)],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      durationInFrames: dur(5),
    },

    // 7 — VO: "With that understanding, you can make precise, high-leverage choices about where AI fits."
    {
      layout: 'big-statement',
      text: 'Precise, high-leverage choices\nabout where AI fits.',
      highlight: 'where AI fits.',
      animation: 'fade',
      lineTimings: [at(6, 63.72), at(6, 65.92)],
      durationInFrames: dur(6),
    },

    // 8 — VO: "...AI to support specific steps... about 24 percent faster. But when teams tried to automate
    //      entire tasks end to end... nearly 18 percent longer."
    {
      layout: 'split-contrast',
      leftLabel: 'AI ON SPECIFIC STEPS',
      leftTitle: '24% faster',
      rightLabel: 'AUTOMATE END TO END',
      rightTitle: '18% longer',
      highlights: [
        { from: 0, value: 'left' },
        { from: at(7, 77.84), value: 'right' },
        { from: at(7, 84.2), value: null },
      ],
      durationInFrames: dur(7),
    },

    // 9 — VO: "A hybrid workflow lets you hand specific steps to AI, while decisions and review stay with the people..."
    // Panel c of the study's Figure 7 only (no 68.7% caption, so no competing number).
    {
      layout: 'centered-image-caption',
      image: 'tasks-not-tools/images/study-handoff.png',
      objectFit: 'contain',
      caption: 'Hybrid workflow: AI takes steps, people keep decisions and review',
      imageWidth: 1700,
      durationInFrames: dur(8),
    },

    // 10 — VO: "That said, even these limits are shifting. Tools like Claude Cowork and ChatGPT's agent mode
    //       can now carry out multi-step tasks across apps and websites."
    {
      layout: 'label-title-body',
      label: 'THE LIMITS ARE SHIFTING',
      title: 'Multi-step tasks across apps and websites',
      body: ['Claude Cowork: Carries out multi-step tasks', "ChatGPT agent mode: Carries out multi-step tasks"],
      bodyTimings: [at(9, 97.52), at(9, 98.68)],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: ['bolt', 'bolt'],
      durationInFrames: dur(9),
    },

    // 11 — VO: "Cost still makes that impractical for everything... but the line between human-only and
    //       AI-capable work is shrinking fast."
    {
      layout: 'big-statement',
      label: 'COST STILL LIMITS IT',
      text: 'The line between human-only and\nAI-capable work is shrinking fast.',
      highlight: 'shrinking fast.',
      animation: 'fade',
      lineTimings: [at(10, 107.76), at(10, 109.56)],
      durationInFrames: dur(10),
    },

    // 12 — VO: "...pass work back and forth. Let AI handle the small, repeatable steps. Let people keep the
    //       judgment, the context, and the accountability."
    {
      layout: 'split-contrast',
      leftLabel: 'AI HANDLES',
      leftTitle: 'The small, repeatable steps',
      rightLabel: 'PEOPLE KEEP',
      rightBodies: ['Judgment', 'Context', 'Accountability'],
      rightBodyTimings: [at(11, 123.64), at(11, 124.76), at(11, 125.52)],
      highlights: [
        { from: 0, value: 'left' },
        { from: at(11, 123.64), value: 'right' },
        { from: at(11, 126.2), value: null },
      ],
      durationInFrames: dur(11),
    },

    // 13 — VO: "Once you start thinking in tasks, the next mistake is hunting for a specialized tool for each one."
    {
      layout: 'big-statement',
      label: 'DEEP, NOT WIDE',
      text: 'The next mistake:\na specialized tool for every task.',
      highlight: 'every task.',
      animation: 'fade',
      lineTimings: [at(12, 129.2), at(12, 130.88)],
      durationInFrames: dur(12),
    },

    // 14 — VO: "Most leaders can already do almost everything they need with a core platform like ChatGPT,
    //       Gemini, Copilot, or Claude. Yet most use only a fraction of what these platforms offer."
    {
      layout: 'label-title-body',
      label: 'CORE PLATFORMS',
      title: 'One core platform covers almost everything',
      body: ['ChatGPT', 'Gemini', 'Copilot', 'Claude'],
      bodyTimings: [at(13, 138.24), at(13, 139.4), at(13, 140.08), at(13, 141.0)],
      bodyRight: true,
      titleNote: 'Most leaders use only a fraction of it.',
      titleNoteDelay: at(13, 142.84),
      durationInFrames: dur(13),
    },

    // 15 — VO: "...specialized tools get absorbed into them. ChatPDF was a breakout hit... When ChatGPT added
    //       image creation, whole categories of third-party tools became unnecessary overnight."
    {
      layout: 'label-title-body',
      label: 'ABSORBED',
      title: 'Specialized tools get absorbed into core platforms',
      body: [
        'ChatPDF: Chatting with documents is now built in everywhere',
        'Image tools: Built-in image creation replaced whole categories',
      ],
      bodyTimings: [at(14, 149.76), at(14, 155.72)],
      bodyRight: true,
      bodyCards: true,
      durationInFrames: dur(14),
    },

    // 16 — VO: "...ask one question. Does it offer a genuinely game-changing capability... or is it just a
    //       wrapper around a large language model? If it's the latter... go deeper, not wider."
    {
      layout: 'split-contrast',
      leftLabel: 'GAME-CHANGING?',
      leftTitle: 'A genuinely new capability',
      rightLabel: 'OR JUST A WRAPPER?',
      rightTitle: 'A wrapper around an LLM',
      rightBody: 'Pick a core platform. Go deeper, not wider.',
      rightBodyDelay: at(15, 175.4),
      dividerLabel: 'or',
      highlights: [
        { from: 0, value: null },
        { from: at(15, 168.08), value: 'left' },
        { from: at(15, 171.44), value: 'right' },
      ],
      durationInFrames: dur(15),
    },

    // 17 — VO: "In short: start with tasks, not tools. It's the most future-proof way to tap into AI."
    {
      layout: 'big-statement',
      label: 'FROM TOOLS TO TASKS',
      text: 'Start with tasks, not tools.',
      highlight: 'tasks,',
      durationInFrames: dur(16),
    },

    // 18 — VO: "And to do that, you need workflow literacy... a clear understanding of how your work actually gets done."
    {
      layout: 'big-statement',
      label: 'WORKFLOW LITERACY',
      text: 'Know how your work\nactually gets done.',
      highlight: 'actually gets done.',
      animation: 'fade',
      lineTimings: [at(17, 191.2), at(17, 192.72)],
      durationInFrames: dur(17),
    },
  ],
};
