# 1032. A documentation page is the window: the navigation and the index are rails at its edges

- **Status:** Accepted (amended by 1034: a page of an API's reference opens its head with a breadcrumb)
- **Date:** 2026-12-08
- **Deciders:** NCode Group
- **Supersedes:** 1020

## Context

[1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md) frames a page that is
read as its navigation, standing on the page, and one sheet, edged by a hairline with the radius
`--nc-radius-module`, that holds the text and the index of its headings; together they are no wider than 90 rem, in
the middle of the window, and a landing page stands in the same frame, with one sheet and the package's ID above its
headline.
[1031](1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md) sets its scale, its
roles and its 50 rem column. In a wide window that frame leaves most of the width as margin, and its sheet is a second
surface that makes the page feel cramped. A product page is not a page that is read: its copy, under its `headline`,
stands beside a drawing. The maintainer approved a frame that uses the window, as Ghostty's documentation and Claude
Code on the web do
([the design](https://github.com/NCodeGroup/docs/blob/f62f08032702e23665a350102b2a174ffdbd6a92/sketch/compact/DESIGN.md),
sections 2, 3 and 4.2).

## Decision

**A documentation page is the window: the site bar spans it, the navigation is a rail at its start and the index of
the page's headings a rail at its end, and the text column stands midway between them, on one surface.**

1. The site bar runs from edge to edge, 3.5 rem high with 1.5 rem at its sides, over a hairline. The mark is 1.5 rem
   high and the product's name is `minor`. The search field stands at the end, before the links and the theme
   switch, 16 rem wide at most, and gives way before the brand does.
2. The navigation is a rail of 16 rem at the window's start, with a hairline at its end for the height of the page,
   padded 1.5 rem at its top and sides and 3 rem at its foot. A group's name, `nav-group`, sits 0.5 rem above its
   list, groups stand 1.5 rem apart, and an entry is `nav` on the hairline.
3. The index of the page's headings is a rail of 16 rem at the window's end, sticky, padded 3 rem above, 1 rem before
   and 1.5 rem after its entries, `index`, under "On this page", the page's one capitals label: its name is level
   with the title. The rail stays on a page with no index, so the text stands in one place on every page.
4. The text column stands midway between the rails: 50 rem wide at most, padded 2.5 rem at its sides and 3 rem above
   the title, and it narrows before either rail does. Running text keeps the 42 rem measure. The head is the title,
   the lead and one hairline as wide as the text column, with no breadcrumb. A section starts 3 rem after the text
   before it and a group 2 rem, and blocks stand 1.25 rem apart. A listing and a table start `--nc-bleed` before the
   text and take the width of the column; a listing is quiet, in `syntax/instrument-code.json`, and a table has no
   frame.
5. One surface, `--nc-color-sheet`: no part has an edge, a radius or a fill of its own but a listing, a card and the
   links to the previous and next page, and nothing is raised, recessed or moved. A card is padded 1 rem, and its
   title is `minor` at the interface's size.
6. Nothing caps the frame: in a wider window the room on each side of the text grows. At 1280 pixels and below the
   index is left out and the text has the room; at 960 pixels and below the navigation is a sheet over the page.
7. A package's landing page is the first page of its documentation, in this frame. Its head is a page's head: the
   headline as the title, in `title-long`, one line as the lead, two keys, 36 pixels high and 44 on a phone, and the
   install command, 28 rem wide at most, then the hairline; its sections follow as a page's sections. No picture
   stands beside the copy and no badge is in the first screen. No package ID stands above the headline, since the site
   bar names the product, and no page of a documentation site takes the `headline` role.
8. The product page is not a documentation page and keeps its frame: one sheet in the middle of the window, no wider
   than 90 rem, under a site bar capped with it, with its `headline`: 52 pixels, 48 at 1088 pixels and below and 40
   on a phone.
9. 1031's scale, roles and column stand. The contrast floor, the control heights, the space scale and the breakpoints
   are no part of this decision.

## Options considered

From the design's section 2:

- **The window, with nothing capping it** (chosen). A wide window is used, and each rail has one fixed place.
- **A cap of 90 rem, or a wider one.** The margin the maintainer saw; a wider cap only moves it.
- **The text and the index centered together, or the index beside the text.** At 1878 pixels the index and the empty
  band after it read as one column about 520 pixels wide.
- **A grid only where a page has an index.** The text moves by half a rail between pages.
- **The `page` color for everything.** It is gray in the light theme; on the sheet a page is white.
- **A text column as wide as the window.** A longer line is harder to read.
- **A smaller headline role for a landing page.** One title size on every page of a site; a headline of 52 pixels is
  the loudest part of a calm page, and the `headline` role stays for a product page.

## Consequences

- A documentation page, a landing page and the guide's pages take one frame, and `css/base.css`'s documentation
  scene holds no `90rem`: the product page states its own cap and sheet.
- The class that holds the text and the index is `.docs__main`, and the product page's frame and sheet are
  `.product__frame` and `.product__sheet`; before 1.0.0 a rename raises the minor version
  ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).
- `tests/stylesheets.test.mjs` holds the rails, the text column, the one surface and the frame without a cap, and
  `tools/shoot.mjs` fails a documentation or landing specimen whose rails, at 1440 pixels, are not 256 pixels wide at
  the window's edges, or whose text column is not midway between them.

## References

- [Issue #96](https://github.com/NCodeGroup/brand/issues/96)
- [The compact frame's design](https://github.com/NCodeGroup/docs/blob/f62f08032702e23665a350102b2a174ffdbd6a92/sketch/compact/DESIGN.md),
  sections 2, 3 and 4.2
- `src/css/base.css`, `specimens/`, `tools/shoot.mjs` and [guidelines/05-layout.md](../../guidelines/05-layout.md)
- [1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md), which this record
  supersedes with [1031](1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md)
