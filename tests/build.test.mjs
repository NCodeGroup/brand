// build.mjs and its check, run on a copy of the repository: the committed output is what the sources give, and the
// check catches an edited, missing or extra file, an edited or lost generated block and a font the lock does not pin,
// writes nothing, and a build repairs it. Nothing the build writes or removes leaves the repository. Each test that
// breaks something in the copy restores it, and after each test the copy must hold the repository's files and nothing
// else, so the tests do not depend on their order.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { after, afterEach, before, describe, test } from 'node:test';
import { tarGz } from '../lib/archive.mjs';
import { crc32, decodePng, truecolorPng } from '../lib/png.mjs';
import { ROOT, copyRepository, runNode } from './helpers.mjs';

/** Every folder and file below a root, but .git and node_modules, with each file's SHA-256 and each link's target. */
function snapshot(root) {
  const out = {};
  const visit = (path) => {
    const full = join(root, path);
    const stat = lstatSync(full);
    if (stat.isSymbolicLink()) out[path] = `a link to ${readlinkSync(full)}`;
    else if (stat.isFile()) out[path] = createHash('sha256').update(readFileSync(full)).digest('hex');
    else if (stat.isDirectory()) {
      if (path) out[`${path}/`] = 'a folder';
      for (const name of readdirSync(full).sort()) {
        if (!path && (name === '.git' || name === 'node_modules')) continue;
        visit(path ? `${path}/${name}` : name);
      }
    }
  };
  visit('');
  return out;
}

