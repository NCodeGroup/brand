# Assurance Case

This page states NCode Brand's security requirements, the threats it considers, and why the design and the way it
is built meet them. [architecture.md](architecture.md) describes the components; [README.md](../README.md) is the
user-facing summary.

## Security Requirements

- **R1.** `build.mjs` writes and removes real files inside the repository alone: before it reads or writes anything it
  refuses a symbolic link in a folder it writes, the folder's own included, and at `manifest.json` or `index.html`, and
  it refuses a font or icon name in a lock that holds a path.
- **R2.** Every external input is used only at the SHA-256 its lock pins: the build refuses a font or a Lucide icon
  that `src/fonts/fonts.lock.json` or `src/icons/lucide.lock.json` doesn't pin, that is missing, or that hashes to
  anything else, and `tools/refresh-fonts.mjs` writes a font only from an npm tarball whose integrity matches the lock,
  downloaded from the npm registry alone.
- **R3.** `vendoring/vendor-brand.mjs --update` writes nothing until `gh attestation verify` proves that
  `.github/workflows/publish.yml` built the release's archive for its tag on a GitHub-hosted runner and the attestation
  names the archive's SHA-256, the archive is the requested version, at most 64 MiB packed and 256 MiB unpacked, and it
  holds exactly the files its manifest lists, at their size and SHA-256. It checks every destination before it writes
  any, writes nothing outside the lock's folder, by a path or through a symbolic link, and once the lock pins a version
  refuses a file of it with another hash. `--check` compares the vendored files with the lock offline.
- **R4.** A release is built only from reviewed code and published only once a maintainer approves it:
  `tag-release.yml` runs CI again on the merged commit before it tags it, signs the tag with gitsign, and
  `publish.yml`'s `pack` job refuses a tag that isn't `v<major>.<minor>.<patch>` or names a commit `main` doesn't
  hold, and refuses a stale generated file. Its `attach` job runs in the `release` environment, which admits only
  `v*` tags and waits for a maintainer's approval before it attests the archive and publishes the release. The
  release is published only once its archive and attestation are attached, so it is immutable, and the
  `Protect release tags` ruleset refuses moving or deleting a `v*` tag
  ([ADR-1009](decisions/1009-a-release-carries-an-attested-archive-and-vendor-brand-verifies-it-before-writing.md),
  [ADR-1014](decisions/1014-a-release-is-drafted-with-its-archive-and-published-immutable.md)).
- **R5.** The jobs that run the build and the tests hold `contents: read` alone, and their checkouts keep no
  credentials: CI, the `pack` job of `publish.yml` and the `build` job of `pages.yml`. A job that writes holds only what
  it needs and never runs a pull request's code: `attach` attests and publishes the release and runs no repository
  code, `deploy` writes only to Pages from `main`, the tagging job of `tag-release.yml` writes the tag from the merged
  commit on `main`, and `pin-watch` and `template-update` write only issues, from their schedule or a maintainer's
  start.
- **R6.** Every published page, the guide's and the specimens', states the `Content-Security-Policy`
  `default-src 'self'; base-uri 'none'; form-action 'self'` in a `<meta>` element, has no inline style, and loads
  nothing from another origin.
- **R7.** No text pairing the components use is below 4.5 to 1 and no part pairing below 3 to 1, in light and dark, for
  NCode's brand and the proof and stress colors, and the tenant derivation in `tokens/derive.mjs` holds every pairing
  it guards for any pair of colors ([ADR-1006](decisions/1006-contrast-is-computed-in-node-and-the-tenant-derivation-guards-it.md)).

Users must not rely on what these requirements don't say. A file copied from the repository at a branch or a commit,
not from a release's archive, carries no attestation. The guide's Markdown is the repository's own reviewed text: the
renderer passes its inline HTML through as written. As of 2026-11-29, Settings > Environments > release admits only
`v*` tags and requires one reviewer, the sole maintainer, to approve each run, and lets a repository administrator
bypass that approval, so the approval is that maintainer's judgment, not a second person's review.
`tokens/derive.mjs` checks the colors it is given against nothing but their form: a consumer that takes a tenant's
colors from untrusted input validates them first.

