// Takes screenshots of the specimens in specimens/ and the guide's pages in guide/, served over HTTP under a strict Content-Security-Policy,
// default-src 'self'. It waits for the fonts, and fails when a page logs an error or a warning, a request fails, no
// web font loads, or a page scrolls sideways. On the documentation, API reference and landing specimens it also fails a
// part drawn with a shadow or moved, capitals other than "On this page", a listing or a declaration off
// --nc-color-code-surface and, at 1440 pixels, a frame whose navigation and index are not rails of 256 pixels at the
// window's edges with the text column midway between them, or no listing to measure, on every page but the namespace
// page, or one too narrow for a line of 95 characters (docs/decisions/1032, docs/decisions/1033). On the foundations,
// the console, a client's settings, the sign-in and consent pages, the states and the product page it fails a part
// drawn with a lip, a glint, an inset shade or a key that moves (docs/decisions/1022), so every specimen is held to the
// calm style. Run it by hand: it needs Playwright (tools/browser.mjs), and nothing else runs it.
//   node tools/shoot.mjs --out=<folder>                 every shot
//   node tools/shoot.mjs --out=<folder> console docs    only the shots of those scenes
// A name is <scene>-<theme>-<width>[-<suffix>]. "-full" is the whole page, taken by making the window as tall as the
// page so sticky parts sit where they belong. shots.json lists what was taken and every problem.
import { existsSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from './browser.mjs';
import { ROOT, serve } from './serve.mjs';

const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const SCENES = ['foundations', 'docs', 'reference-namespace', 'reference', 'reference-extensions', 'reference-navigation', 'hero', 'product', 'signin', 'consent', 'console', 'settings', 'states'];
const onPhone = ['foundations', 'docs', 'reference-namespace', 'reference', 'reference-extensions', 'reference-navigation', 'signin', 'consent', 'console', 'settings'];
// The pages that are read: the documentation, the API reference and the landing page, held to the calm style.
const CALM = ['docs', 'reference-namespace', 'reference', 'reference-extensions', 'reference-navigation', 'hero'];

/** The calm style's promises on a documentation, API reference or landing specimen (docs/decisions/1032), checked in the page. */
function calmProblems({ frame, scene }) {
  const out = [];
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${[...el.classList].map((c) => `.${c}`).join('')}`;
  const probe = document.createElement('div');
  probe.style.background = 'var(--nc-color-code-surface)';
  document.body.append(probe);
  const surface = getComputedStyle(probe).backgroundColor;
  probe.remove();
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('.sprite')) continue;
    const style = getComputedStyle(el);
    if (style.boxShadow !== 'none') out.push(`${name(el)} is drawn with a shadow, ${style.boxShadow}`);
    if (el.matches('.key') && style.transform !== 'none') out.push(`${name(el)} is moved, ${style.transform}`);
    const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('').trim();
    if (text && style.textTransform === 'uppercase' && text !== 'On this page') out.push(`${name(el)} is in capitals: ${text}`);
  }
  // A listing and a declaration stand on code-surface (docs/decisions/1033).
  for (const el of document.querySelectorAll('pre, .listing--command')) {
    const field = el.closest('.listing, .refdecl');
    if (!field || getComputedStyle(field).backgroundColor !== surface) out.push(`${name(el)} is not on --nc-color-code-surface`);
  }
  if (frame) {
    // The rails stand at the window's edges, 256 pixels each, and the text column midway between them.
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    const [nav, toc] = ['.docs__nav', '.docs__toc'].map(box);
    const edge = document.documentElement.clientWidth;
    if (Math.abs(nav.left) + Math.abs(nav.width - 256) + Math.abs(toc.right - edge) + Math.abs(toc.width - 256) > 1) out.push(`the rails run ${nav.left}px to ${nav.right}px and ${toc.left}px to ${toc.right}px, not 256px each at the window's edges`);
    const prose = document.querySelector('.docs__main > .prose');
    const column = prose.getBoundingClientRect();
    const inset = getComputedStyle(prose);
    const before = column.left + parseFloat(inset.paddingLeft) - nav.right;
    const after = toc.left - (column.right - parseFloat(inset.paddingRight));
    if (Math.abs(before - after) > 1) out.push(`the text column is not midway between the rails: ${before}px before it and ${after}px after it`);
    // Every page held to the frame shows a figure listing to measure, except the namespace page, which has none.
    const pre = document.querySelector('.docs__main figure.listing pre');
    if (!pre && scene !== 'reference-namespace') out.push('there is no figure listing in .docs__main to measure a line of 95 characters against');
    if (pre) {
      const line = document.createElement('span');
      const chars = document.createElement('span');
      line.className = 'line';
      chars.textContent = 'x'.repeat(95);
      line.append(chars);
      pre.querySelector('code').append(line);
      const padding = getComputedStyle(line);
      const need = chars.getBoundingClientRect().width + parseFloat(padding.paddingLeft) + parseFloat(padding.paddingRight);
      line.remove();
      if (need > pre.clientWidth) out.push(`a listing line of 95 characters needs ${Math.ceil(need)}px, and the listing is ${pre.clientWidth}px wide`);
    }
  }
  return out;
}

