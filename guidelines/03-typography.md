# 3. Typography

Two voices carry every surface. A name is said: it is in sentence case, and the one engraved name, in narrow capitals,
is the kind of a security boundary
([the decision](../docs/decisions/1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md)).
A value is displayed: anything read off the system is set in a monospace face. Everything a person reads as a sentence
is sentence case.

## Families and Licenses

| Family | Role | License | Files |
|---|---|---|---|
| Instrument Sans Variable, weight 400 to 700, width 75 to 100, roman and italic | Names, headings and reading | SIL OFL 1.1, `fonts/OFL-Instrument-Sans.txt` | 4 woff2, 158 kB |
| Martian Mono Variable, weight 100 to 800, width 75 to 112.5 | Values, code, readouts | SIL OFL 1.1, `fonts/OFL-Martian-Mono.txt` | 2 woff2, 63 kB |
| Inter Display Medium | The wordmark only | SIL OFL 1.1 | None: it is outlines in the logo files |

The files are `@fontsource-variable/instrument-sans` and `@fontsource-variable/martian-mono` 5.3.0, byte for byte, and
[src/fonts/fonts.lock.json](../src/fonts/fonts.lock.json) pins each file's SHA-256: build.mjs refuses a font file that
differs. `css/fonts.css` holds only the `@font-face` rules, so the loading can be swapped in one place. Each family has
its Latin and Latin Extended subsets, which cover English, German, French and Spanish; a page in another script falls
back to the system's face.

Read the families from `--nc-font-sans` and `--nc-font-mono`. Each stack ends in system faces, so text is set before
the web font arrives, with `font-display: swap`.

## Width Is Part of the Voice

Instrument Sans is set at 82% for the one engraved name and at 100% for headings and text, in an application as on a page
that is read ([the decision](../docs/decisions/1025-an-applications-headings-are-set-at-normal-width.md)). Martian
Mono is set at 75% for values and code, where one character is 0.6 em wide: a listing line of 95 characters at 13
pixels is 741 pixels of code. On a readout it is set at 100%.

## Roles

A role is a font shorthand, `--nc-type-<role>`, with its width and its letter spacing beside it as
`--nc-type-<role>-stretch` and `--nc-type-<role>-tracking`. Set them together. The `label` role is the one
uppercase role, and it carries its case as `--nc-type-label-case`; a mono role also turns on the slashed zero,
`font-feature-settings: "zero" 1`.

```css
.boundary-kind {
  font: var(--nc-type-label);
  font-stretch: var(--nc-type-label-stretch);
  letter-spacing: var(--nc-type-label-tracking);
  text-transform: var(--nc-type-label-case);
}
```

Every heading role is at width 100%, and `label` is the one narrow role.

<!-- generated:typeroles -->
| Role | Family | Size / line | Weight | Width | Tracking | Use |
|---|---|---|---|---|---|---|
| `headline` | Instrument Sans | 52 / 56 | 700 | 100% | -0.03em | The one headline of a landing page |
| `title` | Instrument Sans | 40 / 43 | 600 | 100% | -0.022em | The title of a page |
| `title-long` | Instrument Sans | 30 / 38 | 600 | 100% | -0.012em | The title of a page that is read |
| `heading` | Instrument Sans | 24 / 28 | 600 | 100% | -0.012em | A section |
| `heading-long` | Instrument Sans | 22 / 28 | 600 | 100% | -0.012em | A section of a page that is read |
| `subheading` | Instrument Sans | 20 / 26 | 600 | 100% | -0.012em | A group within a section, the title of a dialog |
| `subheading-long` | Instrument Sans | 18 / 24 | 600 | 100% | -0.012em | The third heading level of a page that is read |
| `minor` | Instrument Sans | 16 / 21 | 600 | 100% | 0 | The smallest heading |
| `lead` | Instrument Sans | 16 / 26 | 400 | 100% | 0 | The first paragraph of a page that is read |
| `body` | Instrument Sans | 16 / 24 | 400 | 100% | 0 | Running text outside long-form pages |
| `reading` | Instrument Sans | 16 / 26 | 400 | 100% | 0 | The text of a page that is read, on the measure |
| `nav` | Instrument Sans | 14 / 20 | 400 | 100% | 0 | An entry of a documentation page's navigation |
| `nav-current` | Instrument Sans | 14 / 20 | 500 | 100% | 0 | The current entry of a documentation page's navigation |
| `nav-group` | Instrument Sans | 13 / 18 | 600 | 100% | 0 | A group of a documentation page's navigation, in sentence case |
| `index` | Instrument Sans | 13 / 18 | 400 | 100% | 0 | An entry of a page's index of its headings |
| `ui` | Instrument Sans | 14 / 21 | 400 | 100% | 0 | The interface |
| `field` | Instrument Sans | 13 / 17 | 600 | 100% | 0 | The label of a field: sentence case, because a form is read, not scanned |
| `label` | Instrument Sans | 11 / 13 | 600 | 82% | 0.08em, uppercase | Engraved: the kind of a boundary, and the one capitals label of a page that is read |
| `value` | Martian Mono | 13 / 18 | 500 | 75% | -0.01em | Displayed: anything read off the system |
| `code` | Martian Mono | 13 / 21 | 400 | 75% | 0 | A listing |
| `readout` | Martian Mono | 12 / 12 | 500 | 100% | 0 | A short value on a screen |
<!-- /generated:typeroles -->

