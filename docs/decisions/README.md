# Architecture Decision Records

How NCode Brand records its decisions: one short Markdown file per decision, kept in this folder and changed in
the same pull request as the code it explains.

## When to Write One

Write a record for a non-obvious choice that someone would otherwise question again: a design with real alternatives,
a trade-off that looks wrong without its reasons, or a departure from the project template. The conventions themselves
go in `AGENTS.md` or the instruction files it lists; a record explains why a convention is what it is.
`/analyze-decision` compares the options and writes one, in a worktree of its own, where it lands with the plan that
builds it. Work bigger than one plan starts as a design document in `docs/designs/`, from
[its template](../designs/_template.md), and each of its decisions becomes a record here when its phase lands.

## How to Write One

- Copy [0000-template.md](0000-template.md) to `NNNN-kebab-case-title.md`, starting from `1000`. Numbers below 1000
  are the project template's, in [project-template/](project-template/README.md), so an ADR number names one record
  across both folders. `.template/Test-AdrIndex.ps1` fails a new record numbered below 1000; records the project
  already had keep their numbers.
- Take a number no one else holds. Fetch first, then take the next number above both the highest record numbered 1000
  or more on `origin/<default branch>` and any record an open branch, pull request or worktree is writing. Check again
  after rebasing or merging the default branch, and when the number was taken meanwhile, renumber the file, its title,
  its index row and every link to it. Two records never share a number; `.template/Test-AdrIndex.ps1` fails when they
  do.
- Add the record to the index below, in the same change.

## Statuses

- `Proposed`: the decision is open.
- `Accepted`: the decision holds.
- `Deprecated`: the decision no longer applies, and nothing replaces it.
- `Superseded by NNNN`: a later record replaces it whole.

Never rewrite the decision of an accepted record; fixing a typo or a broken link is fine. A changed decision is a new
record, and the old record's status and index row say so. When the new record changes only part of the old one, the old
one stays `Accepted` with a note, "Accepted (amended by NNNN)", and the new one's index row says "(amends NNNN)". A
record amended again keeps each number in its note, in ascending order, such as "Accepted (amended by 0012 and 0015)",
and an index row whose record both amends one and is amended holds both notes, the amends first. The old record's text
is not edited beyond its status line. A record that one record replaces while another changes the rules it held, in the
same change, names both on its status line and index row, "Superseded by NNNN and MMMM", and drops its "(amended by
NNNN)" note: an earlier amendment stays recorded in the amending record's `Amends:` line and its index row.

## What a Record Is

A record is a decision the project made, not an authority. Where an external standard or current security practice
governs, it wins: a record that conflicts with one is superseded to align with it, never cited to justify the
deviation.

## Writing Rules

- Write every section in the present tense, so it reads the same a year later: what is, and why. Avoid words that
  date it, such as "now", "new", "currently", "previously", "originally", "we decided to change" or "the first
  version"; the history belongs in the commit log and in the records a record supersedes.
- Give a volatile fact (a price, a quota, a limit, a supported version) its source and the date it was read, and mark
  an estimate as an estimate.
- Name a pinned tool, package, action or template version by the file that pins it, such as a workflow or
  `.copier-answers.yml`, never by its version number, so a routine pin bump leaves the record true.
- Keep a record short, and link to the code, issues and records it depends on rather than restating them.

## The Template's Decisions

The project template's own decisions are in [project-template/](project-template/README.md). Template updates replace
that folder. To decide otherwise, write a record here that says "Supersedes: project-template ADR-NNNN" and list the
override in `AGENTS.md`.

## Index

One row per record of NCode Brand's own, numbered from 1000; an empty table means it has none. The template's
records are indexed in [project-template/](project-template/README.md).

