// Генератор CSS темы для Koala Clash.
//
// Как тема попадает в клиент: провайдер отдаёт в ответе подписки заголовок custom-css со ссылкой
// на файл, клиент скачивает его (main/resolve/theme.ts) и вставляет через webContents.insertCSS()
// ПЕРЕД своими стилями. Поэтому при равной специфичности побеждает клиент - все правила ниже
// начинаются с :root (или html.dark / html:not(.dark)), чтобы быть сильнее.
// Утилиты Tailwind v4 лежат внутри @layer, их перебивает любое правило без слоя.
// Селекторы сверены с исходниками клиента 1.7.5: data-slot у компонентов shadcn/ui, data-guide у
// элементов главной, классы там, где атрибутов нет. Правила для старых версий подписаны («до 1.7»).

import { cm, pct, px, rule, section, type Decl } from './css';
import { gooKeyframes, gooRules } from './goo';
import { contentRimUri, lensXUri, lensZoom, lightRimUri, liquidUri, reflectGeo } from './liquid';
import { alphaOf, mix, readableOn, rgba, rgbToHsl, parseColor } from './color';
import { fontStack, isGoogleFontsUrl, isMonoFont } from './fonts';
import { APP_WRAPPER, cardStops, isAppPalette, type CardGradientShape } from './defaults';
import { cardBeforeTaken, edgeLightImage, edgeLightPct, edgeLightSlice, hasHighlight, highlightShadow, liquidLayer, liquidReflects, rimGlow, shadowReach, shadowSet, textShadowCss, textShadowReach, TOP_ROOM } from './shadows';
import { powerGlassy, powerKeyframes, powerRules, toggleTrack, type GlassLook } from './power';
import { announceAsTile, providerNameRules } from './providerName';
import { particleSet, patternLayer } from './backdrop';
import { clickRules, funRules, PROXY_SEL, TRAY } from './effects';
import { dividerRules } from './dividers';
import { FPS, pace } from './frames';
import { sidebarIconRules } from './sidebarIcons';
import type { Background, BgAnimation, GradientStop, IconPlate, Palette, Scheme, SelectedStyle, StyleColor, TextShadowTarget, ThemeConfig } from './types';

const P = ':root';
/** Анимация фона перерисовывает всё окно, а градиент мягкий и ступенек на нём не видно. BG_PARTS - отрезков в кадрах хода туда-обратно */
const BG_FPS = 20, BG_PARTS = 10;
/** Карточки меню трея: шапка с кнопкой (rounded-xl), режимы (rounded-lg) и группы (rounded-xl) */
const TRAY_CARDS = `${TRAY} :is(div.rounded-xl, div.rounded-lg[role="radiogroup"]).border-stroke.bg-card\\/50`;
/** Карта картинкой: в меню трея и в главном окне клиента до 1.7. :where - чтобы вес селектора остался прежним */
const MAP = `${P} :is([data-slot="sidebar-wrapper"], :where(${TRAY})) > img.pointer-events-none`;
/** Обёртка не на главной странице: размытая карта с 1.7 (map-*-soft, встроенная data:) и класс blur-3xl до 1.7 */
const INNER_PAGE = '[style*="-soft"], [style*="data:image"], :has(> img.blur-3xl)';
/** Закреплённый сервер: с 1.7 bg-warning/8, до 1.7 bg-amber-500/8 */
const PIN_CLS = ':is([class*="bg-warning/8"], [class*="bg-amber-500"])';
const CARD_BASE = `[data-slot="card"]:not([class*="border-primary/"]):not(${PIN_CLS})`;
const SELECTED = `${P} [data-slot="card"][class*="border-primary/"]`;
const PINNED = `${P} [data-slot="card"]${PIN_CLS}`;
const PROXY = `${P} ${PROXY_SEL}`;
const TILE = 'div.rounded-2xl.border-stroke';
/** Панели с 1.7: группы и карточки-переключатели настроек, список правил, редактор и его боковая панель, «О программе» */
const PANEL = ':is(div, section, aside).rounded-xl.border-stroke.shadow-sm.backdrop-blur-xl:not([data-slot])';
/** Выбранный вариант переключателей с 1.7: ползунок режима (боковая панель, меню трея) и Segmented в настройках */
const SEG_ON = ':is([role="radiogroup"] > span[aria-hidden].bg-card, [role="radiogroup"].inset-ring > [role="radio"][data-state="checked"])';
/** Тень клиента shadow-sm - к ней добавляется блик по кромке при тенях «Как в клиенте» */
const APP_SHADOW_SM = '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)';
const PROFILE = 'div.rounded-2xl[aria-busy]';
/** Меню разделов на странице настроек (pages/settings.tsx). Подпись aria-label у него переводится, поэтому - по классу */
const SETTINGS_NAV = 'nav.custom-scrollbar';
const POPUPS = ['dialog-content', 'alert-dialog-content', 'dropdown-menu-content', 'select-content', 'popover-content', 'context-menu-content']
  .map((s) => `[data-slot="${s}"]`).join(', ');
/**
 * Плашка обновления с 1.7.5 (updater/update-banner.tsx). Скругление 16px у неё в style, а не классом rounded-2xl,
 * поэтому правила плиток и окон её не берут
 */
const BANNER = 'div.pointer-events-auto.border-stroke.backdrop-blur-xl';

/** 26 букв-регионов U+1F1E6..U+1F1FF: имя сервера начинается с флага */
const FLAG_TITLES = Array.from({ length: 26 }, (_, i) => `[title^="\\1F1${(0xe6 + i).toString(16).toUpperCase()}"]`);
/** Название сервера в карточке: <span class="text-sm truncate" title="...">, до 1.7 - ещё и с классом flag-emoji */
const FLAG = `span.text-sm.truncate:is(${FLAG_TITLES.join(', ')})`;

export const EASE: Record<Exclude<ThemeConfig['motion']['easing'], 'app'>, string> = {
  smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  spring: 'linear(0, 0.4 8%, 1.15 18%, 0.9 30%, 1.06 42%, 0.97 55%, 1.02 68%, 0.995 82%, 1)',
  snappy: 'cubic-bezier(0.2, 0, 0, 1)'
};

/* ---------- Цвета ---------- */

/** Цвет подложки строк прокси: --kt-row-k от 0 до 1 проявляет её при раскрытии группы */
const rowFade = (color: string, amount: number) => `color-mix(in srgb, ${color} calc(${pct(amount)} * var(--kt-row-k, 1)), transparent)`;
/** Цвет, выбранный у стиля в «Поверхностях». null - «Авто»: свои цвета стиля */
function pickColor(c: StyleColor, custom: string): string | null {
  if (c === 'auto') return null;
  if (c === 'primary') return 'var(--primary)';
  if (c === 'power') return 'var(--gradient-start-power-on)';
  if (c === 'foreground') return 'var(--foreground)';
  return /^#[0-9a-f]{3,8}$/i.test(custom) ? custom : null;
}
/** Чёрный или белый текст поверх заливки цветом c - по его светлоте (относительный цвет CSS) */
const onColor = (c: string) => `oklch(from ${c} clamp(0, (0.68 - l) * 1000, 1) 0 0)`;
/**
 * Свой цвет стиля внутри элемента: акцент палитры и цвета кнопки подключения заменяются выбранным, и
 * всё, что построено на них, - стили темы и классы клиента (bg-primary/10, border-primary/30...) -
 * перекрашивается само. Переменную саму на себя не заменяем: она ссылалась бы на себя и пропала бы
 */
function accentVars(c: string | null, fg = false): Decl[] {
  if (!c) return [];
  const primary = c !== 'var(--primary)', power = c !== 'var(--gradient-start-power-on)';
  return [primary && `--primary: ${c}`, primary && fg && `--primary-foreground: ${onColor(c)}`,
    power && `--gradient-start-power-on: ${c}`, power && `--gradient-end-power-on: ${c}`, power && `--stroke-power-on: ${c}`, power && fg && `--kt-on-power: ${onColor(c)}`];
}
/** Раскрытие группы прокси по-своему - только когда тема меняет карточки или их тени */
const rowsFixed = (cfg: ThemeConfig) => cfg.surfaces.custom || cfg.shadows.preset !== 'app';
/** Стеклянные карточки с размытием - при их анимации нужен слой перерисовки (см. motionRules) */
const glassRedraw = (cfg: ThemeConfig) => cfg.surfaces.custom && cfg.surfaces.fill === 'glass' && cfg.surfaces.blur > 0;
/** Постоянная анимация выбранного сервера и текущего профиля: сияние мягкое, ему хватает половины кадров */
const selectedAnims = (v: SelectedStyle): string[] => v === 'aurora' ? [`kt-sel-aurora ${pace(6, 'ease-in-out', 1, FPS / 2)} infinite alternate`] : [];
const REDRAW_LAYER = ['content: ""', 'position: fixed', 'inset: 0', 'z-index: 2147483647', 'pointer-events: none', 'background: #000', 'opacity: 0', 'visibility: hidden', 'will-change: opacity'];

/** Контексты режимов: какой селектор отвечает за светлую и тёмную схему при выбранном режиме */
export function schemeScopes(mode: ThemeConfig['mode']): { scheme: Scheme; sel: string }[] {
  if (mode === 'dark') return [{ scheme: 'dark', sel: 'html:root' }];
  if (mode === 'light') return [{ scheme: 'light', sel: 'html:root' }];
  return [{ scheme: 'light', sel: 'html:not(.dark)' }, { scheme: 'dark', sel: 'html.dark' }];
}

/* ---------- Фон ---------- */

/**
 * Угасание пятна меша к краю - по кривой Гаусса, а не по прямой: у прямой виден и яркий центр, и круг, где пятно
 * кончается. Прозрачность в девяти точках, между ними на глаз уже гладко
 */
const SOFT = Array.from({ length: 9 }, (_, i) => { const e = Math.exp(-4.2), t = i / 8; return Math.round(((Math.exp(-4.2 * t * t) - e) / (1 - e)) * 1000) / 1000; });
const softStops = (c: string) => { const a = alphaOf(c); return SOFT.map((k, i) => `${rgba(c, a * k)} ${i * 12.5}%`).join(', '); };

function stopsCss(bg: Background): string {
  return [...bg.stops].sort((a, b) => a.pos - b.pos).map((s) => `${s.color} ${s.pos}%`).join(', ');
}

/**
 * Слой градиента/картинки для ::before обёртки. null - только сплошной цвет.
 * flowing - перетекание: пятна меша и центр градиента ходят по кругу, угол качается. Всё считается
 * от одного угла --kt-flow (0...360deg, анимация kt-bg-flow) через sin/cos - у каждого пятна свои
 * радиус, фаза, направление и скорость (1 или 2 оборота за период), так что движение не синхронное,
 * а в конце периода всё сходится в начало и цикл не дёргается
 */
function backgroundLayer(bg: Background, flowing = false): string | null {
  const orbit = (base: number, r: number, fn: 'cos' | 'sin', turn = 1, phase = 0) =>
    flowing ? `calc(${base}% + ${r}% * ${fn}(var(--kt-flow) * ${turn} + ${phase}deg))` : `${base}%`;
  switch (bg.kind) {
    case 'linear': return `linear-gradient(${flowing ? `calc(${bg.angle}deg + 28deg * sin(var(--kt-flow)))` : `${bg.angle}deg`} in oklab, ${stopsCss(bg)})`;
    case 'radial': return `radial-gradient(${bg.radialShape} at ${orbit(bg.radialX, 12, 'cos')} ${orbit(bg.radialY, 9, 'sin')} in oklab, ${stopsCss(bg)})`;
    case 'conic': return `conic-gradient(from ${flowing ? `calc(${bg.angle}deg + var(--kt-flow))` : `${bg.angle}deg`} at ${orbit(bg.radialX, 6, 'cos')} ${orbit(bg.radialY, 5, 'sin')} in oklab, ${stopsCss(bg)})`;
    case 'mesh': return bg.blobs.map((b, i) => {
      const turn = (i % 2 ? -1 : 1) * (i % 3 === 2 ? 2 : 1);
      const phase = i * 137;
      // Пятно ещё и дышит: размер ±12%
      const size = (v: number) => flowing ? `calc(${v}% + ${Math.round(v * 12) / 100}% * sin(var(--kt-flow) * ${turn} + ${phase + 90}deg))` : `${v}%`;
      return `radial-gradient(${size(b.size)} ${size(b.height ?? b.size)} at ${orbit(b.x, 14 - (i % 3) * 3, 'cos', turn, phase)} ${orbit(b.y, 10 + (i % 2) * 4, 'sin', turn, phase)}, ${softStops(b.color)})`;
    }).join(',\n        ');
    case 'image': {
      const url = bg.imageUrl.trim();
      if (!url) return null;
      return `url("${url.replace(/["\\\n]/g, '')}")`;
    }
    default: return null;
  }
}

/**
 * Анимация фона, которая на самом деле попадает в CSS: только у градиентов и меша. У картинки группа
 * «Анимация фона» в панели скрыта, но анимация, оставшаяся от выбранного раньше градиента, выводилась
 * и крутилась незаметно: фон перерисовывался каждый кадр, а с ним и всё стекло над ним
 */
export const bgAnimation = (bg: Background): BgAnimation => ['linear', 'radial', 'conic', 'mesh'].includes(bg.kind) ? bg.animation : 'none';

/** CSS-фон для миниатюр в редакторе */
export function bgPreview(bg: Partial<Background>, fallback: string): string {
  const full = { ...defaultBg, ...bg } as Background;
  const layer = backgroundLayer(full);
  const base = full.kind === 'app' || full.kind === 'palette' ? fallback : full.color;
  if (!layer) return base;
  return full.kind === 'image' ? `${layer} center / cover no-repeat, ${base}` : `${layer}, ${base}`;
}
const defaultBg: Partial<Background> = { kind: 'solid', color: '#000000', angle: 180, stops: [], radialShape: 'ellipse', radialX: 50, radialY: 50, blobs: [], imageUrl: '' };

function noiseUri(amount: number): string {
  const a = Math.round(Math.min(0.5, amount / 100) * 1000) / 1000;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 ${a}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
}

function backgroundRules(cfg: ThemeConfig, scheme: Scheme, scope: string, kfs: Record<string, string>): string {
  const bg = cfg.background[scheme];
  const pal = cfg.palette[scheme];
  // Обёртка главного окна и панель меню трея. У панели слои фона ниже содержимого (оно в ней без z-index)
  // и в одном слое с картой (-z-10), а не над ней, как у обёртки
  const w = `${scope} :is([data-slot="sidebar-wrapper"], :where(${TRAY}))`;
  const tray = `${scope} ${TRAY}`;
  let out = '';
  // Только цвет: с 1.7 карта - картинка фона самой обёртки (инлайн-стиль), её показывает и прячет mapRules
  if (bg.kind !== 'app') out += rule(w, [`background-color: ${bg.kind === 'palette' ? pal.background : bg.color} !important`, 'isolation: isolate']);
  // Тема одной палитры, фон "как в клиенте": в "чужом" режиме клиент красит обёртку в цвет своей схемы
  else if (cfg.mode !== 'both') out += rule(w, [`background-color: ${APP_WRAPPER[scheme]} !important`]);

  const anim = bgAnimation(bg);
  const layer = backgroundLayer(bg, anim === 'flow');
  if (layer) {
    const isImage = bg.kind === 'image';
    const dimC = rgba(pal.background, bg.imageDim / 100);
    const dim = isImage && bg.imageDim > 0 ? `linear-gradient(${dimC}, ${dimC}), ` : '';
    const blurPad = Math.max(isImage ? bg.imageBlur : 0, bg.blurPages ? bg.blurPagesAmount : 0);
    out += rule(`${w}::before`, [
      'content: ""',
      'position: absolute',
      `inset: ${blurPad ? `-${blurPad * 2}px` : '0'}`,
      'z-index: 0',
      'pointer-events: none',
      `background: ${dim}${layer}`,
      isImage && `background-size: ${bg.imageFit === 'repeat' ? 'auto' : `${dim ? 'auto, ' : ''}${bg.imageFit}`}`,
      isImage && `background-position: ${dim ? 'center, ' : ''}${bg.imageX}% ${bg.imageY}%`,
      isImage && `background-repeat: ${bg.imageFit === 'repeat' ? 'repeat' : 'no-repeat'}`,
      isImage && bg.imageBlur > 0 && `filter: blur(${bg.imageBlur}px)`,
      isImage && bg.imageOpacity < 100 && `opacity: ${bg.imageOpacity / 100}`,
      !isImage && anim === 'pan' && 'background-size: 220% 220%',
      anim !== 'none' && (anim === 'pan' ? `animation: kt-bg-${anim} ${pace(bg.animSpeed, 'linear', BG_PARTS, BG_FPS)} infinite alternate` : `animation: kt-bg-${anim} ${pace(bg.animSpeed, 'linear', 1, BG_FPS)} infinite`),
      bg.blurPages && 'transition: filter 0.6s ease'
    ]);
    // Не на главной: с 1.7 клиент ставит обёртке размытую заранее карту (map-*-soft, маленькую он встраивает
    // как data:), до 1.7 вешал на картинку карты класс blur-3xl. Карта при этом может быть скрыта: признак остаётся
    if (bg.blurPages) out += rule(`${w}:is(${INNER_PAGE})::before`, [`filter: blur(${bg.blurPagesAmount + (isImage ? bg.imageBlur : 0)}px)`]);
    out += rule(`${tray}::before`, ['z-index: -10']);
  }

  // ::after - частицы (если "под интерфейсом"), узор, зерно, виньетка
  const overlays: string[] = [];
  const parts = cfg.fun.particlesOver ? null : particleSet(cfg.fun, pal, scheme);
  if (parts) overlays.push(...parts.layers);
  const pat = patternLayer(bg, pal.foreground);
  const staticCount = () => overlays.length - (parts?.layers.length ?? 0);
  if (pat) overlays.push(pat);
  if (bg.noise > 0) overlays.push(`${noiseUri(bg.noise)} 0 0 / 220px 220px`);
  if (bg.vignette > 0) overlays.push(`radial-gradient(ellipse at center, transparent 50%, ${rgba(scheme === 'dark' ? '#000000' : mix(pal.background, '#000000', 0.7), bg.vignette / 100)} 100%)`);
  if (overlays.length) {
    let animDecl: string | false = false;
    if (parts) {
      // Сдвигаем только слои частиц; у узора и зерна позиция в обоих кадрах одинаковая
      const stat = Array.from({ length: staticCount() }, () => '0 0');
      const name = `pt-${scheme}`;
      kfs[name] = `from { background-position: ${[...parts.from, ...stat].join(', ')}; } to { background-position: ${[...parts.to, ...stat].join(', ')}; }`;
      animDecl = `animation: kt-${name} ${parts.duration}s steps(${parts.steps}) infinite`;
    }
    out += rule(`${w}::after`, ['content: ""', 'position: absolute', 'inset: 0', 'z-index: 0', 'pointer-events: none', `background: ${overlays.join(',\n        ')}`, animDecl]);
    out += rule(`${tray}::after`, ['z-index: -1']);
  }

  // Частицы поверх интерфейса. Не в меню трея: его окно прозрачно за скруглёнными углами панели, и слой на всё
  // окно рисовал бы частицы и там
  if (cfg.fun.particlesOver) {
    const ps = particleSet(cfg.fun, pal, scheme);
    if (ps) {
      const name = `pto-${scheme}`;
      kfs[name] = `from { background-position: ${ps.from.join(', ')}; } to { background-position: ${ps.to.join(', ')}; }`;
      out += rule(`${scope} body:not(:has(${TRAY}))::after`, ['content: ""', 'position: fixed', 'inset: 0', 'z-index: 45', 'pointer-events: none', `background: ${ps.layers.join(',\n        ')}`, `animation: kt-${name} ${ps.duration}s steps(${ps.steps}) infinite`]);
    }
  }
  return out;
}

