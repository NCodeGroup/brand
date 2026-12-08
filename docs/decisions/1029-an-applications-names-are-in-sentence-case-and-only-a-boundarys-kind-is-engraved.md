# 1029. An application's names are in sentence case, and only a boundary's kind is engraved

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

An application names fixed parts: a table's column heads, a selector's group, a control's label such as "Rows per
page", and the kind of a security boundary, on its plate and in the display's steps. The `label` role sets a name in
narrow capitals at 11 pixels.

The calm style is in sentence case with one label in capitals, and it engraves nothing else
([the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
section 2, principle 3; [1019](1019-pages-that-are-read-take-the-calm-style.md), third principle). The design keeps the
`{N}` mark, every file of its kit and the brace's rule (section 1). An application takes the calm style
([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)) and sets its headings at normal width
([1025](1025-an-applications-headings-are-set-at-normal-width.md)).

## Decision

**An application names its parts in sentence case, and the one kind of label it engraves is the kind of a security
boundary.**

1. The kind of a boundary, Platform, Team or Tenant, is engraved in the `label` role, on the boundary plate and in the
   steps of the display. It is an application's one capitals label, as "On this page" is the one capitals label of a
   page that is read.
2. A table's column head is in sentence case at weight 600 in `text`, with no fill, as the head of a table on a page
   that is read.
3. The name of a selector's group is set in `nav-group`, in `text`, as a group of a read page's navigation.
4. A control's label, such as "Rows per page", is a word in `text-secondary`, and a cell's label on a phone is a word
   in the cell's ink. A field's label keeps the `field` role, in sentence case.
5. The pages not yet redrawn keep their engraved names, such as an alert's word, a tag and the names of a list of
   pairs, until each is redrawn as work of its own (1022). Material UI's `overline` and `label` variants read the
   `label` role, and take this record's rule with the work that redraws the Material UI data.

## Options considered

- **Sentence case, with a boundary's kind engraved** (chosen). One voice with a page that is read, whose one capitals
  label 1019 allows, and the boundary plate keeps the engraved kind the brace kit draws.
- **Engraved capitals for every fixed name in an application.** Rejected: an application would speak in two voices,
  narrow capitals over text at normal width, which 1025 rejects for headings, and the design does not draw "engraved
  capitals as a general label voice" (section 1).
- **Sentence case everywhere, the boundary's kind too.** Rejected: the boundary plate belongs to the brace kit the
  design keeps (section 1), and its engraved kind tells a boundary from every other name on the bar.

## Consequences

- No token changes value. The `label` role and `--nc-width-label` keep their values
  ([1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md) keeps the width as the width of the one
  engraved label), and the role's note names its two uses.
- The console's column heads, its selector's group and its controls' labels are in sentence case in
  `specimens/console.html` and `specimens/settings.html`, and `guidelines/03-typography.md` and
  `guidelines/06-components.md` give the rule.
- A new record rather than a point in 1022 or 1025: neither record's title covers a name's case, and the index then
  lists the decision.

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  sections 1 and 2
- [1019](1019-pages-that-are-read-take-the-calm-style.md)
- [1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)
- [1025](1025-an-applications-headings-are-set-at-normal-width.md)
- [1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md)
- [src/css/base.css](../../src/css/base.css), [specimens/console.html](../../specimens/console.html)
