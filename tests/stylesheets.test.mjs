// What the stylesheets promise beyond their tokens: a focus ring stays visible on a screen, a page prints in the light
// theme, Starlight paints only pairings the gate measures, and every swatch of the foundations page is legible.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { contrast } from '../lib/color.mjs';
import { BRANDS, PAIRINGS, TEXT, UI } from '../lib/contrast.mjs';
import { model, read, ROOT } from './helpers.mjs';

const m = model();

/** Every rule of a stylesheet, with the at-rules it sits in: { at: ['@media print'], selector, declarations }. */
function rules(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  const walk = (from, to, at) => {
    let start = from;
    for (let i = from; i < to; i++) {
      if (text[i] === ';' && text.slice(start, i).trim().startsWith('@')) start = i + 1; // @import and the like
      if (text[i] !== '{') continue;
      const head = text.slice(start, i).trim().replace(/\s+/g, ' ');
      let depth = 1;
      let end = i + 1;
      for (; depth; end++) depth += text[end] === '{' ? 1 : text[end] === '}' ? -1 : 0;
      if (head.startsWith('@')) walk(i + 1, end - 1, [...at, head]);
      else {
        const declarations = Object.fromEntries(
          text.slice(i + 1, end - 1).split(';').map((d) => d.split(':')).filter((d) => d.length > 1).map(([k, ...v]) => [k.trim(), v.join(':').trim()]),
        );
        out.push({ at, selector: head, declarations });
      }
      start = end;
      i = end - 1;
    }
  };
  walk(0, text.length, []);
  return out;
}
const find = (list, selector) => list.filter((r) => r.selector.split(',').map((s) => s.trim()).includes(selector));

describe('focus on a screen', () => {
  const base = rules(read('css/base.css'));

  test('the ring is lit on a screen, and a listing that scrolls draws it inside its edge, where no clip cuts it', () => {
    const lit = find(base, '.screen :focus');
    assert.ok(lit.some((r) => r.declarations['outline-color'] === 'var(--nc-color-screen-lit)'), '.screen :focus is screen-lit');
    for (const selector of ['.screen pre:focus', '.command code:focus']) {
      assert.ok(find(base, selector).some((r) => r.declarations['outline-offset'] === 'calc(var(--nc-focus-width) * -1)'), selector);
    }
    // .screen clips what is outside it, so a ring 2 pixels outside a listing that fills it would not show.
    assert.equal(find(base, '.screen')[0].declarations.overflow, 'hidden');
  });

  test('the gate measures the lit ring against both grounds of a screen, for every brand', () => {
    for (const bg of ['screen', 'screen-raised']) {
      const pairing = PAIRINGS.find((p) => p.what === 'Focus ring on a screen' && p.fg === 'screen-lit' && p.bg === bg);
      assert.ok(pairing, bg);
      assert.equal(pairing.need, UI);
      assert.ok(pairing.brand && pairing.anyColor);
    }
  });
});

describe('printing', () => {
  test('tokens.css takes the light theme on paper, whatever data-theme or the system says', () => {
    const css = read('tokens/tokens.css');
    const print = rules(css).filter((r) => r.at.includes('@media print'));
    assert.ok(print.some((r) => r.selector === ':root, :root[data-theme]' && r.declarations['color-scheme'] === 'light'));
    // It comes after the rules that pin a theme, with as much specificity, so it wins.
    assert.ok(css.indexOf('@media print') > css.indexOf(':root[data-theme="dark"] { color-scheme: dark; }'));
  });

  for (const file of ['tokens/tokens.css', 'tokens/tokens.static.css']) {
    test(`${file}: the static palette's dark colors are for a screen alone`, () => {
      const dark = rules(read(file)).filter((r) => /^:root(\[data-theme="dark"\]|:not\(\[data-theme="light"\]\))$/.test(r.selector) && Object.keys(r.declarations).some((k) => k.startsWith('--nc-color-')));
      assert.equal(dark.length, 2);
      for (const r of dark) assert.ok(r.at.some((at) => /^@media screen\b/.test(at)), `${r.selector} in ${r.at.join(' ')}`);
    });
  }
});

