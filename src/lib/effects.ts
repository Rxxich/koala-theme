// Эффекты нажатия и раздел "Эффекты".
//
// Эффект нажатия работает без JS: пока кнопка мыши зажата (:active), слой эффекта мгновенно
// сжимается в исходное состояние (transition: none). Когда кнопку отпускают, переход возвращает
// его в покой - и в этот момент видна волна, вспышка или блик. Радиус волны - анимируемая
// CSS-переменная (@property), поэтому градиент растёт плавно.

import { pace } from './frames';
import { cardBeforeTaken } from './shadows';
import type { ThemeConfig } from './types';

type Decl = string | false | null | undefined | 0;
type RuleFn = (selector: string | string[], decls: Decl[]) => string;

const P = ':root';
export const PROXY_SEL = '[data-slot="card"].cursor-pointer.overflow-hidden:not(.isolate)';
/**
 * Панель меню трея (TrayMenuApp.tsx, «Расширенное меню в трее»). С 1.6.0 клиент вставляет тему и в это окно.
 * У него своя обёртка с картой вместо [data-slot="sidebar-wrapper"]: фон, карта и стекло темы дописаны и ей
 */
export const TRAY = 'div.bg-app-bg.isolate';
/** Строка сервера в меню трея: две кнопки рядом - выбора и проверки задержки. С 1.7 - text-[13px], до 1.7 - text-xs */
const TRAY_ROW = `${P} ${TRAY} div.flex.overflow-hidden.rounded-lg.border:is(.text-xs, [class*="text-[13px]"])`;
const SELECTED = `${P} [data-slot="card"][class*="border-primary/"]`;
const POWER_ON = '[data-guide="home-power-toggle"] > div[class*="border-stroke-power-on"]';

