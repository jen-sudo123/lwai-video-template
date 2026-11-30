import { VideoData } from '../scenes/types';

// Gemini overview (Nov 2026 rewrite, replaces the Jul 2026 version)
// Audio: audio/gemini.mp3  |  253.47s  ElevenLabs eleven_v4, Daan, 1 take
// Timings: ElevenLabs Scribe word timestamps in src/data/gemini.transcript.json
// Images: images/gemini-v2/ (reused from GeminiV2 build), gemini-skills/images/, gemini-notebook-research/images/
// Models scene is text-only: the VO names Hydrogen / Neon / Carbon, which no screenshot shows.
//
//  #  scene                                | VO window (s)     | frames
//  1  Gemini                              |    0.00 →    2.90 |    87
//  2  Where the Work Already Lives        |    2.90 →    9.20 |   189
//  3  The friction isn't the work. It's   |    9.20 →   22.60 |   402
//  4  The Context Tax                     |   22.60 →   31.50 |   267
//  5  Gemini cuts the context tax for te  |   31.50 →   36.90 |   162
//  6  Two Ways to Use Gemini              |   36.90 →   39.90 |    90
//  7  Standalone Assistant                |   39.90 →   58.85 |   569
//  8  Built into Workspace                |   58.85 →   70.50 |   349
//  9  Workspace Intelligence              |   70.50 →   83.90 |   402
// 10  Key Features                        |   83.90 →   89.60 |   171
// 11  Deep Research                       |   89.60 →   99.50 |   297
// 12  Gemini Live                         |   99.50 →  107.00 |   225
// 13  Gemini Notebook                     |  107.00 →  113.50 |   195
// 14  Canvas                              |  113.50 →  122.10 |   258
// 15  Images and Video                    |  122.10 →  129.40 |   219
// 16  Automation                          |  129.40 →  131.80 |    72
// 17  Skills                              |  131.80 →  139.30 |   225
// 18  Scheduled Actions                   |  139.30 →  145.40 |   183
// 19  Workspace Studio                    |  145.40 →  152.75 |   220
// 20  Depends on Your Setup               |  152.75 →  159.10 |   191
// 21  Different Models, Different Work    |  159.10 →  179.00 |   597
// 22  Privacy                             |  179.00 →  181.40 |    72
// 23  Your Data Controls                  |  181.40 →  190.40 |   270
// 24  Enterprise Protection               |  190.40 →  208.30 |   537
// 25  With sensitive information, use yo  |  208.30 →  218.60 |   309
// 26  Personal and Workspace              |  218.60 →  238.60 |   600
// 27  Find Your Option                    |  238.60 →  245.60 |   210
// 28  Gemini's edge isn't the smartest m  |  245.60 →  255.00 |   282
//                                                       total 7650

