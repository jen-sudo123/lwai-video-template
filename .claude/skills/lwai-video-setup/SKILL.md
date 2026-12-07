---
name: lwai-video-setup
description: First-run setup and kickoff for someone new to making Lead with AI videos in this repo. Checks the machine (tools, npm packages, ElevenLabs key, a test render), fixes what it can, then walks the person into their first video. Use when someone says "set me up", "first time", "get me ready to make a video", pastes the setup prompt from ONBOARDING.md, or invokes /lwai-video-setup.
---

# LWAI video setup

The person is probably new to this repo and may not be technical. Speak plainly, one step at a time,
and never paste secrets into chat. Read `CLAUDE.md` before starting; it is the source of truth for the process.

## 1. Check the machine

Run `bash scripts/setup-check.sh` and read the PASS/FAIL lines.

| Failure | Fix |
|---|---|
| ffmpeg / npm packages / test render | Run `bash scripts/cloud-setup.sh` (cloud) or `npm ci` (local), then re-run the check. The script warns that Google Drive isn't connected. Ignore that: Drive is handled outside this workflow. |
| Test render fails on fonts / `ERR_CERT_AUTHORITY_INVALID` | Cloud only: the check already uses `scripts/chrome-via-proxy.sh`; confirm `HTTPS_PROXY` is set. |
| Test render fails on network to `storage.googleapis.com` / `remotion.media` | The environment's network blocks the Chrome download. In a cloud session, propose adding those hosts (environment tools: `get_environment` then `update_environment` / `create_environment`). Locally, check the internet connection. |
| `ELEVENLABS_API_KEY not set` | Cloud: ask for it with `request_credential` (host `api.elevenlabs.io`, header `xi-api-key`) if that tool exists, else tell them to add it as an environment secret. Local: tell them to `export ELEVENLABS_API_KEY=...` in their shell profile. Skip if they'll always bring their own voiceover. |
| ElevenLabs 401 "Received both headers" | A connected ElevenLabs connector already authenticates this host. Voiceover generation works through the connector (`creative_generate_speech`, `creative_transcribe_audio`); note that and move on. |
| ElevenLabs 401 / 403 otherwise, or 404 on the voice | The key is wrong or the account can't see the **Daan** voice (`mY3gNkLi7iAw6IzipDpw`). They need access on the Lead with AI ElevenLabs account. |

If this is a cloud session and `scripts/cloud-setup.sh` had to be run by hand, suggest saving it as the environment's
setup script (`bash scripts/cloud-setup.sh`) so the next session starts ready.

Re-run the check until everything they need passes. Show them `out/stills/setup-check.png`: a green title card
with the Lead with AI logo means rendering works.

## 2. Orient them (short)

In under 10 lines tell them:
- Their part: bring a script and any screen recordings, approve three times (storyboard, preview, "render it").
- Claude's part: storyboard, voiceover, building scenes, syncing to the VO, previews.
- Two styles: **slide video** (branded scenes, quick) or **demo video** (screen recordings with zoom/clicks, slower).
- Media goes in `public/<video-name>/` (`video/`, `images/`, `audio/`). Getting files there is up to them.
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
