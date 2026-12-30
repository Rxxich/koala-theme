// Готовые палитры. Каждая - пара (светлая + тёмная), чтобы тема выглядела цельно в обоих режимах.

import { derivePalette } from '../lib/palette';
import { APP_PALETTE } from '../lib/defaults';
import { mix } from '../lib/color';
import { gradientById } from './gradients';
import type { Background, Palette, Scheme } from '../lib/types';

export interface PalettePreset {
  id: string;
  name: string;
  light: Palette;
  dark: Palette;
}

const pair = (id: string, name: string, light: Parameters<typeof derivePalette>[1], dark: Parameters<typeof derivePalette>[1]): PalettePreset => ({
  id, name, light: derivePalette('light', light), dark: derivePalette('dark', dark)
});

/** Палитра темы Koala Sage & Night (custom.css) - значения перенесены один в один */
const sage: Palette = {
  background: '#ebf2ee', foreground: '#13221a', card: '#fbfefc', popover: '#ffffff',
  primary: '#177c52', primaryForeground: '#ffffff', secondary: '#eef4f1', mutedForeground: '#57685e',
  accent: '#def1e5', border: '#dce5e0', stroke: '#c4d2ca',
  destructive: '#d2384a', success: '#2d8949', warning: '#b8892d',
  powerOnStart: '#85e0be', powerOnEnd: '#177c52', powerOnStroke: '#177c52',
  powerOffStart: '#b3beb7', powerOffEnd: '#7f8d85', powerOffStroke: '#a9b4ae'
};
const night: Palette = {
  background: '#090a0f', foreground: '#e6ebf2', card: '#131a24', popover: '#151d28',
  primary: '#8ab8ee', primaryForeground: '#090a0f', secondary: '#1a2230', mutedForeground: '#8f9bab',
  accent: '#1c2838', border: '#1f2733', stroke: '#2e3949',
  destructive: '#ec7f9c', success: '#3dbb83', warning: '#e8b26a',
  powerOnStart: '#dbe8ff', powerOnEnd: '#6f9fdc', powerOnStroke: '#8ab8ee',
  powerOffStart: '#5d6878', powerOffEnd: '#3c4552', powerOffStroke: '#4c5868'
};

