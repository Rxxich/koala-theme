// Кнопка подключения (pages/home.tsx, data-guide="home-power-toggle").
//
// Разметка: <button> → <div> (круг 128px, классы состояния) → <div class="relative size-16">
// → [svg-спиннер, img пауза, img питание, img ошибка]. С 1.7 спиннер есть только во время подключения,
// до 1.7 он стоял всегда и прятался классом opacity-0 - поэтому иконки считаем по типу (img:nth-of-type),
// а не по порядку. Состояние определяется по классам:
//   подключено - у круга класс border-stroke-power-on;
//   подключение - есть спиннер без opacity-0;
//   ошибка - у 3-й картинки (alert) класс opacity-100.
//
// Слои, которые использует тема:
//   button::after        - подсветка позади кнопки (общая для всех стилей)
//   button::before       - декор стиля снаружи круга (кольцо, корона, волны)
//   круг::before/::after - декор внутри круга (свет кольца, серп, пятна ауры)
//   иконки::before/after - рисунок вместо иконки (лента «Шара света»)

import particleSphere from '../snippets/particle-sphere.css?raw';
import { inkOf, orbBody, orbBodyLight, PRISM_INK, PRISM_INK_LIGHT, ribbonImage, rimImage } from './caustic';
import { contrast, mix } from './color';
import { type Curve, FPS, halfOf, pace, paceDecl } from './frames';
import { B, bakeScopes, C, type Decl, ERR, I, ICONS, IDLE, LOAD, ON, type RuleFn, scoped, svgUrl } from './powerDom';
import { POWER_SCENES, sceneKeyframes, sceneRules, SCENES_LOADING, SCENES_MOVING } from './powerScenes';
import { hasHighlight } from './shadows';
import { sphereImage } from './sphere';
import type { Palette, ThemeConfig } from './types';

/** Круг клиента: только ему доступны цвет рамки, внешнее кольцо и объём */
export const POWER_PLAIN: readonly string[] = ['app'];
/** Стили, которые можно растянуть в ширину (у остальных рисунок рассчитан на круг) */
export const POWER_STRETCH: readonly string[] = ['app', 'glass', 'minimal'];
/** Стили с готовым круглым рисунком: форма к ним не применяется */
export const POWER_ROUND: readonly string[] = ['ring', 'eclipse', 'aura', 'waves', 'pearl', 'sphere', 'globe', 'caustic', ...POWER_SCENES.filter((s) => s !== 'daynight')];
/** Круглые стили, которые заливают себя сами: своя заливка и толщина рамки им не нужны */
export const POWER_SELF: readonly string[] = ['eclipse', 'aura', 'pearl', 'sphere', 'globe', 'caustic', ...POWER_SCENES.filter((s) => s !== 'daynight')];
/** Тумблеры: своя форма дорожки, форма и заливка круга к ним не применяются */
export const POWER_TOGGLES: readonly string[] = ['toggle', 'daynight'];
/** Стили с обычными значками питания и паузы: им доступны цвет и размер значка */
export const POWER_ICONED: readonly string[] = ['app', 'minimal', 'ring', 'glass', 'eclipse', 'aura', 'pearl', 'waves'];

/** Объём круга - внутренние тени */
const VOLUME: Record<ThemeConfig['power']['volume'], string[]> = {
  none: [],
  convex: ['inset 0 1px 1px rgba(255, 255, 255, 0.32)', 'inset 0 -12px 22px -8px rgba(0, 0, 0, 0.26)']
};

/** Стили, которые движутся при подключении и подключено, и те, что только при подключении */
const MOVING_ON = ['ring', 'aura', 'pearl', 'waves', 'globe', 'sphere', 'caustic', ...SCENES_MOVING];
const MOVING_LOAD = ['eclipse', ...SCENES_LOADING];
/** Тумблер, на ручке которого «Шар света» */
const orbToggle = (pw: ThemeConfig['power']) => pw.style === 'toggle' && pw.toggleLook === 'orb';
/** Дорожка тумблера: длинная и короткая сторона и ход ручки от середины, px. «Нить» - узкая длинная капсула с бусиной */
export const toggleTrack = (pw: ThemeConfig['power']) => pw.toggleLook === 'filament' ? { long: 176, short: 52, travel: 70 } : { long: 152, short: 74, travel: 39 };
/** Отрезков в кадрах kt-orb-twist: с таким числом ступеньки ложатся на общую сетку кадров (frames.ts) */
const ORB_PARTS = 10;

/** Когда кнопка анимирована - условие для :root (без вложенного :has, его браузер не принимает), иначе null */
function movingWhen(pw: ThemeConfig['power']): string | null {
  if (!pw.animate) return null;
  const btn = '[data-guide="home-power-toggle"]';
  if (pw.idle !== 'none' && pw.style !== 'sphere') return `:root:has(${btn})`;
  if (MOVING_ON.includes(pw.style) || orbToggle(pw) || (pw.glowPulse && pw.glow > 0 && pw.glowAround)) return `:root:has(${btn} > div[class*="border-stroke-power-on"], ${btn} svg[role="status"]:not(.opacity-0))`;
  if (MOVING_LOAD.includes(pw.style)) return `:root:has(${btn} svg[role="status"]:not(.opacity-0))`;
  return null;
}

/** Чёрный или белый - что лучше читается на этом цвете */
const inkOn = (c: string) => (contrast(c, '#ffffff') >= 2.6 ? '#ffffff' : '#101114');
const cm = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

/** Стекло карточек из «Поверхностей» (glassLook в генераторе): зерно, заливка, фильтр, цвет рамки */
/** filterPower - то же стекло для кнопки подключения: у жидкого light полоса повторяет её скругление */
/** layer - если кромка отражает то, что вокруг: стекло рисует слой больше кнопки на pad px, его фильтр - filter */
/** rimOver - если кромка отражает то, что на кнопке (значок, ручку тумблера): фильтр слоя поверх них */
/** tint - заливка без привязки к рамке (fill - с border-box под световой рамкой), tintAlpha - её наименьшая непрозрачность, 0-1 */
export interface GlassLook { grain: string; fill: string; tint: string; tintAlpha: number; filter: string; filterPower: string; layer: { pad: number; filter: string } | null; rimOver: string | null; stroke: string; edge: boolean }

/** Кнопка подключения - из стекла карточек: стиль «Стекло» или стеклянный тумблер */
export const powerGlassy = (pw: ThemeConfig['power']) => pw.style === 'glass' || (pw.style === 'toggle' && pw.toggleLook !== 'classic');

/**
 * Стекло кнопки с отражением того, что вокруг. Как у карточек (generator.ts, surfaceRules): стекло рисует
 * слой ::before круга, больше круга на pad px с каждой стороны, - так у края есть то, что лежит рядом,
 * в том числе подсветка позади кнопки. Круг - без своего стекла и заливки: заливка с бликом шара лежит на
 * слое поверх стекла, внутренние тени круга слой рисует сам (inherit). Скругление - только маской
 */
const glassLayer = (layer: NonNullable<GlassLook['layer']>, radius: string, bg: string): Decl[] => [
  'content: ""', 'position: absolute', `inset: -${layer.pad}px`, `border: ${layer.pad}px solid transparent`, `border-radius: ${radius}`,
  'z-index: -1', 'pointer-events: none', `backdrop-filter: ${layer.filter}`, 'mask: linear-gradient(#000 0 0) padding-box',
  `background: ${bg}`, 'box-shadow: inherit'
];
/** Стили, у которых есть цвет рамки. Стеклянным «Как в клиенте» оставляет рамку карточек */
export const POWER_RINGED: readonly string[] = ['app', 'glass', 'toggle', 'daynight'];
/** Свой цвет рамки. Градиентом рисуется только круг клиента: стекло прозрачно, и фон под рамкой просвечивал бы в середину */
const ringTint = (pw: ThemeConfig['power']) => pw.ringColor === 'primary' ? 'var(--primary)' : pw.ringColor === 'foreground' ? 'var(--foreground)' : pw.ringColor === 'custom' ? pw.ringCustom : null;
/**
 * Рамка стеклянной кнопки толщиной ringWidth. Световая рамка - картинка (generator.ts, edgeLightImage), её линия
 * нарисована той же толщины: сама border-image к толщине рамки не привязана. !important обязателен: border с ним
 * сбрасывает и border-image, и обычное значение не проходит. Цвет своей рамки меняется вместе с состоянием
 */