/**
 * Карта с 1.7 - непрозрачная картинка: океан цвета обёртки клиента и светлые шестиугольники. Фильтр вычитает
 * цвет океана, остаются одни шестиугольники, и plus-lighter прибавляет их к фону темы - как раньше прозрачная
 * карта лежала поверх него. Наклон 100/65: при непрозрачности 65% (как у клиента) на его цветах выходит его картинка
 */
const MAP_OCEAN: Record<Scheme, string> = { dark: APP_WRAPPER.dark, light: APP_WRAPPER.light };
function mapIsolateUri(scheme: Scheme): string {
  const k = 100 / 65;
  const rgb = parseColor(MAP_OCEAN[scheme])!;
  const fn = (c: 'R' | 'G' | 'B', v: number) => `<feFunc${c} type='linear' slope='${k.toFixed(3)}' intercept='${(-k * v / 255).toFixed(3)}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg'><filter id='m' color-interpolation-filters='sRGB'><feComponentTransfer>${fn('R', rgb.r)}${fn('G', rgb.g)}${fn('B', rgb.b)}</feComponentTransfer></filter></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}#m")`;
}

function mapRules(cfg: ThemeConfig): string {
  const m = cfg.map;
  const W = `${P} [data-slot="sidebar-wrapper"]`;
  if (!m.show) return rule(MAP, ['display: none !important']) + rule(W, ['background-image: none !important']);
  const filters: string[] = [];
  if (m.tintPrimary) {
    // Перекраска карты в цвет акцента: sepia даёт оттенок ~40°, дальше поворачиваем к нужному
    const pal = cfg.palette[cfg.mode === 'light' ? 'light' : 'dark'];
    const rgb = parseColor(pal.primary);
    const h = rgb ? rgbToHsl(rgb).h : 210;
    filters.push('sepia(1)', 'saturate(2.6)', `hue-rotate(${Math.round(h - 40)}deg)`);
  }
  if (m.grayscale) filters.push(`grayscale(${m.grayscale}%)`);
  if (m.hue) filters.push(`hue-rotate(${m.hue}deg)`);
  if (m.brightness !== 100) filters.push(`brightness(${m.brightness}%)`);
  const f = filters.join(' ');
  // До 1.7: прозрачная картинка карты (opacity-65) поверх фона темы
  const OLD = `${MAP}.opacity-65`;
  let out = rule(OLD, [m.opacity !== 65 && `opacity: ${m.opacity / 100} !important`, f && `filter: ${f} !important`]);
  // На внутренних страницах клиент размывает карту классом blur-3xl - сохраняем это поведение
  if (f || !m.blurPages) out += rule(`${OLD}.blur-3xl`, [`filter: ${m.blurPages ? 'blur(64px) ' : ''}${f || 'none'} !important`]);
  // Тема с одной палитрой: в "чужом" режиме клиента карта светлая/тёмная не в тон - инвертируем
  if (cfg.mode !== 'both') {
    const wrong = cfg.mode === 'dark' ? 'html:not(.dark)' : 'html.dark';
    const inv = `invert(1) hue-rotate(180deg) ${cfg.mode === 'dark' ? 'brightness(0.75)' : 'brightness(1.25)'}`;
    const map = `${wrong} :is([data-slot="sidebar-wrapper"], :where(${TRAY})) > img.pointer-events-none.opacity-65`;
    out += rule(map, [`filter: ${inv} ${f} !important`]);
    out += rule(`${map}.blur-3xl`, [`filter: ${inv} ${m.blurPages ? 'blur(64px)' : ''} ${f} !important`]);
  }

  // С 1.7. Фон и карта как у клиента - ничего не меняем. Размытие не на главной клиент делает сам (map-*-soft),
  // и выключить его нечем
  const appBg = cfg.mode === 'both' && cfg.background.light.kind === 'app' && cfg.background.dark.kind === 'app';
  if (appBg && m.opacity === 65 && !f) return out;
  // Слой карты - ::before панели: она прямой потомок обёртки и берёт её картинку по наследству (inherit).
  // Слой идёт после ::before обёртки (фон темы) и до её ::after (узор, зерно, частицы), под панелью и страницей
  // (z-10). Обёртка и панель картинку не рисуют: размер нулевой, а значение для наследования остаётся
  const LAYER = '[data-slot="sidebar-wrapper"] > [data-slot="sidebar"]::before';
  out += rule(W, ['background-size: 0 0 !important']);
  out += rule(`${W} > [data-slot="sidebar"]`, ['background-image: inherit', 'background-size: 0 0']);
  out += rule(`${P} ${LAYER}`, ['content: ""', 'position: fixed', 'inset: 0', 'z-index: 0', 'pointer-events: none',
    'background-image: inherit', 'background-size: cover', 'background-position: center', 'background-repeat: no-repeat',
    'mix-blend-mode: plus-lighter', `opacity: ${m.opacity / 100}`]);
  // Меню трея: карта - картинка, но тоже непрозрачная (map-*-soft)
  const TRAY_MAP = `${TRAY} > img.pointer-events-none:not(.opacity-65)`;
  out += rule(`${P} ${TRAY_MAP}`, ['mix-blend-mode: plus-lighter', `opacity: ${m.opacity / 100}`]);
  // Океан у тёмной и светлой карты свой: вычитаем цвет той, что сейчас показывает клиент
  for (const [html, scheme] of [['html.dark', 'dark'], ['html:not(.dark)', 'light']] as const) {
    out += rule([`${html} ${LAYER}`, `${html} ${TRAY_MAP}`], [`filter: ${mapIsolateUri(scheme)}${f ? ` ${f}` : ''}`]);
  }
  return out;
}

/* ---------- Палитра ---------- */

/** Свой градиент карточек (не «Лёгкий»): точки цвета схемы с прозрачностью заливки alpha, % */
export function cardGradientCss(s: CardGradientShape, stops: GradientStop[], alpha: number): string {
  const list = [...stops].sort((a, b) => a.pos - b.pos).map((x) => `${alpha >= 100 ? x.color : cm(x.color, alpha)} ${pct(x.pos)}`).join(', ');
  const at = `at ${pct(s.gradientX)} ${pct(s.gradientY)}`;
  if (s.gradientKind === 'radial') return `radial-gradient(ellipse ${at}, ${list})`;
  if (s.gradientKind === 'conic') return `conic-gradient(from ${s.gradientAngle}deg ${at}, ${list})`;
  return `linear-gradient(${s.gradientAngle}deg, ${list})`;
}
const ownGradient = (s: ThemeConfig['surfaces']) => s.custom && s.gradient && s.gradientKind !== 'soft';

/** Заливка карточки в превью на сайте: свой градиент, «Лёгкий» или цвет карточек палитры */
export function cardPreview(s: ThemeConfig['surfaces'], p: Palette, scheme: Scheme, alpha: number): string {
  if (!s.custom || !s.gradient) return rgba(p.card, alpha / 100);
  if (s.gradientKind === 'soft') return `linear-gradient(180deg, ${rgba(mix(p.card, p.foreground, 0.06), alpha / 100)}, ${rgba(p.card, alpha / 100)})`;
  return cardGradientCss(s, cardStops(s, p, scheme), alpha);
}

function paletteRules(cfg: ThemeConfig, scheme: Scheme, scope: string): string {
  const p = cfg.palette[scheme];
  const sh = shadowSet(cfg.shadows, scheme, p, cfg.surfaces.highlight, cfg.surfaces.highlightBottom, rimGlow(cfg.surfaces), edgeLightPct(cfg.surfaces));
  const hl = hasHighlight(cfg.surfaces);
  // Стандартная палитра клиента в двухрежимной теме - переменные не трогаем, клиент задаёт их сам
  const isDefault = cfg.mode === 'both' && isAppPalette(p, scheme);
  const onPower = readableOn(mix(p.powerOnStart, p.powerOnEnd, 0.5));
  const v = (name: string, val: string) => `--${name}: ${val} !important`;
  const t = (name: string, val: string) => `--kt-${name}: ${val}`;
  const vars = isDefault ? [] : [
    '/* Переменные клиента (assets/main.css) */',
    v('background', p.background), v('foreground', p.foreground),
    v('card', p.card), v('card-foreground', p.foreground),
    v('popover', p.popover), v('popover-foreground', p.foreground),
    v('primary', p.primary), v('primary-foreground', p.primaryForeground),
    v('secondary', p.secondary), v('secondary-foreground', p.foreground),
    v('muted', p.secondary), v('muted-foreground', p.mutedForeground),
    v('accent', p.accent), v('accent-foreground', p.foreground),
    v('border', p.border), v('input', p.stroke), v('ring', p.primary), v('stroke', p.stroke),
    v('destructive', p.destructive), v('destructive-foreground', readableOn(p.destructive)),
    v('success', p.success), v('success-foreground', readableOn(p.success)), v('warning', p.warning), v('warning-foreground', readableOn(p.warning)),
    '/* С 1.7: подложка вместо стекла (bg-map-panel - пополам с карточкой) и переключатели */',
    v('map-surface', p.background),
    v('switch-on', p.primary), v('switch-on-hover', mix(p.primary, p.foreground, 0.15)), v('switch-knob', readableOn(p.primary)),
    v('switch-knob-shadow', scheme === 'dark' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)'),
    '/* Кнопка подключения, переключатели, вкладки, стрелки трафика */',
    v('stroke-power-on', p.powerOnStroke), v('gradient-start-power-on', p.powerOnStart), v('gradient-end-power-on', p.powerOnEnd),
    v('stroke-power-off', p.powerOffStroke), v('gradient-start-power-off', p.powerOffStart), v('gradient-end-power-off', p.powerOffEnd),
    '/* Карточки профилей */',
    v('profile-active', rgba(p.primary, scheme === 'dark' ? 0.14 : 0.1)), v('stroke-profile-active', mix(p.primary, p.card, 0.45)),
    v('profile-inactive', cm(p.card, cfg.surfaces.custom ? cardAlpha(cfg.surfaces) : 50)), v('stroke-profile-inactive', p.border),
    '/* Графики */',
    v('chart-1', p.primary), v('chart-2', p.powerOnStart), v('chart-3', p.success), v('chart-4', p.warning), v('chart-5', p.destructive),
    '/* Боковая панель */',
    v('sidebar', p.card), v('sidebar-foreground', p.foreground), v('sidebar-primary', p.primary),
    v('sidebar-primary-foreground', p.primaryForeground), v('sidebar-accent', p.accent),
    v('sidebar-accent-foreground', p.foreground), v('sidebar-border', p.border), v('sidebar-ring', p.primary)
  ];
  const own = [
    cfg.surfaces.buttons === 'power' && t('on-power', onPower),
    // Блик по кромке - отдельной переменной: им рисуют карточки при тенях клиента (с тенями темы он
    // входит в тень карточек) и стеклянные кнопки подключения при любых тенях
    hl && t('highlight', highlightShadow(scheme, cfg.surfaces.highlight, cfg.surfaces.highlightBottom, rimGlow(cfg.surfaces), edgeLightPct(cfg.surfaces))),
    sh && t('shadow-card', sh.card), sh && t('shadow-hover', sh.hover), sh && t('shadow-pop', sh.pop), sh && t('shadow-btn', sh.button),
    // Тень кнопки подключения - без блика: у кнопки он свой, иначе получался двойной
    sh && cfg.shadows.power && hl && t('shadow-bare', sh.bare),
    sh && cfg.shadows.power && hl && t('shadow-bare-hover', sh.bareHover),
    // Свой градиент карточек: цвета у каждой схемы свои. glass-grad - для стеклянной панели и окошка режима
    ownGradient(cfg.surfaces) && t('card-grad', cardGradientCss(cfg.surfaces, cardStops(cfg.surfaces, p, scheme), cardAlpha(cfg.surfaces))),
    ownGradient(cfg.surfaces) && t('glass-grad', cardGradientCss(cfg.surfaces, cardStops(cfg.surfaces, p, scheme), cfg.surfaces.opacity))
  ].filter(Boolean) as string[];
  return rule(scope, [...vars, own.length ? '/* Переменные темы */' : false, ...own]);
}

/* ---------- Поверхности ---------- */

/** Непрозрачность заливки карточек: стекло - по ползунку, сплошные - 100%, контур и "без фона" - 0 */
export const cardAlpha = (s: ThemeConfig['surfaces']) => s.fill === 'solid' ? 100 : s.fill === 'glass' ? s.opacity : 0;

/** «Лёгкий» градиент карточек: чуть светлее сверху */
const shade = (a: number, b: number) => `linear-gradient(180deg, ${cm('color-mix(in oklab, var(--card) 94%, var(--foreground))', a)}, ${cm('var(--card)', b)})`;

/** Жидкое стекло - только у стеклянных карточек со своими настройками */
export const liquidOn = (s: ThemeConfig['surfaces']) => s.custom && s.fill === 'glass' && s.liquid;
/** Жидкое стекло у активного пункта панели и основных кнопок - свой фильтр, слабее и уже */
const liquidSmall = (s: ThemeConfig['surfaces']) => s.navActive === 'liquid' || s.buttons === 'liquid';

/**
 * Заливка карточек схемы, умноженная на её непрозрачность, - как слою «На карточке» видна карточка под
 * содержимым. Свой градиент - средним цветом точек. Цвет - rgb(): решётка в data:-адресе начала бы якорь
 */
function cardFill(cfg: ThemeConfig, scheme: Scheme): string {
  const s = cfg.surfaces;
  const p = cfg.palette[scheme];
  const cols = (ownGradient(s) ? cardStops(s, p, scheme).map((x) => x.color) : [p.card]).map(parseColor).filter((c) => c !== null);
  const k = cardAlpha(s) / 100 / Math.max(1, cols.length);
  const ch = (key: 'r' | 'g' | 'b') => Math.round(cols.reduce((t, c) => t + c[key] * c.a, 0) * k);
  return `rgb(${ch('r')},${ch('g')},${ch('b')})`;
}

/** Скругление карточек в px: rounded-xl клиента - --radius × 1.4 (см. surfaceRules) */
const cardRadius = (s: ThemeConfig['surfaces']) => s.radius * 16 * 1.4;
/** Толщина рамки карточек, px. Световой рамке нужен ровно 1: при нуле border-image не рисуется (edgeLightImage) */
const cardBorder = (s: ThemeConfig['surfaces']) => s.fill === 'transparent' ? 0 : edgeLightPct(s) > 0 ? 1 : s.borderWidth;
/**
 * Заливка под световой рамкой: от края рамки, а не от края содержимого. Рамка прозрачна, и градиент,
 * отсчитанный по умолчанию от padding-box, повторялся под ней: у края полоской шёл цвет с другого его конца
 */
const edgeBox = (s: ThemeConfig['surfaces']) => edgeLightPct(s) > 0 ? ' border-box' : '';
/** Световая рамка блока со скруглением radius: картинка из переменной v, куски - по стороне угла */
const edgeFrame = (v: string, radius: number) => {
  const c = edgeLightSlice(radius);
  return `border-image: var(${v}) ${c} / ${c}px stretch`;
};

/**
 * Стеклянные поверхности со своими настройками: на них слой жидкого стекла с отражением. Окна и меню клиента
 * с классами плиток (rounded-2xl border-stroke) - без слоя: его position: relative перебивал fixed окон, и
 * редактор профиля уезжал за низ экрана. :where - чтобы вес селектора остался прежним
 */
const glassTargets = (s: ThemeConfig['surfaces']) =>
  [s.selected !== 'app' ? '[data-slot="card"]' : '[data-slot="card"]:not([class*="border-primary/"])', `${TILE}:not(:where([data-slot]))`, '[data-slot="accordion"]', PROFILE].join(', ');
/** Боковая панель со стеклом карточек («Как карточки» и «Стекло»): отражение кромки у неё - как у карточек */
const sidebarLiquid = (s: ThemeConfig['surfaces']) => liquidOn(s) && (s.sidebar === 'cards' || s.sidebar === 'glass');
/**
 * Своё жидкое стекло панели - без линзы. Вертикаль линзы рассчитана на карточки до 80px высотой (LENS_SD), у
 * высокой панели фон увеличивался только по ширине, и точки фона вытягивались в овалы
 */
const sidebarOwnGlass = (s: ThemeConfig['surfaces']) => sidebarLiquid(s) && !s.liquidLight && s.liquidLens > 0;
/** Скругление панели в px: при --radius по умолчанию - rounded-lg клиента, иначе - как у карточек (surfaceRules) */
const sidebarRadius = (s: ThemeConfig['surfaces']) => Math.abs(s.radius - 0.625) <= 0.001 ? s.radius * 16 : cardRadius(s);
/** Рамка панели, px: «Стекло» толщину рамки карточек не берёт - у неё рамка клиента */
const sidebarBorder = (s: ThemeConfig['surfaces']) => s.sidebar === 'cards' ? cardBorder(s) : 1;

/**
 * Фильтр жидкого стекла (не light). С линзой их два: горизонталь линзы - в долях блока, остальное - в
 * пикселях. radius - скругление края блока, px: с ним кромка отражает то, что под блоком, а с outer -
 * то, что вокруг (это фильтр слоя, который больше блока на pad с каждой стороны)
 */