export const PALETTES: PalettePreset[] = [
  { id: 'app', name: 'Koala Clash', light: { ...APP_PALETTE.light }, dark: { ...APP_PALETTE.dark } },
  pair('koala', 'Koala+',{ background: '#eef2f8', primary: '#3b5bdb', powerOnStart: '#7ee0b5', powerOnEnd: '#1f9d6b', powerOffStart: '#f3b1aa', powerOffEnd: '#e0645a' },
    { background: '#0a0e15', primary: '#8ab4ff', powerOnStart: '#7ef0c4', powerOnEnd: '#22b37d', powerOffStart: '#f2a69d', powerOffEnd: '#d9574c' }),
  pair('graphite', 'Графит', { background: '#f3f4f6', foreground: '#17181b', card: '#ffffff', primary: '#4a58c9', powerOnStart: '#a9b6ff', powerOnEnd: '#5b6cf0', powerOffStart: '#c3c7cf', powerOffEnd: '#8f949e' },
    { background: '#0b0c0e', foreground: '#ecedf0', card: '#141519', popover: '#1a1b20', primary: '#9aa8ff', primaryForeground: '#0b0c0e', powerOnStart: '#b7c1ff', powerOnEnd: '#6a7bf5', powerOffStart: '#474b55', powerOffEnd: '#26282e', stroke: '#2a2c33', border: '#1e2025' }),
  pair('pearl', 'Жемчуг', { background: '#f2f0ec', foreground: '#1f1d19', card: '#fffefb', primary: '#5b554a', powerOnStart: '#ffffff', powerOnEnd: '#cfc9bd', powerOffStart: '#c9c4ba', powerOffEnd: '#9a958a' },
    { background: '#0c0c0b', foreground: '#f1efea', card: '#161615', popover: '#1c1c1a', primary: '#e7e2d8', primaryForeground: '#16150f', powerOnStart: '#ffffff', powerOnEnd: '#cdc7ba', powerOffStart: '#4a4843', powerOffEnd: '#292825', stroke: '#2e2d2a', border: '#21201e' }),
  pair('ocean', 'Океан', { background: '#ecf5fa', foreground: '#0b2233', primary: '#0077b6', powerOnStart: '#7fdcf0', powerOnEnd: '#0077b6' },
    { background: '#04111d', foreground: '#dcecf7', primary: '#4cc9f0', powerOnStart: '#90f1ff', powerOnEnd: '#0096c7' }),
  pair('sunset', 'Закат', { background: '#fff4ec', foreground: '#2b160c', primary: '#c2410c', powerOnStart: '#ffc078', powerOnEnd: '#f03e3e' },
    { background: '#170d10', foreground: '#f8e9e1', primary: '#ff8c42', powerOnStart: '#ffd166', powerOnEnd: '#ff5e62' }),
  pair('forest', 'Лес', { background: '#eff4ec', foreground: '#132013', primary: '#2f6b3a', powerOnStart: '#a9e5a0', powerOnEnd: '#2f9e44' },
    { background: '#0a110c', foreground: '#e1ecdf', primary: '#7fcf8c', powerOnStart: '#b2f2bb', powerOnEnd: '#2f9e44' }),
  pair('nord', 'Nord', { background: '#eceff4', foreground: '#2e3440', primary: '#5e81ac', powerOnStart: '#8fbcbb', powerOnEnd: '#5e81ac', powerOffStart: '#d08770', powerOffEnd: '#bf616a' },
    { background: '#242933', foreground: '#eceff4', card: '#2e3440', popover: '#3b4252', primary: '#88c0d0', powerOnStart: '#8fbcbb', powerOnEnd: '#5e81ac', powerOffStart: '#d08770', powerOffEnd: '#bf616a' }),
  pair('mono', 'Монохром', { background: '#f4f4f5', foreground: '#18181b', card: '#ffffff', primary: '#18181b', powerOnStart: '#d4d4d8', powerOnEnd: '#27272a' },
    { background: '#09090b', foreground: '#fafafa', card: '#131316', primary: '#fafafa', powerOnStart: '#fafafa', powerOnEnd: '#71717a' }),
  pair('lime', 'Графит и лайм', { background: '#f2f5ee', foreground: '#161a12', primary: '#4d7c0f', powerOnStart: '#d9f99d', powerOnEnd: '#65a30d' },
    { background: '#0c0e0d', foreground: '#ecefe8', card: '#141716', primary: '#c6f432', primaryForeground: '#0c0e0d', powerOnStart: '#e4ff7a', powerOnEnd: '#7cb518' }),
  pair('aurora', 'Сияние', { background: '#edf9f6', foreground: '#0f2420', primary: '#0f9f83', powerOnStart: '#6ee7cf', powerOnEnd: '#7048e8' },
    { background: '#04050b', foreground: '#e6eaf3', card: '#11141f', primary: '#6ee7cf', powerOnStart: '#2df5b0', powerOnEnd: '#7d5cff' }),
  pair('mocha', 'Мокко', { background: '#eff1f5', foreground: '#4c4f69', card: '#ffffff', primary: '#8839ef', powerOnStart: '#94e2d5', powerOnEnd: '#40a02b', powerOffStart: '#f5c2e7', powerOffEnd: '#d20f39' },
    { background: '#1e1e2e', foreground: '#cdd6f4', card: '#252536', popover: '#2b2b3d', primary: '#cba6f7', powerOnStart: '#94e2d5', powerOnEnd: '#a6e3a1', powerOffStart: '#f5c2e7', powerOffEnd: '#f38ba8' }),
  pair('tokyo-night', 'Ночной Токио', { background: '#e6e7ed', foreground: '#343b59', primary: '#34548a', powerOnStart: '#7dcfff', powerOnEnd: '#2e7de9' },
    { background: '#16161e', foreground: '#c0caf5', card: '#1f2030', popover: '#24283b', primary: '#7aa2f7', powerOnStart: '#7dcfff', powerOnEnd: '#bb9af7', powerOffStart: '#ff9e64', powerOffEnd: '#f7768e' }),
  pair('rose-gold', 'Розовое золото', { background: '#fbf3f0', foreground: '#2f1f1c', card: '#fffaf8', primary: '#b4636b', powerOnStart: '#f6c9a8', powerOnEnd: '#c97b84' },
    { background: '#161012', foreground: '#f4e6e2', card: '#211a1c', primary: '#e8a598', primaryForeground: '#161012', powerOnStart: '#f7d1b5', powerOnEnd: '#c97b84' }),
  pair('matcha', 'Матча', { background: '#f3f4ec', foreground: '#1f2418', card: '#fbfcf6', primary: '#5b7b2e', powerOnStart: '#cfe3a1', powerOnEnd: '#6d8f3a' },
    { background: '#11140e', foreground: '#e3e8d8', card: '#1a1e15', primary: '#a9c97a', primaryForeground: '#11140e', powerOnStart: '#d4ecaa', powerOnEnd: '#6d8f3a' }),
  pair('terracotta', 'Терракота', { background: '#f8efe8', foreground: '#2d1c14', card: '#fdf7f2', primary: '#b4532a', powerOnStart: '#f2b880', powerOnEnd: '#c2410c' },
    { background: '#150e0b', foreground: '#f2e3d8', card: '#211713', primary: '#e98a5c', primaryForeground: '#150e0b', powerOnStart: '#fbc596', powerOnEnd: '#c2410c' }),
  pair('glacier', 'Ледник', { background: '#eef5f9', foreground: '#11283a', card: '#fbfdff', primary: '#2b6cb0', powerOnStart: '#b8e6f5', powerOnEnd: '#3b8fd1' },
    { background: '#071017', foreground: '#dcebf5', card: '#0f1b25', primary: '#8fd3f4', primaryForeground: '#071017', powerOnStart: '#c9f1ff', powerOnEnd: '#4aa3df' }),
  pair('indigo', 'Индиго', { background: '#f1f2fb', foreground: '#161a3a', primary: '#3f3fbf', powerOnStart: '#a5b4fc', powerOnEnd: '#4f46e5' },
    { background: '#0a0b1a', foreground: '#e2e4fb', card: '#13152b', primary: '#8c9bff', powerOnStart: '#c7d2fe', powerOnEnd: '#6366f1' }),
  pair('lilac', 'Сирень', { background: '#f8f4fb', foreground: '#2a1e33', primary: '#8e4fc2', powerOnStart: '#e5c8f5', powerOnEnd: '#a35fd6' },
    { background: '#120d17', foreground: '#efe4f6', card: '#1c1523', primary: '#d2a8f0', primaryForeground: '#120d17', powerOnStart: '#ecd5fa', powerOnEnd: '#a35fd6' }),
  pair('ocean-deep', 'Глубина', { background: '#edf3f7', foreground: '#0c1f2c', primary: '#00668a', powerOnStart: '#00c2c7', powerOnEnd: '#005f8f' },
    { background: '#020b12', foreground: '#d3e6ef', card: '#08161f', popover: '#0c1e29', primary: '#36d6e7', primaryForeground: '#020b12', powerOnStart: '#5ff5f0', powerOnEnd: '#0083b8' }),
  pair('sand', 'Песок', { background: '#f7f2e9', foreground: '#2b2418', card: '#fdfaf4', primary: '#8a6a2e', powerOnStart: '#e9d29a', powerOnEnd: '#b08944' },
    { background: '#12100b', foreground: '#efe6d3', card: '#1c1912', primary: '#d9bf86', primaryForeground: '#12100b', powerOnStart: '#efdcae', powerOnEnd: '#b08944' }),
  pair('burgundy', 'Бургунди', { background: '#f7f0f0', foreground: '#2a1416', primary: '#8c1c2c', powerOnStart: '#e8a0a8', powerOnEnd: '#9f2337' },
    { background: '#110709', foreground: '#f2e2e4', card: '#1d0f12', primary: '#e36a7d', powerOnStart: '#f4b6bf', powerOnEnd: '#a82a40' }),
  pair('slate', 'Сланец', { background: '#f1f3f5', foreground: '#1a1f26', card: '#ffffff', primary: '#475569', powerOnStart: '#94a3b8', powerOnEnd: '#334155' },
    { background: '#0c0f13', foreground: '#e3e7ec', card: '#151a20', primary: '#a7b4c6', primaryForeground: '#0c0f13', powerOnStart: '#cbd5e1', powerOnEnd: '#64748b' }),
  pair('emerald-night', 'Изумрудная ночь', { background: '#eef6f2', foreground: '#0f241b', primary: '#047857', powerOnStart: '#6ee7b7', powerOnEnd: '#059669' },
    { background: '#03100b', foreground: '#d8f0e5', card: '#0a1d15', primary: '#34d399', primaryForeground: '#03100b', powerOnStart: '#a7f3d0', powerOnEnd: '#10b981', powerOffStart: '#3d5a4e', powerOffEnd: '#1d2e27' }),
  pair('cobalt', 'Кобальт', { background: '#f1f4fc', foreground: '#0d1533', card: '#ffffff', primary: '#1d4ff0', powerOnStart: '#8fb4ff', powerOnEnd: '#1d4ff0' },
    { background: '#05070e', foreground: '#e8edfb', card: '#0e1322', popover: '#131a2d', primary: '#5b8cff', primaryForeground: '#ffffff', powerOnStart: '#a9c6ff', powerOnEnd: '#2f62ff' }),
  pair('ultraviolet', 'Ультрафиолет', { background: '#f6f3fd', foreground: '#1b1233', card: '#ffffff', primary: '#6a2ff0', powerOnStart: '#c4a8ff', powerOnEnd: '#6a2ff0' },
    { background: '#09070f', foreground: '#ece7f8', card: '#151122', popover: '#1b162b', primary: '#a585ff', primaryForeground: '#120b24', powerOnStart: '#d6c5ff', powerOnEnd: '#7a45ff' }),
  pair('cherry', 'Вишня', { background: '#fdf3f5', foreground: '#2c0d16', card: '#ffffff', primary: '#d11f4b', powerOnStart: '#ffa9bd', powerOnEnd: '#e02a57' },
    { background: '#0e0609', foreground: '#f8e6ea', card: '#1b0f14', popover: '#23141a', primary: '#ff6b8b', primaryForeground: '#22060d', powerOnStart: '#ffb3c4', powerOnEnd: '#f0335f' }),
  pair('amber', 'Янтарь', { background: '#fbf6ea', foreground: '#2a1d06', card: '#fffdf7', primary: '#a86400', powerOnStart: '#ffd675', powerOnEnd: '#e8920c' },
    { background: '#0d0a06', foreground: '#f5ecdc', card: '#1a150d', popover: '#221b11', primary: '#ffb938', primaryForeground: '#1d1201', powerOnStart: '#ffe09a', powerOnEnd: '#f39a10' }),
  pair('orange', 'Графит и апельсин', { background: '#f4f4f3', foreground: '#1b1a18', card: '#ffffff', primary: '#d8480a', primaryForeground: '#ffffff', powerOnStart: '#ffb27d', powerOnEnd: '#f0540f' },
    { background: '#0c0c0d', foreground: '#f0eeec', card: '#161617', popover: '#1d1d1f', primary: '#ff7a3d', primaryForeground: '#1f0a00', powerOnStart: '#ffb48c', powerOnEnd: '#ff5a14', stroke: '#2d2c2d' }),
  pair('mint', 'Мята', { background: '#eff9f5', foreground: '#0d2a21', card: '#ffffff', primary: '#0b8a68', powerOnStart: '#92efcf', powerOnEnd: '#12a880' },
    { background: '#0a0f10', foreground: '#e3f1ed', card: '#131b1c', popover: '#192324', primary: '#74e8c4', primaryForeground: '#06231a', powerOnStart: '#b4f8e0', powerOnEnd: '#25c598' }),
  pair('peach', 'Персик', { background: '#fdf5f0', foreground: '#35190f', card: '#fffdfb', primary: '#d2512c', primaryForeground: '#ffffff', powerOnStart: '#ffc9a8', powerOnEnd: '#f4754a' },
    { background: '#120d0d', foreground: '#f9e9e2', mutedForeground: '#c2a89f', card: '#1e1717', popover: '#271e1d', primary: '#ffa583', primaryForeground: '#2b0f04', powerOnStart: '#ffd4bd', powerOnEnd: '#f77d52' }),
  pair('cinema', 'Бирюза и медь', { background: '#f1f5f5', foreground: '#0f2224', card: '#ffffff', primary: '#0e7680', powerOnStart: '#ffc08a', powerOnEnd: '#d2622a' },
    { background: '#080b0e', foreground: '#e4eef0', card: '#11171b', popover: '#171f24', primary: '#4fc3cb', primaryForeground: '#03181a', powerOnStart: '#ffc796', powerOnEnd: '#dd6b30' }),
  { id: 'sage-night', name: 'Шалфей и ночь', light: sage, dark: night }
];

