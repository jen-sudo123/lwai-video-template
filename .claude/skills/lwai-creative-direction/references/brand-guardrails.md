# Brand guardrails for videos (fixed in every direction)

Source of truth: `.claude/skills/lwai-brand/` (README, `references/design-rules.md`, `rules/remotion.md`) and `src/tokens.ts`.
This is the video-specific checklist. Run it on stills before showing a preview.

## Canvas
- [ ] Background is pure white `#FFFFFF` in every scene. Cards may be white with a light border (`#E4E4E4`) or `#FAFAF7`
      for a "paper" surface inside a frame; never a tinted full-screen field, gradient, texture or pattern.
- [ ] 80px safe margin on all edges (text, cards, devices, labels). Right-aligned text ends at x = 1840.
- [ ] LWAI logo bottom-left (`<LogoFooter />`, 48px), clearspace = icon height, nothing overlaps it, top layer.
- [ ] Green title card (`TitleCardGreen`) opens the video.

## Type
- [ ] Headings, statements, big numbers: IBM Plex Serif 400, sentence case, letter-spacing about -0.04em.
- [ ] UI text, labels, body, captions: Public Sans 400/600. Long text never in serif.
- [ ] Eyebrow labels: Public Sans 600, small caps-style tracking (the `.kit-label` with the lime dash).
- [ ] Sizes on 1920×1080: statements 96–130px, scene headings 64–80px, body 28–36px, captions ≥ 18px.
- [ ] No bare em-dashes in on-screen text.

## Colour
- [ ] Text is black `#000` / ink, or grey `#6B6B6B`–`#888` for support. Lime never colours headings or body text.
- [ ] Lime `#66C61C` = accents only: marker sweeps, dots, progress, active state, a single bar. `#D0F8AB` = soft highlight fills.
- [ ] Deep green `#3F7A1F` only for small accents (arrows, borders, tiny labels) and the title card.
- [ ] Third-party UI colours appear only inside real screenshots.

## Content truth
- [ ] Screenshots are real and unaltered; zoom/annotate/click them but don't fake states.
- [ ] Numbers on screen come from the script or a cited source; sample figures are labelled as samples.
- [ ] Localised screenshots (currency, language) are checked: don't show a currency the audience won't use.
- [ ] Product names and plan names match the VO.
