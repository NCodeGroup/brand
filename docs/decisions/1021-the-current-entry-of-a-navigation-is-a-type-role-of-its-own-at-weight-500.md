# 1021. The current entry of a navigation is a type role of its own, at weight 500

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group
- **Amends:** 1019, 1020

## Context

The documentation sketch's design sets an entry of a documentation page's navigation at weight 400 and the current
entry at weight 500, in `primary-text` with its stretch of the hairline in `primary-text`
([the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
sections 3 and 4). The type roles of a page that is read
([1019](1019-pages-that-are-read-take-the-calm-style.md)) give the navigation `nav` and `nav-group`, and weight 500
is the primitive `--nc-weight-medium` alone. A theme reads only the public tier
([1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md)), so without a role a
documentation theme tells the current entry by its color and its line alone
([NCodeGroup/docs#108](https://github.com/NCodeGroup/docs/pull/108)).

## Decision

**The current entry of a documentation page's navigation is set in the type role `nav-current`, which is `nav` at
weight 500.**

1. `nav-current` is Instrument Sans, 15 pixels on a line of 20, at weight 500, width 100% and tracking 0: every
   value of `nav` but its weight. A theme sets it as it sets every role, with `--nc-type-nav-current`,
   `--nc-type-nav-current-stretch` and `--nc-type-nav-current-tracking`.
2. The current entry is `nav-current` in `primary-text`, with its stretch of the hairline in `primary-text`. The
   documentation scene of `css/base.css` draws it so, on `.navgroup__link[aria-current="page"]`, and a
   documentation toolchain's rules follow that scene ([guidelines/12-applying.md](../../guidelines/12-applying.md)).
3. The type roles of the calm style are `subheading-long`, `nav`, `nav-current`, `nav-group` and `index`.

## Options considered

- **A type role of its own** (chosen). A type role is how the public tier names type: one shorthand with its width
  and its letter spacing beside it, so a theme sets the current entry the way it sets every other entry.
- **A public weight role among the weight steps.** Rejected: `--nc-weight-*` names the private steps of the scale,
  and one public name among them blurs the line 1002 draws. A theme would also build the current entry from a role
  and a weight.
- **`--nc-weight-medium` made public.** Rejected: a public step promises every use of weight 500, where the design
  names one.

## Consequences

- Adding a role is a minor version, and renaming or removing it is a major one
  ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).
- `specimens/foundations.html` shows the role beside `nav`, and `guidelines/03-typography.md` and
  `guidelines/13-token-reference.md` list it.
- At weight 500 a word is a little wider than at 400: an entry close to the width of the navigation's 17 rem
  column can take one more line when it is current.

## References

- [Issue #75](https://github.com/NCodeGroup/brand/issues/75)
- [The documentation sketch's design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  sections 3 and 4
- [src/tokens.source.json](../../src/tokens.source.json), [src/css/base.css](../../src/css/base.css)
- [1019](1019-pages-that-are-read-take-the-calm-style.md) and
  [1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md), the records
  this one amends, and [1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md)