export const paletteById = (id: string) => PALETTES.find((p) => p.id === id);

/** Готовые фоны к палитрам: шаблоны, подобранные к цветам палитры */
const COMPANION: Record<string, Partial<Record<Scheme, string>>> = {
  koala: { dark: 'horizon', light: 'sky' },
  graphite: { dark: 'graphite', light: 'stone' },
  pearl: { dark: 'smoke', light: 'pearl' },
  mono: { dark: 'spotlight', light: 'stone' },
  slate: { dark: 'graphite', light: 'mist' },
  ocean: { dark: 'abyss', light: 'sky' },
  'ocean-deep': { dark: 'lagoon', light: 'glacier' },
  glacier: { dark: 'abyss', light: 'glacier' },
  sunset: { dark: 'ember', light: 'dawn' },
  aurora: { dark: 'polar', light: 'glacier' },
  forest: { dark: 'pine', light: 'sage' },
  'emerald-night': { dark: 'pine', light: 'sage' },
  'sage-night': { light: 'sage' },
  indigo: { dark: 'indigo', light: 'lilac' },
  'tokyo-night': { dark: 'dusk', light: 'lilac' },
  lilac: { dark: 'plum', light: 'lilac' },
  burgundy: { dark: 'velvet', light: 'blush' },
  'rose-gold': { dark: 'dusk', light: 'blush' },
  terracotta: { dark: 'copper', light: 'linen' },
  sand: { dark: 'smoke', light: 'linen' },
  cobalt: { dark: 'cobalt', light: 'clear-day' },
  ultraviolet: { dark: 'ultraviolet', light: 'evening' },
  cherry: { dark: 'cherry', light: 'blush' },
  amber: { dark: 'amber', light: 'butter' },
  orange: { dark: 'graphite', light: 'stone' },
  mint: { dark: 'polar', light: 'mint' },
  peach: { dark: 'copper', light: 'peach' },
  cinema: { dark: 'two-lights', light: 'mist' }
};

