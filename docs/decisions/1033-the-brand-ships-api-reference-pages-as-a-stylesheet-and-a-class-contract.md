# 1033. The brand ships API reference pages as a stylesheet and a class contract

- **Status:** Accepted (amended by 1034: the contract holds the classes of the reference's navigation)
- **Date:** 2026-12-21
- **Deciders:** NCode Group
- **Amends:** 1004

## Context

NCode's .NET libraries publish a reference of their API beside their guides: a page for each namespace and each
type, generated from the assemblies and their XML documentation by the documentation toolchain. Such a page holds
parts no guide page has: the kind of a type or a member, a marker for an obsolete or experimental one, the facts
under its title, a declaration as C# writes it, a list of types with their summaries, a table of parameters, the
heading of a member with a link to its source, and, for a static class of C# 14 extension blocks, each block with its
receiver. Without a shared drawing, each renderer would invent one, and the pages would drift from the documentation
scene of `css/base.css`, the calm style ([1019](1019-pages-that-are-read-take-the-calm-style.md)), the code roles
of a quiet listing
([1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)) and the measure and frame
of a read page
([1031](1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md),
[1032](1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md)).
[1005](1005-this-repository-ships-data-and-stylesheets-never-a-frameworks-theme-code.md) keeps framework code out
of this repository; [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md) versions the
classes of `css/base.css` as a public contract and says nothing of another stylesheet's classes.

## Decision

The brand ships the parts of an API reference page as `css/reference.css`, a stylesheet that reads
`tokens/tokens.css` alone, and a set of classes a renderer writes markup for; it ships no component, template or
renderer.

- `src/css/reference.css` holds them, and the build writes it to `css/reference.css`, which `manifest.json` lists
  and a release carries. It loads after the surface's own stylesheet, such as `css/base.css` or
  `css/starlight.css`, and styles only the elements that carry its classes and what they hold; the frame, the
  headings, the text and the listings of the page are the surface's.
- Every class starts with `ref`, named as `css/base.css` names its components: a block, `__` for a part, `--` for
  a variant. A class of `css/reference.css` is versioned as a class of `css/base.css` is: a rename or a removal is
  a major version, and before 1.0.0 it raises the minor number. This amends 1004.
- A declaration takes the code roles of a quiet listing, as the `.tk-*` classes of `css/base.css` do, and wraps
  instead of scrolling. Every other part stands on the sheet in the text's own inks. Each ink is a pairing that the
  contrast gate ([1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)) measures in
  both themes for any tenant's color.
- The anatomy of a namespace page, a type page and a static class of extension blocks is in the components guide,
  and three specimens show it.

## Options considered

- **A stylesheet and a class contract here** (chosen). One drawing serves every renderer, and the contrast gate and
  the tests hold it with the rest of the brand. A renderer's markup and its framework stay in the documentation
  toolchain, as 1005 asks.
- **Rules in the documentation toolchain alone.** The toolchain owns the renderer, but the parts would not be
  measured by the contrast gate, and a second renderer would copy them.
- **New classes in `css/base.css`.** It would grow a stylesheet every page loads by parts only a reference uses, and
  a renderer on Starlight, which does not load `css/base.css`, could not take them alone.
- **Components or a template published from here.** A renderer's framework would become a dependency of this
  repository, which 1005 rules out.

## Consequences

- A renderer takes `css/reference.css` with the surface's own stylesheet, writes the classes, and sets no style of
  its own for these parts.
- A part a reference page needs and `css/reference.css` lacks is added here, as a minor version, with any token it
  needs.
- `tools/shoot.mjs` holds the three reference specimens to the calm style on a desktop and a phone, as it does the
  documentation specimen.

## References

- [css/reference.css](../../src/css/reference.css)
- [The guide: components](../../guidelines/06-components.md#an-api-reference-page)
- [specimens/reference.html](../../specimens/reference.html),
  [specimens/reference-namespace.html](../../specimens/reference-namespace.html),
  [specimens/reference-extensions.html](../../specimens/reference-extensions.html)
- [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md), which this record amends
