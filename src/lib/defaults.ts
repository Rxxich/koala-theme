// Настройки по умолчанию и слияние частичных пресетов с полным конфигом.
//
// defaultConfig() - тема "как в Koala Clash": палитра и всё оформление совпадают со стандартными
// стилями клиента, поэтому из неё получается почти пустой CSS. Пользователь меняет то, что хочет.
// styledBase() - аккуратная основа для шаблонов конструктора (стекло, тени, анимации).

import { mix, parseColor } from './color';
import type { Background, CardGradientPreset, DeepPartial, Divider, GradientStop, MeshBlob, Palette, Scheme, Surfaces, TextShadow, TextShadowLayer, TextShadowTarget, ThemeConfig } from './types';

/** Стандартная палитра клиента (assets/main.css: :root и .dark), переведённая из OKLCH в HEX */
export const APP_PALETTE: Record<Scheme, Palette> = {
  light: {
    background: '#ffffff', foreground: '#0a0a0a', card: '#fafafa', popover: '#ffffff',
    primary: '#171717', primaryForeground: '#fafafa', secondary: '#f5f5f5', mutedForeground: '#737373',
    accent: '#fafafa', border: '#e5e5e5', stroke: '#fafafa',
    destructive: '#e40016', success: '#00a447', warning: '#f69e00',
    powerOnStart: '#00ff77', powerOnEnd: '#00ca5e', powerOnStroke: '#b7ffe0',
    powerOffStart: '#ffd0c9', powerOffEnd: '#f6716a', powerOffStroke: '#f1b4af'
  },
  dark: {
    background: '#0a0a0a', foreground: '#fafafa', card: '#364e6e', popover: '#171717',
    primary: '#e5e5e5', primaryForeground: '#171717', secondary: '#262626', mutedForeground: '#a1a1a1',
    accent: '#3a516e', border: '#ffffff1a', stroke: '#4a6282',
    destructive: '#ff6568', success: '#008139', warning: '#f69e00',
    powerOnStart: '#00ff77', powerOnEnd: '#05bc5a', powerOnStroke: '#50d776',
    powerOffStart: '#f76c66', powerOffEnd: '#6d2b28', powerOffStroke: '#a85f5a'
  }
};

/** Цвет корневого контейнера, который клиент задаёт инлайн-стилем (App.tsx) */
export const APP_WRAPPER: Record<Scheme, string> = { light: '#c5d4f1', dark: '#080f16' };

export const isAppPalette = (p: Palette, scheme: Scheme) =>
  (Object.keys(APP_PALETTE[scheme]) as (keyof Palette)[]).every((k) => p[k].toLowerCase() === APP_PALETTE[scheme][k]);

/** Тень текста: по умолчанию выключена и стоит у заголовков */
export const textShadowLayer = (over: Partial<TextShadowLayer> = {}): TextShadowLayer => ({
  style: 'none', targets: ['titles'], color: 'auto', custom: '#000000', blur: 100, distance: 100, angle: 90, opacity: 60, ...over
});
/** Сколько теней текста можно добавить */
export const TEXT_SHADOW_MAX = 3;
const TEXT_SHADOW_STYLES: TextShadow[] = ['none', 'soft', 'glow'];
const TEXT_SHADOW_TARGETS: TextShadowTarget[] = ['titles', 'subscription', 'numbers', 'timer', 'speed', 'servers', 'ping', 'groups', 'menu', 'muted', 'buttons', 'all'];

export function makeBackground(over: Partial<Background> = {}): Background {
  return {
    kind: 'app',
    color: '#0b0f17',
    angle: 160,
    stops: [{ color: '#1b2735', pos: 0 }, { color: '#090a0f', pos: 100 }],
    radialShape: 'ellipse',
    radialX: 50,
    radialY: 100,
    blobs: [
      { color: '#3b82f6', x: 15, y: 20, size: 55 },
      { color: '#a855f7', x: 85, y: 25, size: 50 },
      { color: '#14b8a6', x: 50, y: 95, size: 60 }
    ],
    imageUrl: '',
    imageFit: 'cover',
    imageX: 50,
    imageY: 50,
    imageBlur: 0,
    imageDim: 30,
    imageOpacity: 100,
    blurPages: false,
    blurPagesAmount: 24,
    animation: 'none',
    animSpeed: 30,
    noise: 0,
    pattern: 'none',
    patternOpacity: 14,
    patternScale: 100,
    patternFade: true,
    vignette: 0,
    ...over
  };
}

