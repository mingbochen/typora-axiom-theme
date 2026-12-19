# Axiom 1.1 · Visual specification

The [light appearance export](../reference/chatgpt-light.json) defines the page, text, accent and semantic colours. The display type, layout, secondary surfaces and contrast adjustments are Axiom design choices. The theme uses local fonts and one offline stylesheet.

## Type and measure

| Element | Default | Behaviour |
| --- | --- | --- |
| Body | 16px / 28px | System UI font. The 53rem column includes up to 1.5rem padding per side, leaving 800px for text at the default size. |
| H1 | 32–38px / 1.32 | Serif, weight 600. Long titles use balanced wrapping where supported. |
| H2 | 26px / 1.4 | Same family as H1. Compact views use 23px. |
| H3–H6 | 19, 18, 16, 16px | System UI font. H6 uses the secondary colour. |
| Quotation | 17px / 1.8 | Serif paragraphs and a 2px yellow rule. Nested rules use a quieter grey. |
| Code block | 16px / 24px | Local monospace, 4-space tabs and a reserved language label for named code fences. |
| Table | 15px / 1.7 | Tabular numerals, hairline horizontal rules and flush outer columns. |
| Sidebar tabs | 14px | The Windows tab row stays within its fixed-height toolbar when the document font changes. |

The Latin display stack starts with Source Serif 4 and Georgia. Chinese headings prefer Source Han Serif SC, then local Noto Serif and Song faces. System fallbacks vary. No font files are bundled. The English and Chinese body stacks follow the reference app's default UI declaration. The code stack retains the Latin monospace choices ahead of explicit CJK fallbacks for Chinese comments.

[Customisation](../examples/customization.user.css) belongs in `axiom.user.css`. Change `--axiom-display-font` to `var(--axiom-ui-font)` for sans-serif headings and quotations. Use `--axiom-quote-font` to set quotations separately.

## Colour

| Role | Value | Use |
| --- | --- | --- |
| Paper and ink | `#ffffff` / `#1a1c1f` | Exported surface and text |
| Accent | `#f6c543` | Quote rule, checked tasks, tabs and buttons |
| Link | `#95611f` | Dark ochre with underline |
| Selection / search / current match | `#fbe7a6` / `#fdf6dc` / `#ffd782` | Separate visual states |
| Secondary / muted | `#606163` / `#737477` | Supporting text |
| Sidebar / active file | `#fdfaf7` / `#f0efec` | Warm fallback and selection |
| Code / border | `#f8f8f6` / `#e9e8e4` | Code surface and separators |
| String / attribute | `#36783d` / `#90621b` | Darkened for legibility on the code surface |
| Added / removed / skill | `#00a240` / `#ba2623` / `#924ff7` | Exported semantic tokens. Added text uses the darker `#08763b`. |

The reference contrast setting of 45 informed the secondary tints. The sidebar uses a translucent warm background where supported and falls back to solid warm white. Window compositing depends on Typora and the OS.

## Editing and export

The native editor owns caret placement, line numbers, language menus, table handles and alert icons. Axiom adjusts the code label by CodeMirror's 4px line inset without moving its text coordinates. Alerts retain their icon and label as well as a colour cue. Document table styles exclude the insert grid. Manual column widths opt out of the default minimum label width.

Wide display math can scroll inside the document. Print fits the SVG to the text area, resets focus dimming and typewriter spacing, wraps code and keeps short CodeMirror snippets together where space permits. Longer blocks can flow onto subsequent sheets.

## Gallery

The [thumbnail](images/axiom.png) is a 500 × 400 cover for the 250 × 200 gallery tile. Its engraving uses ink, cream stock and the theme's yellow. The [wide illustration](../examples/assets/west-of-the-light.svg) is local Markdown content, independent of the stylesheet.

Run `npm run gallery` to render the two excerpts in `artifacts/gallery/`. The script uses the sample Markdown, a browser reset and the distributed CSS. It checks for overflow, missing images and unresolved syntax. Use `npm run gallery -- --write` after reviewing changes to refresh the two published PNGs on a machine with the intended fonts.
