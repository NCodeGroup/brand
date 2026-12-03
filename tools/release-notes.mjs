// Writes a release's notes from CHANGELOG.md: the lines of the `## [<version>]` section, else those of
// `## [Unreleased]` with the entry files in `changelog.d/`, each `*.md` there but README.md, by file name, merged under
// one heading per group in Keep a Changelog order (the template's ADR-0081). A section ends at the next `## ` heading
// or the link reference definitions. Empty or missing notes fail.
// .github/workflows/publish.yml runs it in the pack job, and the release carries the notes.
//   node tools/release-notes.mjs <version> <output file>      for example: node tools/release-notes.mjs 0.9.0 dist/release-notes.md
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GROUPS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];

/** Trims the blank lines at either end of `lines`. */
function trimBlank(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && !lines[start].trim()) start += 1;
  while (end > start && !lines[end - 1].trim()) end -= 1;
  return lines.slice(start, end);
}

/**
 * The lines of `text` before its first `### ` heading, and each heading's lines, in the order they appear. A line
 * inside a fenced code block is never a heading: a run of three or more backticks or tildes opens the fence, and only a
 * bare run of the same character, at least as long, closes it; an unclosed fence runs to the end of the text.
 */
function groupsOf(text) {
  const lead = [];
  const groups = new Map();
  let current = lead;
  let fence = null;
  for (const line of text.split(/\r?\n/)) {
    if (fence) {
      const close = /^\s*(`{3,}|~{3,})\s*$/.exec(line);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
      current.push(line);
      continue;
    }
    const open = /^\s*(`{3,}|~{3,})/.exec(line);
    if (open) {
      fence = open[1];
      current.push(line);
      continue;
    }
    const heading = /^### (.+?)\s*$/.exec(line);
    if (heading) {
      if (!groups.has(heading[1])) groups.set(heading[1], []);
      current = groups.get(heading[1]);
    } else {
      current.push(line);
    }
  }
  return { lead, groups };
}

/** `[Unreleased]`'s body and each entry file, merged under one heading per group in Keep a Changelog order. */
function mergeEntries(body, entryFiles) {
  const sources = [body, ...entryFiles].map(groupsOf);
  const headings = [...GROUPS];
  for (const { groups } of sources) {
    for (const heading of groups.keys()) if (!headings.includes(heading)) headings.push(heading);
  }
  const parts = [];
  const lead = sources.flatMap(({ lead: lines }) => trimBlank(lines));
  if (lead.length) parts.push(lead.join('\n'));
  for (const heading of headings) {
    const entries = sources.flatMap(({ groups }) => trimBlank(groups.get(heading) ?? []));
    if (entries.length) parts.push(`### ${heading}\n\n${entries.join('\n')}`);
  }
  return parts.join('\n\n');
}

/**
 * The notes of `version` (without `v`) in `changelog`: its section, or else `[Unreleased]` merged with `entryFiles`,
 * the contents of the `changelog.d/` entry files in order.
 */
export function releaseNotes(changelog, version, entryFiles = []) {
  const lines = changelog.split(/\r?\n/);
  let start = lines.findIndex((line) => line.startsWith(`## [${version}]`));
  const unreleased = start < 0;
  if (unreleased) start = lines.findIndex((line) => line.startsWith('## [Unreleased]'));
  if (start < 0) throw new Error(`CHANGELOG.md has no section for ${version} and no [Unreleased] section.`);
  const body = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ') || /^\[[^\]]+\]:\s/.test(line)) break;
    body.push(line);
  }
  const text = body.join('\n');
  const notes = (unreleased && entryFiles.length ? mergeEntries(text, entryFiles) : text).trim();
  if (!notes) throw new Error(`The CHANGELOG.md section for ${version} is empty.`);
  return notes;
}

/** The contents of each `*.md` in `<root>/changelog.d/` but README.md, by file name, or none without the folder. */
export function readEntryFiles(root) {
  const folder = join(root, 'changelog.d');
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith('.md') && name !== 'README.md')
    .sort()
    .map((name) => readFileSync(join(folder, name), 'utf8'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
    const entryFiles = readEntryFiles(fileURLToPath(new URL('..', import.meta.url)));
    writeFileSync(process.argv[3], `${releaseNotes(changelog, process.argv[2], entryFiles)}\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}