const glassBorder = (glass: GlassLook, pw: ThemeConfig['power']): Decl[] => {
  const own = ringTint(pw);
  return [`border: ${pw.ringWidth}px solid ${own ? 'var(--stroke-power-off)' : glass.stroke} !important`, !own && glass.edge && pw.ringWidth > 0 && 'border-image: var(--kt-edge-pw-f) !important'];
};
/** Фон круга - на слой: его край - край круга внутри рамки (padding-box), а не край слоя */
const onLayer = (bg: string) => bg.replaceAll(' border-box', ' padding-box');
/** Отражение того, что на кнопке: слой поверх значка отдаёт только полосу у края, прозрачную вне отражения (как у карточек) */
const rimOverlay = (filter: string): Decl[] => ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: inherit', 'z-index: 1', 'pointer-events: none',
  `backdrop-filter: ${filter}`];

const fine = (c: string, d: string) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`);
/** Иконки клиента (assets/on_icon.svg, pause_icon.svg, alert_icon.svg) с подменой цвета */
export const POWER_ICONS = {
  pause: (c: string) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none"><path d="M21 10V62M51 10V62" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`),
  power: (c: string) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none"><path d="M56.4 19.63a28.5 28.5 0 1 1-40.31 0M36.27 5.25v31" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`),
  alert: (c: string) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none"><path d="M36 9V43" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cx="36" cy="60.5" r="5.5" fill="${c}"/></svg>`)
};

/** Те же три значка тонкой линией: для всех стилей темы. Рисунок занимает середину поля, поля - часть картинки */
export const FINE_ICONS = {
  pause: (c: string) => fine(c, '<path d="M28.5 24V48M43.5 24V48"/>'),
  power: (c: string) => fine(c, '<path d="M46.6 27.4a15 15 0 1 1-21.2 0M36 20.5V35.5"/>'),
  alert: (c: string) => fine(c, '<path d="M36 22V39.5M36 49.4V49.6"/>')
};

