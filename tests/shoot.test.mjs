// tools/shoot.mjs takes the screenshots the design is checked with. It needs Playwright, which the tests never do, so
// they run a copy of the tools in a temporary folder that holds a stand-in for it, which require() finds first.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT, runNode } from './helpers.mjs';

// It prints the options the browser is launched with, and ends the tool there.
const PLAYWRIGHT = `const { writeSync } = require('node:fs');
exports.chromium = {
  launch(options = {}) {
    writeSync(1, 'launch ' + JSON.stringify(options) + '\\n');
    process.exit(0);
  },
};
`;

test('the screenshots are taken with partial raster off', () => {
  const root = mkdtempSync(join(tmpdir(), 'ncode-brand-shoot-'));
  try {
    for (const name of ['browser.mjs', 'serve.mjs', 'shoot.mjs']) cpSync(join(ROOT, 'tools', name), join(root, 'tools', name));
    mkdirSync(join(root, 'guide')); // the tool lists the guide's pages before it launches
    const playwright = join(root, 'node_modules', 'playwright');
    mkdirSync(playwright, { recursive: true });
    writeFileSync(join(playwright, 'package.json'), '{ "name": "playwright", "type": "commonjs", "main": "index.js" }\n');
    writeFileSync(join(playwright, 'index.js'), PLAYWRIGHT);
    const { code, output } = runNode(root, ['tools/shoot.mjs', '--out=shots'], {}, 30_000);
    assert.equal(code, 0, output);
    const { args = [] } = JSON.parse(output.match(/^launch (.*)$/m)[1]);
    assert.ok(args.includes('--disable-partial-raster'), 'Chromium is launched with partial raster on');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
