---
version: alpha
name: "Refract"
description: "A liquid glass theme and plugins for Stremio Enhanced."
colors:
  primary: "#0071e3"
  on-primary: "#ffffff"
  surface: "#fdfdfd"
  on-surface: "#242424"
  error: "#b95850"
typography:
  body-md: { fontFamily: "Inter", fontSize: 16px, lineHeight: 24px }
rounded:
  control: 12px
  container: 16px
spacing:
  unit: 4px
---

# Refract

**Refract** is a liquid glass theme and plugins for Stremio Enhanced.

- **For:** people who use it often, as an everyday app
- **Screens:** something people explore and enjoy
- **Runs on:** desktop
- **Feel:** clean, modern, glassy (minimal, modern)
- **Style:** glassmorphism (frosted see-through panels)
- **Brand color:** Your brand color (#FFFFFF) marks links, selection and focus, and is on brand fills exactly, with dark text on it, because white text would be too faint. Buttons use your primary action color (#0071E3).
- **Decided:** 2 answers you gave, 6 picked for you; everything else uses sourced defaults
- **Standards:** 291 house standards followed (locked, house standards v4); see the Standards section
- **Next:** zoom into Colors, Typography, Layout, or stop here: each level works
- **Licence risks:** none found

> Generated from `opendesigner/state.json` and `opendesigner/decisions.md`. Made with OpenDesigner 0.3.2. `opendesigner/tokens/` is the source of truth. Change the system with `engine.py set ...` and `engine.py build`, not by editing this file (notes inside `<!-- od:keep -->` blocks survive). Each section opens with one plain sentence; open **More** for the designer and engineer detail.

## Overview

> Zoom: sketch (0 of 3), 5 decisions in this area. To zoom in, answer Q-dir-02.
<!-- od:zoom area=overview level=0 -->

**Refract feels minimal and modern. Screens are comfortable, in the glassmorphism style (frosted see-through panels).**
Designers: visual style: flat, tonal, glass · Code: `preset in state.json`

<details><summary>More</summary>

**Your answers here** (each one either sets tokens or is a rule for this section):
- Which overall look fits: flat, tonal, glass, neo-brutalist, soft, or bold and busy? **glassmorphism** (assumed; tokens; Q-dir-01)
- What are these screens mostly for: selling, getting work done, reading, or enjoying an experience? **Experience** (assumed; tokens; Q-scope-06)
- Where is the project now: an idea, being built, close to launch, or live with real users? **Live, with real users** (assumed; owner input; Q-scope-07)

**Intent.** A liquid glass theme and plugins for Stremio Enhanced.

- Audience: people who use it often, as an everyday app
- The memorable thing: not recorded yet (Q-brand-02)
- Surfaces: something people explore and enjoy
- Platforms: desktop; inputs: pointer, touch
- Direction: style glassmorphism (frosted see-through panels), built on preset glass; feel minimal, modern (your words: clean, modern, glassy)

**Principles (ranked).**
No principles recorded yet (Q-brand-07). Until they are, the dials act as the tie-breakers below.

**Dial positions.** Three posture dials set the overall stance. Five character dials fine-tune it.

- **Expression 25/100** (productive to expressive: productive): type ratio 1.25, hero moments: significant-moments, expressive motion: none, brand color role: reserved-accent, containment: whitespace.
- **Brand presence 50/100** (native to brand-led: balanced): typeface suggestion: open-neutral-face, brand color placement: accent+signature-surface, native component share about 80%, voice guidance: short.
- **Density 50/100** (spacious to compact: balanced): body 16px on the web, default control 48px, density mode spacious, icons 20px; hit areas never shrink.
- **Energy 40/100** (calm to energetic: leaning calm): standard easing [0.77, 0, 0.175, 1], duration multiplier 0.96, spring damping 1.0, heading weight 600 (the band gives 650; a page with two weights uses 600), navigation: neutral.
- **Roundness 70/100** (sharp to soft: soft): control radius 12px, icon corners rounded, caps round.
- **Depth 90/100** (flat to deep: deep): depth model: materials.
- **Colorfulness 36/100** (monochrome to vivid: leaning monochrome): scheme tonalSpot, accent chroma 22.8 (HCT), 1 accent(s), surfaces: neutral+one-accent.
- **Warmth 50/100** (cool/formal to warm/friendly: balanced): neutral tint chroma 0.0 at hue 264, borders: default, sentence-case, contractions allowed.

**Zoom by area** (sketch, broad, defined, detailed). You can stop at any level; each one works.

| Area | Zoom | Next questions |
|---|---|---|
| Colors | sketch | Q-color-02 |
| Typography | sketch | Q-type-01 |
| Layout | sketch | Q-space-01, Q-space-02, Q-space-03 |
| Elevation & Depth | sketch | Q-depth-01 |
| Shapes | sketch | Q-shape-01 |
| Components | sketch | Q-comp-01, Q-comp-02, Q-state-01 |
| Motion | sketch | Q-motion-01 |
| Modes and Themes | sketch | Q-theme-01, Q-theme-03 |
| Iconography and Imagery | sketch | Q-icon-01, Q-icon-02, Q-icon-06 |
| Content and Voice | sketch | Q-voice-01, Q-voice-02, Q-voice-03 |
| Accessibility | sketch | Q-aud-02, Q-aud-03, Q-aud-04 |
| Platforms and Devices | sketch | Q-plat-05, Q-plat-10, Q-plat-08 |

The tokens in `opendesigner/tokens/` (DTCG 2025.10 with `opendesigner.resolver.json`) are the source of truth. This file is a generated view.

Decisions: D-0004 (answers.Q-scope-07), D-0007 (answers.Q-aud-01), D-0010 (answers.Q-scope-06), D-0013 (macros), D-0015 (answers.Q-dir-01).

</details>

**Taste card.** How it looks and feels, in five lines for you, your team and any AI that builds with it. Nothing on it is invented: each line says where it comes from.
Designers: style brief, mood in words · Code: `taste.brief, taste.never`

| Line | What it says | From |
|---|---|---|
| In your words | Not given yet. Describe the look as a picture, not adjectives (for example, "a quiet library at night"). | not asked yet |
| Color | Buttons use your primary action color `#0071e3`; your brand color `#ffffff` marks links, selection and focus. Everything else stays neutral. Keep the accent to small areas, about 15% of a screen at most (a rule of thumb, DC-L15-03). | brand color; colorfulness 36/100 |
| Shape | Buttons and fields have 12px corners; cards have 16px corners. Controls and bars can be see-through glass, with solid fallbacks. | roundness 70/100, depth 90/100 |
| Motion | Leaning calm. Most movements take 200ms. They turn into fades when a person asks for less motion. | energy 40/100 |
| Never | Nothing yet. Say what it should never look like, or rate real screens in the taste poll. | not asked yet |

## Colors

> Zoom: sketch (0 of 3), 2 decisions in this area. To zoom in, answer Q-color-02.
<!-- od:zoom area=color level=0 -->

**Buttons use your primary action color `#0071e3`; your brand color `#ffffff` marks links, selection and focus.** Everything else stays neutral.
Designers: primary or brand accent · Code: `color.bg.accent`

<details><summary>More</summary>

**Intent.** Brand color `#ffffff` drives the accent ramp's hue; the Colorfulness dial (36) sets its chroma (scheme tonalSpot, peak HCT chroma 22.8). The brand's role is **reserved-accent** and it sits closest to accent step 9. Your brand color #FFFFFF marks links, selection and focus, and is on brand fills exactly (dark text on it, because white text would be too faint). Buttons use your primary action color (#0071E3).

**How ramps are built.** Each hue gets twelve steps in OKLCH, placed by contrast. Step 8 reaches at least 3:1 (edges and focus). Steps 10 and 11 reach the text minimum on backgrounds 1-4. Step 12 reaches at least 7:1. Steps 2-6 are spaced evenly in lightness between step 1 and step 7. Light and dark ramps are solved separately. Dark solids are lighter and carry dark text (dark mode is a separate mapping, never an inversion). Text minimum: 4.5:1 (WCAG 2.2 AA).

| Ramp | Light steps 1-12 | Solid carries |
|---|---|---|
| `accent` | `#fdfdfb` `#f5f4f0` `#eeebe3` `#e7e3d6` `#e1dac8` `#dad1bb` `#d3c9ae` `#928563` `#ffffff` `#fcebbc` `#71633d` `#3a3322` | dark |
| `action` | `#fbfdff` `#edf5ff` `#dfedff` `#d1e5ff` `#c3ddff` `#b5d4ff` `#a7ccff` `#4687dc` `#0071e3` `#0066ce` `#0055ae` `#123460` | light |
| `danger` | `#fffcfc` `#fbf2f1` `#fbe7e5` `#fbdcd8` `#fad1cc` `#f9c6bf` `#f8bbb3` `#bc726a` `#b95850` `#a84e46` `#8d4039` `#4f2925` | light |
| `info` | `#fbfdff` `#eef5fa` `#dfedf8` `#cfe6f7` `#bfdff6` `#aed7f5` `#9ed0f3` `#4a8cb8` `#057cb6` `#0070a5` `#005c8a` `#13374d` | light |
| `neutral` | `#fdfdfd` `#f4f4f4` `#ebebeb` `#e3e3e3` `#dadada` `#d2d2d2` `#c9c9c9` `#868686` `#757575` `#646464` `#575757` `#242424` | light |
| `success` | `#fafefb` `#eff5f0` `#e1efe3` `#d3e8d6` `#c4e2c9` `#b6dbbc` `#a7d4af` `#599365` `#318549` `#297840` `#1d6333` `#1c3a23` | light |
| `warning` | `#fffcf9` `#f8f4ed` `#f3eadd` `#efe1cb` `#ebd8ba` `#e6cfa8` `#e2c697` `#a48042` `#e7b55b` `#d5a652` `#845d03` `#43310f` | dark |

**Step-distance guarantee** (neutral, light; WCAG contrast of a foreground step on background steps 1-5):

| Foreground | on 1 | on 2 | on 3 | on 4 | on 5 |
|---|---|---|---|---|---|
| neutral 8 | 3.58 | 3.31 | 3.05 | 2.84 | 2.60 |
| neutral 9 | 4.53 | 4.19 | 3.86 | 3.59 | 3.30 |
| neutral 10 | 5.82 | 5.38 | 4.96 | 4.61 | 4.23 |
| neutral 11 | 7.10 | 6.57 | 6.06 | 5.63 | 5.17 |
| neutral 12 | 15.26 | 14.11 | 13.02 | 12.10 | 11.10 |

**States.** Hover is at least 1.15:1 from its fill and pressed at least 1.3:1, as shade steps (DC-L01-17). Where a color is unknown at design time, use the state opacities in `opacity.state.*`.

| Fill | Base | Hover | Pressed |
|---|---|---|---|
| `color.bg.action.primary` | `#0071e3` | `#0066ce` (1.18:1) | `#005ebe` (1.34:1) |
| `color.bg.accent.bold` | `#ffffff` | `#fcebbc` (1.18:1) | `#efddaf` (1.34:1) |

**Semantic roles** (use these, never the ramps):

| Token | Light | Dark | Use |
|---|---|---|---|
| `color.bg.accent.bold` | `#ffffff` | `#ffffff` | Solid accent fill. |
| `color.bg.accent.bold-hover` | `#fcebbc` | `#fdebb9` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.accent.bold-pressed` | `#efddaf` | `#f0ddac` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.accent.subtle` | `#eeebe3` | `#2a271f` | Selected rows, accent badges. |
| `color.bg.accent.subtle-hover` | `#e7e3d6` | `#342f23` | Hover on accent subtle fills. |
| `color.bg.accent.subtle-pressed` | `#e1dac8` | `#3d3726` | Pressed accent subtle fills. |
| `color.bg.action.primary` | `#0071e3` | `#2183f7` | Primary action from its own color input. |
| `color.bg.action.primary-hover` | `#0066ce` | `#3b91ff` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.action.primary-pressed` | `#005ebe` | `#519cff` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.brand` | `#ffffff` | `#ffffff` | Brand fill for signature surfaces; carries text.on-brand (brandAnchor rule, DC-L01-09). |
| `color.bg.danger.bold` | `#b95850` | `#bd6e65` | Danger solid fill. |
| `color.bg.danger.bold-hover` | `#a84e46` | `#cc7b72` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.danger.bold-pressed` | `#9f463e` | `#d6847b` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.danger.subtle` | `#fbe7e5` | `#332422` | Danger banner and badge background. |
| `color.bg.disabled` | `#ebebeb` | `#2d2d2d` | Disabled control fill. |
| `color.bg.field` | `#ffffff` | `#252525` | Text field fill: outlined fields sit on the raised surface (Q-form-01). |
| `color.bg.info.bold` | `#057cb6` | `#418bbb` | Info solid fill. |
| `color.bg.info.bold-hover` | `#0070a5` | `#4f98c9` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.info.bold-pressed` | `#006799` | `#59a2d3` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.info.subtle` | `#dfedf8` | `#1c2932` | Info banner and badge background. |
| `color.bg.inverse` | `#242424` | `#e9e9e9` | Tooltips and toasts: the inverted surface. |
| `color.bg.neutral.subtle` | `#ebebeb` | `#363636` | Secondary buttons, chips, hovered rows. |
| `color.bg.neutral.subtle-hover` | `#e3e3e3` | `#3f3f3f` | Hover: +1 step (DC-L01-17). |
| `color.bg.neutral.subtle-pressed` | `#dadada` | `#484848` | Pressed or selected: +2 steps (DC-L01-17). |
| `color.bg.success.bold` | `#318549` | `#519160` | Success solid fill. |
| `color.bg.success.bold-hover` | `#297840` | `#5e9e6c` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.success.bold-pressed` | `#1e7039` | `#68a876` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.success.subtle` | `#e1efe3` | `#1f2a21` | Success banner and badge background. |
| `color.bg.warning.bold` | `#e7b55b` | `#dfb772` | Warning solid fill. |
| `color.bg.warning.bold-hover` | `#d5a652` | `#f0c781` | Hover: one step, at least 1.15:1 from the solid (DC-L01-17). |
| `color.bg.warning.bold-pressed` | `#ca9c47` | `#fdd48e` | Pressed: at least 1.3:1 from the solid. |
| `color.bg.warning.subtle` | `#f3eadd` | `#2d261b` | Warning banner and badge background. |
| `color.border.accent` | `#928563` | `#8f8059` | Selected card or accent outline. |
| `color.border.danger` | `#bc726a` | `#b46f67` | Danger boundary, for example an invalid field (3:1). |
| `color.border.default` | `#c9c9c9` | `#484848` | Outline buttons and table grids (decorative; the label carries meaning). |
| `color.border.focus` | `#71633d` | `#fff6df` | Focus ring (3:1 against every surface, DC-L04-09). |
| `color.border.info` | `#4a8cb8` | `#4a88b1` | Info boundary, for example an invalid field (3:1). |
| `color.border.input` | `#868686` | `#808080` | Text field and select borders (3:1, DC-L01-16). |
| `color.border.separator` | `#e3e3e3` | `#363636` | Hairlines between table rows and list items, lighter than border.subtle; decorative, so never the only cue (DC-L23-05). |
| `color.border.strong` | `#868686` | `#808080` | Boundaries that are the only cue: inputs, checkboxes, switches (3:1, WCAG 1.4.11). |
| `color.border.subtle` | `#d2d2d2` | `#3f3f3f` | Dividers and card edges (decorative). |
| `color.border.success` | `#599365` | `#578d63` | Success boundary, for example an invalid field (3:1). |
| `color.border.warning` | `#a48042` | `#9d7c42` | Warning boundary, for example an invalid field (3:1). |
| `color.icon.accent` | `#71633d` | `#fff6df` | Selected and interactive icons. |
| `color.icon.default` | `#575757` | `#ababab` | Icons beside text; same color as secondary text (DC-L05-08). |
| `color.icon.on-accent` | `#242424` | `#151515` | Icons on solid accent fills. |
| `color.icon.subtle` | `#646464` | `#959595` | Decorative icons. |
| `color.overlay.scrim` | `#242424 @0.45` | `#000000` | Modal backdrop (DC-L04-18; Q-depth-06). |
| `color.surface.base` | `#fdfdfd` | `#1d1d1d` | The page background. |
| `color.surface.glass` | `#ffffff @0.72` | `#252525` | Glass for controls and navigation only, never content (DC-L04-15). |
| `color.surface.glass-dimming` | `#000000 @0.35` | `#000000` | 35% dimming under clear glass over bright content (S-L15-073). |
| `color.surface.glass-fallback` | `#ffffff` | `#2d2d2d` | Solid twin under Reduce Transparency and Increase Contrast (DC-L04-16). |
| `color.surface.nav` | `#fdfdfd` | `#1d1d1d` | Navigation on the page background. |
| `color.surface.overlay` | `#ffffff` | `#2d2d2d` | Menus, popovers, dialogs; always with elevation.floating or elevation.overlay. |
| `color.surface.raised` | `#ffffff` | `#252525` | Cards and panels on the page. |
| `color.surface.sunken` | `#f4f4f4` | `#151515` | Wells, code blocks, page gutters. |
| `color.text.accent` | `#71633d` | `#fff6df` | Accent text and selected labels. |
| `color.text.danger` | `#8d4039` | `#e6988f` | Danger text and icons; pair with an icon or label (DC-L01-15). |
| `color.text.disabled` | `#868686` | `#808080` | Disabled labels; exempt from contrast minimums (WCAG 1.4.3 exception). |
| `color.text.info` | `#005c8a` | `#70b3e1` | Info text and icons; pair with an icon or label (DC-L01-15). |
| `color.text.inverse` | `#ffffff` | `#151515` | Text on color.bg.inverse (tooltips, toasts). |
| `color.text.link` | `#71633d` | `#fff6df` | Links. Underline them in running text so color is not the only cue. |
| `color.text.on-accent` | `#242424` | `#151515` | Text and icons on color.bg.accent.bold* (auto-picked light or dark, S-L06-094). |
| `color.text.on-action` | `#ffffff` | `#151515` | Text on the primary action fill. |
| `color.text.on-brand` | `#242424` | `#151515` | Text on color.bg.brand. |
| `color.text.on-danger` | `#ffffff` | `#151515` | Text on bg.danger.bold. |
| `color.text.on-info` | `#ffffff` | `#151515` | Text on bg.info.bold. |
| `color.text.on-success` | `#ffffff` | `#151515` | Text on bg.success.bold. |
| `color.text.on-warning` | `#242424` | `#151515` | Text on bg.warning.bold. |
| `color.text.primary` | `#242424` | `#e9e9e9` | Body copy, headings, labels (guaranteed >= 7:1 on steps 1-5). |
| `color.text.secondary` | `#575757` | `#ababab` | Supporting text (guaranteed >= the text minimum on surfaces and neutral fills 1-4). |
| `color.text.success` | `#1d6333` | `#7eba8a` | Success text and icons; pair with an icon or label (DC-L01-15). |
| `color.text.tertiary` | `#575757` | `#ababab` | Captions and placeholders: the same grey as secondary, so text keeps three greys (primary, secondary, disabled; owner, 2026-11-05). |
| `color.text.warning` | `#845d03` | `#f8d191` | Warning text and icons; pair with an icon or label (DC-L01-15). |

**Use / avoid.**
- Use one solid accent fill per view for the primary action; spend chroma on small, meaningful elements.
- Avoid gray text on colored fills; use the matching `text.on-*` role.
- Avoid color as the only signal: pair status colors with an icon or label.
- Charts: no chart palette yet (Q-color-19). Take chart colors from the status and accent hues, and check them separately.

**Tailwind classes:** `bg-action-primary`, `hover:bg-action-primary-hover`, `active:bg-action-primary-pressed`, `text-on-action`, `bg-surface-base`, `bg-surface-raised`, `text-fg-primary`, `text-fg-secondary`, `text-fg-link`, `border-line-subtle`, `border-line-input`, `outline-line-focus`, `bg-danger-bold`.

Decisions: D-0012 (raw.brandColor), D-0027 (raw.primaryActionColor).

</details>

## Typography

> Zoom: sketch (0 of 3), 1 decision in this area. To zoom in, answer Q-type-01.
<!-- od:zoom area=typography level=0 -->

**Body text is 16px, and each larger size is about 1.25 times the one below.**
Designers: type scale: base size and ratio · Code: `font.size.14`

<details><summary>More</summary>

**Intent.** Body text is 16px; sizes follow `round(16 x 1.25^n)` for n from -2 to 4, reaching about 2.5x body (marketing surfaces in scope). Sizes: 13, 16, 20, 25, 31, 39px.

- Text face: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif. Licence status (hook H-type): **pending**.
- Licence by platform: text: Inter (open licence or system font: web, apps and self-hosting).
- Weights: body 400, label 400, heading 600 (two or three distinct weights per view).
- Emphasized variants: off (they turn on at Expression 67 and up, DC-L02-11).
- Line heights snap to a 4px grid: 1.5 up to 17px, 1.4 to 26px, 1.25 to 44px, 1.12 above.
- Letter spacing, one value per job (`font.tracking.*`): +0.02em at 11-12px, 0 for body, -0.01em from 32px, -0.02em from 48px.
- Capitals never get negative tracking: small capital labels +0.06em, capital headings 0 to +0.02em. Set `font` and `letter-spacing` together, or use the `.ds-text-*` classes: the `font` shorthand alone drops tracking.
- Text scaling: CSS sizes are rem, line heights unitless, so text scales to 200% (WCAG 1.4.4); containers must grow with it.
- Scripts: Latin only; add scripts in raw.scripts to get per-script line heights (DC-L02-25).
- Display scale (marketing surfaces): its own fluid sizes, `text.display.md` 32px on a phone to 48px at 1280px; `text.display.lg` 40px on a phone to 96px at 1280px. The hero takes at most two lines; section titles use `text.display.md`.
- Per page: at most 8 sizes, 3 weights (400, 600) and 2 families, whole px only (`limits` in `tokens/opendesigner.meta.json`).

| Style | Size/line (px) | Weight | Tracking | Use |
|---|---|---|---|---|
| `text.body.lg` | 20/28 | 400 | 0em | Long-form reading, onboarding copy. |
| `text.body.md` | 16/24 | 400 | 0em | Default UI text: forms, tables, descriptions. |
| `text.body.sm` | 13/20 | 400 | 0em | Helper text, timestamps, captions. |
| `text.code.md` | 16/24 | 400 | 0em | Code blocks, token names. |
| `text.code.sm` | 13/20 | 400 | 0em | Inline values, dense code rows. |
| `text.display.lg` | 96/108 | 600 | -0.02em | The hero line: one per page, at most two lines. |
| `text.display.md` | 48/52 | 600 | -0.02em | Section titles on marketing pages; one per section. |
| `text.headline.md` | 39/48 | 600 | -0.01em | Page and section titles. |
| `text.headline.sm` | 31/40 | 600 | 0em | Page and section titles. |
| `text.label.lg` | 16/24 | 400 | 0em | Button and control labels. |
| `text.label.md` | 13/20 | 400 | 0em | Small control labels, badges, dense tabs. |
| `text.label.sm` | 13/20 | 400 | 0.06em caps | Overlines in capitals with wide tracking (DC-L02-18). |
| `text.numeric.lg` | 25/36 | 600 | 0em | Key numbers: balances, KPIs. |
| `text.numeric.md` | 16/24 | 400 | 0em | Amounts and table figures: tabular digits line up in columns; right-align numeric columns. |
| `text.title.lg` | 25/36 | 600 | 0em | Card, panel and group titles. |
| `text.title.md` | 20/28 | 600 | 0em | Card, panel and group titles. |
| `text.title.sm` | 16/24 | 600 | 0em | Table headers, field-group titles. |

**Use / avoid.**
- Use at most three sizes and two weights in one view; let color and weight carry hierarchy before size.
- Avoid all caps for sentences and in scripts without case; use weight for emphasis there.

**Tailwind classes:** `text-body-md`, `text-label-lg`, `text-title-md`, `text-headline-md`.

Decisions: D-0003 (raw.textFace).

</details>

## Layout

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-space-01, Q-space-02, Q-space-03.
<!-- od:zoom area=layout level=0 -->

**Spacing comes in steps of 4px, and screens use spacious spacing by default.**
Designers: spacing scale, 0 to 96 · Code: `space.0 to space.96`

<details><summary>More</summary>

**Intent.** Everything sits on a 4px unit: ladder 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Density is a mode on the semantic layer (default **spacious**). Primitives and minimum tap areas never change.

| Density | inset xs/sm/md/lg/xl | section sm/md/lg | control sm/md/lg | row sm/md/lg/two-line | outer:inner |
|---|---|---|---|---|---|
| spacious (default) | 6 / 12 / 16 / 20 / 32 | 64 / 80 / 96 | 40 / 48 / 56 | 52 / 56 / 64 / 80 | 3.5 |
| comfortable | 4 / 8 / 12 / 16 / 24 | 32 / 40 / 64 | 32 / 40 / 48 | 44 / 48 / 56 / 72 | 2.5 |
| compact | 2 / 6 / 8 / 12 / 20 | 16 / 24 / 40 | 24 / 32 / 40 | 36 / 40 / 48 / 64 | 2.0 |

- Target sizes: pointer 24px, touch 44px; `size.target.min` is the floor for the primary input, and `space.target.gap` separates adjacent targets.
- Inner gaps stay below outer gaps (at least half), so grouping reads without borders (L15 P16).
- One container for the whole site: `layout.container.max` (1280px). Columns 4 / 8 / 12 (`layout.columns.*`), gutters 16 / 24px, margins 16 / 24px; paragraphs at most 65ch (`layout.measure.prose`), leads 52ch (DC-L03-15, DC-L03-16, DC-L02-17).
- Alignment: A centred hero is fine; within a section the heading and its content share one alignment.

**Use / avoid.**
- Parents own spacing (padding and gap); children never set outer margins.
- Avoid values off the ladder; if one is needed, add it as a decision.

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Elevation & Depth

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-depth-01.
<!-- od:zoom area=elevation level=0 -->

**Controls and bars can be see-through glass, with solid fallbacks.**
Designers: flat, shadowed, tonal or glass · Code: `$extensions.opendesigner.model`

<details><summary>More</summary>

**Intent.** Depth 90/100 selects the **materials** model. Shadow alpha in light mode is 0.221; dark mode doubles it and lifts surfaces by lightness instead (sunken, base, raised, overlay).

| Token | Layers (x y blur spread) | Use |
|---|---|---|
| `elevation.raised` | 0 0 2 0, 0 1 2 0 | Cards that lift on hover, sticky headers, dragged rows. |
| `elevation.floating` | 0 0 2 0, 0 4 8 0 | Menus, popovers, dropdowns. |
| `elevation.overlay` | 0 0 2 0, 0 14 28 0 | Dialogs and sheets (with color.overlay.scrim). |

- Borders: 1px default, 2px selected and focus, 4px emphasis; width changes use an inset shadow so layout does not jump.
- Stacking: page < raised < floating (menus) < overlay (dialogs with `color.overlay.scrim`).
- Glass is for controls and navigation only, with `color.surface.glass-fallback` under Reduce Transparency and more contrast (the CSS swaps it in, with no blur). Only `color.text.primary` and `color.icon.default` go on glass; both are checked over black and white content behind it (STD-visual-details-13).

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Shapes

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-shape-01.
<!-- od:zoom area=shape level=0 -->

**Buttons and fields have 12px corners; cards have 16px corners.**
Designers: corner radius, sharp to pill · Code: `radius.control, CSS border-radius`

<details><summary>More</summary>

**Intent.** Roundness 70/100 gives controls a **12** radius; details 6px, containers 16px, overlays 24px, people full. Controls under 32px tall use `radius.control-sm` (8).
Buttons are **rounded**; square and pill corners are a choice (Q-shape-01), never a default.

- One corner per kind of thing: `radius.control` for buttons and CTAs, inputs, selects, chips, toggles, tabs, carousel arrows; `radius.container` for cards, panels, photos and media; `radius.overlay` for dialogs, sheets, popovers; `radius.detail` for checkboxes, tags, small badges; `radius.person` for avatars, dots and status pips only.
- Nested radius: inner = max(outer - padding, smallest step). Here it is 2px inside a container with `space.inset.lg` padding. Equal radii on nested shapes look uneven (DC-L04-05).
- Focus ring: 2px, 2px offset, radius = control radius + offset (14).
- Icons: rounded corners, round caps.
- Corners (Q-shape-04, DC-L04-04): the radii are the same everywhere; iOS draws them continuous (`DS.Radius.shape(...)`, `.continuous`), Android circular (`RoundedCornerShape`), the web and Figma circular.
- Signature shapes: none generated; a brand shape library is a designer asset (hook H-motif).

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Components

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-comp-01, Q-comp-02, Q-state-01.
<!-- od:zoom area=components level=0 -->

**Version 1 plans 25 components, all built from these tokens.**
Designers: core set of about 25 components · Code: `button.* (proposed), APG pattern`

<details><summary>More</summary>

**Intent.** v1 components use the semantic tokens only. Base: not chosen yet (Q-comp-01). Buttons are 48px tall (spacious), 12 radius, `text.label.lg`; one primary action per view. Calls to action on marketing pages: `size.control.cta` (56px), `text.label.lg` in sentence case, one filled per view; the others outline or text.

| Component | Status |
|---|---|
| button | planned (tokens ready) |
| text-field | planned (tokens ready) |
| textarea | planned (tokens ready) |
| select | planned (tokens ready) |
| checkbox | planned (tokens ready) |
| radio | planned (tokens ready) |
| switch | planned (tokens ready) |
| slider | planned (tokens ready) |
| tabs | planned (tokens ready) |
| tooltip | planned (tokens ready) |
| popover | planned (tokens ready) |
| dialog | planned (tokens ready) |
| menu | planned (tokens ready) |
| progress-bar | planned (tokens ready) |
| spinner | planned (tokens ready) |
| banner | planned (tokens ready) |
| badge | planned (tokens ready) |
| avatar | planned (tokens ready) |
| card | planned (tokens ready) |
| list | planned (tokens ready) |
| table | planned (tokens ready) |
| link | planned (tokens ready) |
| breadcrumbs | planned (tokens ready) |
| side-navigation | planned (tokens ready) |
| accordion | planned (tokens ready) |

**Contested policies:** Validation timing and disabled submit: pending; Field style: pending; Toasts: pending; Undo versus confirm: pending; Danger actions: pending; Button emphasis levels: pending.

**Tables** (defaults; Q-pattern-07 changes them):
- Rows: a 1px `color.border.subtle` line between rows, none around the table (Carbon's default).
- Row heights: `size.row.sm` (dense), `size.row.md` (default), `size.row.lg` (roomy) and `size.row.two-line`; the header row matches the body rows (Carbon, S-L08-092).
- Header: stays in view while the rows scroll (`position: sticky`), with a scroll-edge fade where rows pass under it, never a 1px line (STD-visual-details-15).
- Numbers: right-aligned in `text.numeric.*` (tabular digits), and their column headers right-aligned too, so digits line up and compare at a glance (DC-L19-121, DC-L02-26).
- Text, status chips, row checkboxes and targets follow the same tokens as the rest of the system; a chip carries a word, never color alone (WCAG 1.4.1).

**Use / avoid.**
- Every interactive component shows hover, pressed, focus-visible and disabled states from the tokens.
- Inputs keep a 3:1 boundary (`color.border.input`); signifier strength: balanced.
- Component docs belong in `opendesigner/components/<name>.md` (spec 7.8).

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## States

**Every screen says what is happening while it loads, when it is empty, and when something goes wrong.** The overview draws each one with these tokens.

- **Waiting** (Q-state-08, not decided yet: the default is shown): Nothing under 1 second; a looping sign from 1 to 10 seconds; percent done over 10 seconds. No tokens until it is answered: `engine.py pick Q-state-08 <option>`.
- **Empty screens** (Q-pattern-04, not decided yet: the default is shown): Each empty screen says which kind it is (first use, cleared, no results, no permission, error), why it is empty, and one next step. No tokens until it is answered: `engine.py pick Q-pattern-04 <option>`.
- **Errors** (Q-form-03, not decided yet: the default is shown): Each error sits next to the field it is about. No tokens until it is answered: `engine.py pick Q-form-03 <option>`.
- **Not found (404) and offline**: a page that says what happened in one line and offers a way on (home, search or retry), in the page's own layout, never a dead end.
- **Every screen that shows data** has its loading, empty and error state before it ships; skeletons take the final layout's shape, so nothing jumps when the content arrives. Reduced motion stops the skeleton shimmer.

## Status and Feedback

**Each status colour has one meaning, always with an icon or a word, and every action shows what happened.**

| Status | Means | Use it | Tokens (text and icon, background, border) | Say it with |
|---|---|---|---|---|
| Success | an action finished as asked | after an action that worked, and for a state that is good (paid, verified) | `--ds-color-text-success`, `--ds-color-bg-success-subtle`, `--ds-color-border-success` | the circle-check icon and a word such as "Saved" |
| Warning | something needs attention soon, but nothing is lost yet | for a risk the person can still avoid: a limit near, a date close, a change that is hard to undo | `--ds-color-text-warning`, `--ds-color-bg-warning-subtle`, `--ds-color-border-warning` | the triangle-alert icon and a word such as "Check" |
| Danger | something failed or would destroy data | for errors, failures, and actions that delete or cannot be undone | `--ds-color-text-danger`, `--ds-color-bg-danger-subtle`, `--ds-color-border-danger` | the circle-x icon and a word such as "Error" |
| Info | neutral news the person may want | for neutral facts and tips; never for errors or success | `--ds-color-text-info`, `--ds-color-bg-info-subtle`, `--ds-color-border-info` | the info icon and a word such as "Note" |

- **Never colour alone.** Every status carries an icon or a word as well as its colour (WCAG 2.2 SC 1.4.1).
- **One meaning per colour.** Success, warning and danger colours appear only for that status, never for a brand accent, a primary button or decoration. Delete buttons take danger; everything else takes the action colour.
- **After every action, the person sees what happened.** In place, next to what changed, or in a banner over the section; a toast only for a low-stakes confirmation that carries Undo (default until Q-form-04 is answered).
- **Banners and toasts:** a success banner may close after 4 s; the rare toast (low stakes, with Undo) stays until the person acts or closes it; an error stays until the person dismisses it or fixes the cause, and never closes on its own.
- **Undo:** a confirm step for what cannot be undone, and an Undo that stays until used or closed for the rest (default, from house standard STD-visual-details-40).
- The same map, for tools and agents: `build/status.json`.

## Do's and Don'ts

**These rules keep screens clear and easy to read.** The engine checks the ones it can.
Designers: guardrails and design linting · Code: `engine.py validate, engine.py review`

<details><summary>More</summary>

**Enforced by construction.** The generator cannot break these:
- text contrast 4.5:1, and 3:1 for edges, in every mode
- text on colored fills picked automatically
- tap areas pointer 24px, touch 44px
- a 2px focus ring with a 2px offset
- a reduced-motion mode
- inner spacing smaller than outer spacing, three text colors, and nested radii

**Do**
- Use semantic tokens; never raw hex, px or ms values in components.
- Keep one primary action per view and at most three type sizes per view.
- Pair every status color with an icon or label; underline links in running text.

**Don't**
- Don't shrink hit areas in dense layouts; shrink visuals and extend the hit area.
- Don't use motion as the only signal, or flash more than three times a second.
- Don't copy another brand's identity from a reference (colors, typeface, logo, imagery, copy).

**Current validation findings:** none (errors 0, warnings 0).

**Waivers:** none.

</details>

## Standards

**Follow these rules when you build.** They come from sources marked non-negotiable, their values are locked, and `engine.py review` checks the ones it can.

House standards v4: 291 rules followed in this project.

**Don't break these:**
- No motion on 100+ times-a-day actions (STD-when-to-animate-05).
- Never use ease-in on UI (STD-easing-duration-03).
- Never enter from scale(0) (STD-enter-exit-origin-01).
- Never use transition: all (STD-performance-properties-06).
- Never disable pinch zoom (STD-accessibility-motion-27).

<details><summary>Every theme (227 rules)</summary>

- **When to animate** (14 rules, 12 must): Decide whether to animate first; Name a valid purpose for every animation; Scale motion down as frequency rises; No motion on 100+ times-a-day actions; Never animate keyboard-initiated actions; Remove or shrink motion seen tens-of-times daily; Spend delight only on rare moments; Explanatory motion only in marketing, onboarding; and 4 more must rules. Locks `motion.duration.instant` 0ms.
- **Easing and duration** (12 rules, 10 must): Pick easing by the motion's job; Strong custom curves, not built-in keywords; Never use ease-in on UI; UI motion under 300ms unless justified; Duration budget for each element; Nothing over 1s unless illustrative; Duration grows with size and distance; Slow deliberate phase, snappy response; and 2 more must rules. Locks `motion.easing.linear` [0, 0, 1, 1], `motion.easing.hover` [0.25, 0.1, 0.25, 1], `motion.easing.enter` [0.23, 1, 0.32, 1], `motion.easing.exit` [0.23, 1, 0.32, 1], `motion.easing.standard` [0.77, 0, 0.175, 1], `motion.duration.micro` 100ms, `motion.duration.short` 150ms, `motion.duration.medium` 200ms, `motion.duration.long` 250ms.
- **Enter, exit and origin** (29 rules, 16 must): Never enter from scale(0); No opacity-only fade entrances; Scale popovers from their trigger; Keep modals scaling from center; Exit the way it entered; Dropdowns and popovers: scale 0.95, 200ms; Tooltips: scale 0.97, 125ms; Delay only the first tooltip; and 8 more must rules. Locks `motion.scale.enter` 0.95, `motion.duration.medium` 200ms (STD-easing-duration-07 wins), `motion.duration.tooltip` 125ms, `motion.scale.enter-tooltip` 0.97, `motion.duration.instant` 0ms (STD-when-to-animate-05 wins), `motion.duration.modal` 250ms, `motion.scale.enter-modal` 0.96, `motion.duration.stagger` 50ms, `motion.duration.reveal` 600ms, `motion.blur.crossfade` 2px, `motion.easing.drawer` [0.32, 0.72, 0, 1], `motion.duration.drawer` 500ms.
- **Springs and gestures** (32 rules, 21 must): Springs for anything a finger drives; Default springs are critically damped; Bounce only after a momentum gesture; Keep bounce subtle, 0.1 to 0.3; Sheet and drawer spring values; Every animation can be grabbed mid-flight; Never block input during transitions; Start from the on-screen value; and 13 more must rules. Locks `motion.spring.spatial.dampingRatio` 1.0, `motion.spring.spatial.stiffness` 246.7, `motion.spring.momentum` a composite value (see standards.md), `motion.spring.sheet` a composite value (see standards.md), `motion.spring.rotation` a composite value (see standards.md), `motion.gesture.deceleration-rate` 0.998, `motion.gesture.dismiss-velocity` 0.11, `motion.gesture.rubberband-constant` 0.55, `motion.gesture.direction-threshold` 10px.
- **Performance and properties** (14 rules, 9 must): Animate only transform and opacity; Only clip-path, accordion height, childless width; Never use transition: all; Motion: animate the full transform string; Keep per-frame values out of React state; Set drag transforms on the moving element; Pick the cheapest animation tool; Treat dropped frames as a regression; and 1 more must rule.
- **Accessibility in motion** (18 rules, 11 must): Ship reduced motion with the animation; Reduced motion is gentler, never zero; Check reduced motion by toggling it; Reduced transparency makes surfaces solid; Increased contrast gets solid, bordered surfaces; Scale layout with the user's text size; Gate hover motion to fine pointers; Build overlays on accessible primitives; and 3 more must rules. Locks `raw.reducedMotion` "replace", `motion.duration.reduced-fade` 200ms, `reduced:motion.transition.enter` a composite value (see standards.md), `reduced:motion.transition.exit` a composite value (see standards.md), `reduced:motion.transition.expand` a composite value (see standards.md).
- **Toasts, drawers and overlays** (23 rules, 7 must): Fill gaps between toasts for hover; Pause toast timers in a hidden tab; Toast classNames need !important; Copy Sonner styles into shadow DOM; Drawer curve: cubic-bezier(0.32, 0.72, 0, 1); Feedback on press, commit on release; Hold to confirm: slow press, fast release. Locks `motion.duration.toast` 400ms, `motion.easing.toast` [0.25, 0.1, 0.25, 1], `component.toast.gap` 14px, `component.toast.visible` 3, `component.toast.duration` 4000ms, `component.toast.offset.desktop` 32px, `component.toast.offset.mobile` 16px, `motion.easing.drawer` [0.32, 0.72, 0, 1] (STD-enter-exit-origin-41 wins), `motion.gesture.drag-lock-after-scroll` 100ms.
- **Mobile and touch** (20 rules, 16 must): Detect touch by capability, never by device; Remove the tap highlight flash globally; Press feedback scales to 0.97, briefly; Remove the tap delay on tappables; Touch targets 44pt on iOS, 48dp on Android; Size full-height layouts with dvh and svh; Form inputs at 16px or larger; Contain overscroll in app layouts; and 8 more must rules. Locks `motion.scale.press` 0.97, `motion.duration.micro` 100ms (STD-easing-duration-07 wins), `size.target.touch` 44px, `size.target.min` 44px, `font.size.input` 16px.
- **Visual details** (51 rules, 21 must): Cap body text near 65ch; Tabular digits for changing numbers; Use the ellipsis character; Loosen tracking on uppercase labels; Make letter-spacing specific to size; Reserve underlines for links; Metric-matched fallback font stack; Never stack light translucent surfaces; and 13 more must rules.
- **Process, review and taste** (14 rules, 8 must): Motion that merely runs is not done; Self-check motion before finishing; Report review findings as one table; Close every motion review with Block or Approve; Make the motion call yourself; Keep the motion note to a few lines; Say when feel can't be judged from code; Judge feel on real hardware.

</details>

Every rule, with its values, reasons and sources: `opendesigner/standards.md` (it also has the 64 rules this file leaves out). Read the themes you touch before you build.

## Removed on Purpose

**Nothing is removed on purpose right now.**

Nothing is removed right now.

- Before you add a control, label, line, color treatment, flow or component, compare it with this table. A match means stop and ask the owner.
- An audit, research note or reference product that shows a removed thing is out of date on that point: keep what replaced it.
- No row takes away an accessibility floor, whatever it is called: focus rings, labels, alt text, reduced motion, contrast and target sizes stay.
- Record a new removal the day it happens: `engine.py removed add "<what>" --why "<their words>" --instead "..." --pattern "<regex>"`.

Brought back on purpose: R-01 side pill and top tabs navigation layouts (2026-12-23); R-02 side pill and bottom dock navigation (2026-12-23).

## Motion

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-motion-01.
<!-- od:zoom area=motion level=0 -->

**Most movements take 200ms.** They turn into fades when a person asks for less motion.
Designers: motion system: duration, easing, springs · Code: `motion.duration.*, motion.easing.*`

<details><summary>More</summary>

**Intent.** Energy 40/100: the duration multiplier x0.96 scales the extra step (standards fix medium, long). Standard easing `cubic-bezier(0.77, 0, 0.175, 1)`, enter `cubic-bezier(0.23, 1, 0.32, 1)`, exit `cubic-bezier(0.23, 1, 0.32, 1)`. Spatial spring: damping 1.0, stiffness 246.7 (Apple duration 0.4s, bounce 0.0; web `linear()` sample over 590ms).

| Token | Value | Note |
|---|---|---|
| `motion.duration.instant` | 0ms | set by house standard STD-when-to-animate-05 |
| `motion.duration.micro` | 100ms | set by house standard STD-easing-duration-07 |
| `motion.duration.short` | 150ms | set by house standard STD-easing-duration-07 |
| `motion.duration.medium` | 200ms | set by house standard STD-easing-duration-07 |
| `motion.duration.long` | 250ms | set by house standard STD-easing-duration-07 |
| `motion.duration.extra` | 670ms | illustrative and marketing motion only, never UI (STD-easing-duration-06) |
| `motion.duration.medium-exit` | 160ms | derived: about 0.8 x medium |
| `motion.duration.long-exit` | 200ms | derived: about 0.8 x long |
| `motion.duration.drawer` | 500ms | set by house standard STD-enter-exit-origin-41 |
| `motion.duration.modal` | 250ms | set by house standard STD-enter-exit-origin-11 |
| `motion.duration.reduced-fade` | 200ms | set by house standard STD-accessibility-motion-02 |
| `motion.duration.reveal` | 600ms | set by house standard STD-enter-exit-origin-26 |
| `motion.duration.stagger` | 50ms | set by house standard STD-enter-exit-origin-13 |
| `motion.duration.toast` | 400ms | set by house standard STD-components-toasts-drawers-07 |
| `motion.duration.tooltip` | 125ms | set by house standard STD-enter-exit-origin-09 |

- Exits are derived, not set on their own: each is about 20% shorter than the entrance in force (medium-exit 160ms from medium 200ms, long-exit 200ms from long 250ms; STD-easing-duration-11). Change an entrance and its exit follows. Linear easing only for spinners and progress.
- Reduced motion (`prefers-reduced-motion` or `data-motion="reduced"`): travel becomes opacity, feedback stays, `motion.transition.move` is 0ms.
- Springs are stored as damping and stiffness in `$extensions.opendesigner.spring` because DTCG 2025.10 has no spring type.
- Haptics: medium intensity where the platform has them; sound: hook H-sound is pending.

Decisions: D-0006 (34 values, standards).

</details>

## Modes and Themes

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-theme-01, Q-theme-03.
<!-- od:zoom area=modes level=0 -->

**The system has light and dark color modes, three spacing densities and a reduced-motion mode.**
Designers: modes: light, dark, density, motion · Code: `resolver modifiers, Figma collection modes`

<details><summary>More</summary>

**Intent.** Modes live in the DTCG resolver (`opendesigner/tokens/opendesigner.resolver.json`); modifiers are orthogonal, so no two set the same token.

| Modifier | Contexts | Default |
|---|---|---|
| theme | light, dark | light |
| density | spacious, comfortable, compact | spacious |
| motion | standard, reduced | standard |

- Web: `prefers-color-scheme` with a `[data-theme]` override; `[data-density]`; `prefers-reduced-motion` with `[data-motion]` (see `opendesigner/build/css/tokens.css`).
- High-contrast themes are not generated; set `raw.contrastTarget` to AAA for 7:1 text everywhere.
- A second brand or a client re-skin may override the color primitives and `color.bg.brand`; semantic names never change.

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Iconography and Imagery

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-icon-01, Q-icon-02, Q-icon-06.
<!-- od:zoom area=iconography level=0 -->

**Icons are 20px by default.** The logo, photos and custom icons come from a person, not from the engine.
Designers: icon system: style, sizes, color · Code: `size.icon.*, icon.stroke.*, color.icon.*`

<details><summary>More</summary>

**Intent.** Default icon size 20px; sizes 16/20/24 pair with 14/16/20px text. Stroke follows the label weight: 1.5px at 16, 1.5px at 20, 2.0px at 24. Rest style: outline.

| Asset | Hook | Status |
|---|---|---|
| Logo and marks | H-logo | pending |
| Favicon set | H-favicon | pending |
| App icon | H-appicon | pending |
| Custom icons | H-icons | pending |
| Illustration | H-illus | pending |
| Photography | H-photo | pending |
| Motifs and brand shapes | H-motif | pending |

- Placeholders are labelled as placeholders. A generated stand-in is never shown as a finished brand asset.
- Icon-only buttons need an accessible name and a hit area of `size.target.min`.

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Content and Voice

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-voice-01, Q-voice-02, Q-voice-03.
<!-- od:zoom area=content level=0 -->

**Words stay plain and short, and every button says what it does.**
Designers: content: voice, tone, microcopy · Code: `DESIGN.md Content and Voice section`

<details><summary>More</summary>

**Intent.** Draft: voice guidance level **short** (Brand presence 50); **sentence-case**; contractions **allowed** (Warmth 50). Voice guide hook H-voice: pending.

- Buttons say what they do in two to four words; errors say what happened and how to fix it.
- Reading level: plain language; avoid jargon in UI copy.
- Word list: not recorded yet (Q-voice-03).

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Accessibility

> Zoom: sketch (0 of 3), 0 decisions in this area. To zoom in, answer Q-aud-02, Q-aud-03, Q-aud-04.
<!-- od:zoom area=accessibility level=0 -->

**Text passes WCAG 2.2 AA contrast in every mode, and focus is always visible.**
Designers: WCAG 2.2 AA target · Code: `raw.contrastTarget`

<details><summary>More</summary>

**Your answers here** (each one either sets tokens or is a rule for this section):
- Who uses it, and how often: all day for work, often, or now and then on the go? **Often, in an everyday app** (assumed; tokens; Q-aud-01)

**Intent.** Standard: WCAG 2.2 AA. APCA is reported as advice only.

**The system guarantees:**
- text and edge contrast in every mode
- visible focus (2px ring, 2px offset, 3:1)
- minimum target sizes for each kind of input
- a reduced-motion mode
- rem-based type, so text scales to 200%
- text on colored fills chosen automatically

**Product teams own:** accessible names and labels, alt text, reading and focus order, and never using color alone. Also: clear error messages, dialogs that can be closed, no pre-checked consent boxes, and captions for media.

**Test on each platform:**
- keyboard only
- a screen reader (VoiceOver, NVDA or TalkBack)
- 200% zoom
- forced colors (Windows High Contrast)
- reduced motion
- touch on a phone, for every surface that allows touch

Decisions: none recorded yet; values are defaults from references/levers.json.

</details>

## Platforms and Devices

> Zoom: sketch (0 of 3), 1 decision in this area. To zoom in, answer Q-plat-05, Q-plat-10, Q-plat-08.
<!-- od:zoom area=platforms level=0 -->

**It runs on desktop, and each platform keeps its own navigation.**
Designers: target platforms · Code: `raw.platforms; size.target.min`

<details><summary>More</summary>

**Your answers here** (each one either sets tokens or is a rule for this section):
- Where will it run first: web, iOS, Android or desktop? **Desktop app (macOS, Windows, or built with web tech)** (assumed; tokens; Q-plat-01)

**Intent.** Platforms: desktop. Inputs: pointer, touch. Brand presence 50: each platform keeps its own shapes and materials: no; each platform keeps its own body text size: no.

- Navigation, back, sheets and pickers stay native on every platform (DC-L10-02).
- Code files in `opendesigner/build/`: css, tailwind (each uses the same token names, and Figma code syntax matches them). Not written for these platforms: swift, compose (`engine.py export --format <name>` writes one).
- Fonts by platform: text: Inter (open licence or system font: web, apps and self-hosting).

Decisions: D-0008 (answers.Q-plat-01).

</details>

## Decisions

**32 decisions so far.** Each one says who set it and why.
Designers: decision history with reasons · Code: `opendesigner/decisions.md`

<details><summary>More</summary>

Your own decisions first (the newest value per path), then your changes to standards, then one row per standards batch. Full log: [opendesigner/decisions.md](opendesigner/decisions.md).

| Id | Path | Value | Set by | Reason |
|---|---|---|---|---|
| D-0002 | `context.product` | "A liquid glass theme and plugins for Stremio Enhanced." | assumed | read from the first paragraph of README.md; say if that's wrong |
| D-0003 | `raw.textFace` | "Inter" | assumed | read from the font the CSS names most (1 font-family rule); say if that's wrong |
| D-0004 | `answers.Q-scope-07` | "live" | assumed | read from the repo: version 27.0.0 in package.json; say if that's wrong |
| D-0005 | `raw.stack` | [] | assumed | package.json names no UI framework; say if the stack is different |
| D-0007 | `answers.Q-aud-01` | "regular" | assumed | a streaming client people open most evenings to browse and watch |
| D-0008 | `answers.Q-plat-01` | ["desktop"] | assumed | Stremio Enhanced is a desktop app (macOS, Windows, Linux) |
| D-0010 | `answers.Q-scope-06` | "experience" | assumed | a media app for browsing and watching films and series |
| D-0012 | `raw.brandColor` | "#ffffff" | chosen | sketch: Level 0 answer |
| D-0013 | `macros` | ["minimal", "modern"] | chosen | sketch: Level 0 answer (their words: clean, modern) |
| D-0014 | `taste.feelWords` | ["clean", "modern", "glassy"] | chosen | sketch: the person's own feel words |
| D-0015 | `answers.Q-dir-01` | "glassmorphism" | assumed | sketch: the look words glassy name this style (glassmorphism) |
| D-0016 | `profile.handoff` | "yes" | chosen | Yes, write it |
| D-0018 | `opacity.glass-saturate` | 1.7 | assumed | frosted glass boosts the colour behind it (styles.md: blur plus saturate 170-180%) |
| D-0019 | `opacity.glass-thin` | 0.5 | assumed | floating nav and search glass: thinner than the 77% popup glass so the artwork shows through; text on it stays high contrast |
| D-0020 | `opacity.glass-edge` | 0.14 | assumed | 1px light edge that outlines glass on dark artwork |
| D-0021 | `opacity.glass-highlight` | 0.16 | assumed | 1px inner top highlight that makes glass read as a raised sheet |
| D-0022 | `opacity.state-selected` | 0.16 | assumed | selected nav tab fill, twice the hover tint |
| D-0023 | `opacity.backdrop-tint` | 0.12 | assumed | faint colour wash behind the board so glass has something to blur when no artwork is under it |
| D-0024 | `color.decor.wash-cool` | {"colorSpace": "srgb", "components": [0.4706, 0.4314, 1.0], "hex": "#786eff"} | assumed | decorative violet wash behind the board (kept from v27's base theme), only ever at backdrop-tint opacity, never on text or controls |
| D-0025 | `color.decor.wash-teal` | {"colorSpace": "srgb", "components": [0.2353, 0.7059, 0.7843], "hex": "#3cb4c8"} | assumed | decorative teal wash, the second corner of the board backdrop (kept from v27's base theme), only at backdrop-tint opacity |
| D-0027 | `raw.primaryActionColor` | "#0071e3" | reference | make it like this please (screen recording): blue play and resume buttons, blue selected tab |
| D-0028 | `color.decor.switch-on` | {"colorSpace": "srgb", "components": [0.2039, 0.7804, 0.349], "hex": "#34c759"} | reference | make it like this please (screen recording): green switches |
| D-0029 | `removed.R-01` | null | chosen | make it like this please (screen recording): glass tabs along the top |
| D-0031 | `removed.R-02` | null | chosen | make an option to toggle between the top bar bottom, and remake the one i sent |
| D-0032 | `name` | "Refract" | chosen | The project's new name, chosen by the owner. |
| D-0017 | standards | Commit guard: on | chosen | Yes, check commits |
| D-0006 | standards | House standards v4: 457 applied | standard (locked) | OpenDesigner's house standards (sources marked non-negotiable) are applied without asking and locked. Change one only when the person asks: engine.py... |
| D-0009 | standards | House standards v4 for css, desktop, web: 0 now apply, 166 no longer apply | standard (locked) | The platforms or the stack changed, so the house standards were re-scoped: the ones that now apply are applied and locked; the ones that no longer apply are... |

</details>

## Open Items

**These parts are still defaults, guesses, or waiting for a person.**

- Still defaults (zoom 0, sketch): Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Motion, Modes and Themes, Iconography and Imagery, Content and Voice, Accessibility, Platforms and Devices
- Assets not final: Logo, wordmark, symbol, lockups (H-logo): pending; App icon (H-appicon): pending; Favicon set (H-favicon): pending; Custom icons, pictograms, spot icons (H-icons): pending; Illustration, characters, empty-state art (H-illus): pending; Photography and art direction (H-photo): pending; Brand typeface files (H-type): pending; Fixed brand colors (H-color): pending; Motion signature and rich media (H-motion): pending; Graphic devices, patterns, textures, brand gradients, signature shape (H-motif): pending; UI sounds and sonic logo (H-sound): pending; Custom haptic patterns (H-haptic): pending; Voice and tone guide (H-voice): pending; Brand guidelines PDF (H-brandbook): pending
- Answers taken on assumption or delegated: context.product (assumed), raw.textFace (assumed), answers.Q-scope-07 (assumed), raw.stack (assumed), answers.Q-aud-01 (assumed), answers.Q-plat-01 (assumed), answers.Q-scope-06 (assumed), defaults.persuade (auto_default), answers.Q-dir-01 (assumed), overrides.opacity.glass-saturate (assumed), overrides.opacity.glass-thin (assumed), overrides.opacity.glass-edge (assumed), overrides.opacity.glass-highlight (assumed), overrides.opacity.state-selected (assumed), overrides.opacity.backdrop-tint (assumed), overrides.color.decor.wash-cool (assumed), overrides.color.decor.wash-teal (assumed)
- Waivers: none.
- Licence risks: none found.
- Validation: 0 errors, 0 warnings.

## Audit Ledger

**What each implementation round did, what broke, and what was skipped on purpose, with the reason and who decided.**

| Round | Item | Status | Note, or why it was skipped and who decided |
|---|---|---|---|
| R2 Layouts in settings | dock layout;top tabs layout;command palette;settings select | Done | Dock, Top tabs and Cmd+K checked in the app; settings schema registered, modal not seen on screen |

Every item is done or skipped on purpose.

## For Agents

**AI agents: read this file and the tokens before you change any screen.**

1. Before any visual work, read this file, PRODUCT.md and `opendesigner/tokens/` (start at `opendesigner/tokens/opendesigner.resolver.json`).
2. Use tokens, never raw values: CSS `var(--ds-...)`, Tailwind classes from `opendesigner/build/tailwind/theme.css`.
3. Do not change a locked decision without asking the owner. Keep new screens inside the taste card at the top of the Overview, and never add anything on its Never list without asking.
4. To change the system: `engine.py set <path> <value> --why "..."`, then `engine.py generate`, `engine.py validate`, `engine.py design-md`.
5. To extend: add a decision (never hand-edit tokens or this file). Keep semantic names the same across modes. Deprecate instead of deleting.
6. Every build: open a round (`engine.py ledger start "<what>" --items ...`), build from the tokens, run `engine.py review`, check the rendered page with opendesigner-review and show screenshots at phone and desktop width, mark each ledger item done or waived (with the owner's words), then re-read this file.
7. Status colours (success, warning, danger, info) carry one meaning each and never alone: follow Status and Feedback above (`opendesigner/build/status.json` holds the same map). After every action, show what happened as it says.
8. Follow the Standards section. Change a standard only when the person explicitly asks: `engine.py standard override <id> --why "<their words>"`.

**Tailwind v4 classes** (one import: `@import "tailwindcss"; @import "<path>/opendesigner/build/tailwind/theme.css";`; Tailwind's default colors, text sizes, radii and shadows are switched off, so only these exist). They need a Tailwind build that imports that file. In plain HTML with no build step, use the CSS name beside each class from `opendesigner/build/css/tokens.css`; never load Tailwind from a CDN script. Each row is one token under its two names:

| Area | Tailwind class | Plain CSS (no build step) |
|---|---|---|
| Color | `bg-action-primary` | `var(--ds-color-bg-action-primary)` |
| Color | `hover:bg-action-primary-hover` | `var(--ds-color-bg-action-primary-hover)` |
| Color | `active:bg-action-primary-pressed` | `var(--ds-color-bg-action-primary-pressed)` |
| Color | `text-on-action` | `var(--ds-color-text-on-action)` |
| Color | `bg-surface-base` | `var(--ds-color-surface-base)` |
| Color | `bg-surface-raised` | `var(--ds-color-surface-raised)` |
| Color | `text-fg-primary` | `var(--ds-color-text-primary)` |
| Color | `text-fg-secondary` | `var(--ds-color-text-secondary)` |
| Color | `text-fg-link` | `var(--ds-color-text-link)` |
| Color | `border-line-subtle` | `var(--ds-color-border-subtle)` |
| Color | `border-line-input` | `var(--ds-color-border-input)` |
| Color | `outline-line-focus` | `var(--ds-color-border-focus)` |
| Color | `bg-danger-bold` | `var(--ds-color-bg-danger-bold)` |
| Layout | `p-inset-md` | `var(--ds-space-inset-md)` |
| Layout | `gap-stack-md` | `var(--ds-space-stack-md)` |
| Layout | `gap-inline-sm` | `var(--ds-space-inline-sm)` |
| Layout | `h-control-md` | `var(--ds-size-control-md)` |
| Layout | `size-icon-md` | `var(--ds-size-icon-md)` |
| Layout | `min-h-target-min` | `var(--ds-size-target-min)` |
| Shape | `rounded-control` | `var(--ds-radius-control)` |
| Shape | `rounded-container` | `var(--ds-radius-container)` |
| Shape | `rounded-overlay` | `var(--ds-radius-overlay)` |
| Shape | `rounded-full` | `var(--ds-radius-full)` |
| Elevation | `shadow-raised` | `var(--ds-elevation-raised)` |
| Elevation | `shadow-floating` | `var(--ds-elevation-floating)` |
| Elevation | `shadow-overlay` | `var(--ds-elevation-overlay)` |
| Type | `text-body-md` | `.ds-text-body-md` (a text style class) |
| Type | `text-label-lg` | `.ds-text-label-lg` (a text style class) |
| Type | `text-title-md` | `.ds-text-title-md` (a text style class) |
| Type | `text-headline-md` | `.ds-text-headline-md` (a text style class) |
| Motion | `transition-feedback` | `var(--ds-motion-transition-feedback-duration)` and `var(--ds-motion-transition-feedback-easing)` |
| Motion | `ease-enter` | `var(--ds-motion-easing-enter)` |
| Motion | `ease-exit` | `var(--ds-motion-easing-exit)` |
| Motion | `ease-hover` | `var(--ds-motion-easing-hover)` |
