# 6. Components

Each part has one rule. The rule decides; the examples only illustrate it. Every class here is in `css/base.css`,
except those of [an API reference page](#an-api-reference-page) and of
[its navigation](#an-api-references-navigation), which are in `css/reference.css`, and
[specimens/foundations.html](../specimens/foundations.html) shows each of the others in its states. This is the look of
a part and when to use it, not an API: a product that builds on a framework, such as Material UI, draws the same parts
with its own components ([Applying it](12-applying.md)).

## Keys and Wells

A key is anything pressed; a well is anything filled. Classes `.key` and `.well`.

- *Rule.* A key and a well are flat: a 1-pixel edge, `--nc-color-border-strong`, around a face. A key's face steps on
  hover and when pressed, and nothing moves. A chosen key is latched: the brand's wash, `--nc-color-primary-subtle`,
  its ink in `--nc-color-primary-text`, and a 2-pixel line along its foot
  ([the decision](../docs/decisions/1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md),
  [the state](../docs/decisions/1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md)).
- *Do.* Use one primary key in a view, `.key--primary`. Use a ghost key, `.key--ghost`, for an action that repeats in
  every row. Put a field's label above its well, in sentence case.
- *Don't.* Don't add a gradient, a glow, a lip or a shadow. Don't float a label inside a well. Don't move a key when
  it is pressed.

A set of latching keys is tabs: one is chosen. A check box, a radio and a slide switch are the same family: a radio is
a dot in a ring, and a switch shows an I or an O as well as its position, so its state never rests on color.

## State

A word beside a line or an icon. Classes `.status` and `.chip`, and `.navkey` for the current entry of a selector.

- *Rule.* State is shown by color and weight beside a word, a line or an icon, never by a lamp. A status is its word
  beside the icon of its kind: `.status--success`, `--warning`, `--danger` and `--info`, and `.status--off` for a
  state that is off
  ([the decision](../docs/decisions/1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md)).
  A waiting state is a word that says what is awaited, in a live region, `role="status"`, and nothing beside it loops.
- *Do.* Keep the word: it says the state, so the state survives without color.
- *Don't.* Don't show an icon without its word. Don't draw a lamp, `.lamp`, in an application.

## Screens

A deep field of the secondary hue with lit type on it. Class `.screen`, and `.readout` for one value.

- *Rule.* A drawing of memory or of a terminal is drawn on a screen, flat
  ([the decision](../docs/decisions/1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md)): memory
  cells, `.cell`, the lattice of boundaries a setting passes through, `.lattice`, and a terminal. A screen is the same
  in both themes, and neither `.screen` nor `.readout` draws a shade under its top edge.
- *Do.* Light a line to point at it. Keep amber, `--nc-color-screen-hot`, for literals and for sensitive values.
  Everywhere else, code, a document or a secret goes in a quiet listing, below: keep it to the lines the paragraph
  explains, and set one name as inline code in the sentence.
- *Don't.* Don't put running text or a form on a screen. Don't color syntax in more than the one hue and amber.

## Names and Values

Two type voices. Classes `.label` and `.value`.

- *Rule.* A name is in sentence case: a column head, the name of a selector's group, a control's label. The kind of a
  boundary is the one engraved name, in narrow capitals, on its plate and in the display's steps
  ([the decision](../docs/decisions/1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md)).
  A value the system reports is monospace.
- *Do.* Set the label of a field in sentence case, and show the key a setting is stored under beside it as a value.
- *Don't.* Don't engrave a sentence, a caption, a field label, a column head or the name of a group. Don't set prose
  in monospace.

## The Boundary Plate

The kind and the name of a security boundary between the mark's own braces, on a lit plate. Class `.boundary`.

- *Rule.* The plate names Platform, Team or Tenant, and nothing else. It appears on the display, and again in every
  dialog that acts inside the boundary.
- *Do.* Give each kind its icon, its word and its fill: a tenant is lit in the tenant's color, a team is white, the
  platform is amber with tape at its edge.
- *Don't.* Don't use it as a tag, a badge or a status. Don't change its words. Don't show a kind by color alone.

## The Display

The console's state, as words on its bar. Class `.display`.

- *Rule.* The display holds state and never a control: the three boundaries in order with the active one's plate, the
  page, and who is signed in.
- *Do.* Keep it in view. The bar is sticky, so the boundary is on screen at every scroll position and on a phone.
- *Don't.* Don't put a key, a link or a field on it. Don't add a second display to a page.

## A Client's Settings

The parts of a form that saves. Classes `.field--switch`, `.listing--json`, `.savebar` and `.secret`.

- *Rule.* A switch row is the switch and what it switches, edged by a hairline on the sheet, with no fill: the name
  and its explanation at the start, and the switch at the end of the line. The settings in effect are a document read
  off the system, so they are a quiet listing, `.listing--json`, with each limit on a marked line. The save bar says
  its state as a status: `.status--warning` for changes not saved, `.status--danger` for a field to correct, and
  `.status--success` once saved
  ([the decision](../docs/decisions/1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md)).
  A secret shown once is its value in `--nc-color-code-literal` on `--nc-color-code-surface`, edged by
  `--nc-color-code-border`, with its copy key
  ([the decision](../docs/decisions/1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md)).
- *Do.* Say that a part is read-only in a word beside the `lock` icon. Keep the save key disabled while a field is in
  error.
- *Don't.* Don't put the settings in effect or a secret on a screen. Don't mark a part with an engraved tag.

## Hazard Tape

Classes `.hazard` and `.alert--warning`. Tape means "this is not routine": [Shape, depth and the brace](04-shape-and-depth.md#hazard-tape)
has its rule.

## On a Page That Is Read

A documentation page and a landing page draw their parts flat and quiet
([Shape, depth and the brace](04-shape-and-depth.md#a-page-that-is-read)). Each class here is in `css/base.css`,
in the documentation scene, `.docs__frame`, and [specimens/docs.html](../specimens/docs.html) and
[specimens/hero.html](../specimens/hero.html) show them.

| Part | Classes | Use it for |
|---|---|---|
| Navigation | `.navgroup`, `.navgroup__label`, `.navgroup__list`, `.navgroup__link` | The pages of a site: group names in sentence case, entries on a hairline, the current one in the brand as text, at weight 500 |
| Page | `.docs__main`, `.docs__head` | The text column and the rail of the index of its headings; the head is the title, the first paragraph and one rule |
| Index | `.docs__toc`, `.toc__link` | The page's headings under "On this page", the page's one engraved label |
| Listing | `.listing`, `.listing--command`, `.listing__head`, `.listing__foot` | Code on `--nc-color-code-surface`, in the text's own inks, with keywords in the brand as text and literals in amber |
| Callout | `.callout`, `.callout--caution` | A note: a bar at its start, an icon and a word in sentence case; a caution's bar is hazard tape |
| Card | `.cards`, `.card` | A link to a page, or a claim, with a title and a line |
| Tabs | `.tabs`, `.tabs__tab` | Versions of the same content: words on a hairline, the chosen one underlined in the brand as text |
| Previous and next | `.pagenav`, `.pagenav__link` | The pages before and after this one, at the foot of the text column |

- *Rule.* A key is flat on a page that is read: it keeps its face and edge and does not move. A table has no frame,
  and its head is in sentence case.
- *Don't.* Don't put a lamp, a plate, a screen or an engraved name on a page that is read, except the index's name.
  A product page keeps the screen of its lattice and the engraved kind of its boundaries
  ([Landing and Product Pages](05-layout.md#landing-and-product-pages)).

## An API Reference Page

A page of a .NET API's reference is a documentation page: the documentation scene's frame, head, text and listings,
with the parts below for what only a reference holds. They are in `css/reference.css`, which reads
`tokens/tokens.css` alone and loads after the surface's own stylesheet, such as `css/base.css`, so a renderer writes
markup for its classes and sets no style of its own
([the decision](../docs/decisions/1033-the-brand-ships-api-reference-pages-as-a-stylesheet-and-a-class-contract.md)).
[specimens/reference-namespace.html](../specimens/reference-namespace.html) shows a namespace page,
[specimens/reference.html](../specimens/reference.html) a type page and
[specimens/reference-extensions.html](../specimens/reference-extensions.html) a static class of extension blocks. The
rail beside each page, and the breadcrumb above its title, are [the reference's navigation](#an-api-references-navigation).

| Part | Classes | Use it for |
|---|---|---|
| Kind | `.refkind` | The kind after a name, in the text's secondary ink: "class", "static property" |
| Marker | `.refmark`, `--obsolete`, `--experimental` | An obsolete or experimental type or member: its word at weight 600, in the warning or the info text ink |
| Facts | `.refmeta`, `.refmeta__item` | A term and its value on one line, under the title: namespace, package, base type, source and guide |
| Declaration | `.refdecl`, `.line`, `.tk-k`, `.tk-t`, `.tk-c`, `.tk-n`, `.tk-p` | The declaration as C# writes it, a quiet listing in the `code-*` roles that wraps instead of scrolling: a `.line` for each line, and in it a listing's code classes, `.tk-k` for a keyword, `.tk-t` for a type or a member, `.tk-c` for a comment, `.tk-n` for a literal and `.tk-p` for the rest |
| List | `.reflist`, `.reflist__entry`, `.reflist__name`, `.reflist__from`, `.reflist__summary` | Names, each with its summary, on hairlines: the types of a namespace, and the extensions for a type |
| Table | `.reftable` | Names with their type and description, without a frame: type parameters, parameters, a receiver, exceptions |
| Member | `.refmember`, `.refmember__source` | A member's heading, with the link to its source lines at the end of the line |
| Part of a member | `.refpart` | A small heading in sentence case: "Parameters", "Returns", "Exceptions", "Example" |

Every page opens with its breadcrumb, `.refpath`, above the title.

A namespace page has its name and `.refkind` "namespace" as its title, its summary as the first paragraph, and its
package in `.refmeta`. Then one section for each kind that it holds, in this order: classes, structs, interfaces,
enums, delegates. Each section is a `.reflist` of its types in alphabetical order, each name a link to its page with
its summary beside it, and a `.refmark` after the name of a type that is obsolete or experimental.

A type page, for a class, a struct, an interface, a record, an enum or a delegate, has these parts in this order:

1. *The title.* The name with its type parameters, `SecureBuffer<T>`, then its `.refkind`, then a `.refmark` when it
   is obsolete or experimental. The summary is the first paragraph, and `.refmeta` holds the namespace, the package,
   the type it derives from, its source file and the guide page that explains it. A .NET type it names links to its
   page on learn.microsoft.com.
2. *The declaration.* In a `.refdecl`: the attributes on lines of their own, the modifiers, the name, the base type
   and the interfaces, then each constraint on a line of its own, indented four spaces. Each type in it links to its
   page. The text under it says what an obsolete or experimental marker means: what to use, or which warning the
   compiler gives.
3. *The type parameters,* in a `.reftable`, then the remarks, then an example in a `.listing`.
4. *The members, one section for each kind,* in this order: constructors, fields, properties, indexers, methods,
   events, operators. An enum lists its values in a `.reftable` instead; a delegate has its parameters and return
   value as a method does.
5. *The extensions.* A `.reflist` of the members that other types declare for this one, each linked to where it is
   declared, the declaring type in `.reflist__from` under its name.

Each member has a `.refmember` heading, its name and parameter types as C# calls it, `Slice(int, int)`, with its
`.refmark` and `.refmember__source`, the link to the lines that declare it. Its summary follows, then its `.refdecl`,
then its parts, each under a `.refpart`, in this order: "Parameters" in a `.reftable` of name, type and description,
"Property value" or "Returns" as a sentence that starts with the type, "Exceptions" in a `.reftable` of exception and
the condition that throws it, and "Example" in a `.listing`. Each overload is a member of its own, in the order of its
parameter count. A part a member doesn't have is left out, never written as "None".

A static class that holds C# 14 extension blocks has one section for each block, titled "Extensions for" and the
receiver's type. The section starts with a sentence that says what the members are called on, then the block's
`.refdecl` as declared, `extension<T>(SecureBuffer<T> buffer) where T : unmanaged`, then its receiver in a `.reftable`
with the receiver's own summary. Its members follow as a type's do, a method, a property, a static member or an
operator alike, with the kind in a `.refkind` after each name, since one block holds several kinds.

- *Rule.* A list, a table and a declaration start one bleed before the text, as a listing does: on the documentation
  scene, give each `.wide`, a table inside a `.tableframe`. On a phone a declaration with `.wide` runs from edge to
  edge, as a listing does. A link in the facts, a list or a table is the brand as text, underlined; a type in a
  declaration keeps the declaration's ink and is underlined.
- *Don't.* Don't draw a member as a card, a badge or a pill, and don't set a kind or a marker in capitals or on a
  tint: the word says the state, so its color never works alone.

## An API Reference's Navigation

The rail of a reference holds, from the top, its scope, a filter and a tree of its namespaces and types, and each page
opens with a breadcrumb. The classes are in `css/reference.css` with those of the page, and stand in the rail and the
head of the documentation scene
([the decision](../docs/decisions/1034-the-api-reference-is-browsed-by-a-tree-of-disclosures-and-a-breadcrumb.md)).
[specimens/reference-navigation.html](../specimens/reference-navigation.html) shows each part in its states, and its
source is the markup a renderer writes.

| Part | Classes | Use it for |
|---|---|---|
| Scope | `.refscope`, `.refscope__back`, `.refscope__title` | The link back to the guides and concepts, over the reference's name, which names the rail |
| Filter | `.reffilter`, `.reffilter__box`, `.reffilter__field`, `.reffilter__key`, `.reffilter__clear`, `.reffilter__note` | A field that narrows the tree: in its box the field, the hint of its key and the key that clears it, and under it the count of what matches |
| Tree | `.reftree`, `--cut`, `.reftree__list`, `.reftree__branch` | The reference's namespaces and types, a list in a list; `.reftree--cut` holds every name to its one line |
| Row | `.reftree__row`, `--trail`, `.reftree__twist`, `.reftree__shut`, `.reftree__open`, `.reftree__link` | A namespace, with the chevron of its state, `.reftree__row--trail` when it holds the page being read, and a link to a page |
| Label | `.reftree__label`, `.reftree__match` | The name in a row, and the part of it that matches the filter |
| Kind marker | `.refglyph` | The icon of a type's kind, before its name |
| Breadcrumb | `.refpath`, `.refpath__list`, `.refpath__item`, `.refpath__link` | The path to the page, above its title |

### The Tree

The tree is a list, `.reftree`, whose namespaces are plain disclosures and whose types are links, so it opens, closes
and leads with no script, and a keyboard and a screen reader work it as they work any list.

- A namespace is `<details class="reftree__branch">`. Its `<summary class="reftree__row">` holds the chevron and the
  name, and a `.reftree__list` after it holds what the namespace does: a link named "Overview" to its own page, then
  its namespaces, then its types, each group in alphabetical order.
- A namespace at the top has its full name. One under another has the rest of its name after its parent's:
  `NCode.Buffers.Pooling` under `NCode.Buffers` is "Pooling". Its parent is the nearest namespace that the reference
  has a page for, so with no page for `NCode.Buffers.Pooling`, its `NCode.Buffers.Pooling.Internal` is
  "Pooling.Internal". A type nested in another is a row of its own, "Outer.Inner".
- A type is a `.reftree__link` with its kind marker and its name with its type parameters, `SecureBuffer<T>`. The
  overview has no marker, and its name lines up with the types'.
- The page being read has `aria-current="page"`: `nav-current`, the brand as text, with its stretch of the hairline in
  the same color. The namespaces that hold it are open and take `.reftree__row--trail`, the text's ink at weight 600,
  which stays when a reader closes one. Every other namespace is closed.
- A hovered row and a focused one stand on `--nc-color-surface-sunken`, and a focused one has the focus ring.
- One `.reftree__twist` holds both chevrons, `chevron-right` as `.reftree__shut` and `chevron-down` as
  `.reftree__open`, and the branch shows the one of its state. Nothing turns.

### The Kind Marker

A marker, `.refglyph`, is one of seven icons, so a class and an interface of like names are told apart at a glance:

| Icon | Word | The type |
|---|---|---|
| `kind-class` | class | A class, abstract, sealed or static, that declares no extension block |
| `kind-struct` | struct | A struct, a readonly or a ref struct included |
| `kind-interface` | interface | An interface |
| `kind-record` | record | A record, a record class or a record struct |
| `kind-enum` | enum | An enum |
| `kind-delegate` | delegate | A delegate |
| `kind-extensions` | extensions | A static class that declares extension blocks |

- *Rule.* A marker always has its word. In the tree it is the icon's name, which a screen reader reads before the
  type's: `<svg class="refglyph" role="img"><title>class</title><use href="#i-kind-class"/></svg>`. Where the word
  stands beside it, the icon is `aria-hidden`.
- *Don't.* Don't give a kind a color, a tint or a letter in a tile. The marker takes the ink of its row.

### The Label

Each name is one line, `.reftree__label`, cut with an ellipsis where the rail ends, so the tree keeps its rhythm.
A row that is hovered or focused lets the whole name out in place, over the rows under it, and no row moves. The
markup holds the whole name, so a screen reader and a search of the page find it; don't cut it in the renderer, and
don't add a `title` attribute, which a keyboard never shows. A renderer with a script puts `.reftree--cut` on the tree
when the reader presses Escape, and takes it off when the pointer or the focus leaves the row.

### The Filter

The filter needs a script, so a renderer writes `.reffilter` with the `hidden` attribute and its script takes that
off: a reader with no script sees the tree alone. What it searches is the renderer's to decide.

- *Empty.* The field is `type="search"` with the placeholder "Filter" and the accessible name "Filter the reference".
  `.reffilter__key` shows the key that focuses it, `/`, and the note is empty. The key does nothing while the focus is
  in a field, and a reader can turn it off: then the renderer leaves out the hint and `aria-keyshortcuts`.
- *With a match.* `.reffilter__clear`, a button named "Clear the filter", takes the hint's place. Each row that
  doesn't match, and each namespace with no match in it, has `hidden` on its list item. The namespaces that hold a
  match are open, and the part of a name that matches is a `<mark class="reftree__match">`.
- *With none.* The tree is `hidden`, and the note says what to do: "No type matches “zeroize”. Clear the filter to see
  every type."
- `.reffilter__note` has `role="status"`, so a screen reader hears the count, "2 types match “segment”.", as it
  changes. Clearing the filter shows the whole tree again, each namespace as it was, and keeps the focus in the field.

### The Scope of the Rail

The reference's rail is its own: the guides' entries are not in it. `.refscope` stands first and holds one link,
`.refscope__back`, "Guides and concepts" with the `arrow-left` icon, to the first page of the guides, then the
reference's name, `.refscope__title`, "API reference". The rail is a `nav` named by that heading with
`aria-labelledby`. On a phone the rail is the navigation sheet, where a row is 40 pixels high and the filter's field
44, with no hint of a key.

### The Breadcrumb

The breadcrumb, `.refpath`, is a `nav` named "Breadcrumb" and the first thing in the page's head, above the title. It
is an ordered list, `.refpath__list`: the package, a link to its page with "package" after it in a `.refkind`, then the
namespace by its full name, then the type. The last item is the page itself, in a `<span aria-current="page">` and no
link, so a namespace page's breadcrumb ends at the namespace. A slash that the stylesheet draws stands between two
items. It wraps between its names on a phone and is never cut.

- *Rule.* The rail and the breadcrumb take the navigation's roles, `nav` and `nav-current`, on the sheet, with no
  lamp, plate, shadow or capitals.
- *Don't.* Don't add a breadcrumb to a guide page, whose place the rail shows. Don't write the tree with
  `role="tree"`: a disclosure and a link already say what they do, and a tree widget takes the arrow keys and needs a
  script.

## The Rest of the Kit

| Part | Classes | Use it for |
|---|---|---|
| Plate | `.plate`, `.plate--raised` | A panel edged by a hairline; a raised plate is drawn the same |
| Alert | `.alert`, the info alert; `.alert--success`, `--warning` and `--danger` | A message with a signal bar, an icon and a word; a caution wears tape |
| Chip and tag | `.chip`, `.tag` | A status on its kind's wash; an engraved name with an edge |
| Table | `.table` | Rows of values: a head in sentence case, values in the value voice |
| Selector | `.navkey` | A column of names, the current one in the brand as text at weight 600, with a line at its start |
| Dialog | `.dialog` | An overlay that restates its boundary with the plate beside its title; a sheet on a phone |
| Tooltip | `.tooltip` | A short hint over a part, drawn as an overlay: its text, `--nc-color-text`, on a raised surface, `--nc-color-surface-raised`, edged by a hairline, `--nc-color-border`, under the one soft shadow, `--nc-elevation-overlay` ([the decision](../docs/decisions/1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md)) |