## Threat Model

The trust boundary is the release. Inside it are this repository's sources, its build and its workflows, changed only
through reviewed pull requests; what crosses it is the attested archive a consumer verifies before it writes a file,
and the site GitHub Pages serves. Upstream Lucide and Fontsource releases cross it inward, only as files pinned by
SHA-256 after a reviewed pull request. Out of scope: a compromised GitHub or npm account, a maintainer with write
access acting against the repository, and a vulnerability in Node.js, the GitHub CLI or a GitHub Action itself
([SECURITY.md](../SECURITY.md)).

| Threat | In scope | Countered by |
| --- | --- | --- |
| A release archive is swapped, at its tag, on the way or in a mirror, before a consumer vendors it | Yes | R3: the attestation binds the archive's SHA-256 to `publish.yml` and the tag, and every file is checked against the manifest |
| A release is built from a commit nobody reviewed, or from stale generated files | Yes | R4: the tag must name a commit on `main`, which takes changes only through pull requests, and `node build.mjs --archive` packs nothing while a file is stale |
| A published release is changed or its tag moved afterwards | Yes | R4: the release is immutable and the tag ruleset refuses an update or a deletion |
| A crafted archive exhausts a consumer's memory or disk, or writes outside its folder | Yes | R3: the size limits, the manifest's list and the checks of every destination before the first write |
| A compromised or changed upstream icon or font enters the brand | Yes | R2: each file is pinned by SHA-256; `pin-watch` names only a release at least three days old, and a person moves the lock in a reviewed pull request ([ADR-0009](decisions/project-template/0009-new-dependency-versions-wait-a-cooldown.md)) |
| A lock entry or a symbolic link makes the build read or write outside the repository | Yes | R1 |
| A pull request runs code with a token that can write | Yes | R5: CI's token only reads and holds no secret |
| An action a workflow uses changes under its tag | Yes | Every action is pinned by its full commit SHA, which Dependabot moves after a three-day cooldown |
| A published page loads script, style or fonts from another origin, or is framed into a form that posts elsewhere | Yes | R6 |
| A tenant's colors make text unreadable | Yes | R7 |
| A maintainer merges a harmful change | No | Out of scope: the review, the ruleset and CodeQL reduce the chance, and [GOVERNANCE.md](../GOVERNANCE.md) says who merges |

## Secure Design Principles Applied

- **Economy of mechanism:** the build, the check, the tests, the vendoring script and the pin watch use Node.js
  built-ins alone, with no npm dependency to audit; the release is one archive described by one manifest; the
  Markdown renderer knows only the subset the guide uses and throws on anything else.
- **Fail-safe defaults:** the build stops on an unpinned file, a lost generated block or a pairing below its floor;
  the check fails on any stale, missing or extra file; the vendoring script refuses an archive unless every check
  passes, and writes nothing then; a published page allows only its own origin.
- **Complete mediation:** every font and icon is hashed on every build, every file of an archive against the
  manifest on every update, and every vendored file against the lock on every check.
- **Least privilege:** each workflow's top-level permissions are empty or read-only; only the jobs that must write
  hold a write permission, and the jobs that run the build hold none (R5); Pages and the attestation use the job's
  OIDC token instead of a stored secret.
- **Open design:** the sources, the build, the workflows, the tests and the decision records are public, the
  attestation is verified against a public transparency log, and nothing depends on a secret staying hidden.

## Common Weaknesses Countered

- CWE-22 and CWE-59, path traversal and link following: R1, and R3's checks of every destination and the lock's paths.
- CWE-78, OS command injection: `vendor-brand.mjs` starts `gh` with a list of arguments and no shell, and the
  workflows pass their inputs to steps through `env`, never into a command's text.
- CWE-79, cross-site scripting: R6; the renderer escapes text and attribute values, and the policy refuses script from
  another origin.
- CWE-345 and CWE-494, insufficient verification of data authenticity and download of code without an integrity
  check: R2 and R3.
