# 1030. The email and the slides take the calm style

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** NCode Group
- **Amends:** 1013

## Context

[1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md) makes the email an
HTML email with every value inline and the slides a Marp theme with every value written out. It names the email's
color slots after the colors `deriveBrand()` writes: the key's `{{ primary }}`, `{{ primary_edge }}`,
`{{ primary_lip }}` and `{{ on_primary }}`, and the screen's `{{ screen }}` and `{{ on_screen }}`.

An application takes the calm style, and a key has no lip
([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)). Only a drawing of memory or of a
terminal keeps the screen, and a secret shown once is a value on the field of a listing
([1026](1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md)). A one-time code in an email and a code
block on a slide are neither memory nor a terminal.

## Decision

**The email and the slides take the calm style: one sheet, a flat key, headings at width 100%, names in sentence
case, and code on the field of a listing.**

1. The email's message is one sheet, `sheet`, edged by a hairline `border` with the radius `radius-module`, on
   `page`.
2. The email's key is flat: the face `{{ primary }}`, a hairline edge `{{ primary_edge }}` and the label
   `{{ on_primary }}`, with no lip. These are its color slots, filled from `deriveBrand()`'s light theme as 1013 says.
3. The email's code is a value read off the system, drawn as a secret shown once is (1026, point 3): `code-literal`
   on `code-surface`, edged by a hairline `code-border`, written inline. A tenant's color doesn't change it.
4. A slide stands on `sheet`, in both themes. Its headings take their roles at width 100%
   ([1025](1025-an-applications-headings-are-set-at-normal-width.md)). Its header and footer are set in `ui` and a
   table's head in `field`, at weight 600 in `text` over a `border-strong` hairline, all in sentence case
   ([1029](1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md)).
5. A code block on a slide is a quiet listing: `code-text` on `code-surface`, edged by a hairline `code-border`, in
   both themes. The theme colors no syntax, as 1013 says.
6. Neither file draws a lip, a glint, a shade or travel, and `tests/templates.test.mjs` fails when one does.

## Options considered

- **The calm style, with the code on the field of a listing** (chosen). The email and the slides speak with the voice
  of the pages and the application, and a code that is neither memory nor a terminal stands where 1026 puts a value.
- **The calm style, with the code on the screen.** Rejected: a deep blue field under a one-time code or a listing is
  the loud field the calm style does not draw, and 1026 keeps the screen for memory and a terminal.
- **The key's lip as a slot an application may leave empty.** Rejected: a key has no lip (1022), and a slot that
  draws nothing is one an application fills for nothing.

## Consequences

- An application fills three color slots, `{{ primary }}`, `{{ primary_edge }}` and `{{ on_primary }}`. The email's
  other colors are the same for NCode and every tenant.
- The contrast gate measures every pairing the two files draw: the text inks, `primary-text` and the edge of a
  control on `sheet`, the key's edge and face against `sheet`, and each code ink on `code-surface`
  ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)). It needs no pairing of its own
  for them.
- The email reads no `primary-lip`, which
  [1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md) lists for retirement.

## References

- [Issue #85](https://github.com/NCodeGroup/brand/issues/85)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  section 2
- [1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md), the record this
  one amends, and [1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md),
  [1025](1025-an-applications-headings-are-set-at-normal-width.md),
  [1026](1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md) and
  [1029](1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md)
- [src/email/instrument.html](../../src/email/instrument.html),
  [src/slides/instrument.css](../../src/slides/instrument.css) and
  [tests/templates.test.mjs](../../tests/templates.test.mjs)