describe('Starlight', () => {
  // The colors Starlight 0.42 paints on one another, by its custom properties: inverted text on the accent (the skip
  // link, the sidebar's current page, a file tree's highlight, the banner), a primary link button, and the accent as
  // the search field's focus border, on the field and on the dialog around it.
  const PAINTED = [
    ['--sl-color-text-invert', '--sl-color-text-accent', TEXT],
    ['--sl-color-text-invert', '--sl-color-bg-accent', TEXT],
    ['--sl-color-black', '--sl-color-text-accent', TEXT],
    ['--sl-color-accent', '--sl-color-black', UI],
    ['--sl-color-accent', '--sl-color-gray-6', UI],
  ];
  const declared = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
  /** The color role a Starlight property reads, through any role that is only another role's name. */
  const role = (property) => {
    let name = /^var\(--nc-color-([\w-]+)\)$/.exec(declared[property] ?? '')?.[1];
    assert.ok(name, `${property} is not set to a color role`);
    for (let ref; (ref = /^\{color\.([\w-]+)\}$/.exec(m.colorByName.get(name).rule)?.[1]); ) name = ref;
    return name;
  };

  test('every pair it paints is a pairing the gate measures for every brand, at its floor or above', () => {
    for (const [fg, bg, need] of PAINTED) {
      const [a, b] = [role(fg), role(bg)];
      // One set of declarations serves both themes, so the pairing must be measured in both.
      const both = (p) => p.themes.includes('light') && p.themes.includes('dark');
      const measured = PAIRINGS.find((p) => ((p.fg === a && p.bg === b) || (p.fg === b && p.bg === a)) && p.need >= need && p.anyColor && both(p));
      assert.ok(measured, `${fg} (${a}) on ${bg} (${b}) is no pairing the gate measures at ${need} to 1`);
      assert.ok(measured.brand || ![a, b].some((name) => m.colorByName.get(name).brand), `${a} on ${b} is measured for NCode Blue alone`);
    }
    assert.ok(BRANDS.length > 1);
  });

  test("its headings follow the guide: a read page's steps at every width, with no rule for a phone", () => {
    const type = m.source.semantic.type;
    const all = rules(read('css/starlight.css'));
    const at = Object.assign({}, ...all.filter((r) => !r.at.length).map((r) => r.declarations));
    assert.equal(at['--sl-text-h1'], `var(--nc-text-${type['title-long'].size})`);
    assert.equal(at['--sl-text-h2'], `var(--nc-text-${type['heading-long'].size})`);
    assert.equal(at['--sl-text-h3'], `var(--nc-text-${type['subheading-long'].size})`);
    assert.equal(at['--sl-text-h4'], `var(--nc-text-${type.lead.size})`);
    assert.equal(at['--sl-text-code'], `var(--nc-text-${type.code.size})`);
    assert.equal(at['--sl-line-height-headings'], String(type['heading-long'].leading));
    assert.deepEqual(all.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)'), [], 'a rule that sets a size for a phone');
    for (const step of ['xl', '2xl', '3xl', '4xl', '5xl', '6xl']) assert.equal(at[`--sl-text-${step}`], `var(--nc-text-${step})`, step);
  });

  test("Starlight's body size and line height are the reading role's", () => {
    const type = m.source.semantic.type;
    const at = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
    assert.equal(at['--sl-text-body'], `var(--nc-text-${type.reading.size})`);
    assert.equal(at['--sl-line-height'], `var(--nc-leading-${type.reading.leading})`);
  });
});

