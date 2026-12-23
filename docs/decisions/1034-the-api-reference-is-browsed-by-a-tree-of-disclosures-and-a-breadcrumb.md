# 1034. The API reference is browsed by a tree of disclosures and a breadcrumb

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** NCode Group
- **Amends:** 1032, 1033

## Context

[1033](1033-the-brand-ships-api-reference-pages-as-a-stylesheet-and-a-class-contract.md) ships the parts of an API
reference's pages as `css/reference.css` and a class contract, and says nothing of how a reader moves between those
pages. The rail of [1032](1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md)
is a list of a few groups, made for guides: a reference has a page for each namespace and each type, whose names are
long, share a stem and say nothing of their kind, and a reader who arrives from a search lands on one with no sign of
the package it belongs to. A renderer that solves this alone draws a navigation the brand doesn't have. 1032 also
gives a page's head no breadcrumb, which holds for a guide, whose place the rail shows in a glance.

## Decision

**The rail of a reference is its own, with its scope, a filter and a tree of plain disclosures, and each page of a
reference opens with a breadcrumb. `css/reference.css` draws them, and their classes are part of its contract.**

1. The classes are `.refscope`, `.reffilter`, `.reftree`, `.refglyph` and `.refpath`, with their parts and variants. A
   rename or a removal of one is a major version, and before 1.0.0 it raises the minor number, as
   [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md) says. This amends 1033.
2. The tree is a list in a list: a namespace is a `details` element, whose summary is its row, and a type is a link.
   It works with no script and with the keys a browser gives a disclosure and a link. A namespace under another shows
   the rest of its name after its parent's, and its own page is its first row, "Overview".
3. A type's kind is one of seven icons of the set in `icons/`, each a shape of its own with its word as its accessible
   name. The marker takes its row's ink and carries no color of its own.
4. A name is one line, cut with an ellipsis, and a hovered or focused row lets the whole name out in place over the
   rows under it. No row moves and no script is needed.
5. The filter needs a script, so a renderer without one leaves it out. The brand draws its field, its hint, its clear
   key, its note and a match; the renderer decides what it searches.
6. The rail starts with a link back to the guides and concepts and with the reference's name, which names the rail.
7. The breadcrumb is the package, the namespace and the type, above the title. A page of a reference is the one kind
   of documentation page that has one. This amends 1032.

Every ink is a pairing the contrast gate
([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)) measures in both themes for any
tenant's color, and the parts keep the calm style ([1019](1019-pages-that-are-read-take-the-calm-style.md)).

## Options considered

- **A list of disclosures and links** (chosen). It works before a script loads and without one, and a screen reader
  already knows both elements.
- **A tree widget, `role="tree"`.** It gives the arrow keys, and asks for a script that moves the focus, a mode in a
  screen reader that readers of documentation seldom meet, and a second behavior for a row that is a link and a
  branch at once.
- **A namespace's name as a link, with a separate key that opens it.** It saves the "Overview" row and puts two
  targets in a row of 28 pixels, or a link inside a `summary`, which a screen reader reads as one control.
- **A letter in a colored tile for each kind.** It is known from editors, but it sets a capital on a tint, which the
  calm style has no place for, and an enum and a class of extension blocks share a letter.
- **Names that wrap.** Nothing is hidden, and rows of one, two and three lines make a list of a hundred types hard to
  scan.
- **A `title` attribute for the whole name.** A keyboard and a touch screen never show it.

## Consequences

- A renderer writes the markup of
  [specimens/reference-navigation.html](../../specimens/reference-navigation.html), with a script for the filter and
  for the Escape key alone.
- The three specimens of 1033 stand in this rail and open with a breadcrumb.
- The icon set holds seven `kind-` icons, which stand for a .NET type's kind and nothing else.
- `tests/stylesheets.test.mjs` holds each ink to the ground it stands on, and `tools/shoot.mjs` holds the specimen to
  the calm style on a desktop and a phone.

## References

- [Issue #125](https://github.com/NCodeGroup/brand/issues/125)
- [css/reference.css](../../src/css/reference.css)
- [The guide: components](../../guidelines/06-components.md#an-api-references-navigation)
- [1032](1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md) and
  [1033](1033-the-brand-ships-api-reference-pages-as-a-stylesheet-and-a-class-contract.md), which this record amends