/** Фон к палитре: подобранный шаблон, а у палитр без него - свет её акцента и цвета кнопки из-за краёв окна */
export function paletteBackground(pp: PalettePreset, scheme: Scheme): Partial<Background> {
  const own = gradientById(COMPANION[pp.id]?.[scheme] ?? '');
  return own ? own.bg : paletteLight(pp[scheme], scheme);
}

/** Свет цветами палитры: акцент сверху из-за угла, цвет кнопки снизу. mirror - с другой стороны */
export function paletteLight(p: Palette, scheme: Scheme, mirror = false): Partial<Background> {
  const k = scheme === 'dark' ? 0.4 : 0.34;
  const x = (v: number) => (mirror ? 100 - v : v);
  return {
    kind: 'mesh', color: p.background, noise: 4, blobs: [
      { color: mix(p.background, p.primary, k), x: x(12), y: -14, size: 88, height: 78 },
      { color: mix(p.background, p.powerOnEnd, k * 0.62), x: x(98), y: 112, size: 96, height: 72 },
      { color: mix(p.background, p.primary, k * 0.4), x: x(70), y: -12, size: 90, height: 64 }
    ]
  };
}

/** Полоска цветов для превью палитры */
export function swatchStrip(p: Palette): string[] {
  return [p.background, p.card, p.primary, p.powerOnStart, p.powerOnEnd];
}

export type { Scheme };
