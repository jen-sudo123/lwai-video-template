# Day 4 · Designing the workflow: storyboard (draft 1)

## Video brief
- **Audience:** leaders in the Lead with AI course, moving from Level 1 (experimenting) to Level 2 (integrating)
- **Goal:** viewer can name the two mindset shifts, run a task through GED-RT, and match it to the right kind of AI
- **Platform / length:** course module, 3:38 (existing VO, `out/audio/day4-designing-the-workflow.mp3`, 218.4s)
- **Engine:** Remotion custom composition `DesigningWorkflow` (`src/compositions/DesigningWorkflow.tsx`, `src/kit`), 3s green title card, then VO clock `t` = transcript seconds
- **Style:** animate the idea itself, no bullet slides. One visual thread runs through the whole video:
  **a leader's week of task cards**. The cards get filtered, matched to an AI "team", and placed into a workflow.
- **Assets:** none beyond the VO. Product names (Gemini, Copilot, NotebookLM, deep research) are text chips, not logos.

## AIDA map
| Phase | Time | Scenes |
|---|---|---|
| Attention | 0:00–0:13 | 1–2 the question, "theoretical" |
| Interest | 0:13–1:30 | 3–8 Level 1 → 2, two shifts, the new question, GED-RT reveal |
| Desire | 1:30–3:02 | 9–12 the five filters, tasks pass, task → AI matching board |
| Action | 3:02–3:38 | 13–15 Level 2 workflow, teaser, four-step foundation |

## Scenes (cue = VO second of the word named)

