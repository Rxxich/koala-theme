// «Случайная тема»: тема целиком из согласованных частей. Сначала выбирается характер (стекло, жидкое стекло,
// матовая, сияние, мягкая) - он решает, какие стили карточек, теней, кнопки подключения и анимаций сочетаются.
// Палитра - из генератора, фон - свет её же цветов или фото в тон палитре.
// Шрифты, свой CSS и автор остаются от текущей темы: шрифты клиент берёт только системные.

import { deepMerge, makeBackground, styledBase } from './defaults';
import { generatePalettes, hueName, hueOf, type Harmony } from './palette';
import { mix } from './color';
import { arc, PHOTOS, photoUrl } from '../data/gradients';
import { paletteLight } from '../data/palettes';
import type { Background, BgPattern, DeepPartial, Palette, Scheme, ThemeConfig } from './types';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const int = (a: number, b: number) => Math.round(rnd(a, b));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const chance = (p: number) => Math.random() < p;

interface Mood {
  name: string;
  harmonies: Harmony[];
  vivid: [number, number];
  /** Вероятность фото на фоне вместо света из палитры */
  photo: number;
  /** Вероятность дуги планеты в тёмной схеме */
  arc: number;
  patterns: BgPattern[];
  /** Вероятность узора поверх фона */
  pattern: number;
  patch: () => DeepPartial<ThemeConfig>;
}

const MOODS: Mood[] = [
  {
    name: 'Стекло', harmonies: ['analog', 'split', 'mono'], vivid: [0.85, 1.1], photo: 0.3, arc: 0.25, patterns: ['stars', 'topo', 'waves', 'rays', 'hex'], pattern: 0.35,
    patch: () => ({
      surfaces: {
        fill: 'glass', opacity: int(36, 55), blur: int(20, 28), saturate: int(120, 160), radius: pick([0.875, 1, 1.125]), highlight: true,
        sidebar: 'glass', sidebarIcons: pick(['line', 'tone', 'solid', 'gradient']), selected: pick(['tint', 'glow', 'gradient', 'spotlight', 'halo', 'power']), selectedHover: 'brighten', hover: 'lift',
        navActive: pick(['fill', 'gradient', 'glow', 'capsule', 'beam', 'tile', 'dot']), buttons: pick(['app', 'pill', 'soft', 'glow', 'ring', 'glass'])
      },
      shadows: { preset: pick(['soft', 'floating', 'layered', 'duo', 'deep']) },
      power: { style: pick(['ring', 'glass', 'aura', 'waves', 'sphere', 'globe', 'caustic', 'pearl', 'rocket', 'vinyl', 'lava', 'koala']), glow: int(0, 45) },
      motion: { easing: 'smooth', entrance: pick(['rise', 'blur', 'fade', 'slide']), popups: pick(['spring', 'goo']) }
    })
  },
  {
    // Преломление видно на линиях, поэтому узор есть всегда и не растворяется к краям
    name: 'Жидкое стекло', harmonies: ['analog', 'mono'], vivid: [0.85, 1.1], photo: 0, arc: 0, patterns: ['topo', 'waves', 'grid', 'diagonal', 'hex'], pattern: 1,
    patch: () => ({
      surfaces: {
        fill: 'glass', opacity: int(22, 34), blur: 1, saturate: 145, radius: pick([1, 1.125, 1.25]), highlight: true, liquid: true, liquidProfile: 'fold', liquidStrength: 30, liquidEdge: 12, liquidFoldBlur: 1.5,
        sidebar: 'glass', sidebarIcons: pick(['line', 'solid']), selected: pick(['glow', 'tint']), hover: 'lift', navActive: 'liquid', navOpacity: 22, buttons: 'liquid'
      },
      shadows: { preset: 'layered' },
      power: { style: chance(0.2) ? 'daynight' : 'toggle', toggleLook: pick(['glass', 'orb', 'filament']), dayScene: pick(['hills', 'clouds', 'city', 'sea']), glow: 0 },
      motion: { easing: 'smooth', entrance: 'fade', popups: 'goo' }
    })
  },
  {
    name: 'Матовая', harmonies: ['neutral', 'mono', 'analog'], vivid: [0.8, 1.05], photo: 0, arc: 0, patterns: ['dots', 'grid', 'cross', 'diagonal', 'halftone'], pattern: 0.35,
    patch: () => ({
      surfaces: {
        fill: 'solid', opacity: 100, blur: 0, radius: pick([0.625, 0.75, 0.875]), highlight: false,
        sidebar: pick(['solid', 'cards']), sidebarIcons: pick(['line', 'solid']), selected: pick(['tint', 'outline', 'solid', 'bar', 'neutral', 'halo']), selectedHover: 'none', hover: 'border',
        navActive: pick(['solid', 'bar', 'fill', 'outline', 'tile', 'dot']), buttons: pick(['app', 'soft', 'invert', 'glass'])
      },
      shadows: { preset: pick(['soft', 'layered', 'crisp']), intensity: int(60, 90) },
      power: { style: pick(['minimal', 'ring', 'eclipse', 'waves', 'lock', 'radar', 'vinyl', 'beer']), glow: 0 },
      motion: { easing: pick(['smooth', 'snappy']), entrance: 'fade' }
    })
  },
  {
    name: 'Сияние', harmonies: ['analog', 'split'], vivid: [1.05, 1.25], photo: 0, arc: 0.6, patterns: ['stars', 'stars', 'rays'], pattern: 0.6,
    patch: () => ({
      mode: 'dark',
      surfaces: {
        fill: 'glass', opacity: int(30, 42), blur: int(20, 28), saturate: int(140, 170), radius: pick([0.875, 1]), highlight: true,
        sidebar: 'glass', sidebarIcons: pick(['line', 'tone']), selected: pick(['glow', 'aurora', 'halo']), selectedHover: 'glow', hover: 'glow', navActive: pick(['glow', 'beam', 'dot']), buttons: pick(['pill', 'glow', 'ring'])
      },
      shadows: { preset: 'ambient', intensity: int(60, 90) },
      power: { style: pick(['ring', 'eclipse', 'aura', 'sphere', 'globe', 'blackhole', 'lava', 'pearl', 'rocket']), glow: int(20, 45) },
      motion: { easing: 'smooth', entrance: 'blur', popups: 'spring' }
    })
  },
  {
    name: 'Мягкая', harmonies: ['analog', 'mono'], vivid: [0.6, 0.85], photo: 0.25, arc: 0, patterns: ['circles', 'topo', 'halftone'], pattern: 0.25,
    patch: () => ({
      surfaces: {
        fill: 'glass', opacity: int(60, 76), blur: int(16, 24), saturate: int(105, 130), radius: pick([1.125, 1.25]), highlight: true,
        sidebar: pick(['glass', 'cards']), sidebarIcons: pick(['tone', 'solid', 'color']), selected: pick(['tint', 'gradient', 'bar']), selectedHover: 'brighten', hover: 'lift', navActive: pick(['capsule', 'tile']), buttons: 'pill'
      },
      shadows: { preset: pick(['floating', 'soft']) },
      power: { style: pick(['glass', 'aura', 'waves', 'caustic', 'pearl', 'koala', 'beer', 'daynight']), dayScene: pick(['hills', 'clouds', 'sea']), glow: int(0, 35) },
      motion: { easing: 'smooth', entrance: pick(['rise', 'scale', 'pop']), popups: 'spring' }
    })
  }
];