/** Форма градиента карточек - то, что ставит заготовка вместе с точками */
export type CardGradientShape = Pick<Surfaces, 'gradientKind' | 'gradientAngle' | 'gradientX' | 'gradientY'>;
const linear = (angle: number): CardGradientShape => ({ gradientKind: 'linear', gradientAngle: angle, gradientX: 50, gradientY: 0 });
const radial = (x: number, y: number): CardGradientShape => ({ gradientKind: 'radial', gradientAngle: 180, gradientX: x, gradientY: y });

/** Заготовки градиента карточек: точки цвета - из палитры схемы, поэтому меняются вместе с ней */
export const CARD_GRADIENTS: Record<CardGradientPreset, { label: string; shape: CardGradientShape; stops: (p: Palette) => GradientStop[] }> = {
  lighter: { label: 'Светлее сверху', shape: linear(180), stops: (p) => [{ color: mix(p.card, p.foreground, 0.12), pos: 0 }, { color: p.card, pos: 100 }] },
  deep: { label: 'Глубже книзу', shape: linear(180), stops: (p) => [{ color: p.card, pos: 0 }, { color: mix(p.card, p.background, 0.7), pos: 100 }] },
  accent: { label: 'Акцент', shape: linear(160), stops: (p) => [{ color: mix(p.card, p.primary, 0.45), pos: 0 }, { color: p.card, pos: 75 }] },
  corner: { label: 'Свет из угла', shape: radial(0, 0), stops: (p) => [{ color: mix(p.card, p.primary, 0.5), pos: 0 }, { color: p.card, pos: 60 }] },
  halo: { label: 'Ореол', shape: radial(50, 0), stops: (p) => [{ color: mix(p.card, p.powerOnStart, 0.45), pos: 0 }, { color: p.card, pos: 70 }] },
  floor: { label: 'Свет снизу', shape: radial(50, 100), stops: (p) => [{ color: mix(p.card, p.primary, 0.42), pos: 0 }, { color: p.card, pos: 65 }] },
  duo: { label: 'Два цвета', shape: linear(125), stops: (p) => [{ color: mix(p.card, p.powerOnStart, 0.34), pos: 0 }, { color: p.card, pos: 48 }, { color: mix(p.card, p.powerOnEnd, 0.4), pos: 100 }] },
  slant: { label: 'Наискосок', shape: linear(135), stops: (p) => [{ color: mix(p.card, p.foreground, 0.16), pos: 0 }, { color: mix(p.card, p.foreground, 0.04), pos: 42 }, { color: mix(p.card, p.background, 0.55), pos: 100 }] }
};

/** Точки градиента карточек для схемы: у заготовки - от текущей палитры, иначе свои */
export const cardStops = (s: Surfaces, p: Palette, scheme: Scheme): GradientStop[] =>
  s.gradientPreset ? CARD_GRADIENTS[s.gradientPreset].stops(p) : s.gradientStops[scheme];

/** Включить заготовку градиента: её форма и точки, которые дальше следуют за палитрой */
export function applyCardGradient(s: Surfaces, id: CardGradientPreset) {
  Object.assign(s, CARD_GRADIENTS[id].shape, { gradient: true, gradientPreset: id });
}

/** Отвязать градиент от заготовки перед правкой точек: точки обеих схем фиксируются такими, какие они сейчас */
export function detachCardGradient(c: ThemeConfig) {
  const s = c.surfaces;
  if (!s.gradientPreset) return;
  s.gradientStops = { light: cardStops(s, c.palette.light, 'light'), dark: cardStops(s, c.palette.dark, 'dark') };
  s.gradientPreset = '';
}

