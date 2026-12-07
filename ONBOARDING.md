# Making a Lead with AI video: onboarding

This guide covers how to **create** a video in this repo with Claude Code.
Moving files to and from Google Drive is not covered here; handle that however you prefer.

You mostly direct and approve. Claude does the building: it already knows the brand rules, scene layouts
and timing rules from `CLAUDE.md` and the skills in `.claude/skills/`.

---

## 0. Quick start: let Claude set you up

1. Get access to the GitHub repo `jen-sudo123/lwai-video-template`.
2. Open **Claude Code** on that repo (claude.ai/code → new session → pick the repo, or `claude` in a local clone).
3. Paste this as your first message:

```
Set me up to make Lead with AI videos. Run /lwai-video-setup: check this machine, fix what you can,
check my ElevenLabs connector, then start my first video with me.
```

Claude runs a check, installs what's missing, confirms ElevenLabs is connected, does a test render
(a green "Setup check" title card) and then asks about your first video. The rest of this guide explains what happens after that.

---

## 1. Before your first video

What Claude can't do for you:

- [ ] Access to this GitHub repo (`jen-sudo123/lwai-video-template`)
- [ ] The **ElevenLabs connector** added in Claude (Settings → Connectors), signed in to an ElevenLabs account with access to the **Daan** voice

What the setup step handles (for reference if you set it up by hand):

- A Claude Code on the web environment for this repo:
  - Setup script: `bash scripts/cloud-setup.sh`
  - Network allowlist: `storage.googleapis.com`, `remotion.media` (plus the npm/GitHub defaults)
- Check anytime with `bash scripts/setup-check.sh`.

---

## 2. What you start with

| You bring | Where it goes |
|---|---|
| The script (text) | Paste it into the chat, Claude saves it to `src/data/<name>.script.txt` |
| Screen recordings / screenshots / images | `public/<video-name>/video/`, `images/` |
| Avatar clip (optional) | `public/<video-name>/avatar.mp4` |
| An existing voiceover (optional) | `public/audio/<name>.mp3`; otherwise Claude generates one |

Pick a short kebab-case name for the video (e.g. `claude-projects`). Claude checks it doesn't clash with an existing one.

---

## 3. The process (6 steps, 3 approvals)

### Step 1: Kick off
Open a session on the repo and say something like:

> New video: `claude-projects`. Script below. Screen recordings are in `public/claude-projects/video/`.
> It's a demo walkthrough. Storyboard it first.

Tell Claude which **style** you want:
- **Slide video:** branded scenes (title cards, bullet cards, comparisons, checklists). Fast. Good for concept lessons.
- **Demo video:** screenshots/recordings with zoom, cursor clicks and spotlights (like `ClaudeSkills`). Better for tool walkthroughs. Takes longer.
- Not sure? Ask Claude to recommend one.

### Step 2: Storyboard ✅ *Approval 1*
Claude shows a table: **scene / on-screen title / VO line / layout**.
Check: does each scene say one thing? Is on-screen text short? Does the order flow?
Push back freely. This is the cheapest point to change anything.

### Step 3: Voiceover
Once the storyboard is approved, Claude generates the VO through the ElevenLabs connector (Daan voice, `eleven_v4` model, one take) and transcribes it
to get the timestamp of every word. If the take isn't right, Claude asks before generating another (each take costs credits).
If you already have a VO, it skips generation and just transcribes it.

### Step 4: Build + timing
Claude creates `src/data/<name>.ts` (or a custom composition for demo videos), registers it, and lines every
on-screen reveal up with the word in the VO that names it.

### Step 5: Preview ✅ *Approval 2*
Claude publishes a **preview as a Claude artifact**: a link that opens a player with picture and voiceover in sync,
a seek bar and a scene list you can click. Each feedback round updates the same link.
Check:
- Text appears when it's said (not early, not late)
- Nothing touches the edges or overlaps
- Zooms and clicks land on the right part of the screen
- No typos, no em-dashes in on-screen text

Give feedback in plain words ("card 3 comes in too early", "zoom into the Share button instead"). Expect 1–3 rounds.

### Step 6: Render ✅ *Approval 3*
Claude **never renders without you explicitly saying so.** Approving the preview is not the same as "render".
Say "render it" when you're ready. The MP4 lands in `out/<name>.mp4`.

---

## 4. Rules of thumb

- **Approve the storyboard properly.** Most rework comes from changing scenes after the VO exists.
- **Timing is the slow part.** If something feels off-sync, say which scene and which word. Claude fixes it to the frame.
- **When you correct Claude on a preference, ask it to add the rule to `CLAUDE.md`.** That's how the process gets better for the next person.
- **Ask Claude to commit and push your work before you end the session.** Nothing on the cloud machine survives.
- Stuck or something looks broken? Tell Claude what you see. Most errors (missing file, font error) are covered in `CLAUDE.md`.

---

## 5. Useful prompts

- "Storyboard this script as a slide video. Show me the table before doing anything else."
- "Generate the voiceover with the LWAI voiceover skill."
- "Publish the preview."
- "Show me a still of scene 5." (for one exact frame)
- "Audit all the timings against the transcript."
- "Render it." *(only when you mean it)*