function liquidFilter(s: ThemeConfig['surfaces'], radius?: number, outer = false): string {
  const lens = s.liquidLens > 0 ? lensZoom(s.liquidLens) : 1;
  const g = radius === undefined ? null : reflectGeo(s);
  // «Преломление» 0 без линзы и отражения: сдвиг нулевой, а фильтр всё равно считал карту сдвигов каждый кадр
  // прокрутки. Остаётся пустое размытие - оно держит стекло карточки корнем фона для слоя «На карточке»
  if (s.liquidStrength <= 0 && lens <= 1 && !g) return s.liquidSmooth === 'soft' ? 'blur(0.5px)' : 'blur(0px)';
  const main = liquidUri(s.liquidStrength, s.liquidEdge, s.liquidSmooth, s.liquidRainbow,
    { lens, inset: g && outer ? g.pad : 0, reflect: g ? { rim: g.rim, reach: g.reach, shine: g.shine, radius: Math.max(0, radius!), outward: outer } : undefined,
      fold: s.liquidProfile === 'fold' ? Math.max(0, radius ?? cardRadius(s)) : undefined, foldBlur: s.liquidFoldBlur, foldBlurWhole: s.blur > 0 });
  return lens > 1 ? `${lensXUri(lens)} ${main}` : main;
}
/** Скругление стеклянной кнопки подключения: тумблер - капсула (152×74, у «Нити» 176×52), шар - круг 128px или углы из настроек */
const powerRadius = (pw: ThemeConfig['power']) => pw.style === 'toggle' ? toggleTrack(pw).short / 2 : pw.shape === 'circle' ? 64 : 1.28 * pw.corner;
/** Фильтр стекла light для блока со скруглением radius */
const lightFilter = (s: ThemeConfig['surfaces'], radius: number) =>
  lightRimUri(s.liquidRim, s.liquidReach, s.liquidShine, s.blur < 2 ? 'soft' : 'off', radius, s.liquidRimAlways, s.liquidLightDiffuse);

/**
 * Стекло по ползункам «Карточки и плитки» - даже если сами карточки другие (сплошные, контур).
 * Им же рисуются стеклянная боковая панель, окошко режима и тумблер «Стекло»
 */
function glassLook(s: ThemeConfig['surfaces']): GlassLook {
  const tint = ownGradient(s) ? 'var(--kt-glass-grad)' : s.gradient ? shade(s.opacity, Math.max(0, s.opacity - 14)) : cm('var(--card)', s.opacity);
  const fill = tint + edgeBox(s);
  // Шероховатость стекла - зерно отдельным верхним слоем фона: матовое стекло вместо гладкого
  const grain = s.grain > 0 ? `${noiseUri(s.grain * 0.45)} 0 0 / 180px 180px, ` : '';
  const stroke = pickColor(s.borderColor, s.borderCustom) ?? 'var(--stroke)';
  // Преломление - последним. Фильтр url() отдаёт картинку ровно по блоку, и размытие после него
  // затягивало прозрачность из-за края: стекло становилось полупрозрачным, сквозь него проступал резкий
  // фон, и чем сильнее размытие, тем заметнее. Размытие клиента у края фон отражает и прозрачности не даёт
  const blur = s.blur > 0 ? `blur(${s.blur}px) saturate(${s.saturate}%)` : '';
  const look = (v: string) => [blur, liquidOn(s) && `var(${v})`].filter(Boolean).join(' ') || 'none';
  return {
    grain, fill, tint, tintAlpha: (!ownGradient(s) && s.gradient ? Math.max(0, s.opacity - 14) : s.opacity) / 100,
    filter: look('--kt-liquid'),
    filterPower: look(liquidOn(s) && (s.liquidLight || liquidReflects(s, 'surface')) ? '--kt-liquid-pw' : '--kt-liquid'),
    layer: liquidLayer(s) ? { pad: reflectGeo(s).pad, filter: look('--kt-liquid-out-pw') } : null,
    rimOver: liquidReflects(s, 'content') ? 'var(--kt-liquid-on-pw)' : null,
    stroke: edgeLightPct(s) > 0 ? 'transparent' : s.borderOpacity >= 100 ? stroke : cm(stroke, s.borderOpacity),
    edge: edgeLightPct(s) > 0
  };
}

