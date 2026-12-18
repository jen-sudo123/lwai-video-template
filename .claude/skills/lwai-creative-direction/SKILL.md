---
name: lwai-creative-direction
description: Choose a fresh, on-brand visual direction for a Lead with AI video before building it, so videos don't all follow the same path. Proposes 2–3 distinct directions (metaphor, layout grammar, motion, signature moment, kit components), each shown as style frames for approval, checks them against the style log of past videos, and writes the chosen direction brief that the build follows. Use when starting a custom composition or concept-heavy video, when the user asks for a more creative or different look, or says "not the same as last time".
---

# LWAI Creative Direction

Pick the look of a video **on purpose, before building**. Brand rules stay fixed; everything else is a choice,
and the choice must differ from recent videos.

Use it after the script/VO exists (or at least the script) and before writing the composition.
Pairs with: `lwai-voiceover` (before), the demo kit in `src/kit` (build), `CLAUDE.md` (timing, previews, render).

## What is fixed vs. what varies

**Fixed: never trade these for creativity** (details in `references/brand-guardrails.md`):
- White background only: no gradients, textures, patterns, tinted or dark scenes.
- IBM Plex Serif 400 for headings and statements (sentence case, tight tracking); Public Sans for UI, labels, body.
- Lime `#66C61C` / `#D0F8AB` is an accent (markers, dots, bars, a progress line): never heading or body text.
- 80px safe margin; LWAI logo bottom-left with clearspace, nothing over it; green title card opens the video.
- No bare em-dashes on screen; real screenshots stay truthful (no faked UI states, no invented numbers).

**Varies per video: this is where the creativity goes:**
1. **Metaphor**: the one idea the whole video is built around (blueprint, route map, newsroom, workbench, …).
2. **Layout grammar**: how a typical frame is built (split column, full-bleed object, centred statement, annotated page, stage with props).
3. **Camera and motion**: slow push-ins, snap cuts, things assembling, paper sliding in, a continuous pan across one canvas.
4. **Scene linking**: chapter cards, one continuous canvas, objects morphing from scene to scene, a recurring "home" frame.
5. **Type voice**: huge kinetic statements vs. quiet editorial captions; how big the serif gets and how often.
6. **Signature moment**: one scene per video people remember (the staircase of thinking levels, a route that draws itself, a before/after wipe).
7. **Component mix**: which kit pieces carry the video (see `src/kit/README.md`).

## Workflow

### 1. Read the material
- Script / transcript, and the screenshots or assets available (`public/<id>/`).
- Name the video's **core shift** in one line: what does the viewer believe or do differently after? The metaphor should express that shift.
- Note what must be shown literally (UI steps to click) vs. what can be conceptual.

### 2. Check the style log
Read `references/style-log.md`. Collect the last 3 videos' metaphor, layout grammar, scene linking and signature moment.

**Freshness rules** (each proposed direction must pass all):
- Metaphor not used in the last 5 videos.
- Differs from EACH of the last 3 videos on at least 3 of the 7 axes.
- Default layout grammar (text column left, screenshot window right) is the main grammar of at most one of the last 3 videos.
  If it was used in the last video, it may carry at most 40% of scenes in the next.
- Signature moment type not repeated from the last 3.

### 3. Propose 2–3 directions
Use `references/directions.md` as a starting menu, combine or invent. Make the directions **genuinely different
from each other** (not three variations of one idea). For each, write:

| Field | Content |
|---|---|
| Name | 2–4 words, e.g. "Blueprint", "The route", "Newsroom desk" |
| Core idea | One sentence linking the metaphor to the video's core shift |
| Layout grammar | Typical frame, plus how screenshots appear (AppWindow, DocZoom, Device, full-bleed) |
| Motion and linking | Camera style, transitions, what recurs |
| Signature moment | The one scene and at which VO line |
| Components | Which kit pieces, and any new one needed |
| Scene sketch | 5–8 bullets: section → what's on screen |
| Freshness | Which axes differ from the last 3 videos |
| Risk | What could go wrong (too abstract, slows the demo, hard to time) |

Recommend one, and say why in one line.

### 4. Show style frames, not just words
For each direction, build **3 style frames** (opening, a screenshot/demo moment, the signature moment) as a scratch
composition (`src/compositions/scratch/StyleFrames<Id>.tsx`, a `makeScene` with ~3s per frame, registered in `Root.tsx`
temporarily). Render stills with `npx remotion still … --browser-executable=scripts/chrome-via-proxy.sh` (cloud) and
build one gallery page:

```
node preview/build-gallery.mjs --title "<Video> · Style directions" --out out/previews/<id>-directions.html \
  "A · Blueprint|out/stills/<id>/a1.png" "A · Blueprint|out/stills/<id>/a2.png" …
```

Publish it as a Claude artifact (`publish_files`, `as: index.html`, icon `palette`) and ask the user to pick
(or mix: "A's metaphor with C's signature moment"). Keep it to one question.

### 5. Write the direction brief
Save `src/data/<id>.direction.md` with the chosen fields + the final scene sketch mapped to VO timestamps.
The build follows it; deviations get noted in the brief.

### 6. Build, then log
- Build the composition with the kit (`src/kit/README.md`), following CLAUDE.md for timing, preview and render.
- Delete the scratch style-frame composition and its `Root.tsx` entry once the direction is chosen.
- After the user approves the preview, append a row to `references/style-log.md` (date, id, all 7 axes, components used,
  one-line "what worked / what to avoid next time").

## Quality bar (check stills before showing anything)
- The metaphor is visible in the first 5 seconds and returns at least twice; it isn't just a title.
- Scene rhythm varies: alternate dense and sparse frames; at least one frame where a single statement or object fills the screen.
- Every animation is cued to the word it shows (transcript seconds); nothing moves without a reason.
- Screenshots: always moving (zoom, annotate, click, scroll), coordinates verified on stills.
- No more than ~40% of scenes share the same layout grammar.
- Brand guardrails pass (`references/brand-guardrails.md` checklist).

## Don'ts
- Don't decorate to look creative: no background patterns, colour fields, gradients, or emoji. Creativity = composition, metaphor, motion, scale.
- Don't let the metaphor hide the product: when the VO says "click Connect", show the real UI.
- Don't propose directions you can't build with the kit in the time available. If one needs a new component, say so and estimate it.
- Don't skip the style log update: it's what keeps the next video different.
