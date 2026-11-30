# castplane demo v5 brief (two variants)

Base file: `castplane-design-demo-v4.html` in this folder (500 lines, CSS tokens on :root at lines 12-52).
It is a static mock of the castplane web UI (toolbar, 旁觀視角 3D panel, 作圖畫面, controls, side status
panel) followed by a design-system specimen section (colours, type, radii, shadows, component states).

User feedback on v4: "還是覺得火氣燥讓人看著靜不下心". Diagnosis:
1. Everything is warm beige/brown; no neutral to balance it.
2. Too many small bordered pills/buttons (前後左右上下, z=0/x=0/y=0, layer toggles...): visual noise.
3. Zero-blur offset shadows give every panel a double edge (jitter).
4. Orange warning box + red error box + orange ring + blue arrow in the 3D view all shout at once.
5. Dark solid #6B5D54 buttons are the strongest contrast points and are scattered.

Build TWO files with the SAME structure and layout; only the token block (and the specimen colour swatches
and specimen text) differ:

- `castplane-design-demo-v5-1.html` - cool calm variant (items 1-5)
- `castplane-design-demo-v5-2.html` - keep v4 warm tokens, only noise reduction (items 2-5)

## Structural changes (both variants)

A. **No offset shadows anywhere.** --sh-panel, --sh-btn, --sh-primary, --sh-thumb, --sh-well all `none`.
   Layering comes only from background difference (bg < desk < card < paper). The specimen "陰影" section
   becomes "層次" showing the background steps instead of shadows.
B. **Panels have no border** (or at most a 1px line at very low contrast, ~1.15:1 against its surroundings).
   Keep radii 14/10/999/2.
C. **Group controls into segmented controls**: one rounded track (desk/tint background, no per-item border),
   items separated only by spacing; the active/pressed item gets a card-coloured raised fill (no shadow).
   - toolbar: z=0 / x=0 / y=0 → one segmented strip
   - toolbar layer toggles 物體 / 陰影 / 光源 / 作圖線 → one strip (multi-select; on = card fill + lamp dot)
   - controls 吸附 / 作圖線 / 視線 / 板子 / 鎖水平 → one strip
   - 前 / 後 / 左 / 右 / 上 / 下 → one strip
   - 復原 / 重設 → one strip; 下載 SVG / 下載 JSON → one strip
   - Inputs and selects keep a single control border (needed for 3:1 non-text contrast), but drop shadows.
D. **Only ONE solid button on the whole page**: the toolbar 平面 「套用」. Every other primary-ish button
   (obj panel 套用, etc.) becomes tint background + ink text, no border. Secondary buttons: transparent with
   text only, hover shows the tint background.
E. **Warnings/errors collapsed**: in #side, replace the orange 注意 box and red 錯誤 box and the warning
   table with one quiet line: small coloured dot (8px) + count text in --text-2, e.g. 「● 1 則錯誤 · 2 則警告」,
   as a `<details>` that expands to the existing messages (text in --text-2, a 2px left rule in the
   warn/err colour, no tinted box background). Show it collapsed by default. The error/warn colours appear
   only as the dot and the 2px rule.
F. **3D view colours muted**: the orange ring and blue arrow become lower-chroma versions (v5-1: ring
   #B79A7C, arrow #7D8DA3; v5-2: ring #C2A07E, arrow #8E8AA8 or similar). Stroke widths thinner. Add a
   note in the specimen that these are three.js colours and would need a main.ts change.
G. Update the specimen "元件狀態" table to show the new segmented control, tint primary, text secondary,
   the one solid button, input, slider, and the collapsed status line. Remove obsolete rows.
H. Specimen intro paragraph: rewrite to describe the variant in one or two plain sentences (Traditional
   Chinese, one line per paragraph).

## v5-1 tokens (cool, tracing-paper grey-green; warm only as the lamp accent)

Start from these and VERIFY contrast with the formula in shot4.js; adjust lightness (not hue) until it passes:
- --bg #F3F4F1; --desk #EBEDE9; --card #FAFBF9; --paper #FFFFFF
- --ink #3E4441 (body text); --text-2 #5E6561 (must be ≥ 4.5:1 on --desk)
- --soft-c #DFE3DF (rare hairlines); --line-c #8E9792 for input/select borders (must be ≥ 3:1 on --card
  and on --bg; controls must not sit directly on --desk unless it also passes there)
- --tint #E4E8E4 (segment track, tint buttons); --tint-hover #DAE0DB; --hover #EFF1EE
- --solid #4A524E (the one solid button, white text ≥ 4.5:1); --solid-hover #58615C
- --lamp #E2BE84 (the ONLY warm colour: sun, toggle-on dot)
- --accent #5F7088 (focus ring only, 2px outline, offset 2px)
- --warn #A8693F, --err #A94F57 (dot + 2px rule only)
- Sun in the 3D view stays lamp yellow.

## v5-2 tokens (keep v4 warm palette)

Keep v4 tokens (--bg #F8F5EF, --desk #F1ECE4, --card #FFFDF9, --ink #4A4340, --text-2 #6E635D,
--line-c #9A8B7E, --lamp #E2BE84, --accent #6F6699, --warn #A8562F, --err #B4474F ...). Add:
- --tint #EEE6DB; --tint-hover #E6DCCF; --solid #6B5D54 (only the toolbar 套用); --solid-hover #7A6C62.
- Same structural changes A-H.

## Verification (do all)

- Copy shot4.js to shot5.js, loop over both files, write
  `castplane-design-demo-v5-1-{desktop,mobile}.png` and `castplane-design-demo-v5-2-{desktop,mobile}.png`.
  Playwright: `require('playwright')`, `chromium.launch()` with no options. Never run `playwright install`.
- Report for each file: scrollWidth vs clientWidth at 390 (must be equal: no horizontal scroll), Huninn
  status, and contrast ratios for: text-2/desk, ink/card, line-c/card, line-c/bg, white/solid,
  ink/tint, warn/card, err/card.
- Look at your own screenshots (Read the PNG) and fix anything broken before reporting.
- Do not touch anything outside this scratchpad demo folder. Do not touch the git repo.
