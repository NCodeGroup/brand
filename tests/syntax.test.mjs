// syntax/instrument-screen.json and syntax/instrument-code.json, against the screen's tokens and the stylesheet's .tk-*
// classes rather than against its own generator: the theme is dark, its editor colors are the screen's, each scope's
// color is a screen role that the page already colors code with, and the contrast gate measures each role on the screen.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { PAIRINGS, TEXT } from '../lib/contrast.mjs';
import { resolveColors } from '../lib/model.mjs';
import { CODE_ROLES, codeSyntaxTheme, syntaxTheme } from '../lib/syntax.mjs';
import { model, read, readJson } from './helpers.mjs';

const m = model();
const theme = syntaxTheme(m, readJson('package.json').version);
const light = resolveColors(m, 'light');
const FOREGROUND = /^var\(--nc-color-([a-z-]+)\)$/;
const roles = new Set(theme.tokenColors.map((rule) => FOREGROUND.exec(rule.settings.foreground)?.[1]));

describe('the syntax theme', () => {
  test('is a dark theme named instrument-screen whose editor colors are the screen and its ink', () => {
    assert.equal(theme.name, 'instrument-screen');
    assert.equal(theme.type, 'dark');
    assert.deepEqual(theme.colors, { 'editor.background': light.screen, 'editor.foreground': light['on-screen-secondary'] });
    assert.equal(resolveColors(m, 'dark').screen, light.screen);
  });

  test('colors each scope with a var() of a color role, the first rule being the source and its text, and names no scope twice', () => {
    for (const rule of theme.tokenColors) assert.match(rule.settings.foreground, FOREGROUND);
    assert.deepEqual(theme.tokenColors[0].scope, ['source', 'text']);
    assert.equal(theme.tokenColors[0].settings.foreground, 'var(--nc-color-on-screen-secondary)');
    const scopes = theme.tokenColors.flatMap((rule) => rule.scope);
    assert.deepEqual(scopes.filter((scope, i) => scopes.indexOf(scope) !== i), []);
  });

  test('uses the roles that the .tk-* classes of the stylesheet use', () => {
    const classes = [...read('src/css/base.css').matchAll(/^\.tk-[a-z] \{ color: var\(--nc-color-([a-z-]+)\); \}/gm)].map((x) => x[1]);
    assert.equal(classes.length, 5);
    assert.deepEqual([...roles].sort(), [...new Set(classes)].sort());
  });

  test('uses only roles that the contrast gate measures on the screen at the text ratio', () => {
    for (const role of roles) {
      const held = PAIRINGS.filter((p) => p.fg === role && p.bg === 'screen' && p.need === TEXT);
      assert.ok(held.length, `the gate measures ${role} on the screen at ${TEXT} to 1`);
    }
  });
});

describe('the code syntax theme', () => {
  const code = codeSyntaxTheme(m, readJson('package.json').version);

  test('is syntax/instrument-code.json, a light theme named instrument-code whose editor colors are the listing and its ink', () => {
    assert.deepEqual(readJson('syntax/instrument-code.json'), code);
    assert.equal(code.name, 'instrument-code');
    assert.equal(code.type, 'light');
    assert.deepEqual(code.colors, { 'editor.background': light['code-surface'], 'editor.foreground': light['code-text'] });
  });

  test("colors the screen theme's scopes, in its order, each with the var() of the code role that takes its screen role's place", () => {
    assert.deepEqual(code.tokenColors.map((rule) => rule.scope), theme.tokenColors.map((rule) => rule.scope));
    code.tokenColors.forEach((rule, i) => {
      const screen = FOREGROUND.exec(theme.tokenColors[i].settings.foreground)[1];
      assert.equal(rule.settings.foreground, `var(--nc-color-${CODE_ROLES[screen]})`);
    });
    assert.deepEqual(Object.values(CODE_ROLES).sort(), ['code-comment', 'code-keyword', 'code-literal', 'code-name', 'code-text']);
  });

  test("a quiet listing colors each .tk-* class with the code role that takes its screen role's place", () => {
    const css = read('src/css/base.css');
    const pairs = (re) => Object.fromEntries([...css.matchAll(re)].map((x) => [x[1], x[2]]));
    const screen = pairs(/^\.tk-([a-z]) \{ color: var\(--nc-color-([a-z-]+)\); \}/gm);
    const listing = pairs(/^\.listing \.tk-([a-z]) \{ color: var\(--nc-color-([a-z-]+)\); \}/gm);
    assert.equal(Object.keys(listing).length, 5);
    for (const [k, role] of Object.entries(listing)) assert.equal(role, CODE_ROLES[screen[k]], `.tk-${k}`);
  });

  test('names no color, only tokens, and each of its roles is measured on code-surface at the text ratio in both themes', () => {
    for (const rule of code.tokenColors) assert.match(rule.settings.foreground, FOREGROUND);
    for (const role of Object.values(CODE_ROLES)) {
      const held = PAIRINGS.find((p) => p.fg === role && p.bg === 'code-surface' && p.need === TEXT);
      assert.ok(held && held.themes.includes('light') && held.themes.includes('dark'), `the gate measures ${role} on code-surface`);
    }
  });
});
