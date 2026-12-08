# 1028. The system keeps the name Instrument and its file names

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

An application takes the calm style that [1019](1019-pages-that-are-read-take-the-calm-style.md) gave pages that are
read ([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)). The console draws no lamps,
lips or display screen, and the name Instrument is the system's, not one grammar's. Five files carry the name in
their paths. Consumers vendor files from a tagged release by path and check their hashes
([1001](1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md)), so a path is part of what a
consumer depends on.

## Decision

**The system is Instrument, and its files carry its name.**

1. The system's name is Instrument.
2. `mui/instrument.json`, `syntax/instrument-screen.json`, `syntax/instrument-code.json`, `email/instrument.html` and
   `slides/instrument.css` keep their names and their paths.

## Options considered

- **Keep the file names** (chosen). Consumers vendor files by path
  ([1001](1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md)), so a rename moves every
  consumer's vendored path while the files hold the same thing.
- **Rename the system and its files.** Rejected:
  [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md) counts each file move as a major
  version, and the name is the system's, not the grammar's.

## Consequences

- Each file has one path in every release, so a consumer's vendored path is stable, and the release is a minor
  version before 1.0.0.
- A reader finds the same file names in every release, whatever the style an application takes.

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [1001](1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md) and
  [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)
- [1019](1019-pages-that-are-read-take-the-calm-style.md) and
  [1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)
