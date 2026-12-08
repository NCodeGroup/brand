# 1031. Long-form text is 16 pixels on a line of 1.625, and one scale serves every width

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** NCode Group
- **Amends:** 1020

## Context

[1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md) sets a page that is
read at 17 pixels on a line of 1.75, its title at 36 pixels and a section's heading at 28, both at weight 700, its
navigation at 15 pixels under group names of 16, its index at 14 and its listings at 14, with a second set of steps
for a phone: text 16, a title 32, a section's heading 24 and a listing 13. Set so, a documentation page reads as
large and bulky beside Ghostty's documentation and Claude Code on the web. The compact frame's design sets each part
of the page a step smaller and a weight lighter, and keeps the space between the parts
([the design](https://github.com/NCodeGroup/docs/blob/f62f08032702e23665a350102b2a174ffdbd6a92/sketch/compact/DESIGN.md),
sections 2, 3 and 4.1). Instrument Sans sets a character of English text in about 0.46 em, and Martian Mono at 75%
in 0.6 em (1020). Starlight reads its sizes and widths from the custom properties `css/starlight.css` sets, and
paints its page, its site bar and its sidebar with `--sl-color-bg`, `--sl-color-bg-nav` and `--sl-color-bg-sidebar`.

## Decision

**Long-form text is 16 pixels on a line of 1.625, the body's size, and a page that is read takes one scale at every
width.**

1. The scale is 11, 12, 13, 14, 16, 18, 20, 22, 24, 30, 32, 40, 48, 52 and 60 pixels. No two steps hold one value:
   a navigation entry is set at `md`, text at `base` and the third heading level at `lg`, and `heading-long`, 22
   pixels, and `title-long`, 30, are the two steps of a page that is read.
2. The roles of a page that is read are Instrument Sans at width 100%: `reading` 16 on a line of 26, the leading
   `reading`, 1.625; `lead` 16 on 26; `subheading-long` 18 on 24, `heading-long` 22 on 28 and `title-long` 30 on 38,
   the three at weight 600 and tracked `heading`, -0.012 em; `nav` 14 on 20, and `nav-current` the same at weight
   500; `nav-group` 13 on 18 at weight 600; and `index` 13 on 18. `code` is 13 on 21, in Martian Mono at 75%. `lead`
   is the text's size, told apart by its place and, where a stylesheet draws it so, its color. Every role keeps its
   name.
3. One scale serves every width: a phone takes the desk's steps, and no stylesheet sets a size of its own for a page
   that is read at 640 pixels and below.
4. `css/starlight.css` sets the body to 16 pixels on a line of 1.625 and code to 13, and the headings to 30, 22, 18
   and 16 on a line of 1.2727, at every width. It sets the site bar to 3.5 rem high, the sidebar to 16 rem, the
   navigation's rail, with the rail of the page's index as wide, and the content column to 50 rem, which holds a
   listing line of 95 characters at 13 pixels inside the listing's padding. Starlight's page, site bar and sidebar
   are one surface, the sheet: `--sl-color-bg`, `--sl-color-bg-nav` and `--sl-color-bg-sidebar` are
   `--nc-color-sheet`.
5. The measure is 42 rem, about 91 characters at 16 pixels. 1020's frame, its points 4 to 6, stands, but for the
   sheet's column in `css/base.css`, which is 50 rem, as Starlight's, and holds a listing line of 95 characters at
   13 pixels.

## Options considered

- **16 pixels on a line of 1.625** (chosen). At 17 pixels the page's parts are a step too large for the frame
  around them; 16 on 26 is what the approved sketch sets.
- **17 pixels on a line of 1.75, with smaller headings.** The page stays tall, and the frame around it cramped.
- **Headings at weight 700, tracked -0.02 em.** They are the heaviest parts of the page; at weight 600 and tracked
  `heading`, -0.012 em, a heading of a page that is read weighs what an application's does.
- **`lead` a step above the text.** A first paragraph is told apart by its place and its color, and a larger one is
  one more size on the page.
- **A phone's own steps.** The desk's steps are at or under the sizes a phone had, 16, 32 and 24, so a second set
  would make a phone's headings larger than a desk's.
- **Keeping `nav`, `reading` and `subheading-long` as steps.** Each holds the value of a plain step, 14, 16 and 18
  pixels: two names for one value, where the roles already keep their names.
- **A column of 48 rem.** Six listings of the NCode sites that fit a column of 50 rem would scroll sideways
  ([the design](https://github.com/NCodeGroup/docs/blob/f62f08032702e23665a350102b2a174ffdbd6a92/sketch/compact/DESIGN.md),
  section 6).
- **Starlight's page, site bar and sidebar on `page`.** In the light theme `page` is grey; on one surface, the
  sheet, a page is white, and hairlines and space tell its parts apart.

## Consequences

- A value change is a minor version, and the steps that leave, `nav`, `reading` and `subheading-long` of the type
  scale, are custom properties, whose removal 1004 counts as a major change: before 1.0.0 both raise the minor
  number ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).
- `mui/instrument.json` changes in its listing alone: `fontSize` 0.8125rem on a `lineHeight` of 1.6154.
- The slides follow, at 1.75 times each role's size
  ([1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md)): a code block
  and the line of a title slide take the `code` and `lead` roles' sizes.
- A documentation toolchain that vendors `css/starlight.css` gets the sizes and widths above and draws one surface,
  and sets no size of its own for a phone.
- A line of about 91 characters is longer than the 80 that WCAG 2.2's success criterion 1.4.8 asks for at level
  AAA, as 1020 says of its 86.
- `tests/stylesheets.test.mjs` holds the steps of a page that is read, its text at the body's size, the measure
  between 80 and 100 characters, no size for a phone in `css/starlight.css` or for a page that is read in
  `css/base.css`, and Starlight's widths as the guide states them.

## References

- [Issue #95](https://github.com/NCodeGroup/brand/issues/95)
- [The compact frame's design](https://github.com/NCodeGroup/docs/blob/f62f08032702e23665a350102b2a174ffdbd6a92/sketch/compact/DESIGN.md),
  sections 2, 3, 4.1 and 6
- `src/tokens.source.json`, `src/css/starlight.css`, `src/css/base.css`
- [guidelines/03-typography.md](../../guidelines/03-typography.md),
  [guidelines/05-layout.md](../../guidelines/05-layout.md),
  [guidelines/12-applying.md](../../guidelines/12-applying.md)
- [1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md), the record this
  one amends, [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md) and
  [1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md)