function surfaceRules(cfg: ThemeConfig): string {
  const s = cfg.surfaces;
  const sh = cfg.shadows.preset !== 'app';
  const glass = s.fill === 'glass';
  const alpha = cardAlpha(s);
  const gl = glassLook(s);
  const glassBlur = gl.filter, glassFill = gl.fill, glassGrain = gl.grain;
  const own = ownGradient(s);
  const grain = glass ? glassGrain : '';
  const blur = glass ? glassBlur : 'none';
  // С отражением того, что вокруг, стекло и зерно карточек рисует слой ::before (ниже), у самих карточек их нет.
  // Окна и окошко режима внизу панели - без слоя, со своим стеклом
  const layer = liquidLayer(s);
  const cardGrain = layer ? '' : grain;
  const cardBlur = layer ? 'none' : blur;
  // Боковая панель со стеклом карточек отражает кромкой то же, что карточки. При --radius по умолчанию её
  // скругление - как у серверов (rounded-lg), и фильтры у неё их. С линзой у панели своё стекло, без линзы
  const sbSel = `${P} [data-slot="sidebar-inner"]`;
  const sbLiquid = sidebarLiquid(s);
  const sbLg = Math.abs(s.radius - 0.625) <= 0.001;
  const sbOwn = sidebarOwnGlass(s);
  const fill = (!glass && s.fill !== 'solid' ? 'transparent' : own ? 'var(--kt-card-grad)'
    : s.gradient ? shade(alpha, Math.max(0, alpha - (glass ? 14 : 0))) : cm('var(--card)', alpha)) + edgeBox(s);
  const bw = cardBorder(s);
  const stroke = pickColor(s.borderColor, s.borderCustom) ?? 'var(--stroke)';
  const border = bw === 0 ? 'transparent' : gl.stroke;
  // Наведение «Рамка» и «Свечение» красит рамку, а картинка световой рамки закрыла бы цвет
  const noEdge = edgeLightPct(s) > 0 && 'border-image: none';
  let out = '';

  // Скругления. Клиент считает rounded-sm/md/lg/xl как --radius ± несколько пикселей, поэтому при
  // --radius: 0 углы всё равно остаются круглыми. Пересчитываем пропорционально - 0 даёт острые углы
  if (Math.abs(s.radius - 0.625) > 0.001) {
    out += rule(`${P} .rounded-2xl`, ['border-radius: calc(var(--radius) * 1.6)']);
    out += rule(`${P} .rounded-xl`, ['border-radius: calc(var(--radius) * 1.4)']);
    out += rule(`${P} .rounded-lg`, ['border-radius: var(--radius)']);
    out += rule(`${P} .rounded-md`, ['border-radius: calc(var(--radius) * 0.8)']);
    out += rule(`${P} :is(.rounded-sm, .rounded)`, ['border-radius: calc(var(--radius) * 0.6)']);
    out += rule(`${P} :is(${POPUPS}, [data-slot="sidebar-inner"])`, ['border-radius: calc(var(--radius) * 1.4) !important']);
    out += rule(`${P} ${BANNER}`, ['border-radius: calc(var(--radius) * 1.6) !important']);
  }

  if (s.custom) {
    out += rule([`${P} ${CARD_BASE}`, `${P} ${TILE}`, `${P} [data-slot="accordion"]`], [
      `background: ${cardGrain}${fill} !important`,
      `border-color: ${border} !important`,
      `border-width: ${bw}px !important`,
      `backdrop-filter: ${cardBlur} !important`
    ]);
    // Меню трея: шапка, режимы и группы - как плитки. Слоя жидкого стекла у них нет (glassTargets),
    // поэтому стекло и зерно свои, как у окон
    out += rule(`${P} ${TRAY_CARDS}`, [`background: ${grain}${fill} !important`, `border-color: ${border} !important`,
      `border-width: ${bw}px !important`, `backdrop-filter: ${blur} !important`]);
    // Панели настроек и правил - как карточки, но без жидкого стекла: они высокие, а линза и кромка
    // рассчитаны на карточки до 80px. Стекло - обычное размытие
    out += rule(`${P} ${PANEL}`, [`background: ${grain}${fill} !important`, `border-color: ${border} !important`,
      `border-width: ${bw}px !important`, `backdrop-filter: ${glass && s.blur > 0 ? `blur(${s.blur}px) saturate(${s.saturate}%)` : 'none'} !important`]);
    // Подложка раскрытой группы прокси - прозрачнее карточек. --kt-row-k проявляет её при раскрытии (см. ниже)
    out += rule(`${P} div[class*="bg-card/30"]`, [`background: ${rowFade('var(--card)', alpha * 0.5)} !important`,
      `border-color: ${border === 'transparent' ? 'transparent' : rowFade(stroke, Math.min(100, s.borderOpacity))} !important`]);
    // Окна и меню с классами плиток слоя не получают (glassTargets): стекло и зерно у них свои, как без отражения
    if (layer) out += rule(`${P} ${TILE}[data-slot]`, [`background: ${grain}${fill} !important`, `backdrop-filter: ${blur} !important`]);
    out += rule([`${P} ${PROFILE}`, PINNED], [`backdrop-filter: ${cardBlur} !important`, `border-width: ${bw}px !important`]);
    // Рамка профилей - отдельная переменная клиента (border-stroke-profile-inactive) со своим цветом из
    // палитры. Задаём её всегда, а не только при своём цвете: иначе при «Авто» заметность рамок до
    // профилей не доходила. Рамку текущего профиля оформляет его стиль
    out += rule(`${P} ${PROFILE}`, [`--stroke-profile-inactive: ${border}`]);
    // Окна и меню остаются читаемыми при любом фоне карточек
    out += rule(`${P} :is(${POPUPS})`, [
      `background: ${grain}${cm('var(--popover)', Math.max(alpha, 78))} !important`,
      `border-color: ${border === 'transparent' ? 'var(--stroke)' : border} !important`,
      `backdrop-filter: blur(${Math.max(s.blur, 18)}px) saturate(${s.saturate}%) !important`
    ]);
    // Списки и меню клиента с классами плиток (rounded-2xl border-stroke) берут стекло карточек - правило плиток
    // сильнее: с жидким стеклом это прозрачная линза со складкой у кромки, и пользователю она нравится. Заливку им
    // дают плотнее карточек на 20%, чтобы пункты читались поверх того, что под списком, но не меньше порога: у почти
    // прозрачных карточек список иначе сливался бы с тем, что под ним. :not(#kt) - вес выше правила плиток.
    // Карточкам «Без фона» стекла брать неоткуда - окна и меню остаются матовыми. Плашка обновления - как списки
    const tilePops = `${P} :is(${POPUPS}).rounded-2xl.border-stroke:not(#kt)`;
    const popStroke = border === 'transparent' ? 'var(--stroke)' : border;
    if (s.fill === 'transparent') {
      out += rule([tilePops, `${P} ${BANNER}`], [`background: ${cm('var(--popover)', 78)} !important`, 'border-color: var(--stroke) !important',
        'border-width: 1px !important', `backdrop-filter: blur(${Math.max(s.blur, 18)}px) saturate(${s.saturate}%) !important`]);
    } else {
      const popFill = `${grain}${cm('var(--card)', Math.min(100, Math.max(alpha + 20, liquidOn(s) || s.blur >= 8 ? 45 : 70)))}`;
      out += rule(tilePops, [`background: ${popFill} !important`]);
      out += rule(`${P} ${BANNER}`, [`background: ${popFill} !important`, `border-color: ${popStroke} !important`, `backdrop-filter: ${blur} !important`]);
    }
    out += rule(`${P} [data-sonner-toast]`, [
      `background: ${cm('var(--popover)', Math.max(alpha, 85))} !important`,
      'border-radius: var(--radius) !important',
      `backdrop-filter: blur(${Math.max(s.blur, 18)}px) !important`
    ]);
  }

  // Световая рамка: у каждого скругления своя картинка, а у схем - свои яркости. У выбранного сервера и
  // текущего профиля рамка своего стиля, окна и меню остаются с обычной
  if (edgeLightPct(s) > 0) {
    const T = `${P} :is(${CARD_BASE}, [data-slot="accordion"], ${PANEL})`;
    out += rule(T, [edgeFrame('--kt-edge', cardRadius(s))]);
    out += rule(`${T}.rounded-lg`, [edgeFrame('--kt-edge-lg', s.radius * 16)]);
    out += rule(`${P} ${TRAY_CARDS}`, [edgeFrame('--kt-edge', cardRadius(s))]);
    out += rule(`${P} ${TRAY_CARDS}.rounded-lg`, [edgeFrame('--kt-edge-lg', s.radius * 16)]);
    out += rule([`${P} ${TILE}:not(:where([data-slot]))`, `${P} ${PROFILE}:not([aria-selected="true"])`], [edgeFrame('--kt-edge-2xl', s.radius * 16 * 1.6)]);
    if (sbLiquid) out += rule(sbSel, [edgeFrame('--kt-edge-sb', sidebarRadius(s))]);
    for (const { scheme, sel } of schemeScopes(cfg.mode)) {
      const img = (radius: number) => edgeLightImage(radius, scheme, s.liquidEdgeLight);
      const pw = powerRadius(cfg.power), w = cfg.power.ringWidth;
      out += rule(sel, [`--kt-edge: ${img(cardRadius(s))}`, `--kt-edge-lg: ${img(s.radius * 16)}`, `--kt-edge-2xl: ${img(s.radius * 16 * 1.6)}`,
        sbLiquid && `--kt-edge-sb: ${img(sidebarRadius(s))}`,
        // Кнопка подключения: скругление знает только генератор, поэтому в переменной всё значение целиком
        // толщина линии - её же рамка, а сила растёт с толщиной, чтобы ползунок был виден и при слабом свете
        powerGlassy(cfg.power) && w > 0 && `--kt-edge-pw-f: ${edgeLightImage(pw, scheme, s.liquidEdgeLight, w, Math.min(100, Math.max(s.liquidEdgeLight, 14 * w)))} ${edgeLightSlice(pw)} / ${edgeLightSlice(pw)}px stretch`]);
    }
  }

  // Отражение того, что под карточкой: полоса повторяет скругление, у серверов (rounded-lg) фильтр свой
  if (liquidReflects(s, 'surface')) out += rule(`${P} :is(${glassTargets(s)}).rounded-lg`, [`backdrop-filter: ${blur.replace('var(--kt-liquid)', 'var(--kt-liquid-lg)')} !important`]);

  // Отражение того, что на карточке: слой ::before поверх содержимого (z-index 1, под эффектом нажатия -
  // он в ::after). Его стекло видит саму карточку и отдаёт только полосу у края (contentRimUri), прозрачную
  // там, где отражать нечего, - остальное под слоем не меняется
  if (liquidReflects(s, 'content')) {
    const T = `${P} :is(${glassTargets(s)})`;
    const over = (v: string) => ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: inherit', 'z-index: 1', 'pointer-events: none',
      `backdrop-filter: var(${v})`];
    // Серверы, шапки групп, строки правил - карточки без отступов с одним card-content во всю карточку. Им полосу
    // рисует обычный filter содержимого: его Chromium растрирует один раз, а backdrop-filter слоя считал заново
    // каждый кадр прокрутки (32 карточки на экране: 45 кадров/с вместо 180). filter срезал бы свечение текста
    // за краем карточки, поэтому при тени таких мест - только серверы: они и так обрезаны (overflow-hidden)
    const flat = `[data-slot="card"].py-0${textShadowsOn(cfg).some((t) => t.targets.some((x) => CARD_TEXT.includes(x))) ? '.overflow-hidden' : ''}`;
    const CC = '> [data-slot="card-content"]:only-child';
    out += rule(`:where(${T})`, ['position: relative']);
    out += rule(`${T}:not(:where(${flat}:has(${CC})))::before`, over('--kt-liquid-on'));
    out += rule(`${T}:not(:where(${flat}:has(${CC}))).rounded-lg::before`, ['backdrop-filter: var(--kt-liquid-on-lg)']);
    out += rule(`${T}${flat} ${CC}`, ['filter: var(--kt-liquid-oc)']);
    out += rule(`${T}${flat}.rounded-lg ${CC}`, ['filter: var(--kt-liquid-oc-lg)']);
    // Содержимое кладётся на заливку карточки - у каждой схемы своя
    for (const { scheme, sel } of schemeScopes(cfg.mode)) {
      const fill = cardFill(cfg, scheme);
      out += rule(sel, [`--kt-liquid-oc: ${contentRimUri(s, cardRadius(s), undefined, fill)}`, `--kt-liquid-oc-lg: ${contentRimUri(s, s.radius * 16, undefined, fill)}`]);
    }
    if (sbLiquid) {
      out += rule(`:where(${sbSel})`, ['position: relative']);
      out += rule(`${sbSel}::before`, over(sbLg ? '--kt-liquid-on-lg' : '--kt-liquid-on'));
    }
  }

  // Жидкое стекло с отражением того, что вокруг. Стекло видит фон только в своих границах, поэтому его рисует
  // слой ::before, больше карточки на pad px с каждой стороны: так у края есть то, что лежит снаружи. Скругление
  // ему даёт только маска - overflow и clip-path карточки результат стекла режут прямоугольником. Слой
  // под содержимым, но над фоном карточки (isolation): её заливка и рамка видны сквозь стекло размытыми,
  // а внутренние тени (блик по кромке, рамка выбранного) слой рисует сам поверх - inherit. Прозрачность и
  // filter у самой карточки выключили бы стекло слоя, поэтому анимации появления и подсветка наведения в
  // этом режиме меняют не карточку, а слой и содержимое (motionRules, ниже - наведение на выбранный)
  if (layer) {
    const { pad } = reflectGeo(s);
    const targets = glassTargets(s);
    const T = `${P} :is(${targets})`;
    const r = (k: number) => px(s.radius * 16 * k - bw + pad);
    const look = (v: string) => `${s.blur > 0 ? `blur(${s.blur}px) saturate(${s.saturate}%) ` : ''}var(${v})`;
    const glassLayer = (radius: string, v: string) => ['content: ""', 'position: absolute', `inset: -${pad}px`, `border: ${pad}px solid transparent`, `border-radius: ${radius}`,
      'z-index: -1', 'pointer-events: none', `backdrop-filter: ${look(v)}`, 'mask: linear-gradient(#000 0 0) padding-box',
      s.grain > 0 && `background: ${noiseUri(s.grain * 0.45)} 0 0 / 180px 180px padding-box`, 'box-shadow: inherit',
      'opacity: var(--kt-in-o, 1)', 'transition: filter var(--kt-dur) var(--kt-ease-fade)'];
    out += rule(`:where(${T})`, ['position: relative', 'isolation: isolate']);
    // При появлении проявляются слой и содержимое: их прозрачность - --kt-in-o из ключевых кадров карточки
    out += rule(`:where(${T} > *)`, ['opacity: var(--kt-in-o, 1)']);
    out += rule(`${T}::before`, glassLayer(r(1.4), '--kt-liquid-out'));
    // Скругления клиента: у карточек rounded-xl (×1.4), у серверов rounded-lg, у плиток и профилей rounded-2xl (×1.6)
    out += rule(`${T}.rounded-lg::before`, [`border-radius: ${r(1)}`, `backdrop-filter: ${look('--kt-liquid-out-lg')}`]);
    out += rule(`${T}.rounded-2xl::before`, [`border-radius: ${r(1.6)}`]);
    // Слой выходит за карточку и добавлял ширины прокручиваемым областям: у списка прокси появлялась полоса
    // прокрутки по горизонтали. Её у этих областей не бывает (у подключений таблица прокручивается в своей обёртке)
    out += rule(`${P} :is(.content.custom-scrollbar, [data-virtuoso-scroller])`, ['overflow-x: hidden']);
    if (sbLiquid) {
      out += rule(`:where(${sbSel})`, ['position: relative', 'isolation: isolate']);
      out += rule(`${sbSel}::before`, glassLayer(px(sidebarRadius(s) - sidebarBorder(s) + pad), sbOwn ? '--kt-liquid-sb' : sbLg ? '--kt-liquid-out-lg' : '--kt-liquid-out'));
    }
  }

  // Тени
  if (sh) {
    if (cfg.shadows.cards) {
      out += rule([`${P} ${CARD_BASE}`, `${P} ${TILE}`, `${P} ${PROFILE}`, `${P} [data-slot="accordion"]`, PINNED, `${P} ${PANEL}`], ['box-shadow: var(--kt-shadow-card) !important']);
      // Подложка раскрытой группы прокси: у последней строки клиент рисует свою тень (shadow-sm), и при
      // «Без тени» она оставалась. Тень темы ей не даём: она легла бы ступенькой только по бокам
      // последней строки. Тени дают карточки серверов внутри
      out += rule(`${P} div[class*="bg-card/30"]`, ['box-shadow: none !important']);
      // Свои тени клиента (shadow-sm) у выбранного сервера и активного подключения - тоже тенью темы.
      // Стиль выбранного со своей тенью (свечение, неон...) задан ниже и перекрывает эту
      out += rule([SELECTED, `${P} [class*="from-gradient-start-power-on/[0.06]"]`], ['box-shadow: var(--kt-shadow-card) !important']);
    }
    if (cfg.shadows.popups) out += rule([`${P} :is(${POPUPS})`, `${P} ${BANNER}`, `${P} [data-sonner-toast]`], ['box-shadow: var(--kt-shadow-pop) !important']);
    // Активная кнопка режима внизу боковой панели (Правила/Глобальный) - как активная вкладка, со своей
    // тенью клиента (shadow-sm), которая иначе оставалась при «Без тени»
    if (cfg.shadows.buttons) out += rule([`${P} [data-slot="button"]:is([data-variant="default"], [data-variant="outline"], [data-variant="destructive"], [data-variant="secondary"])`,
      `${P} [data-slot="tabs-trigger"][data-state="active"]`, `${P} [data-slot="sidebar-footer"] button[class*="from-gradient-start-power-on/15"]`, `${P} ${SEG_ON}`], ['box-shadow: var(--kt-shadow-btn) !important']);
  } else if (hasHighlight(s)) {
    // Блик по кромке при тенях «Как в клиенте»: раньше он рисовался только вместе с тенями темы и при
    // тенях клиента молча пропадал. У карточек он идёт одним списком с их тенью клиента (shadow-sm)
    out += rule([`${P} ${CARD_BASE}`, `${P} [data-slot="accordion"]`], [`box-shadow: var(--kt-highlight), ${APP_SHADOW_SM} !important`]);
    out += rule([`${P} ${TILE}`, `${P} ${PROFILE}`], ['box-shadow: var(--kt-highlight) !important']);
  }

  // Раскрытие группы прокси. Каждая строка серверов в клиенте - отдельный элемент списка со своей
  // подложкой, и клиент проявляет строку целиком (proxy-row-enter: прозрачность и сдвиг, задержка
  // строки - инлайн-стилем). Пока строка анимируется, она - отдельный слой: подложка следующей строки
  // ложится поверх теней карточек, а в конце анимации тени разом «догружаются». Прозрачность строки к
  // тому же выключает стекло карточек внутри. Поэтому строка сама не двигается и не проявляется -
  // плавно появляется только её подложка (анимируется --kt-row-k, отдельного слоя это не создаёт), а
  // карточки появляются своей анимацией с задержкой своей строки. Карточки - position: relative:
  // так их тени всегда рисуются поверх подложек соседних строк, а не то поверх, то под ними
  if (rowsFixed(cfg)) {
    const ROW = `${P} .animate-proxy-row-enter`;
    out += rule(ROW, ['animation-name: kt-row-bg !important', 'animation-fill-mode: backwards !important']);
    // Без своих поверхностей подложка как у клиента (bg-card/30, border-border/50), но проявляется
    if (!s.custom) out += rule(ROW, ['background-color: color-mix(in oklab, var(--card) calc(30% * var(--kt-row-k, 1)), transparent)',
      'border-color: color-mix(in oklab, var(--border) calc(50% * var(--kt-row-k, 1)), transparent)']);
    out += rule(PROXY, ['position: relative']);
    out += rule(`${ROW} > div`, ['animation-delay: inherit']);
    // С появлением карточек серверы появляются им (--kt-fresh у строки равна 1), без него - сами
    out += rule(`${ROW} > div > ${PROXY_SEL}`, [cfg.motion.entrance === 'none' && 'animation: kt-row-in var(--kt-dur-slow) var(--kt-ease-out) backwards', 'animation-delay: inherit !important']);
  }

  // Место для теней у края страницы. Страница прокручивается внутри .content (а та - внутри .main),
  // и прокрутка срезает всё, что выходит за её край: тень и свечение карточек обрывались ровной
  // линией у боковой панели и под заголовком. Расширяем области прокрутки наружу, а содержимое
  // возвращаем на место отступом той же величины. Слева у страницы и так есть 8px
  const reach = shadowReach(cfg.shadows, s.hover === 'lift' || s.groupHover === 'lift' || s.profileHover === 'lift');
  const selGlow = (v: SelectedStyle) => v === 'glow' ? 16 : v === 'halo' ? 3 : 0;
  const glowReach = Math.max([s.hover, s.groupHover, s.profileHover].includes('glow') ? 18 : 0, selGlow(s.selected), selGlow(s.profileSelected),
    s.selectedHover === 'glow' || s.profileSelectedHover === 'glow' ? 10 : 0);
  const roomL = Math.min(40, Math.ceil(Math.max(reach.left, glowReach)));
  // Сверху - не больше 16px: прокручиваемое содержимое уходит под заголовок страницы, а он прозрачный.
  // Подъём выносит карточку на 2px вверх вместе с тенью: у самой верхней группы прокси срезалась рамка
  const lifts = [s.hover, s.groupHover, s.selectedHover, s.profileHover, s.profileSelectedHover].includes('lift');
  const roomT = Math.min(TOP_ROOM, Math.ceil(Math.max(reach.top + (lifts ? 2 : 0), glowReach)));
  const content = `${P} .content.custom-scrollbar`;
  if (roomL > 8) {
    out += rule(`${P} .main.overflow-y-auto`, [`margin-left: -${roomL}px`, `padding-left: ${roomL}px`]);
    out += rule(content, [`margin-left: -${roomL}px`, `padding-left: ${roomL}px`]);
    // Списки прокси, правил, логов и подключений прокручиваются сами (react-virtuoso). Список в них
    // спозиционирован абсолютно, поэтому отступ - у обёрток списка, а не у области прокрутки
    out += rule(`${P} [data-virtuoso-scroller]`, [`margin-left: -${roomL}px`]);
    out += rule(`${P} [data-virtuoso-scroller] > div`, [`padding-left: ${roomL}px`]);
    // Боковая панель - над расширенной областью, иначе та перехватит наведение и клики у её края
    out += rule(`${P} [data-slot="sidebar-container"]`, ['z-index: 11']);
  }
  if (roomT > 0) {
    // Высота .content посчитана от высоты окна - отступ в неё не входит (content-box), и низ остаётся на месте
    out += rule(content, ['box-sizing: content-box', `margin-top: -${roomT}px`, `padding-top: ${roomT}px`]);
    out += rule(`${content}::-webkit-scrollbar-track`, [`margin-top: ${roomT}px`]);
    // Список прокси (GroupedVirtuoso) прокручивается сам и срезал верх первой группы ещё раз, по своему
    // краю. Расширяем его вверх, а слой со списком и липкую шапку текущей группы опускаем на место:
    // клиент ставит им top: 0 инлайн-стилем. Шапка при прокрутке липнет там же, где группа стоит в покое.
    // Слой со списком растянут на всю высоту (height: 100%) - укорачиваем его на тот же отступ, иначе он
    // торчал за низ, и полоса прокрутки была всегда, даже у свёрнутых групп.
    // Только у прокси: списки правил, логов и подключений стоят под панелью поиска и накрыли бы её
    const VS = `${P} [class~="h-[calc(100vh-58px)]"] > [data-virtuoso-scroller]`;
    out += rule(VS, [`margin-top: -${roomT}px`, `height: calc(100% + ${roomT}px) !important`]);
    out += rule(`${VS} > :is([data-viewport-type], div:has(> [data-testid="virtuoso-top-item-list"]))`, [`top: ${roomT}px !important`]);
    out += rule(`${VS} > [data-viewport-type]`, [`height: calc(100% - ${roomT}px) !important`]);
    out += rule(`${VS}::-webkit-scrollbar-track`, [`margin-top: ${roomT}px`]);
  }

  // Боковая панель. Со слоем жидкого стекла её стекло и зерно рисует ::before (выше), с линзой стекло у неё своё,
  // а при отражении того, что под ней, полоса повторяет её скругление
  const sbGlass = (b: string) => !sbLiquid ? b : layer ? 'none' : sbOwn ? b.replace('var(--kt-liquid)', 'var(--kt-liquid-sb)')
    : sbLg && liquidReflects(s, 'surface') ? b.replace('var(--kt-liquid)', 'var(--kt-liquid-lg)') : b;
  const sbGrain = (g: string) => sbLiquid && layer ? '' : g;
  // Тень панели - как у карточек: тенью темы, а при тенях «Как в клиенте» - бликом поверх своей тени
  // клиента (shadow-sm). Раньше блик у панели был только вместе с тенями темы
  const sbShadow = sh ? cfg.shadows.cards && 'box-shadow: var(--kt-shadow-card) !important'
    : hasHighlight(s) && `box-shadow: var(--kt-highlight), ${APP_SHADOW_SM} !important`;
  // "Как карточки": тот же фон, рамка и стекло, что у карточек (если у карточек свои настройки)
  if (s.sidebar === 'cards' && s.custom) out += rule(sbSel, [`background: ${sbGrain(grain)}${fill} !important`, `border-color: ${border} !important`, `border-width: ${bw}px !important`, `backdrop-filter: ${sbGlass(blur)} !important`,
    (s.fill === 'glass' || s.fill === 'solid') && sbShadow || 'box-shadow: none !important']);
  if (s.sidebar === 'glass') out += rule(sbSel, [`background: ${sbGrain(glassGrain)}${glassFill} !important`, `border-color: ${border} !important`, `backdrop-filter: ${sbGlass(glassBlur)} !important`, sbShadow]);
  if (s.sidebar === 'solid') out += rule(sbSel, ['background: var(--card) !important', `border-color: ${border} !important`, 'backdrop-filter: none !important', sbShadow]);
  if (s.sidebar === 'transparent') out += rule(sbSel, ['background: transparent !important', 'border-color: transparent !important', 'box-shadow: none !important', 'backdrop-filter: none !important']);
  if (s.sidebar === 'outline') out += rule(sbSel, ['background: transparent !important', `border-color: ${border} !important`, 'box-shadow: none !important', 'backdrop-filter: none !important']);
  // Переключатель режима внизу панели (Правила/Глобальный) - отдельное окошко со своими фоном и рамкой
  // (bg-card/50 border-stroke), их не меняла ни одна настройка. Повторяет фон панели, а при панели
  // «Как в клиенте» - карточки: толщину, цвет и заметность рамки
  // С 1.7 - radiogroup с ползунком (bg-foreground/5), до 1.7 - стекло (backdrop-blur-xl)
  const SW = `${P} [data-slot="sidebar-footer"] div.rounded-lg.border-stroke:is(.backdrop-blur-xl, [role="radiogroup"])`;
  const sw = s.sidebar === 'app' || s.sidebar === 'cards' ? (s.custom ? 'cards' : 'app') : s.sidebar;
  if (sw === 'cards') out += rule(SW, [`background: ${grain}${fill} !important`, `border-color: ${border} !important`, `border-width: ${bw}px !important`, `backdrop-filter: ${blur} !important`, edgeLightPct(s) > 0 && edgeFrame('--kt-edge-lg', s.radius * 16)]);
  if (sw === 'glass') out += rule(SW, [`background: ${glassGrain}${glassFill} !important`, `border-color: ${border} !important`, `backdrop-filter: ${glassBlur} !important`, edgeLightPct(s) > 0 && edgeFrame('--kt-edge-lg', s.radius * 16)]);
  if (sw === 'solid') out += rule(SW, ['background: var(--card) !important', `border-color: ${border} !important`, 'backdrop-filter: none !important']);
  if (sw === 'outline') out += rule(SW, ['background: transparent !important', `border-color: ${border} !important`, 'backdrop-filter: none !important']);
  if (sw === 'transparent') out += rule(SW, ['background: transparent !important', 'border-color: transparent !important', 'backdrop-filter: none !important']);

  // Активный пункт меню
  const sideNav = `${P} [data-slot="sidebar-menu-button"][data-active="true"]`;
  // Разделы на странице настроек (с 1.7) - такое же меню, только без data-slot. Пока стиль «Как в клиенте», его не трогаем
  const setNav = `${P} ${SETTINGS_NAV} button[aria-current="page"]`;
  const nav = s.settingsNav === 'same' ? [sideNav, setNav] : [sideNav];
  const navAt = (tail: string) => nav.map((x) => x + tail);
  if (s.navActive === 'fill') out += rule(nav, [`background: ${cm('var(--primary)', 16)} !important`, 'color: var(--primary) !important', 'box-shadow: none !important']);
  if (s.navActive === 'gradient') out += rule(nav, ['background: linear-gradient(135deg, color-mix(in srgb, var(--gradient-start-power-on) 30%, transparent), color-mix(in srgb, var(--gradient-end-power-on) 22%, transparent)) !important', 'box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--stroke-power-on) 45%, transparent) !important']);
  if (s.navActive === 'glow') out += rule(nav, ['background: var(--primary) !important', 'color: var(--primary-foreground) !important', `box-shadow: 0 6px 18px -5px ${cm('var(--primary)', 60)} !important`]);
  if (s.navActive === 'solid') out += rule(nav, ['background: var(--foreground) !important', 'color: var(--background) !important', 'box-shadow: none !important']);
  if (s.navActive === 'outline') out += rule(nav, ['background: transparent !important', 'color: var(--primary) !important', 'box-shadow: inset 0 0 0 1.5px var(--primary) !important']);
  // Свет слева тает к правому краю, иконка цветом акцента
  if (s.navActive === 'beam') out += rule(nav, [`background: linear-gradient(90deg, ${cm('var(--primary)', 30)}, ${cm('var(--primary)', 4)} 88%) !important`, 'box-shadow: none !important']) + rule(navAt(' > svg'), ['color: var(--primary)']);
  // Приподнятая плитка: плотный цвет карточек, тонкая кромка и тень под ней
  if (s.navActive === 'tile') out += rule(nav, ['background: var(--card) !important', `box-shadow: inset 0 0 0 1px ${cm('var(--stroke)', 80)}, inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 1px 2px rgba(0, 0, 0, 0.14), 0 5px 14px -4px rgba(0, 0, 0, 0.26) !important`]);
  // Без подложки: светящаяся точка у правого края, а в свёрнутой панели - под иконкой
  if (s.navActive === 'dot') {
    out += rule(nav, ['position: relative', 'background: transparent !important', 'box-shadow: none !important']);
    out += rule(navAt(' > svg'), ['color: var(--primary)']);
    out += rule(navAt('::before'), ['content: ""', 'position: absolute', 'right: 10px', 'top: calc(50% - 3px)', 'width: 6px', 'height: 6px', 'border-radius: 50%', 'background: var(--primary)', `box-shadow: 0 0 9px 1px ${cm('var(--primary)', 65)}`]);
    out += rule(`${P} [data-collapsible="icon"] [data-slot="sidebar-menu-button"][data-active="true"]::before`, ['right: calc(50% - 2px)', 'top: auto', 'bottom: 0', 'width: 4px', 'height: 4px']);
    if (nav.length > 1) out += rule(`${setNav}.px-0::before`, ['right: calc(50% - 2px)', 'top: auto', 'bottom: 0', 'width: 4px', 'height: 4px']);
  }
  if (s.navActive === 'bar') {
    out += rule(nav, [`background: ${cm('var(--accent)', 70)} !important`, 'box-shadow: none !important']);
    out += rule(navAt('::before'), ['content: ""', 'position: absolute', 'left: 0', 'top: 22%', 'bottom: 22%', 'width: 3px', 'border-radius: 3px', 'background: var(--primary)']);
  }
  if (s.navActive === 'capsule') out += rule(nav, ['border-radius: 999px !important', `background: ${cm('var(--primary)', 16)} !important`, 'color: var(--primary) !important',
    `box-shadow: inset 0 0 0 1px ${cm('var(--primary)', 40)} !important`]);
  // Жидкое стекло: капля с бликами сверху и снизу, фон под ней преломляется у краёв. Подложка - тоном
  // акцента, иначе на светлой панели белая капля не видна
  if (s.navActive === 'liquid') out += rule(nav, [`border-radius: ${s.navRadius}px !important`, 'color: var(--primary) !important',
    `background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.03)), ${cm('var(--primary)', s.navOpacity)} !important`,
    'backdrop-filter: blur(2px) saturate(180%) var(--kt-liquid-sm) !important',
    `box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px ${cm('var(--foreground)', 10)}, 0 4px 14px rgba(0, 0, 0, 0.18) !important`]);
  // Свой цвет активного пункта. Стили на акценте и цвете кнопки перекрашивают их переменные, у рамки
  // клиента это цвет рамки, у инверсии - заливка
  const nc = pickColor(s.navColor, s.navCustom);
  if (nc) out += rule(nav, [...accentVars(nc, true), s.navActive === 'app' && `--tw-ring-color: ${nc}`,
    ...(s.navActive === 'solid' ? [`background: ${nc} !important`, `color: ${onColor(nc)} !important`] : [])]);
  if (nav.length > 1 && s.navActive !== 'app') {
    // Своя рамка пункта (border-stroke-power-on) спорила бы со стилем: убираем, а текст отступом оставляем на месте
    out += rule(setNav, ['position: relative', 'border: 0 !important']) + rule(`${setNav}:not(.px-0)`, ['padding-inline: calc(0.625rem + 1px)']);
    if (s.settingsNavText > 0) out += rule(`${P} ${SETTINGS_NAV} button.h-8:not([aria-current], :hover)`, [`color: ${cm('var(--foreground)', s.settingsNavText, 'var(--muted-foreground)')}`]);
  }
  // Тем же цветом - активная кнопка режима (Правила/Глобальный): её градиент и рамка - цвета кнопки подключения
  out += rule(`${P} [data-slot="sidebar-footer"] button[class*="from-gradient-start-power-on/15"]`, accentVars(nc));

  // Выбранный сервер
  const sel = SELECTED;
  const card = cm('var(--card)', s.custom ? alpha : 50);
  const pm = (k: number) => cm('var(--primary)', k);
  const tint = (k: number) => `color-mix(in srgb, var(--primary) ${k}%, ${card})`;
  const bgSel = (bg: string) => `background: ${cardGrain}${bg}${edgeBox(s)} !important`;
  // Рамка выбранного - той же толщины, что у остальных карточек: стоило ей стать толще, и при щелчке
  // выбранная карточка вырастала, а прежняя сжималась - ряд прыгал. Если у карточек рамки нет, цвет
  // рамки выбранного рисуем контуром по внутреннему краю: контур не занимает места
  const selOutline = s.custom && bw === 0;
  const bc = (c: string, w = 1): Decl[] => selOutline || w > 1 ? [`outline: ${w}px solid ${c}`, `outline-offset: -${w}px`, w > 1 && 'border-color: transparent !important']
    : [`border-color: ${c} !important`];
  // Контур рисуется поверх фона и псевдоэлементов, и полосы у края (полоска пинга) теряли под ним пиксель - а при дробном масштабе экрана то один, то два, и толщина полосы
  // плясала от сервера к серверу. Ставим их внутрь контура, как раньше они стояли внутри рамки
  // Насколько контур заходит дальше настоящей рамки (у клиента без своих поверхностей она 1px)
  const fw = Math.max(0, (selOutline ? 1 : 0) - (s.custom ? bw : 1));
  const baseSel = s.custom ? [`backdrop-filter: ${cardBlur} !important`, `border-width: ${bw}px !important`] : [];
  // Стили выбранного - и у сервера, и у текущего профиля
  const selDecls = (v: Exclude<SelectedStyle, 'app'>): Decl[] => ({
    tint: [bgSel(tint(16)), ...bc(pm(55))],
    gradient: [bgSel(`linear-gradient(115deg, ${pm(30)}, ${pm(6)})`), ...bc(pm(50))],
    // Чёткая линия по рамке и мягкий свет от неё - наружу и внутрь
    glow: [bgSel(tint(9)), ...bc(pm(92)), `box-shadow: 0 0 18px -2px ${pm(50)}, inset 0 0 16px -5px ${pm(38)} !important`],
    outline: [bgSel(card), 'border-color: transparent !important', 'box-shadow: inset 0 0 0 1.5px var(--primary) !important'],
    power: [bgSel('linear-gradient(115deg, color-mix(in srgb, var(--gradient-start-power-on) 30%, transparent), color-mix(in srgb, var(--gradient-end-power-on) 14%, transparent))'), ...bc('color-mix(in srgb, var(--stroke-power-on) 60%, transparent)')],
    // Сияние анимирует позицию фона - её нельзя задавать с !important, поэтому фон по частям. Сама анимация - в
    // motionRules (selectedAnims)
    aurora: [`background-color: ${card} !important`, `background-image: linear-gradient(120deg, color-mix(in srgb, var(--gradient-start-power-on) 34%, transparent), ${pm(16)}, color-mix(in srgb, var(--gradient-end-power-on) 34%, transparent), ${pm(10)}) !important`,
      'background-size: 300% 100% !important', ...bc(pm(45))],
    spotlight: [bgSel(`radial-gradient(120% 160% at 0% 50%, ${pm(32)}, transparent 62%), ${card}`), ...bc(pm(40))],
    // Залит акцентом целиком. Цвета содержимого - в selInner
    solid: [`background: ${cardGrain}var(--primary)${edgeBox(s)} !important`, 'color: var(--primary-foreground) !important', ...bc('var(--primary)')],
    // Метка у левого края и слабый свет от неё
    bar: [bgSel(`linear-gradient(var(--primary), var(--primary)) left center / 3px 54% no-repeat, linear-gradient(90deg, ${pm(20)}, transparent 58%), ${card}`), ...bc(cm('var(--stroke)', 90))],
    // Чёткая рамка и второе кольцо вокруг неё, как у поля в фокусе
    halo: [bgSel(tint(7)), ...bc('var(--primary)'), `box-shadow: 0 0 0 3px ${pm(24)} !important`],
    // Без цвета: карточка просто светлее соседних
    neutral: [bgSel(`color-mix(in srgb, var(--foreground) 13%, ${card})`), ...bc(cm('var(--foreground)', 42))]
  } satisfies Record<Exclude<SelectedStyle, 'app'>, Decl[]>)[v] ?? [];
  // Содержимое карточки, залитой акцентом: текст, задержка и полоски - цветом текста на акценте
  const selInner = (v: SelectedStyle, at: string) => v !== 'solid' ? '' : rule(`${at} > *`, ['--foreground: var(--primary-foreground)', '--card-foreground: var(--primary-foreground)', '--muted-foreground: color-mix(in srgb, var(--primary-foreground) 74%, transparent)',
    '--primary: var(--primary-foreground)', '--success: var(--primary-foreground)', '--warning: var(--primary-foreground)', '--destructive: var(--primary-foreground)', '--stroke: color-mix(in srgb, var(--primary-foreground) 30%, transparent)', 'color: var(--primary-foreground)']);
  // Свой цвет выбранного сервера - и у стиля клиента: его классы (bg-primary/10, border-primary/30)
  // берут акцент из той же переменной
  out += rule(sel, accentVars(pickColor(s.selectedColor, s.selectedCustom), s.selected === 'solid'));
  if (s.selected !== 'app') out += rule(sel, [...baseSel, ...selDecls(s.selected), fw > 0 && `--kt-frame: ${fw}px`]) + selInner(s.selected, sel);
  // И у стиля клиента: его рамка (1px) оставалась при рамке карточек 0 - выбранный был выше соседей, и
  // ряд прыгал при каждом щелчке. Цвет рамки клиента (border-primary/30) тогда - контуром
  if (s.selected === 'app' && s.custom) out += rule(sel, [`border-width: ${bw}px !important`, ...(selOutline ? bc(pm(30)) : [])]);

  // Подъём - без transform: под ним браузер растягивает готовую картинку стеклянного слоя, и текст
  // мылится. Карточка поднимается через top на 2px и на столько же вытягивается вниз - нижний край
  // на месте. Иначе курсор на нижнем пикселе рамки оказывается то в карточке, то под ней, и
  // наведение мигает. У карточек серверов и групп своих отступов нет (py-0)
  const LIFT = ['position: relative', 'top: -2px', 'padding-bottom: 2px', 'margin-bottom: -2px'];
  // В покое top должен быть числом: переход от auto не анимируется, top прыгал бы сразу, высота
  // росла бы плавно - и низ на миг уходил бы из-под курсора
  const LIFT_BASE = ['position: relative', 'top: 0'];
  // Увеличение - transform: плавно, хотя текст в увеличенной карточке чуть мягче. Пробовали
  // zoom у содержимого: текст чёткий, но рост идёт рывками. Курсор из увеличенной карточки не
  // выпадает - она растёт во все стороны
  // Переход для сдвига там, где клиент анимирует не всё (transition-colors)
  const moveT = ['top', 'margin', 'padding', 'height', 'transform'].map((p) => `${p} var(--kt-dur) var(--kt-ease)`).join(', ');

  // Наведение на выбранный сервер. Фон выбранного задан с !important, поэтому подсветка клиента
  // (hover:bg-primary/15) не срабатывает - даём свою
  const selHov = `${sel}:hover`;
  const sh2 = s.selectedHover;
  if (sh2 !== 'none') out += rule(sel, [`transition: transform var(--kt-dur) var(--kt-ease), filter var(--kt-dur) var(--kt-ease-fade), border-color var(--kt-dur) var(--kt-ease-fade), outline-color var(--kt-dur) var(--kt-ease-fade), ${moveT} !important`]);
  // Со слоем стекла (отражение того, что вокруг) filter у карточки выключил бы его: ярче становится сам слой, а свечение
  // вокруг карточки - тенью (drop-shadow слоя срезала бы маска)
  const lit = (hov: string, f: string) => rule(layer ? `${hov}::before` : hov, [`filter: ${f}`]);
  const glowHov = (hov: string) => rule(hov, [layer ? `box-shadow: 0 0 12px ${cm('var(--primary)', 45)} !important` : `filter: drop-shadow(0 0 10px ${cm('var(--primary)', 45)})`]);
  if (sh2 === 'brighten') out += lit(selHov, 'brightness(1.1) saturate(1.12)');
  if (sh2 === 'lift') out += rule(sel, LIFT_BASE) + rule(selHov, LIFT) + lit(selHov, 'brightness(1.05)');
  if (sh2 === 'glow') out += glowHov(selHov);
  if (sh2 === 'scale') out += rule(selHov, ['transform: scale(1.025)']);

  // Фон карточки при наведении. Градиент заливки нельзя плавно сменить на цвет: картинка фона
  // меняется скачком, а цвет под ней только начинает проявляться, и карточка на миг становится почти
  // прозрачной - "моргает". Поэтому градиент остаётся, а подсветка - цветом акцента под ним
  const gradFill = s.gradient && (glass || s.fill === 'solid');
  const hoverFill = (k: number) => gradFill ? `background-color: ${cm('var(--accent)', k)} !important`
    : `background: ${cardGrain}color-mix(in srgb, var(--accent) ${k}%, ${cm('var(--card)', alpha)}) !important`;

  // Наведение на обычную карточку сервера
  // Наведение на кнопку пинга внутри карточки - тоже наведение на карточку, как у выбранного сервера
  const hov = `${PROXY}:not([class*="border-primary/"]):hover`;
  const hovBg = s.custom && hoverFill(35);
  // Свой цвет наведения: им рамка и свечение, а подсветка фона - его оттенком. Подсветку и клиент
  // (hover:bg-accent/50), и тема берут из --accent - её и меняем у карточки под курсором
  const hc = pickColor(s.hoverColor, s.hoverCustom);
  const hcol = hc ?? 'var(--primary)';
  const hAcc = hc && `--accent: color-mix(in srgb, ${hc} 22%, var(--card))`;
  if (hAcc && s.hover !== 'none') out += rule(hov, [hAcc]);
  if (s.hover === 'app' && s.custom) out += rule(hov, [hoverFill(50)]);
  // Покой - через :where(), с нулевым весом: селектор карточки сервера тяжелее, чем у наведения на
  // выбранный, и его top: 0 перебивал подъём выбранного - тот только вытягивался вниз и будто опускался
  if (s.hover === 'lift') out += rule(`:where(${PROXY})`, LIFT_BASE) + rule(hov, [...LIFT, sh && 'box-shadow: var(--kt-shadow-hover) !important', hovBg]);
  if (s.hover === 'glow') out += rule(hov, [noEdge, `border-color: ${cm(hcol, 45)} !important`, `box-shadow: 0 0 18px ${cm(hcol, 20)} !important`]);
  if (s.hover === 'scale') out += rule(hov, ['transform: scale(1.025)', hovBg]);
  if (s.hover === 'border') out += rule(hov, [noEdge, `border-color: ${hcol} !important`, hovBg]);
  if (s.hover === 'none') out += rule(hov, [s.custom ? `background: ${cardGrain}${fill} !important` : 'background: transparent !important']);

  // Профили (components/profiles/profile-item.tsx). Текущий - aria-selected="true", стили те же, что у
  // выбранного сервера. У карточки профиля свои отступы (px-4 pt-3 pb-2), и всё плавно меняет сам
  // клиент (transition-all), свой переход не нужен
  const PCARD = `${P} ${PROFILE}`;
  const PSEL = `${PCARD}[aria-selected="true"]`;
  const ps = s.profileSelected, psh = s.profileSelectedHover, ph = s.profileHover;
  // Свой цвет профилей - акцентом внутри карточек. Стиль клиента берёт цвета текущего из своих
  // переменных (они посчитаны от акцента палитры) - пересчитываем их от выбранного
  const pc = pickColor(s.profileColor, s.profileCustom);
  if (pc) out += rule(PCARD, [...accentVars(pc, ps === 'solid'), '--profile-active: color-mix(in srgb, var(--primary) 14%, transparent)',
    '--stroke-profile-active: color-mix(in srgb, var(--primary) 55%, var(--card))']);
  if (ps !== 'app') out += rule(PSEL, [...baseSel, ...selDecls(ps)]) + selInner(ps, PSEL);
  // Подъём - как у серверов, через top, но к своему нижнему отступу карточки (pb-2) прибавляем 2px
  const PLIFT = ['top: -2px', 'padding-bottom: calc(var(--spacing) * 2 + 2px)', 'margin-bottom: -2px'];
  if (psh === 'lift' || ph === 'lift') out += rule(`:where(${PCARD})`, ['top: 0']);
  const pSelHov = `${PSEL}:hover`;
  if (psh === 'brighten') out += lit(pSelHov, 'brightness(1.1) saturate(1.12)');
  if (psh === 'lift') out += rule(pSelHov, PLIFT) + lit(pSelHov, 'brightness(1.05)');
  if (psh === 'glow') out += glowHov(pSelHov);
  if (psh === 'scale') out += rule(pSelHov, ['transform: scale(1.02)']);
  // Остальные профили. «Подсветка» - как в клиенте (hover:bg-accent/60): их фон задан цветом
  // --profile-inactive без !important, и подсветка клиента работает сама
  const pHov = `${PCARD}:not([aria-selected="true"]):hover`;
  if (pc && ph !== 'none') out += rule(pHov, ['--accent: color-mix(in srgb, var(--primary) 22%, var(--card))']);
  if (ph === 'lift') out += rule(pHov, [...PLIFT, sh && 'box-shadow: var(--kt-shadow-hover) !important']);
  if (ph === 'scale') out += rule(pHov, ['transform: scale(1.02)']);
  if (ph === 'glow') out += rule(pHov, [noEdge, `border-color: ${cm('var(--primary)', 45)} !important`, `box-shadow: 0 0 18px ${cm('var(--primary)', 20)} !important`]);
  if (ph === 'border') out += rule(pHov, [noEdge, 'border-color: var(--primary) !important']);
  if (ph === 'none') out += rule(pHov, ['background-color: var(--profile-inactive) !important']);
  // Переключение: пока ядро перезапускается, у всех карточек aria-busy, а та, на которую щёлкнули,
  // тускнеет и чуть сжимается (opacity-60 scale-[0.98]). Селектор потяжелее правил появления и
  // анимаций текущего профиля - иначе они вытеснили бы пульс
  const BUSY = `${PCARD}[role="button"][aria-busy="true"].opacity-60`;
  const pw = s.profileSwitch;
  if (pw !== 'app') out += rule(BUSY, [pw !== 'pulse' && 'opacity: 1', 'scale: none']);
  // Со слоем стекла прозрачность карточки выключила бы стекло - тускнеют и пульсируют слой и содержимое
  const busyFill = [`${BUSY} > *`, `${BUSY}::before`];
  if (layer && pw === 'app') out += rule(BUSY, ['opacity: 1']) + rule(busyFill, ['opacity: 0.6']);
  if (pw === 'pulse') out += layer ? rule(BUSY, ['opacity: 1']) + rule(busyFill, [`animation: kt-prof-pulse ${pace(0.8, 'ease-in-out')} infinite alternate`])
    : rule(BUSY, [`animation: kt-prof-pulse ${pace(0.8, 'ease-in-out')} infinite alternate`]);
  if (pw === 'shimmer') {
    // Полоса света проезжает по карточке сдвигом (translate) - это делает видеокарта, без перерисовки.
    // ::before занят, если кромка отражает то, что вокруг или на карточке
    out += rule(BUSY, ['overflow: hidden']);
    out += rule(`${BUSY}::${cardBeforeTaken(s) ? 'after' : 'before'}`, ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: inherit', 'pointer-events: none', 'z-index: 1',
      `background: linear-gradient(105deg, transparent 30%, ${cm('var(--foreground)', 14)} 50%, transparent 70%)`, `animation: kt-prof-sweep ${pace(1.1, 'ease-in-out')} infinite`]);
  }

  // Наведение на группы прокси и кнопку выбора сервера на главной. Со своими поверхностями их фон
  // задан с !important (карточки и плитки), и подсветка клиента (hover:bg-card/65 и /70) не
  // срабатывает - даём свою. У группы - только пока курсор не на кнопке внутри (поиск, проверка)
  const GROUP = `${P} [data-slot="card"].cursor-pointer.isolate`;
  const HOME = `${P} [data-guide="home-group-selector"] > div`;
  const gh = s.groupHover;
  const gHov = `${GROUP}:not(:has(button:hover, input:hover)):hover`, hHov = `${HOME}:hover`;
  const gBg = s.custom && hoverFill(45);
  // У кнопки на главной клиент плавно меняет только цвет
  if (gh !== 'none') out += rule(HOME, [...LIFT_BASE, `transition: background var(--kt-dur) var(--kt-ease-fade), border-color var(--kt-dur) var(--kt-ease-fade), box-shadow var(--kt-dur) var(--kt-ease-fade), ${moveT}`]);
  if (hAcc && gh !== 'none') out += rule([gHov, hHov], [hAcc]);
  // Подсветка: фон светлее и рамка с оттенком акцента - заметно на любой палитре, даже когда акцент близок к карточке
  if (gh === 'app') out += rule([gHov, hHov], [gBg, `border-color: color-mix(in srgb, ${hcol} 30%, var(--stroke)) !important`]);
  if (gh === 'lift') {
    out += rule(GROUP, LIFT_BASE) + rule(gHov, [...LIFT, sh && 'box-shadow: var(--kt-shadow-hover) !important', gBg]);
    // У кнопки на главной свои отступы и высота (h-9 pl-3 pr-1 py-3) - прибавляем к ним
    out += rule(hHov, ['top: -2px', 'height: calc(2.25rem + 2px)', 'padding-bottom: calc(0.75rem + 2px)', 'margin-bottom: -2px',
      sh && 'box-shadow: var(--kt-shadow-hover) !important', gBg]);
  }
  if (gh === 'scale') {
    // Группа во всю ширину - увеличиваем едва заметно, иначе вылезает за край списка
    out += rule(gHov, ['transform: scale(1.012)', gBg]);
    out += rule(hHov, ['transform: scale(1.04)', gBg]);
  }
  if (gh === 'glow') out += rule([gHov, hHov], [noEdge, `border-color: ${cm(hcol, 45)} !important`, `box-shadow: 0 0 18px ${cm(hcol, 20)} !important`]);
  if (gh === 'border') out += rule([gHov, hHov], [noEdge, `border-color: ${hcol} !important`, gBg]);
  // Со своими поверхностями фон и так закреплён, без них - гасим подсветку клиента
  if (gh === 'none' && !s.custom) out += rule([gHov, hHov], [`background-color: ${cm('var(--card)', 50)} !important`]);

  // Иконки групп прокси: картинка от провайдера (Avatar, у клиента bg-transparent) или, если её нет,
  // цветной квадрат по типу группы. Подложка - только под картинкой: у квадрата она своя, цвет типа
  const ICON = `${GROUP} .size-9.rounded-md`;
  const PLATE: Record<Exclude<IconPlate, 'app'>, Decl[]> = {
    soft: [`background: ${cm('var(--foreground)', 8)} !important`, `box-shadow: inset 0 0 0 1px ${cm('var(--stroke)', 70)}`],
    tint: [`background: ${cm('var(--primary)', 14)} !important`, `box-shadow: inset 0 0 0 1px ${cm('var(--primary)', 35)}`],
    glass: ['background: linear-gradient(160deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.05)) !important',
      'box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.14), 0 4px 12px rgba(0, 0, 0, 0.18)'],
    // Светлая "плитка приложения": тёмные и цветные логотипы провайдеров рисуют под светлый фон
    white: ['background: #fff !important', 'box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25)']
  };
  if (s.iconPlate !== 'app') out += rule(`${GROUP} [data-slot="avatar"]`, [...accentVars(pickColor(s.iconColor, s.iconCustom)), ...(PLATE[s.iconPlate] ?? []), `padding: ${s.iconPad}px`]);
  if (s.iconShape !== 'app') out += rule(ICON, [`border-radius: ${{ squircle: '32%', circle: '50%', square: '0' }[s.iconShape]} !important`]);
  if (s.iconHover) {
    out += rule(ICON, ['transition: transform var(--kt-dur) var(--kt-ease-out)']);
    out += rule(`${GROUP}:hover .size-9.rounded-md`, ['transform: scale(1.08)']);
  }

  out += buttonRules(s);
  if (s.hover === 'lift') out += rule(`${P} [data-slot="button"]:not([data-variant="ghost"]):not([data-variant="link"]):hover`, ['transform: translateY(-1px)']);
  return out;
}

