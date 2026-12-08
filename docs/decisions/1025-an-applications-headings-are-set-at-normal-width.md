# 1025. An application's headings are set at normal width

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

A page that is read sets its headings at normal width: Instrument Sans at width 100%
([1019](1019-pages-that-are-read-take-the-calm-style.md), fourth principle). The three type roles an application
uses for its headings, `title`, `heading` and `subheading`, are set in the narrow display width,
`--nc-width-display`. An application that takes the calm style would then speak with two voices, a narrow heading
over text at normal width. The design sets all type in "Instrument Sans at 100% for everything"
([the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
section 2). Material UI's variants h1 to h5 read their type from these roles (`lib/mui.mjs`), so a change to a role
reaches an application built on Material UI.

## Decision

**The type roles `title`, `heading` and `subheading` take width 100%, `--nc-width-text`.**

1. Each of the three roles takes its `-stretch` from `--nc-width-text`. Its size, line, weight and tracking are the
   values it has.
2. `css/base.css` sets each heading with its role's `-stretch`, so a heading is drawn at the width its role names.
3. Material UI's variants h1 to h5 follow, because `lib/mui.mjs` reads them from these roles.

## Options considered

- **Normal width** (chosen). One voice, as 1019's fourth principle and the design's section 2 ("Instrument Sans at
  100% for everything") say: a heading and the text under it are the same face at the same width.
- **The narrow roles kept for an application.** Rejected: the same heading would have two widths, one for a page that
  is read and one for an application, and `--nc-width-display` would stay for three roles.

## Consequences

- A change of value of three public roles is a minor version before 1.0.0
  ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)), and the changelog names it.
- Nothing reads `--nc-width-display` once the three roles leave it;
  [1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md) lists it among the tokens that go.

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  section 2
- [1019](1019-pages-that-are-read-take-the-calm-style.md)
- [src/tokens.source.json](../../src/tokens.source.json), [lib/mui.mjs](../../lib/mui.mjs)