/** Тема "как в Koala Clash" - стартовая точка конструктора */
export function defaultConfig(): ThemeConfig {
  return {
    version: 1,
    name: 'Моя тема',
    author: '',
    description: '',
    mode: 'both',
    palette: { light: { ...APP_PALETTE.light }, dark: { ...APP_PALETTE.dark } },
    background: {
      light: makeBackground({ color: APP_WRAPPER.light, stops: [{ color: '#f6f8fc', pos: 0 }, { color: '#dfe7f6', pos: 100 }] }),
      dark: makeBackground({ color: APP_WRAPPER.dark })
    },
    map: { show: true, opacity: 65, grayscale: 0, hue: 0, brightness: 100, tintPrimary: false, blurPages: true },
    surfaces: {
      custom: false, fill: 'glass', grain: 0, liquid: false, liquidStrength: 18, liquidEdge: 20, liquidProfile: 'smooth', liquidFoldBlur: 1.5, liquidSmooth: 'off', liquidRainbow: 0,
      liquidLens: 0, liquidReflect: 'off', liquidReflectShine: 50, liquidReflectWidth: 8,
      liquidLight: false, liquidRim: 10, liquidReach: 30, liquidShine: 170, liquidRimAlways: false, liquidLightDiffuse: false, liquidGlow: true, liquidEdgeLight: 0,
      glassMemory: { glass: { opacity: -1, blur: -1, saturate: -1 }, liquid: { opacity: -1, blur: -1, saturate: -1 }, light: { opacity: -1, blur: -1, saturate: -1 } },
      opacity: 50, blur: 24, saturate: 100, borderWidth: 1, borderOpacity: 100, radius: 0.625,
      gradient: false, gradientKind: 'soft', gradientAngle: 180, gradientX: 50, gradientY: 0,
      gradientStops: { light: CARD_GRADIENTS.lighter.stops(APP_PALETTE.light), dark: CARD_GRADIENTS.lighter.stops(APP_PALETTE.dark) }, gradientPreset: '',
      highlight: false, highlightBottom: false, borderColor: 'auto', borderCustom: '#7c8cff', sidebar: 'app', sidebarIcons: 'app', navActive: 'app', navRadius: 12, navOpacity: 14, navColor: 'auto', navCustom: '#7c8cff', settingsNav: 'same', settingsNavText: 45,
      selected: 'app', selectedHover: 'none', selectedColor: 'auto', selectedCustom: '#7c8cff', hover: 'app', groupHover: 'app', hoverColor: 'auto', hoverCustom: '#7c8cff',
      profileSelected: 'app', profileSelectedHover: 'none', profileHover: 'app', profileSwitch: 'app', profileColor: 'auto', profileCustom: '#7c8cff',
      iconPlate: 'app', iconColor: 'auto', iconCustom: '#7c8cff', iconShape: 'app', iconPad: 5, iconHover: false, buttons: 'app', buttonsPlain: 'same', buttonsRadius: 14, buttonsOpacity: 72, buttonsColor: 'auto', buttonsCustom: '#7c8cff'
    },
    dividers: {
      h: { style: 'app', color: 'auto', custom: '#7c8cff', opacity: 100, size: 1, length: 100, effect: 'none' },
      v: { style: 'app', color: 'auto', custom: '#7c8cff', opacity: 100, size: 1, length: 100, effect: 'none' }
    },
    shadows: {
      preset: 'app', intensity: 100, color: 'auto', customColor: '#000000', angle: 90, distance: 100, blur: 100, spread: 0,
      hover: 140, cards: true, popups: true, buttons: false, power: false
    },
    power: {
      style: 'app', size: 100, animate: true, speed: 1, sphereDot: 1.5,
      glowAround: true, glow: 0, glowSize: 170, glowBlur: 24, glowColor: 'power', glowCustom: '#7c8cff', glowOff: false, glowPulse: false,
      shape: 'circle', corner: 34, stretch: 100, fill: 'app', fillOpacity: 50, fillAngle: 145, ringWidth: 2,
      ringColor: 'app', ringCustom: '#7c8cff', outerRing: 0, outerGap: 6, volume: 'none', drop: 0, glassShine: 100,
      toggleLook: 'classic', toggleVertical: false, toggleIcon: true, toggleGlow: true, knobGlow: 100, knobShine: 100, knobSize: 58, knobOpacity: 100, orbBg: 80, orbColor: 'prism', orbCustom: '#7c8cff', orbTrail: 90,
      dayScene: 'hills', dayOn: true, rocketLook: 'new', beerGlass: 'mug', beerKind: 'light',
      providerName: false, nameLook: 'app', nameSize: 26, nameColor: 'white', nameCustom: '#7c8cff',
      nameGlassFill: 'tiles', nameGlassTint: 16, nameGlassBlur: 8, nameGlassRim: 100,
      hover: 'app', idle: 'none', icon: 'app', iconCustom: '#ffffff', iconSize: 100
    },
    motion: {
      speed: 1, easing: 'app', entrance: 'none', stagger: 30, press: false, pressScale: 97, popups: 'app', reduce: true,
      click: 'none', clickColor: 'primary', clickCustom: '#7c8cff', clickDuration: 1200, clickSize: 14, clickOpacity: 45,
      clickProxies: true, clickGroups: false, clickProfiles: true, clickButtons: false, clickNav: false
    },
    fonts: {
      imports: [], ui: '', heading: '', mono: '', scale: 100, weight: 400, headingWeight: 600,
      letterSpacing: 0, tabular: false, uppercaseTitles: false, smoothing: false, flagFix: false,
      textShadows: [textShadowLayer()]
    },
    flags: {
      style: 'app', hideInline: false, size: 20, opacity: 100, blur: 18, dim: 0, side: 'left', selectedBoost: true, grayscale: false
    },
    extras: { scrollbar: 'app', selection: false, tooltip: 'app', title: 'app', focusRing: false, statusColor: false, noProfileEdit: false, customCss: '' },
    fun: {
      ping: 'none', pingDotInPlace: false, pingDotSize: 6, pingHide: false, pingHideHover: false, reactive: false, reactiveStrength: 60, runningBorder: false,
      particles: 'none', particlesOver: false, particlesDensity: 100, particlesSpeed: 100, particlesOpacity: 70,
      particlesColor: 'auto', particlesCustom: '#ffffff'
    }
  };
}

