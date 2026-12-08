# 1023. State is shown by color and weight, beside a word, a line or an icon

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

The Instrument grammar tells a state by a lamp: a small light beside the current entry of a selector, beside a latched
key and beside a status. A page that is read has no lamp, and its navigation marks the current entry by color,
weight and a line
([1021](1021-the-current-entry-of-a-navigation-is-a-type-role-of-its-own-at-weight-500.md)). An application takes the
calm style as well ([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)), so it needs one
way to show which entry is current, which key is latched and what a status is, without a lamp and without a color that
works alone ([guidelines/10-accessibility.md](../../guidelines/10-accessibility.md)). It also needs a waiting state
that does not loop, since nothing in an application loops ([guidelines/08-motion.md](../../guidelines/08-motion.md)).

## Decision

**A state is shown by color and weight, beside a word, a line or an icon, and an application draws no lamp.**

1. The current entry of a selector, `.navkey[aria-current]`, is `primary-text` at weight 600 with a `border-bold` line
   of `primary-text` at its start: no fill and no lamp.
2. A latched key, whether it is set by `aria-pressed`, `aria-selected` or `aria-current`, by `.is-latched`, or is the
   chosen key of the theme switch, has the face `primary-subtle`, the ink `primary-text` and a `border-bold` line in
   its ink along its foot.
3. A status, `.status`, is a word at weight 500 beside the icon of its kind
   ([guidelines/07-icons.md](../../guidelines/07-icons.md)): `.status--success` with the `success` icon in
   `success-mark`, `.status--warning` with `caution` in `warning-mark`, `.status--danger` with `error` in
   `danger-mark`, `.status--info` with `info` in `info-mark`, and `.status--off` with `minus` in `text-muted`, its word
   in `text-secondary`.
4. A radio keeps its dot in a ring, a switch keeps its I or O and its position, and a boundary keeps its icon, its
   word and its fill.
5. An application draws no lamp: the console draws none, and `.lamp` is in `css/base.css` only for the pages not yet
   redrawn.
6. A waiting state is a word that says what is awaited, such as "Loading clients", in `text-secondary`, where the
   result will appear, in a live region, `role="status"`. Nothing loops: no spinner, no lamp that steps and no
   shimmer. A wait whose steps or amount are known counts them in its word, such as "Signing 2 of 5", and the count
   changes in one step, as a readout does. A key that starts the wait is disabled until the wait ends.

## Options considered

- **Color and weight beside a word, a line or an icon** (chosen). It is how a read page marks its current entry
  ([1021](1021-the-current-entry-of-a-navigation-is-a-type-role-of-its-own-at-weight-500.md)), so the two speak with
  one voice, and color never works alone ([guidelines/10-accessibility.md](../../guidelines/10-accessibility.md)): a
  word, a line or an icon always sits with it.
- **A lamp beside a word.** Rejected: the lamp is the Instrument grammar's light, which the design does not draw
  ("Goes: ... lamps beside entries", section 1), and a dot of color beside every entry competes with the one accent.
- **A spinner or a lamp that steps while an application waits.** Rejected: it loops, it says nothing of what is
  awaited, and an application draws no lamp.
- **A bar that fills during every wait.** Rejected: most waits have no known amount, and a bar that creeps without one
  says nothing; a known amount is a count in the word.

## Consequences

- The contrast gate measures each status mark on `sheet`; `primary-text` on the page and on `primary-subtle` is
  measured and guarded already ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)).
- A status is readable in a monochrome rendering and by a person who cannot tell its colors apart, because its word and
  its icon carry the kind.
- The pages not yet redrawn keep `.lamp` until each is redrawn as work of its own.
- A waiting state needs no class of its own: it is a word in a live region, so a screen reader says what is awaited,
  and `prefers-reduced-motion` takes nothing from it. The loading screen of the states page keeps its stepping lamps
  until that page is redrawn.

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [The design](https://github.com/NCodeGroup/docs/blob/153e37673df50da024d7a54fd0e10370d6f10558/sketch/DESIGN.md),
  section 1
- [1021](1021-the-current-entry-of-a-navigation-is-a-type-role-of-its-own-at-weight-500.md)
- [guidelines/10-accessibility.md](../../guidelines/10-accessibility.md),
  [guidelines/07-icons.md](../../guidelines/07-icons.md) and
  [guidelines/08-motion.md](../../guidelines/08-motion.md)