/** Кнопка с рамкой или серая: настройки, подключения, правила, окна. Красные («Сбросить») и круглая «+» у профилей - свои */
const PLAIN_BTN = `[data-slot="button"]:is([data-variant="outline"], [data-variant="secondary"]):not(.w-20, [class*="text-destructive"])`;
const IN_DIALOG = ':is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="sheet-content"])';

/**
 * Кнопки клиента. Залитые (default) берут выбранный стиль всегда. Кнопки с рамкой - по «Кнопкам в настройках»: тот же
 * стиль, спокойный его вариант или вид клиента. В окнах они всегда спокойные: рядом стоит залитая, и её должно быть видно
 */
function buttonRules(s: ThemeConfig['surfaces']): string {
  const st = s.buttons;
  let out = '';
  const main = `${P} [data-slot="button"][data-variant="default"]`;
  const plain = st === 'app' ? 'app' : s.buttonsPlain;
  const btn = [main, plain === 'same' && `${P} ${PLAIN_BTN}:not(${IN_DIALOG} *)`].filter((x): x is string => !!x);
  const hovOf = (sel: string[]) => sel.map((x) => `${x}:hover:not(:disabled)`);
  const btnHov = hovOf(btn);
  const quiet = plain === 'app' ? [] : [plain === 'same' ? `${P} ${IN_DIALOG} ${PLAIN_BTN}` : `${P} ${PLAIN_BTN}`];

  // Свой цвет кнопок: заливка клиента (bg-primary) и все стили берут его вместо акцента
  const own = pickColor(s.buttonsColor, s.buttonsCustom);
  out += rule([...btn, ...quiet], accentVars(own, true));
  const look = (decls: Decl[], hover: Decl[]) => { out += rule(btn, decls) + rule(btnHov, hover); };
  /** Спокойный вариант: слабая заливка и тонкая рамка своим цветом, текст - цвета темы */
  const calm = (c: string, fill: number, edge: number) => {
    if (!quiet.length) return;
    out += rule(quiet, [`background: ${cm(c, fill)} !important`, `border-color: ${cm(c, edge)} !important`, 'color: var(--foreground) !important']);
    out += rule(hovOf(quiet), [`background: ${cm(c, fill + 8)} !important`]);
  };

  // Фон кнопок задан с !important, и подсветка клиента (hover:bg-primary/90) не срабатывает - у каждого стиля своя
  if (st === 'solid' || st === 'pill') {
    if (plain === 'same') look(['background: var(--primary) !important', 'color: var(--primary-foreground) !important', 'border: 0 !important'], [`background: ${cm('var(--primary)', 88, 'var(--background)')} !important`]);
    if (st === 'solid') calm('var(--foreground)', 7, 14);
  }
  if (st === 'soft') {
    look([`background: ${cm('var(--primary)', 15)} !important`, 'color: var(--primary) !important', 'border: 0 !important', 'box-shadow: none !important'], [`background: ${cm('var(--primary)', 24)} !important`]);
    calm('var(--foreground)', 8, 0);
  }
  if (st === 'power') {
    look(['background: linear-gradient(135deg, var(--gradient-start-power-on), var(--gradient-end-power-on)) !important', 'color: var(--kt-on-power) !important', 'border: 0 !important'], ['filter: brightness(1.12) saturate(1.08)']);
    calm('var(--gradient-start-power-on)', 10, 32);
  }
  if (st === 'outline') {
    look(['background: transparent !important', 'color: var(--primary) !important', 'border: 0 !important', 'box-shadow: inset 0 0 0 1.5px var(--primary) !important'], [`background: ${cm('var(--primary)', 12)} !important`]);
    calm('var(--foreground)', 0, 26);
  }
  // Матовые: без акцента, светлее поля под ними, с бликом по верхней кромке
  if (st === 'glass') {
    look([`background: ${cm('var(--foreground)', 11)} !important`, 'color: var(--foreground) !important', 'border: 0 !important', `box-shadow: inset 0 0 0 1px ${cm('var(--foreground)', 13)}, inset 0 1px 0 rgba(255, 255, 255, 0.16) !important`],
      [`background: ${cm('var(--foreground)', 18)} !important`]);
    calm('var(--foreground)', 4, 10);
  }
  if (st === 'glow') {
    look(['background: var(--primary) !important', 'color: var(--primary-foreground) !important', 'border: 0 !important', `box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 6px 20px -5px ${cm('var(--primary)', 70)} !important`],
      [`box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 8px 26px -4px ${cm('var(--primary)', 90)} !important`]);
    calm('var(--primary)', 10, 40);
  }
  // Градиент только по рамке: заливка лежит до внутреннего края рамки, градиент - под ней до внешнего
  if (st === 'ring') {
    const ringBtn = (face: string) => [`background: linear-gradient(${face}, ${face}) padding-box, linear-gradient(120deg, var(--gradient-start-power-on), var(--primary), var(--gradient-end-power-on)) border-box !important`];
    look([...ringBtn('var(--card)'), 'color: var(--foreground) !important', 'border: 1.5px solid transparent !important', 'box-shadow: none !important'], ringBtn('color-mix(in srgb, var(--primary) 14%, var(--card))'));
    calm('var(--foreground)', 4, 18);
  }
  if (st === 'invert') {
    look([`background: ${own ?? 'var(--foreground)'} !important`, `color: ${own ? onColor(own) : 'var(--background)'} !important`, 'border: 0 !important', 'box-shadow: none !important'],
      [`background: color-mix(in srgb, ${own ?? 'var(--foreground)'} 88%, var(--background)) !important`]);
    calm(own ?? 'var(--foreground)', 0, 45);
  }
  if (st === 'pill') out += rule(`${P} [data-slot="button"]:not([data-size^="icon"])`, ['border-radius: 999px !important']);
  // Жидкое стекло: полупрозрачная заливка акцентом, блики сверху и снизу, фон под кнопкой преломляется.
  // Скругление - у всех кнопок с текстом, как у «Капсул», иначе соседние кнопки окна были бы разными.
  // Почти прозрачной кнопке - цвет текста темы: сквозь неё виден фон карточки, а не акцент
  if (st === 'liquid') {
    const glassBtn = (k: number, c = 'var(--primary)') => `linear-gradient(180deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.04) 55%), ${cm(c, k)} !important`;
    const edge = (c: string) => `inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px ${c}`;
    const lens = 'backdrop-filter: blur(3px) saturate(180%) var(--kt-liquid-sm) !important';
    look([`background: ${glassBtn(s.buttonsOpacity)}`, 'border: 0 !important', lens,
      s.buttonsOpacity < 45 ? 'color: var(--foreground) !important' : plain === 'same' && 'color: var(--primary-foreground) !important',
      `box-shadow: ${edge(cm('var(--primary)', 60))}, 0 4px 14px ${cm('var(--primary)', 25)} !important`], [`background: ${glassBtn(Math.min(100, s.buttonsOpacity + 12))}`]);
    if (quiet.length) {
      out += rule(quiet, [`background: ${glassBtn(8, 'var(--foreground)')}`, 'border: 0 !important', lens, 'color: var(--foreground) !important', `box-shadow: ${edge(cm('var(--foreground)', 16))} !important`]);
      out += rule(hovOf(quiet), [`background: ${glassBtn(16, 'var(--foreground)')}`]);
    }
    out += rule(`${P} [data-slot="button"]:not([data-size^="icon"])`, [`border-radius: ${s.buttonsRadius}px !important`]);
  }
  return out;
}