describe('long-form density', () => {
  const size = (step) => m.source.base.font.size[step].value * 16;
  const type = m.source.semantic.type;

  test('long-form text is 16 pixels on a line of 1.625, the body size, on a measure of about 91 characters', () => {
    assert.equal(size(type.reading.size), 16);
    assert.equal(m.source.base.font.leading[type.reading.leading], 1.625);
    assert.equal(size(type.reading.size), size(type.body.size));
    // Instrument Sans sets about 0.46 em to a character of English text at the reading size.
    const characters = (m.source.base.size.measure.value * 16) / (size(type.reading.size) * 0.46);
    assert.equal(Math.round(characters), 91, `the measure holds about ${Math.round(characters)} characters`);
  });

  test("a read page's first paragraph is its text's size, and its steps rise from its text to its title, each at width 100%", () => {
    assert.equal(size(type.lead.size), size(type.reading.size), "lead is the text's size");
    const roles = ['reading', 'subheading-long', 'heading-long', 'title-long'];
    const steps = roles.map((role) => size(type[role].size));
    assert.deepEqual(steps, [...steps].sort((a, b) => a - b));
    assert.equal(new Set(steps).size, steps.length);
    assert.ok(size(type['title-long'].size) <= size(type.reading.size) * 2.25, 'the title is at most 2.25 times the text');
    assert.ok(size(type.headline.size) <= size(type.reading.size) * 4, 'the headline is at most 4 times the text');
    for (const role of [...roles, 'lead', 'headline']) assert.equal(type[role].width, 'text', role);
  });

  test("the documentation frame is the window: the navigation's rail, the text column and the index's rail, on one surface", () => {
    const top = rules(read('css/base.css')).filter((r) => !r.at.length);
    const at = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
    const main = find(top, '.docs__main')[0].declarations;
    assert.equal(main['border-inline-start'], 'var(--nc-border-hair) solid var(--nc-color-border)');
    for (const property of ['background', 'border', 'border-radius']) assert.ok(!(property in main), `.docs__main { ${property} }`);
    assert.ok(find(top, '.docs').some((r) => r.declarations.background === 'var(--nc-color-sheet)'), 'a documentation page is the sheet');
    const column = find(top, '.docs__main > .prose')[0].declarations;
    assert.equal(column['margin-inline'], 'auto');
    assert.equal(parseFloat(column['max-width']) - 2 * parseFloat(column['padding-inline']), parseFloat(at['--sl-content-width']));
    assert.ok(read('guidelines/05-layout.md').replace(/\s+/g, ' ').includes(`a rail of ${parseFloat(at['--sl-sidebar-width'])} rem at the window's start`));
    for (const [selector, role] of [['.navgroup__link', 'nav'], ['.navgroup__link[aria-current="page"]', 'nav-current'], ['.navgroup__label', 'nav-group'], ['.toc__link', 'index']]) {
      assert.ok(find(top, selector).some((r) => r.declarations.font === `var(--nc-type-${role})`), selector);
    }
  });

  test("no rule of the documentation scene caps the frame or the site bar, and the two rails are as wide as Starlight's sidebar", () => {
    const css = read('css/base.css');
    const scene = rules(css.slice(css.lastIndexOf('/*', css.indexOf('scene: documentation, in the calm style')), css.lastIndexOf('/*', css.indexOf('scene: product'))));
    assert.ok(scene.length > 60, `${scene.length} rules`);
    for (const { selector, declarations } of scene) {
      if (/(^|, )(\.docs__frame|\.docs \.sitebar)(,|$)/.test(selector)) assert.ok(!('max-width' in declarations), selector);
      for (const value of Object.values(declarations)) assert.ok(!value.includes('90rem'), `${selector}: ${value}`);
    }
    const rail = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations))['--sl-sidebar-width'];
    assert.equal(find(scene, '.docs__frame').find((r) => !r.at.length).declarations['grid-template-columns'], `${rail} minmax(0, 1fr)`);
    assert.equal(find(scene, '.docs__main').find((r) => !r.at.length).declarations['grid-template-columns'], `minmax(0, 1fr) ${rail}`);
  });

  test("a landing page is the first page of its documentation: a page's head with the keys and the install command, and no package ID or headline", () => {
    const html = read('specimens/hero.html');
    for (const part of ['<div class="docs__frame">', '<nav class="docs__nav"', '<main class="docs__main" id="content">', '<aside class="docs__toc"']) assert.ok(html.includes(part), part);
    const head = html.slice(html.indexOf('<header class="docs__head">'), html.indexOf('</article>'));
    for (const part of [/<h1>[^<]+<\/h1>/, /<p class="lead">/, /<div class="landing__keys">/, /landing__install">/]) assert.match(head.slice(0, head.indexOf('</header>')), part);
    assert.doesNotMatch(html, /class="[^"]*\b(headline|landing__package|landing__line|landing__section)\b/);
    const css = rules(read('css/base.css'));
    assert.ok(!css.some((r) => /landing__(package|line|section)|--landing/.test(r.selector)));
    assert.equal(find(css, '.landing__install')[0].declarations['max-width'], '28rem');
    assert.equal(find(css.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)'), '.landing__keys .key')[0].declarations['min-height'], 'var(--nc-control-lg)');
  });

  test("the current entry of a documentation page's navigation is nav at weight 500, in a role of its own", () => {
    for (const field of ['family', 'size', 'leading', 'width', 'tracking']) assert.equal(type['nav-current'][field], type.nav[field], field);
    assert.equal(m.source.base.font.weight[type['nav-current'].weight], 500);
  });

  test('a listing on a read page is quiet: code-surface, edged by code-border, in the code role', () => {
    const base = rules(read('css/base.css'));
    const listing = find(base, '.listing').find((r) => !r.at.length && r.declarations.background);
    assert.equal(listing.declarations.background, 'var(--nc-color-code-surface)');
    assert.equal(listing.declarations.border, 'var(--nc-border-hair) solid var(--nc-color-code-border)');
    assert.ok(find(base, '.listing pre').some((r) => !r.at.length && r.declarations.font === 'var(--nc-type-code)'));
    assert.ok(find(base, '.listing .line').some((r) => !r.at.length && r.declarations['min-height'] === `${type.code.leading}em`), 'a line is the code role\'s');
  });

  test("on a phone a read page takes the desk's sizes: base.css sets no size for it at 640 pixels and below", () => {
    const phone = rules(read('css/base.css')).filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    const readParts = ['.prose', '.listing', '.toc', '.navgroup', '.docs__head', '.docs__main'];
    for (const r of phone.filter((rule) => readParts.some((part) => rule.selector.includes(part)))) {
      assert.ok(!r.declarations['font-size'], r.selector);
    }
    assert.ok(find(phone, '.prose > h2').some((r) => r.declarations['margin-top'] === '2.5rem'), 'a section keeps its margin');
  });

  test("the guide states the widths css/starlight.css gives Starlight's content panel, sidebar and site bar, and the measure", () => {
    const at = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
    const applying = read('guidelines/12-applying.md').replace(/\s+/g, ' ');
    for (const [name, width] of [['--sl-content-width', '50'], ['--sl-sidebar-width', '16'], ['--sl-nav-height', '3.5']]) {
      assert.equal(at[name], `${width}rem`, name);
      assert.ok(applying.includes(`\`${name}\`, ${width} rem`), `the guide states ${name} as ${width} rem`);
    }
    const measure = m.source.base.size.measure.value;
    assert.ok(applying.includes(`${measure} rem \`--nc-measure\``), `the guide states the measure as ${measure} rem`);
    assert.ok(read('guidelines/05-layout.md').replace(/\s+/g, ' ').includes(`${measure} rem measure, \`--nc-measure\``));
  });

  test("a listing line of 95 characters at the code role fits Starlight's content column and base.css's, inside the listing's padding", () => {
    const at = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
    const line = 95 * size(type.code.size) * 0.6; // Martian Mono at 75% sets a character in 0.6 em
    const padding = 2 * m.source.base.size.bleed.value * 16;
    assert.ok(line + padding <= parseFloat(at['--sl-content-width']) * 16, `${line + padding} pixels of line and padding`);
    const column = find(rules(read('css/base.css')), '.docs__main > .prose').filter((r) => !r.at.length)[0].declarations;
    assert.equal(parseFloat(column['max-width']) - 2 * parseFloat(column['padding-inline']), parseFloat(at['--sl-content-width']));
  });
});