## The Scale

Sizes in pixels at the default root size: 11, 12, 13, 14, 16, 18, 20, 22, 24, 30, 32, 40, 48, 52, 60. The interface
is set at 14 and dense interface at 13. A page that is read sets its text at 16 pixels on a line of 1.625, the body's
size, its first paragraph at 16 too, its third heading level at 18, a section's heading at 22 and its title at 30, a
landing page's headline included: such a page is read for minutes at a time, and the space around its text
tells its parts apart. A listing is 13 pixels. One scale serves every width: a phone takes the same steps
([the decision](../docs/decisions/1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md)).
On a phone a field of the console, a dialog, the sign-in pages and the site bar is 16, so the browser does not zoom
into it; a small field of the console or a dialog, `.well--sm`, stays at 13. The scale's steps are primitives: a
component reads a role, not a step.

## A Page That Is Read

A documentation page or a landing page in the calm style sets its headings and its text in Instrument Sans at width
100%, in sentence case ([the decision](../docs/decisions/1019-pages-that-are-read-take-the-calm-style.md)). Its title is
`title-long`, 30 pixels on a line of 38, a section's heading `heading-long`, 22 on 28, and its third heading level
`subheading-long`, 18 on 24, the three at weight 600 and tracked -0.012 em, the `heading` tracking. Its text is
`reading`, 16 pixels on a line of 1.625, and its first paragraph `lead`, 16 on 26, told apart by its place. Its
navigation is set in `nav`, 14 pixels on a line of 20, under group names in `nav-group`, 13 pixels on a line of 18 at
weight 600, in sentence case and never engraved. Its current entry is `nav-current`, the same 14 pixels on a line of
20 at weight 500, in the brand as text
([the decision](../docs/decisions/1021-the-current-entry-of-a-navigation-is-a-type-role-of-its-own-at-weight-500.md)).
The index of the page's headings is `index`, 13 pixels on a line of 18, under the page's one engraved label, "On this
page". A landing page's headline is its title, in `title-long`: no page of a documentation site takes `headline`, 52
pixels on a line of 56 at weight 700 and tracked -0.03 em, the one headline of a product page
([the decision](../docs/decisions/1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md)).
An application sets its type in the interface's roles, `title`, `heading`, `subheading`, `minor`, `ui` and `field`,
names its parts in sentence case, and engraves only a boundary's kind, in `label`
([the decision](../docs/decisions/1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md)).
The sign-in pages, the states, the email and the slides name their parts in sentence case too: a slide's header,
footer and table head engrave nothing
([the decision](../docs/decisions/1030-the-email-and-the-slides-take-the-calm-style.md)).

## In Running Text

A value in a sentence, such as a type, a member, a file or a command, is inline code: Martian Mono on
`--nc-color-code-tint`, the text color thinned to a tint, with no edge. The face marks the value, and the tint shows
its extent on every surface in both themes. A reference page names dozens of identifiers on one screen: an edge
around each turns a paragraph into a row of boxes. Code of more than one line goes on a screen, or, on a page that
is read, in a quiet listing ([Color](02-color.md#a-page-that-is-read)).

A run-in label is set in italic, never bold. It is the words that open a paragraph or a list item and name what
follows, such as *You write*, *What happens:* or *Rule.* In long-form text a column of bold labels outweighs the
sentences they introduce, and italic marks a label at the weight of the text. Keep bold for the one sentence of a
section a reader must not miss, such as the rule that opens [The Brace](04-shape-and-depth.md#the-brace). The word
of an alert, such as Note, is engraved: it is a label in the label voice, not a run-in label.

Instrument Sans has a true italic: `fonts/instrument-sans-latin-wdth-italic.woff2` and
`fonts/instrument-sans-latin-ext-wdth-italic.woff2`, which `css/fonts.css` names beside the roman files. Take them
with the roman ones. `css/base.css` turns off synthesized styles, so without them an italic is set upright. Martian
Mono has no italic: a value inside an italic label stays upright.

## Do and Don't

- Do set a value in a sentence as inline code, and a run-in label in italic: *What happens:*
- Do set a field's label in sentence case, and show the key a setting is stored under beside it as a value.
- Do set an ID, a count, a date, a hash or a secret as a value, in Martian Mono.
- Don't engrave a sentence, a caption, a field's label, a column head or the name of a group.
- Don't set prose in monospace, or a value in the label voice.
- Don't load Inter for interface text: it is the wordmark's face, and only as outlines in the logo files.
- Don't draw an edge around inline code, or set a run-in label in bold.