| ADR | Decision | Status |
| --- | --- | --- |
| [1000](1000-one-token-source-and-one-generator-write-every-committed-file.md) | One token source, and one generator writes every committed file | Accepted (amended by 1010) |
| [1001](1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md) | Consumers vendor files from a tagged release and check their hashes | Accepted (amended by 1009) |
| [1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md) | Custom properties take the --nc- prefix, and only semantic tokens are public | Accepted |
| [1003](1003-code-and-tokens-are-apache-2-0-and-the-names-and-marks-are-reserved.md) | Code and tokens are Apache-2.0, and the names and marks are reserved | Accepted (amended by 1008, 1018) |
| [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md) | A rename is a major version, and a value change is never a patch | Accepted (amended by 1033) |
| [1005](1005-this-repository-ships-data-and-stylesheets-never-a-frameworks-theme-code.md) | This repository ships data and stylesheets, never a framework's theme code | Accepted |
| [1006](1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md) | Contrast is computed in Node, and the tenant derivation guards it | Accepted |
| [1007](1007-every-ncode-marks-kit-is-drawn-here-by-one-kit-writer.md) | Every NCode mark's kit is drawn here, by one kit writer | Accepted |
| [1008](1008-the-icon-set-is-ncodes-own-drawings-and-a-pinned-lucide-subset-restyled-to-one-grid.md) | The icon set is NCode's own drawings and a pinned Lucide subset, restyled to one grid (amends 1003) | Accepted |
| [1009](1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md) | A release carries an attested archive, and vendor-brand.mjs verifies it before writing (amends 1001) | Accepted (amended by 1014) |
| [1010](1010-the-guide-and-the-specimens-are-published-on-github-pages-from-committed-files.md) | The guide and the specimens are published on GitHub Pages from committed files (amends 1000) | Accepted (amended by 1015) |
| [1011](1011-the-design-tokens-resolver-file-is-one-self-contained-document-with-a-theme-modifier.md) | The Design Tokens resolver file is one self-contained document with a theme modifier | Accepted |
| [1012](1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md) | The syntax theme names the screen's tokens rather than their colors | Accepted (amended by 1020) |
| [1013](1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md) | Slides are a Marp theme, and the email and the theme carry every value written out | Accepted (amended by 1030) |
| [1014](1014-a-release-is-drafted-with-its-archive-and-published-immutable.md) | A release is drafted with its archive and published immutable (amends 1009) | Accepted |
| [1015](1015-the-guide-and-the-specimens-are-served-at-brand-ncode-io.md) | The guide and the specimens are served at brand.ncode.io (amends 1010) | Accepted |
| [1016](1016-inline-code-is-a-tint-without-an-edge-and-a-run-in-label-is-italic.md) | Inline code is a tint without an edge, and a run-in label is italic | Accepted |
| [1017](1017-long-form-text-is-15-pixels-on-a-42-rem-measure-and-a-documentation-frame-stays-together-in-the-middle-of-the-window.md) | Long-form text is 15 pixels on a 42 rem measure, and a documentation frame stays together in the middle of the window | Superseded by 1020 |
| [1018](1018-a-copy-under-another-license-is-listed-with-the-versions-that-carried-it.md) | A copy under another license is listed with the versions that carried it (amends 1003) | Accepted |
| [1019](1019-pages-that-are-read-take-the-calm-style.md) | Pages that are read take the calm style (amends 1017) | Accepted (amended by 1021, 1022) |
| [1020](1020-long-form-text-is-17-pixels-on-a-42-rem-measure-in-a-sheet-that-holds-its-index.md) | Long-form text is 17 pixels on a 42 rem measure, in a sheet that holds its index (supersedes 1017, amends 1012) | Superseded by 1031 and 1032 |
| [1021](1021-the-current-entry-of-a-navigation-is-a-type-role-of-its-own-at-weight-500.md) | The current entry of a navigation is a type role of its own, at weight 500 (amends 1019, 1020) | Accepted |
| [1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md) | An application takes the calm style, and its controls are flat (amends 1019) | Accepted |
| [1023](1023-state-is-shown-by-color-and-weight-beside-a-word-a-line-or-an-icon.md) | State is shown by color and weight, beside a word, a line or an icon | Accepted |
| [1024](1024-the-consoles-workspace-is-one-sheet-between-the-boundarys-braces.md) | The console's workspace is one sheet between the boundary's braces | Accepted |
| [1025](1025-an-applications-headings-are-set-at-normal-width.md) | An application's headings are set at normal width | Accepted |
| [1026](1026-only-a-drawing-of-memory-or-of-a-terminal-keeps-the-screen.md) | Only a drawing of memory or of a terminal keeps the screen | Accepted |
| [1027](1027-the-tokens-only-the-instrument-grammar-used-are-retired.md) | The tokens only the Instrument grammar used are retired | Accepted |
| [1028](1028-the-system-keeps-the-name-instrument-and-its-file-names.md) | The system keeps the name Instrument and its file names | Accepted |
| [1029](1029-an-applications-names-are-in-sentence-case-and-only-a-boundarys-kind-is-engraved.md) | An application's names are in sentence case, and only a boundary's kind is engraved | Accepted |
| [1030](1030-the-email-and-the-slides-take-the-calm-style.md) | The email and the slides take the calm style (amends 1013) | Accepted |
| [1031](1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md) | Long-form text is 16 pixels on a line of 1.625, and one scale serves every width (amends 1020) | Accepted |
| [1032](1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md) | A documentation page is the window: the navigation and the index are rails at its edges (supersedes 1020) | Accepted (amended by 1034) |
| [1033](1033-the-brand-ships-api-reference-pages-as-a-stylesheet-and-a-class-contract.md) | The brand ships API reference pages as a stylesheet and a class contract (amends 1004) | Accepted (amended by 1034) |
| [1034](1034-the-api-reference-is-browsed-by-a-tree-of-disclosures-and-a-breadcrumb.md) | The API reference is browsed by a tree of disclosures and a breadcrumb (amends 1032, 1033) | Accepted |