export function clickRules(cfg: ThemeConfig, rule: RuleFn): { css: string; props: string[] } {
  const m = cfg.motion;
  if (m.click === 'none') return { css: '', props: [] };
  const targets = [
    m.clickProxies && PROXY_SEL,
    m.clickGroups && '[data-slot="card"].cursor-pointer.isolate',
    m.clickProfiles && 'div.rounded-2xl[aria-busy]',
    m.clickButtons && '[data-slot="button"]',
    m.clickNav && '[data-slot="sidebar-menu-button"]'
  ].filter(Boolean) as string[];
  if (!targets.length) return { css: '', props: [] };
  const T = `${P} :is(${targets.join(', ')})`;
  const color = m.clickColor === 'power' ? 'var(--gradient-start-power-on)' : m.clickColor === 'foreground' ? 'var(--foreground)' : m.clickColor === 'custom' ? m.clickCustom : 'var(--primary)';
  const c = (k = 1) => `color-mix(in srgb, ${color} ${Math.round(Math.min(100, m.clickOpacity * k))}%, transparent)`;
  const d = `${m.clickDuration}ms`;
  const sz = m.clickSize;
  const press = `${T}:active:not(:has(button:active))::after`;
  const ease = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  const ring = (r: string) => `radial-gradient(circle farthest-corner at 50% 50%, transparent calc(${r} - ${sz}px), ${c()} calc(${r} - 3px), transparent ${r})`;
  let css = rule(T, ['position: relative', 'overflow: hidden']);
  const base = ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: inherit', 'pointer-events: none', 'z-index: 1'];
  const props = ['--kt-rip'];

  switch (m.click) {
    case 'wave':
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-rip: 115%', `background: ${ring('var(--kt-rip)')}`, `transition: --kt-rip ${d} ${ease}, opacity ${d} linear`]);
      css += rule(press, ['--kt-rip: 0%', 'opacity: 1', 'transition: none']);
      break;
    case 'ripple':
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-rip: 115%', `background: radial-gradient(circle farthest-corner at 50% 50%, ${c()} 0 calc(var(--kt-rip) - 26%), ${c(0.5)} calc(var(--kt-rip) - 9%), transparent var(--kt-rip))`, `transition: --kt-rip ${d} ${ease}, opacity ${d} ease-in`]);
      css += rule(press, ['--kt-rip: 0%', 'opacity: 1', 'transition: none']);
      break;
    case 'glow':
      css += rule(`${T}::after`, [...base, 'opacity: 0', `box-shadow: inset 0 0 ${sz * 1.6}px ${c(1.3)}, inset 0 0 0 1.5px ${c(1.6)}`, `transition: opacity ${d} ease-out`]);
      css += rule(press, ['opacity: 1', 'transition: none']);
      props.length = 0;
      break;
    case 'shine':
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-shine: 170%',
        `background: linear-gradient(105deg, transparent calc(var(--kt-shine) - ${sz + 12}%), ${c(1.4)} var(--kt-shine), transparent calc(var(--kt-shine) + ${sz + 12}%))`,
        `transition: --kt-shine ${d} ${ease}, opacity 0s linear ${d}`]);
      css += rule(press, ['--kt-shine: -70%', 'opacity: 1', 'transition: none']);
      props.splice(0, 1, '--kt-shine');
      break;
    case 'double': {
      // Две волны подряд: вторая отстаёт на треть пути. Радиус растёт дальше края, чтобы и она дошла до него
      const far = 'calc(var(--kt-rip) - 34%)', near = (r: string, k: number) => `transparent calc(${r} - ${sz}px), ${c(k)} calc(${r} - 3px), transparent ${r}`;
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-rip: 150%', `background: radial-gradient(circle farthest-corner at 50% 50%, ${near('var(--kt-rip)', 1)}), radial-gradient(circle farthest-corner at 50% 50%, ${near(far, 0.7)})`, `transition: --kt-rip ${d} ${ease}, opacity ${d} ease-in`]);
      css += rule(press, ['--kt-rip: 0%', 'opacity: 1', 'transition: none']);
      break;
    }
    case 'fill':
      // Цвет заливает карточку слева направо и тает
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-shine: 150%', `background: linear-gradient(100deg, ${c(0.75)} calc(var(--kt-shine) - 55%), transparent var(--kt-shine))`, `transition: --kt-shine ${d} ${ease}, opacity ${d} cubic-bezier(0.3, 0, 0.6, 1)`]);
      css += rule(press, ['--kt-shine: 0%', 'opacity: 1', 'transition: none']);
      props.splice(0, 1, '--kt-shine');
      break;
    case 'orbit': {
      // Свет один раз обегает рамку. Слой виден только у края: середину вырезает маска
      const w = Math.max(1, Math.round(sz / 7));
      css += rule(`${T}::after`, [...base, 'opacity: 0', '--kt-rip: 130%', `padding: ${w}px`, `background: conic-gradient(from -30deg, transparent calc(var(--kt-rip) - 38%), ${c(2.2)} var(--kt-rip), transparent calc(var(--kt-rip) + 1%))`,
        '-webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)', 'mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)', `transition: --kt-rip ${d} cubic-bezier(0.35, 0, 0.3, 1), opacity 0s linear ${d}`]);
      css += rule(press, ['--kt-rip: 0%', 'opacity: 1', 'transition: none']);
      break;
    }
    case 'echo': {
      // Эхо: кольцо расходится наружу от рамки. Рисуется контуром самого элемента - его не обрезает
      // overflow: hidden. Переход дописан к "all", чтобы не потерять переходы клиента
      const w = Math.max(1, Math.round(sz / 6));
      css += rule(T, [`outline: ${w}px solid transparent`, `outline-offset: ${sz}px`,
        `transition: all var(--kt-dur) var(--kt-ease-fade), outline-offset ${d} ${ease}, outline-color ${d} linear !important`]);
      css += rule(`${T}:active:not(:has(button:active))`, [`outline-color: ${c(2)}`, 'outline-offset: 0px', 'transition-duration: 0s !important']);
      props.length = 0;
      break;
    }
  }
  return { css, props };
}

/**
 * Подсветка по пингу в меню трея. Строка ниже карточки главного окна (около 30px): точка
 * стоит слева посередине и отодвигает название. Подсветка - под текстом: isolation даёт строке свой слой,
 * и z-index: -1 кладёт её поверх фона строки (у выбранной он свой), но под кнопками. Во время проверки
 * клиент ставит вместо задержки значок загрузки - подсветка гаснет до ответа
 */
