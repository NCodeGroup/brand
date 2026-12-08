# 1024. The console's workspace is one sheet between the boundary's braces

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

The console is where a person acts inside one boundary. Its workspace holds the selector, which lists the pages of the
boundary, and the page's data, which is tables, forms and a save bar. The workspace stands between the braces of the
boundary the person acts in, `.scope.brace`, and today the selector and the data are each a plate.

A page that is read has one framed part: its sheet, on the page, with its navigation standing beside it and no plate
under it ([1019](1019-pages-that-are-read-take-the-calm-style.md), principle 1;
[the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
section 1). The console takes the calm style as work of its own, and it needs the same decision about its frame: which
parts are framed, and what the braces still do.

## Decision

**The console's workspace stays between the boundary's braces, with the selector on the page and the page's data on one
sheet.**

1. The workspace stays between the active boundary's braces, `.scope.brace`. The brace marks the scope the person acts
   in, and the frame is decided apart from it.
2. The selector, `.console__nav`, stands on the page without a plate, as a read page's navigation does. At 1088 pixels
   and below it is a sheet over the page, on `surface-raised`, edged by a hairline, under `elevation-overlay`.
3. The page's data, `.console__main`, is one sheet: `sheet`, edged by a hairline `border`, with the radius
   `radius-module`. Its foot, `.plate__foot`, and its save bar take that radius.
4. A table row under the pointer takes `surface-sunken`, with no bar.

## Options considered

- **The sheet** (chosen). It makes one framed part, as 1019's first principle asks, and it is the read page's frame, so
  the console and a page that is read share one shape.
- **A hairline plate.** Rejected: the selector's plate and the data's plate are two framed parts, and the selector
  would compete with the data for the eye.
- **Space alone, with the braces marking the boundary.** Rejected: a table's rows and its ruled empty rows need a
  ground, and braces alone would be read as a frame, which a brace never is.

## Consequences

- `src/css/base.css` draws `.console__main` on `sheet` with a hairline `border` and `radius-module`, and draws
  `.console__nav` without a plate. The specimens `console.html` and `settings.html` drop `plate` from both elements.
- The contrast gate measures the edge of a control and each status mark on `sheet`. `text`, `text-secondary`,
  `text-muted` and `primary-text` on `sheet` are measured already
  ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)).
- The brace rule is unchanged: the braces mark a boundary, and no frame is drawn from them
  (`guidelines/04-shape-and-depth.md`).

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [1019](1019-pages-that-are-read-take-the-calm-style.md)
- [guidelines/04-shape-and-depth.md](../../guidelines/04-shape-and-depth.md), the brace rule
- [specimens/console.html](../../specimens/console.html)
