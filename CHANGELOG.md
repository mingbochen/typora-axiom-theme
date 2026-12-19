# Changelog

## 1.1.0 preview — 2026-12-19

- Set the two largest heading levels and quotations in local serif faces. Keep body text and code at 16px by default. Set `--axiom-display-font: var(--axiom-ui-font)` in `axiom.user.css` for sans-serif headings and quotations.
- Give Chinese comments an explicit fallback after the Latin code fonts. Improve string, attribute and added-line contrast. Align language labels with CodeMirror text.
- Use a 2px yellow indicator in the Windows sidebar, distinct search and selection colours, and an ink cursor in source mode.
- Keep table labels readable on narrow pages, preserve explicit column widths and protect the table insertion grid. Adjust wide math, footnotes and short code blocks for print.
- Add *West of the Light* with an original lighthouse illustration and a worked KV cache example. Render both gallery excerpts from the same Markdown and CSS shipped in the archive.

The [verification record](docs/QA.md) separates the Windows sample inspection, browser tests and pending native export checks. [1.0.0](https://github.com/mingbochen/typora-axiom-theme/releases/tag/v1.0.0) remains the stable release.

## 1.0.0 — 2026-11-22

Axiom's first stable release, and its listing in the official Typora theme gallery.

- Listed in the official Typora theme gallery: https://theme.typora.io/theme/Axiom/ (merged 2026-11-20).
- Completed native Typora 1.9.5 checks on Windows 11 25H2: typing/caret, code focus and language dropdown, task toggling, table cell editing, alert edit state, math/Mermaid/images, source/focus/typewriter modes, search, outline, 120/144/172% zoom, and native HTML/PDF export of both the QA document and the showcase.
- Documented the remaining non-blocking edge checks: code-block blur and line numbers (preference-dependent), table column dragging, and file-tree dialogs.
- No theme styling changes since 0.2.7 beyond the version banner; this release packages the verified 0.2.7 theme as stable.

## 0.2.7 — 2026-11-03

- Themed Typora 1.8+ GitHub-style alerts (Note / Tip / Important / Warning / Caution) as soft tinted cards with a hairline semantic border, replacing the stock saturated left bar. Typora keeps rendering its own label, icon and editing markup.
- Added alert colour tokens, a glyph-accurate preview fixture and contrast/overflow checks for all five types; print keeps the tint and avoids splitting a card across pages.
- Added alert examples to the showcase and stress documents. The alert cards and labels were visually confirmed in Typora 1.9.5 on 2026-11-03.

## 0.2.6 — 2026-11-01

- Removed native typewriter mode's half-window top padding from print styles while preserving screen centering.
- Extended installed-CSS print-mode checks to verify both focus dimming and typewriter spacing across screen/print states.

## 0.2.5 — 2026-11-01

- Fixed long plain identifiers forcing printed tables beyond the paper width. Print cells can break long tokens; screen tables retain native local scrolling and original text flow.
- Expanded the stress sample and print regression checks to measure table containment at A4's actual printable width.

## 0.2.4 — 2026-11-01

- Prevented editing focus mode from washing out printed text, code, images, diagrams and task controls; screen focus behavior remains native.
- Matched link underlines to the link's actual color, including user overrides, instead of retaining an old blue tint.
- Added installed-CSS screen/print focus-state regression coverage; native editor/export acceptance remains pending.

## 0.2.3 — 2026-11-01

- Fixed ordinary long inline MathJax expressions extending past narrow pages by bounding the preview SVG while preserving native inline container layout.
- Added real-engine checks for normal-expression baseline/width preservation, narrow-page containment and native preview/raw expansion CSS.

## 0.2.2 — 2026-11-01

- Fixed the native file-tree selection layer protruding beyond rounded active rows, especially on wrapped filenames.
- Made file-tree line height and vertical padding accommodate larger root fonts instead of retaining a fixed 22px line box.
- Added installed-base CSS regression fixtures at 16px and 24px roots; source/editor acceptance remains separately gated on native testing.

## 0.2.1 — 2026-11-01

- Fixed wide SVG math expanding narrow documents; long display formulas scroll inside their preview and scale to the available print width.

- Fixed exported task checkboxes separating from paragraph-wrapped labels. Checkboxes now stay aligned with the first text line in tight, loose, nested and wrapped tasks, including large root fonts.
- Applied pointer cursors to clickable file-tree, file-list, outline and sidebar-tab surfaces while preserving text cursors for rename fields.
- Added portable export-DOM regression checks to CI, with an optional installed-Typora-base-CSS variant. Native application export validation remains pending.

## 0.2.0 — 2026-11-01

Development preview aligned to the owner's actual ChatGPT theme export.

- Corrected accent to yellow `#f6c543` and ink to `#1a1c1f`; added supplied semantic colors and preserved the original reference export.
- Replaced guessed font preferences with source-verified system UI and monospace stacks; added real local glyph-font probe.
- Matched the warm sidebar reference, added CSS translucency with fallback, and refined table alignment, semibold weights and code rhythm.
- Mapped source-verified Codex syntax colors; contrast reports now read current CSS tokens and explicitly disclose reference palette exceptions.
- Stable release remains gated on native Typora editing and export checks.

## 0.1.0 — 2026-11-01

Development preview. Not yet a stable native-verified release.

- Added a self-contained light Typora theme with 16px body and code defaults.
- Added Chinese/English typography, headings, lists, quotes, code fences and syntax colors.
- Added table, task-list, TOC, footnote, image, metadata and math/diagram styles.
- Added sidebar, outline, file-tree, dialog, source-mode and print styles.
- Added showcase, stress document, original SVG and customization example.
- Added browser layout / contrast checks, offline release checks, installer and reproducible packaging.
- Named the project Axiom and prepared `axiom.css` for `mingbochen/typora-axiom-theme`.
- Fixed CodeMirror line selector leakage, diagram language labels and source editor viewport sizing.
- Added installed-engine MathJax/Mermaid and native CSS integration fixtures, plus browser print checks.
- Native Typora editing, math, Mermaid and export checks remain pending.
