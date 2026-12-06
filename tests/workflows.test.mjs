// The workflows' PowerShell steps parse: a step of publish.yml runs only when a release is published, so CI
// parses them all.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { SITE_FOLDERS } from '../lib/guide.mjs';
import { ROOT, read } from './helpers.mjs';

// Reads the JSON blocks `{ file, line, script }` on stdin and prints one `file:line: message` per parse error.
const PARSE = `
foreach ($block in [Console]::In.ReadToEnd() | ConvertFrom-Json) {
  $tokens = $null; $errors = $null
  [void][System.Management.Automation.Language.Parser]::ParseInput($block.script, [ref]$tokens, [ref]$errors)
  foreach ($e in $errors) { "$($block.file):$($block.line + $e.Extent.StartLineNumber - 1): $($e.Message)" }
}`;

/**
 * Parses each `{ file, line, script }` block with PowerShell's own parser, run through `pwsh`, and returns one
 * `file:line: message` string per parse error; `line` is the line the script starts on in `file`.
 */
function parseErrors(blocks) {
  const result = spawnSync(
    'pwsh',
    ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(PARSE, 'utf16le').toString('base64')],
    { input: JSON.stringify(blocks), encoding: 'utf8' },
  );
  assert.ifError(result.error, 'pwsh (PowerShell 7) must be installed to parse the workflows');
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.split(/\r?\n/).filter(Boolean);
}

/**
 * Reads the `run:` steps of a workflow file: the subset of YAML these workflows use, line by line with an
 * indentation stack. Returns one `{ line, shell, script }` per step with a `run:` key, in file order; `line` is the
 * 1-based line the script starts on and `shell` the step's own, its job's or the workflow's default, else `bash`.
 * A `run:` written as a folded `>` scalar throws, so an unsupported form fails instead of being skipped.
 */