describe('a read page at narrow widths', () => {
  const base = rules(read('css/base.css'));
  const within = (query, selector) => find(base.filter((r) => r.at.join(' ') === query), selector);
  const hides = (query, selector) => within(query, selector).some((r) => r.declarations.display === 'none');

  test('at 1280 pixels and below the index is left out and the text has the room, as the layout guide says', () => {
    assert.ok(hides('@media (max-width: 80rem)', '.docs__toc'));
    assert.equal(within('@media (max-width: 80rem)', '.docs__main')[0].declarations['grid-template-columns'], 'minmax(0, 1fr)');
    assert.ok(read('guidelines/05-layout.md').replace(/\s+/g, ' ').includes('At 1280 pixels and below the index is left out and the text has the room.'));
  });

  test('at 960 pixels and below the navigation is a sheet over the page, the text has the window, and the site bar leaves out the version, the links and GitHub', () => {
    assert.ok(read('guidelines/05-layout.md').replace(/\s+/g, ' ').includes('At 960 pixels and below the navigation is a sheet over the page'));
    assert.equal(within('@media (max-width: 60rem)', '.docs__frame')[0].declarations['grid-template-columns'], 'minmax(0, 1fr)');
    assert.equal(within('@media (max-width: 60rem)', '.docs__main')[0].declarations['border-inline-start'], '0');
    assert.ok(hides('@media (max-width: 60rem)', '.docs__nav'));
    const open = within('@media (max-width: 60rem)', ':root[data-nav="open"] .docs__nav')[0].declarations;
    assert.equal(open.display, 'block');
    assert.equal(open.position, 'fixed');
    assert.equal(open.background, 'var(--nc-color-sheet)');
    // The guide's site bar marks its version as .sitebar__version, so that is the class the narrow rule hides.
    assert.ok(read('src/guide/page.html').includes('class="sitebar__version"'));
    for (const selector of ['.sitebar__github', '.sitebar__version', '.sitebar__links']) assert.ok(hides('@media (max-width: 60rem)', selector), selector);
  });
});

describe('a read page is flat', () => {
  test('its scenes in base.css draw no shadow but the overlay of the navigation sheet, move nothing and set nothing in capitals', () => {
    const css = read('css/base.css');
    const start = css.lastIndexOf('/*', css.indexOf('scene: documentation, in the calm style'));
    const end = css.lastIndexOf('/*', css.indexOf('scene: product'));
    assert.ok(start > 0 && end > start);
    const scope = rules(css.slice(start, end));
    assert.ok(scope.length > 60 && scope.some((r) => r.selector === '.docs__main') && scope.some((r) => r.selector === '.landing__install'), `${scope.length} rules`);
    for (const { selector, declarations } of scope) {
      const shadow = declarations['box-shadow'];
      if (shadow) assert.ok(shadow === 'none' || (shadow === 'var(--nc-elevation-overlay)' && selector === ':root[data-nav="open"] .docs__nav'), `${selector}: ${shadow}`);
      if (declarations.transform) assert.equal(declarations.transform, 'none', selector);
      if (declarations['text-transform']) assert.notEqual(declarations['text-transform'], 'uppercase', selector);
    }
  });
});

