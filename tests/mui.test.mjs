// mui/instrument.json, against the tokens it is made from (tokens/tokens.mjs) rather than against its own generator:
// each variant carries its type role, each elevation is flat or the one soft shadow, each length is its token in
// pixels, and the secondary color reads as text on the page of either scheme.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { contrast } from '../lib/color.mjs';
import { PAIRINGS, TEXT } from '../lib/contrast.mjs';
import { SECONDARY } from '../lib/mui.mjs';
import * as tokens from '../tokens/tokens.mjs';
import { model, readJson } from './helpers.mjs';

const mui = readJson('mui/instrument.json');
const SCHEMES = ['light', 'dark'];
/** A length token in pixels, at 16 pixels a rem. */
const px = (css) => {
  if (css === '0') return 0;
  const m = /^(-?[\d.]+)(rem|px)$/.exec(css);
  assert.ok(m, `${css} is not a length in rem or px`);
  return Number(m[1]) * (m[2] === 'rem' ? 16 : 1);
};
const family = (names) => names.map((f) => (/^[a-z-]+$/.test(f) ? f : `"${f}"`)).join(', ');

describe('the shadows', () => {
  for (const scheme of SCHEMES) {
    test(`${scheme}: 25 elevations, flat up to 7 and the one soft shadow from 8 (docs/decisions/1022)`, () => {
      const shadows = mui.shadows[scheme];
      assert.equal(shadows.length, 25);
      // Material UI 9.5's components: Paper and Card at 1, AppBar at 4, Menu and Popover at 8, Drawer at 16, Dialog at
      // 24 (read from its npm package). The one soft shadow is under a menu, a sheet or a dialog.
      assert.deepEqual(shadows.slice(0, 8), Array(8).fill('none'));
      assert.deepEqual(shadows.slice(8), Array(17).fill(tokens.elevation[scheme].overlay));
    });
  }
});

describe('the typography', () => {
  const { variants } = mui.typography;
  const FIELDS = ['fontSize', 'fontWeight', 'lineHeight', 'fontStretch', 'letterSpacing'];

  test('each variant carries every value of its type role, and the button and overline differ only as their records say', () => {
    for (const [name, variant] of Object.entries(variants)) {
      const role = tokens.type[variant.role];
      assert.ok(role, `${name} names no type role`);
      assert.equal(variant.fontFamily, family(role.fontFamily), name);
      const own = { button: { fontWeight: 600, lineHeight: 1, textTransform: 'none' }, overline: { textTransform: 'none' } }[name] ?? {};
      for (const field of FIELDS) assert.equal(variant[field], own[field] ?? role[field], `${name}.${field}`);
      assert.equal(variant.textTransform, own.textTransform ?? role.textTransform, `${name}.textTransform`);
      const mono = role.fontFamily[0] === tokens.font.mono[0];
      assert.equal(variant.fontFeatureSettings, mono ? '"zero" 1' : undefined, `${name}.fontFeatureSettings`);
    }
  });

  test('the variants an application uses most take the role that names their use', () => {
    // The roles' own uses: title is a page's title, heading a section, subheading a group within one; ui is the
    // interface's text; field the name above a part of a form.
    const roles = Object.fromEntries(Object.entries(variants).map(([name, v]) => [name, v.role]));
    assert.deepEqual(
      { h1: roles.h1, h2: roles.h2, h3: roles.h3, body1: roles.body1, body2: roles.body2, subtitle2: roles.subtitle2 },
      { h1: 'title', h2: 'heading', h3: 'subheading', body1: 'ui', body2: 'ui', subtitle2: 'field' },
    );
  });

  test('an application speaks in one voice: its headings at width 100%, and only label engraved (docs/decisions/1025, 1029)', () => {
    const roles = Object.fromEntries(Object.entries(variants).map(([name, v]) => [name, v.role]));
    assert.deepEqual(
      { h1: roles.h1, h2: roles.h2, h3: roles.h3, h4: roles.h4, h5: roles.h5, overline: roles.overline, label: roles.label },
      { h1: 'title', h2: 'heading', h3: 'subheading', h4: 'subheading', h5: 'subheading', overline: 'field', label: 'label' },
    );
    for (const h of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) assert.equal(variants[h].fontStretch, '100%', h);
    const engraved = Object.entries(variants).filter(([, v]) => v.textTransform === 'uppercase').map(([name]) => name);
    assert.deepEqual(engraved, ['label']);
  });

  test('the headings run from the page title down, and none is larger than the one above it', () => {
    assert.equal(variants.h1.role, 'title');
    const sizes = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((h) => px(variants[h].fontSize));
    assert.deepEqual(sizes, [...sizes].sort((a, b) => b - a));
  });

  test('the families and the base size are the tokens', () => {
    assert.equal(mui.typography.fontFamily, family(tokens.font.sans));
    assert.equal(mui.typography.fontFamilyMono, family(tokens.font.mono));
    assert.equal(mui.typography.fontSize, px(tokens.type.ui.fontSize));
  });
});