function trayPingRules(f: ThemeConfig['fun'], rule: RuleFn, delay: string, digits: string): string {
  const row = `${TRAY_ROW}:has(${delay})`;
  const btn = `${TRAY_ROW} > button:last-child`;
  const base = ['content: ""', 'position: absolute', 'pointer-events: none', 'z-index: -1', 'transition: background 0.4s ease, box-shadow 0.4s ease'];
  const inPlace = f.ping === 'dot' && f.pingDotInPlace;
  const d = f.pingDotSize;
  let css = inPlace ? '' : rule(row, ['position: relative', 'isolation: isolate']);
  // Полоска - не у края: при скруглении больше половины высоты строка почти круглая с торцов, и угол срезал её в серп
  if (f.ping === 'bar') css += rule(`${row}::after`, [...base, 'left: 4px', 'top: 22%', 'bottom: 22%', 'width: 3px', 'border-radius: 3px', 'background: var(--kt-ping)', 'box-shadow: 0 0 6px var(--kt-ping)']);
  if (f.ping === 'tint') css += rule(`${row}::after`, [...base, 'inset: 0', 'border-radius: inherit', 'background: linear-gradient(90deg, color-mix(in srgb, var(--kt-ping) 16%, transparent), transparent 65%)']);
  if (f.ping === 'dot' && !inPlace) {
    css += rule(`${row}::after`, [...base, 'left: 7px', `top: calc(50% - ${d / 2}px)`, `width: ${d}px`, `height: ${d}px`, 'border-radius: 50%', 'background: var(--kt-ping)', `box-shadow: 0 0 ${d}px var(--kt-ping)`]);
    css += rule(`${row} > button:first-child`, [`padding-left: ${d + 14}px`]);
  }
  // На месте пинга - только у числа: точку вида «Точка» клиент рисует сам, пустой ободок у таймаута тоже
  if (inPlace) {
    const num = `${btn} > ${digits}.tabular-nums`;
    css += rule(num, ['position: relative', 'display: block', `width: ${d}px`, `height: ${d}px`, 'font-size: 0 !important']);
    css += rule(`${num}::before`, ['content: ""', 'position: absolute', 'inset: 0', 'border-radius: 50%', 'background: currentColor', `box-shadow: 0 0 ${d}px currentColor`]);
    if (!f.pingHideHover) {
      css += rule(`${btn}:hover > ${digits}.tabular-nums`, ['width: auto', 'height: auto', 'font-size: inherit !important']);
      css += rule(`${btn}:hover > ${digits}.tabular-nums::before`, ['display: none']);
    }
  }
  if (f.pingHide && !inPlace) {
    css += rule(`${btn} > ${digits}`, ['opacity: 0', 'transition: opacity 0.2s ease']);
    if (!f.pingHideHover) css += rule(`${btn}:hover > ${digits}`, ['opacity: 1']);
    // Цифр нет совсем - без плашки наведения (hover:bg-foreground/5) на пустом месте
    else css += rule(`${btn}:has(> ${digits}):hover`, ['background: transparent']);
  }
  return css;
}