export const gemini: VideoData = {
  audioSrc: 'audio/gemini.mp3',
  scenes: [
    // 1 — VO: "Gemini's real advantage is simple."
    {
      layout: "title-card-green",
      title: "Gemini",
      label: "SELECTING LLMs",
      durationInFrames: 87
    },

    // 2 — VO: "For Google Workspace teams, the assistant shows up right where the work is already buried."
    {
      layout: "label-title-body",
      label: "Why Gemini",
      title: "Where the Work Already Lives",
      body: [
        "Built for Google Workspace teams"
      ],
      bodyTimings: [
        16
      ],
      image: "images/gemini-v2/27-workspace-context-proximity.jpg",
      durationInFrames: 189
    },

    // 3 — VO: "For most leaders, the friction isn't the work itself. It's constantly reassembling the context. The email thread ... the calendar invite."
    {
      layout: "centered-quote",
      text: "The friction isn't the work. It's constantly reassembling the context.",
      highlight: "reassembling the context",
      highlightFrame: 137,
      durationInFrames: 402
    },

    // 4 — VO: "Every time you turn to a separate AI tool, you upload files, paste in background, and explain the situation all over again."
    {
      layout: "label-title-body",
      label: "Separate AI Tools",
      title: "The Context Tax",
      body: [
        "Upload: The same files, again",
        "Paste: Background into every chat",
        "Explain: The whole situation from scratch"
      ],
      bodyTimings: [
        98,
        128,
        172
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      bodyCardIcons: [
        "rocket",
        "pencil",
        "chat-bubble-left-right"
      ],
      durationInFrames: 267
    },

    // 5 — VO: "Gemini can cut that context tax, for teams already working inside Google."
    {
      layout: "centered-quote",
      text: "Gemini cuts the context tax for teams already working inside Google.",
      highlight: "context tax",
      highlightFrame: 41,
      durationInFrames: 162
    },

    // 6 — VO: "There are two main ways to use it."
    {
      layout: "big-statement",
      text: "Two Ways to Use Gemini",
      animation: "fade",
      durationInFrames: 90
    },

    // 7 — VO: "First, Gemini as a standalone assistant, at gemini dot google dot com. Use it to brainstorm ... You can also connect supported apps ..."
    {
      layout: "label-title-body",
      label: "Mode 1",
      title: "Standalone Assistant",
      body: [
        "gemini.google.com",
        "Brainstorm, research, analyze files, create images and prototypes",
        "Connect supported apps for more context"
      ],
      bodyTimings: [
        107,
        190,
        399
      ],
      image: "images/gemini-v2/01-gemini-overview.jpg",
      durationInFrames: 569
    },

    // 8 — VO: "The second is where it gets strategic. Gemini is built right into Google Workspace. It shows up in Gmail, Docs, Sheets, Slides, Drive, and Meet."
    {
      layout: "label-title-body",
      label: "Mode 2",
      title: "Built into Workspace",
      body: [
        "Gmail, Docs, Sheets, Slides, Drive, Meet"
      ],
      bodyTimings: [
        194
      ],
      image: "images/gemini-v2/02-gemini-in-gmail.png",
      imageSwaps: [
        {
          from: 217,
          src: "images/gemini-v2/03-gemini-in-docs.png"
        },
        {
          from: 238,
          src: "images/gemini-v2/04-gemini-in-sheets.png"
        },
        {
          from: 262,
          src: "images/gemini-v2/05-gemini-in-slides.png"
        },
        {
          from: 287,
          src: "images/gemini-v2/06-gemini-in-drive.png"
        },
        {
          from: 313,
          src: "images/gemini-v2/07-gemini-in-meet.jpg"
        }
      ],
      durationInFrames: 349
    },

    // 9 — VO: "Google calls this contextual layer Workspace Intelligence. It lets Gemini draw on relevant information across your Workspace apps, while respecting your existing access permissions and organizational controls."
    {
      layout: "label-title-body",
      label: "The Context Layer",
      title: "Workspace Intelligence",
      body: [
        "Draws on context: Relevant information across your Workspace apps",
        "Respects access: Existing permissions and organizational controls"
      ],
      bodyTimings: [
        148,
        260
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: [
        "sparkles",
        "check"
      ],
      durationInFrames: 402
    },

    // 10 — VO: "Beyond the basics, Gemini offers several capabilities built for business workflows."
    {
      layout: "big-statement",
      text: "Key Features",
      animation: "fade",
      durationInFrames: 171
    },

    // 11 — VO: "Deep Research runs multi-source research and turns it into detailed reports, drawing on the web, your connected Workspace data, and the documents you provide."
    {
      layout: "label-title-body",
      label: "Research",
      title: "Deep Research",
      body: [
        "Multi-source research, detailed reports",
        "Web, Workspace data, and your documents"
      ],
      bodyTimings: [
        41,
        151
      ],
      image: "images/gemini-v2/08-deep-research-workspace.png",
      durationInFrames: 297
    },

    // 12 — VO: "Gemini Live lets you hold real-time voice conversations, with camera and screen sharing on supported devices."
    {
      layout: "label-title-body",
      label: "Voice",
      title: "Gemini Live",
      body: [
        "Real-time voice conversations",
        "Camera and screen sharing"
      ],
      bodyTimings: [
        51,
        116
      ],
      image: "images/gemini-v2/09-gemini-live-camera.png",
      imageSwaps: [
        {
          from: 116,
          src: "images/gemini-v2/28-gemini-live-camera-demo.png"
        }
      ],
      durationInFrames: 225
    },

    // 13 — VO: "And Gemini Notebook helps you organize, explore, and synthesize information from a set of sources."
    {
      layout: "label-title-body",
      label: "Sources",
      title: "Gemini Notebook",
      body: [
        "Organize, explore, and synthesize",
        "Grounded in a set of sources"
      ],
      bodyTimings: [
        47,
        145
      ],
      image: "gemini-notebook-research/images/08-curated-notebook-and-studio.png",
      durationInFrames: 195
    },

    // 14 — VO: "For creating, Canvas gives you a dedicated space to draft, edit, and refine documents, code, and interactive prototypes."
    {
      layout: "label-title-body",
      label: "Create",
      title: "Canvas",
      body: [
        "Draft, edit, and refine",
        "Documents, code, and prototypes"
      ],
      bodyTimings: [
        97,
        154
      ],
      image: "images/gemini-v2/12-canvas-code-and-preview.png",
      durationInFrames: 258
    },

    // 15 — VO: "And you can generate and edit images, diagrams, infographics, even video, just by describing what you want."
    {
      layout: "label-title-body",
      label: "Create",
      title: "Images and Video",
      body: [
        "Images, diagrams, and infographics",
        "Even video, from a description"
      ],
      bodyTimings: [
        57,
        143
      ],
      image: "images/gemini-v2/13-nano-banana-2.png",
      imageSwaps: [
        {
          from: 104,
          src: "images/gemini-v2/14-nano-banana-infographic.png"
        },
        {
          from: 143,
          src: "images/gemini-v2/16-omni-video-example.webp"
        }
      ],
      durationInFrames: 219
    },

    // 16 — VO: "Then there's automation."
    {
      layout: "big-statement",
      text: "Automation",
      animation: "fade",
      durationInFrames: 72
    },

    // 17 — VO: "Skills are reusable instructions that teach Gemini a specific workflow, so you stop rewriting the same prompt."
    {
      layout: "label-title-body",
      label: "Automation",
      title: "Skills",
      body: [
        "Reusable instructions for a workflow",
        "Stop rewriting the same prompt"
      ],
      bodyTimings: [
        29,
        152
      ],
      image: "gemini-skills/images/02-skills-page.png",
      imageSwaps: [
        {
          from: 110,
          src: "gemini-skills/images/04-leadership-skill-form.png"
        }
      ],
      durationInFrames: 225
    },

    // 18 — VO: "Scheduled Actions handle recurring tasks, like a daily email summary or a regular research briefing."
    {
      layout: "label-title-body",
      label: "Automation",
      title: "Scheduled Actions",
      body: [
        "Recurring tasks, on a schedule",
        "Daily email summaries, research briefings"
      ],
      bodyTimings: [
        35,
        81
      ],
      image: "images/gemini-v2/18-scheduled-actions-list.jpg",
      imageSwaps: [
        {
          from: 81,
          src: "images/gemini-v2/19-scheduled-action-editor.jpg"
        }
      ],
      durationInFrames: 183
    },

    // 19 — VO: "And Workspace Studio lets teams build multi-step workflows across Google Workspace, without writing code."
    {
      layout: "label-title-body",
      label: "Automation",
      title: "Workspace Studio",
      body: [
        "Multi-step workflows across Workspace",
        "No code required"
      ],
      bodyTimings: [
        76,
        166
      ],
      image: "images/gemini-v2/17-workspace-studio-workflow.png",
      durationInFrames: 220
    },

    // 20 — VO: "Which features you see depends on your account type, subscription, region, and admin settings."
    {
      layout: "label-title-body",
      label: "Availability",
      title: "Depends on Your Setup",
      body: [
        "Account type",
        "Subscription",
        "Region",
        "Admin settings"
      ],
      bodyTimings: [
        58,
        83,
        119,
        138
      ],
      image: "images/gemini-v2/24-workspace-plans-licensing.png",
      durationInFrames: 191
    },

    // 21 — VO: "Gemini also offers different models ... Hydrogen ... Neon ... Carbon ... Which ones you get depends on your account and Workspace license."
    {
      layout: "label-title-body",
      label: "The Models",
      title: "Different Models, Different Work",
      titleNote: "Options vary by account and license",
      titleNoteDelay: 481,
      body: [
        "Hydrogen: Speed and everyday tasks",
        "Neon: Complex reasoning and analysis",
        "Carbon: The most demanding problems"
      ],
      bodyTimings: [
        111,
        224,
        341
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      bodyCardIcons: [
        "bolt",
        "lightbulb",
        "star"
      ],
      durationInFrames: 597
    },

    // 22 — VO: "Now, privacy."
    {
      layout: "big-statement",
      text: "Privacy",
      animation: "fade",
      durationInFrames: 72
    },

    // 23 — VO: "On a personal Google account, you can manage your Gemini activity and history, and review how Google uses your interactions to improve its AI."
    {
      layout: "label-title-body",
      label: "Personal Accounts",
      title: "Your Data Controls",
      body: [
        "Manage Gemini activity and history",
        "Review how your interactions improve Google AI"
      ],
      bodyTimings: [
        68,
        154
      ],
      image: "images/gemini-v2/23-personal-privacy-notice.jpg",
      durationInFrames: 270
    },

    // 24 — VO: "Qualifying Workspace editions come with enterprise data protections. Google doesn't use customer data to train ... And Gemini respects your existing Workspace permissions, security policies, and admin controls."
    {
      layout: "label-title-body",
      label: "Workspace Customers",
      title: "Enterprise Protection",
      body: [
        "Enterprise protections: On qualifying Workspace editions",
        "No training without permission: Customer data is not used to train models",
        "Your controls apply: Permissions, security policies, admin controls"
      ],
      bodyTimings: [
        76,
        142,
        358
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      bodyCardIcons: [
        "check",
        "x",
        "sliders"
      ],
      durationInFrames: 537
    },

    // 25 — VO: "The practical rule: when you're working with sensitive business information, use your organization's approved account, and follow its AI and data-handling policies."
    {
      layout: "centered-quote",
      text: "With sensitive information, use your organization's approved account and follow its AI policies.",
      highlight: "approved account",
      highlightFrame: 164,
      durationInFrames: 309
    },

    // 26 — VO: "Gemini is available on both personal Google accounts and Workspace accounts. Individuals can start free ... For organizations, each Workspace plan ..."
    {
      layout: "label-title-body",
      label: "Access",
      title: "Personal and Workspace",
      body: [
        "Individuals: Start free, paid plans unlock more",
        "Organizations: Gemini integration varies by Workspace plan"
      ],
      bodyTimings: [
        152,
        352
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: [
        "user",
        "trending"
      ],
      durationInFrames: 600
    },

    // 27 — VO: "To compare your options, check Google's AI subscriptions page, or the Google Workspace pricing page."
    {
      layout: "label-title-body",
      label: "Compare Plans",
      title: "Find Your Option",
      body: [
        "gemini.google/subscriptions",
        "workspace.google.com/pricing"
      ],
      bodyTimings: [
        52,
        131
      ],
      bodyRight: true,
      bodyCards: true,
      bodyCardIcons: [
        "sparkles",
        "compare"
      ],
      durationInFrames: 210
    },

    // 28 — VO: "If your team already lives in Google Workspace, Gemini's edge isn't the smartest model. It's the context it already has."
    {
      layout: "centered-quote",
      text: "Gemini's edge isn't the smartest model. It's the context it already has.",
      highlight: "context it already has",
      highlightFrame: 182,
      durationInFrames: 282
    },
  ],
};