export function powerRules(cfg: ThemeConfig, baseRule: RuleFn, glass: GlassLook): string {
  const pw = cfg.power;
  // Постоянные анимации - ступеньками (см. frames.ts), с учётом скорости кнопки
  const scaled = (s: number) => s / Math.max(0.2, pw.speed);
  const run = (s: number, curve?: Curve, parts?: number) => pace(scaled(s), curve, parts);
  const runDecl = (s: number, curve?: Curve, parts?: number) => paceDecl(scaled(s), curve, parts);
  const half = (s: number, curve?: Curve, parts?: number) => halfOf(scaled(s), curve, parts);
  const anim = pw.animate;
  const st = pw.style;
  // «Свечение вокруг кнопки» выключено: подсветки позади нет, а цветные тени стилей уступают место обычным
  const around = pw.glowAround, glow = around ? pw.glow : 0;
  const lit = (light: string, plain = '0 0 0 transparent') => around ? light : plain;
  let out = '';
  // Готовый круглый рисунок: форма не применяется, а у самостоятельных шаров - и заливка с рамкой
  const round = POWER_ROUND.includes(st), ball = POWER_SELF.includes(st);

  // Тень из раздела «Тени» («Где показывать» → «Кнопка подключения»). Стили задают кругу свои тени,
  // поэтому она дописывается в конец каждого объявления box-shadow самого круга - в покое, при
  // подключении и при ошибке. Шарам не нужна: у них своё свечение
  const pwShadow = cfg.shadows.preset !== 'app' && cfg.shadows.power && !ball && (around || !['glow', 'ambient', 'duo'].includes(cfg.shadows.preset));
  const circle = [C, `${ON} > div`, `${ERR} > div`];
  const rule: RuleFn = (selector, decls) => baseRule(selector, pwShadow && [selector].flat().every((x) => circle.includes(x))
    ? decls.map((d) => typeof d === 'string' && d.startsWith('box-shadow:') ? d.replace(/( !important)?$/, ', var(--kt-pw-sh)$1') : d)
    : decls);
  // Блик по кромке («Поверхности» → «Карточки и плитки») у стеклянных кнопок - один, свой. В тени
  // карточек он уже есть, поэтому кнопке - тень без блика (shadow-bare), иначе блик получался двойным
  const hl = hasHighlight(cfg.surfaces);
  if (pwShadow) {
    out += rule(B, [`--kt-pw-sh: var(${hl ? '--kt-shadow-bare' : '--kt-shadow-card'})`]);
    if (pw.hover !== 'none') out += rule(`${B}:hover:not(:disabled)`, [`--kt-pw-sh: var(${hl ? '--kt-shadow-bare-hover' : '--kt-shadow-hover'})`]);
    // Для стилей без своих теней у круга. Без !important: свои тени стилей ниже его перекрывают
    out += baseRule(C, ['box-shadow: var(--kt-pw-sh)']);
  }

  /* ---------- Общие настройки ---------- */
  const toggle = POWER_TOGGLES.includes(st);
  const plain = POWER_PLAIN.includes(st);
  // Ширина: круг шире 100% становится капсулой. Скругление - в px от высоты круга (128px): в % у
  // растянутой кнопки углы вышли бы овальными
  const wide = pw.stretch > 100 && POWER_STRETCH.includes(st);
  const radius = pw.shape === 'circle' || round ? (wide ? '64px' : '50%') : `${Math.round(1.28 * pw.corner * 10) / 10}px`;
  if (st !== 'app' || glow > 0 || pw.shape !== 'circle' || wide) out += rule(B, ['isolation: isolate', `--kt-pw-r: ${radius}`]);
  if (pw.size !== 100 && st !== 'sphere') out += rule(C, [`zoom: ${pw.size / 100}`]);
  if ((pw.shape !== 'circle' || wide) && !toggle && !round) out += rule(C, ['border-radius: var(--kt-pw-r) !important']);
  if (wide) out += rule(C, [`width: ${Math.round(1.28 * pw.stretch)}px !important`]);
  if (pw.ringWidth !== 2 && !ball) out += rule(C, [`border-width: ${pw.ringWidth}px !important`]);

  // Заливка круга. Направление: у линейной - угол, у конической - начало, у радиальной - откуда
  // падает свет (145° - как раньше, свет слева сверху)
  const ang = pw.fillAngle;
  const light = ang === 145 ? '30% 30%'
    : `${Math.round(50 - 28 * Math.sin((ang * Math.PI) / 180))}% ${Math.round(50 + 28 * Math.cos((ang * Math.PI) / 180))}%`;
  const fillOf = (state: 'off' | 'on') => {
    const s = `var(--gradient-start-power-${state})`, e = `var(--gradient-end-power-${state})`;
    // У «Стекла» плотность заливки - непрозрачность стекла карточек из «Поверхностей»
    const m = (c: string) => `color-mix(in srgb, ${c} ${st === 'glass' ? cfg.surfaces.opacity : pw.fillOpacity}%, transparent)`;
    switch (pw.fill) {
      case 'radial': return `radial-gradient(circle at ${light}, ${m(s)}, ${m(e)})`;
      case 'linear': return `linear-gradient(${ang}deg, ${m(s)}, ${m(e)})`;
      case 'conic': return `conic-gradient(from ${ang + 55}deg, ${m(s)}, ${m(e)}, ${m(s)})`;
      case 'solid': return `linear-gradient(${m(e)}, ${m(e)})`;
      // Как в клиенте (bg-radial-[at_30%_45%] from-…/60 to-…/60, у выключенной - /50): нужна, когда
      // поверх или вокруг заливки рисуется ещё слой - глянец или градиентная рамка
      case 'app': {
        const k = state === 'on' ? 60 : 50;
        return `radial-gradient(at 30% 45% in oklab, color-mix(in oklab, ${s} ${k}%, transparent), color-mix(in oklab, ${e} ${k}%, transparent))`;
      }
      default: return 'linear-gradient(transparent, transparent)';
    }
  };
  // Слой фона - на весь круг вместе с рамкой (border-box). По умолчанию картинка фона растягивается
  // только внутри рамки и повторяется: под полупрозрачной рамкой сверху выглядывал тёмный низ
  // градиента, а снизу - светлый верх с бликом
  const bb = (layer: string) => `${layer} border-box`;
  /** Фон стилей, которые красят круг сами (стекло, неон, минимал, радар, жидкость): own - их фон, а
   *  выбранная заливка встаёт вместо него. Раньше стиль перекрывал заливку, и её настройки не работали */
  const fillOr = (state: 'off' | 'on', own: string) => pw.fill === 'app' ? own : bb(fillOf(state));

  // Градиентная рамка - фоном под прозрачной рамкой (border-box), заливка - внутри (padding-box)
  const gradRing = plain && pw.ringColor === 'gradient';
  // Остальные стили ставят заливку сами (fillOr), тумблерам она не нужна: у них свой фон дорожки
  if (plain && (pw.fill !== 'app' || gradRing)) {
    const bg = (state: 'off' | 'on') => [gradRing ? `${fillOf(state)} padding-box` : bb(fillOf(state)),
      gradRing && `linear-gradient(${ang}deg, var(--gradient-start-power-${state}), var(--gradient-end-power-${state})) border-box`].filter(Boolean).join(', ');
    out += rule(C, [`background: ${bg('off')} !important`, gradRing && 'border-color: transparent !important']);
    out += rule(`${ON} > div`, [`background: ${bg('on')} !important`]);
  }

  // Цвет рамки - подменой переменных клиента у кнопки: ими же рисуется внешнее кольцо
  const rc = POWER_RINGED.includes(st) ? ringTint(pw) : null;
  if (rc) out += rule(B, [`--stroke-power-on: ${rc}`, `--stroke-power-off: color-mix(in srgb, ${rc} 55%, transparent)`]);
  if (rc && !plain) out += rule(`${ON} > div`, ['border-color: var(--stroke-power-on) !important']);
  if (plain) {
    // Внешнее кольцо - outline: он повторяет скругление круга и не занимает места
    if (pw.outerRing > 0) {
      out += rule(C, [`outline: ${pw.outerRing}px solid color-mix(in srgb, var(--stroke-power-off) 80%, transparent)`, `outline-offset: ${pw.outerGap}px`]);
      out += rule(`${ON} > div`, ['outline-color: var(--stroke-power-on)']);
      out += rule(`${ERR} > div`, ['outline-color: var(--destructive)']);
    }
    // Тени круга одним списком: объём и тень под кнопкой
    const drop = pw.drop > 0 ? [`0 ${Math.round(4 + pw.drop * 0.14)}px ${Math.round(8 + pw.drop * 0.3)}px rgba(0, 0, 0, ${(pw.drop * 0.005).toFixed(2)})`] : [];
    const own = [...VOLUME[pw.volume], ...drop];
    if (own.length) out += rule(C, [`box-shadow: ${own.join(', ')} !important`]);
  }

  // Подсветка позади кнопки
  if (glow > 0 && st !== 'sphere') {
    const gk = glow / 100;
    const offC = pw.glowColor === 'primary' ? 'var(--primary)' : pw.glowColor === 'custom' ? pw.glowCustom : 'var(--gradient-end-power-off)';
    const onC = pw.glowColor === 'primary' ? 'var(--primary)' : pw.glowColor === 'custom' ? pw.glowCustom : 'color-mix(in srgb, var(--gradient-start-power-on) 50%, var(--gradient-end-power-on))';
    out += rule(B, [`--kt-glow: ${offC}`]);
    out += rule([ON, LOAD], [`--kt-glow: ${onC}`]);
    out += rule(ERR, ['--kt-glow: var(--destructive)']);
    out += rule(`${B}::after`, [
      'content: ""', 'position: absolute', 'left: 50%', 'top: 50%', `width: ${pw.glowSize}%`, `height: ${pw.glowSize}%`,
      'transform: translate(-50%, -50%)', 'border-radius: 50%', 'z-index: -1', 'pointer-events: none',
      'background: radial-gradient(closest-side, color-mix(in srgb, var(--kt-glow) 75%, transparent), color-mix(in srgb, var(--kt-glow) 25%, transparent) 55%, transparent)',
      pw.glowBlur > 0 && `filter: blur(${pw.glowBlur}px)`,
      `opacity: ${pw.glowOff ? (gk * 0.55).toFixed(2) : 0}`,
      'transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
    ]);
    out += rule([`${ON}::after`, `${LOAD}::after`, `${ERR}::after`], [`opacity: ${gk.toFixed(2)}`]);
    if (pw.glowPulse && anim) out += rule(`${ON}::after`, [`animation: kt-pw-glow ${run(2.8, 'ease-in-out')} infinite alternate`]);
    if (pw.hover === 'glow') out += rule(`${B}:hover:not(:disabled)::after`, [`opacity: ${Math.min(1, gk + 0.3).toFixed(2)}`, 'transform: translate(-50%, -50%) scale(1.18)']);
  }

  // Наведение
  const hov = `${B}:hover:not(:disabled) > div`;
  if (pw.hover !== 'app' && st !== 'sphere') out += rule(C, ['transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease, outline-color 0.4s ease !important']);
  if (pw.hover === 'scale') out += rule(hov, ['transform: scale(1.07)']);
  if (pw.hover === 'lift') out += rule(hov, ['transform: translateY(-5px)']);
  if (pw.hover === 'none') out += rule(B, ['scale: 1 !important']);

  // Анимация в покое (выключено)
  if (pw.idle !== 'none' && anim && st !== 'sphere') {
    const kf = { float: 'kt-pw-float', breathe: 'kt-pw-breathe-c' }[pw.idle];
    out += rule(`${IDLE} > div`, [`animation: ${kf} ${run(3.4, 'ease-in-out', 2)} infinite`]);
  }

  // Иконки
  if (POWER_ICONED.includes(st)) {
    if (pw.icon === 'hide') out += rule(ICONS, ['visibility: hidden']);
    else if (pw.icon !== 'app' || st !== 'app') {
      // У круга клиента - его значки, у стилей темы - тонкие. «По стилю» - цветом текста, на светящемся диске - белым
      // или чёрным, что читается лучше
      const set = st === 'app' ? POWER_ICONS : FINE_ICONS;
      for (const { scheme, sel } of bakeScopes(cfg)) {
        const p = cfg.palette[scheme];
        const own = pw.icon === 'foreground' ? p.foreground : pw.icon === 'primary' ? p.primary : pw.icon === 'power' ? p.powerOnStart : pw.icon === 'custom' ? pw.iconCustom : null;
        const base = st === 'eclipse' || st === 'aura' ? '#ffffff' : st === 'pearl' ? '#3a3947' : p.foreground;
        const on = st === 'minimal' && pw.fill === 'app' ? p.primaryForeground : st === 'waves' && pw.fill === 'app' ? inkOn(mix(p.powerOnStart, p.powerOnEnd, 0.6)) : base;
        out += rule(scoped(sel, `${I} > img:nth-of-type(1)`), [`content: ${set.pause(own ?? on)}`]);
        out += rule(scoped(sel, `${I} > img:nth-of-type(2)`), [`content: ${set.power(own ?? base)}`]);
        out += rule(scoped(sel, `${I} > img:nth-of-type(3)`), [`content: ${set.alert(own ?? base)}`]);
        out += rule(scoped(sel, `${I} > svg`), [`color: ${own ?? base} !important`]);
      }
    }
    if (pw.iconSize !== 100) out += rule(I, [`zoom: ${pw.iconSize / 100}`]);
  }

  /** Цвета ленты «Шара света» - те, что можно подставить в CSS: холодная сторона и тёплая */
  const orbA = pw.orbColor === 'power' ? 'var(--gradient-start-power-on)' : pw.orbColor === 'primary' ? 'color-mix(in srgb, var(--primary) 75%, white)' : pw.orbColor === 'custom' ? `color-mix(in srgb, ${pw.orbCustom} 75%, white)` : PRISM_INK.cool;
  const orbB = pw.orbColor === 'power' ? 'var(--gradient-end-power-on)' : pw.orbColor === 'primary' ? 'var(--primary)' : pw.orbColor === 'custom' ? pw.orbCustom : PRISM_INK.warm;
  /**
   * «Шар света» на блоке значка (сама кнопка или ручка тумблера): тело и обод - его фон, лента - псевдоэлементы,
   * они перекручиваются вместе (см. caustic.ts). h и w - размах и толщина ленты, steps и gain - обод. Картинки
   * запекаются для каждой схемы: у светлой свой шар и свои цвета, а у цветной ленты ещё и своя палитра. Отключено -
   * тонкая тусклая нить и никакого движения, подключено - лента светится и вращается, при подключении вращается быстро
   */
  const orbLook = (h: number, w: number, steps: number, gain: number) => {
    const body = orbBody(pw.orbBg, pw.orbColor === 'prism' ? '#06070a' : `color-mix(in srgb, ${orbB} 14%, #06070a)`, orbA, orbB);
    const inkFor = (p: Palette, light: boolean) => {
      if (pw.orbColor === 'prism') return light ? PRISM_INK_LIGHT : PRISM_INK;
      if (pw.orbColor === 'power') return inkOf(p.powerOnStart, p.powerOnEnd, light);
      const c = pw.orbColor === 'primary' ? p.primary : pw.orbCustom;
      return inkOf(mix(c, '#ffffff', 0.25), c, light);
    };
    const layer = ['content: ""', 'position: absolute', 'inset: 0', 'pointer-events: none', 'mix-blend-mode: screen', 'background: center / 100% 100% no-repeat', 'rotate: -4deg',
      'will-change: transform', 'transition: transform 0.9s ease, opacity 1s ease'];
    out += rule(I, ['z-index: 2', 'overflow: hidden', 'isolation: isolate', 'border-radius: 50%']);
    out += rule(`${I}::before`, [...layer, 'transform: scaleY(0.2)', 'opacity: 0.34']);
    out += rule(`${I}::after`, [...layer, 'transform: scaleY(-0.1)', 'opacity: 0.3']);
    for (const { scheme, sel } of bakeScopes(cfg)) {
      const light = scheme === 'light', ink = inkFor(cfg.palette[scheme], light);
      out += rule(scoped(sel, I), [`background: ${rimImage(ink, steps, light ? 1 : gain, light)} center / 100% 100% no-repeat, ${light ? orbBodyLight(pw.orbBg) : body}`]);
      out += rule(scoped(sel, `${I}::before`), [`background-image: ${ribbonImage('hump', ink, h, w, light)}`, light && 'mix-blend-mode: normal']);
      out += rule(scoped(sel, `${I}::after`), [`background-image: ${ribbonImage('wave', ink, h, w, light)}`, light && 'mix-blend-mode: normal']);
    }
    const on = `${ON} > div > div`, load = `${LOAD} > div > div`;
    if (anim) {
      out += rule([`${on}::before`, `${load}::before`], [`animation: kt-orb-twist ${run(6.5, 'linear', ORB_PARTS)} infinite alternate`]);
      out += rule([`${on}::after`, `${load}::after`], [`animation: kt-orb-twist ${run(6.5, 'linear', ORB_PARTS)} -${half(6.5, 'linear', ORB_PARTS)} infinite alternate`]);
      out += rule(`${load}::before`, [runDecl(1.2, 'linear', ORB_PARTS)]);
      out += rule(`${load}::after`, [runDecl(1.2, 'linear', ORB_PARTS), `animation-delay: -${half(1.2, 'linear', ORB_PARTS)}`]);
    } else {
      out += rule([`${on}::before`, `${load}::before`], ['opacity: 1', 'transform: scaleY(0.85)']);
      out += rule([`${on}::after`, `${load}::after`], ['opacity: 1', 'transform: scaleY(0.45)']);
    }
    out += rule(`${ERR} > div > div`, [`box-shadow: inset 0 0 14px color-mix(in srgb, var(--destructive) 75%, transparent), ${lit('0 0 12px color-mix(in srgb, var(--destructive) 35%, transparent)')}`]);
    out += rule([`${ERR} > div > div::before`, `${ERR} > div > div::after`], ['opacity: 0']);
    // Состояние видно по ленте, значки питания и паузы и спиннер не нужны. Знак ошибки остаётся
    out += rule([`${I} > svg`, `${I} > img:nth-of-type(1)`, `${I} > img:nth-of-type(2)`], ['visibility: hidden']);
  };

  /* ---------- Стили ---------- */
  switch (st) {
    case 'app':
      break;

    case 'minimal':
      // Плоский диск с тонкой рамкой, подключено - весь диск цвета акцента
      out += rule(C, [`background: ${fillOr('off', cm('var(--foreground)', 5))} !important`, `border: ${Math.max(1, pw.ringWidth / 2)}px solid ${cm('var(--foreground)', 16)} !important`, 'box-shadow: none !important', 'backdrop-filter: none !important']);
      out += rule(`${ON} > div`, [`background: ${fillOr('on', 'var(--primary)')} !important`, 'border-color: transparent !important']);
      out += rule(`${ERR} > div`, ['border-color: var(--destructive) !important']);
      break;

    case 'ring': {
      // Тёмный диск в тонком светящемся кольце. Кольцо - рамка через mask-composite (B::before), его свет на диске и
      // вокруг - размытая копия под значком (C::before). Подключено - по кольцу медленно идёт свет, подключение - дуга
      const w = Math.max(1.5, pw.ringWidth);
      const ringMask = ['-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', '-webkit-mask-composite: xor',
        'mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', 'mask-composite: exclude'];
      const light = 'conic-gradient(from 0deg, var(--kt-rg-a), var(--kt-rg-b) 32%, color-mix(in srgb, var(--kt-rg-b) 22%, transparent) 62%, var(--kt-rg-a))';
      const arc = 'conic-gradient(from 0deg, transparent 38%, var(--kt-rg-b) 78%, var(--kt-rg-a) 99%, transparent)';
      out += rule(B, ['--kt-rg-a: color-mix(in srgb, var(--gradient-start-power-on) 80%, white)', '--kt-rg-b: var(--gradient-end-power-on)']);
      out += rule(ERR, ['--kt-rg-a: var(--destructive)', '--kt-rg-b: color-mix(in srgb, var(--destructive) 60%, transparent)']);
      out += rule(C, ['position: relative', 'isolation: isolate', 'border-color: transparent !important', 'backdrop-filter: none !important',
        `background: ${fillOr('off', `radial-gradient(110% 80% at 50% 0%, ${cm('var(--foreground)', 9)}, transparent 70%), color-mix(in srgb, var(--card) 62%, var(--background))`)} !important`,
        `box-shadow: inset 0 0 0 ${w}px ${cm('var(--foreground)', 9)} !important`]);
      if (pw.fill !== 'app') out += rule(`${ON} > div`, [`background: ${bb(fillOf('on'))} !important`]);
      out += rule(`${B}::before`, ['content: ""', 'position: absolute', 'inset: 0', 'z-index: 1', 'border-radius: 50%', 'pointer-events: none', pw.size !== 100 && `zoom: ${pw.size / 100}`,
        `padding: ${w}px`, `background: ${light}`, ...ringMask, 'opacity: 0', 'transition: opacity 0.7s ease']);
      out += rule(`${C}::before`, ['content: ""', 'position: absolute', 'inset: -30px', 'z-index: -1', 'border-radius: 50%', 'pointer-events: none', `background: ${light}`,
        // Маска гасит свет в обе стороны от кольца: оборванный край размытия выглядел вторым кольцом
        '-webkit-mask: radial-gradient(closest-side, transparent 46%, #000 67%, rgba(0, 0, 0, 0.35) 78%, transparent)', 'mask: radial-gradient(closest-side, transparent 46%, #000 67%, rgba(0, 0, 0, 0.35) 78%, transparent)',
        'filter: blur(12px)', 'opacity: 0', 'transition: opacity 0.9s ease']);
      out += rule([`${ON}::before`, `${LOAD}::before`, `${ERR}::before`], ['opacity: 1']);
      if (!around) out += rule(`${C}::before`, ['display: none']);
      out += rule([`${ON} > div::before`, `${ERR} > div::before`], ['opacity: 0.6']);
      out += rule(`${LOAD} > div::before`, ['opacity: 0.35', `background: ${arc}`]);
      out += rule(`${LOAD}::before`, [`background: ${arc}`]);
      if (anim) {
        out += rule([`${ON}::before`, `${ON} > div::before`], [`animation: kt-spin ${run(9)} infinite`]);
        out += rule([`${LOAD}::before`, `${LOAD} > div::before`], [`animation: kt-spin ${run(1.1)} infinite`]);
      }
      break;
    }

    case 'glass': {
      // Стекло карточек из «Поверхностей»: непрозрачность, размытие, насыщенность, зерно, рамка, блик по кромке.
      // Отключено - нейтральное стекло, подключено - сквозь него снизу просвечивает цвет кнопки. Сверху мягкий
      // отсвет (сила - ползунком, 0 - без него)
      const k = pw.glassShine / 100;
      const shine = k > 0 ? `${bb(`radial-gradient(90% 55% at 50% 0%, rgba(255, 255, 255, ${Math.min(0.5, 0.2 * k).toFixed(2)}), transparent 72%)`)}, ` : '';
      const inner = `${bb('radial-gradient(95% 80% at 50% 108%, color-mix(in srgb, var(--gradient-start-power-on) 88%, white), color-mix(in srgb, var(--gradient-end-power-on) 62%, transparent) 46%, transparent 78%)')}, `;
      const body = (state: 'off' | 'on') => `${shine}${glass.grain}${pw.fill === 'app' ? `${state === 'on' ? inner : ''}${bb(glass.fill)}` : pw.fill === 'none' ? bb(glass.fill) : bb(fillOf(state))} !important`;
      const shadows = (on: boolean) => `box-shadow: ${[hl ? 'var(--kt-highlight)' : 'inset 0 1px 0 rgba(255, 255, 255, 0.22)',
        on && pw.fill === 'app' && 'inset 0 -12px 26px -10px color-mix(in srgb, var(--gradient-start-power-on) 60%, transparent)', !pwShadow && '0 16px 36px -8px rgba(0, 0, 0, 0.3)'].filter(Boolean).join(', ')} !important`;
      if (glass.layer) {
        out += rule(C, ['background: transparent !important', ...glassBorder(glass, pw), shadows(false),
          'backdrop-filter: none !important', 'position: relative', 'isolation: isolate']);
        out += rule(`${C}::before`, glassLayer(glass.layer, `calc(var(--kt-pw-r, 50%) - ${pw.ringWidth}px + ${glass.layer.pad}px)`, onLayer(body('off'))));
        out += rule(`${ON} > div::before`, [`background: ${onLayer(body('on'))}`]);
        out += rule(`${ON} > div`, [shadows(true)]);
        break;
      }
      out += rule(C, [`background: ${body('off')}`, ...glassBorder(glass, pw), shadows(false),
        `backdrop-filter: ${glass.filterPower} !important`, glass.rimOver && 'position: relative']);
      out += rule(`${ON} > div`, [`background: ${body('on')}`, shadows(true)]);
      if (glass.rimOver) out += rule(`${C}::before`, rimOverlay(glass.rimOver));
      break;
    }

    case 'eclipse': {
      // Чёрный диск закрывает светило. Отключено - узкий серп света по кромке, подключение - серп обходит диск,
      // подключено - вокруг раскрывается корона. Серп - внутренняя тень со сдвигом, корона - тени круга ::before
      // кнопки. В покое и при подключении к серверу ничего не движется
      out += rule(B, ['--kt-ec-a: color-mix(in srgb, var(--gradient-start-power-on) 45%, white)', '--kt-ec-b: var(--gradient-start-power-on)', '--kt-ec-c: var(--gradient-end-power-on)']);
      out += rule(ERR, ['--kt-ec-a: color-mix(in srgb, var(--destructive) 45%, white)', '--kt-ec-b: var(--destructive)', '--kt-ec-c: var(--destructive)']);
      out += rule(C, ['position: relative', 'border: 0 !important', 'backdrop-filter: none !important', 'background: radial-gradient(circle at 50% 42%, #101114, #050506 68%) !important', 'box-shadow: none !important']);
      out += rule(`${B}::before`, ['content: ""', 'position: absolute', 'inset: 1px', 'z-index: -1', 'border-radius: 50%', 'pointer-events: none', pw.size !== 100 && `zoom: ${pw.size / 100}`,
        `box-shadow: 0 0 1px 1.5px var(--kt-ec-a)${lit(', 0 0 10px 2px var(--kt-ec-b), 3px -4px 30px 6px color-mix(in srgb, var(--kt-ec-b) 62%, transparent), 6px -8px 84px 20px color-mix(in srgb, var(--kt-ec-c) 46%, transparent)', '')}`,
        'opacity: 0', 'transform: scale(0.94)', 'transition: opacity 0.9s ease, transform 1.2s cubic-bezier(0.2, 0.8, 0.2, 1)']);
      out += rule([`${ON}::before`, `${ERR}::before`], ['opacity: 1', 'transform: scale(1)']);
      out += rule(`${C}::before`, ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: 50%', 'pointer-events: none',
        'box-shadow: inset -2.5px 2.5px 1.5px -1px #fff, inset -7px 7px 14px -6px rgba(255, 255, 255, 0.55)', 'opacity: 0.6', 'transition: opacity 0.7s ease, box-shadow 0.7s ease']);
      out += rule([`${ON} > div::before`, `${LOAD} > div::before`, `${ERR} > div::before`], ['opacity: 1',
        'box-shadow: inset -3px 3px 2px -1px #fff, inset -9px 9px 18px -6px color-mix(in srgb, var(--kt-ec-b) 85%, transparent)']);
      if (anim) out += rule(`${LOAD} > div::before`, [`animation: kt-spin ${run(1.4)} infinite`]);
      break;
    }

    case 'aura': {
      // Живой шар света: размытые пятна цветов кнопки медленно перетекают внутри круга. Отключено - те же пятна
      // без цвета и движения. Пятна размыты один раз, дальше картинка только поворачивается
      const a = 'var(--gradient-start-power-on)', b = 'var(--gradient-end-power-on)';
      const spot = (x: number, y: number, r: number, c: string) => `radial-gradient(circle at ${x}% ${y}%, ${c}, color-mix(in srgb, ${c} 45%, transparent) ${Math.round(r * 0.5)}%, transparent ${r}%)`;
      out += rule(C, ['position: relative', 'overflow: hidden', 'isolation: isolate', 'border: 0 !important', 'backdrop-filter: none !important', `background: color-mix(in srgb, ${b} 62%, #06070a) !important`,
        'box-shadow: 0 12px 34px -10px rgba(0, 0, 0, 0.45) !important', 'filter: saturate(0.12) brightness(0.62)']);
      out += rule([`${ON} > div`, `${LOAD} > div`], ['filter: none', `box-shadow: ${lit(`0 10px 46px -8px color-mix(in srgb, ${b} 70%, transparent)`, '0 12px 34px -10px rgba(0, 0, 0, 0.45)')} !important`]);
      out += rule(`${ERR} > div`, ['filter: none', 'background: color-mix(in srgb, var(--destructive) 70%, #06070a) !important']);
      out += rule(`${C}::before`, ['content: ""', 'position: absolute', 'inset: -28%', 'z-index: -1', 'pointer-events: none',
        `background: ${[spot(33, 30, 34, `color-mix(in srgb, ${a} 45%, white)`), spot(70, 40, 38, a), spot(36, 72, 40, `color-mix(in srgb, ${b} 70%, var(--primary))`), spot(72, 74, 32, `color-mix(in srgb, ${b} 45%, #06070a)`)].join(', ')}`,
        'filter: blur(9px)', 'transition: opacity 0.8s ease']);
      out += rule(`${ERR} > div::before`, ['opacity: 0.15']);
      out += rule(`${C}::after`, ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: 50%', 'pointer-events: none',
        'box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 2px 10px rgba(255, 255, 255, 0.34), inset 0 -10px 24px rgba(0, 0, 0, 0.16)']);
      out += rule(I, ['z-index: 1']);
      if (anim) {
        out += rule(`${ON} > div::before`, [`animation: kt-spin ${run(16)} infinite`]);
        out += rule(`${LOAD} > div::before`, [`animation: kt-spin ${run(2.4)} infinite`]);
      }
      break;
    }

    case 'waves': {
      // Круги по воде: тонкие кольца вокруг диска, чем дальше, тем бледнее. Подключено - кольца светятся, и от
      // кнопки раз за разом уходит ещё одно
      // Диск меньше круга клиента: кольца умещаются между надписью и таймером и не ложатся на текст
      const disc = 49, rings = [59, 69, 80], size = 84;
      const line = (c: string, k: number[]) => rings.map((r, i) => `radial-gradient(circle, transparent ${r - 1.4}px, color-mix(in srgb, ${c} ${k[i]}%, transparent) ${r - 0.7}px ${r + 0.3}px, transparent ${r + 1}px)`).join(', ');
      out += rule(C, ['position: relative', `border: ${64 - disc}px solid transparent !important`, `background: ${fillOr('off', `color-mix(in srgb, var(--card) 70%, transparent)`)} !important`, 'background-clip: padding-box !important',
        'backdrop-filter: none !important', `box-shadow: inset 0 0 0 ${Math.max(1, pw.ringWidth / 2)}px ${cm('var(--foreground)', 18)} !important`]);
      out += rule(`${ON} > div`, [`background: ${fillOr('on', 'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--gradient-start-power-on) 88%, white), var(--gradient-end-power-on) 78%)')} !important`, 'background-clip: padding-box !important', 'box-shadow: none !important']);
      out += rule(`${ERR} > div`, ['box-shadow: inset 0 0 0 1.5px var(--destructive) !important']);
      out += rule(`${B}::before`, ['content: ""', 'position: absolute', 'left: 50%', 'top: 50%', `width: ${size * 2}px`, `height: ${size * 2}px`, `margin: ${-size}px 0 0 ${-size}px`, 'z-index: -1', 'pointer-events: none',
        pw.size !== 100 && `scale: ${pw.size / 100}`, `background: ${line('var(--foreground)', [16, 10, 5])}`, 'transition: opacity 0.6s ease']);
      out += rule([`${ON}::before`, `${LOAD}::before`], [`background: ${line('var(--gradient-start-power-on)', [72, 40, 18])}${lit(`, radial-gradient(circle, color-mix(in srgb, var(--gradient-start-power-on) 34%, transparent) ${disc - 6}px, transparent ${size}px)`, '')}`]);
      out += rule(`${ERR}::before`, [`background: ${line('var(--destructive)', [60, 36, 16])}`]);
      out += rule(`${C}::after`, ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: 50%', 'pointer-events: none', 'border: 1px solid var(--gradient-start-power-on)', 'opacity: 0']);
      if (anim) {
        out += rule(`${ON} > div::after`, [`animation: kt-pw-wave ${run(3.8, [0.2, 0.6, 0.35, 1])} infinite`]);
        out += rule(`${LOAD} > div::after`, [`animation: kt-pw-wave ${run(1.4, 'ease-out')} infinite`]);
      }
      break;
    }

    case 'sphere': {
      const r = Math.round(60 * pw.size) / 100;
      let css = particleSphere.replace('--r: 60px;', `--r: ${r}px;`).replace('--dot: 1.5px;', `--dot: ${pw.sphereDot}px;`);
      if (!anim) css += rule('html:is(.dark, :not(.dark)) [data-guide="home-power-toggle"]:has(> div[class*="border-stroke-power-on"])::before', ['animation: none !important']);
      out += rule(B, ['--koala-spring: var(--kt-spring)']) + css;
      break;
    }

    case 'globe': {
      // Круг становится телом шара (лёгкое свечение края), сетку рисует круг::before через SVG-маску.
      // Выключено - неподвижный кадр, подключение и подключено - анимация вращения (см. sphere.ts)
      const base = 30;
      const still = sphereImage(false, base);
      const moving = anim && sphereImage(true, Math.round((base / Math.max(0.2, pw.speed)) * 10) / 10);
      out += rule(B, ['--kt-sp-a: var(--gradient-start-power-off)', '--kt-sp-b: var(--gradient-end-power-off)']);
      out += rule([ON, LOAD], ['--kt-sp-a: var(--gradient-start-power-on)', '--kt-sp-b: var(--gradient-end-power-on)']);
      out += rule(ERR, ['--kt-sp-a: var(--destructive)', '--kt-sp-b: color-mix(in srgb, var(--destructive) 60%, white)']);
      // Тело шара. closest-side и no-repeat обязательны: иначе картинка фона повторяется под прозрачной
      // рамкой круга, и сверху, снизу и по бокам торчат кусочки светлого края
      const body = (c: number, m: number, e: number) => `radial-gradient(circle closest-side, color-mix(in srgb, var(--kt-sp-b) ${c}%, transparent) 0 57%, color-mix(in srgb, var(--kt-sp-a) ${m}%, transparent) 88%, color-mix(in srgb, var(--kt-sp-a) ${e}%, transparent) 97%, transparent 100%) no-repeat !important`;
      out += rule(C, ['position: relative', 'border-color: transparent !important', 'backdrop-filter: none !important', 'box-shadow: none !important',
        `background: ${body(12, 6, 13)}`]);
      out += rule(ICONS, ['visibility: hidden']);
      // Картинка - в переменной: в mask и -webkit-mask она длинная (десятки КБ), без переменной её пришлось бы писать дважды
      out += rule(`${C}::before`, ['content: ""', 'position: absolute', 'inset: -2px', 'pointer-events: none',
        'background: linear-gradient(150deg, color-mix(in srgb, var(--kt-sp-a) 70%, white), var(--kt-sp-b))',
        `--kt-sp-img: ${still}`,
        '-webkit-mask: var(--kt-sp-img) center / 100% 100% no-repeat', 'mask: var(--kt-sp-img) center / 100% 100% no-repeat',
        'opacity: 0.65', 'transition: opacity 0.6s ease']);
      // В светлой схеме начало градиента кнопки обычно бледное, и с примесью белого линии сливаются с фоном -
      // рисуем от тёмного конца
      for (const { sel } of bakeScopes(cfg).filter((x) => x.scheme === 'light')) {
        out += rule(scoped(sel, `${C}::before`), ['background: linear-gradient(150deg, color-mix(in srgb, var(--kt-sp-a) 35%, var(--kt-sp-b)), color-mix(in srgb, var(--kt-sp-b) 70%, black))']);
      }
      out += rule([`${ON} > div::before`, `${LOAD} > div::before`], [anim && `--kt-sp-img: ${moving}`, 'opacity: 1']);
      if (anim) out += rule(`${LOAD} > div::before`, [`animation: kt-sp-load ${run(0.9, 'ease-in-out')} infinite alternate`]);
      out += rule(`${ON} > div`, [`background: ${body(20, 9, 20)}`]);
      break;
    }

    case 'caustic':
      // Сам круг только держит тень, всё остальное рисует блок значка на весь круг
      out += rule(C, ['position: relative', 'border: 0 !important', 'background: transparent !important', 'backdrop-filter: none !important', 'box-shadow: 0 14px 30px rgba(0, 0, 0, 0.4) !important']);
      out += rule(I, ['width: 100% !important', 'height: 100% !important']);
      orbLook(8.5, 1, 48, 1);
      out += rule(`${I} > img:nth-of-type(3)`, ['inset: 26% !important', 'width: 48% !important', 'height: 48% !important']);
      break;

    case 'pearl': {
      // Перламутр: пастельный перелив, который медленно вращается под матовой плёнкой. Отключено - тусклый и стоит
      out += rule(C, ['position: relative', 'isolation: isolate', 'overflow: hidden', 'border: 0 !important', 'backdrop-filter: none !important', 'background: #e9e6ef !important',
        'filter: saturate(0.3) brightness(0.86)', 'box-shadow: 0 12px 30px -10px rgba(70, 60, 110, 0.4) !important', 'transition: filter 0.8s ease, box-shadow 0.8s ease !important']);
      out += rule(`${C}::before`, ['content: ""', 'position: absolute', 'inset: -22%', 'z-index: -1', 'border-radius: 50%', 'filter: blur(9px)',
        'background: conic-gradient(from 40deg, #ffd3ea, #cfdcff 17%, #c5fbf0 33%, #fff6cf 48%, #ffc9d8 62%, #d9c8ff 80%, #ffd3ea)']);
      out += rule(`${C}::after`, ['content: ""', 'position: absolute', 'inset: 0', 'z-index: -1', 'border-radius: 50%', 'background: radial-gradient(58% 42% at 36% 20%, rgba(255, 255, 255, 0.95), transparent), radial-gradient(circle, rgba(255, 255, 255, 0.55), transparent 68%)',
        'box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.85), inset 0 -12px 22px -6px rgba(120, 90, 190, 0.35), inset 0 8px 16px rgba(255, 255, 255, 0.6)']);
      out += rule([`${ON} > div`, `${LOAD} > div`], ['filter: saturate(1.35)']);
      if (around) out += rule(`${ON} > div`, ['box-shadow: 0 0 46px -4px rgba(214, 190, 255, 0.75), 0 12px 30px -12px rgba(110, 90, 190, 0.6) !important']);
      if (anim) {
        out += rule([`${ON} > div::before`, `${LOAD} > div::before`], [`animation: kt-spin ${run(9)} infinite`]);
        out += rule(`${LOAD} > div::before`, [runDecl(2)]);
      }
      out += rule(`${ERR} > div`, ['filter: none']);
      out += rule(`${ERR} > div::before`, ['background: var(--destructive)', 'opacity: 0.75']);
      break;
    }

    case 'toggle': {
      const glassy = pw.toggleLook !== 'classic';
      // Вертикальный тумблер - та же дорожка, повёрнутая стоймя: «подключено» вверху, ручка ходит по вертикали
      const vert = pw.toggleVertical;
      const { long, short, travel } = toggleTrack(pw);
      // Рамка съедает дорожку изнутри: ручка уменьшается вместе с ней, а её центр остаётся в центре полукруга.
      // Рисунок внутри дорожки отсчитывается от внутреннего края рамки, поэтому из отступов она вычитается
      const w = pw.ringWidth;
      const knob = Math.min(pw.toggleLook === 'classic' ? 60 : pw.knobSize, short - 2 * w - 8);
      const size = [`width: ${vert ? short : long}px !important`, `height: ${vert ? long : short}px !important`];
      /** Сдвиг ручки к концу «подключено» на d px: вправо, у вертикального - вверх */
      const shift = (d: number) => `${vert ? 'translateY' : 'translateX'}(${d ? `${vert ? -d : d}px` : 0})`;
      if (glassy) {
        // Дорожка - стекло карточек из «Поверхностей» (заливка, зерно, размытие, цвет рамки), толщина
        // рамки - своя. Ручка - светящийся шар цвета кнопки; свечение растекается по стеклу
        out += rule(B, ['--kt-tg-a: var(--gradient-start-power-off)', '--kt-tg-b: var(--gradient-end-power-off)']);
        out += rule([ON, LOAD], ['--kt-tg-a: var(--gradient-start-power-on)', '--kt-tg-b: var(--gradient-end-power-on)']);
        out += rule(ERR, ['--kt-tg-a: var(--destructive)', '--kt-tg-b: color-mix(in srgb, var(--destructive) 70%, black)']);
        out += rule(C, [...size, 'border-radius: 999px !important', 'justify-content: center !important', 'overflow: hidden',
          `background: ${glass.layer ? 'transparent' : `${glass.grain}${glass.fill}`} !important`,
          ...glassBorder(glass, pw), `backdrop-filter: ${glass.layer ? 'none' : glass.filterPower} !important`,
          'position: relative', glass.layer && 'isolation: isolate',
          // Блики - только «Блики по кромке» карточек (сверху и снизу); своя тень - если не включена тень из «Теней»
          `box-shadow: ${[hl && 'var(--kt-highlight)', 'inset 0 -8px 16px rgba(0, 0, 0, 0.1)', !pwShadow && '0 10px 24px rgba(0, 0, 0, 0.18)'].filter(Boolean).join(', ')} !important`]);
        if (glass.layer) out += rule(`${C}::before`, glassLayer(glass.layer, '999px', onLayer(`${glass.grain}${glass.fill} padding-box`)));
        if (glass.rimOver) out += rule(`${C}::before`, rimOverlay(glass.rimOver));
        if (pw.toggleLook === 'orb') {
          // Ручка - маленький «Шар света». Лента на ней толще, чем на большом шаре: при 58 px ядро иначе теряется
          out += rule(I, [`width: ${knob}px !important`, `height: ${knob}px !important`, 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4)',
            `transform: ${shift(-travel)}`, 'transition: transform 0.55s cubic-bezier(0.34, 1.45, 0.64, 1)']);
          orbLook(10, 1.08, 24, 1.1);
          // След за ручкой: тонкая линия вдоль оси дорожки, заканчивается у центра ручки во включённом положении.
          // Середина следа - в 66 px от конца «отключено», поперёк оси холодная сторона и тёплая
          if (pw.orbTrail > 0) {
            const k = pw.orbTrail / 100;
            const at = (across: string) => vert ? `${across} calc(100% - ${66 - w}px)` : `${66 - w}px ${across}`;
            const ell = (along: number, across: number) => vert ? `${across}px ${along}px` : `${along}px ${across}px`;
            const side = (c: string, sign: string) => `radial-gradient(ellipse ${ell(52, 5)} at ${at(`calc(50% ${sign} 3px)`)}, color-mix(in srgb, ${c} 70%, transparent), transparent)`;
            out += rule(`${C}::after`, ['content: ""', 'position: absolute', 'inset: 0', 'pointer-events: none', 'opacity: 0', 'transition: opacity 0.9s ease',
              `background: radial-gradient(ellipse ${ell(56, 1.5)} at ${at('50%')}, #fff, transparent), ${side(orbA, '-')}, ${side(orbB, '+')}`]);
            out += rule(`${ON} > div::after`, [`opacity: ${k}`]);
            out += rule(`${LOAD} > div::after`, [`opacity: ${Math.round(k * 50) / 100}`]);
          }
        } else if (pw.toggleLook === 'filament') {
          // «Неоновая нить»: вдоль дорожки тонкая нить, вместо ручки бусина. Отключено - нить тусклая, при подключении
          // светится половина до бусины, подключено - вся, с белым ядром и свечением цвета кнопки. Постоянной анимации
          // нет: всё меняется переходами между состояниями
          const dim = 'color-mix(in srgb, var(--foreground) 14%, transparent)';
          const along = vert ? 'to top' : 'to right';
          const line = vert ? ['left: 50%', `top: ${34 - w}px`, `bottom: ${34 - w}px`, 'width: 4px', 'margin-left: -2px'] : ['top: 50%', `left: ${34 - w}px`, `right: ${34 - w}px`, 'height: 4px', 'margin-top: -2px'];
          out += rule(`${C}::after`, ['content: ""', 'position: absolute', ...line, 'border-radius: 2px', 'pointer-events: none',
            `background: ${dim}`, 'transition: background 0.6s ease, box-shadow 0.6s ease']);
          out += rule(`${LOAD} > div::after`, [`background: linear-gradient(${along}, var(--kt-tg-a) 0 50%, ${dim} 50%)`]);
          out += rule(`${ON} > div::after`, [`background: linear-gradient(${along}, var(--kt-tg-a), #fff 45% 55%, var(--kt-tg-b))`,
            'box-shadow: 0 0 6px 1px color-mix(in srgb, var(--kt-tg-a) 90%, transparent), 0 0 20px 5px color-mix(in srgb, var(--kt-tg-b) 50%, transparent), 0 0 40px 10px color-mix(in srgb, var(--kt-tg-b) 22%, transparent)']);
          out += rule(`${ERR} > div::after`, ['background: var(--destructive)', 'box-shadow: 0 0 8px 1px color-mix(in srgb, var(--destructive) 70%, transparent)']);
          out += rule(I, ['width: 12px !important', 'height: 12px !important', 'border-radius: 50%', 'background: color-mix(in srgb, var(--foreground) 25%, transparent)',
            `transform: ${shift(-travel)}`, 'transition: transform 0.7s cubic-bezier(0.34, 1.3, 0.64, 1), background 0.5s ease, box-shadow 0.5s ease']);
          out += rule(`${ON} > div > div`, ['background: #fff', 'box-shadow: 0 0 8px 2px var(--kt-tg-a), 0 0 18px 6px color-mix(in srgb, var(--kt-tg-b) 60%, transparent)']);
          out += rule(`${ERR} > div > div`, ['background: var(--destructive)', 'box-shadow: 0 0 10px 2px color-mix(in srgb, var(--destructive) 60%, transparent)']);
          // На бусине значки не помещаются: ошибку показывает красная нить
          out += rule(`${I} > :is(img, svg)`, ['visibility: hidden']);
        } else {
          // Ручка: светлое пятно внутри (knobShine), свечение вокруг (knobGlow), диаметр и непрозрачность. Ход
          // ручки от диаметра не зависит: при любом её центр стоит в центре полукруга дорожки
          const shine = pw.knobShine / 100, halo = pw.knobGlow / 100;
          const knobMix = (c: string) => pw.knobOpacity >= 100 ? c : `color-mix(in srgb, ${c} ${pw.knobOpacity}%, transparent)`;
          const tint = shine > 0 ? `color-mix(in srgb, var(--kt-tg-a) ${Math.round(100 - 55 * shine)}%, white)` : 'var(--kt-tg-a)';
          out += rule(I, [`width: ${knob}px !important`, `height: ${knob}px !important`, 'border-radius: 50%',
            `background: radial-gradient(circle at 50% 42%, ${knobMix(tint)}, ${knobMix('var(--kt-tg-a)')} 55%, ${knobMix('var(--kt-tg-b)')})`,
            // Без свечения остаются блик сверху и обычная тень, как у классической ручки
            `box-shadow: ${[shine > 0 && `inset 0 1px 2px rgba(255, 255, 255, ${Math.round(60 * shine) / 100})`, !pw.toggleGlow ? '0 4px 12px rgba(0, 0, 0, 0.3)'
              : halo > 0 ? `0 0 ${Math.round(16 * halo)}px ${Math.round(4 * halo)}px color-mix(in srgb, var(--kt-tg-a) ${Math.round(70 * halo)}%, transparent), 0 0 ${Math.round(46 * halo)}px ${Math.round(16 * halo)}px color-mix(in srgb, var(--kt-tg-b) ${Math.round(40 * halo)}%, transparent)`
              : false].filter(Boolean).join(', ') || 'none'}`,
            `transform: ${shift(-travel)}`, 'transition: transform 0.55s cubic-bezier(0.34, 1.45, 0.64, 1)']);
        }
      } else {
        // Обычный переключатель: отключено - нейтральная дорожка, подключено - цвета кнопки. Ручка белая.
        // Дорожка залита вместе с рамкой (border-box): по умолчанию градиент кончается у её внутреннего края и под
        // рамкой начинается заново, полоской другого цвета. Рамка без своего цвета - светлая кромка поверх заливки
        const edge = (own: string, c: string) => `border-color: ${rc ? own : c} !important`;
        out += rule(C, [...size, 'border-radius: 999px !important', 'justify-content: center !important', edge('var(--stroke-power-off)', cm('var(--foreground)', 12)), 'backdrop-filter: none !important',
          `background: ${bb(`linear-gradient(${cm('var(--foreground)', 13)}, ${cm('var(--foreground)', 13)})`)} !important`, 'box-shadow: none !important']);
        out += rule(`${ON} > div`, [`background: ${bb('linear-gradient(100deg, var(--gradient-end-power-on), var(--gradient-start-power-on))')} !important`, edge('var(--stroke-power-on)', 'rgba(255, 255, 255, 0.38)'),
          `box-shadow: ${lit('0 10px 34px -10px color-mix(in srgb, var(--gradient-end-power-on) 75%, transparent)')} !important`]);
        out += rule(`${ERR} > div`, [`background: ${bb('linear-gradient(color-mix(in srgb, var(--destructive) 45%, transparent), color-mix(in srgb, var(--destructive) 45%, transparent))')} !important`]);
        out += rule(I, [`width: ${knob}px !important`, `height: ${knob}px !important`, 'border-radius: 50%', 'background: #fff',
          'box-shadow: 0 6px 16px -2px rgba(0, 0, 0, 0.3), 0 1px 3px rgba(0, 0, 0, 0.16)',
          `transform: ${shift(-travel)}`, 'transition: transform 0.55s cubic-bezier(0.34, 1.45, 0.64, 1)']);
      }
      out += rule(`${ON} > div > div`, [`transform: ${shift(travel)}`]);
      out += rule(`${LOAD} > div > div`, [`transform: ${shift(0)}`]);
      out += rule(ICONS, ['inset: 8% !important', 'width: 84% !important', 'height: 84% !important']);
      out += rule(`${I} > svg`, ['inset: 26% !important', 'width: 48% !important', 'height: 48% !important']);
      // Без значка на ручке остаются только спиннер подключения и знак ошибки
      if (!pw.toggleIcon) out += rule([`${I} > img:nth-of-type(1)`, `${I} > img:nth-of-type(2)`], ['visibility: hidden']);
      for (const { scheme, sel } of bakeScopes(cfg)) {
        const p = cfg.palette[scheme];
        out += rule(scoped(sel, `${I} > img:nth-of-type(1)`), [`content: ${FINE_ICONS.pause(glassy ? '#ffffff' : '#17181c')}`]);
        out += rule(scoped(sel, `${I} > img:nth-of-type(2)`), [`content: ${FINE_ICONS.power(glassy ? '#ffffff' : '#7b7e87')}`]);
        out += rule(scoped(sel, `${I} > img:nth-of-type(3)`), [`content: ${FINE_ICONS.alert(glassy ? '#ffffff' : p.destructive)}`]);
        out += rule(scoped(sel, `${I} > svg`), [`color: ${glassy ? '#ffffff' : '#7b7e87'} !important`]);
      }
      break;
    }
  }

  if (POWER_SCENES.includes(st)) out += sceneRules(cfg, { rule, run, anim });

  // Стекло рядом с анимированной кнопкой. Chromium перерисовывает за кадр один прямоугольник вокруг
  // всего, что изменилось. Если кнопка движется, а курсор в это время подсвечивает что-то ещё (пункт
  // меню, карточку), прямоугольник растягивается между ними и режет стекло (backdrop-filter) поперёк:
  // перерисованная часть получается светлее, на краю остаётся полоса. Пока кнопка движется, почти
  // невидимый слой на всё окно меняется в те же кадры, что и она, - кадр перерисовывается целиком, и
  // стекло считается заново. Слой прозрачен для мыши и не затемняет окно заметно (0,2-0,4%)
  const moving = movingWhen(pw);
  if (moving) out += rule(`${moving}::after`, ['content: ""', 'position: fixed', 'inset: 0', 'z-index: 2147483647', 'pointer-events: none',
    // Отдельный слой (will-change): иначе смена прозрачности заставит заново растрировать всё окно.
    // Шаги - по общей сетке кадров (frames.ts), у «Звёздного шара» своя: 20 кадров/с (particle-sphere.css)
    'background: #000', 'opacity: 0.002', 'will-change: opacity', `animation: kt-redraw 1s steps(${st === 'sphere' ? 20 : FPS}) infinite alternate`]);
  return out;
}

