# Architecture

How NCode Brand is built. [assurance-case.md](assurance-case.md) explains why the design meets its security
requirements.

## Components

Every token is written once, in `src/tokens.source.json`, and one Node.js script with no packages, `build.mjs`, writes
every file a consumer takes from it and from the other sources in `src/`. `pnpm run build` writes them, and
`pnpm run check` writes nothing and fails when a committed file is not what the sources give. The generated files are
committed: a release packs them into an attested archive that consumers vendor with `vendoring/vendor-brand.mjs`, and
GitHub Pages publishes the guide and the specimens from them at https://brand.ncode.io/.

```mermaid
flowchart LR
  source["src/: tokens, stylesheets, fonts, icons, logo geometry, templates"] --> build["build.mjs and lib/"]
  guidelines["guidelines/ and specimens/"] --> build
  build --> generated["tokens/, css/, fonts/, brace/, icons/, logo/, mui/, syntax/, email/, slides/, manifest.json"]
  build --> site["guide/ and index.html"]
  generated --> tag["tag-release.yml: CI, then the tag"]
  tag --> publish["publish.yml: pack, attest, release"]
  publish --> consumer["vendor-brand.mjs in a consumer's repository"]
  site --> pages["pages.yml"] --> web["brand.ncode.io"]
  watch["pin-watch.yml"] --> issues["pin-update issues"]
```

| Component | Role |
| --- | --- |
| Token source (`src/tokens.source.json`) | Every token, written once, in groups that each state their `$tier`: the semantic tokens are public, the color ramps and the steps of the type scale private ([ADR-1000](decisions/1000-one-token-source-and-one-generator-write-every-committed-file.md), [ADR-1002](decisions/1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md)) |
| Model and color math (`lib/model.mjs`, `lib/color.mjs`, `lib/numbers.mjs`) | Reads the source into the model every writer walks; converts between sRGB, OKLab and OKLCH as CSS Color 4 defines them and evaluates the CSS functions the tokens use the way a browser does; rounds and computes exactly, so the logo kit draws the same pixels on every platform |
| Token writers (`lib/tokens-css.mjs`, `lib/dtcg.mjs`, `lib/module.mjs`) | Write `tokens/tokens.css` with every custom property prefixed `--nc-`, `tokens.static.css`, `tokens.json` in the Design Tokens format 2025.10, the self-contained resolver document `tokens.resolver.json`, and the typed module `tokens.mjs` ([ADR-1011](decisions/1011-the-design-tokens-resolver-file-is-one-self-contained-document-with-a-theme-modifier.md)) |
| Tenant derivation (`lib/derive-core.mjs`, `lib/derive.mjs`) | Derive every color a tenant's primary and secondary color touch, light and dark, holding each guarded pairing at its contrast floor, and write it as `tokens/derive.mjs`, one module that imports nothing, with its types and `derive.vectors.json` |
| Contrast gate (`lib/contrast.mjs`) | Measures every text and part pairing the components use, in light and dark, for NCode's brand and the proof and stress colors; the build and the check fail below 4.5 to 1 for text or 3 to 1 for a part ([ADR-1006](decisions/1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)) |
| Stylesheets (`src/css/` to `css/`) | `base.css`, the element and component styles, `fonts.css`, `reference.css`, the parts of an API reference's pages and navigation, and `starlight.css`, which sets only Starlight's `--sl-*` properties, copied with a header that names the version ([ADR-1005](decisions/1005-this-repository-ships-data-and-stylesheets-never-a-frameworks-theme-code.md), [ADR-1033](decisions/1033-the-brand-ships-api-reference-pages-as-a-stylesheet-and-a-class-contract.md), [ADR-1034](decisions/1034-the-api-reference-is-browsed-by-a-tree-of-disclosures-and-a-breadcrumb.md)) |
| Fonts (`src/fonts/`, `src/fonts/fonts.lock.json`, `tools/refresh-fonts.mjs`) | Instrument Sans and Martian Mono, which the build copies to `fonts/` only when each file has the SHA-256 the lock pins; `refresh-fonts.mjs` copies them from the npm tarballs the lock pins, after checking each tarball's integrity and each file's hash |
| Brace (`lib/brace.mjs`) | Draws the brace of the `{N}` mark from its construction, as SVG masks and path data in `brace/` |
| Icons (`src/icons/ncode.svg`, `src/icons/lucide/`, `src/icons/lucide.lock.json`, `lib/icons.mjs`) | NCode's own drawings and a subset of Lucide pinned by SHA-256, restyled onto one 16-unit grid and written as one SVG each, a sprite and `icons.json` ([ADR-1008](decisions/1008-the-icon-set-is-ncodes-own-drawings-and-a-pinned-lucide-subset-restyled-to-one-grid.md)) |
| Logo kits (`src/logo/`, `lib/logo.mjs`, `lib/geometry.mjs`, `lib/raster.mjs`, `lib/png.mjs`, `lib/ico.mjs`) | Draw the `{N}` and `{id}` kits from their geometry as SVG, PNG and ICO, with an exact rasterizer and encoders of its own, and keep an image whose pixels haven't changed ([ADR-1007](decisions/1007-every-ncode-marks-kit-is-drawn-here-by-one-kit-writer.md)) |
| Theme data (`lib/mui.mjs`, `lib/syntax.mjs`, `lib/templates.mjs`) | Write the values a Material UI theme takes, the Expressive Code syntax theme, and the email and Marp slide theme from `src/email/` and `src/slides/`, with every value written out ([ADR-1012](decisions/1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md), [ADR-1013](decisions/1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md)) |
| Generated blocks (`lib/blocks.mjs`) | Rewrite only what lies between `generated:` markers in the guide's chapters and the specimens, and fail when a block's markers are lost or doubled |
| Site (`lib/guide.mjs`, `lib/markdown.mjs`, `src/guide/`, `.github/workflows/pages.yml`) | Render each chapter of `guidelines/` to a page in `guide/`, with the subset of Markdown the renderer knows, which throws on anything else, and a `Content-Security-Policy` in a `<meta>` element; `pages.yml` checks the committed files and publishes `index.html` and the folders the pages load ([ADR-1010](decisions/1010-the-guide-and-the-specimens-are-published-on-github-pages-from-committed-files.md), [ADR-1015](decisions/1015-the-guide-and-the-specimens-are-served-at-brand-ncode-io.md)) |
| Manifest and archive (`build.mjs`, `lib/archive.mjs`) | `manifest.json` lists every released file with its size and SHA-256; `node build.mjs --archive <folder>` checks every generated file, then packs `brand-<version>.tar.gz`, a gzipped archive whose bytes depend on its entries alone |
| Release workflows (`.github/workflows/tag-release.yml`, `publish-dispatch.yml`, `publish.yml`) | Run CI again on a release's commit and tag it from the merged pull request's `Release:` line; start `publish.yml` for the tag, whose `pack` job checks that the tag names a commit on `main` and packs the archive, and whose `attach` job attests the archive, attaches it to a draft release and publishes it, so the release is immutable ([ADR-1009](decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md), [ADR-1014](decisions/1014-a-release-is-drafted-with-its-archive-and-published-immutable.md)) |
| Consumer vendoring (`vendoring/vendor-brand.mjs`) | The script a consumer copies: `--update` writes the files its `brand.lock.json` names only from an archive `gh attestation verify` proves and its manifest matches, and `--check` compares the vendored files with the lock's SHA-256, offline ([ADR-1001](decisions/1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md)) |
| Pin watch (`.github/workflows/pin-watch.yml`, `tools/pin-watch.mjs`) | Every Monday, compares the Lucide and Fontsource versions the locks pin with the newest releases at least three days old, and keeps one open `pin-update` issue per lock that is behind |
| By-hand tools (`tools/serve.mjs`, `tools/shoot.mjs`, `tools/browser-check.mjs`, `tools/browser.mjs`, `tools/compare-kit.mjs`) | Serve the repository under a strict `Content-Security-Policy`, screenshot the specimens and the guide, compare the build's color math with a browser's, and compare two logo kits; only `shoot.mjs` and `browser-check.mjs` load Playwright, and nothing the build, the check or the tests run needs it |
| Tests (`tests/*.test.mjs`) | `node --test` suites that run the build and its check on a copy of the repository and test each writer, the contrast gate, the derivation, the vendoring script, the release archive, the pin watch and the workflows' PowerShell steps |

