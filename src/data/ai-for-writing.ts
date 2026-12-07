import { VideoData } from '../scenes/types';

// AI for Writing: concept lesson, slide scenes only (no screen recording)
// Audio:      audio/ai-for-writing.mp3   279.41s (ElevenLabs v4, Daan, one take)
// Script:     src/data/ai-for-writing.script.txt
// Transcript: src/data/ai-for-writing.transcript.json (ElevenLabs Scribe, word timestamps)
//
// Every reveal timing = round((word_start - scene_start) * 30), anchored on the word the card names.
//
//  #   layout              start(s)  dur(f)   VO
//  1   title-card-green       0.0     117    "AI for writing is a real shift..."
//  2   label-title-body       3.9     270    two bottlenecks
//  3   label-title-body      12.9     222    four roles
//  4   process-steps         20.3     351    bullets -> one-pager -> audiences
//  5   checklist-slide       32.0     450    before you write
//  6   label-title-body      47.0     519    why AI writes well
//  7   split-contrast        64.3     513    what it draws on / what it can still get wrong
//  8   big-statement         81.4     222    mental model
//  9   three-mode-columns    88.8    1554    three ways to work
// 10   process-steps        140.6    1581    six-step workflow
// 11   label-title-body     193.3     333    sound like you
// 12   label-title-body     204.4     276    capture preferences once
// 13   centered-quote       213.6     477    guardrail instruction
// 14   big-statement        229.5     138    still verify
// 15   checklist-slide      234.1     477    watch for
// 16   label-title-body     250.0     267    look closer
// 17   label-title-body     258.9     246    confidentiality
// 18   takeaway-stack       267.1     369    close
//                               total 8382