describe('the measures', () => {
  test('each length is its token in pixels, at 16 pixels a rem', () => {
    for (const name of Object.keys(tokens.space)) assert.equal(mui.space[name], px(tokens.space[name]), `space ${name}`);
    for (const name of Object.keys(tokens.radius)) assert.equal(mui.radius[name], px(tokens.radius[name]), `radius ${name}`);
    for (const name of Object.keys(tokens.size)) assert.equal(mui.size[name], px(tokens.size[name]), `size ${name}`);
    for (const name of Object.keys(tokens.breakpoint)) assert.equal(mui.breakpoints[name], px(tokens.breakpoint[name]), `breakpoint ${name}`);
    assert.equal(mui.shape.borderRadius, px(tokens.radius.control));
    assert.deepEqual(mui.focus, { width: px(tokens.size['focus-width']), offset: px(tokens.size['focus-gap']) });
    assert.equal(mui.spacing, 8);
  });

  test('the line widths are the border tokens in pixels: hair and bold (docs/decisions/1023)', () => {
    assert.deepEqual(mui.border, Object.fromEntries(Object.entries(tokens.border).map(([name, css]) => [name, px(css)])));
  });

  test('each duration is its token in milliseconds, and each easing is the token', () => {
    for (const [name, value] of Object.entries(tokens.duration)) assert.equal(mui.transitions.duration[name], Number.parseFloat(value), name);
    assert.deepEqual(mui.transitions.easing, tokens.easing);
  });

  test('every number in the file is finite: a length that is not one would be written as null', () => {
    const bad = [];
    const walk = (value, at) => {
      if (value === null || (typeof value === 'number' && !Number.isFinite(value))) bad.push(at);
      else if (typeof value === 'object') for (const [key, inner] of Object.entries(value)) walk(inner, `${at}.${key}`);
    };
    walk(mui, 'mui');
    assert.deepEqual(bad, []);
  });
});

describe('the palette', () => {
  for (const scheme of SCHEMES) {
    test(`${scheme}: Material UI's colors are the color roles of NCode's own brand`, () => {
      const palette = mui.palette[scheme];
      const c = tokens.color[scheme];
      assert.equal(palette.mode, scheme);
      assert.deepEqual(palette.instrument, c);
      assert.deepEqual(palette.primary, { main: c.primary, dark: c['primary-hover'], contrastText: c['on-primary'] });
      assert.deepEqual(palette.secondary, { main: c.text, dark: c['text-secondary'], contrastText: c.page });
      assert.deepEqual(palette.error, { main: c.danger, dark: c['danger-hover'], contrastText: c['on-danger'] });
      for (const status of ['warning', 'info', 'success']) assert.deepEqual(palette[status], { main: c[status], contrastText: c[`on-${status}`] });
      assert.deepEqual(palette.background, { default: c.page, paper: c.surface });
      assert.deepEqual(palette.text, { primary: c.text, secondary: c['text-secondary'], disabled: c['text-disabled'] });
      assert.equal(palette.divider, c.border);
    });
  }
});

describe('the secondary color', () => {
  // Material UI 9.5 paints a palette color's main as text on the page and its sheets: Button's text and outlined
  // variants, Typography, a checked Checkbox, Switch, IconButton and the Tabs indicator. A contained Button, Fab, Chip
  // and PaginationItem put contrastText on main, and on dark when touched (read from its npm package).
  const plates = ['page', 'surface', 'surface-raised'];

  test('is the neutral text in both themes, which no tenant color drives (docs/decisions/1026)', () => {
    assert.deepEqual(SECONDARY, { main: 'text', dark: 'text-secondary', contrastText: 'page' });
    const colors = model().colors;
    for (const role of Object.values(SECONDARY)) assert.ok(!colors.find((c) => c.name === role).brand, role);
  });

  for (const scheme of SCHEMES) {
    test(`${scheme}: main reaches 4.5 to 1 on the page and its sheets, and contrastText on main and on dark`, () => {
      const { secondary, background, instrument } = mui.palette[scheme];
      const grounds = { 'background.default': background.default, 'background.paper': background.paper, 'surface-raised': instrument['surface-raised'] };
      for (const [name, ground] of Object.entries(grounds)) {
        const ratio = contrast(secondary.main, ground);
        assert.ok(ratio >= TEXT, `main ${secondary.main} on ${name} ${ground} is ${ratio.toFixed(2)}`);
      }
      for (const shade of ['main', 'dark']) {
        const ratio = contrast(secondary.contrastText, secondary[shade]);
        assert.ok(ratio >= TEXT, `contrastText ${secondary.contrastText} on ${shade} ${secondary[shade]} is ${ratio.toFixed(2)}`);
      }
    });

    test(`${scheme}: the gate measures each of those pairings`, () => {
      const pairs = [...plates.map((bg) => [SECONDARY.main, bg]), [SECONDARY.contrastText, SECONDARY.main], [SECONDARY.contrastText, SECONDARY.dark]];
      for (const [fg, bg] of pairs) {
        const gate = PAIRINGS.filter((p) => p.fg === fg && p.bg === bg && p.need >= TEXT && p.themes.includes(scheme));
        assert.ok(gate.length, `the gate measures ${fg} on ${bg} in the ${scheme} theme`);
      }
    });
  }
});

describe('the description', () => {
  test('says what the file holds: the neutral secondary, the variants and the flat shadows', () => {
    const phrases = ['"secondary" is the neutral text in both themes', 'overline in sentence case', 'onto flat depth', 'the one soft shadow, overlay', '"border" holds the two line widths'];
    for (const phrase of phrases) assert.ok(mui.$description.includes(phrase), phrase);
  });
});
