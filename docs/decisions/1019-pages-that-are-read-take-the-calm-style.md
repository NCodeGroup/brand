# 1019. Pages that are read take the calm style

- **Status:** Accepted (amended by 1021: the calm style's type roles include nav-current, the current entry of a navigation; amended by 1022: an application takes the calm style too, starting with the console)
- **Date:** 2026-12-06
- **Deciders:** NCode Group
- **Amends:** 1017

## Context

A documentation page is read for minutes at a time. The long-form rules of
[1017](1017-long-form-text-is-15-pixels-on-a-42-rem-measure-and-a-documentation-frame-stays-together-in-the-middle-of-the-window.md)
set it in the console's grammar: small text on a narrow measure, inside a frame, with every listing on a screen, a
deep blue field. Readers find such a page cramped and loud. The calm style is sections 1 to 3 of
[the documentation sketch's design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md).

## Decision

**A documentation page and a landing page take the calm style: one framed part, one accent, sentence case with one
capitals label, normal width, flat depth, quiet code and space before lines.**

1. *One framed part.* A page frames one part at most, and the rest stands on its sheet, `sheet`.
2. *One accent.* The brand, as `primary-text`, is the one hue a page adds to its inks. Amber keeps its one meaning:
   in a listing, a literal.
3. *Sentence case with one capitals label.* Headings, the navigation and the index are in sentence case. The
   capitals of the `label` role mark one kind of label at most.
4. *Normal width.* Headings and text are set in Instrument Sans at width 100%.
5. *Flat depth.* A page draws no lip, shade or glint: the sheet, a hairline and space tell its parts apart.
6. *Quiet code.* A listing is `code-surface`, edged by `code-border`, with code in the text's own inks, `code-text`,
   `code-name` and `code-comment`, keywords in `code-keyword`, literals in `code-literal` and a marked line on
   `code-mark`. `syntax/instrument-code.json` colors code with these roles for Expressive Code.
7. *Space before lines.* Space separates the parts of a page, and a hairline is drawn only where space cannot.

The style's roles are semantic tokens. `sheet` is stone 0 in the light theme and stone 925 in the dark. Of the eight
code roles, `code-keyword` and `code-mark` take the values of `primary-text` and `primary-subtle` and follow a
tenant's color as they do; the others take the values of `border`, `text-secondary`, `text`, `text-muted` and
`warning-text`, and `code-surface` is stone 100 and stone 975. The type roles are `subheading-long`, 22 pixels on a
line of 30 at weight 700 and -0.02 em, `nav`, 15 on 20, `nav-group`, 16 on 22 at weight 600, and `index`, 14 on
20, all at width 100%. The type scale holds a step of 22 pixels beside the steps 1017 names. The contrast gate holds
each code ink on `code-surface` and on `code-mark`, and `text`, `text-secondary`, `text-muted` and `primary-text` on
`sheet`, at 4.5 to 1 in both themes, and the tenant derivation holds `code-keyword` as it holds `primary-text`, and
each code ink on `code-mark` as it holds text on `primary-subtle`
([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)). `code-border` is decoration.

The console, the sign-in pages, email and slides keep the Instrument grammar until each is redrawn as work of its
own. The `{N}` mark, its kit and the brace rule are unchanged.

## Options considered

- **Roles of the calm style beside the Instrument's** (chosen). A read page gets the roles it needs, and every
  existing role keeps its value, so nothing that uses one changes.
- **Restyling the long-form rules in place.** Rejected: the plate, key, lamp and screen grammar is what makes a read
  page busy, and restyling its parts keeps the grammar.
- **A second typeface.** Rejected: Instrument Sans at normal width already reads well, and one family is one license
  and one download.

## Consequences

- `css/base.css`, `css/starlight.css` and the specimens keep the long-form rules of 1017 until the work that
  redraws the documentation and landing specimens applies the calm style.
- `syntax/instrument-screen.json` stays the theme of code on a screen
  ([1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)).
- Each role is public: renaming or removing one is a major version
  ([1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md),
  [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).

## References

- [Issue #70](https://github.com/NCodeGroup/brand/issues/70)
- [The documentation sketch's design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  sections 1 to 3
- [src/tokens.source.json](../../src/tokens.source.json), [lib/contrast.mjs](../../lib/contrast.mjs),
  [lib/syntax.mjs](../../lib/syntax.mjs), [syntax/instrument-code.json](../../syntax/instrument-code.json)
- [1017](1017-long-form-text-is-15-pixels-on-a-42-rem-measure-and-a-documentation-frame-stays-together-in-the-middle-of-the-window.md),
  the long-form rules and the type scale this record amends
