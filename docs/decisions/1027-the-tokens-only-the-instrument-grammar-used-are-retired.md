# 1027. The tokens only the Instrument grammar used are retired

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** NCode Group

## Context

An application takes the calm style ([1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md)).
A key, a well, a check, a radio, a switch and a plate are a hairline edge on a face, and the console draws no lamp.
The tokens that drew the Instrument grammar's lip, glint, shade, travel and raised shadows have no reader in an
application. A token no style needs invites the grammar's drawing.

Other files read some of them: the scenes of `css/base.css` that are not yet redrawn, the email's key slot
`primary_lip`, the shadows of `mui/instrument.json` and the tenant derivation. Consumers vendor these files from a
tagged release ([1001](1001-consumers-vendor-files-from-a-tagged-release-and-check-their-hashes.md)), so a token
removed before its last reader is redrawn breaks a consumer.

## Decision

**The tokens only the Instrument grammar used are retired: each is listed here and removed once no file reads it.**
This record removes none.

1. These tokens go:
   - `--nc-color-lip`, the lower edge of a key.
   - `--nc-color-glint`, the light edge of a key.
   - `--nc-color-shade`, the shade of a well.
   - `--nc-color-screen-shade`, the shade of a screen.
   - `--nc-color-primary-lip`, the lower edge of the primary key.
   - `--nc-color-danger-lip`, the lower edge of the danger key.
   - `--nc-color-lamp-unlit`, the unlit lamp.
   - `--nc-travel`, the distance a key travels when pressed.
   - `--nc-dur-press`, the time of that travel.
   - `--nc-elevation-recessed`, the shadow of a well.
   - `--nc-elevation-flush`, the shadow of a key at rest.
   - `--nc-elevation-raised`, the shadow of a plate.
   - `--nc-elevation-floating`, the shadow of a floating part.
   - `--nc-width-display`, the primitive width of the narrow headings
     ([1025](1025-an-applications-headings-are-set-at-normal-width.md)).
2. These tokens stay:
   - `--nc-color-primary-shade`, because `primary-hover` and `primary-pressed` are mixed toward it.
   - `--nc-elevation-overlay`, the one soft shadow, because NCodeGroup/docs's theme reads it.
   - `--nc-color-shadow` and `--nc-color-scrim`, which the overlay and the scrim under a dialog use.
   - `--nc-width-label`, the width of the one engraved label.
   - Every type role's `-stretch` and `-tracking`, because that theme sets each role with them.
3. A token goes once no file reads it. Each removal raises the minor version before 1.0.0
   ([1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md),
   [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md)). Before 1.0.0 the changelog
   describes the token set as it is, as project-template ADR-0015 says, and this record names each token that goes.

## Options considered

- **List them and remove each when its last reader is redrawn** (chosen). The list says which tokens the calm style
  does not draw, and no consumer breaks before its file is redrawn.
- **Remove them in this release.** Rejected: pages, the email and Material UI's data read them, and a release
  would break those consumers.
- **Keep them.** Rejected: a token no style needs invites the grammar's drawing.

## Consequences

- No file declares or reads a token listed under "go"; the calm style draws without them.
- Removing a token raises the minor version before 1.0.0. The release's changelog entry describes the token set as it
  is, and this record names the tokens that go.
- The tokens that stay are the ones a consumer reads, so a theme built on them keeps working.

## References

- [Issue #80](https://github.com/NCodeGroup/brand/issues/80)
- [1002](1002-custom-properties-take-the-nc-prefix-and-only-semantic-tokens-are-public.md),
  [1004](1004-a-rename-is-a-major-version-and-a-value-change-is-never-a-patch.md),
  [1022](1022-an-application-takes-the-calm-style-and-its-controls-are-flat.md) and
  [1025](1025-an-applications-headings-are-set-at-normal-width.md)
- [src/tokens.source.json](../../src/tokens.source.json)