export function powerKeyframes(cfg: ThemeConfig): Record<string, string> {
  const pw = cfg.power;
  const kf: Record<string, string> = sceneKeyframes(pw);
  if (pw.glow > 0 && pw.glowAround && pw.glowPulse) kf['pw-glow'] = 'from { transform: translate(-50%, -50%) scale(0.9); } to { transform: translate(-50%, -50%) scale(1.1); }';
  if (pw.idle === 'float') kf['pw-float'] = '0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); }';
  if (pw.idle === 'breathe') kf['pw-breathe-c'] = '0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); }';
  if (['ring', 'eclipse', 'aura', 'pearl'].includes(pw.style)) kf.spin = 'to { transform: rotate(360deg); }';
  if (pw.style === 'waves') kf['pw-wave'] = 'from { opacity: 0.75; transform: scale(1); } to { opacity: 0; transform: scale(1.72); }';
  if (pw.style === 'globe') kf['sp-load'] = 'from { opacity: 0.55; } to { opacity: 1; }';
  // Сжатие по косинусу, как у вращения: у плоского положения лента быстрее всего и тускнеет, иначе она на миг
  // становится тонкой резкой линией. Кривая разбита на отрезки, потому что steps() её не сохраняет: шаги на отрезке равные
  if (pw.style === 'caustic' || orbToggle(pw)) kf['orb-twist'] = Array.from({ length: ORB_PARTS + 1 }, (_, i) => {
    const y = Math.cos((Math.PI * i) / ORB_PARTS);
    return `${Math.round((i / ORB_PARTS) * 10000) / 100}% { transform: scaleY(${Math.round(y * 1000) / 1000}); opacity: ${Math.round((0.35 + 0.65 * Math.abs(y)) * 1000) / 1000}; }`;
  }).join(' ');
  if (movingWhen(pw)) kf.redraw = 'to { opacity: 0.004; }';
  return kf;
}