describe('build.mjs', () => {
  let repo;
  let pristine;
  before(() => {
    repo = copyRepository();
    pristine = snapshot(ROOT);
  });
  after(() => repo.remove());
  afterEach(() => assert.deepEqual(snapshot(repo.dir), pristine, 'the copy holds the repository\'s files and nothing else'));

  const check = () => runNode(repo.dir, ['build.mjs', '--check']);
  const build = () => runNode(repo.dir, ['build.mjs']);
  const path = (name) => join(repo.dir, name);
  /** Puts a file or folder of the copy back as the repository has it. */
  const restore = (name) => {
    rmSync(path(name), { recursive: true, force: true });
    cpSync(join(ROOT, name), path(name), { recursive: true });
  };

  test('the check passes on the committed files: every one is what the sources give', () => {
    const result = check();
    assert.equal(result.code, 0, result.output);
    assert.match(result.output, /No file would change\./);
  });

  // What a person could do to the generated files: edit one and a generated block, remove one and add one.
  const edited = 'tokens/tokens.css';
  const removed = 'logo/ncode/tile/ncode-tile-dark-256.png';
  const extra = 'css/extra.css';
  const guide = 'guidelines/02-color.md';
  /** Does all of it to the copy, and returns the two edited texts. */
  const spoil = () => {
    const change = (name, from, to) => {
      const text = readFileSync(path(name), 'utf8');
      const next = text.replace(from, to);
      assert.notEqual(next, text, `${name} holds ${from}`);
      writeFileSync(path(name), next);
      return next;
    };
    const editedText = change(edited, '--nc-color-page: light-dark(', '--nc-color-page: light-dark( ');
    rmSync(path(removed));
    writeFileSync(path(extra), '/* not generated */\n');
    const guideText = change(guide, '| Blue | Brand |', '| Blue | Brand, edited |');
    return { editedText, guideText };
  };
  /**
   * Undoes spoil(), and what a build that repairs it writes: it draws the removed tile with its own encoder, so the
   * tile and manifest.json can differ in bytes from the committed ones.
   */
  const unspoil = () => {
    for (const name of [edited, removed, guide, 'manifest.json']) restore(name);
    rmSync(path(extra), { force: true });
  };

  test('the check fails on edited, missing and extra files and on an edited block, names each, and writes nothing', () => {
    try {
      const { editedText, guideText } = spoil();
      const result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /^tokens\/tokens\.css {2}would change$/m);
      assert.match(result.output, /^logo\/ncode\/tile\/ncode-tile-dark-256\.png {2}missing$/m);
      assert.match(result.output, /^css\/extra\.css {2}would be removed/m);
      assert.match(result.output, /^guidelines\/02-color\.md {2}would change$/m);
      assert.match(result.output, /^manifest\.json {2}would change$/m);
      assert.equal(readFileSync(path(edited), 'utf8'), editedText);
      assert.equal(readFileSync(path(guide), 'utf8'), guideText);
      assert.ok(!existsSync(path(removed)));
      assert.ok(existsSync(path(extra)));
    } finally {
      unspoil();
    }
  });

  test('a build repairs all of it, and the check passes again', () => {
    try {
      spoil();
      const result = build();
      assert.equal(result.code, 0, result.output);
      assert.match(result.output, /^tokens\/tokens\.css {2}written$/m);
      assert.match(result.output, /^guidelines\/02-color\.md {2}written$/m);
      assert.ok(existsSync(path(removed)));
      assert.ok(!existsSync(path(extra)));
      const again = check();
      assert.equal(again.code, 0, again.output);
    } finally {
      unspoil();
    }
  });

  test('--archive writes brand-<version>.tar.gz of manifest.json and every file it lists once the check passes, and no archive when it fails', () => {
    // The folder is outside the copy, so the snapshot after each test holds.
    const out = mkdtempSync(join(tmpdir(), 'ncode-brand-archive-'));
    try {
      const { version, files } = JSON.parse(readFileSync(path('manifest.json'), 'utf8'));
      const archive = join(out, `brand-${version}.tar.gz`);
      let result = runNode(repo.dir, ['build.mjs', '--archive', out]);
      assert.equal(result.code, 0, result.output);
      const entries = ['manifest.json', ...Object.keys(files)].map((name) => [name, readFileSync(path(name))]);
      assert.deepEqual(readFileSync(archive), tarGz(entries));
      rmSync(archive);
      try {
        writeFileSync(path('tokens/tokens.css'), '/* edited */\n');
        result = runNode(repo.dir, ['build.mjs', '--archive', out]);
        assert.equal(result.code, 1, result.output);
        assert.match(result.output, /^tokens\/tokens\.css {2}would change$/m);
        assert.ok(!existsSync(archive));
      } finally {
        restore('tokens/tokens.css');
      }
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });

  test('a block build.mjs writes that is in no file, or twice in one, stops the check, naming the block', () => {
    const guide = 'guidelines/02-color.md';
    const text = readFileSync(path(guide), 'utf8');
    const open = '<!-- generated:ramps -->\n';
    const close = '<!-- /generated:ramps -->\n';
    try {
      writeFileSync(path(guide), text.replace(open, '').replace(close, ''));
      let result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /no generated block "ramps" in a file of guidelines\/: build\.mjs writes it/);
      // Without its opening marker a block is not found either; without its closing one it cannot be filled.
      writeFileSync(path(guide), text.replace(open, ''));
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /no generated block "ramps" in a file of guidelines\//);
      writeFileSync(path(guide), `${text}\n${open}${close}`);
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /guidelines\/02-color\.md holds the generated block "ramps" twice/);
    } finally {
      writeFileSync(path(guide), text);
    }
  });

  test('a font the lock does not pin, a pinned one that is missing and one that is not the pinned file stop the build', () => {
    const extra = path('src/fonts/extra-latin.woff2');
    const pinned = path('src/fonts/martian-mono-latin-wdth-normal.woff2');
    const bytes = readFileSync(pinned);
    try {
      writeFileSync(extra, 'a font no lock pins');
      let result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/fonts has files fonts\.lock\.json does not pin: extra-latin\.woff2/);
      rmSync(extra);
      rmSync(pinned);
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/fonts\/martian-mono-latin-wdth-normal\.woff2 is missing: fonts\.lock\.json names it/);
      const changed = Buffer.from(bytes);
      changed[changed.length - 1] ^= 0xff;
      writeFileSync(pinned, changed);
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/fonts\/martian-mono-latin-wdth-normal\.woff2 is not the file fonts\.lock\.json pins/);
    } finally {
      rmSync(extra, { force: true });
      writeFileSync(pinned, bytes);
    }
  });

  test('a Lucide icon the lock does not pin, a missing pinned one and a changed pinned one stop the build', () => {
    const extra = path('src/icons/lucide/extra.svg');
    const pinned = path('src/icons/lucide/minus.svg');
    const bytes = readFileSync(pinned);
    try {
      writeFileSync(extra, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>\n');
      let result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/icons\/lucide has files lucide\.lock\.json does not pin: extra\.svg/);
      rmSync(extra);
      rmSync(pinned);
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/icons\/lucide\/minus\.svg is missing: lucide\.lock\.json names it/);
      const changed = Buffer.from(bytes);
      changed[changed.length - 1] ^= 0xff;
      writeFileSync(pinned, changed);
      result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /src\/icons\/lucide\/minus\.svg is not the file lucide\.lock\.json pins/);
    } finally {
      rmSync(extra, { force: true });
      writeFileSync(pinned, bytes);
    }
  });

  test('every url() in the stylesheets names a file the release carries beside them', () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));
    const named = [];
    for (const sheet of ['css/base.css', 'css/fonts.css', 'css/reference.css', 'css/starlight.css']) {
      const css = readFileSync(join(ROOT, sheet), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) named.push(join(dirname(sheet), m[1]).split('\\').join('/'));
    }
    assert.ok(named.some((file) => file.startsWith('fonts/')) && named.some((file) => file.startsWith('brace/')));
    assert.deepEqual(named.filter((file) => !(file in manifest.files) || !existsSync(join(ROOT, file))), []);
  });

  test('a font name that leaves src/fonts, or a symbolic link where the build writes, stops it before it writes', (t) => {
    const lock = 'src/fonts/fonts.lock.json';
    const lockText = readFileSync(path(lock), 'utf8');
    const outside = `${repo.dir}-outside`;
    const escaped = `${basename(repo.dir)}-escape.woff2`;
    mkdirSync(outside, { recursive: true });
    const victim = join(outside, 'report.docx');
    writeFileSync(victim, 'not the build\'s to remove\n');
    try {
      // src/fonts/../../<name> is a file of the copy, pinned by its true hash; fonts/../../<name> is outside the copy.
      writeFileSync(path(escaped), 'bytes');
      const parsed = JSON.parse(lockText);
      Object.values(parsed.families)[0].files[`../../${escaped}`] = { sha256: createHash('sha256').update('bytes').digest('hex') };
      writeFileSync(path(lock), JSON.stringify(parsed));
      let result = build();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /fonts\.lock\.json names "\.\.\/\.\.\/[^"]+-escape\.woff2", which is not the name of a file in src\/fonts/);
      assert.ok(!existsSync(join(dirname(repo.dir), escaped)));
      writeFileSync(path(lock), lockText);

      // A generated folder that is a link, or a link inside one, would take a write or a removal outside the copy.
      try {
        rmSync(path('mui'), { recursive: true });
        symlinkSync(outside, path('mui'), 'junction');
      } catch (error) {
        if (error.code === 'EPERM') return t.skip('this system makes no symbolic link without privileges');
        throw error;
      }
      result = build();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /mui is a symbolic link: build\.mjs writes and removes only real files inside the repository/);
      assert.ok(existsSync(victim));
      assert.ok(!existsSync(join(outside, 'instrument.json')));
      restore('mui');
      symlinkSync(outside, path('logo/ncode/badge/linked'), 'junction');
      result = build();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /logo\/ncode\/badge\/linked is a symbolic link/);
      assert.ok(existsSync(victim));
    } finally {
      writeFileSync(path(lock), lockText);
      rmSync(path(escaped), { force: true });
      rmSync(join(dirname(repo.dir), escaped), { force: true });
      rmSync(path('logo/ncode/badge/linked'), { force: true });
      restore('mui');
      rmSync(outside, { recursive: true, force: true });
    }
  });

  test("the guide's pages: an edited, missing or extra page fails the check, a build repairs it, and the manifest lists none", () => {
    try {
      const page = path('guide/01-marks.html');
      writeFileSync(page, `${readFileSync(page, 'utf8')}<!-- edited -->\n`);
      writeFileSync(path('guide/extra.html'), '<!-- not generated -->\n');
      rmSync(path('index.html'));
      const result = check();
      assert.equal(result.code, 1, result.output);
      assert.match(result.output, /^guide\/01-marks\.html {2}would change$/m);
      assert.match(result.output, /^guide\/extra\.html {2}would be removed/m);
      assert.match(result.output, /^index\.html {2}missing$/m);
      const built = build();
      assert.equal(built.code, 0, built.output);
      const again = check();
      assert.equal(again.code, 0, again.output);
      const { files } = JSON.parse(readFileSync(path('manifest.json'), 'utf8'));
      assert.deepEqual(Object.keys(files).filter((name) => name.startsWith('guide/') || name === 'index.html'), []);
    } finally {
      restore('guide');
      restore('index.html');
    }
  });

  test('a symbolic link at a page of guidelines/ or specimens/, or at manifest.json or index.html, stops the build before it writes', (t) => {
    const outside = `${repo.dir}-links`;
    mkdirSync(outside, { recursive: true });
    /** The text with one generated block emptied, which a build would fill again. */
    const emptied = (text, name) => {
      const next = text.replace(new RegExp(`(generated:${name}\\b.*\\n)[\\s\\S]*?(.*/generated:${name}\\b)`), '$1$2');
      assert.notEqual(next, text, `the block "${name}"`);
      return next;
    };
    const linked = [
      ['guidelines/02-color.md', (text) => emptied(text, 'ramps')],
      ['specimens/foundations.css', (text) => emptied(text, 'swatches')],
      ['manifest.json', () => '{}\n'],
      ['index.html', () => 'stale\n'],
    ];
    try {
      for (const [name, stale] of linked) {
        // A stale copy of the file outside the repository: a build that followed the link would write over it.
        const target = join(outside, basename(name));
        const text = stale(readFileSync(path(name), 'utf8'));
        writeFileSync(target, text);
        rmSync(path(name));
        try {
          symlinkSync(target, path(name));
        } catch (error) {
          if (error.code === 'EPERM') return t.skip('this system makes no symbolic link to a file without privileges');
          throw error;
        }
        const result = build();
        assert.equal(result.code, 1, result.output);
        assert.match(result.output, new RegExp(`^build\\.mjs: ${name.replaceAll('.', '\\.')} is a symbolic link: build\\.mjs writes and removes only real files inside the repository$`, 'm'));
        assert.equal(readFileSync(target, 'utf8'), text, `${name}'s target`);
        restore(name);
      }
    } finally {
      for (const [name] of linked) restore(name);
      rmSync(outside, { recursive: true, force: true });
    }
  });

  test('a PNG another encoder wrote is kept while it holds the same pixels, and rewritten once one pixel differs', () => {
    const kept = 'logo/ncode/nuget/ncode-nuget-tile-blue.png';
    const changed = 'logo/ncode/nuget/ncode-nuget-tile-dark.png';
    try {
      // The same image with an ancillary chunk before IEND: other bytes, the same pixels.
      const bytes = readFileSync(path(kept));
      const iend = bytes.length - 12;
      const text = Buffer.from('tEXtComment\0kept', 'latin1');
      const chunk = Buffer.alloc(12 + text.length - 4);
      chunk.writeUInt32BE(text.length - 4, 0);
      text.copy(chunk, 4);
      chunk.writeUInt32BE(crc32(text), 4 + text.length);
      writeFileSync(path(kept), Buffer.concat([bytes.subarray(0, iend), chunk, bytes.subarray(iend)]));
      // Another tile with one bit of the pixel at its center flipped, written by another encoder.
      const image = decodePng(readFileSync(path(changed)));
      image.data[(64 * image.width + 64) * 4] ^= 1;
      writeFileSync(path(changed), truecolorPng(image, true));

      const result = check();
      assert.equal(result.code, 1, result.output);
      assert.doesNotMatch(result.output, /ncode-nuget-tile-blue\.png/);
      assert.match(result.output, /^logo\/ncode\/nuget\/ncode-nuget-tile-dark\.png {2}would change$/m);
      assert.match(result.output, /^manifest\.json {2}would change$/m, 'the manifest hashes the bytes that stay');
    } finally {
      restore(kept);
      restore(changed);
    }
  });
});
