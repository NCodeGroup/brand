# 1020. Long-form text is 17 pixels on a 42 rem measure, in a sheet that holds its index

- **Status:** Accepted (amended by 1021: the current entry of the navigation is set in nav-current, at weight 500; amended by 1031: the scale, the roles, one scale at every width, what css/starlight.css sets and a column of 50 rem)
- **Date:** 2026-12-06
- **Deciders:** NCode Group
- **Supersedes:** 1017
- **Amends:** 1012

## Context

A page that is read, a documentation page or a landing page, takes the calm style
([1019](1019-pages-that-are-read-take-the-calm-style.md)); sections 3 to 6 of
[the documentation sketch's design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md)
give its measures. Instrument Sans sets a character of English text in about 0.46 em at text sizes (measured in
Chromium on the guide's own paragraphs, 2026-11-24); Martian Mono at 75% width sets one in 0.6 em, so a listing line of
95 characters at 14 pixels is 798 pixels of code. Starlight bounds its content column with `--sl-content-width`, pads
it with `--sl-content-pad-x`, sets its sidebar to `--sl-sidebar-width` and its header to `--sl-nav-height`, and paints
its page with `--sl-color-black` (`@astrojs/starlight` 0.43.1, read 2026-11-24).

## Decision

**Long-form text is 17 pixels on a line of 1.75, on a 42 rem measure. A documentation page is its navigation, standing
on the page, and one sheet that holds the text and the index of its headings; together they are no wider than 90 rem,
in the middle of the window.**

1. The scale is 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32, 36, 40, 48, 52 and 60 pixels.
2. The roles of a page that is read are Instrument Sans at width 100%: `reading` 17 on a line of 1.75, `lead` 18 on 29,
   `subheading-long` 22 on 30, `heading-long` 28 on 35 and `title-long` 36 on 43, both at weight 700 and -0.02 em, and
   `headline` 52 on 56 at weight 700 and -0.03 em; `code` is 14 on 24, in Martian Mono at 75%.
3. At 640 pixels and below text is 16 on 28, the title 32, a section's heading 24 and a listing 13, and a landing
   page's headline is 48 at 1088 pixels and below and 40 on a phone.
4. The frame: the site bar is 4 rem high with 1.5 rem at its sides and holds the brand, the search field, the links as
   ghost keys and the theme switch at its end. The navigation, 17 rem, stands on the page, with group names in
   `nav-group`, entries in `nav` on a hairline and the current entry in `primary-text` with its stretch of the
   hairline in the same color. The sheet is `sheet`, edged by a hairline, with the 14-pixel radius
   `--nc-radius-module`, padded 2.5 rem, and holds a column of up to 53 rem and, 2.5 rem beside it, the 11 rem index
   of the page's headings in `index`, under "On this page", the page's one capitals label. At 1280 pixels and below
   the index is left out, and at 960 pixels and below the navigation is a sheet over the page.
5. The page: its head is the title, the first paragraph and one rule, with no breadcrumb. A section starts with 56
   pixels of space and its heading, with no rule. Blocks of text stand 20 pixels apart. A listing and a table start
   `--nc-bleed`, 20 pixels, before the text and take the width of the column, which at 53 rem holds a listing line of
   95 characters at 14 pixels inside the listing's padding. A listing is quiet, a table has no frame, and nothing is
   raised, recessed or moved.
6. A landing page stands in the same frame, with one sheet and no navigation or index: the package's ID, the headline,
   one line, two keys and the install command, then its sections in their order, with no picture beside the copy and
   no badge in the first screen.
7. `css/starlight.css` sets the body to 17 pixels on a line of 1.75 and code to 14, the headings to 36, 28, 22 and 18,
   with 16, 13, 32 and 24 on a phone, the site bar to 4 rem high with 1.5 rem at its sides, the sidebar to 17 rem, the
   content column to 53 rem, padded 1.25 rem and 2.5 rem from 50 rem up, and `--sl-color-black` to `sheet`.
8. The listing of a page that is read takes `syntax/instrument-code.json`, and code on a screen keeps
   `syntax/instrument-screen.json`
   ([1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)).
9. The contrast floor, the control heights, the space scale, the breakpoints and the interface's own size are no part
   of this decision: the console is set at 14 pixels.

## Options considered

Counted in a window of 1440 by 900 pixels:

- **17 pixels on a line of 1.75, on a 42 rem measure** (chosen). A line holds about 86 characters, and space around
  the text tells the page's parts apart.
- **15 pixels on a line of 1.6, with a title of 32 and a section heading of 24**
  ([1017](1017-long-form-text-is-15-pixels-on-a-42-rem-measure-and-a-documentation-frame-stays-together-in-the-middle-of-the-window.md)).
  A screen holds more lines, and readers find the page cramped once they read it for minutes.
- **16 pixels on a line of 1.75.** The phone's size, and at a desk a step above the body size keeps the text apart
  from the interface around it.
- **The index beside the sheet, on the page.** Two framed parts with the page's color between them, where the calm
  style frames one.
- **A frame as wide as the window.** At 2560 pixels the index stands far from the text it indexes.

## Consequences

- A value change is a minor version
  ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)): 0.17.0.
- Everything that reads a role follows: the slides, which set each role at 1.75 times its size
  ([1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md)),
  `mui/instrument.json`, and a listing on the console's screen, at 14 pixels.
- A documentation toolchain that vendors `css/starlight.css` gets the sizes and widths above, and its own rules draw
  the sidebar, the sheet, the index, a code block and a callout as `css/base.css`'s documentation scene does.
- A line of about 86 characters is longer than the 80 that WCAG 2.2's success criterion 1.4.8 asks for at level AAA,
  while the floor is level AA, which sets no line length, and a reader who needs shorter lines narrows the window.
- `tests/stylesheets.test.mjs` holds the steps of a read page, the measure between 80 and 100 characters, the frame's
  cap, the sheet and its column, the phone's sizes and Starlight's widths as the guide states them, and
  `tools/shoot.mjs` fails a documentation or landing specimen drawn with a shadow or moved, in capitals other than "On
  this page", with a listing off `code-surface`, or, at 1440 pixels, with a frame or a listing that does not hold
  these measures.

## References

- `src/tokens.source.json`, `src/css/base.css`, `src/css/starlight.css`, `specimens/docs.html`, `specimens/hero.html`
- [guidelines/03-typography.md](../../guidelines/03-typography.md),
  [guidelines/05-layout.md](../../guidelines/05-layout.md),
  [guidelines/12-applying.md](../../guidelines/12-applying.md)
- [Issue #71](https://github.com/NCodeGroup/brand/issues/71)
- [The documentation sketch's design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  sections 3 to 6
- [1017](1017-long-form-text-is-15-pixels-on-a-42-rem-measure-and-a-documentation-frame-stays-together-in-the-middle-of-the-window.md),
  [1019](1019-pages-that-are-read-take-the-calm-style.md) and
  [1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)
- [W3C: Understanding SC 1.4.8, Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html),
  read 2026-11-24