/* ---------- Флаги ---------- */

function flagRules(cfg: ThemeConfig): string {
  const f = cfg.flags;
  if (f.style === 'app') return '';
  const card = `${P} [data-slot="card"]`;
  // Маленький флаг в названии убираем через ::first-letter: Chromium берёт в него графему целиком, то есть
  // обе буквы-региона флага. font-size: 0 гасит флаг вместе с его тенью, float выносит его из строки - и
  // пробел за флагом оказывается в начале строки и схлопывается. Ничего не обрезается, поэтому свечение
  // и неон у начала имени не срезаются ровной линией (раньше флаг уводили за край сдвигом строки)
  const hideInline = rule(`${card} ${FLAG}::first-letter`, ['font-size: 0', 'float: left']);
  if (f.style === 'hide') return hideInline;

  let out = rule(`${card}:has(${FLAG})`, ['position: relative', 'isolation: isolate']);
  // Флаг ставим от содержимого карточки, а не от неё самой. В покое они совпадают (у карточки сервера
  // нет своих отступов), но «Подъём» вытягивает карточку на 2px вниз, и флаг на середине или на
  // доле высоты поднимался лишь на 1px, а при дробном масштабе экрана - и вовсе стоял на месте
  out += rule(`${card}:has(${FLAG}) > [data-slot="card-content"]`, ['position: relative']);
  // «В край» стоит вместо маленького флага, «Отсвету» он не мешает: по размытым цветам страну не узнать
  if (f.style === 'edge' || (f.style === 'aura' && f.hideInline)) out += hideInline;
  const side = f.side === 'left' ? 'left' : 'right';
  const after = `${card} ${FLAG}::after`;
  const filterOf = (gray: boolean, dim = true) => [f.style === 'aura' && f.blur ? `blur(${f.blur}px)` : '', gray && f.grayscale ? 'grayscale(1)' : '', dim && f.dim ? `brightness(${100 - f.dim}%)` : ''].filter(Boolean).join(' ');
  // У значка тень входит в filter, поэтому любая замена filter должна её сохранять
  const SHADOW = 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25))';
  const withShadow = (flt: string) => (f.style === 'badge' ? [SHADOW, flt].filter(Boolean).join(' ') : flt || 'none');
  const fade = 'transition: opacity var(--kt-dur) var(--kt-ease-fade), filter var(--kt-dur) var(--kt-ease-fade), box-shadow var(--kt-dur) var(--kt-ease-fade)';

  // Флаг во всю высоту у края карточки, к тексту растворяется. «В край» - чёткий, текст или пинг отодвинут от него;
  // «Отсвет» - те же цвета, размытые в пятно света, лежит под текстом. Рисунок флага - 36×26 в поле 36×36 шрифта
  if (f.style === 'edge' || f.style === 'aura') {
    const edge = f.style === 'edge';
    const w = Math.round(f.size), to = side === 'right' ? 'left' : 'right';
    const mask = `linear-gradient(to ${to}, #000 ${edge ? 18 : 30}%, rgba(0, 0, 0, 0.72) 45%, rgba(0, 0, 0, 0.24) 74%, transparent)`;
    if (edge) out += rule(`${card}:has(${FLAG}) [data-slot="card-content"]`, [`padding-${side}: ${Math.round(w * 0.86)}px !important`]);
    out += rule(after, [
      'content: attr(title)', 'text-indent: 0', 'position: absolute', `${side}: ${edge ? -5 : -12}px`, 'top: 50%', 'transform: translateY(-50%)', 'z-index: -1', 'display: block',
      `width: ${w}px`, 'overflow: hidden', 'white-space: nowrap', `font-size: ${Math.round(w / 1.17)}px`, 'line-height: 1', 'pointer-events: none',
      `opacity: ${f.opacity / 100}`, `filter: ${filterOf(true) || 'none'}`, `-webkit-mask-image: ${mask}`, `mask-image: ${mask}`, fade
    ]);
  }
  if (f.style === 'badge' || f.style === 'round') {
    const round = f.style === 'round';
    const box = Math.round(f.size);
    const filter = filterOf(true);
    out += rule(`${card}:has(${FLAG}) [data-slot="card-content"]`, [`padding-${side}: ${box + 22}px !important`]);
    out += rule(after, round ? [
      'content: attr(title)', 'position: absolute', `${side}: 12px`, 'top: 50%', 'transform: translateY(-50%)',
      `width: ${box}px`, `height: ${box}px`, 'border-radius: 50%', 'overflow: hidden', 'white-space: nowrap',
      `font-size: ${Math.round(box * 1.55)}px`, `line-height: ${box}px`, `text-indent: -${Math.round(box * 0.26)}px`,
      'box-shadow: 0 0 0 1.5px var(--stroke), 0 2px 6px rgba(0, 0, 0, 0.18)', 'pointer-events: none',
      filter && `filter: ${filter}`, `opacity: ${Math.max(f.opacity, 60) / 100}`, fade
    ] : [
      'content: attr(title)', 'text-indent: 0', 'position: absolute', `${side}: 12px`, 'top: 50%', 'transform: translateY(-50%)',
      'width: 1.16em', 'overflow: hidden', 'white-space: nowrap', `font-size: ${box}px`, 'line-height: 1',
      'border-radius: 4px', `filter: ${withShadow(filter)}`, 'pointer-events: none',
      `opacity: ${Math.max(f.opacity, 60) / 100}`, fade
    ]);
    out += hideInline;
  }
  if (f.grayscale) out += rule(`${card}:hover ${FLAG}::after`, [`filter: ${withShadow(filterOf(false))}`]);

  // У выбранного сервера: ярче (без затемнения) и в цвете.
  // Правило идёт после наведения, чтобы при наведении на выбранный сервер затемнение не возвращалось.
  const boost = f.selectedBoost;
  const baseOpacity = (f.style === 'badge' || f.style === 'round' ? Math.max(f.opacity, 60) : f.opacity) / 100;
  const selFilter = [filterOf(false, !boost), boost && 'brightness(1.08) saturate(1.2)'].filter(Boolean).join(' ');
  const selDecls: Decl[] = [boost && `opacity: ${Math.min(1, Math.round((baseOpacity + 0.25) * 100) / 100)}`];
  if (boost || f.grayscale) {
    selDecls.push(`filter: ${f.style === 'badge' && boost ? `${SHADOW} drop-shadow(0 0 5px ${cm('var(--primary)', 60)}) ${selFilter}` : withShadow(selFilter)}`);
  }
  if (boost && f.style === 'round') selDecls.push(`box-shadow: 0 0 0 1.5px var(--primary), 0 2px 8px ${cm('var(--primary)', 35)}`);
  out += rule(`${SELECTED} ${FLAG}::after`, selDecls);
  return out;
}

/* ---------- Анимации ---------- */

