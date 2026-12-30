// «Капля»: появление выпадающих списков и меню каплей из своей кнопки

import { rule } from './css';

/**
 * «Капля» у выпадающего списка и меню (GOO_KINDS): список выходит из своей кнопки, как капля из жидкого стекла.
 * Он появляется сжатым у середины кнопки, проскакивает дальше своего места, тянет за собой перемычку и
 * пружинит обратно, а перемычка истончается в нить и рвётся. Закрытие - тот же путь назад, без перемычки.
 * Перемычка - ::before списка с вогнутыми боками: маска из двух эллипсов по сторонам, у концов она во всю
 * ширину и сливается с краем списка и кнопки. SVG-фильтр слияния (feGaussianBlur + feColorMatrix по
 * прозрачности) здесь не годится: filter у списка сливает только заливку, а размытие фона под стеклом
 * остаётся по прямоугольнику списка. Своего размытия у перемычки тоже нет: список с backdrop-filter - корень
 * фона для потомков, и стекло ::before видело бы только сам список. Поэтому у неё только заливка списка
 * (background: inherit) - у окон и меню темы она плотная, от 78%.
 * Высота перемычки повторяет зазор до кнопки в тех же ключевых кадрах (зазор - сдвиг списка), делённый на
 * его сжатие по высоте: ::before сжимается вместе со списком. overflow: visible - только пока идёт
 * анимация: список прокручивает свой viewport, но перемычка за его краем иначе обрезалась бы.
 * Длительность закрытия меньше 200 мс: клиент до 1.7.5 убирает список через 200 мс, даже если анимация не кончилась.
 * Только сверху и снизу от кнопки (data-side); у списков - position="popper", так у всех в 1.7
 */
const GOO_MS = 560;

const GOO_EASE = 'cubic-bezier(.33, 0, .3, 1)';

/**
 * Где капля: выпадающий список (select.tsx) и меню (dropdown-menu.tsx, «⋯» у профиля и ядра, столбцы
 * подключений). th, tw - переменные Radix с высотой и шириной кнопки. gap - зазор, который даёт само место
 * (sideOffset 4 у меню); у списка зазор 4px - это его translate-y-1, и он уже в сдвиге. open, closed -
 * состояния: список до 1.7.5 закрывается по data-closing (select.tsx), с 1.7.5 и меню - по data-state="closed"
 * (Presence Radix ждёт конца анимации). Меню выровнено по краю кнопки (align="end" у «⋯»), поэтому перемычка и точка
 * сжатия стоят над серединой кнопки: от края на половину её ширины (data-align), а не посередине меню.
 * Ширина перемычки у меню - от ширины кнопки: у кнопки-значка 32px полоса в 38% меню вылезала бы за её скругления
 */
const GOO_KINDS = [
  { key: '', slot: 'select-content', th: '--radix-select-trigger-height', tw: '--radix-select-trigger-width', gap: 0,
    open: '[data-state="open"]:not([data-closing])', closed: ':is([data-closing], [data-state="closed"])', neck: 'min(38%, 72px)' },
  { key: 'menu-', slot: 'dropdown-menu-content', th: '--radix-dropdown-menu-trigger-height', tw: '--radix-dropdown-menu-trigger-width', gap: 4,
    open: '[data-state="open"]', closed: '[data-state="closed"]', neck: 'min(38%, 72px, var(--radix-dropdown-menu-trigger-width, 32px) * 0.55)' }
];

/** Зазор до кнопки (px) и сжатие в ключевых кадрах: от середины кнопки, проскок, отскок; последний кадр - своё место */
const GOO_PATH = [
  { at: 0, gap: null, sx: 0.55, sy: 0.3 },
  { at: 38, gap: 18, sx: 1.03, sy: 1.05 },
  { at: 62, gap: 1, sx: 0.99, sy: 0.985 },
  { at: 80, gap: 5, sx: 1.005, sy: 1 }
];

