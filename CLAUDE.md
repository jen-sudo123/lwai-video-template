# LWAI Video Template

Remotion 4 project for Lead with AI course videos. 1920×1080, 30fps, IBM Plex Serif + Public Sans.
Each video is a composition: a data file `src/data/<name>.ts` exporting a `VideoData`, registered in `src/Root.tsx`.

## Where things live

| Path | What |
|---|---|
| `src/scenes/` | Scene components. Props in `types.ts`, Zod schemas in `schemas.ts`, router in `SceneRenderer.tsx` |
| `src/Video.tsx` | Composition entry (audio, continuous `clipSrc` background, zoom) |
| `src/compositions/` | Custom one-off composition components (AiFluency, AdvancedModelsChatGPT, ClaudeSkills, ...) |
| `src/kit/` | Demo kit for custom compositions: timing helpers, animated `AppWindow` for screenshots, icons, UI mocks. See `src/kit/README.md` |
| `src/tokens.ts` | Design tokens: `safeMargin: 80`, `lime500: #66C61C`, `titleGreen: #4a7c2f` |
| `src/data/` | Per-video data files, scripts (`*.script.txt`) and Whisper transcripts (`*.transcript.*`) |
| `public/` | Media. **Not in git** — lives in Google Drive (see below) |
| `out/` | Renders. Not in git — pushed to Drive `renders/` |

## Media: Google Drive, not git

All media (`public/`, plus the old `public-full/` archive) is stored in the Google Drive folder
`16DRNL5bx8kQ1dm3B2L648WRGbuLxI9YX` (rclone remote `gdrive:`), laid out as:

```
gdrive:public/...   mirror of public/ (same subpaths the data files reference)
gdrive:renders/     finished MP4s from out/
gdrive:dumping/     new raw assets dropped in for the next video
```

- `scripts/assets-pull.sh <CompositionId>` — download only the files that composition references.
  `scripts/assets-pull.sh --all` pulls everything (~4 GB, avoid).
- `scripts/assets-push.sh` — upload new/changed files in `public/` (and `public-full/` if present). Never deletes on Drive.
- `scripts/assets-push.sh --renders` — upload `out/*.mp4` to `gdrive:renders/`.
- `scripts/cloud-setup.sh` — setup script for Claude Code on the web (installs rclone, npm deps, Chrome).

Before working on a composition, pull its assets. After adding media (new VO, screen recording, images), push.
A missing-asset render error almost always means the pull was skipped.

## New video workflow

1. Raw assets arrive in `gdrive:dumping/` (locally: `../dumping/`). Pull with `rclone copy gdrive:dumping dumping`.
2. Organize into `public/<video-name>/` (`video/`, `images/`, `audio/`). Data files reference paths relative to `public/`
   (`clipSrc: 'video/<name>/<name>.mp4'`, `audioSrc: 'audio/<name>.mp3'`).
3. Create `src/data/<name>.ts`, register in `src/Root.tsx`. **Check for composition-ID and filename collisions first**
   (e.g. `AiSkills` vs the old `Skills`).