/** Основа для шаблонов: стекло, мягкие тени, плавные анимации */
export function styledBase(): ThemeConfig {
  return deepMerge(defaultConfig(), {
    background: { light: { kind: 'palette' }, dark: { kind: 'palette' } },
    surfaces: { custom: true, opacity: 55, blur: 24, saturate: 140, radius: 0.75, highlight: true, sidebar: 'glass', selected: 'tint', selectedHover: 'brighten', hover: 'lift' },
    shadows: { preset: 'soft' },
    power: { style: 'ring', glow: 45 },
    motion: { easing: 'smooth', entrance: 'rise', press: true },
    fonts: { tabular: true, smoothing: true },
    extras: { scrollbar: 'thin', selection: true, focusRing: true }
  });
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Глубокое слияние: массивы и примитивы из patch заменяют значения base */
export function deepMerge<T>(base: T, patch: DeepPartial<T> | undefined): T {
  if (!patch) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v === undefined) continue;
    const cur = out[k];
    out[k] = isObj(cur) && isObj(v) ? deepMerge(cur, v as DeepPartial<typeof cur>) : v;
  }
  return out as T;
}

/**
 * Слияние загруженного конфига с образцом: только известные поля и только того же типа, что в
 * образце (числа - конечные). Повреждённый файл, старая или чужая ссылка «Поделиться» иначе роняли
 * генератор, а сохранённый в браузере конфиг ронял сайт и после перезагрузки
 */
function mergeTyped<T>(base: T, raw: unknown): T {
  if (!isObj(base) || !isObj(raw)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, cur] of Object.entries(base)) {
    const v = raw[k];
    if (v === undefined) continue;
    if (isObj(cur)) out[k] = mergeTyped(cur, v);
    else if (Array.isArray(cur)) { if (Array.isArray(v)) out[k] = v; }
    else if (typeof cur === 'number') { if (typeof v === 'number' && Number.isFinite(v)) out[k] = v; }
    else if (typeof v === typeof cur) out[k] = v;
  }
  return out as T;
}
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const isStop = (x: unknown): x is GradientStop => isObj(x) && typeof x.color === 'string' && finite(x.pos);
const isBlob = (x: unknown): x is MeshBlob => isObj(x) && typeof x.color === 'string' && finite(x.x) && finite(x.y) && finite(x.size) && (x.height === undefined || finite(x.height));