/**
 * An application's flat drawing (docs/decisions/1022): no lip, glint or inset shade, and no key that moves. A layer
 * with no blur and no vertical offset is an edge, such as a swatch's ring or a lit line's bar, and is flat.
 */
function flatProblems() {
  const out = [];
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${[...el.classList].map((c) => `.${c}`).join('')}`;
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('.sprite') || el.closest('.boundary')) continue;
    for (const pseudo of [null, '::before', '::after']) {
      const style = getComputedStyle(el, pseudo);
      if (style.boxShadow !== 'none') {
        for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
          const [, y = 0, blur = 0] = layer.replace(/rgba?\([^)]*\)/g, ' ').match(/-?[\d.]+px/g)?.map(parseFloat) ?? [];
          const edge = blur === 0 && y === 0;
          if (!edge && (/\binset\b/.test(layer) || blur === 0)) out.push(`${name(el)}${pseudo ?? ''} is drawn with a lip, a glint or a shade: ${layer.trim()}`);
        }
      }
    }
    const { transform } = getComputedStyle(el);
    if (el.matches('.key') && transform !== 'none') out.push(`${name(el)} is moved, ${transform}`);
  }
  return out;
}

const jobs = [];
for (const scene of SCENES) {
  for (const theme of ['light', 'dark']) {
    jobs.push({ scene, theme, size: desktop, full: true });
    if (onPhone.includes(scene)) jobs.push({ scene, theme, size: phone, full: true });
    if (scene === 'console' || scene === 'settings') jobs.push({ scene, theme, size: desktop, query: 'dialog=1', suffix: 'dialog' });
  }
}
// The phone layouts of the console: its navigation sheet and its dialogs as sheets.
jobs.push({ scene: 'console', theme: 'light', size: phone, query: 'nav=1', suffix: 'nav' });
jobs.push({ scene: 'console', theme: 'light', size: phone, query: 'dialog=1', suffix: 'dialog' });
jobs.push({ scene: 'settings', theme: 'light', size: phone, query: 'dialog=1', suffix: 'dialog' });
for (const scene of ['docs', 'reference-navigation']) jobs.push({ scene, theme: 'light', size: phone, query: 'nav=1', suffix: 'nav' });
// The white-label proof: a tenant's primary color alone, then with a secondary color.
for (const scene of ['signin', 'consent', 'console']) {
  for (const primary of ['0F766E', 'C2410C']) jobs.push({ scene, theme: 'light', size: desktop, query: `primary=${primary}`, suffix: primary });
}
jobs.push({ scene: 'console', theme: 'light', size: desktop, query: 'primary=0F766E&secondary=7C2D12', suffix: '0F766E-7C2D12' });
jobs.push({ scene: 'signin', theme: 'light', size: desktop, query: 'primary=C2410C&secondary=1E3A5F', suffix: 'C2410C-1E3A5F' });
jobs.push({ scene: 'console', theme: 'dark', size: desktop, query: 'primary=0F766E', suffix: '0F766E' });
jobs.push({ scene: 'states', theme: 'light', size: desktop, query: 'primary=0F766E', suffix: '0F766E' });
// Each state of states.html alone, as the page it is.
for (const state of ['loading', 'empty', 'error', 'notfound']) jobs.push({ scene: 'states', theme: 'light', size: desktop, query: `state=${state}`, suffix: state });
// Pages that are not designed for a phone are still checked there for sideways scrolling.
for (const scene of ['hero', 'product', 'states']) jobs.push({ scene, theme: 'light', size: phone, full: true, onlyFull: true });
// The guide's pages: each is checked on a phone, and three are shot in both themes on a desktop.
const GUIDE = readdirSync(path.join(ROOT, 'guide')).filter((n) => n.endsWith('.html')).map((n) => n.slice(0, -5));
for (const name of GUIDE) jobs.push({ scene: `guide-${name}`, page: `guide/${name}.html`, theme: 'light', size: phone, full: true, onlyFull: true });
for (const name of ['index', '01-marks', '13-token-reference']) {
  for (const theme of ['light', 'dark']) jobs.push({ scene: `guide-${name}`, page: `guide/${name}.html`, theme, size: desktop, full: true });
}
jobs.push({ scene: 'guide-index', page: 'guide/index.html', theme: 'light', size: phone, query: 'nav=1', suffix: 'nav' });

const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--out='))?.slice(6);
if (!out) {
  console.error('Usage: node tools/shoot.mjs --out=<folder> [scene ...]');
  process.exit(2);
}
const outDir = path.resolve(out);
const only = args.filter((a) => !a.startsWith('--'));
const selected = jobs.filter((job) => !only.length || only.includes(job.scene));

const { url, close } = await serve();
// Playwright hides the caret as it takes a screenshot, which repaints every field. With partial raster Chromium redraws
// only the repainted rectangle over the last pixels, and a field's rounded corner drawn that way can be one color level
// off the same corner drawn whole, so a page with a field can come out in two renderings. Without it an unchanged
// page gives the same pixels each time.
const browser = await chromium().launch({ args: ['--disable-partial-raster'] });
const problems = [];
const taken = [];
mkdirSync(outDir, { recursive: true });
for (const job of selected) {
  // Reduced motion pins every transition to its designed still state.
  const context = await browser.newContext({ viewport: job.size, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const name = [job.scene, job.theme, job.size.width, job.suffix].filter(Boolean).join('-');
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${name}: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`${name}: failed ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${name}: ${r.status()} ${r.url()}`); });
  const query = [`theme=${job.theme}`, job.query].filter(Boolean).join('&');
  await page.goto(`${url}/${job.page ?? `specimens/${job.scene}.html`}?${query}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  if (!fonts.length) problems.push(`${name}: no web font loaded`);
  await page.waitForTimeout(150);
  const { overflow, height } = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, height: document.documentElement.scrollHeight }));
  if (overflow > 0) problems.push(`${name}: the page scrolls sideways by ${overflow}px`);
  if (CALM.includes(job.scene) && !job.query) for (const p of await page.evaluate(calmProblems, { frame: job.size.width === desktop.width, scene: job.scene })) problems.push(`${name}: ${p}`);
  if (['foundations', 'console', 'settings', 'signin', 'consent', 'states', 'product'].includes(job.scene)) for (const p of await page.evaluate(flatProblems)) problems.push(`${name}: ${p}`);
  if (!job.onlyFull) {
    await page.screenshot({ path: path.join(outDir, `${name}.png`) });
    taken.push({ name, width: job.size.width, height: job.size.height, overflow });
  }
  if (job.full) {
    const file = path.join(outDir, `${name}-full.png`);
    if (height > job.size.height + 1) {
      await page.setViewportSize({ width: job.size.width, height });
      await page.waitForTimeout(100);
      const tall = await page.evaluate(() => document.documentElement.scrollHeight);
      if (tall !== height) {
        await page.setViewportSize({ width: job.size.width, height: tall });
        await page.waitForTimeout(60);
      }
      await page.screenshot({ path: file });
      taken.push({ name: `${name}-full`, width: job.size.width, height: tall, overflow });
    } else if (existsSync(file)) unlinkSync(file);
  }
  console.log('shot', name, overflow ? `(overflow ${overflow}px)` : '');
  await context.close();
}
await browser.close();
await close();
writeFileSync(path.join(outDir, 'shots.json'), `${JSON.stringify({ taken, problems: [...new Set(problems)] }, null, 1)}\n`);
if (problems.length) {
  console.log('\nPROBLEMS');
  for (const p of [...new Set(problems)]) console.log(`  ${p.slice(0, 300)}`);
  process.exitCode = 1;
} else console.log(`\n${taken.length} screenshots; no console errors, no failed requests, no CSP violations, no sideways scrolling`);
