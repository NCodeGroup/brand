# 8. Motion

Readouts tick, switches slide, and nothing else moves. Motion says that something was pressed or that a value changed.
It never decorates, and it never delays.

| What moves | How | Tokens |
|---|---|---|
| A key | Changes its face when pressed and released, in 120 ms; it does not move | `--nc-dur-quick`, `--nc-ease-out` |
| Hover and focus | Change color only, in 120 ms | `--nc-dur-quick` |
| A switch | Slides in 200 ms; a latched key and the current entry of a selector keep their line | `--nc-dur-move`, `--nc-ease-in-out` |
| A dialog or a menu | Arrives in 280 ms, and leaves faster than it arrives, or at once | `--nc-dur-enter` |
| A readout: a count, a status, a memory cell, a lamp | Changes in one step: it never fades, slides or counts up | `--nc-ease-tick` |

- Nothing moves on its own. A readout that is live changes in one step when its value changes.
- A key does not travel and a chosen key does not stay down, in an application as on a page that is read: it changes
  color and takes a line ([Shape, depth and the brace](04-shape-and-depth.md#shape-and-depth)).
- No part reads `--nc-dur-press`: a key changes its face in `--nc-dur-quick`
  ([the decision](../docs/decisions/1027-the-tokens-only-the-instrument-grammar-used-are-retired.md)).
- Nothing loops in an application. A waiting state is a word that says what is awaited, where the result will appear,
  and a wait whose steps are known counts them, a count that changes in one step
  ([the decision](../docs/decisions/1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md)).
- No parallax, no scroll-driven animation, no entrance animation on page content, no skeleton shimmer, no ripple.
- Layout never animates: a row that appears is there.
- The longest motion is 280 ms; anything longer is a readout that steps.
- Movement uses `transform`, never the separate `translate` and `rotate` properties, so one feature less is needed.

`prefers-reduced-motion: reduce` removes every animation and transition, as `css/base.css` does. Each animated part
rests in a designed still state, and a state is still told by position, by a line or an icon, and by a word, so
nothing is lost.
