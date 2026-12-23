# Changelog

What NCode Brand gives its consumers, in the [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) format. A
release's notes are those `.template/Publish-Release.ps1 -Notes <version>` writes: until the first stable release, the
Unreleased section and every entry file in `changelog.d/` as they stand, and from then on, the version's section and
the entry files the previous release's tag lacks, in the order they reached `main`. Until the first stable release, the
[Unreleased] section describes the product as it is, not its changes.

## [Unreleased]

### Added

- Instrument, NCode's look and feel, as design tokens from one source, `src/tokens.source.json`:
  `tokens/tokens.css` with every custom property prefixed `--nc-`, each color written once, as `light-dark()` where
  the themes differ, a tenant's colors derived in CSS from `--nc-brand` and `--nc-brand-secondary`, the light theme
  on paper, and a static palette for a browser without 2024 CSS; `tokens/tokens.static.css`, every color resolved for
  NCode's own brand; `tokens/tokens.json` in the Design Tokens Community Group format 2025.10; and
  `tokens/tokens.mjs` with `tokens.d.mts`, the public tokens as a typed ES module.
- `tokens/tokens.resolver.json`: the same tokens as one document of the Design Tokens Resolver Module 2025.10 that
  references no other file. Its set `instrument` holds the tokens both themes share, and its modifier `theme`, `light`
  by default or `dark`, puts that theme's semantic colors and shadows under the group `theme`, such as
  `theme.color.text` ([#6](https://github.com/NCodeGroup/brand/issues/6),
  [ADR-1011](docs/decisions/1011-the-design-tokens-resolver-file-is-one-self-contained-document-with-a-theme-modifier.md)).
- Two tiers: the semantic tokens are public, and the color ramps and the steps of the type scale are private
  primitives. Each type role carries its width and letter spacing as `--nc-type-<role>-stretch` and `-tracking`, and
  the label role its case as `--nc-type-label-case`.
- `tokens/derive.mjs` with `derive.d.mts` and `derive.vectors.json`: a tenant's primary and secondary color derive every
  color they touch, light and dark, with every pairing it guards held at its contrast floor for any color, in one
  module that imports nothing. A key's face lighter than about OKLCH lightness 0.75 stays faint on a light plate, as
  the guide's Products and tenants section says.
- `css/base.css`, the element and component styles: keys, wells, lamps, screens, the brace, the boundary plate, the
  display, alerts, tables, dialogs and the page layouts of the console, the sign-in pages, documentation, landing and
  product pages. `css/fonts.css`, the `@font-face` rules. `css/starlight.css`, Starlight's custom properties from the
  tokens. A documentation page, in `css/base.css` or Starlight, sets its text in `reading`, 16 pixels on a line of
  1.625, on the 42 rem `--nc-measure`, its first paragraph in `lead`, 16 pixels on 26, its title in `title-long`, 30
  pixels on 38, a section heading in `heading-long`, 22 pixels on 28, and its third heading level in
  `subheading-long`, 18 pixels on 24, the three at weight 600, and its listings in `code`, 13 pixels on 21, the same
  at every width. The page is the window: the site bar runs from edge to edge, the navigation is a rail of 16 rem at
  the window's start and the index of its headings a rail of 16 rem at its end, and the text column, 50 rem at most,
  stands midway between them, on one surface, `--nc-color-sheet`, with nothing capping the frame.
  `css/starlight.css` sets Starlight's content column to 50 rem, its sidebar to 16 rem, its site bar to 3.5 rem, its
  body size to the `base` step, and its page, site bar, sidebar and `--sl-color-black` to `--nc-color-sheet`. A
  landing page is the first page of its documentation, in the same frame, with its headline as the title, in
  `title-long`, and its keys `--nc-control-md` high, `--nc-control-lg` on a phone. A product page's `headline` is 52
  pixels on 56 at weight 700, 48 at 1088 pixels and below and 40 on a phone. `headline`, `title-long`,
  `heading-long`, `lead` and `reading` are Instrument Sans at width 100%. The type scale is 11, 12, 13, 14, 16, 18,
  20, 22, 24, 30, 32, 40, 48, 52 and 60 pixels
  ([#31](https://github.com/NCodeGroup/brand/issues/31), [#70](https://github.com/NCodeGroup/brand/issues/70),
  [#71](https://github.com/NCodeGroup/brand/issues/71), [#95](https://github.com/NCodeGroup/brand/issues/95),
  [#96](https://github.com/NCodeGroup/brand/issues/96),
  [ADR-1019](docs/decisions/1019-pages-that-are-read-take-the-calm-style.md),
  [ADR-1031](docs/decisions/1031-long-form-text-is-16-pixels-on-a-line-of-1-625-and-one-scale-serves-every-width.md),
  [ADR-1032](docs/decisions/1032-a-documentation-page-is-the-window-the-navigation-and-the-index-are-rails-at-its-edges.md)).
  Inline code, in `css/base.css`, Starlight and the slides, is Martian Mono on `--nc-color-code-tint`, the text color
  thinned to a tint, with no edge
  ([#35](https://github.com/NCodeGroup/brand/issues/35),
  [ADR-1016](docs/decisions/1016-inline-code-is-a-tint-without-an-edge-and-a-run-in-label-is-italic.md)).
- `syntax/instrument-screen.json`: the syntax theme of a code block on a screen, a VS Code color theme for Expressive
  Code. It colors keywords `--nc-color-screen-lit`, types and members `--nc-color-on-screen`, comments
  `--nc-color-on-screen-muted`, literals `--nc-color-screen-hot` and the rest `--nc-color-on-screen-secondary`, each as
  the `var()` of the token, so `tokens/tokens.css` resolves it for the brand in force. One theme serves both page
  themes ([#6](https://github.com/NCodeGroup/brand/issues/6),
  [ADR-1012](docs/decisions/1012-the-syntax-theme-names-the-screens-tokens-rather-than-their-colors.md)).
- `email/instrument.html`: an HTML email in the light theme with every value written inline but the key's colors, in
  one column 600 pixels wide laid out in tables: the lockup, a heading, a paragraph, a primary key, a code and a muted
  footer. It has no `<style>` element, custom property or web font. The sending application's template engine fills
  each slot in double braces, such as `{{ action_url }}`, and fills the key's colors from `deriveBrand()` in
  `tokens/derive.mjs`, NCode's own colors or a tenant's
  ([#21](https://github.com/NCodeGroup/brand/issues/21), [#85](https://github.com/NCodeGroup/brand/issues/85),
  [ADR-1013](docs/decisions/1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md),
  [ADR-1030](docs/decisions/1030-the-email-and-the-slides-take-the-calm-style.md)).
- `slides/instrument.css`: the Marp theme `instrument`, a slide of 1280 by 720 pixels with every value written out, the
  light theme by default and the dark one under the class `invert`, a title slide under the class `lead`, code blocks
  as quiet listings, and Instrument Sans and Martian Mono embedded as data. `build.mjs` writes it and the email from
  `src/slides/` and `src/email/` with `lib/templates.mjs`
  ([#21](https://github.com/NCodeGroup/brand/issues/21), [#85](https://github.com/NCodeGroup/brand/issues/85),
  [ADR-1013](docs/decisions/1013-slides-are-a-marp-theme-and-the-email-and-the-theme-carry-every-value-written-out.md),
  [ADR-1030](docs/decisions/1030-the-email-and-the-slides-take-the-calm-style.md)).
- Instrument Sans, roman and italic, and Martian Mono, variable, in their Latin and Latin Extended subsets, with
  their SIL Open Font License 1.1 texts, pinned by SHA-256 in `src/fonts/fonts.lock.json`. `tools/refresh-fonts.mjs`
  copies each file from the npm tarball the lock pins, once the tarball matches the lock's integrity and the file
  its SHA-256. With `--pin`, it pins the files of a release the lock moves to
  ([#6](https://github.com/NCodeGroup/brand/issues/6), [#35](https://github.com/NCodeGroup/brand/issues/35)).
- The brace, drawn from the mark's construction: `brace/brace-mark.svg`, the stretching `brace-sm.svg`, `brace-md.svg`
  and `brace-lg.svg`, and `brace/brace.json`, the same pieces as path data.
- The icon set in `icons/`: NCode's own 48 drawings and 24 icons of Lucide 1.81.0, restyled onto the same 16-unit
  grid with a stroke of 1.5, square caps and miter joins. Each icon is `icons/<name>.svg`, a symbol `i-<name>` in
  `icons/sprite.svg` and its shapes in `icons/icons.json`, with a line that stays 1.5 pixels at every size.
  `build.mjs` draws them from `src/icons/`, where `src/icons/lucide.lock.json` pins each Lucide file by SHA-256, and
  each specimen page takes its icons from the set, and `specimens/foundations.html` shows every icon at 16 and
  20 pixels. `icons/LICENSE-Lucide.txt` holds Lucide's ISC and MIT notices
  ([#3](https://github.com/NCodeGroup/brand/issues/3), [#40](https://github.com/NCodeGroup/brand/issues/40),
  [ADR-1008](docs/decisions/1008-the-icon-set-is-ncodes-own-drawings-and-a-pinned-lucide-subset-restyled-to-one-grid.md)).
- The `{N}` logo kit in `logo/ncode/`: the mark, the lockup and the tiles as SVG and PNG, the favicon set, and the files
  NuGet, GitHub, GitLab, My Apps, profile pictures, badges, link previews, banners and Windows ask for, in NCode Blue,
  NCode Blue Light and NCode Navy from the blue ramp; `logo/ncode/outlines.json`, the mark and the lockup as path data.
- The `{id}` logo kit in `logo/identity/`, NCode Identity's mark: the files of the `{N}` kit under `ncode-identity-`
  names, a stacked lockup in `lockup/ncode-identity-lockup-stacked-*`, and link previews that carry the descriptor
  "OpenID Connect and OAuth 2.x for .NET"; `logo/identity/outlines.json`, the mark and both lockups as path data.
  `build.mjs` draws it from `src/logo/identity.json` with the code that draws the `{N}` kit
  ([#2](https://github.com/NCodeGroup/brand/issues/2),
  [ADR-1007](docs/decisions/1007-every-ncode-marks-kit-is-drawn-here-by-one-kit-writer.md)).
- `mui/instrument.json`: the palette, typography, shape, spacing, shadows, motion and breakpoints a Material UI theme
  takes, as plain data.
- `manifest.json`, the size and SHA-256 of every released file, and `vendoring/vendor-brand.mjs`, which copies the
  files a consumer's `brand.lock.json` names from a release's archive and checks them offline. The script starts
  with `// Copyright © NCode Group` and `// SPDX-License-Identifier: Apache-2.0`, so a consumer's header check takes
  it as it is, and a lock can name the script itself, so `--update` keeps it at the release's SHA-256
  ([#28](https://github.com/NCodeGroup/brand/issues/28)).
- Each release's archive, `brand-<version>.tar.gz`: `manifest.json` and every file it lists, packed by
  `node build.mjs --archive <folder>` from the tagged commit, with its build provenance attestation and that
  attestation's bundle, `v<version>.intoto.jsonl`, and attached by `.github/workflows/publish.yml` to a draft release
  that it publishes once a maintainer approves its `release` environment, so each release is immutable and
  `gh release verify <tag>` checks it. The release's notes are those `.template/Publish-Release.ps1 -Notes` writes
  from the tagged commit's changelog and entry files. `.github/workflows/publish-dispatch.yml` starts that workflow
  for each release tag that `.github/workflows/tag-release.yml` makes, also one its hourly run makes when GitHub
  dropped the merge's push event ([#5](https://github.com/NCodeGroup/brand/issues/5),
  [#16](https://github.com/NCodeGroup/brand/issues/16),
  [#25](https://github.com/NCodeGroup/brand/issues/25), [#48](https://github.com/NCodeGroup/brand/issues/48),
  [#61](https://github.com/NCodeGroup/brand/issues/61),
  [ADR-1009](docs/decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md),
  [ADR-1014](docs/decisions/1014-a-release-is-drafted-with-its-archive-and-published-immutable.md)).
- The guide in `guidelines/`: marks, color, typography, shape and the brace, layout, components, icons, motion, voice,
  accessibility, products and tenants, applying it, the token reference, and versions and license. It sets a value
  in a sentence as inline code and a run-in label in italic, never bold
  ([#35](https://github.com/NCodeGroup/brand/issues/35),
  [ADR-1016](docs/decisions/1016-inline-code-is-a-tint-without-an-edge-and-a-run-in-label-is-italic.md)).
- Thirteen specimen pages in `specimens/`, built on the generated files alone: the foundations, documentation, the four
  pages of an API's reference, a landing page, a product page, sign-in, consent, the console, settings, and the states
  between screens. Each lays out for a phone 390 pixels wide without scrolling sideways, `foundations.html` included
  ([#4](https://github.com/NCodeGroup/brand/issues/4)).
- The guide and the specimens as a website at <https://brand.ncode.io/>: `build.mjs` renders each page of `guidelines/`
  into `guide/<name>.html`, and `README.md` into `guide/index.html`, in the documentation scene of `css/base.css` with
  `guide/guide.css`, and writes `index.html`, which opens the guide. `.github/workflows/pages.yml` runs `pnpm run check`
  and publishes `index.html`, `guide/`, `specimens/` and the folders their pages load to GitHub Pages on each push to
  `main`, building nothing. A release's archive carries none of the site's own files
  ([#4](https://github.com/NCodeGroup/brand/issues/4), [#66](https://github.com/NCodeGroup/brand/issues/66),
  [ADR-1010](docs/decisions/1010-the-guide-and-the-specimens-are-published-on-github-pages-from-committed-files.md),
  [ADR-1015](docs/decisions/1015-the-guide-and-the-specimens-are-served-at-brand-ncode-io.md)).
- `pnpm run build`, which writes every generated file; `pnpm run check`, which fails when a committed file differs
  from what the sources give; and a contrast gate that fails the build when a pairing is below WCAG 2.2 AA
  ([#66](https://github.com/NCodeGroup/brand/issues/66)).
- `TRADEMARKS.md`: how to use NCode's names and marks, and the copies other NCode repositories publish under their own
  licenses, each with the versions that carry it, such as NCodeGroup/project-template's `{N}` kit in its versions v0.82.0
  to v0.125.2 ([#43](https://github.com/NCodeGroup/brand/issues/43),
  [ADR-1018](docs/decisions/1018-a-copy-under-another-license-is-listed-with-the-versions-that-carried-it.md)).

### Security

- `build.mjs` writes and removes real files inside the repository alone: it refuses a symbolic link in a folder it
  writes, and a font name in `src/fonts/fonts.lock.json` or an icon name in `src/icons/lucide.lock.json` with a
  path in it.
- `vendoring/vendor-brand.mjs --update` downloads a release's archive with the GitHub CLI and refuses it unless
  `gh attestation verify` proves that `.github/workflows/publish.yml` built it for the release's tag on a
  GitHub-hosted runner and the attestation names the archive's SHA-256. It refuses an archive that holds a file
  the manifest does not list, lacks one it lists or holds one of another size or hash, and checks every
  destination, before it writes any file. It refuses a release of another version and, once the lock pins a
  version, a file of it with another hash. It bounds the archive to 64 MiB packed and 256 MiB unpacked, and refuses
  a lock path that leaves its folder, by its name or through a symbolic link
  ([#5](https://github.com/NCodeGroup/brand/issues/5),
  [ADR-1009](docs/decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md)).
- Every specimen page and every page of the guide runs under `Content-Security-Policy: default-src 'self'`: no inline
  style, no `data:` address and no request to another origin. Each states the policy,
  `default-src 'self'; base-uri 'none'; form-action 'self'`, in a `<meta>` element, so it holds on GitHub Pages, which
  sends no such header ([#4](https://github.com/NCodeGroup/brand/issues/4)).
- `.github/workflows/pin-watch.yml` runs `tools/pin-watch.mjs` every Monday: for a Lucide or Fontsource release newer
  than `src/icons/lucide.lock.json` or `src/fonts/fonts.lock.json` pins and at least three days old, it keeps one open
  issue per lock, labeled `pin-update`, until the lock pins that release
  ([#13](https://github.com/NCodeGroup/brand/issues/13)).
- `.github/workflows/pages.yml` pins every action by its commit SHA. Its job that assembles the site reads the
  repository with `contents: read` alone, and only its deploy job holds `pages: write` and `id-token: write`
  ([#4](https://github.com/NCodeGroup/brand/issues/4),
  [ADR-1010](docs/decisions/1010-the-guide-and-the-specimens-are-published-on-github-pages-from-committed-files.md)).
- `.github/workflows/tag-release.yml` runs `.github/workflows/ci.yml` again on a release's commit, the generated-file
  check, the build and the tests, and tags the release only once it passes. In this public repository it signs each
  release tag with gitsign, and `SECURITY.md` says how to check one with `gitsign verify-tag`
  ([#8](https://github.com/NCodeGroup/brand/issues/8),
  [ADR-0026](docs/decisions/project-template/0026-tests-gate-coverage-at-the-gold-thresholds-and-a-release-waits-for-them.md),
  [ADR-0028](docs/decisions/project-template/0028-github-releases-are-immutable-and-their-tags-signed.md)).
- `.github/workflows/codeql.yml` analyzes the workflows and the JavaScript with CodeQL's `security-extended` queries
  on each push to `main`, every pull request, a fork's included, and every week, while the repository is public, the
  only place GitHub Free offers code scanning. In a merge queue it skips its jobs, since the push run analyzes the
  same merge commit
  ([ADR-0044](docs/decisions/project-template/0044-a-fork-pull-request-merges-without-a-bypass.md),
  [ADR-0056](docs/decisions/project-template/0056-ncodegroup-is-on-github-free-and-a-private-repository-is-protected-by-the-hook.md),
  [ADR-0084](docs/decisions/project-template/0084-a-merge-queues-codeql-run-analyzes-nothing.md)).
- `.github/workflows/dependency-review.yml` fails a pull request that adds a dependency with a known vulnerability
  of moderate severity or above, through GitHub's dependency graph with a read-only token
  ([ADR-0064](docs/decisions/project-template/0064-the-merge-gate-keeps-defects-off-the-default-branch-and-is-held-to-that-all-the-time.md)).
- `docs/assurance-case.md` states the security requirements, the threat model and its trust boundary, the secure
  design principles and the weaknesses the design counters, each with its evidence, and `docs/architecture.md` the
  components and the rules the design keeps ([#24](https://github.com/NCodeGroup/brand/issues/24),
  [#48](https://github.com/NCodeGroup/brand/issues/48), [#49](https://github.com/NCodeGroup/brand/issues/49)).