describe('an application is flat', () => {
  const css = read('css/base.css');
  // No token holds a lip, a glint, a shade or travel (docs/decisions/1027), and tests/tokens.test.mjs fails a var()
  // that names no token: a part drawn with depth is drawn with a stray shadow or a key that moves.
  const section = (from, to) => {
    const start = css.lastIndexOf('/*', css.indexOf(from));
    const end = css.lastIndexOf('/*', css.indexOf(to));
    assert.ok(start > 0 && end > start, `${from} to ${to}`);
    return rules(css.slice(start, end));
  };
  const flat = (scope) => {
    assert.ok(scope.length > 3, `${scope.length} rules`);
    for (const { selector, declarations } of scope) {
      const shadow = declarations['box-shadow'];
      if (shadow) assert.ok(shadow === 'none' || shadow === 'var(--nc-elevation-overlay)', `${selector}: ${shadow}`);
      if (selector.includes('.key') && declarations.transform) assert.equal(declarations.transform, 'none', selector);
    }
  };

  test('its keys are flat', () => flat(section('key (button)', 'well (field)')));
  test('its wells, checks, radios and switches are flat', () => flat(section('well (field)', 'chip and tag')));
  test('its plates are flat', () => flat(section('plate (card)', 'A readout: a small screen holding one value.')));
  test('its selector and its display are flat', () => flat(section('selector (navigation)', 'scene: console')));
  test('the console scene is flat', () => flat(section('scene: console', 'shared: skip link')));
  test("the pages a tenant's users see are flat", () => flat(section("scene: the pages a tenant's users see", 'shared: the site bar')));
  test('the states scene is flat', () => flat(rules(css.slice(css.lastIndexOf('/*', css.indexOf('scene: states'))))));
  test("the scenes a tenant's users see loop nothing", () => {
    for (const { selector, declarations } of [
      ...section("scene: the pages a tenant's users see", 'shared: the site bar'),
      ...rules(css.slice(css.lastIndexOf('/*', css.indexOf('scene: states')))),
    ]) {
      for (const property of ['animation', 'animation-name']) assert.ok(!(property in declarations), `${selector} { ${property} }`);
    }
  });

  test("the tenant's card is one sheet, edged by a hairline, and a tag on it is in sentence case", () => {
    const card = find(rules(css), '.auth__card').find((r) => !r.at.length);
    assert.equal(card.declarations.background, 'var(--nc-color-sheet)');
    assert.equal(card.declarations.border, 'var(--nc-border-hair) solid var(--nc-color-border)');
    assert.equal(card.declarations['border-radius'], 'var(--nc-radius-module)');
    const tag = find(rules(css), '.option__value .tag').find((r) => !r.at.length);
    assert.equal(tag.declarations['text-transform'], 'none');
  });

  test('its tooltip is an overlay: text on a raised surface, edged by a hairline, under the one soft shadow', () => {
    const tip = find(rules(css), '.tooltip').find((r) => !r.at.length);
    assert.equal(tip.declarations.background, 'var(--nc-color-surface-raised)');
    assert.equal(tip.declarations.color, 'var(--nc-color-text)');
    assert.equal(tip.declarations.border, 'var(--nc-border-hair) solid var(--nc-color-border)');
    assert.equal(tip.declarations['box-shadow'], 'var(--nc-elevation-overlay)');
    const tooltip = rules(css).filter((r) => r.selector.startsWith('.tooltip'));
    assert.equal(tooltip.length, 2);
    for (const { selector, declarations } of tooltip) {
      for (const [property, value] of Object.entries(declarations)) assert.doesNotMatch(value, /--nc-color-(on-)?screen/, `${selector} { ${property} }`);
    }
  });

  test('its check fails on a rule drawn with depth, a stray shadow or a key that moves, and names the rule', () => {
    const calm = '.a { color: red; } .b { color: red; } .c { color: red; }';
    for (const [rule, selector] of [
      ['.well { box-shadow: inset 0 2px 0 var(--nc-color-border); }', '.well'],
      ['.key { box-shadow: 0 2px 0 var(--nc-color-border-strong); }', '.key'],
      ['.plate { box-shadow: 0 1px 2px black; }', '.plate'],
      ['.key:active { transform: translateY(2px); }', '.key:active'],
    ]) {
      assert.throws(() => flat(rules(calm + ' ' + rule)), (error) => error.message.includes(selector), rule);
    }
    assert.doesNotThrow(() => flat(rules(calm + ' .d { box-shadow: var(--nc-elevation-overlay); }')));
    assert.throws(() => section('no such section', 'scene: console'));
  });

  test("the console's markup draws no lamp", () => {
    assert.doesNotMatch(read('specimens/console.html'), /class="[^"]*\blamp/);
  });

  test("a client's settings draw no lamp, no screen and no engraved tag", () => {
    assert.doesNotMatch(read('specimens/settings.html'), /class="[^"]*\b(lamp|screen|tag)\b/);
  });

  test('the sign-in, consent and states markup draws no lamp, plate, screen or engraved name', () => {
    for (const page of ['signin', 'consent', 'states']) {
      const classes = [...read(`specimens/${page}.html`).matchAll(/class="([^"]*)"/g)].flatMap((match) => match[1].split(/\s+/));
      for (const name of ['lamp', 'plate', 'plate--raised', 'screen', 'readout', 'label']) assert.ok(!classes.includes(name), `${page}.html draws .${name}`);
    }
  });
});

describe('the product page', () => {
  const css = read('css/base.css');

  test('a screen and a readout are flat: neither draws a shade under its top edge', () => {
    for (const selector of ['.screen', '.readout']) {
      const rule = find(rules(css), selector).find((r) => !r.at.length);
      assert.ok(rule, selector);
      assert.ok(!('box-shadow' in rule.declarations), `${selector} { box-shadow: ${rule.declarations['box-shadow']} }`);
    }
  });

  test('its scene draws no lip, glint, shade or travel, no shadow and nothing that moves', () => {
    const start = css.lastIndexOf('/*', css.indexOf('scene: product'));
    const end = css.lastIndexOf('/*', css.indexOf('scene: states'));
    assert.ok(start > 0 && end > start, 'the scene: product, before the scene: states');
    const scope = rules(css.slice(start, end));
    assert.ok(scope.length > 40, `${scope.length} rules`);
    for (const { selector, declarations } of scope) {
      assert.ok(!('box-shadow' in declarations), `${selector} { box-shadow: ${declarations['box-shadow']} }`);
      if (declarations.transform) assert.equal(declarations.transform, 'none', selector);
    }
  });

  test('it keeps a frame of its own: one sheet, edged by a hairline, no wider than 90 rem in the middle of the window, under a site bar capped with it', () => {
    const top = rules(css).filter((rule) => !rule.at.length);
    const cap = top.filter((rule) => find([rule], '.product .sitebar').length && find([rule], '.product__frame').length);
    assert.deepEqual(cap.map((r) => [r.declarations['max-width'], r.declarations['margin-inline']]), [['90rem', 'auto']]);
    const sheet = find(top, '.product__sheet')[0].declarations;
    assert.deepEqual([sheet.background, sheet.border, sheet['border-radius']], ['var(--nc-color-sheet)', 'var(--nc-border-hair) solid var(--nc-color-border)', 'var(--nc-radius-module)']);
    const html = read('specimens/product.html');
    assert.ok(html.includes('<div class="product__frame">') && html.includes('<main class="product__sheet" id="content">'));
    assert.doesNotMatch(html, /docs__(frame|sheet|main)|landing__/);
  });

  test('the parts below the copy stand one gap apart, 4.5 rem, set in one rule', () => {
    const top = rules(css).filter((rule) => !rule.at.length);
    const parts = ['.claims', '.sectionhead', '.cta', '.sitefoot'];
    const shared = top.filter((rule) => parts.every((selector) => find([rule], selector).length));
    assert.equal(shared.length, 1, 'one rule sets the gap of the four');
    assert.equal(shared[0].declarations['margin-top'], '4.5rem');
    for (const selector of parts) {
      for (const rule of find(top, selector).filter((r) => r !== shared[0])) {
        assert.ok(!('margin-top' in rule.declarations || 'margin' in rule.declarations), `${selector} { margin }`);
      }
    }
  });

  test("its markup draws no lamp, plate, readout, tag or chip, one screen, and engraves only a boundary's kind", () => {
    const classes = [...read('specimens/product.html').matchAll(/class="([^"]*)"/g)].flatMap((match) => match[1].split(/\s+/));
    for (const name of ['lamp', 'plate', 'plate--raised', 'readout', 'tag', 'chip']) assert.ok(!classes.includes(name), `product.html draws .${name}`);
    assert.equal(classes.filter((name) => name === 'screen').length, 1, 'one screen, the lattice');
    const engraved = classes.filter((name) => name === 'label').length;
    const boundaries = classes.filter((name) => name === 'boundary').length;
    assert.ok(boundaries > 0 && engraved === boundaries, `${engraved} engraved names for ${boundaries} boundaries`);
  });
});