| # | Time | VO | Visual (beats @ cue) |
|---|---|---|---|
| 0 | title 3s | n/a | Green title card: label **DAY 4**, title **Designing the workflow** |
| 1 | 0.0–8.3 | "The most practical question… where do I actually use AI in my day-to-day work?" | A leader's week appears as a calendar grid. Task cards drop into the days one by one: *Board update, Inbox triage, 1:1 prep, Budget review, Weekly report, Vendor comparison…* (0.5–4.0). Prompt box types **"Where do I actually use AI?"** @4.6. Lime marker on **day-to-day work** @6.8 |
| 2 | 8.4–13.5 | "until you can answer that… everything else stays very theoretical" | AI buzzwords float above the calendar (*agents, prompts, models, copilots*) @10.8, drift up and blur to grey @12.1 "theoretical". The calendar stays sharp: the answer lives in the work |
| 3 | 13.5–28.3 | Fluency matrix: "experimentation in level one to real integration in level two… stops being something you try occasionally… part of how work gets done" | Five-step fluency staircase (AiFluency style). **Level 1 · Experimentation** lights @16.8, arrow climbs to **Level 2 · Collaboration** @19.5. Below it, a week timeline: scattered single AI sparks "try occasionally" @23.7 then join into one continuous lime thread through the week @25.3 "part of how work actually gets done" |
| 4 | 28.3–34.7 | "before the how… two major shifts in how we think about it" | Big serif **2** counts up @31.6. Two face-down cards slide in @32.3 "shifts", labelled *Shift 1 · Shift 2* |
| 5 | 34.7–53.9 | Shift 1: "from AI as a tool to AI as a team member… top 1%… digital teammate, something or maybe even someone" | Card 1 flips. A wrench icon labelled **Tool** @37.0 morphs into a name-badge card **Team member** @38.6. Chip **Top 1% of AI leaders** @40.3. Strikethrough on *one-off tool* @44.1. Badge gains a title **Digital teammate** @47.9. Text swap: *something* @49.6, crossed out and replaced by *someone* @51.0 |
| 6 | 53.9–72.4 | Shift 2: "one AI tool or team member… teams of AI, not dozens of products, but AI roles aligned to different parts of their work" | Card 2 flips. A single badge @58.0 multiplies into a **team of five role badges** @63.2. A pile of generic product chips @65.8 gets swept away @66.5 "not dozens of products". Badges retitle as roles @67.5: **Drafter · Assistant · Automator · Librarian · Analyst**, each sliding under a column of work @69.2 "different parts of their work" |
| 7 | 72.4–84.4 | "change the question from which AI tool should I be using today to which part of my work… deserve AI support and what kind of AI is best for it?" | Prompt box: **"Which AI tool should I use today?"** typed @74.4, struck through @77.7. New question types @77.9: **"Which parts of my work deserve AI support, and what kind of AI fits?"** Marker on *my work* @78.9 and *what kind of AI* @81.7 |
| 8 | 84.4–90.1 | "our framework for AI adoption, which is GED-RT" | Label *Framework for AI adoption* @85.9. Five letter tiles **G E D R T** stamp in left to right across 87.8–89.0 |
| 9 | 90.1–99.0 | "Before choosing a tool or a feature, you need to choose the task… helps you by asking" | The week's task cards return and queue up on the left; the GED-RT tiles form a filter gate in the middle. Text: **Choose the task before the tool** @93.3 "choose the task" |
| 10 | 99.0–128.5 | The five questions | The gate expands. Each letter lights up in turn with its definition and a small animation: **G · General**, no hidden or specialist context @99.9 (puzzle piece snaps in); **E · Error-friendly**, mistakes are reviewable and editable @106.9 (draft with an edit cursor fixing a word); **D · Digital** @111.9 (doc @113.4, message @114.0, sheet @114.5, system @115.1 icons pop); **R · Recurring**, shows up often or eats outsized time @117.0 (calendar ticks repeat every week); **T · Toil**, low-joy work you wouldn't miss @123.4 (a grey task card sighs and dims, then the definition writes on) |
| 11 | 128.5–141.0 | "Tasks that meet those criteria are strong candidates… once a task passes that filter, choosing the tool becomes much simpler" | Task cards run through the gate @129.0. Five checkmarks tick per passing card; *Board update* and *1:1 prep* bounce back (fail on G). Passing cards glow lime @131.8 "strong candidates" and slide right @136.3 "passes that filter" |
| 12 | 141.0–182.0 | Task type → kind of AI | **Matching board**: passed task cards (left) connect to the role badges from scene 6 (right) with drawn lime lines. **Fast thinking, drafting, rewriting** @143.2 → **Chat-based AI** @146.0. **Lives in emails and docs** @150.0 → **Embedded AI** @153.3, chips *Gemini* @156.9, *Copilot* @158.0. **Same workflow every week** @160.1 → **Automation** @162.8. **Answers from many documents** @166.8 → **Retrieval AI** @169.8, chip *Gemini Notebook* @172.1 (VO still says "NotebookLM", see open question 4). **Comparison and analysis** @174.9 → **Analyst AI** @177.3, chip *Deep research* @180.2 |
| 13 | 182.0–197.4 | "Level two… AI consistently integrated in your GED-RT work, preparing, organizing, and accelerating steps before you, as the leader, step back in to judge and feedback" | One workflow lane, left to right. AI badges take the first three steps: **Prepare** @189.5, **Organize** @190.3, **Accelerate** @191.1. A baton hands over to a **You, the leader** step @193.5, which lights **Judge & feedback** @195.4 |
| 14 | 197.4–205.6 | "the next shift is even bigger… rethinking the entire workflow itself now that AI is part of the system" | The lane lifts and its steps reshuffle into a new order @201.0 "rethinking". Tag: **Next: rethinking the workflow** @202.3 |
| 15 | 205.6–218.4 | "the foundation remains this: know the work, choose the right tasks, match the tasks to the right kind of AI, and then place AI into the flow" | Four-step stack, each echoing an earlier visual: **Know the work** @208.4 (calendar icon), **Choose the right tasks** @209.8 (GED-RT gate), **Match tasks to the right AI** @211.7 (link line), **Place AI into the flow** @214.3 (lane). Lime marker on *flow* @215.6; hold to end |

## Open questions
1. **Framework spelling and the R:** the VO says "GEDRT" and never says the word for R ("something that shows up often…"). Draft uses **GED-RT** and **R · Recurring**. Is that right?
2. **Presenter avatar:** include the avatar circle top right (needs the avatar footage on Drive), or motion only?
3. **Role names** in scene 6 (*Drafter · Assistant · Automator · Librarian · Analyst*) are mine, mapped to the five AI types in scene 12. Keep, or use the AI type names throughout?
4. **"NotebookLM" → "Gemini Notebook":** on-screen chip changed. The VO still says "NotebookLM" @172.1: keep the VO as is, or patch that word?
