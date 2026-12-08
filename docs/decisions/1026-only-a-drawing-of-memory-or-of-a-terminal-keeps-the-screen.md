# 1026. Only a drawing of memory or of a terminal keeps the screen

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

The Instrument grammar draws the console's display, a secret shown once, a document read off the system and a tooltip
on the deep blue screen. The design keeps the screen roles because "a drawing of memory or of a terminal is still a
screen"
([the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
section 3). A deep blue field in every bar and under every value is the loud field
a page that is read does not have ([1019](1019-pages-that-are-read-take-the-calm-style.md)), and it competes with the
one accent. An application that takes the calm style needs a rule for which of its surfaces are drawn on the screen.

## Decision

**A drawing of memory or of a terminal keeps the deep blue screen, and every other surface of an application is
drawn without it.**

1. A drawing of memory or of a terminal keeps the deep blue screen, the `screen` roles and
   `syntax/instrument-screen.json`
   ([1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)): the product page's memory
   cells and its lattice, and a terminal. A screen is flat, with no `screen-shade`.
2. The console's display is no screen: its words stand on the bar. The boundaries are in order in `text-muted`, the
   active one shows its boundary plate, the page's name is in `text`, and the signed-in subject is in
   `text-secondary` beside the `user` icon. The boundary plate keeps its fill and its bezel, and the gate measures it
   against the page.
3. A secret shown once is a value on `code-surface`, edged `code-border`, in `code-literal`, with its copy key. A
   document read off the system is a quiet listing.
4. A tooltip is an overlay: `text` on `surface-raised`, edged `border`, under `elevation-overlay`.
5. Material UI's secondary is the neutral text: `main` `text`, `dark` `text-secondary`, and `contrastText` `page`.
   With NCode's colors, `page` on `text` is 14.75 to 1 light and 17.35 to 1 dark, and on `text-secondary` it is 7.21
   and 10.61. The work that redraws the Material UI data writes these roles and their pairings.

## Options considered

- **The screen only for a drawing of memory or of a terminal** (chosen). The design (section 3) keeps the screen
  roles because "a drawing of memory or of a terminal is still a screen", and the screen's lit inks are what draw
  bytes lit and zeroed.
- **The screen on every surface of an application.** Rejected: a deep blue field in every bar and under every value
  is the loud field a page that is read does not have (1019), and it breaks the one accent.
- **The quiet listing everywhere.** Rejected: a drawing of memory shows bytes lit and zeroed, which the screen's lit
  inks draw and a quiet listing has no ink for.

## Consequences

- The console's display, the secret, the document, the tooltip and Material UI's data take the drawing this record
  gives as each surface is redrawn. The screens of the pages not yet redrawn, `.screen`, `.readout` and the consent
  page's `.party__icon` in `css/base.css`, keep the shade under their top edge, `screen-shade` at the depth `travel`,
  until each page is redrawn ([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md), point 7),
  and those two tokens then have no reader
  ([1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md)).
- A tenant's `secondaryColor` drives screens, the lit boundary plate and the tenant's braces.
- The gate measures the boundary plate (`screen` with `screen-lit`, `on-screen` and `hazard`) against the page
  ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)).

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  section 3
- [1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md),
  [1019](1019-pages-that-are-read-take-the-calm-style.md)
- [lib/mui.mjs](../../lib/mui.mjs)