describe('the foundations page', () => {
  test('every swatch\'s step, hex and ratio reach 4.5 to 1 against the ink foundations.css paints them in', () => {
    const sheet = rules(read('specimens/foundations.css'));
    const inkOf = (selector) => /^var\(--nc-([a-z]+)-(\d+)\)$/.exec(find(sheet, selector)[0].declarations.color).slice(1);
    const hex = ([ramp, step]) => m.ramps[ramp].steps[step].hex;
    const [light, dark] = [hex(inkOf('.sw')), hex(inkOf('.sw--dark'))];
    const html = read('specimens/foundations.html');
    const swatches = [...html.matchAll(/<li class="sw sw-([a-z]+)-(\d+)( sw--dark)?">/g)];
    assert.equal(swatches.length, Object.values(m.ramps).reduce((n, r) => n + Object.keys(r.steps).length, 0));
    const low = swatches
      .map(([, ramp, step, onDark]) => [`${ramp}-${step}`, contrast(m.ramps[ramp].steps[step].hex, onDark ? dark : light)])
      .filter(([, ratio]) => ratio < TEXT)
      .map(([name, ratio]) => `${name}: ${ratio.toFixed(2)}`);
    assert.deepEqual(low, []);
  });
});

describe('base.css on a phone', () => {
  test('the console and a dialog set a field to 16 pixels except a small one, a textarea included', () => {
    const phone = rules(read('css/base.css')).filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    const fields = phone
      .filter((r) => r.declarations['font-size'] === 'var(--nc-text-base)')
      .flatMap((r) => r.selector.split(',').map((s) => s.trim()))
      .filter((s) => /^\.(console|dialog) /.test(s) && /\.well|textarea/.test(s));
    assert.ok(fields.some((s) => s.includes('textarea')), 'the console sets its textareas');
    assert.ok(fields.length >= 3, fields.join(' | '));
    for (const selector of fields) assert.match(selector, /:not\(\.well--sm\)$/, selector);
  });
});

describe('fonts', () => {
  test('css/fonts.css sets Instrument Sans in italic beside each roman subset, from files in fonts/', () => {
    const faces = [...read('css/fonts.css').matchAll(/@font-face \{([^}]*)\}/g)].map((match) => match[1]);
    const ranges = (style) => faces
      .filter((face) => face.includes('font-family: "Instrument Sans Variable";') && face.includes(`font-style: ${style};`))
      .map((face) => /unicode-range: ([^;]+);/.exec(face)[1]);
    assert.equal(ranges('italic').length, 2);
    assert.deepEqual(ranges('italic'), ranges('normal'));
    for (const face of faces) {
      const file = /url\("\.\.\/(fonts\/[^"]+)"\)/.exec(face)[1];
      assert.ok(existsSync(join(ROOT, file)), file);
    }
  });
});

describe('inline code', () => {
  test('is drawn on code-tint without an edge, in base.css and Starlight, and the gate measures text on it', () => {
    const code = find(rules(read('css/base.css')), ':not(pre) > code').filter((r) => !r.at.length);
    assert.equal(code.length, 1);
    assert.equal(code[0].declarations.background, 'var(--nc-color-code-tint)');
    assert.deepEqual(Object.keys(code[0].declarations).filter((k) => k.startsWith('border') && k !== 'border-radius'), []);
    const starlight = Object.assign({}, ...rules(read('css/starlight.css')).filter((r) => !r.at.length).map((r) => r.declarations));
    assert.equal(starlight['--sl-color-bg-inline-code'], 'var(--nc-color-code-tint)');
    for (const bg of ['page', 'surface', 'surface-raised', 'surface-sunken', 'sheet']) {
      assert.ok(PAIRINGS.some((p) => p.fg === 'text' && p.bg === `${bg}+code-tint` && p.need === TEXT), bg);
    }
  });
});