/**
 * Поля с выбором из списка и всё, что в них бывает. Значение не из списка (правленый файл, тема из более новой
 * версии) генератор не понимал: в CSS попадало undefined. Record по типу - TypeScript не даст забыть вариант
 */
type Choices<T> = { [K in keyof T as T[K] extends string ? (string extends T[K] ? never : K) : never]-?: Record<T[K] & string, 1> };
const COLORS4 = { auto: 1, primary: 1, power: 1, custom: 1 } as const;
const STYLE_COLOR = { auto: 1, primary: 1, power: 1, foreground: 1, custom: 1 } as const;
const HOVER = { app: 1, lift: 1, glow: 1, scale: 1, border: 1, none: 1 } as const;
const SELECTED_HOVER = { none: 1, brighten: 1, lift: 1, glow: 1, scale: 1 } as const;
const SELECTED = { app: 1, tint: 1, gradient: 1, glow: 1, outline: 1, power: 1, aurora: 1, spotlight: 1, solid: 1, bar: 1, halo: 1, neutral: 1 } as const;
const DIVIDER: Choices<Divider> = {
  style: { app: 1, hidden: 1, solid: 1, fade: 1, gradient: 1, dashed: 1, dotted: 1 }, color: COLORS4, effect: { none: 1, glow: 1 }
};
const BACKGROUND: Choices<Background> = {
  kind: { app: 1, palette: 1, solid: 1, linear: 1, radial: 1, conic: 1, mesh: 1, image: 1 },
  radialShape: { circle: 1, ellipse: 1 }, imageFit: { cover: 1, contain: 1, repeat: 1 },
  animation: { none: 1, flow: 1, pan: 1 },
  pattern: { none: 1, dots: 1, grid: 1, cross: 1, waves: 1, circles: 1, topo: 1, stars: 1, diagonal: 1, hex: 1, halftone: 1, rays: 1 }
};
const CHOICES: { [G in 'surfaces' | 'shadows' | 'power' | 'motion' | 'flags' | 'extras' | 'fun']: Choices<ThemeConfig[G]> } = {
  surfaces: {
    fill: { glass: 1, solid: 1, transparent: 1 }, liquidProfile: { smooth: 1, fold: 1 }, liquidSmooth: { off: 1, soft: 1, exact: 1 },
    liquidReflect: { off: 1, outside: 1, content: 1, surface: 1 }, gradientKind: { soft: 1, linear: 1, radial: 1, conic: 1 },
    gradientPreset: { '': 1, lighter: 1, deep: 1, accent: 1, corner: 1, halo: 1, floor: 1, duo: 1, slant: 1 }, borderColor: STYLE_COLOR,
    sidebar: { app: 1, cards: 1, glass: 1, solid: 1, transparent: 1, outline: 1 }, sidebarIcons: { app: 1, line: 1, tone: 1, solid: 1, gradient: 1, color: 1 },
    navActive: { app: 1, fill: 1, gradient: 1, bar: 1, glow: 1, solid: 1, capsule: 1, liquid: 1, outline: 1, dot: 1, beam: 1, tile: 1 }, navColor: STYLE_COLOR, settingsNav: { same: 1, app: 1 },
    selected: SELECTED, selectedHover: SELECTED_HOVER, selectedColor: STYLE_COLOR, hover: HOVER, groupHover: HOVER, hoverColor: STYLE_COLOR,
    profileSelected: SELECTED, profileSelectedHover: SELECTED_HOVER, profileHover: HOVER, profileSwitch: { app: 1, pulse: 1, shimmer: 1, none: 1 }, profileColor: STYLE_COLOR,
    iconPlate: { app: 1, soft: 1, tint: 1, glass: 1, white: 1 }, iconColor: STYLE_COLOR, iconShape: { app: 1, squircle: 1, circle: 1, square: 1 },
    buttonsPlain: { same: 1, quiet: 1, app: 1 }, buttons: { app: 1, solid: 1, soft: 1, outline: 1, pill: 1, power: 1, liquid: 1, glass: 1, glow: 1, ring: 1, invert: 1 }, buttonsColor: STYLE_COLOR
  },
  shadows: {
    preset: { app: 1, none: 1, soft: 1, layered: 1, floating: 1, glow: 1, ambient: 1, crisp: 1, deep: 1, duo: 1 }, color: COLORS4
  },
  power: {
    style: {
      app: 1, minimal: 1, ring: 1, glass: 1, eclipse: 1, aura: 1, pearl: 1, waves: 1, sphere: 1, globe: 1, caustic: 1, toggle: 1,
      rocket: 1, beer: 1, koala: 1, vinyl: 1, lock: 1, blackhole: 1, lava: 1, radar: 1, daynight: 1
    },
    dayScene: { hills: 1, clouds: 1, city: 1, sea: 1 }, rocketLook: { new: 1, classic: 1 }, beerGlass: { mug: 1, glass: 1 }, beerKind: { light: 1, dark: 1, cherry: 1, power: 1 },
    glowColor: { power: 1, primary: 1, custom: 1 }, shape: { circle: 1, squircle: 1, square: 1 }, fill: { app: 1, radial: 1, linear: 1, conic: 1, solid: 1, none: 1 },
    ringColor: { app: 1, gradient: 1, primary: 1, foreground: 1, custom: 1 }, volume: { none: 1, convex: 1 },
    toggleLook: { classic: 1, glass: 1, orb: 1, filament: 1 }, orbColor: { prism: 1, power: 1, primary: 1, custom: 1 },
    nameLook: { app: 1, raised: 1, frost: 1, glass: 1, pane: 1 }, nameColor: { white: 1, custom: 1 }, nameGlassFill: { tiles: 1, color: 1 },
    hover: { app: 1, scale: 1, lift: 1, glow: 1, none: 1 }, idle: { none: 1, float: 1, breathe: 1 },
    icon: { app: 1, foreground: 1, primary: 1, power: 1, custom: 1, hide: 1 }
  },
  motion: {
    easing: { app: 1, smooth: 1, spring: 1, snappy: 1 }, entrance: { none: 1, fade: 1, rise: 1, scale: 1, blur: 1, slide: 1, pop: 1 },
    popups: { app: 1, spring: 1, fade: 1, goo: 1, none: 1 }, clickColor: { primary: 1, power: 1, foreground: 1, custom: 1 },
    click: { none: 1, ripple: 1, wave: 1, glow: 1, shine: 1, echo: 1, double: 1, fill: 1, orbit: 1 }
  },
  flags: { style: { app: 1, hide: 1, aura: 1, edge: 1, badge: 1, round: 1 }, side: { right: 1, left: 1 } },
  extras: { scrollbar: { app: 1, thin: 1, accent: 1, hidden: 1 }, tooltip: { app: 1, card: 1, accent: 1, glass: 1 }, title: { app: 1, accent: 1 } },
  fun: {
    ping: { none: 1, bar: 1, dot: 1, tint: 1 }, particlesColor: COLORS4,
    particles: { none: 1, snow: 1, stars: 1, fireflies: 1, dust: 1, bubbles: 1, rain: 1 }
  }
};
function fixChoices<T extends object>(obj: T, base: T, table: object) {
  for (const [k, known] of Object.entries(table) as [keyof T, object][]) if (!Object.hasOwn(known, obj[k] as string)) obj[k] = base[k];
}
/** Неразобранный цвет палитры - цвет клиента: от палитры считается вся тема */
function fixPalette(p: Palette, base: Palette) {
  for (const k of Object.keys(base) as (keyof Palette)[]) if (!parseColor(p[k])) p[k] = base[k];
}