function motionRules(cfg: ThemeConfig): string {
  const m = cfg.motion;
  let out = '';
  if (m.easing !== 'app' || m.speed !== 1) {
    // Кривая из настроек - движению, цветам - --kt-ease-fade: пружина на фоне и тексте мигает при наведении.
    // Кнопки, переключатели и вкладки клиент анимирует целиком (transition-all) - им кривая без перелёта.
    // У пункта меню свойства известны (sidebar.tsx): размер и отступы при сворачивании панели - пружиной,
    // цвет, фон и тень - плавно. Карточкам, плиткам и профилям кривые по свойствам задают правила
    // наведения темы - здесь только длительность, иначе !important перебил бы их
    const ease = m.easing !== 'app';
    out += rule(`${P} :is([data-slot="card"], ${TILE}, ${PROFILE})`, ['transition-duration: var(--kt-dur) !important']);
    out += rule(`${P} :is([data-slot="button"], [data-slot="switch"], [data-slot="tabs-trigger"])`, [
      'transition-duration: var(--kt-dur) !important', ease && 'transition-timing-function: var(--kt-ease-fade) !important'
    ]);
    out += rule(`${P} [data-slot="switch-thumb"]`, ['transition-duration: var(--kt-dur) !important', ease && 'transition-timing-function: var(--kt-ease) !important']);
    out += rule(`${P} [data-slot="sidebar-menu-button"]`, [
      'transition-duration: var(--kt-dur) !important',
      ease && 'transition-property: width, height, padding, color, background-color, box-shadow !important',
      ease && 'transition-timing-function: var(--kt-ease), var(--kt-ease), var(--kt-ease), var(--kt-ease-fade), var(--kt-ease-fade), var(--kt-ease-fade) !important'
    ]);
  }
  if (m.entrance !== 'none') {
    // Списки прокси, правил, логов и подключений (react-virtuoso) пересоздают карточки при раскрытии
    // группы и при прокрутке - и появление проигрывалось бы заново у всех групп ниже раскрытой.
    // Поэтому внутри списка оно работает только сразу после открытия страницы: --kt-fresh равна 1,
    // пока идут первые появления, потом 0. Она задаёт размах в ключевых кадрах появления: при 0
    // карточка с первого кадра на месте и видна. В длительность её подставить нельзя - браузер не
    // берёт анимируемую переменную в свойства animation-*
    out += rule(`${P} [data-virtuoso-scroller]`, [`animation: kt-fresh calc(var(--kt-dur-slow) + ${11 * m.stagger + 400}ms) steps(1, end) forwards`]);
    // Серверы только что раскрытой группы появляются как обычно - это и есть их появление
    out += rule(`${P} .animate-proxy-row-enter`, ['--kt-fresh: 1']);
    const targets = `${P} .content :is([data-slot="card"], ${TILE}, ${PROFILE}, [data-slot="accordion"])`;
    out += rule(targets, [`animation: kt-in-${m.entrance} var(--kt-dur-slow) var(--kt-ease-out) backwards`]);
    if (m.stagger > 0) {
      for (let i = 2; i <= 12; i++) {
        const d = `animation-delay: ${(i - 1) * m.stagger}ms`;
        // Раскрывающиеся блоки настроек (accordion) - в общей очереди с карточками, иначе на странице
        // настроек они появлялись разом, вперёд карточек над ними
        out += rule([`${P} .content :is([data-slot="card"], ${TILE}, ${PROFILE}, [data-slot="accordion"]):nth-child(${i})`, `${P} .content :nth-child(${i}) > :is([data-slot="card"], ${PROFILE}):only-child`,
          // В списке react-virtuoso карточка вложена в обёртку элемента списка
          `${P} .content [data-testid="virtuoso-item-list"] > :nth-child(${i}) > * > [data-slot="card"]`], [d]);
      }
    }
  }
  // Стекло во время появления. Пока карточки проявляются, браузер перерисовывает только часть окна,
  // и размытие под стеклом на границе перерисовки ложится полосами. Почти невидимый слой на всё окно
  // меняется каждый кадр, пока идёт появление, - кадр перерисовывается целиком (как у кнопки
  // подключения). .content создаётся заново при открытии страницы, первая строка раскрытой группы
  // (-mt-5) - при раскрытии. После анимации слой скрыт
  if (glassRedraw(cfg)) {
    if (m.entrance !== 'none') out += rule(`${P} .content::after`, [...REDRAW_LAYER, `animation: kt-redraw-in calc(var(--kt-dur-slow) + ${11 * m.stagger + 200}ms) linear`]);
    if (rowsFixed(cfg)) out += rule(`${P} .animate-proxy-row-enter[class~="-mt-5"]::after`, [...REDRAW_LAYER, 'animation: kt-redraw-in calc(var(--kt-dur-slow) + 500ms) linear']);
  }
  // Сияние выбранного сервера - одним списком с появлением карточки: правило с одним animation вытесняет остальные
  const own = selectedAnims(cfg.surfaces.selected);
  if (own.length) {
    out += rule(SELECTED, [`animation: ${own.join(', ')}`]);
    const enter = 'var(--kt-dur-slow) var(--kt-ease-out) backwards';
    if (m.entrance !== 'none') out += rule(`${P} .content div[data-slot="card"].cursor-pointer[class*="border-primary/"]`, [`animation: ${own.join(', ')}, kt-in-${m.entrance} ${enter}`]);
    else if (rowsFixed(cfg)) out += rule(`${P} .animate-proxy-row-enter > div > ${PROXY_SEL}[class*="border-primary/"]`, [`animation: ${own.join(', ')}, kt-row-in ${enter}`, 'animation-delay: inherit !important']);
  }
  // То же у текущего профиля
  const ownProfile = selectedAnims(cfg.surfaces.profileSelected);
  if (ownProfile.length) {
    out += rule(`${P} ${PROFILE}[aria-selected="true"]`, [`animation: ${ownProfile.join(', ')}`]);
    if (m.entrance !== 'none') out += rule(`${P} .content ${PROFILE}[aria-selected="true"]`, [`animation: ${ownProfile.join(', ')}, kt-in-${m.entrance} var(--kt-dur-slow) var(--kt-ease-out) backwards`]);
  }
  if (m.press) {
    out += rule(`${P} :is(${PROXY_SEL}, [data-slot="button"], ${PROFILE}, [data-slot="sidebar-menu-button"]):active:not(:disabled):not(:has(button:active))`, [`transform: scale(${m.pressScale / 100}) !important`, 'transition-duration: 90ms !important']);
  }
  // Список (select.tsx) до 1.7.5 закрывался по animationend своей анимации исчезновения, пока у него data-closing:
  // её не перебиваем, иначе список так и висит на экране. С 1.7.5 - как меню: data-state="closed", и Radix убирает
  // его по концу анимации, а без анимации - сразу
  if (m.popups === 'spring' || m.popups === 'fade' || m.popups === 'goo') {
    const kf = m.popups === 'fade' ? 'kt-pop-fade' : 'kt-pop-spring';
    // «Капля»: выпадающие списки и меню - своей анимацией (gooRules), остальные окна и меню - пружиной
    const pops = m.popups === 'goo'
      ? `${POPUPS.replace(', [data-slot="dropdown-menu-content"]', '').replace(', [data-slot="select-content"]', '')}, :is([data-slot="select-content"], [data-slot="dropdown-menu-content"]):not([data-side])`
      : POPUPS;
    out += rule(`${P} :is(${pops}, [data-slot="tooltip-content"])[data-state="open"]:not([data-closing])`, [`animation: ${kf} var(--kt-dur-slow) ${m.popups === 'fade' ? 'var(--kt-ease-out)' : 'var(--kt-spring)'} !important`]);
    out += rule(`${P} [data-slot="dialog-overlay"][data-state="open"]`, ['animation: kt-pop-fade var(--kt-dur) var(--kt-ease-out) !important']);
    if (m.popups === 'goo') out += gooRules(P);
  }
  if (m.popups === 'none') {
    out += rule(`${P} :is(${POPUPS}, [data-slot="dialog-overlay"], [data-slot="tooltip-content"]):not([data-closing])`, ['animation: none !important']);
    out += rule(`${P} [data-slot="select-content"][data-closing]`, ['animation-duration: 1ms !important']);
  }
  return out;
}

const r4 = (v: number) => Math.round(v * 10000) / 10000;
/**
 * Плавный ход фона туда-обратно: разгон и торможение записаны в сами ключевые кадры, между ними - ровные ступеньки. Фон
 * идёт десятки секунд, и кривая ступеньками (linear() из frames.ts) заняла бы десятки килобайт
 */
const bgSwing = (at: (k: number) => string) => Array.from({ length: BG_PARTS + 1 }, (_, i) => `${(i * 100) / BG_PARTS}% { ${at((1 - Math.cos((Math.PI * i) / BG_PARTS)) / 2)} }`).join(' ');

function baseKeyframes(cfg: ThemeConfig): Record<string, string> {
  const kf: Record<string, string> = {};
  const KF: Record<string, string> = {
    'bg-pan': bgSwing((k) => `background-position: ${r4(100 * k)}% ${r4(30 + 40 * k)}%;`),
    'bg-flow': 'to { --kt-flow: 360deg; }',
    // Появление: размах задаёт --kt-fresh (1 - обычное, 0 - карточка сразу на месте, см. motionRules)
    'in-fade': 'from { opacity: calc(1 - var(--kt-fresh, 1)); }',
    'in-rise': 'from { opacity: calc(1 - var(--kt-fresh, 1)); transform: translateY(calc(10px * var(--kt-fresh, 1))); }',
    'in-scale': 'from { opacity: calc(1 - var(--kt-fresh, 1)); transform: scale(calc(1 - 0.05 * var(--kt-fresh, 1))); }',
    'in-slide': 'from { opacity: calc(1 - var(--kt-fresh, 1)); transform: translateX(calc(-16px * var(--kt-fresh, 1))); }',
    'in-pop': '0% { opacity: calc(1 - var(--kt-fresh, 1)); transform: scale(calc(1 - 0.1 * var(--kt-fresh, 1))); } 60% { opacity: 1; transform: scale(calc(1 + 0.018 * var(--kt-fresh, 1))); }',
    'in-blur': 'from { opacity: calc(1 - var(--kt-fresh, 1)); filter: blur(calc(8px * var(--kt-fresh, 1))); }',
    'pop-spring': 'from { opacity: 0; scale: 0.9; }',
    'pop-fade': 'from { opacity: 0; }'
  };
  // Со слоем жидкого стекла (отражение того, что вокруг) карточка не проявляется сама: её прозрачность выключила бы
  // стекло слоя. Проявляются слой и содержимое по --kt-in-o (surfaceRules), а размытие при появлении
  // пропускаем - filter у карточки выключает стекло так же. Рамка и заливка карточки видны сразу
  const fill = (v: string) => liquidLayer(cfg.surfaces) ? v.replace('opacity:', '--kt-in-o:').replace(/ filter: [^;]+;/, '') : v;
  // Ключевые кадры - только известных анимаций: неизвестное имя из повреждённого конфига роняло сборку CSS
  for (const a of new Set([bgAnimation(cfg.background.light), bgAnimation(cfg.background.dark)])) if (KF[`bg-${a}`]) kf[`bg-${a}`] = KF[`bg-${a}`];
  if (cfg.motion.entrance !== 'none') {
    if (KF[`in-${cfg.motion.entrance}`]) kf[`in-${cfg.motion.entrance}`] = fill(KF[`in-${cfg.motion.entrance}`]);
    kf.fresh = 'from { --kt-fresh: 1; } to { --kt-fresh: 0; }';
  }
  if (cfg.motion.popups === 'spring' || cfg.motion.popups === 'goo') kf['pop-spring'] = KF['pop-spring'];
  if (cfg.motion.popups === 'spring' || cfg.motion.popups === 'fade' || cfg.motion.popups === 'goo') kf['pop-fade'] = KF['pop-fade'];
  if (cfg.motion.popups === 'goo') Object.assign(kf, gooKeyframes());
  // Раскрытие группы: подложка строки проявляется, серверы без своего появления выезжают сами (см. surfaceRules)
  if (rowsFixed(cfg)) {
    kf['row-bg'] = 'from { --kt-row-k: 0; }';
    if (cfg.motion.entrance === 'none') kf['row-in'] = fill('from { opacity: 0; translate: 0 -8px; }');
  }
  // Слой перерисовки на время появления: прозрачность меняется каждый кадр, вне анимации слой скрыт
  if (glassRedraw(cfg) && (cfg.motion.entrance !== 'none' || rowsFixed(cfg))) kf['redraw-in'] = 'from { visibility: visible; opacity: 0.002; } to { visibility: visible; opacity: 0.004; }';
  // Выбранный сервер: сияние переливается туда-обратно
  const sel = [cfg.surfaces.selected, cfg.surfaces.profileSelected];
  if (sel.includes('aurora')) kf['sel-aurora'] = 'from { background-position: 0% 50%; } to { background-position: 100% 50%; }';
  // Переключение профиля: карточка мерцает или по ней проезжает полоса света
  if (cfg.surfaces.profileSwitch === 'pulse') kf['prof-pulse'] = 'from { opacity: 1; } to { opacity: 0.45; }';
  if (cfg.surfaces.profileSwitch === 'shimmer') kf['prof-sweep'] = 'from { translate: -100% 0; } to { translate: 100% 0; }';
  return kf;
}

const kfCss = (kf: Record<string, string>) =>
  Object.entries(kf).map(([k, v]) => `@keyframes kt-${k} {\n    ${v.replace(/\} /g, '}\n    ')}\n}\n`).join('');

const PROPS: Record<string, string> = {
  '--kt-rip': 'syntax: "<percentage>"; inherits: false; initial-value: 0%;',
  '--kt-shine': 'syntax: "<percentage>"; inherits: false; initial-value: -70%;',
  '--kt-ang': 'syntax: "<angle>"; inherits: false; initial-value: 0deg;',
  // Наследуется: её читают карточки внутри списка
  '--kt-fresh': 'syntax: "<number>"; inherits: true; initial-value: 1;',
  '--kt-row-k': 'syntax: "<number>"; inherits: false; initial-value: 1;',
  // Наследуется: её читают слой стекла и содержимое карточки
  '--kt-in-o': 'syntax: "<number>"; inherits: true; initial-value: 1;',
  '--kt-flow': 'syntax: "<angle>"; inherits: false; initial-value: 0deg;'
};

/* ---------- Шрифты ---------- */

function fontRules(cfg: ThemeConfig): string {
  const f = cfg.fonts;
  let out = '';
  if (f.scale !== 100) out += rule(`html${P}`, [`font-size: ${f.scale}%`]);
  out += rule(`${P} body`, [
    f.ui && `font-family: ${fontStack(f.ui, 'sans')}`,
    f.weight !== 400 && `font-weight: ${f.weight}`,
    f.letterSpacing !== 0 && `letter-spacing: ${f.letterSpacing / 100}em`,
    f.tabular && 'font-variant-numeric: tabular-nums',
    f.smoothing && '-webkit-font-smoothing: antialiased',
    f.smoothing && 'text-rendering: optimizeLegibility'
  ]);
  // Клиент до 1.7 рисовал названия серверов своим набором шрифтов (.flag-emoji) - подменяем на шрифт темы
  if (f.ui) out += rule(`${P} .flag-emoji`, [`font-family: ${fontStack(f.ui, 'sans')}`]);
  // Фикс флагов для клиента до 1.7: twemoji был только у .flag-emoji, и в Windows флаги в описании сервера
  // и других текстах карточки показывались буквами (NL, DE). С 1.7 twemoji в общем наборе шрифтов клиента
  if (f.flagFix) out += rule(`${P} [data-slot="card"] :is(p, span, div):not(:has(*)):not(.flag-emoji):not([data-slot="button"] *)`, [`font-family: ${fontStack(f.ui || 'system-ui', 'sans').replace('"system-ui", ', '')} !important`]);
  out += rule(`${P} :is(.title, h1, h2, h3, h4, [data-slot="dialog-title"], [data-slot="card-title"], .inline-grid.uppercase)`, [
    f.heading && `font-family: ${fontStack(f.heading, 'sans')}`,
    f.headingWeight !== 600 && `font-weight: ${f.headingWeight}`
  ]);
  if (f.uppercaseTitles) out += rule(`${P} .title`, ['text-transform: uppercase', 'letter-spacing: 0.08em', 'font-size: 0.95rem']);
  // Запасной набор у цифр - по самому шрифту. Если шрифт не загрузится (Google Fonts в клиенте
  // заблокированы), немоноширинный шрифт уступает место обычному шрифту клиента, и цифры не меняются.
  // Раньше запасным всегда был моноширинный набор, и вместо Tektur цифры рисовались Cascadia Mono
  if (f.mono) out += rule(`${P} :is(.tabular-nums, .font-bold.text-base, time, [data-slot="card"] [data-slot="button"] > span > span)`, [`font-family: ${fontStack(f.mono, isMonoFont(f.mono) ? 'mono' : 'sans')}`]);
  // Тени текста, у каждой свои места. «Весь текст» - тенью у body, по наследству: тень заголовков, названий и
  // цифр стоит у них самих и наследованную перекрывает
  const shadows = textShadowsOn(cfg);
  for (const t of shadows) {
    const target = t.targets.includes('all') ? 'body' : `:is(${t.targets.map((k) => TEXT_TARGETS[k]).join(', ')})`;
    for (const { scheme, sel } of schemeScopes(cfg.mode)) {
      const ts = textShadowCss(t, cfg.palette[scheme], scheme);
      if (ts) out += rule(`${sel} ${target}`, [`text-shadow: ${ts}`]);
    }
  }
  if (shadows.length) {
    // Названия серверов, профилей, правил и подключений обрезаются многоточием (truncate: overflow
    // hidden), и тень срезалась ровной линией по краю строки. overflow: clip с запасом выпускает тень
    // наружу, а многоточие работает как раньше. Блоки-раскладки (flex, grid) не трогаем: их
    // содержимое без многоточия вылезло бы за край
    const reach = textClipReach(cfg);
    if (reach > 0) {
      const LINE = `${P} :is(.truncate, .text-ellipsis.overflow-hidden, .whitespace-nowrap.overflow-hidden):not(.flex, .grid)`;
      out += rule(LINE, ['overflow: clip', `overflow-clip-margin: ${reach}px`]);
      // С clip строка во flex-ряду перестаёт сжиматься уже текста (в отличие от hidden), и длинное имя
      // уезжало под кнопку пинга без многоточия. Возвращаем сжатие, не трогая заданные клиентом min-w-*
      out += rule(`${LINE}:not([class*="min-w-"])`, ['min-width: 0']);
      // Клиент до 1.7, подробности узла «одна строка» и «скрыто» (настройки группы): имя сервера лежит в
      // flex-ряду, который сам обрезается (flex text-ellipsis overflow-hidden whitespace-nowrap), и тень
      // срезалась уже по нему. В ряду только имя с многоточием и короткий тип - выпускаем тень и тут
      const ROW_LINE = `${P} .flex.text-ellipsis.overflow-hidden.whitespace-nowrap`;
      out += rule(ROW_LINE, ['overflow: clip', `overflow-clip-margin: ${reach}px`]);
      out += rule(`${ROW_LINE}:not([class*="min-w-"])`, ['min-width: 0']);
    }
  }
  return out;
}