export function gooKeyframes(): Record<string, string> {
  const kf: Record<string, string> = {};
  for (const k of GOO_KINDS) {
    // Сдвиг списка - зазор минус тот, что даёт место; в начале список сжат у середины кнопки
    const start = (dir: 1 | -1) => `calc((var(${k.th}, 36px) * 0.5 + ${k.gap}px) * ${-dir})`;
    const y = (g: number | null, dir: 1 | -1) => g === null ? start(dir) : `${(g - k.gap) * dir}px`;
    const path = (dir: 1 | -1) => GOO_PATH.map((p, i) =>
      `${p.at}% { translate: 0 ${y(p.gap, dir)}; scale: ${p.sx} ${p.sy};${i === 0 ? ' opacity: 0;' : ''} overflow: visible; }`).join(' ')
      + ' 12% { opacity: 1; }';
    const out = (dir: 1 | -1) => `60% { translate: 0 ${8 * dir}px; scale: 1.02 0.9; opacity: 1; } 100% { translate: 0 ${start(dir)}; scale: 0.55 0.3; opacity: 0; }`;
    Object.assign(kf, { [`goo-${k.key}in`]: path(1), [`goo-${k.key}in-up`]: path(-1), [`goo-${k.key}out`]: out(1), [`goo-${k.key}out-up`]: out(-1) });
  }
  // Перемычка: высота - зазор и 4px захода на края, делённые на сжатие списка по высоте
  // 14%: список только вышел из-под кнопки - перемычка ещё в пару пикселей, иначе она залезала бы на кнопку
  kf['goo-neck'] = '0%, 14% { height: 0; scale: 1 1; } 38% { height: calc(22px / 1.05); scale: 1 1; }'
    + ' 47% { height: 15px; scale: 0.3 1; } 53% { height: 11px; scale: 0 1; } 100% { height: 0; scale: 0 1; }';
  return kf;
}

export function gooRules(P: string): string {
  const mask = 'radial-gradient(38% 50% at 0 50%, #0000 97%, #000 100%), radial-gradient(38% 50% at 100% 50%, #0000 97%, #000 100%)';
  let out = '';
  for (const k of GOO_KINDS) {
    const S = `${P} [data-slot="${k.slot}"]`;
    // Середина кнопки по горизонтали: x - от края рамки меню (transform-origin), px - от края заливки
    // (left у ::before - внутри рамки 1px, а 100% - ширина без двух рамок)
    const half = `var(${k.tw}, 32px) * 0.5`;
    const mid: Record<string, { x: string; px: string }> = {
      start: { x: half, px: `${half} - 1px` }, center: { x: '50%', px: '50%' }, end: { x: `100% - ${half}`, px: `100% - ${half} + 1px` }
    };
    for (const [side, dir] of [['bottom', 1], ['top', -1]] as const) {
      const at = `${S}[data-side="${side}"]`;
      const v = side === 'bottom' ? 0 : '100%';
      for (const [align, { x, px }] of Object.entries(mid)) {
        // Меню без data-align (старый макет) - как «⋯»: по правому краю кнопки. Иначе перемычка вставала у левого края
        const alignSel = k.key ? (align === 'end' ? ':is([data-align="end"], :not([data-align]))' : `[data-align="${align}"]`) : align === 'center' ? '' : null;
        if (alignSel === null) continue;
        out += rule(`${at}${alignSel}${k.open}`, [`transform-origin: calc(${x}) ${v} !important`]);
        out += rule(`${at}${alignSel}${k.closed}`, [`transform-origin: calc(${x}) ${v} !important`]);
        out += rule([`${at}${alignSel}${k.open}::before`, `${at}${alignSel}${k.open}::after`], [`left: calc(${px})`,`transform-origin: 50% ${side === 'bottom' ? '100%' : '0'}`]);
      }
      out += rule(`${at}${k.open}`, [`animation: kt-goo-${k.key}in${dir < 0 ? '-up' : ''} ${GOO_MS}ms ${GOO_EASE} both !important`]);
      out += rule(`${at}${k.closed}`, [`animation: kt-goo-${k.key}out${dir < 0 ? '-up' : ''} 180ms cubic-bezier(.5, 0, .75, 0) forwards !important`]);
      out += rule([`${at}${k.open}::before`, `${at}${k.open}::after`], [`${side === 'bottom' ? 'bottom' : 'top'}: calc(100% - 2px)`]);
    }
    // Две перемычки одна в другой: ::before цвета рамки, ::after с заливкой списка на 2px уже - у вогнутых боков
    // остаётся линия рамки. Без неё перемычка на фоне не читается: стекло темы видно по рамке
    const N = `${S}:is([data-side="bottom"], [data-side="top"])${k.open}`;
    out += rule([`${N}::before`, `${N}::after`], [
      "content: ''", 'position: absolute', 'height: 0', 'translate: -50% 0', 'border: 0', 'border-radius: 0', 'pointer-events: none',
      `mask: ${mask}`, 'mask-composite: intersect', `animation: kt-goo-neck ${GOO_MS}ms ${GOO_EASE} both`
    ]);
    out += rule(`${N}::before`, [`width: ${k.neck}`, 'background: var(--stroke)']);
    out += rule(`${N}::after`, [`width: calc(${k.neck} - 2px)`, 'background: inherit']);
  }
  return out;
}
