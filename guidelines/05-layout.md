# 5. Layout and Density

## Space

Space is a 4-pixel scale with two half steps: 2, 4, 8, 12, 16, 24, 32, 48, 64 and 96 pixels, `--nc-space-1` to
`--nc-space-10`, and `--nc-space-0`. A part's padding and the gap between parts take a step of the scale; a value
between two steps is a sign that a part is the wrong size.

## Controls

| Height | Token | Where |
|---|---|---|
| 28 px | `--nc-control-sm` | A ghost key repeated in every row of a table, a key on a screen |
| 36 px | `--nc-control-md` | Every key and field of the interface |
| 44 px | `--nc-control-lg` | Every control on a phone, and the primary key of a sign-in card |

A key is flat and doesn't move. A table row is 40 pixels high and its head 36.

## Long-Form Pages

A documentation page is read for minutes at a time: its text is set large enough to rest on, and space, not lines,
tells its parts apart. Text runs on a 42 rem measure, `--nc-measure`, at 16 pixels on a line of 1.625, the `reading`
role: about 91 characters to a line. The first paragraph is 16 pixels too, `lead`, the title 30, `title-long`, a
section's heading 22, `heading-long`, and its third level 18, `subheading-long`. A phone takes the same sizes
([the decision](../docs/decisions/1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md)).

The head of a page is its title, its first paragraph and one rule under them, as wide as the text column; it has no
breadcrumb, except on a page of an API's reference, whose head opens with one ([An API Reference's
Navigation](06-components.md#an-api-references-navigation)). A section starts 48 pixels after the text before it, with
no rule, a group 32, and blocks of text stand 20 pixels apart. Listings and tables start `--nc-bleed`, 20 pixels,
before the text and take the width of the column, so what is in them lines up with the text: a column of 50 rem holds
a listing line of 95 characters at 13 pixels inside the listing's padding. On a phone a listing runs from edge to edge
of the window.

`.wide`, in `css/base.css`, starts a part one bleed before the text. It is for listings, tables, declarations and
reference lists. A block of boxes with an edge, such as `.cards`, stays in the text column, since `.wide` pulls its
edge to the window's left edge on a phone and leaves 20 pixels at its right, so the boxes sit off center.

The page is the window, on one surface, `--nc-color-sheet`, and no part of it is framed
([the decision](../docs/decisions/1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md)).
The site bar runs from one edge of the window to the other, 3.5 rem high, with 1.5 rem at its sides and a hairline
under it. The navigation is a rail of 16 rem at the window's start, with a hairline at its end, and the index of the
page's headings a rail of 16 rem at its end, its name level with the title. The text column stands midway between
the rails, 50 rem wide at most, padded 2.5 rem at its sides, and narrows before either rail does. Nothing caps the
frame: in a wider window the room on each side of the text grows. At 1280 pixels and below the index is left out and
the text has the room. At 960 pixels and below the navigation is a sheet over the page, and an entry in it is 40
pixels high.

## Landing and Product Pages

A package's landing page is the first page of its documentation, in the frame of a documentation page with the
navigation and the index. Its head is a page's head: the headline as the title, 30 pixels, `title-long`, one line as
the lead, two keys and the install command, 28 rem wide at most, then the rule. No package ID stands above the
headline, since the site bar names the product, and no page of a documentation site takes the `headline` role. The
page's sections follow as a page's sections, each under a heading of 22 pixels. No picture stands beside the copy and
no badge is in the first screen: the first screen says what the package is and how to get it. The keys are the
interface's, 36 pixels, and 44 on a phone: a landing page is read at a desk like the documentation it leads to.

A product page is not a documentation page and keeps a frame of its own: the site bar and one sheet,
`--nc-color-sheet`, edged by a hairline with the 14-pixel radius `--nc-radius-module`, together no wider than 90 rem in
the middle of the window, under the hazard band while the product is not released. Its headline is 52 pixels, the
`headline` role, 48 at 1088 pixels and below and 40 on a phone. Its copy is on the left: the protocols it implements
and its license as words in `--nc-color-text-secondary`, the headline, one line, two keys and a note. The drawing is
on the right: the lattice of boundaries a setting passes through, on a flat screen, since a drawing of memory keeps
the screen ([the decision](../docs/decisions/1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md)). On
it each boundary's kind is the one engraved name, and what a boundary does to the setting is a word in sentence case.
Below them stand the claims, hairline boxes with no fill, then the specifications as values with the certification as
a status, the comparison as a table without a frame, the call to start and the foot. A fact nobody has decided yet is
a placeholder in square brackets, `.placeholder`, never a number. At 1088 pixels and below the drawing moves under the
copy.

## The Console

The console is an application in the calm style ([the decision](../docs/decisions/1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)).
A sticky bar holds the brand, the way out of the boundary and the display, whose words stand on the bar. Below it the
workspace stands between the braces of the boundary the user acts in. The selector stands on the page, and the page's
data is one sheet, `--nc-color-sheet`, edged by a hairline, with the 14-pixel radius `--nc-radius-module`
([the decision](../docs/decisions/1024-the-consoles-workspace-is-one-sheet-between-the-boundarys-braces.md)). A table's
unused rows keep the row rhythm, ruled but empty.

A client's page is the console's densest form. Its head is the key back to the list, the client's ID as its title in
the value voice, and a line of its kind, its status and the day it was created, with the client's tabs at its end.
Below the head the form's sections stand in a column, two fields to a row, and a rail 22.5 rem wide beside them holds
what the system reads off: the settings in effect and their limits. The rail stands on the sheet with a hairline at
its start, and at 1088 pixels and below it moves under the form. The save bar stays at the foot of the sheet while
the form scrolls under it.

## The Pages a Tenant's Users See

Sign-in, consent and an authorization error are an application in the calm style, as the console is. The tenant's
card is the page's one framed part: one sheet, `--nc-color-sheet`, edged by a hairline, with the 14-pixel radius
`--nc-radius-module`, 30 rem wide, between the tenant's braces. The tenant's logo stands at its head with no fill and
no rule under it, and space, not lines, separates the logo, the title, the fields and the keys. A consent screen names
the application that asks in a hairline box, beside its icon, with its ID as a value. What NCode adds, "Secured by
NCode Identity" and the links, stands on the page under the card, outside the braces. The pages of a tenant that is
not in production open with the hazard band across the window.

The states between screens are drawn the same way. A waiting state is a word that says what is awaited, in
`--nc-color-text-secondary`, in a live region, and nothing loops
([the decision](../docs/decisions/1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md)). An
empty table keeps its head in sentence case and puts its first action where its first row would be. A page that is
not found shows the address that was asked for as a quiet listing, with its status as a literal.

## Breakpoints

Media queries cannot read custom properties, so `css/base.css` repeats these numbers, and `tokens/tokens.mjs` and
`mui/instrument.json` export them for a theme's breakpoints.

| At and below | Token | What changes |
|---|---|---|
| 1280 px | `--nc-breakpoint-desk` | Documentation drops its page index |
| 1088 px | `--nc-breakpoint-tablet` | The console's selector, the way out and the session move into a sheet |
| 640 px | `--nc-breakpoint-phone` | A table becomes a list of two-line rows, a dialog becomes a sheet that rises from the bottom edge with its keys side by side, and every control is at least 44 pixels high |

No page scrolls sideways at any width: a listing scrolls inside its own screen. The one exception is the kit's catalog,
[specimens/foundations.html](../specimens/foundations.html), which is laid out for a desktop window. A table that
becomes a list keeps its table roles in the markup, so assistive technology still reads a table.
