# Roadmap

What NCode Brand intends to do over the next year. Open issues hold the detail and the current state; this page
is the direction. It is reviewed at least once a year and when a release changes it.

## Scope

NCode Brand covers what [README.md](README.md) describes. A feature outside that starts as an issue, where the
maintainers say whether it fits.

## Next Twelve Months

- **Supply chain.** Keep external inputs pinned and current
  ([ADR-0008](docs/decisions/project-template/0008-external-inputs-are-pinned-and-kept-current.md)),
  and raise the OpenSSF Scorecard score where the repository controls it
  ([ADR-0020](docs/decisions/project-template/0020-github-projects-are-scored-by-openssf-scorecard.md)).
- **Pinned upstream files.** Move `src/icons/lucide.lock.json` and `src/fonts/fonts.lock.json` to each Lucide and
  Fontsource release the `pin-watch` workflow names once it is three days old, in a reviewed pull request that
  compares each icon and font that changes
  ([ADR-1008](docs/decisions/1008-the-icon-set-is-ncodes-own-drawings-and-a-pinned-lucide-subset-restyled-to-one-grid.md)).
- **OpenSSF Best Practices.** Reach the silver level, which needs a second owner for continuity
  ([GOVERNANCE.md](GOVERNANCE.md#continuity), [docs/best-practices-badge.md](docs/best-practices-badge.md)).
- **A stable release.** Release 1.0.0 once the public tokens and the released files' paths are settled. Until then
  the project is pre-release: the changelog describes the product as it is, and a rename or removal raises the minor
  version
  ([ADR-0015](docs/decisions/project-template/0015-a-pre-release-project-describes-the-product-as-it-is.md),
  [ADR-1004](docs/decisions/1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)).

## Not Planned

- A framework's theme code, such as a Material UI theme or Starlight's component overrides: the repository ships
  data and stylesheets, and each product keeps its own theme
  ([ADR-1005](docs/decisions/1005-this-repository-ships-data-and-stylesheets-never-a-frameworks-theme-code.md)).
- An npm package: consumers vendor the files they need from a release's attested archive
  ([ADR-1001](docs/decisions/1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md)).
- An npm dependency in the build, the check or the tests: they use Node.js built-ins alone, so there is nothing to
  install.
- Outside contributions: the repository is public for transparency, as [CONTRIBUTING.md](CONTRIBUTING.md) says.