function runSteps(text) {
  const lines = text.split(/\r?\n/);
  const parents = [];
  const found = [];
  let workflowShell;
  const jobShells = {};
  let step;
  for (let i = 0; i < lines.length; i += 1) {
    let content = lines[i].trimEnd();
    if (content.trim() === '' || content.trim().startsWith('#')) {
      continue;
    }
    let indent = content.length - content.trimStart().length;
    content = content.trimStart();
    while (parents.length > 0 && parents[parents.length - 1].indent >= indent) {
      parents.pop();
    }
    if (content.startsWith('- ')) {
      parents.push({ indent, key: '-' });
      if (parents.map((parent) => parent.key).join('.') === `jobs.${parents[1]?.key}.steps.-`) {
        step = { job: parents[1].key };
        found.push(step);
      }
      content = content.slice(2);
      indent += 2;
    }
    const match = /^([\w-]+):(?:\s+(.*))?$/.exec(content);
    if (!match) {
      continue;
    }
    const key = match[1];
    const raw = (match[2] ?? '').trim();
    const keyLine = i + 1;
    const path = [...parents.map((parent) => parent.key), key];
    let value = raw;
    let valueLine = keyLine;
    if (/^[|>][-+]?$/.test(raw)) {
      if (raw.startsWith('>') && key === 'run') {
        throw new Error(`line ${keyLine}: write a run script as a | block`);
      }
      const body = [];
      while (i + 1 < lines.length) {
        const next = lines[i + 1];
        if (next.trim() !== '' && next.length - next.trimStart().length <= indent) {
          break;
        }
        body.push(next);
        i += 1;
      }
      while (body.length > 0 && body[body.length - 1].trim() === '') {
        body.pop();
      }
      const smallest = Math.min(
        ...body.filter((row) => row.trim() !== '').map((row) => row.length - row.trimStart().length),
      );
      value = body.map((row) => (row.trim() === '' ? '' : row.slice(smallest))).join('\n');
      valueLine = keyLine + 1;
    } else {
      value = raw.replace(/\s+#.*$/, '');
      const quoted = /^(['"])(.*)\1$/.exec(value);
      if (quoted) {
        value = quoted[2];
      }
      if (value === '') {
        parents.push({ indent, key });
        continue;
      }
    }
    const route = path.join('.');
    if (route === 'defaults.run.shell') {
      workflowShell = value;
    } else if (path[0] === 'jobs' && route === `jobs.${path[1]}.defaults.run.shell`) {
      jobShells[path[1]] = value;
    } else if (step && route === `jobs.${step.job}.steps.-.shell`) {
      step.shell = value;
    } else if (step && route === `jobs.${step.job}.steps.-.run`) {
      step.script = value;
      step.line = valueLine;
    }
  }
  return found
    .filter((entry) => entry.script !== undefined)
    .map((entry) => ({
      line: entry.line,
      shell: entry.shell ?? jobShells[entry.job] ?? workflowShell ?? 'bash',
      script: entry.script,
    }));
}

test('runSteps reads each run step\'s script, the line it starts on and its shell', () => {
  const sample = `defaults:
  run:
    shell: bash
jobs:
  one:
    defaults:
      run:
        shell: pwsh
    steps:
      # a comment
      - name: Block
        run: |
          $a = 1

          "$a"
      - run: pnpm install --frozen-lockfile
      - name: Bash here
        shell: bash
        run: echo "\${{ github.ref }}"
  two:
    steps:
      - uses: actions/checkout@v1
        with:
          ref: main
      - run: 'echo two'
`;
  assert.deepEqual(runSteps(sample), [
    { line: 13, shell: 'pwsh', script: '$a = 1\n\n"$a"' },
    { line: 16, shell: 'pwsh', script: 'pnpm install --frozen-lockfile' },
    { line: 19, shell: 'bash', script: 'echo "${{ github.ref }}"' },
    { line: 25, shell: 'bash', script: 'echo two' },
  ]);
});

test('runSteps refuses a run script written as a folded scalar', () => {
  assert.throws(
    () => runSteps('jobs:\n  a:\n    steps:\n      - run: >\n          echo\n'),
    /line 4: write a run script as a \| block/,
  );
});

test('parseErrors names the file and line of a script PowerShell can\'t parse', () => {
  assert.deepEqual(parseErrors([{ file: 'x.yml', line: 10, script: 'ok\n"$LASTEXITCODE: x"' }]), [
    'x.yml:11: Variable reference is not valid. \':\' was not followed by a valid variable name character. '
      + 'Consider using ${} to delimit the name.',
  ]);
});

test('every PowerShell step of the workflows parses', () => {
  const blocks = [];
  const names = readdirSync(join(ROOT, '.github/workflows')).filter((name) => /\.ya?ml$/.test(name)).sort();
  for (const name of names) {
    const file = `.github/workflows/${name}`;
    for (const { line, shell, script } of runSteps(read(file))) {
      if (shell === 'pwsh' || shell === 'powershell') {
        blocks.push({ file, line, script: script.replace(/\$\{\{[\s\S]*?\}\}/g, 'EXPRESSION') });
      }
    }
  }
  assert.ok(
    blocks.some(
      (block) =>
        block.file === '.github/workflows/publish.yml' && block.script.includes('node build.mjs --archive dist'),
    ),
    'the Pack step of publish.yml must be among the parsed steps',
  );
  const errors = parseErrors(blocks);
  assert.deepEqual(errors, [], errors.join('\n'));
});

// A stand-in for gh: it prints each call as `gh: <arguments>`, answers the jobs read with the ids in JOBS, or fails
// it when JOBS is `fail`, and answers the tags read with one release tag and one other tag.
const GH_STAND_IN = `
function gh {
  $line = $args -join ' '
  [Console]::Out.WriteLine("gh: $line")
  $global:LASTEXITCODE = 0
  if ($line -like '*/jobs*' -and $env:JOBS -eq 'fail') { $global:LASTEXITCODE = 1; return }
  if ($line -like '*/jobs*') { return @($env:JOBS -split ',' | Where-Object { $_ }) }
  if ($line -like '*/tags*') { return @('v0.5.0', 'not-a-release') }
}
`;

/**
 * Runs the dispatch step of publish-dispatch.yml with the gh stand-in, after a tagging run started by `event` whose
 * jobs read answers `jobs`, and returns its exit status and the gh calls it made, each without its `gh: ` prefix.
 */
function dispatchRun(event, jobs) {
  const step = runSteps(read('.github/workflows/publish-dispatch.yml')).find((entry) =>
    entry.script.includes('gh workflow run publish.yml'),
  );
  assert.ok(step, 'publish-dispatch.yml must have a step that runs gh workflow run publish.yml');
  const script = Buffer.from(GH_STAND_IN + step.script, 'utf16le').toString('base64');
  const result = spawnSync(
    'pwsh',
    ['-NoProfile', '-NonInteractive', '-EncodedCommand', script],
    {
      encoding: 'utf8',
      env: { ...process.env, EVENT: event, RUN_ID: '7', GH_REPO: 'o/r', HEAD_SHA: 'abc', JOBS: jobs },
    },
  );
  assert.ifError(result.error, 'pwsh (PowerShell 7) must be installed to run the dispatch step');
  const calls = result.stdout.split(/\r?\n/).filter((row) => row.startsWith('gh: ')).map((row) => row.slice(4));
  return { status: result.status, calls };
}

test('publish-dispatch.yml follows a run no push started only when its Tag and publish job ran', () => {
  const start = 'workflow run publish.yml --ref v0.5.0 --field tag=v0.5.0';

  const tagged = dispatchRun('schedule', '42');
  assert.equal(tagged.status, 0, tagged.calls.join('\n'));
  const jobs = 'api --paginate repos/o/r/actions/runs/7/jobs';
  assert.ok(tagged.calls.some((call) => call.startsWith(jobs)), tagged.calls.join('\n'));
  assert.ok(tagged.calls.includes(start), tagged.calls.join('\n'));

  const untagged = dispatchRun('schedule', '');
  assert.equal(untagged.status, 0, untagged.calls.join('\n'));
  assert.ok(!untagged.calls.some((call) => call.startsWith('workflow run')), untagged.calls.join('\n'));

  const failed = dispatchRun('workflow_dispatch', 'fail');
  assert.notEqual(failed.status, 0, failed.calls.join('\n'));
  assert.ok(!failed.calls.some((call) => call.startsWith('workflow run')), failed.calls.join('\n'));

  const pushed = dispatchRun('push', 'fail');
  assert.equal(pushed.status, 0, pushed.calls.join('\n'));
  assert.ok(!pushed.calls.some((call) => call.includes('/jobs')), pushed.calls.join('\n'));
  assert.ok(pushed.calls.includes(start), pushed.calls.join('\n'));
});

test('pages.yml pins every action, writes only from its deploy job, and copies the folders the site serves', () => {
  const text = read('.github/workflows/pages.yml');
  const uses = [...text.matchAll(/\buses:\s*(\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length > 0, 'pages.yml must use actions');
  for (const value of uses) {
    assert.match(value, /^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/, `${value} must be pinned by its commit SHA`);
  }
  assert.match(text, /^permissions:\n  contents: read\n/m);
  const writes = [...text.matchAll(/^\s+([\w-]+): write$/gm)].map((match) => match[1]).sort();
  assert.deepEqual(writes, ['id-token', 'pages']);
  assert.ok(text.includes('pnpm run check'), 'pages.yml must run pnpm run check');
  const list = /foreach \(\$folder in ([^)]*)\)/.exec(text);
  assert.ok(list, 'pages.yml must copy the site folders with a foreach ($folder in ...) loop');
  const folders = [...list[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(folders, SITE_FOLDERS);
});