- CWE-400 and CWE-409, uncontrolled resource consumption and decompression bombs: R3's limits on an archive.
- CWE-250, execution with unnecessary privileges: R5.
- CWE-829, inclusion of functionality from an untrusted control sphere: R2, R6, and actions pinned by full commit SHA.
- CWE-1395, dependency on a vulnerable third-party component: no npm dependency, and Dependabot's updates and alerts
  for the actions.

## Evidence

- **Gate:** CI checks the decision index, runs `pnpm run check`, the build and the tests on every pull request, and
  fails when the build or the tests change a file (`.github/workflows/ci.yml`).
- **Requirements under test:** `tests/build.test.mjs` checks R1 and R2, a symbolic link where the build writes, a font
  name that leaves `src/fonts`, and a font or Lucide icon that is unpinned, missing or changed;
  `tests/refresh-fonts.test.mjs` checks the tarball's integrity, each file's hash and the registry address (R2);
  `tests/release.test.mjs` checks R3, each refusal of `vendor-brand.mjs`, and that `publish.yml` drafts the release
  and publishes it last (R4); `tests/docs.test.mjs` and `tests/guide.test.mjs` check each specimen and page for the
  policy, no inline style and no load from another origin (R6); `tests/contrast.test.mjs` and `tests/derive.test.mjs`
  check R7; `tests/serve.test.mjs` checks that the by-hand server refuses a path outside the repository;
  `tests/pin-watch.test.mjs` checks the three-day rule; `tests/workflows.test.mjs` parses every PowerShell step.
- **Static analysis:** `.github/workflows/codeql.yml` runs CodeQL's `security-extended` queries on the workflows and
  the JavaScript, and the repository ruleset blocks a pull request that adds a CodeQL alert at warning level or above,
  or a security alert of any severity
  ([ADR-0005](decisions/project-template/0005-the-default-branch-accepts-changes-only-through-pull-requests.md),
  [ADR-0030](decisions/project-template/0030-the-code-scanning-rule-is-added-only-where-codeql-analyzes-a-language.md),
  [ADR-0044](decisions/project-template/0044-a-fork-pull-request-merges-without-a-bypass.md)).
- **Review:** every change reaches the default branch through a pull request with every conversation resolved, and
  the ruleset refuses force pushes and deletion
  ([ADR-0005](decisions/project-template/0005-the-default-branch-accepts-changes-only-through-pull-requests.md),
  [ADR-0014](decisions/project-template/0014-every-pull-request-discussion-is-remediated-and-replied-to-before-it-merges.md)).
  NCode Review reviews each pull request and approves a clean one, and a maintainer merges it once CI passes: as of
  2026-12-10 the `Protect main` ruleset has a merge queue that merges one pull request at a time, and its required
  checks, reported by GitHub Actions, run on each pull request in the queue, as
  [ADR-0904](decisions/project-template/0904-a-public-repository-merges-through-a-merge-queue-and-a-high-churn-file-takes-the-paved-path.md)
  says.
- **Dependencies:** pinned, and moved by reviewed updates
  ([ADR-0008](decisions/project-template/0008-external-inputs-are-pinned-and-kept-current.md)) that wait three days for
  a new version ([ADR-0009](decisions/project-template/0009-new-dependency-versions-wait-a-cooldown.md)). Dependabot
  proposes the updates of the actions and of the dev container's image and Features, and `pin-watch` names the Lucide
  and Fontsource releases. `.github/workflows/dependency-review.yml` fails a pull request that adds a dependency with
  a known vulnerability of moderate severity or above
  ([ADR-0064](decisions/project-template/0064-the-merge-gate-keeps-defects-off-the-default-branch-and-is-held-to-that-all-the-time.md)).
- **Response:** [SECURITY.md](../SECURITY.md) defines private reporting, coordinated disclosure and credit, and how to
  verify a release.

## Security Reviews

[//]: # "Maintainers: record each security review, newest first: its date, who did it, what it covered (the security
requirements and the trust boundary above) and what it found. The OpenSSF Best Practices gold level asks for one in
the last five years."

None recorded yet.
