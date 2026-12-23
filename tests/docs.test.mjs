// The guide and the specimens: every relative link and image resolves, every custom property and class the guide names
// exists, and each specimen's icons, styles and scripts resolve inside the repository, with no request to another origin.
// A reference specimen writes only the classes of the stylesheets it loads.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { META_CSP } from '../lib/guide.mjs';
import { ROOT, read, readJson } from './helpers.mjs';

const markdown = [
  'README.md', 'CONTRIBUTING.md', 'TRADEMARKS.md', 'AGENTS.md', 'CHANGELOG.md', 'docs/README.md',
  'GOVERNANCE.md', 'ROADMAP.md', 'docs/architecture.md', 'docs/assurance-case.md', 'logo/README.md',
  'src/logo/README.md', 'src/logo/kit.md', 'specimens/README.md',
  ...readdirSync(join(ROOT, 'guidelines')).map((n) => `guidelines/${n}`),
  ...readdirSync(join(ROOT, 'docs/decisions')).filter((n) => /^1\d{3}-.*\.md$/.test(n)).map((n) => `docs/decisions/${n}`),
];

/** Relative targets of Markdown links and images, and of src and href attributes, without anchors or code samples. */
function targets(markdownText) {
  const text = markdownText.replace(/^```[\s\S]*?^```/gm, '');
  const out = [];
  for (const m of text.matchAll(/!?\[[^\]]*\]\(([^)\s]+)\)/g)) out.push(m[1]);
  for (const m of text.matchAll(/(?:src|href|srcset)="([^"]+)"/g)) out.push(m[1]);
  return out.filter((t) => !/^(https?:|mailto:|#|\/)/.test(t)).map((t) => t.split('#')[0]).filter(Boolean);
}

describe('links', () => {
  for (const file of markdown) {
    test(`${file}: every relative link and image resolves`, () => {
      const missing = targets(read(file)).filter((t) => !existsSync(join(ROOT, dirname(file), decodeURIComponent(t))));
      assert.deepEqual(missing, []);
    });
  }
});

describe('names in the guide', () => {
  const base = `${read('css/base.css')}${read('css/reference.css')}`;
  const declared = new Set([...`${read('tokens/tokens.css')}${base}`.matchAll(/(--nc-[\w-]+):/g)].map((m) => m[1]));
  // A decision record keeps the names of its day: it may name a token that 1027 lists as going, which no file declares.
  const record = read('docs/decisions/1027-the-tokens-only-the-instrument-grammar-used-are-retired.md');
  const gone = record.slice(record.indexOf('These tokens go:'), record.indexOf('These tokens stay:'));
  const retired = new Set([...gone.matchAll(/`(--nc-[a-z0-9-]+)`/g)].map((m) => m[1]));

  test('every token 1027 lists as going is gone', () => {
    assert.equal(retired.size, 14);
    assert.deepEqual([...retired].filter((name) => declared.has(name)), []);
  });

  test('every custom property the guide names exists, and a decision record names one or a token that is gone', () => {
    const named = new Set();
    for (const file of markdown) {
      const add = (name) => {
        if (!(file.startsWith('docs/decisions/') && retired.has(name))) named.add(name);
      };
      for (const m of read(file).matchAll(/`(--nc-[a-z0-9-]+)`/g)) add(m[1]);
      for (const m of read(file).matchAll(/(--nc-[a-z0-9-]+)(?=[`,. ]|$)/gm)) if (!m[1].endsWith('-')) add(m[1]);
    }
    assert.ok(named.size > 20);
    assert.deepEqual([...named].filter((name) => !declared.has(name)), []);
  });

  test('every class the guide names is a class of css/base.css or css/reference.css, a modifier written short included', () => {
    const named = new Set();
    for (const file of markdown.filter((f) => f.startsWith('guidelines/'))) {
      for (const line of read(file).split('\n')) {
        // "`.alert--success`, `--warning`" names .alert--warning: a modifier alone takes the block of the class before it.
        let block = null;
        for (const [, name] of line.matchAll(/`(\.[a-z][\w-]*|--(?!nc-)[a-z][\w-]*)`/g)) {
          if (name.startsWith('.')) {
            named.add(name.slice(1));
            block = name.slice(1).split('--')[0];
          } else if (block) named.add(`${block}${name}`);
        }
      }
    }
    for (const name of named) if (existsSync(join(ROOT, `.${name}`))) named.delete(name); // a dotfile, such as .node-version
    assert.ok(named.size > 15);
    assert.deepEqual([...named].filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(base)), []);
  });

  test('the components guide names every class of css/reference.css, in its sections on an API reference page and its navigation', () => {
    const guide = read('guidelines/06-components.md');
    const section = guide.slice(guide.indexOf('## An API Reference Page'), guide.indexOf('## The Rest of the Kit'));
    assert.ok(section.length > 1000);
    const classes = new Set([...read('css/reference.css').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(ref[\w-]*)/g)].map((m) => m[1]));
    assert.ok(classes.size >= 15, `${classes.size} classes`);
    // As in the test above, a modifier written short, `--obsolete`, takes the block of the class before it.
    const named = new Set();
    for (const line of section.split('\n')) {
      let block = null;
      for (const [, name] of line.matchAll(/`(\.[a-z][\w-]*|--(?!nc-)[a-z][\w-]*)`/g)) {
        if (name.startsWith('.')) {
          named.add(name.slice(1));
          block = name.slice(1).split('--')[0];
        } else if (block) named.add(`${block}${name}`);
      }
    }
    assert.deepEqual([...classes].filter((name) => !named.has(name)), []);
  });

  test('no npm package or scope is named @ncode', () => {
    for (const file of [...markdown, 'package.json']) assert.doesNotMatch(read(file), /@ncode\//, file);
    assert.equal(readJson('package.json').name, '@ncodegroup/brand');
  });

  test('the vendoring example names the version package.json holds', () => {
    const named = [...read('guidelines/12-applying.md').matchAll(/\d+\.\d+\.\d+/g)].map((m) => m[0]);
    assert.deepEqual([...new Set(named)], [readJson('package.json').version]);
  });
});

describe('specimens', () => {
  const pages = readdirSync(join(ROOT, 'specimens')).filter((n) => n.endsWith('.html'));

  test('there are thirteen scenes', () => {
    assert.deepEqual(pages.sort(), ['consent', 'console', 'docs', 'foundations', 'hero', 'product', 'reference-extensions', 'reference-namespace', 'reference-navigation', 'reference', 'settings', 'signin', 'states'].map((n) => `${n}.html`));
  });

  for (const page of pages) {
    test(`${page}: every symbol it uses is in its sprite, and every file it loads exists, on this origin`, () => {
      const html = read(`specimens/${page}`);
      const symbols = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
      const used = [...html.matchAll(/<use href="#([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(used.filter((id) => !symbols.has(id)), []);
      const loads = [...html.matchAll(/<(?:link|script)[^>]*(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
      assert.ok(loads.length >= 4);
      assert.deepEqual(loads.filter((t) => /^[a-z]+:/i.test(t) || t.startsWith('//')), [], 'a request to another origin');
      assert.deepEqual(loads.filter((t) => !existsSync(join(ROOT, 'specimens', t.split('?')[0]))), []);
      assert.doesNotMatch(html, /\sstyle="/, 'an inline style, which the Content-Security-Policy refuses');
      assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="${META_CSP}">`), 'the policy, stated for a host that sends no header');
    });
  }

  // The previous page's link needs no rule of its own: it takes the first column of .pagenav, as in docs.html.
  const unstyled = new Set(['pagenav__link--prev']);
  for (const page of ['reference-namespace.html', 'reference.html', 'reference-extensions.html', 'reference-navigation.html']) {
    test(`${page}: every class it writes is a class of a stylesheet it loads`, () => {
      const html = read(`specimens/${page}`);
      const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
      assert.ok(sheets.includes('../css/reference.css'), `${page} loads no css/reference.css`);
      const css = sheets.map((href) => read(join('specimens', href))).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
      const classes = new Set([...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
      assert.ok(classes.size > 50, `${page}: ${classes.size} classes`);
      const defined = (name) => new RegExp(`\\.${name.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`).test(css);
      const missing = [...classes].filter((name) => !unstyled.has(name) && !defined(name));
      assert.deepEqual(missing, [], `${page} writes classes no stylesheet it loads defines`);
    });
  }

  test("the navigation specimen shows the tree, every kind, a name too long for the rail, the filter's three states, the scope and the breadcrumb", () => {
    const html = read('specimens/reference-navigation.html');
    const rail = html.slice(html.indexOf('<nav class="docs__nav"'), html.indexOf('<main'));
    const main = html.slice(html.indexOf('<main'));
    // The rail: the way back, the heading that names it, an empty filter, and a tree with one page being read.
    assert.match(rail, /<nav class="docs__nav" aria-labelledby="rail-title">/);
    assert.match(rail, /<a class="refscope__back" href="docs\.html">.*Guides and concepts<\/a>\s*<h2 class="refscope__title" id="rail-title">API reference<\/h2>/);
    assert.match(rail, /<details class="reftree__branch">/);
    assert.match(rail, /<details class="reftree__branch" open>/);
    assert.equal(rail.match(/aria-current="page"/g).length, 1);
    assert.match(rail, /<a class="reftree__link" href="reference-navigation\.html" aria-current="page">/);
    assert.ok(Math.max(...[...rail.matchAll(/class="reftree__label">([^<]+)</g)].map((m) => m[1].length)) >= 38);
    // Each kind has a drawing of its own, named by its word where no word stands beside it.
    const kinds = ['class', 'delegate', 'enum', 'extensions', 'interface', 'record', 'struct'];
    const glyphs = [...rail.matchAll(/<svg class="refglyph" role="img"><title>([a-z]+)<\/title><use href="#i-kind-([a-z]+)"\/><\/svg>/g)];
    assert.equal(glyphs.length, rail.match(/refglyph/g).length);
    for (const [, title, icon] of glyphs) assert.equal(title, icon);
    assert.deepEqual([...new Set(glyphs.map((m) => m[1]))].sort(), kinds);
    assert.deepEqual([...main.matchAll(/aria-hidden="true"><use href="#i-kind-([a-z]+)"\/><\/svg> \1<\/dt>/g)].map((m) => m[1]).sort(), kinds);
    // The filter: empty in the rail and in its card, with a match, and with none.
    const fields = [...html.matchAll(/<input class="reffilter__field"[^>]*>/g)].map((m) => /value="([^"]*)"/.exec(m[0])?.[1] ?? '');
    assert.deepEqual(fields, ['', '', 'segment', 'zeroize']);
    assert.equal(main.match(/<mark class="reftree__match">Segment<\/mark>/g).length, 2);
    assert.match(main, /role="status">2 types match “segment”\.<\/p>/);
    assert.match(main, /role="status">No type matches “zeroize”\. Clear the filter to see every type\.<\/p>/);
    // The breadcrumb opens the head: the package, the namespace, then the page itself, which is no link.
    assert.match(main, /<header class="docs__head">\s*<nav class="refpath" aria-label="Breadcrumb">/);
    assert.equal(main.match(/class="refpath__item"/g).length, 3);
    assert.match(main, /<li class="refpath__item"><span aria-current="page">SecretPool&lt;T&gt;<\/span><\/li>\s*<\/ol>\s*<\/nav>\s*<h1>/);
  });

  test("the {N} mark in a specimen's sprite is the kit's own drawing", () => {
    const outlines = readJson('logo/ncode/outlines.json');
    for (const page of pages) {
      const html = read(`specimens/${page}`);
      const mark = /<symbol id="logo-ncode-mark" viewBox="0 0 64 64"><path d="([^"]+)"/.exec(html);
      if (mark) assert.equal(mark[1], outlines.mark.d, page);
      const lockup = /<symbol id="logo-ncode" viewBox="0 0 212 64"><path d="([^"]+)"/.exec(html);
      if (lockup) assert.equal(lockup[1], outlines.lockup.d, page);
    }
  });

  test("the {id} mark in a specimen's sprite is the kit's own drawing", () => {
    const outlines = readJson('logo/identity/outlines.json');
    let matches = 0;
    for (const page of pages) {
      const html = read(`specimens/${page}`);
      const mark = /<symbol id="logo-identity-mark" viewBox="0 0 64 64"><path d="([^"]+)"/.exec(html);
      if (mark) {
        assert.equal(mark[1], outlines.mark.d, page);
        matches += 1;
      }
      const lockup = /<symbol id="logo-identity" viewBox="0 0 371 64"><path d="([^"]+)"/.exec(html);
      if (lockup) {
        assert.equal(lockup[1], outlines.lockup.d, page);
        matches += 1;
      }
    }
    assert.ok(matches >= 10, `${matches} sprites match`);
  });
});