/** Фон схемы - свет цветов её же палитры: так он гарантированно сочетается с карточками */
function paletteBackground(p: Palette, scheme: Scheme, mood: Mood, pattern: BgPattern | null): Background {
  const dark = scheme === 'dark';
  const bg: Partial<Background> = dark && chance(mood.arc)
    ? arc(p.background, mix(p.background, '#000000', 0.35), mix(p.primary, '#ffffff', 0.55), mix(p.background, p.primary, 0.75), mix(p.background, p.primary, 0.24))
    : paletteLight(p, scheme, chance(0.5));
  const lines = mood.name === 'Жидкое стекло';
  if (pattern) Object.assign(bg, { pattern, patternOpacity: pattern === 'stars' ? (dark ? 85 : 0) : ['diagonal', 'hex', 'rays'].includes(pattern) ? (lines ? 26 : 18) : lines ? 32 : dark ? 24 : 20, patternFade: !lines });
  return makeBackground(bg);
}

export function randomTheme(current: ThemeConfig): ThemeConfig {
  const mood = pick(MOODS);
  // Фото выбираем до палитры: оттенок акцента берём из тона тёмного снимка
  const photos = chance(mood.photo) ? { dark: pick(PHOTOS.filter((x) => x.scheme === 'dark')), light: pick(PHOTOS.filter((x) => x.scheme === 'light')) } : null;
  const gen = generatePalettes({ hue: photos ? hueOf(photos.dark.tone) : undefined, harmony: pick(mood.harmonies), vivid: rnd(...mood.vivid) });

  const pattern = chance(mood.pattern) ? pick(mood.patterns) : null;
  const cfg = deepMerge(styledBase(), {
    ...mood.patch(),
    name: `${hueName(gen.hue)} - ${mood.name.toLowerCase()}`,
    author: current.author,
    palette: { light: gen.light, dark: gen.dark },
    map: { show: !photos && !pattern && chance(0.25), opacity: int(20, 35), tintPrimary: true },
    flags: pick<DeepPartial<ThemeConfig['flags']>>([{ style: 'app' }, { style: 'round', size: 22 }, { style: 'edge', size: 84, opacity: 90 }, { style: 'aura', size: 130, opacity: 42, blur: 20 }])
  } as DeepPartial<ThemeConfig>);

  for (const scheme of ['light', 'dark'] as const) {
    const ph = photos?.[scheme];
    cfg.background[scheme] = ph
      ? makeBackground({ kind: 'image', imageUrl: photoUrl(ph.id), color: ph.tone, imageDim: scheme === 'dark' ? int(25, 40) : int(10, 20), blurPages: true })
      : paletteBackground(cfg.palette[scheme], scheme, mood, pattern);
  }
  cfg.fonts = structuredClone(current.fonts);
  cfg.extras.customCss = current.extras.customCss;
  cfg.extras.noProfileEdit = current.extras.noProfileEdit;
  return cfg;
}
