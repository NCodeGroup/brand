# 1022. An application takes the calm style, and its controls are flat

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group
- **Amends:** 1019

## Context

[1019](1019-pages-that-are-read-take-the-calm-style.md) gave the pages that are read the calm style. It left the
console, the sign-in pages, consent, settings, states, the product page, email and slides in the Instrument grammar.
An application is used, not read: a control must show its edge, that it can be pressed or filled, its focus and that it
is pressed. The Instrument grammar draws a control with a lip, a glint, a travel and a shade, which the calm style
does not draw ([the design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
sections 2 and 4).

## Decision

**A control is a hairline edge, a face whose fill steps on hover and when pressed, and the focus ring.**

1. A key has the face `control` and the edge `border-strong`. On hover the face is `control-hover`, and when pressed
   it is `control-pressed`. A primary key has the face `primary` and the edge `primary-edge`, and its face steps to
   `primary-hover` and `primary-pressed`. A danger key has the face `danger` and the edge `danger-hover`. A ghost key
   has no face or edge until touched, and then `ghost-hover` and `ghost-pressed`. A key has no lip, no glint and no
   travel.
2. A well, a check box, a radio and a switch's track have the face `well` and the edge `border-strong`, with no
   shade. A check box that is checked and a switch that is on take `primary` with the edge `primary-edge`. A chosen
   radio's ring, 2 pixels wide (`border-bold`), and its dot are `primary-text`. A well in error is edged
   `danger-mark`.
3. A plate is a hairline `border` on `surface`, and `.plate--raised` is drawn the same.
4. Focus is one ring, `focus`, `focus-width` wide and `focus-gap` clear.
5. The one soft shadow is `elevation-overlay`, under a dialog, a sheet or a menu. Its value is that shadow alone,
   `0 28px 64px -16px` `shadow`.
6. The contrast gate holds every edge at 3 to 1 and every label at 4.5 to 1 in both themes through its pairings
   ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)), and it measures the edge of a
   control on `sheet` too. A tenant's color drives only the primary key, which the derivation guards.
7. The console takes the calm style, as 1022 to 1026 and 1029 say. The sign-in pages, consent, settings, states, the
   product page, email and slides keep the Instrument grammar until each is redrawn as work of its own.

## Options considered

- **A hairline edge with a fill that steps** (chosen). The edge is what reaches 3 to 1, and it is the key of a page
  that is read (the design, section 4).
- **A filled face without an edge.** Rejected: a neutral face beside its plate, stone 0 on stone 50, is far below
  3 to 1.
- **An outline alone.** Rejected: hover and pressed would have no face to step, and a primary key would lose its face.

## Consequences

- `css/base.css` draws keys, wells, checks, radios, switches and plates without `lip`, `glint`, `shade`, `travel` or
  the `recessed`, `flush` and `raised` shadows.
- `tests/stylesheets.test.mjs` ("an application is flat") and `tools/shoot.mjs` (the console) fail on them.
- Every specimen that uses these controls takes the drawing.
- The value of `elevation-overlay` is one soft shadow, and a value change is a minor version before 1.0.0
  ([1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  section 2 and section 4's key
- [1019](1019-pages-that-are-read-take-the-calm-style.md), the record this one amends, and
  [1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)
- [src/css/base.css](../../src/css/base.css), [lib/contrast.mjs](../../lib/contrast.mjs) and
  [tools/shoot.mjs](../../tools/shoot.mjs)