/**
 * Варианты, которых в конструкторе больше нет, и чем они стали: ближайший из оставшихся. Темы, собранные раньше,
 * открываются с ним, а не сбрасываются на «Как в клиенте»
 */
const RENAMED: Record<string, Record<string, Record<string, string>>> = {
  surfaces: {
    sidebarIcons: { duo: 'tone', solarDuo: 'tone', solarBroken: 'line', chunk: 'solid' },
    navActive: { neon: 'glow', underline: 'bar', scale: 'app' },
    selected: { neon: 'glow', brutal: 'outline', stripes: 'tint', shine: 'tint', corners: 'outline', inset: 'tint', underline: 'bar' },
    profileSelected: { neon: 'glow', brutal: 'outline', stripes: 'tint', shine: 'tint', corners: 'outline', inset: 'tint', underline: 'bar' },
    selectedHover: { shift: 'brighten' }, profileSelectedHover: { shift: 'brighten' },
    gradientPreset: { power: 'accent', aurora: 'duo' }, iconPlate: { solid: 'soft', power: 'tint' },
    buttons: { glossy: 'app', pushable: 'app', brutal: 'app' }
  },
  shadows: { preset: { medium: 'layered', gradient: 'duo', dual: 'duo', neumorph: 'soft', hard: 'crisp', retro: 'crisp', long: 'deep', outline: 'crisp', inner: 'none' } },
  power: {
    style: { glow: 'app', pulse: 'waves', neon: 'ring', network: 'globe', dots: 'sphere', plasma: 'aura', orbit: 'ring', liquid: 'lava', equalizer: 'app', heartbeat: 'app', portal: 'blackhole' },
    volume: { concave: 'none', gloss: 'convex' }, hover: { tilt: 'scale' }, idle: { wobble: 'breathe' }
  },
  motion: {
    easing: { bounce: 'spring', linear: 'smooth' }, entrance: { flip: 'rise' },
    click: { flash: 'fill', border: 'orbit', corners: 'glow', sparks: 'wave', confetti: 'wave', scan: 'shine' }
  },
  flags: { style: { corner: 'edge', watermark: 'aura' } },
  extras: { title: { gradient: 'accent', outline: 'app' } },
  fun: { ping: { glow: 'tint' }, particles: { sakura: 'snow', confetti: 'none' } }
};
const RENAMED_BG: Record<string, Record<string, string>> = {
  animation: { hue: 'flow', breathe: 'flow', spin: 'flow' },
  pattern: { lines: 'diagonal', plaid: 'grid', isometric: 'hex', circuit: 'grid', zigzag: 'waves' }
};
const RENAMED_DIVIDER = { style: { double: 'solid' }, effect: { shimmer: 'glow', pulse: 'glow' } };
const RENAMED_TEXT_SHADOW: Record<string, TextShadow> = { neon: 'glow', hard: 'soft', long: 'soft', emboss: 'soft', outline: 'soft' };
function rename(obj: object, table: Record<string, Record<string, string>>) {
  const o = obj as Record<string, string>;
  for (const [k, map] of Object.entries(table)) if (Object.hasOwn(map, o[k])) o[k] = map[o[k]];
}
/** То, что одним именем не перенести: прежние размеры и пары настроек */
function moveOld(c: ThemeConfig, raw: Record<string, unknown>) {
  const was = (g: string, k: string) => isObj(raw[g]) ? (raw[g] as Record<string, unknown>)[k] : undefined;
  // Большой флаг в углу был крупным и полупрозрачным: новый занимает край карточки целиком
  if (was('flags', 'style') === 'corner') Object.assign(c.flags, { size: 84, opacity: 80, blur: 0 });
  if (was('flags', 'style') === 'watermark') Object.assign(c.flags, { size: 110, opacity: 55, blur: 18, hideInline: false });
  const gp = was('surfaces', 'gradientPreset');
  if (gp === 'power' || gp === 'duo' || gp === 'aurora') Object.assign(c.surfaces, CARD_GRADIENTS[c.surfaces.gradientPreset || 'accent'].shape);
}