/**
 * Места теней текста. Заголовки - страниц, окон, профилей (h3) и крупные цифры главной (.font-bold.text-base);
 * подписка - карточки профиля на главной (home.tsx): название, объявление, подписи «Трафика осталось» и
 * других и заголовок предупреждения о конце срока; цифры (numbers) - значения под этими подписями;
 * таймер и скорость - под кнопкой подключения; серверы - в списке прокси (proxy-item.tsx) и
 * выбранный на главной, пинг - на их кнопке проверки, группы - в списке прокси (proxies.tsx). Элемент из двух
 * мест (цифры подписки и таймер - ещё и заголовки, .font-bold.text-base) получает тень более точного места
 */
const TEXT_TARGETS: Record<TextShadowTarget, string> = {
  all: 'body',
  titles: '.title, h1, h2, h3, h4, [data-slot="dialog-title"], .inline-grid.uppercase, .font-bold.text-base',
  subscription: '[data-guide="home-profile-header"] > span, [data-guide="home-profile-announce"], [class*="grid-cols-[1fr_auto_1fr_auto_1fr]"] > div > span.text-sm, div[role="status"] p.font-semibold',
  numbers: '[class*="grid-cols-[1fr_auto_1fr_auto_1fr]"] > div > span.text-base',
  timer: 'div.inline-flex.font-bold.tabular-nums',
  // Скорость - в строках-подписях (text-muted-foreground): тень у самих чисел, а не у строки
  speed: '.gap-4.tabular-nums span',
  servers: `${PROXY_SEL} span.text-sm.truncate[title], div.text-sm.truncate.max-w-52`,
  groups: '[data-slot="card"].isolate span.font-semibold.truncate',
  menu: '[data-slot="sidebar-menu-button"] > span',
  ping: `${PROXY_SEL} [data-slot="button"] > span > span`,
  // Подписи и кнопки не задевают скорость (она в строке-подписи) и пинг (он на кнопке проверки): у них свои места
  muted: '.text-muted-foreground:not(.gap-4.tabular-nums > *)',
  buttons: `[data-slot="button"]:not(${PROXY_SEL} *), [data-slot="tabs-trigger"]`
};

/** Включённые тени текста: со своим видом и хотя бы одним местом */
const textShadowsOn = (cfg: ThemeConfig) => cfg.fonts.textShadows.filter((t) => t.style !== 'none' && t.targets.length > 0);
/** Места тени текста в шапках групп и строках правил: свечение у них выходит за карточку (surfaceRules, «На карточке») */
const CARD_TEXT: TextShadowTarget[] = ['all', 'groups', 'servers', 'muted', 'buttons'];

/** Запас под тень текста у строк с многоточием, px (overflow-clip-margin); 0 - тени нет. Без потолка:
 * у неона с сильным размытием свечение уходит на 84px, и прежний потолок 40px срезал его заметной гранью */
function textClipReach(cfg: ThemeConfig): number {
  return Math.ceil(Math.max(0, ...textShadowsOn(cfg).map(textShadowReach)));
}

/* ---------- Мелочи ---------- */

function extrasRules(cfg: ThemeConfig): string {
  const e = cfg.extras;
  let out = '';
  if (e.scrollbar === 'hidden') out += rule(`${P} *::-webkit-scrollbar`, ['width: 0 !important', 'height: 0 !important']);
  if (e.scrollbar === 'thin' || e.scrollbar === 'accent') {
    out += rule(`${P} *::-webkit-scrollbar`, ['width: 10px', 'height: 10px']);
    out += rule([`${P} *::-webkit-scrollbar-track`, `${P} *::-webkit-scrollbar-corner`], ['background: transparent !important']);
    const thumb = e.scrollbar === 'accent'
      ? 'linear-gradient(180deg, var(--gradient-start-power-on), var(--gradient-end-power-on)) padding-box'
      : `${cm('var(--foreground)', 22)} padding-box`;
    out += rule(`${P} *::-webkit-scrollbar-thumb`, [`background: ${thumb} !important`, 'border: 3px solid transparent !important', 'border-radius: 999px', 'min-height: 32px']);
    out += rule(`${P} *::-webkit-scrollbar-thumb:hover`, ['border-width: 2px !important', e.scrollbar === 'thin' && `background: ${cm('var(--foreground)', 40)} padding-box !important`]);
  }
  if (e.selection) out += rule(`${P} ::selection`, [`background: ${cm('var(--primary)', 35)}`, 'color: var(--foreground)']);
  if (e.focusRing) out += rule(`${P} :focus-visible`, [`--tw-ring-color: ${cm('var(--ring)', 65)} !important`, `outline-color: ${cm('var(--ring)', 65)} !important`]);

  const tip = `${P} [data-slot="tooltip-content"]`;
  if (e.tooltip === 'card') {
    out += rule(tip, ['background: var(--popover) !important', 'color: var(--popover-foreground) !important', 'border: 1px solid var(--stroke)', 'box-shadow: var(--kt-shadow-pop, 0 8px 24px rgba(0, 0, 0, 0.2))']);
    out += rule(`${tip} svg`, ['fill: var(--popover) !important', 'background: var(--popover) !important']);
  }
  if (e.tooltip === 'accent') {
    out += rule(tip, ['background: var(--primary) !important', 'color: var(--primary-foreground) !important']);
    out += rule(`${tip} svg`, ['fill: var(--primary) !important', 'background: var(--primary) !important']);
  }
  if (e.tooltip === 'glass') {
    out += rule(tip, [`background: ${cm('var(--popover)', 70)} !important`, 'color: var(--popover-foreground) !important', 'border: 1px solid var(--stroke)', 'backdrop-filter: blur(14px)']);
    // Стрелку (ромб цвета текста) Radix рисует с инлайн-стилем display: block - без !important она остаётся
    out += rule(`${tip} svg`, ['display: none !important']);
  }

  const title = `${P} .title`;
  if (e.title === 'accent') out += rule(title, ['color: var(--primary) !important', 'font-weight: 650']);

  if (e.statusColor) {
    // Надпись состояния - соседний блок перед кнопкой подключения
    out += rule(`${P} div:has(+ [data-guide="home-power-toggle"] > div[class*="border-stroke-power-on"]) .uppercase`, ['color: var(--stroke-power-on) !important', 'text-shadow: 0 0 18px color-mix(in srgb, var(--stroke-power-on) 45%, transparent)']);
    out += rule(`${P} div:has(+ [data-guide="home-power-toggle"] > div > div > img:nth-of-type(3).opacity-100) .uppercase`, ['color: var(--destructive) !important']);
  }
  // Меню профиля узнаём по значку «Редактировать правила» (list-tree): в других меню клиента его нет. Без
  // «Главной страницы» и «Поддержки» разделитель перед «Удалить» остался бы первой строкой меню
  if (e.noProfileEdit) {
    const menu = `${P} [data-slot="dropdown-menu-content"]:has(.lucide-list-tree)`;
    out += rule([`${menu} [data-slot="dropdown-menu-item"]:has(> :is(.lucide-pencil, .lucide-file-text, .lucide-list-tree, .lucide-folder-open))`,
      `${menu}:not(:has(.lucide-external-link, .lucide-headset)) [data-slot="dropdown-menu-separator"]`], ['display: none !important']);
  }
  return out;
}

/* ---------- Сборка ---------- */

const MODE_TEXT: Record<ThemeConfig['mode'], string> = {
  both: 'светлая и тёмная палитры (переключаются вместе с темой клиента)',
  dark: 'одна тёмная палитра для обоих режимов клиента',
  light: 'одна светлая палитра для обоих режимов клиента'
};

export function encodeConfig(cfg: ThemeConfig): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cfg));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/(.{100})/g, '$1\n');
}

export function decodeConfig(css: string): unknown | null {
  const m = css.match(/koala-theme:config\s+([A-Za-z0-9+/=\s]+?)\s*\*\//);
  if (!m) return null;
  try {
    const bin = atob(m[1].replace(/\s+/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export interface GenerateOptions { embedConfig?: boolean; date?: Date }

export function generateCSS(cfg: ThemeConfig, opts: GenerateOptions = {}): string {
  const name = (cfg.name || 'Моя тема').replace(/\*\//g, '').replace(/[\r\n]+/g, ' ').trim();
  const date = (opts.date ?? new Date()).toLocaleDateString('ru-RU');
  const desc = cfg.description.trim().replace(/\*\//g, '');
  const imports = cfg.fonts.imports.filter(isGoogleFontsUrl);
  const m = cfg.motion;
  let n = 0;

  let css = `/* ${name} */\n/*\n  Тема для Koala Clash, собрана в конструкторе koala-theme ${date}.\n`;
  if (cfg.author.trim()) css += `  Автор: ${cfg.author.trim().replace(/\*\//g, '')}\n`;
  if (desc) css += `\n${desc.split('\n').map((l) => `  ${l}`).join('\n')}\n`;
  css += `\n  Режим: ${MODE_TEXT[cfg.mode]}.\n`;
  css += `  Установка: провайдер отдаёт в ответе подписки заголовок custom-css со ссылкой на этот файл,\n`;
  css += `  клиент скачает тему при обновлении подписки.\n`;
  css += `  Редактирование: откройте файл в koala-theme (кнопка "Импорт") - настройки сохранены в конце файла.\n*/\n`;
  if (imports.length) {
    css += `\n/* Шрифты Google Fonts. В клиенте действует CSP (default-src 'self'), и внешние шрифты там не\n   загружаются - шрифт появится, только если установлен в Windows: тема найдёт его по имени */\n`;
    css += imports.map((u) => `@import url("${u.replace(/"/g, '')}");`).join('\n') + '\n';
  }

  const easing = m.easing === 'app' ? 'smooth' : m.easing;
  const su = cfg.surfaces;
  // Кромка отражает то, что под стеклом: полоса - в общем фильтре жидкого стекла
  const under = liquidReflects(su, 'surface');
  const onCard = liquidReflects(su, 'content');
  const settings = rule(P, [
    Math.abs(cfg.surfaces.radius - 0.625) > 0.001 && `--radius: ${cfg.surfaces.radius}rem !important`,
    `--kt-ease: ${EASE[easing]}`,
    `--kt-ease-out: ${EASE[easing === 'spring' ? 'smooth' : easing]}`,
    // Для цвета, прозрачности и теней: пружина заходит за 1, на цвете это вспышка
    `--kt-ease-fade: ${EASE[easing === 'spring' ? 'smooth' : easing]}`,
    `--kt-spring: ${EASE.spring}`,
    `--kt-dur-fast: ${Math.round(140 * m.speed)}ms`,
    `--kt-dur: ${Math.round(220 * m.speed)}ms`,
    `--kt-dur-slow: ${Math.round(440 * m.speed)}ms`,
    // Фильтр жидкого стекла - один на все стеклянные поверхности (карточки, панель, кнопка подключения)
    liquidOn(su) && `--kt-liquid: ${su.liquidLight ? lightFilter(su, cardRadius(su)) : liquidFilter(su, under ? cardRadius(su) : undefined)}`,
    // Полоса отражения повторяет скругление: у серверов (rounded-lg) оно меньше, у кнопки подключения - своё
    under && `--kt-liquid-lg: ${liquidFilter(su, su.radius * 16)}`,
    // Отражение того, что вокруг, рисует слой больше карточки; радиус - у края внутри рамки
    liquidLayer(su) && `--kt-liquid-out: ${liquidFilter(su, cardRadius(su) - cardBorder(su), true)}`,
    liquidLayer(su) && `--kt-liquid-out-lg: ${liquidFilter(su, su.radius * 16 - cardBorder(su), true)}`,
    liquidLayer(su) && powerGlassy(cfg.power) && `--kt-liquid-out-pw: ${liquidFilter(su, powerRadius(cfg.power) - cfg.power.ringWidth, true)}`,
    // Отражение того, что на карточке, - фильтр слоя поверх содержимого. У кнопки подключения значок
    // в середине, в 32px от края круга: полоса берёт свет глубже
    onCard && `--kt-liquid-on: ${contentRimUri(su, cardRadius(su))}`,
    onCard && `--kt-liquid-on-lg: ${contentRimUri(su, su.radius * 16)}`,
    onCard && powerGlassy(cfg.power) && `--kt-liquid-on-pw: ${contentRimUri(su, powerRadius(cfg.power) - cfg.power.ringWidth, 34)}`,
    // Боковой панели - без линзы. Отражение того, что под ней, и слой - по её скруглению
    sidebarOwnGlass(su) && `--kt-liquid-sb: ${liquidFilter({ ...su, liquidLens: 0 }, under ? sidebarRadius(su) : liquidLayer(su) ? sidebarRadius(su) - sidebarBorder(su) : undefined, liquidLayer(su))}`,
    // У light полоса повторяет скругление, а у кнопки подключения оно своё
    liquidOn(su) && su.liquidLight && `--kt-liquid-pw: ${lightFilter(su, powerRadius(cfg.power))}`,
    under && powerGlassy(cfg.power) && `--kt-liquid-pw: ${liquidFilter(su, powerRadius(cfg.power))}`,
    // Активному пункту панели и кнопкам - слабее и уже: кромка в 20px изогнула бы кнопку высотой 36px целиком
    liquidSmall(su) && `--kt-liquid-sm: ${liquidUri(Math.max(3, su.liquidStrength * 0.35), Math.max(6, su.liquidEdge * 0.4), su.liquidSmooth, su.liquidRainbow)}`
  ]);
  css += section(++n, 'Настройки', `Скругление углов, кривые и длительности анимаций${liquidOn(su) || liquidSmall(su) ? ', фильтры жидкого стекла' : ''}`, settings);

  for (const { scheme, sel } of schemeScopes(cfg.mode)) {
    css += section(++n, `Палитра: ${scheme === 'dark' ? 'тёмная' : 'светлая'}`, cfg.mode === 'both' ? `Действует, когда в клиенте выбрана ${scheme === 'dark' ? 'тёмная' : 'светлая'} тема` : 'Действует в обоих режимах клиента', paletteRules(cfg, scheme, sel));
  }

  css += section(++n, 'Шрифты', '', fontRules(cfg));

  const kfs: Record<string, string> = {};
  let bgCss = '';
  for (const { scheme, sel } of schemeScopes(cfg.mode)) bgCss += backgroundRules(cfg, scheme, sel, kfs);
  css += section(++n, 'Фон окна', 'Корневой контейнер [data-slot="sidebar-wrapper"]. Клиент задаёт ему цвет инлайн-стилем,\nпоэтому нужен !important. ::before - градиент или картинка, ::after - частицы, узор, зерно, виньетка', bgCss);
  css += section(++n, 'Карта на фоне', 'App.tsx: с 1.7 - картинка фона обёртки (map-dark / map-light, не на главной - map-*-soft),\nдо 1.7 - отдельная картинка <img> поверх фона. В меню трея - <img>', mapRules(cfg));
  css += section(++n, 'Поверхности', 'Карточки, плитки главной, боковая панель, окна, меню, выбранный сервер, кнопки, тени', surfaceRules(cfg));
  css += section(++n, 'Кнопка подключения', 'pages/home.tsx, data-guide="home-power-toggle". Состояния определяются по классам круга и видимой иконке', powerRules(cfg, rule, glassLook(cfg.surfaces)));
  if (cfg.power.providerName) css += section(++n, 'Имя провайдера', 'Шапка карточки профиля (data-guide="home-profile-header") переезжает к кнопке подключения\nвместо надписи «Отключено» / «Подключено»' + (cfg.power.nameLook === 'app' ? '' : '. Вид букв - SVG-фильтр по их форме'), providerNameRules(cfg, rule, schemeScopes(cfg.mode), glassLook(cfg.surfaces)));
  css += section(++n, 'Флаги серверов', 'Название сервера - <span class="text-sm truncate" title="...">. Правила срабатывают, только если\nназвание начинается с флага (буквы-регионы U+1F1E6...U+1F1FF)', flagRules(cfg));

  const div = dividerRules(cfg, rule);
  if (div) css += section(++n, 'Разделители', 'Горизонтальные полосы (Separator: настройки, правила, логи, окна) и вертикальные на главной', div);
  css += section(++n, 'Иконки меню', 'components/icons/sidebar-icons.tsx. Каждая иконка узнаётся по началу контура (path d): у пунктов\nнет своих атрибутов, а порядок меняется - без профилей в меню три пункта', sidebarIconRules(cfg, rule));

  const click = clickRules(cfg, rule);
  const fun = funRules(cfg, rule);
  css += section(++n, 'Эффекты', 'Подсветка по пингу, реакция фона на подключение, бегущая рамка', fun.css);

  const props = [...new Set([...click.props, ...fun.props, ...(m.entrance !== 'none' ? ['--kt-fresh'] : []), ...(rowsFixed(cfg) ? ['--kt-row-k'] : []),
    ...(liquidLayer(cfg.surfaces) && (m.entrance !== 'none' || rowsFixed(cfg)) ? ['--kt-in-o'] : []),
    ...(bgAnimation(cfg.background.light) === 'flow' || bgAnimation(cfg.background.dark) === 'flow' ? ['--kt-flow'] : [])])];
  const propsCss = props.map((p) => `@property ${p} {\n    ${PROPS[p].replace(/; /g, ';\n    ')}\n}\n`).join('');
  const allKf = { ...baseKeyframes(cfg), ...powerKeyframes(cfg), ...fun.keyframes, ...kfs };
  css += section(++n, 'Анимации', 'Переходы, появление карточек, эффект нажатия, ключевые кадры', propsCss + motionRules(cfg) + click.css + kfCss(allKf));
  css += section(++n, 'Мелочи', 'Полоса прокрутки, выделение текста, подсказки, заголовок страницы', extrasRules(cfg));
  if (m.reduce) {
    css += section(++n, 'Уменьшение анимации', 'Если в системе выключены эффекты анимации, всё становится мгновенным', `@media (prefers-reduced-motion: reduce) {\n    ${P} *, ${P} *::before, ${P} *::after {\n        animation-duration: 0.01ms !important;\n        animation-iteration-count: 1 !important;\n        transition-duration: 0.01ms !important;\n    }\n}\n`);
  }
  if (cfg.power.providerName) css = announceAsTile(css);
  if (cfg.extras.customCss.trim()) css += section(++n, 'Свой CSS', 'Добавлено вручную в конструкторе', cfg.extras.customCss.trim() + '\n');
  if (opts.embedConfig !== false) css += `\n/* koala-theme:config\n${encodeConfig(cfg)}\n*/\n`;
  return css;
}