## Design Rules

- One source, one generator: every token is written once, and `build.mjs` writes every generated file and block, so
  a change to a source ends with `pnpm run build` and its commit holds what the build wrote
  ([ADR-1000](decisions/1000-one-token-source-and-one-generator-write-every-committed-file.md)).
- No npm dependency: every script the build, the check and the tests run uses Node.js built-ins alone, so
  `package.json` has none; `pnpm-lock.yaml` records only pnpm itself. Only the by-hand tools load Playwright,
  from wherever Node.js finds it.
- The build writes and removes real files inside the repository alone: it refuses a symbolic link in a folder it
  writes, and a font or icon name with a path in it.
- Every external input is pinned by SHA-256 in a lock beside it, `src/fonts/fonts.lock.json` and
  `src/icons/lucide.lock.json`, and the build refuses a file the lock doesn't pin or that hashes to anything else.
- Every custom property starts with `--nc-`, and a component reads a semantic role, never a primitive
  ([ADR-1002](decisions/1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md)).
- The repository ships data and stylesheets, never a framework's theme code
  ([ADR-1005](decisions/1005-this-repository-ships-data-and-stylesheets-never-a-frameworks-theme-code.md)).
- Contrast is a gate in Node, not a review: the build fails a pairing below its floor, and the tenant derivation holds
  every pairing it guards for any color
  ([ADR-1006](decisions/1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)).
- Consumers take files only from a tagged release's attested archive and check them against its manifest
  ([ADR-1001](decisions/1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md),
  [ADR-1009](decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md)).
  A released file keeps its path, or its move is a major version
  ([ADR-1004](decisions/1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).
- The site is published from committed files alone, and every page loads only from its own origin
  ([ADR-1010](decisions/1010-the-guide-and-the-specimens-are-published-on-github-pages-from-committed-files.md)).
- The code, tokens and guide are Apache-2.0; the names and marks are reserved
  ([ADR-1003](decisions/1003-code-and-tokens-are-apache-2-0-and-the-names-and-marks-are-reserved.md)).
- Decisions the design rests on are recorded in [decisions/](decisions/README.md).

## Build and Release

CI runs `pnpm run check`, the build and the tests on every pull request, and fails when the build or the tests change a
file (`.github/workflows/ci.yml`). `AGENTS.md`'s Landing section sets `release: tag`, so each release is tagged as its
pull request merges, as
[ADR-0016](decisions/project-template/0016-releases-are-tagged-and-published-when-their-pull-request-merges.md)
records, and `.github/workflows/publish.yml` creates the release as a draft, attaches its attested archive and
publishes it, so the release is immutable
([ADR-1009](decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md),
[ADR-1014](decisions/1014-a-release-is-drafted-with-its-archive-and-published-immutable.md)).