describe('the reference stylesheet', () => {
  const all = rules(read('css/reference.css'));
  const top = all.filter((r) => !r.at.length);
  const color = (value) => /^var\(--nc-color-([\w-]+)\)$/.exec(value ?? '')?.[1];
  /** Whether a color role follows a tenant's color: its rule reads the brand, or a role that does. */
  const tenant = (name) => {
    const rule = JSON.stringify(m.colorByName.get(name).rule);
    return /\{(brand|secondary)\}/.test(rule) || [...rule.matchAll(/\{color\.([\w-]+)\}/g)].some(([, ref]) => tenant(ref));
  };

  /** What a part stands on: a declaration on code-surface, the filter's field on a well, a row of the tree on the sheet or, hovered, on its own ground, and every other part on the sheet of a read page. */
  const grounds = (selector) => {
    if (selector.startsWith('.refdecl')) return ['code-surface'];
    if (/^\.reffilter__(box|field|key|clear)/.test(selector)) return ['well'];
    return /^\.reftree__(row|link)/.test(selector) ? ['sheet', 'surface-sunken'] : ['sheet'];
  };
  /** Fails unless the gate measures the pair for every brand that can change it, in both themes. */
  const measured = (what, fg, bg, need) => {
    const pairing = PAIRINGS.find((p) => p.fg === fg && p.bg === bg && p.need >= need && p.anyColor && p.themes.includes('light') && p.themes.includes('dark'));
    assert.ok(pairing, `${what}: ${fg} on ${bg} is no pairing the gate measures at ${need} to 1`);
    assert.ok(pairing.brand || ![fg, bg].some(tenant), `${what}: ${fg} on ${bg} is measured for NCode Blue alone`);
  };

  test('styles only its own classes: every selector starts with a class named .ref', () => {
    const selectors = all.flatMap((r) => r.selector.split(',').map((s) => s.trim()));
    assert.ok(selectors.length > 30, `${selectors.length} selectors`);
    assert.deepEqual(selectors.filter((s) => !/^\.ref[a-z]*(?:__[a-z]+)?(?:--[a-z]+)?$/.test(s.split(/[\s:>+~[]/)[0])), []);
  });

  test('every ink it sets is a pairing the gate measures for every brand, in both themes, on the ground it stands on', () => {
    const decl = find(top, '.refdecl')[0].declarations;
    assert.equal(decl.background, 'var(--nc-color-code-surface)');
    assert.equal(decl.border, 'var(--nc-border-hair) solid var(--nc-color-code-border)');
    let inks = 0;
    for (const { selector, declarations } of all) {
      const fg = color(declarations.color);
      if (!fg) continue;
      for (const bg of grounds(selector)) measured(selector, fg, bg, TEXT);
      inks += 1;
    }
    assert.ok(inks >= 25, `${inks} inks`);
  });

  test("a declaration is a quiet listing in the code role that wraps, in the colors of a read page's listing", () => {
    assert.equal(find(top, '.refdecl')[0].declarations.font, 'var(--nc-type-code)');
    assert.equal(find(top, '.refdecl .line')[0].declarations['white-space'], 'pre-wrap');
    const base = rules(read('css/base.css')).filter((r) => !r.at.length);
    for (const token of ['k', 't', 'c', 'n', 'p']) {
      assert.equal(find(top, `.refdecl .tk-${token}`)[0].declarations.color, find(base, `.listing .tk-${token}`)[0].declarations.color, `.tk-${token}`);
    }
  });

  test('is flat and calm: no shadow, nothing moved, nothing in capitals, and no size of its own on a phone', () => {
    for (const { selector, declarations } of all) {
      assert.ok(!declarations['box-shadow'] && !declarations.transform, selector);
      assert.notEqual(declarations['text-transform'], 'uppercase', selector);
    }
    const phone = all.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    assert.ok(phone.length > 3);
    for (const r of phone) assert.ok(!r.declarations['font-size'] && !r.declarations.font, r.selector);
  });

  test('on a phone a declaration that starts one bleed before the text runs to the window edge, as a listing does', () => {
    const phone = all.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    const declarations = find(phone, '.refdecl:is(.wide)')[0].declarations;
    assert.equal(declarations['margin-inline-end'], 'calc(var(--nc-bleed) * -1)');
    assert.equal(declarations['border-inline'], '0');
    assert.equal(declarations['border-radius'], '0');
  });

  test('on a phone each row of a table of names is a short list, under a head hidden from sight but still read', () => {
    const phone = all.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    // What a selector takes on a phone: its rules in the block, merged in order, as the cascade merges them.
    const on = (selector) => Object.assign({}, ...find(phone, selector).map((r) => r.declarations));
    for (const selector of ['.reftable', '.reftable tbody', '.reftable tr', '.reftable th', '.reftable td']) {
      assert.equal(on(selector).display, 'block', selector);
    }
    assert.deepEqual(on('.reftable thead'), { position: 'absolute', width: '1px', height: '1px', margin: '-1px', overflow: 'hidden', 'clip-path': 'inset(50%)' });
    assert.equal(on('.reftable tr').padding, '0.75rem var(--nc-bleed)');
    assert.equal(on('.reftable tr')['border-bottom'], 'var(--nc-border-hair) solid var(--nc-color-border)');
    assert.equal(on('.reftable tbody tr:last-child')['border-bottom'], '0');
    for (const selector of ['.reftable th', '.reftable td']) {
      assert.equal(on(selector).padding, '0', selector);
      assert.equal(on(selector).border, '0', selector);
    }
    assert.equal(on('.reftable td')['margin-top'], 'var(--nc-space-1)');
  });

  test('on a phone a list entry is one column, its summary under its name', () => {
    const phone = all.filter((r) => r.at.join(' ') === '@media (max-width: 40rem)');
    assert.equal(find(phone, '.reflist__entry')[0].declarations['grid-template-columns'], 'minmax(0, 1fr)');
  });

  const ROWS = ['.reftree__row', '.reftree__link'];
  const touched = ['hover', 'focus-visible'].flatMap((state) => ROWS.map((row) => `${row}:${state}`));

  test('a label of the tree is one line cut with an ellipsis, and a hovered or focused row lets it out over the rows under it', () => {
    const label = find(top, '.reftree__label')[0].declarations;
    assert.deepEqual([label['white-space'], label.overflow, label['text-overflow']], ['nowrap', 'hidden', 'ellipsis']);
    for (const row of touched) {
      const out = find(top, `.reftree:not(.reftree--cut) ${row} > .reftree__label`)[0]?.declarations;
      assert.ok(out, row);
      // Out of the flow, so no row moves, and as wide as its row, so the rail never scrolls sideways.
      assert.deepEqual([out.position, out['inset-inline'], out['white-space'], out['overflow-wrap']], ['absolute', '0', 'normal', 'anywhere'], row);
      assert.equal(out.background, 'var(--nc-color-surface-sunken)', row);
      assert.equal(find(top, row).find((r) => r.declarations.background).declarations.background, out.background, row);
    }
  });

  test('the page being read is nav-current in the brand as text with its stretch of the hairline, and the namespaces above it are at weight 600', () => {
    const current = find(top, '.reftree__link[aria-current="page"]')[0].declarations;
    assert.equal(current.font, 'var(--nc-type-nav-current)');
    assert.equal(current.color, 'var(--nc-color-primary-text)');
    assert.equal(current['border-inline-start-color'], 'var(--nc-color-primary-text)');
    const trail = find(top, '.reftree__row--trail')[0].declarations;
    assert.deepEqual([trail['font-weight'], trail.color], ['var(--nc-weight-semibold)', 'var(--nc-color-text)']);
    for (const row of ROWS) assert.equal(find(top, row)[0].declarations.font, 'var(--nc-type-nav)', row);
  });

  test("a branch shows the chevron of its own state, from its details element's open attribute alone", () => {
    assert.equal(find(top, '.reftree__branch[open] > .reftree__row .reftree__shut')[0].declarations.display, 'none');
    assert.equal(find(top, '.reftree__branch:not([open]) > .reftree__row .reftree__open')[0].declarations.display, 'none');
  });

  test('the filter shows its key while it is empty and its clear control while it is not, and a hidden one stays hidden', () => {
    assert.equal(find(top, '.reffilter__field:placeholder-shown ~ .reffilter__clear')[0].declarations.display, 'none');
    assert.equal(find(top, '.reffilter__field:not(:placeholder-shown) ~ .reffilter__key')[0].declarations.display, 'none');
    assert.equal(find(top, '.reffilter[hidden]')[0].declarations.display, 'none');
  });

  test("the gate measures the filter's edge, the focus ring and each ink on the wash of a match", () => {
    const field = find(top, '.reffilter__field')[0].declarations;
    assert.equal(field.background, 'var(--nc-color-well)');
    assert.equal(field.border, 'var(--nc-border-hair) solid var(--nc-color-border-strong)');
    for (const bg of ['well', 'sheet']) measured('.reffilter__field', 'border-strong', bg, UI);
    assert.equal(m.colorByName.get('focus').rule, '{color.primary-text}');
    for (const bg of ['sheet', 'surface-sunken']) measured('the focus ring', 'primary-text', bg, UI);
    assert.equal(find(top, '.reftree__match')[0].declarations.background, 'var(--nc-color-primary-subtle)');
    for (const fg of ['text', 'text-secondary', 'primary-text']) measured('.reftree__match', fg, 'primary-subtle', TEXT);
  });

  test("in the navigation's sheet a row is 40 pixels high and the filter's field 44, at 16 pixels", () => {
    const sheet = all.filter((r) => r.at.join(' ') === '@media (max-width: 60rem)');
    for (const row of [...ROWS, '.refscope__back']) assert.equal(find(sheet, row)[0].declarations['min-height'], '2.5rem', row);
    for (const row of touched) assert.equal(find(sheet, `.reftree:not(.reftree--cut) ${row} > .reftree__label`)[0].declarations['line-height'], '2.5rem', row);
    const field = find(sheet, '.reffilter__field')[0].declarations;
    assert.deepEqual([field['min-height'], field['font-size']], ['var(--nc-control-lg)', 'var(--nc-text-base)']);
  });

  test('under forced colors a row of the tree paints its edge in the ground, so only the page being read shows its stretch of the line', () => {
    const forced = all.filter((r) => r.at.join(' ') === '@media (forced-colors: active)');
    for (const row of ROWS) assert.equal(find(forced, row)[0]?.declarations['border-inline-start-color'], 'Canvas', row);
  });
});