export const aiForWriting: VideoData = {
  audioSrc: 'audio/ai-for-writing.mp3',
  scenes: [
    // 1: "AI for writing is a real shift in how people work."
    {
      layout: 'title-card-green',
      label: 'LEAD WITH AI',
      title: 'AI for Writing',
      durationInFrames: 117,
    },

    // 2: "It tackles two common bottlenecks... the blank page, and turning complex thinking
    //     into clear language under time pressure."
    {
      layout: 'label-title-body',
      label: 'WHY IT MATTERS',
      title: 'Two common\nwriting bottlenecks',
      body: [
        'The blank page',
        'Turning complex thinking into clear language, under time pressure',
      ],
      bodyTimings: [85, 125],
      bodyRight: true,
      bodyCards: true,
      durationInFrames: 270,
    },

    // 3: "Used well, AI becomes your always-available thinking partner, drafter, editor, and reviewer."
    {
      layout: 'label-title-body',
      label: 'USED WELL',
      title: 'An always-available\nwriting partner',
      body: ['Thinking partner', 'Drafter', 'Editor', 'Reviewer'],
      bodyTimings: [95, 130, 158, 181],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      durationInFrames: 222,
    },

    // 4: "If you can express your core idea in a few bullets, AI can turn it into a structured
    //     one-page message. And it can adapt that message for different audiences..."
    {
      layout: 'process-steps',
      label: 'FROM IDEA TO MESSAGE',
      title: 'Start with a few bullets',
      steps: [
        { title: 'Your bullets', body: 'Your core idea, in a few lines' },
        { title: 'One-page message', body: 'AI turns it into a structured draft' },
        { title: 'Every audience', body: 'Adapted for each reader, without starting over' },
      ],
      stepTimings: [70, 135, 223],
      activeTimings: [70, 135, 223],
      horizontal: true,
      cardStyle: true,
      durationInFrames: 351,
    },

    // 5: "You can also bring AI in before you write a single word. Ask it to challenge your
    //     argument, find gaps in your reasoning, or anticipate how your audience will respond."
    {
      layout: 'checklist-slide',
      label: 'BEFORE YOU WRITE',
      title: 'Sharpen your thinking first',
      titleHighlight: 'first',
      items: [
        'Challenge your argument',
        'Find gaps in your reasoning',
        'Anticipate how your audience will respond',
      ],
      itemTimings: [137, 187, 241],
      durationInFrames: 450,
    },

    // 6: "So why is AI so good at writing? ... how strong openings work, how arguments flow,
    //     how summaries land, and how strategic documents are structured."
    {
      layout: 'label-title-body',
      label: 'WHY AI WRITES WELL',
      title: 'It learned the patterns\nof effective communication',
      body: [
        'How strong openings work',
        'How arguments flow',
        'How summaries land',
        'How strategic documents are structured',
      ],
      bodyTimings: [325, 364, 407, 461],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      durationInFrames: 519,
    },

    // 7: "AI can increasingly draw on your previous conversations, your preferences, your documents,
    //     and your connected work sources. But it can still misread your intent, miss important
    //     nuance, or produce something that sounds convincing... without being accurate."
    {
      layout: 'split-contrast',
      leftLabel: 'IT CAN DRAW ON',
      leftBodies: [
        'Previous conversations',
        'Your preferences',
        'Your documents',
        'Connected work sources',
      ],
      leftBodyTimings: [99, 140, 181, 209],
      rightLabel: 'BUT IT CAN STILL',
      rightBodies: [
        'Misread your intent',
        'Miss important nuance',
        'Sound convincing without being accurate',
      ],
      rightBodyTimings: [293, 361, 435],
      highlights: [
        { from: 0, value: 'left' },
        { from: 293, value: 'right' },
      ],
      durationInFrames: 513,
    },

    // 8: "The right mental model? Let AI accelerate the writing, while you keep ownership of the judgment."
    {
      layout: 'big-statement',
      label: 'THE RIGHT MENTAL MODEL',
      text: 'AI accelerates the writing.\nYou own the judgment.',
      highlight: 'You own the judgment.',
      size: 'title',
      animation: 'fade',
      lineTimings: [83, 145],
      durationInFrames: 222,
    },

    // 9: "There are three ways to work with AI for writing. First, conversational writing...
    //     Second, native document editing... Third, collaborative writing workspaces...
    //     These approaches increasingly overlap, and many AI platforms now support all three."
    {
      layout: 'three-mode-columns',
      label: 'THREE WAYS TO WORK',
      title: 'Three ways to work with AI for writing',
      columns: [
        {
          label: 'FIRST',
          title: 'Conversational writing',
          body: ['Brainstorm and structure arguments', 'Draft and explore ways to land your message'],
        },
        {
          label: 'SECOND',
          title: 'Native document editing',
          body: ['AI works inside your documents', 'Revise, restructure, pull in sources, format'],
        },
        {
          label: 'THIRD',
          title: 'Collaborative workspaces',
          body: ['A shared, editable space for long-form', 'Targeted revisions, no full regeneration'],
        },
      ],
      highlights: [
        { from: 119, value: 0 },
        { from: 454, value: 1 },
        { from: 899, value: 2 },
        { from: 1420, value: [0, 1, 2] },
      ],
      durationInFrames: 1554,
    },

    // 10: "Whichever approach you use, a good writing workflow follows six steps. One: set the target...
    //      Six: finalize like a leader..."
    {
      layout: 'process-steps',
      label: 'THE WORKFLOW',
      title: 'Six steps for writing with AI',
      steps: [
        { title: '1  Set the target', body: 'Audience, purpose, tone, length' },
        { title: '2  Provide raw material', body: 'Bullets, notes, documents, past communications' },
        { title: '3  Challenge your thinking', body: 'Find gaps, question assumptions, anticipate objections' },
        { title: '4  Request a specific output', body: '"A 200-word leadership update with a clear ask and next steps"' },
        { title: '5  Iterate with direct edits', body: 'Shorten 30%, sharpen the opening, add risks, cut jargon' },
        { title: '6  Finalize like a leader', body: 'Verify facts, restore your voice, approve only what you stand behind' },
      ],
      stepTimings: [169, 361, 589, 834, 1086, 1369],
      horizontal: true,
      cardStyle: true,
      titleSize: 48,
      durationInFrames: 1581,
    },

    // 11: "Now, how do you make AI writing sound like you? Give it examples... writing that reflects
    //      your voice, your organization's standards, or the quality you expect."
    {
      layout: 'label-title-body',
      label: 'MAKE IT SOUND LIKE YOU',
      title: 'Give AI examples',
      body: ['Your voice', "Your organization's standards", 'The quality you expect'],
      bodyTimings: [201, 225, 283],
      bodyRight: true,
      bodyCards: true,
      durationInFrames: 333,
    },

    // 12: "You can also capture these preferences in personalization instructions, or in reusable
    //      Skills where they're supported. That way, you don't have to explain them every time."
    {
      layout: 'label-title-body',
      label: 'MAKE IT SOUND LIKE YOU',
      title: 'Capture it once,\nreuse it every time',
      body: ['Personalization instructions', 'Reusable Skills, where supported'],
      bodyTimings: [62, 130],
      bodyRight: true,
      bodyCards: true,
      durationInFrames: 276,
    },

    // 13: "To reduce the risk of AI inventing things, add an instruction like this: Use only the
    //      information and sources provided. Don't invent facts, figures, commitments, or quotes.
    //      And flag any missing information or assumptions for my review."
    {
      layout: 'centered-quote',
      text: "Use only the information and sources provided.\nDon't invent facts, figures, commitments, or quotes.\nFlag any missing information or assumptions for my review.",
      attribution: 'Add this to your prompt',
      animation: 'fade',
      lineTimings: [158, 250, 365],
      durationInFrames: 477,
    },

    // 14: "That helps reduce errors... but you still need to verify the output."
    {
      layout: 'big-statement',
      text: 'Fewer errors.\nYou still verify.',
      highlight: 'You still verify.',
      size: 'title',
      animation: 'fade',
      durationInFrames: 138,
    },

    // 15: "Finally, maintain your quality standards... Watch for formulaic sentences, excessive hedging,
    //      vague claims, filler, and language that just doesn't sound like you."
    {
      layout: 'checklist-slide',
      label: 'QUALITY STANDARDS',
      title: 'Signals to watch for',
      titleHighlight: 'watch for',
      items: [
        'Formulaic sentences',
        'Excessive hedging',
        'Vague claims',
        'Filler',
        "Language that doesn't sound like you",
      ],
      itemTimings: [259, 305, 343, 382, 409],
      durationInFrames: 477,
    },

    // 16: "Treat these as signals to look closer. Focus on clarity, specificity, credibility... and
    //      whether the message genuinely reflects your thinking."
    {
      layout: 'label-title-body',
      label: 'LOOK CLOSER',
      title: 'What to focus on',
      body: ['Clarity', 'Specificity', 'Credibility', 'Does it reflect your thinking?'],
      bodyTimings: [96, 124, 150, 214],
      bodyRight: true,
      bodyCards: true,
      bodyCardCompact: true,
      durationInFrames: 267,
    },

    // 17: "Be mindful of confidentiality when you share sensitive information, and always think
    //      through the implications of what AI has written."
    {
      layout: 'label-title-body',
      label: 'STAY RESPONSIBLE',
      title: 'Before you share,\nand before you send',
      body: [
        'Be mindful of confidentiality with sensitive information',
        'Think through the implications of what AI has written',
      ],
      bodyTimings: [40, 170],
      bodyRight: true,
      bodyCards: true,
      durationInFrames: 246,
    },

    // 18: "Use AI to sharpen your thinking, build momentum, and compress your writing cycles.
    //      But remember... you remain responsible for the accuracy, authenticity, and impact..."
    {
      layout: 'takeaway-stack',
      label: 'THE TAKEAWAY',
      title: 'Use AI to write better, faster',
      takeaways: [
        { kicker: 'Sharpen', text: 'your thinking' },
        { kicker: 'Build', text: 'momentum' },
        { kicker: 'Compress', text: 'your writing cycles' },
        { kicker: 'Own', text: 'the accuracy, authenticity, and impact' },
      ],
      timings: [32, 81, 110, 209],
      durationInFrames: 369,
    },
  ],
};
