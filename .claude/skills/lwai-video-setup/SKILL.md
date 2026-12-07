---
name: lwai-video-setup
description: First-run setup and kickoff for someone new to making Lead with AI videos in this repo. Checks the machine (tools, npm packages, Google Drive access, ElevenLabs connector, a test render), fixes what it can, then walks the person into their first video. Use when someone says "set me up", "first time", "get me ready to make a video", pastes the setup prompt from ONBOARDING.md, or invokes /lwai-video-setup.
---

# LWAI video setup

The person is probably new to this repo and may not be technical. Speak plainly, one step at a time,
and never paste secrets into chat. Read `CLAUDE.md` before starting; it is the source of truth for the process.

## 1. Check the machine

Run `bash scripts/setup-check.sh` and read the PASS/FAIL lines.

| Failure | Fix |
|---|---|
| ffmpeg / npm packages / test render | Run `bash scripts/cloud-setup.sh` (cloud) or `npm ci` (local), then re-run the check.  |
| `Google Drive: RCLONE_CONFIG_GDRIVE_TOKEN not set` | They need their **own** token (never someone else's: it opens that person's whole Drive). Walk them through ONBOARDING.md "Google Drive access": folder shared with them, `rclone authorize "drive"` on their own computer, token saved as the environment variable `RCLONE_CONFIG_GDRIVE_TOKEN` in their **personal** cloud environment's settings. Never ask them to paste the token into chat. The variable applies from the next session start, so they start a new session after saving it. |
| `Google Drive: ... can't be read` | The media folder isn't shared with the Google account they signed in with (ask the folder owner for Editor access), or the token expired (run `rclone authorize "drive"` again and replace the variable). |
| Test render fails on fonts / `ERR_CERT_AUTHORITY_INVALID` | Cloud only: the check already uses `scripts/chrome-via-proxy.sh`; confirm `HTTPS_PROXY` is set. |
| Test render fails on network to `storage.googleapis.com` / `remotion.media` | The environment's network blocks the Chrome download. In a cloud session, propose adding those hosts (environment tools: `get_environment` then `update_environment` / `create_environment`). Locally, check the internet connection. |

If this is a cloud session and `scripts/cloud-setup.sh` had to be run by hand, suggest saving it as the environment's
setup script (`bash scripts/cloud-setup.sh`) so the next session starts ready.

Then check **ElevenLabs** (voiceovers are generated through the connector, model `eleven_v4`, one take):
- Search for the ElevenLabs connector tools (ToolSearch `ElevenLabs creative_list_voices`).
- Not connected: tell them to add the ElevenLabs connector in Claude (Settings → Connectors) and sign in with the Lead with AI ElevenLabs account, then start a new session. Skip if they'll always bring their own voiceover.
- Connected: call `creative_list_voices` and confirm **Daan** (`mY3gNkLi7iAw6IzipDpw`) is there. If not, their ElevenLabs account needs access to that voice.
- Don't generate any audio as a test; it costs credits.

Re-run the check until everything they need passes. Show them `out/stills/setup-check.png`: a green title card
with the Lead with AI logo means rendering works.

## 2. Orient them (short)

In under 10 lines tell them:
- Their part: bring a script and any screen recordings, approve three times (storyboard, preview, "render it").
- Claude's part: storyboard, voiceover, building scenes, syncing to the VO, previews (always a Claude artifact link with picture and VO in sync).
- Two styles: **slide video** (branded scenes, quick) or **demo video** (screen recordings with zoom/clicks, slower).
- Media lives in Google Drive. New raw files go in the Drive `dumping/` folder; Claude pulls them into `public/<video-name>/`, and pushes new voiceovers and finished renders back to Drive.
- Nothing renders until they say so. Work is saved by committing and pushing before the session ends.

Point them to `ONBOARDING.md` for the full guide.

## 3. Start the first video

Ask, in one message:
1. Video name (short, kebab-case). Check it against `src/data/` and the IDs in `src/Root.tsx` for collisions.
2. The script (paste it), and whether they already have a voiceover.
3. Slide or demo style (offer to recommend one from the script).
4. What media they have and whether it's in `public/<video-name>/` yet.

Then follow the **New video workflow** in `CLAUDE.md`, starting with the storyboard table for approval
(use the `lwai-video-storyboarding` skill). Keep every approval gate. Never render without an explicit go-ahead.