4. Check your own work with CLI stills across scenes (Studio isn't available in cloud sessions):
   `npx remotion still src/index.ts <CompId> out/stills/<n>.png --frame=N`
5. **Show the user every preview as a Claude artifact** (see "Previews" below), never as stills or files in chat.
6. **Never render without the user's explicit go-ahead**, even after they approve a preview. Approving ≠ render.
7. Render, then `scripts/assets-push.sh --renders` so the user can get the file from Drive.
8. **Get the code onto `main`.** Each video is built on its own session branch; one that never merges is invisible to the
   next session (by Dec 2026, ~70 videos sat on unmerged branches). Before ending the session, ask the user whether to open a
   PR to `main`. Shared code (`src/kit`, `src/scenes`, `preview/`, `CLAUDE.md`): extend it with optional props that keep
   existing videos identical, never fork a per-video copy.

Render command (local Mac: 8 GB RAM, so concurrency 1; close Studio first):
```
npx remotion render src/index.ts <CompId> out/<name>.mp4 --chrome-mode=chrome-for-testing --concurrency=1 --timeout=120000
```

## VO timing (most time-consuming part — get it right)

- Whisper once, save next to the data file: `whisper public/audio/<name>.mp3 --model small --word_timestamps True` → `src/data/<name>.transcript.*`.
- Scene start frame = sum of previous `durationInFrames`. Local frame = `round((word_t − scene_start_s) × 30)`.
- **`audioStartFrame` trims the file:** `Video.tsx` uses `<Audio startFrom={audioStartFrame}>` inside `<Sequence from={audioStartFrame}>`.
  So the audio must be pre-padded with exactly `audioStartFrame/30` s of silence (`ffmpeg -i in.wav -af "adelay=2000:all=1" out.wav` for 60),
  and Whisper run on the UNPADDED original. Don't change `Video.tsx` — other videos depend on the trim.
  Verify with a short render + `ffmpeg -af silencedetect`.
- Anchor each reveal to the word the card actually names, not the sentence start. Default no lead for bodyCards;
  ~8 frames lead for 18-frame fades. Tolerance ≤ 15 frames.
- Audit every `*Timings` array (`bodyTimings`, `itemTimings`, `left/rightBodyTimings`, `left/rightPromptTimings`) after the first pass.

## Voiceover (ElevenLabs)

Use the `lwai-voiceover` skill. **Generate through the ElevenLabs connector, not the REST API/curl.**
- Tool: `creative_generate_speech`, `model_id: "eleven_v4"`, **`generations_count: 1` (one take only)**.
- Default voice **Daan** `mY3gNkLi7iAw6IzipDpw` (confirm it appears in `creative_list_voices`).
- v4 has no `voice_settings`, no `speed` and no `<break>` tags. Pace with punctuation, ellipses and `[pause]` / `[short pause]` tags;
  keep audio tags sparing (plain text sounds most natural). Never call it twice to retry: each call charges a new generation.
- Show a storyboard table (scene / title / VO line) for approval before generating.
- Scripts in `src/data/<id>.script.txt`; audio saved to `public/audio/<id>.mp3`.
- Transcribe for timing with the connector's `creative_transcribe_audio` (word timestamps).

## Previews (always a Claude artifact)

Every preview the user reviews opens as a Claude artifact: a live Remotion `Player` with the VO, scene list and seek bar.
- Data-file videos: `node preview/build.mjs <data-name>` → `out/previews/<data-name>.html`, then publish it with the artifacts
  `publish_files` tool (`as: "index.html"`, title `<Video Title> · Video Preview`, icon `video`). Republish to the same slug for
  later rounds (pass `base_version`) so the user keeps one link per video.
- The page inlines all media as data URIs and drives the player from a plain `<audio>` element (seeked to `audio.currentTime`
  each frame), so picture and VO can't drift. Works before the VO exists (plays silently on a timer track).
- Pages are capped at 16 MiB. Background clips are re-encoded small; if the builder warns about size, shorten/drop clips or split.
- `audioInserts` aren't played in the preview (main VO only). Pull assets first: missing media is listed as a warning.
- Custom compositions (`src/compositions/`): `node preview/build-composition.mjs <Name> [vo.mp3] [out.html]`, the one builder
  for every custom composition. **Don't write a per-video builder**: extend this one instead. The module exports `<Name>`
  (taking `audioSrc`, `'none'` = no `<Audio>`), `<NAME>_DURATION_S`, `<NAME>_TITLE_FRAMES` and `<NAME>_SCENES`
  (`[startSecondInVo, label][]`, the preview's scene index). A shorter constant prefix (`GEMINI_GMAIL_*`) works if it's the
  only one. Screenshots/clips referenced via `staticFile` (literal paths or `dir/${name}` helpers) are inlined automatically;
  the VO defaults to the `staticFile('audio/…')` the composition plays. `PREVIEW_TITLE='…'` overrides the page title.
- `preview/build-gallery.mjs`: a page of stills (style frames for `lwai-creative-direction`), not a video preview.
- Stills (`remotion still`) are for Claude's own checks; show them only if the user asks for a specific frame.

## Demo style (custom compositions)

For screenshot walkthroughs and concept-heavy videos, build a custom composition with `src/kit` instead of
slide scenes — `src/compositions/ClaudeSkills.tsx` is the reference. Read `src/kit/README.md` first.

**Before building, pick the look with the `lwai-creative-direction` skill**: 2–3 directions as style frames, checked against
its style log so each video differs from the last ones (brand rules stay fixed). Log the chosen direction after approval.

- One clock: `t` = VO seconds; every cue is the second of the word it names (from the transcript).
- Screenshots go in `AppWindow`: zoom to what the VO names, click what it says to click, spotlight what to look at,
  STEP caption underneath. Coordinates are the screenshot's pixels — pass its real `imgW`/`imgH`, verify with stills.
- Concept scenes animate the idea itself (folder tree builds, toggle switches, document fills in) rather than bullet cards.
- For a data-file video, the same screenshot treatment is the `app-window` scene layout (times from scene start).
- Preview for the user: a Claude artifact, see "Previews" below.

## Brand + layout rules

- 80px safe margin on every edge; right-aligned text ends at x = 1840; vertically centred right columns start at y ≥ 160–190.
- `title-card-green` is ONLY for the opening card. Section headings mid-video use white `big-statement` (hero, kinetic).
- No bare em-dashes in on-screen text — replace ` — ` with `, ` or a space.
- `@remotion/media` is NOT installed. Use `OffthreadVideo` from `remotion` (`Video` doesn't render visibly).
- No presenter avatar overlay: it was retired as a standard in Dec 2026 and removed from the template. Don't add one back.

## Scene gotchas

- `bodyCards: true` only works paired with `bodyRight: true` or `imageLeft: true`. 4+ cards → add `bodyCardCompact: true` (else overflows 1080px).
  `bodyCardIcons`: `user`, `briefcase`, `building-office`, `bolt`, `eye`.
- `label-title-body` with `image`: don't combine with `bodyRight + bodyCards` (both want the right side).
- `split-contrast`: `highlights[].from` must match `rightBodyTimings`.
- `ThinkingTraceUI`: pass `callouts: []` to hide the panel.
- `ChecklistSlide`: `label` renders between the title prefix and the lime `titleHighlight` word.
- `TitleCardGreen`: omit `subtitle` for title-only.
- `ThreeModeColumns`: column entry is triggered by the first `highlights` entry with `value === index`.
- `centered-image-caption`: default `objectFit: 'cover'`; use `'contain'` for full screenshots.

### screenshot-walkthrough
- For demos delivered as screenshots (no screen recording). Plays them like a recording: a cursor glides to each
  `events[]` target (1920×1080 px), `click: true` adds a press + lime ripple, and a shot starting ≤ 12 frames after a
  click opens with a zoom from the click point (other shot changes crossfade). `zoomKeyframes` = clip zoom semantics.
- Pad screenshots to 1920×1080 first. Time clicks to the word that names the control; aim them at the cursor baked
  into the next screenshot so the two line up. Example + generator: `src/data/copilot-studio-test-inspect-improve.build.py`.

### video-clip
- VideoData-level `clipSrc` = one continuous background video; each scene's `videoStartTime` is the trim offset.
  With `clipSrc` set, the video and `clipZoomKeyframes` are rendered by `Video.tsx`, NOT `VideoClip.tsx` (`skipVideo` forced true).
- `clipZoomKeyframes`: `{ startFrame, scale, originX, originY }` — **origin is 0–100 percent, not 0–1.**
  30-frame lerp between keyframes. `startFrame: -30` starts a scene already zoomed. Measure origin from a real still.
- `overlayPosition`: `bottom` (default) | `top` | `right` | `top-right` | `center`. `panelLayout: 'text-left'` = white panel on left 46%.
- `bodyOpenFrom: N` — items with timing ≥ N render as open white text on the video.
- `openBodyVariant: 'quote'` with 2+ body items lays them out in a ROW and they collide. One item per scene; split scenes instead.
- White open-text looks invisible in Studio preview (video is at the composition layer) — check with a CLI still.
- Demo footage: default to clean `video-clip` scenes (no label/title/body card). For long concept-heavy demos,
  offer top explanation cards (`overlayPosition: 'top'`, label + 2-line title ≤ ~30 chars/line) — ask, don't assume.

## Cloud sessions (Claude Code on the web)

- Setup script: `bash scripts/cloud-setup.sh`. Env vars: `RCLONE_CONFIG_GDRIVE_TOKEN`. ElevenLabs comes from the connector (no key needed).
- Network must allow: `www.googleapis.com`, `oauth2.googleapis.com`, `downloads.rclone.org`, `api.elevenlabs.io`,
  `storage.googleapis.com` + `remotion.media` (Chrome download), plus npm/GitHub defaults.
- No Remotion Studio and no Whisper: verify with `remotion still`, transcribe with the ElevenLabs connector's `creative_transcribe_audio` (word timestamps).
- Stills/renders fail on fonts (`ERR_CERT_AUTHORITY_INVALID`) because Remotion's Chrome bypasses the session proxy:
  add `--browser-executable=scripts/chrome-via-proxy.sh` to `remotion still` / `remotion render`.
- Nothing on the cloud machine survives the session: push media and renders to Drive, commit code before finishing.
- Renders: concurrency can go above 1 here (max = `nproc`, usually 4), but keep `--timeout=120000`.
  The wrapper reads `$HTTPS_PROXY` at launch (the port changes when the container restarts) and also works in the
  Node API (`browserExecutable`). Never use `ignoreCertificateErrors`.
- `eleven_v4` takes ≤ 5,000 characters per generation: split a longer script at a scene boundary, generate each part
  (one take each, through the connector), join them with a short gap, then transcribe the joined file.
- `assets-push.sh --renders` copies `out/` recursively; previews go in `out/preview/` → `gdrive:renders/preview/`.

## Local Mac only

- Desktop is iCloud-synced: cold reads of node_modules crawl and `public-full/` files may be evicted (0 bytes).
- Remotion Studio: `npx remotion studio --port=3000 --no-open`. Never kill a server already on 3000/3001 without asking — it may be another session's.