/** Похоже на тему конструктора: чужой JSON иначе молча открывался бы стандартной темой */
export const isThemeConfig = (raw: unknown): boolean => isObj(raw) && ['palette', 'surfaces', 'power', 'background'].some((k) => isObj(raw[k]));

/** Приводит загруженный конфиг (из файла, ссылки, localStorage) к полной актуальной схеме */
export function sanitizeConfig(raw: unknown): ThemeConfig {
  const base = defaultConfig();
  if (!isObj(raw)) return base;
  const merged = mergeTyped(base, raw);
  merged.version = 1;
  merged.fonts.imports = merged.fonts.imports.filter((x) => typeof x === 'string');
  // Конфиги первой версии: поверхности всегда были свои
  if (isObj(raw.surfaces) && raw.surfaces.custom === undefined) merged.surfaces.custom = true;
  // Скругление углов раньше было постоянным: у квадрата 20%, у сквиркла 34%
  if (isObj(raw.power) && raw.power.corner === undefined && merged.power.shape === 'square') merged.power.corner = 20;
  for (const s of ['light', 'dark'] as const) {
    const bg = merged.background[s];
    bg.stops = bg.stops.filter(isStop);
    if (bg.stops.length < 2) bg.stops = makeBackground().stops;
    bg.blobs = bg.blobs.filter(isBlob);
    const gs = merged.surfaces.gradientStops;
    gs[s] = gs[s].filter(isStop);
    if (gs[s].length < 2) gs[s] = base.surfaces.gradientStops[s];
    rename(bg, RENAMED_BG);
    fixChoices(bg, base.background[s], BACKGROUND);
    fixPalette(merged.palette[s], base.palette[s]);
  }
  // Карточки «Контур» убраны: прозрачное стекло без размытия с рамкой выглядит так же
  const su = merged.surfaces;
  if ((su.fill as string) === 'outline') Object.assign(su, { fill: 'glass', liquid: false, opacity: 0, blur: 0, borderWidth: Math.max(1, su.borderWidth) });
  for (const g of Object.keys(CHOICES) as (keyof typeof CHOICES)[]) {
    if (RENAMED[g]) rename(merged[g], RENAMED[g]);
    fixChoices(merged[g], base[g], CHOICES[g]);
  }
  moveOld(merged, raw);
  for (const w of ['h', 'v'] as const) {
    rename(merged.dividers[w], RENAMED_DIVIDER);
    fixChoices(merged.dividers[w], base.dividers[w], DIVIDER);
  }
  if (!['both', 'dark', 'light'].includes(merged.mode)) merged.mode = 'both';
  // Тени текста. Раньше тень была одна, плоскими полями (textShadow, textShadowTarget - заголовки или весь текст)
  const rf: Record<string, unknown> = isObj(raw.fonts) ? raw.fonts : {};
  const layers: unknown[] = Array.isArray(rf.textShadows) ? rf.textShadows : typeof rf.textShadow === 'string'
    ? [{ style: rf.textShadow, targets: [rf.textShadowTarget === 'all' ? 'all' : 'titles'], color: rf.textShadowColor, custom: rf.textShadowCustom,
      blur: rf.textShadowBlur, distance: rf.textShadowDistance, angle: rf.textShadowAngle, opacity: rf.textShadowOpacity }] : [];
  const taken = new Set<TextShadowTarget>();
  merged.fonts.textShadows = layers.filter(isObj).slice(0, TEXT_SHADOW_MAX).map((l) => {
    const t = mergeTyped(textShadowLayer(), l);
    if (!TEXT_SHADOW_STYLES.includes(t.style)) t.style = RENAMED_TEXT_SHADOW[t.style] ?? 'none';
    if (!['auto', 'primary', 'power', 'custom'].includes(t.color)) t.color = 'auto';
    // Место - только у одной тени: у следующих повтор снимается. «Подключение» разделено на таймер и скорость
    t.targets = t.targets.flatMap((k): TextShadowTarget[] => (k as string) === 'connection' ? ['timer', 'speed'] : [k])
      .filter((k, j, a) => TEXT_SHADOW_TARGETS.includes(k) && !taken.has(k) && a.indexOf(k) === j);
    t.targets.forEach((k) => taken.add(k));
    return t;
  });
  if (!merged.fonts.textShadows.length) merged.fonts.textShadows = [textShadowLayer()];
  return merged;
}