export function funRules(cfg: ThemeConfig, rule: RuleFn): { css: string; keyframes: Record<string, string>; props: string[] } {
  const f = cfg.fun;
  const kf: Record<string, string> = {};
  const props: string[] = [];
  let css = '';
  const PX = `${P} ${PROXY_SEL}`;

  if (f.ping !== 'none') {
    // Цвет пинга клиент задаёт классом в кнопке проверки (proxy-item.tsx → delayColorClass):
    // text-success - до 500 мс, text-warning - 500 мс и больше, text-destructive - таймаут
    const DIGITS = 'span:is(.text-success, .text-warning, .text-destructive)';
    const DELAY = `[data-slot="button"] ${DIGITS}`;
    // В меню трея тот же класс - у числа или точки (вид задержки «Точка») во второй кнопке строки
    const T_DELAY = `> button:last-child ${DIGITS}`;
    for (const c of ['success', 'warning', 'destructive']) {
      css += rule([`${PX}:has([data-slot="button"] .text-${c})`, `${TRAY_ROW}:has(> button:last-child .text-${c})`], [`--kt-ping: var(--${c})`]);
    }
    // ::before карточки занят, если кромка жидкого стекла отражает то, что вокруг или на карточке, - тогда
    // подсветка у содержимого карточки. Оно занимает всю карточку, а скругление срезает сама карточка (overflow-hidden)
    const content = `${PX}:has(${DELAY}) > [data-slot="card-content"]`;
    const layer = cardBeforeTaken(cfg.surfaces);
    const sel = layer ? `${content}::after` : `${PX}:has(${DELAY})::before`;
    if (layer && f.ping !== 'bar') css += rule(content, ['position: relative']);
    const base = ['content: ""', 'position: absolute', 'pointer-events: none', 'z-index: 0', 'transition: background 0.4s ease, box-shadow 0.4s ease'];
    // Полоска стоит на долях высоты, поэтому она - у содержимого карточки: «Подъём» вытягивает саму
    // карточку на 2px вниз, и полоска от неё поднималась не вместе с текстом, а сжималась.
    // --kt-frame - толщина контура-рамки у выбранного сервера (generator.ts): полоска встаёт внутрь него
    if (f.ping === 'bar') {
      css += rule(content, ['position: relative']);
      css += rule(`${content}::after`, [...base, 'left: var(--kt-frame, 0px)', 'top: 22%', 'bottom: 22%', 'width: 3px', 'border-radius: 0 3px 3px 0', 'background: var(--kt-ping)', 'box-shadow: 0 0 8px var(--kt-ping)']);
    }
    // Точка. На месте пинга цифры гасит font-size: 0, точка - ::before самого числа, цвет - его
    // (text-success...). Во время проверки число скрыто (invisible) вместе с точкой, крутится значок
    // загрузки. Без анимации: в стеклянной карточке она заставляла пересчитывать стекло каждый кадр
    const inPlace = f.ping === 'dot' && f.pingDotInPlace;
    if (f.ping === 'dot') {
      const d = f.pingDotSize;
      const num = `${PX} ${DELAY}`;
      const c = inPlace ? 'currentColor' : 'var(--kt-ping)';
      const o = inPlace ? 0 : 7;
      if (inPlace) {
        css += rule(num, ['position: relative', 'display: block', `width: ${d}px`, `height: ${d}px`, 'font-size: 0 !important']);
        // При наведении на кнопку проверки - снова цифры
        if (!f.pingHideHover) {
          css += rule(`${PX} [data-slot="button"]:hover ${DIGITS}`, ['width: auto', 'height: auto', 'font-size: inherit !important']);
          css += rule(`${PX} [data-slot="button"]:hover ${DIGITS}::before`, ['display: none']);
        }
      }
      css += rule(inPlace ? `${num}::before` : sel, [...base, `left: ${o}px`, `top: ${o}px`, `width: ${d}px`, `height: ${d}px`, 'border-radius: 50%',
        `background: ${c}`, `box-shadow: 0 0 ${d}px ${c}`]);
    }
    if (f.ping === 'tint') css += rule(sel, [...base, 'inset: 0', 'border-radius: inherit', 'background: linear-gradient(90deg, color-mix(in srgb, var(--kt-ping) 16%, transparent), transparent 65%)']);
    // Цифры прячем прозрачностью: кнопка остаётся на месте и по-прежнему запускает проверку.
    // Значок загрузки во время проверки - отдельный элемент, он виден всегда. Точку на месте пинга не
    // трогаем: она сама стоит вместо цифр, и прозрачность спрятала бы её
    if (f.pingHide && !inPlace) {
      css += rule(`${PX} ${DELAY}`, ['opacity: 0', 'transition: opacity 0.2s ease']);
      if (!f.pingHideHover) css += rule(`${PX} [data-slot="button"]:hover ${DIGITS}`, ['opacity: 1']);
      // Цифр нет совсем - гасим и подсветку кнопки при наведении (ghost: hover:bg-accent/50), чтобы
      // на месте пинга не загоралась пустая плашка. Значок непроверенного сервера (без цифр) подсвечивается как раньше
      else css += rule(`${PX} [data-slot="button"]:has(${DIGITS}):hover`, ['background: transparent !important']);
    }
    css += trayPingRules(f, rule, T_DELAY, DIGITS);
  }

  if (f.reactive) {
    const k = f.reactiveStrength;
    css += rule(`${P} .main::before`, ['content: ""', 'position: fixed', 'inset: 0', 'z-index: -1', 'pointer-events: none', 'opacity: 0',
      // Свет гаснет по плавной кривой: у прямой был виден круг, где он кончается
      `background: radial-gradient(78% 72% at 50% 54%, ${[1, 0.8, 0.5, 0.26, 0.11, 0.03, 0].map((a, i) => `color-mix(in srgb, var(--gradient-end-power-on) ${Math.round(k * 0.46 * a * 10) / 10}%, transparent) ${Math.round(i * 16.7)}%`).join(', ')})`,
      'transition: opacity 1.4s ease']);
    css += rule(`${P} .main:has(${POWER_ON})::before`, ['opacity: 1', `animation: kt-reactive ${pace(4, 'ease-in-out', 1, 20)} infinite alternate`]);
    kf.reactive = 'from { transform: scale(1); } to { transform: scale(1.08); }';
  }

  if (f.runningBorder) {
    props.push('--kt-ang');
    // Рамка обводит содержимое карточки: флаг и полоска пинга тоже стоят от него, и содержимое
    // спозиционировано не всегда - закрепляем, чтобы рамка всегда была от одного и того же блока.
    // В покое содержимое занимает карточку целиком, а «Подъём» вытягивает карточку на 2px вниз - их
    // рамка добирает тем же переходом, что и отступ карточки
    css += rule(`${SELECTED} > [data-slot="card-content"]`, ['position: relative']);
    if (cfg.surfaces.selectedHover === 'lift') css += rule(`${SELECTED}:hover > [data-slot="card-content"]::before`, ['bottom: -2px']);
    css += rule(`${SELECTED} [data-slot="card-content"]::before`, ['content: ""', 'position: absolute', 'inset: 0', 'transition: bottom var(--kt-dur) var(--kt-ease)','border-radius: var(--radius)', 'padding: 1.5px', 'pointer-events: none', 'z-index: 2',
      'background: conic-gradient(from var(--kt-ang), transparent 0 55%, var(--gradient-start-power-on) 75%, var(--primary) 90%, transparent)',
      '-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', '-webkit-mask-composite: xor',
      'mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', 'mask-composite: exclude',
      `animation: kt-ang ${pace(3.2)} infinite`]);
    kf.ang = 'to { --kt-ang: 360deg; }';
  }

  return { css, keyframes: kf, props };
}
