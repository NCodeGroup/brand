// Writes mui/instrument.json: what a Material UI theme needs from the tokens, as plain data. The theme itself, its
// createTheme call and its component overrides, belongs to the product that uses Material UI, under that product's
// type check and tests and tied to its Material UI major version (docs/decisions/1005).
import { entries, listTokens, resolveColors, resolveRole, valueOf } from './model.mjs';

const px = (css) => Number.parseFloat(css) * (css.endsWith('rem') ? 16 : 1);
const ms = (css) => Number.parseFloat(css);

/**
 * Material UI's typography variants, each set in the Instrument type role that names its use: a page's title, a
 * section, a group within one, the interface's text, the name above a part of a form. An application is not a
 * long-form page, so no variant takes title-long or heading-long. Its headings, h1 to h5, are at width 100%
 * (docs/decisions/1025), and it names its parts in sentence case (docs/decisions/1029): overline takes field, without
 * Material UI's capitals, and label is the one engraved label, the kind of a boundary. Variants not named, such as
 * caption, keep Material UI's sizes in the theme's family.
 */
export const VARIANTS = {
  h1: 'title',
  h2: 'heading',
  h3: 'subheading',
  h4: 'subheading',
  h5: 'subheading',
  h6: 'minor',
  subtitle1: 'minor',
  subtitle2: 'field',
  body1: 'ui',
  body2: 'ui',
  button: 'ui',
  overline: 'field',
  label: 'label',
  field: 'field',
  value: 'value',
  code: 'code',
  readout: 'readout',
};

/**
 * Material UI's secondary color, as the color roles it takes in both themes: the neutral text, which no tenant's
 * color drives (docs/decisions/1026). Material UI paints `main` as text on the page and its sheets, in a text or
 * outlined key, a checkbox, a switch and a tab's indicator, and as the face of a contained key; `contrastText` is the
 * key's label, and `dark` the face a touched key takes. lib/contrast.mjs measures each pairing in both themes.
 */
export const SECONDARY = { main: 'text', dark: 'text-secondary', contrastText: 'page' };

/**
 * Material UI's elevations 0 to 24, flat as an application is (docs/decisions/1022): no shadow up to 7, where Paper,
 * Card and AppBar sit, and from 8, where Menu, Popover, Drawer and Dialog sit, the one soft shadow, overlay.
 */
function shadows(tokens, theme) {
  const overlay = tokens.find((t) => t.kind === 'shadow' && t.path.split('.').at(-1) === 'overlay')[theme];
  return Array.from({ length: 25 }, (_, level) => (level < 8 ? 'none' : overlay));
}

function palette(model, theme) {
  const c = resolveColors(model, theme);
  const tone = (main, dark, on) => ({ main: c[main], dark: c[dark], contrastText: c[on] });
  return {
    mode: theme,
    primary: tone('primary', 'primary-hover', 'on-primary'),
    secondary: tone(SECONDARY.main, SECONDARY.dark, SECONDARY.contrastText),
    error: tone('danger', 'danger-hover', 'on-danger'),
    warning: { main: c.warning, contrastText: c['on-warning'] },
    info: { main: c.info, contrastText: c['on-info'] },
    success: { main: c.success, contrastText: c['on-success'] },
    background: { default: c.page, paper: c.surface },
    text: { primary: c.text, secondary: c['text-secondary'], disabled: c['text-disabled'] },
    divider: c.border,
    instrument: c,
  };
}

export function muiData(model, version) {
  const tokens = listTokens(model);
  const value = (path) => tokens.find((t) => t.path === path).light;
  const role = (name) => resolveRole(model, model.source.semantic.type[name]);
  const variants = Object.fromEntries(Object.entries(VARIANTS).map(([variant, name]) => {
    const r = role(name);
    const style = { role: name, ...r, fontFamily: r.fontFamily.map((f) => (/^[a-z-]+$/.test(f) ? f : `"${f}"`)).join(', ') };
    if (variant === 'button') Object.assign(style, { fontWeight: valueOf(model.source.base.font.weight.semibold), textTransform: 'none', lineHeight: 1 });
    if (variant === 'overline') style.textTransform = 'none';
    if (model.source.semantic.type[name].family === 'mono') style.fontFeatureSettings = '"zero" 1';
    return [variant, style];
  }));
  const family = (name) => valueOf(model.source.base.font.family[name]).map((f) => (/^[a-z-]+$/.test(f) ? f : `"${f}"`)).join(', ');
  return {
    $description:
      `What a Material UI theme takes from NCode Brand ${version}, as plain data, in the calm style an application ` +
      "takes. \"palette\" holds Material UI's palette colors for NCode's own brand, and under \"instrument\" every " +
      "semantic color role by its token name; tokens/derive.mjs derives a tenant's. \"secondary\" is the neutral " +
      'text in both themes: main is text, dark is text-secondary and contrastText is page, and no tenant color ' +
      'drives it. "typography.variants" sets each named variant in an Instrument type role: the headings h1 to h5 ' +
      'at width 100%, overline in sentence case, and label, the one engraved label, for the kind of a boundary. ' +
      '"shadows" maps the 25 elevations onto flat depth: no shadow up to 7, and from 8, under a menu, a sheet or a ' +
      'dialog, the one soft shadow, overlay. "spacing" is 8, the unit Material UI layouts are written in; "space" ' +
      'is Instrument\'s scale. "border" holds the two line widths: hair, and bold, the line of a current entry ' +
      'or a latched key. The focus ring is "focus" wide and offset, in the color instrument.focus. Lengths ' +
      'are in pixels and durations in milliseconds. Generated by build.mjs from src/tokens.source.json; do not ' +
      'edit it.',
    version,
    palette: { light: palette(model, 'light'), dark: palette(model, 'dark') },
    typography: {
      fontFamily: family('sans'),
      fontFamilyMono: family('mono'),
      fontSize: px(value('font.size.md')),
      fontWeightRegular: valueOf(model.source.base.font.weight.regular),
      fontWeightMedium: valueOf(model.source.base.font.weight.medium),
      fontWeightBold: valueOf(model.source.base.font.weight.bold),
      variants,
    },
    shape: { borderRadius: px(value('radius.control')) },
    radius: Object.fromEntries(entries(model.source.base.radius).map(([name]) => [name, px(value(`radius.${name}`))])),
    border: Object.fromEntries(entries(model.source.base.border).map(([name]) => [name, px(value(`border.${name}`))])),
    spacing: 8,
    space: Object.fromEntries(entries(model.source.base.space).map(([name]) => [name, px(value(`space.${name}`))])),
    size: Object.fromEntries(entries(model.source.base.size).map(([name]) => [name, px(value(`size.${name}`))])),
    shadows: { light: shadows(tokens, 'light'), dark: shadows(tokens, 'dark') },
    transitions: {
      duration: Object.fromEntries(entries(model.source.base.motion.duration).map(([name]) => [name, ms(value(`duration.${name}`))])),
      easing: Object.fromEntries(entries(model.source.base.motion.easing).map(([name]) => [name, value(`easing.${name}`)])),
    },
    breakpoints: Object.fromEntries(entries(model.source.base.breakpoint).map(([name]) => [name, px(value(`breakpoint.${name}`))])),
    focus: { width: px(value('size.focus-width')), offset: px(value('size.focus-gap')) },
  };
}
