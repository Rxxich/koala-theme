// Тени: каждый стиль описан слоями для "света сверху" (тень вниз). Направление, дальность,
// размытие и разброс применяются ко всем слоям, поэтому любой стиль можно повернуть и подстроить.

import { mix, rgba } from './color';
import type { Palette, Scheme, ShadowPreset, Shadows, Surfaces, TextShadowLayer } from './types';

/** Слой тени. dx/dy - смещение при свете сверху, c - цвет слоя */
interface Layer { dx: number; dy: number; blur: number; spread?: number; a: number; c?: 'base' | 'accent' | 'start' | 'end'; inset?: boolean; fixed?: boolean }

const L = (dx: number, dy: number, blur: number, a: number, extra: Partial<Layer> = {}): Layer => ({ dx, dy, blur, a, ...extra });

export const SHADOW_LAYERS: Record<Exclude<ShadowPreset, 'app'>, { card: Layer[]; pop: Layer[]; btn: Layer[] }> = {
  none: { card: [], pop: [], btn: [] },
  soft: { card: [L(0, 1, 2, 0.05), L(0, 6, 16, 0.07)], pop: [L(0, 2, 6, 0.06), L(0, 20, 50, 0.16)], btn: [L(0, 1, 2, 0.08), L(0, 4, 10, 0.08)] },
  // Большая тень сжата разбросом: иначе от заголовка группы она ложилась на первый ряд серверов и гасила его текст
  floating: { card: [L(0, 2, 6, 0.05), L(0, 18, 30, 0.2, { spread: -12 })], pop: [L(0, 10, 20, 0.08), L(0, 40, 90, 0.32)], btn: [L(0, 6, 18, 0.16)] },
  layered: {
    card: [L(0, 1, 1, 0.04), L(0, 2, 2, 0.04), L(0, 4, 4, 0.04), L(0, 8, 8, 0.04), L(0, 16, 16, 0.04), L(0, 32, 32, 0.04)],
    pop: [L(0, 2, 2, 0.05), L(0, 4, 4, 0.05), L(0, 8, 8, 0.05), L(0, 16, 16, 0.05), L(0, 32, 32, 0.05), L(0, 64, 64, 0.05)],
    btn: [L(0, 1, 1, 0.06), L(0, 2, 2, 0.06), L(0, 4, 4, 0.06)]
  },
  glow: { card: [L(0, 0, 0, 0.12, { spread: 1, c: 'accent', fixed: true }), L(0, 0, 24, 0.16, { c: 'accent' })], pop: [L(0, 0, 0, 0.16, { spread: 1, c: 'accent', fixed: true }), L(0, 0, 40, 0.22, { c: 'accent' }), L(0, 24, 60, 0.3)], btn: [L(0, 0, 18, 0.4, { c: 'accent' })] },
  ambient: { card: [L(0, 14, 30, 0.22, { spread: -10, c: 'accent' }), L(0, 1, 2, 0.06)], pop: [L(0, 24, 50, 0.28, { spread: -14, c: 'accent' }), L(0, 4, 10, 0.1)], btn: [L(0, 8, 18, 0.4, { spread: -6, c: 'accent' })] },
  // Тонкая тёмная линия вплотную к карточке и короткая тень: край читается на любом фоне
  crisp: { card: [L(0, 0, 0, 0.12, { spread: 1, fixed: true }), L(0, 1, 2, 0.12), L(0, 4, 8, 0.1, { spread: -2 })], pop: [L(0, 0, 0, 0.14, { spread: 1, fixed: true }), L(0, 4, 10, 0.14), L(0, 16, 32, 0.18)], btn: [L(0, 0, 0, 0.12, { spread: 1, fixed: true }), L(0, 1, 3, 0.14)] },
  deep: { card: [L(0, 2, 4, 0.14), L(0, 12, 22, 0.24, { spread: -6 }), L(0, 26, 36, 0.22, { spread: -14 })], pop: [L(0, 4, 8, 0.14), L(0, 24, 48, 0.32), L(0, 50, 100, 0.34)], btn: [L(0, 2, 4, 0.16), L(0, 10, 20, 0.24, { spread: -4 })] },
  // Два цвета кнопки подключения: слева снизу один, справа снизу другой
  duo: { card: [L(-9, 10, 24, 0.24, { spread: -8, c: 'start' }), L(9, 12, 24, 0.28, { spread: -8, c: 'end' }), L(0, 1, 2, 0.06)], pop: [L(-18, 20, 46, 0.26, { spread: -12, c: 'start' }), L(18, 24, 46, 0.32, { spread: -12, c: 'end' }), L(0, 4, 10, 0.1)], btn: [L(-5, 6, 16, 0.32, { spread: -5, c: 'start' }), L(5, 7, 16, 0.36, { spread: -5, c: 'end' })] }
};

/** bare и bareHover - тень карточек без блика по кромке: для кнопки подключения, у которой блик свой */
export interface ShadowSet { card: string; hover: string; bare: string; bareHover: string; pop: string; button: string }

/** Смещение, размытие и разброс слоя с учётом направления света и ползунков. grow - во сколько раз тень больше (наведение) */
function placer(s: Shadows) {
  const rad = ((s.angle - 90) * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const dist = s.distance / 100, blurK = s.blur / 100;
  return (l: Layer, grow = 1) => {
    const m = l.fixed ? 1 : dist * grow;
    return {
      x: (l.dx * cos - l.dy * sin) * m, y: (l.dx * sin + l.dy * cos) * m,
      blur: l.fixed ? l.blur : l.blur * blurK * grow,
      spread: (l.spread ?? 0) + (l.fixed ? 0 : s.spread)
    };
  };
}

/** Запас под тень над страницей, px. Больше нельзя: выше - прозрачный заголовок страницы, и
 *  прокрученные карточки заезжали бы под его надпись (см. «Место для теней» в генераторе) */
export const TOP_ROOM = 16;

/**
 * Слой тени карточек, который поднимается выше TOP_ROOM, у верхних карточек обрывался ровной линией
 * (заметно на светлом фоне у «Парящих»). Сжимаем слой разбросом и сдвигаем вниз на столько же: низ
 * тени остаётся на месте, бока - чуть уже, а верх укладывается в запас и тает до края. Сдвиг ограничен
 * четвертью размытия, чтобы тень, направленная вверх, не исчезала совсем
 */
function fitTop(p: { x: number; y: number; blur: number; spread: number }) {
  const over = p.spread + p.blur - p.y - TOP_ROOM;
  if (over <= 0) return p;
  const d = Math.min(over / 2, p.blur / 4);
  return { ...p, y: p.y + d, spread: p.spread - d };
}

/** Во сколько раз тень при наведении больше обычной */
const hoverGrow = (s: Shadows) => s.hover / 100;

/** Слои стиля. Неизвестный стиль (из повреждённого конфига) - как «Без теней», а не ошибка */
const layersOf = (s: Shadows) => SHADOW_LAYERS[s.preset as Exclude<ShadowPreset, 'app'>] ?? SHADOW_LAYERS.none;

/** Насколько тень карточек выходит за их левый и верхний край, px (hover - с тенью при наведении) */
export function shadowReach(s: Shadows, hover: boolean): { left: number; top: number } {
  if (s.preset === 'app' || !s.cards) return { left: 0, top: 0 };
  const place = placer(s);
  let left = 0, top = 0;
  for (const grow of hover ? [1, hoverGrow(s)] : [1]) {
    for (const l of layersOf(s).card) {
      if (l.inset) continue;
      const p = fitTop(place(l, grow));
      left = Math.max(left, p.spread + p.blur - p.x);
      top = Math.max(top, p.spread + p.blur - p.y);
    }
  }
  return { left, top };
}

/**
 * Блики по кромке карточек: сверху и снизу. Нижний слабее - это свет, прошедший сквозь толщу стекла.
 * В тёмной схеме при 6% верхнего не было видно на прозрачных карточках поверх фона.
 * glow - мягкий ободок жидкого стекла light: свечение по всему краю изнутри, к середине сходит на нет.
 * edge - сила световой рамки (edgeLightImage), %: она заменяет оба блика, а снаружи от неё остаётся тонкая
 * тёмная линия - отделяет стекло от фона той же яркости
 */
export function highlightShadow(scheme: Scheme, top = true, bottom = false, glow = false, edge = 0): string {
  const dark = scheme === 'dark';
  return [glow && `inset 0 0 12px rgba(255, 255, 255, ${dark ? 0.07 : 0.4})`, edge > 0 && `0 0 0 1px rgba(0, 0, 0, ${Math.round((dark ? 0.15 : 0.06) * edge) / 100})`,
    !edge && top && `inset 0 1px 0 rgba(255, 255, 255, ${dark ? 0.18 : 0.7})`, !edge && bottom && `inset 0 -1px 0 rgba(255, 255, 255, ${dark ? 0.12 : 0.5})`].filter(Boolean).join(', ');
}
/** Световая рамка: сторона куска угла в её картинке, px. Куски шире скругления и мягкого свечения у края */
export const edgeLightSlice = (radius: number) => Math.max(Math.ceil(radius) + 1, 5);
/**
 * Световая рамка жидкого стекла: сверху и снизу кромка ловит свет, снизу ярче - там он выходит из толщи
 * стекла, по бокам кромка темнеет. Яркости сняты с настоящего стекла по профилю поперёк края.
 * Рисует её border-image: картинка режется на девять кусков, углы остаются как есть, края растягиваются, и
 * рамка подходит блоку любого размера, не занимая псевдоэлементов (они у карточек заняты пингом, эффектом
 * нажатия и бегущей рамкой). Цвет обводки - вертикальный градиент: высота y на дуге угла однозначно задаёт
 * её угол, y = R(1 - cos θ), поэтому свет держится у прямого края, сходит на нет к 65° и только потом
 * набирается тень. Внутренними тенями со сдвигом так нельзя: их серпы накладываются на всей дуге, и свет
 * резко упирался в тёмную рамку. Рамке блока нужна ненулевая толщина, иначе border-image не рисуется
 * (cardBorder). Сама картинка растрируется один раз и при прокрутке ничего не стоит. line - толщина линии, px, linePct -
 * её сила: толстую рамку кнопки подключения со слабым светом карточек было бы не видно
 */
export function edgeLightImage(radius: number, scheme: Scheme, pct: number, line = 1, linePct = pct): string {
  const dark = scheme === 'dark';
  const k = pct / 100;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const c = edgeLightSlice(radius);
  const n = 2 * c + 1;
  const R = Math.max(0, radius);
  const white = (a: number, m = linePct / 100) => `stop-color='white' stop-opacity='${r2(a * m)}'`;
  const black = (a: number) => `stop-color='black' stop-opacity='${r2(a * linePct / 100)}'`;
  const stops = (list: [number, string][]) => list.map(([y, st]) => `<stop offset='${(y / n).toFixed(4)}' ${st}/>`).join('');
  // Прямой край занимает верхний пиксель: на нём свет ровный при любом скруглении
  const hold = Math.max(line, 0.1 * R);
  const fade = Math.max(hold + 0.5, 0.58 * R);
  const side = Math.max(fade + 0.5, R);
  const [top, bottom, shade, soft] = dark ? [0.6, 0.75, 0.33, 0.16] : [0.9, 1, 0.15, 0.4];
  // Тонкая линия по бокам уходит в тень. Толстой это оборвало бы кольцо, поэтому она там светлая, только слабее
  const ring = line > 1 ? stops([[0, white(top)], [hold, white(top)], [side, white(0.34)], [n - side, white(0.34)], [n - hold, white(bottom)], [n, white(bottom)]])
    : stops([[0, white(top)], [hold, white(top)], [fade, white(0)], [fade, black(0)], [side, black(shade)],
      [n - side, black(shade)], [n - fade, black(0)], [n - fade, white(0)], [n - hold, white(bottom)], [n, white(bottom)]]);
  const glow = stops([[0, white(soft, k)], [4, white(0)], [n - 4, white(0)], [n, white(soft, k)]]);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${n}' height='${n}'><defs><linearGradient id='l' x1='0' y1='0' x2='0' y2='1'>${ring}</linearGradient>`
    + `<linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>${glow}</linearGradient></defs><rect width='${n}' height='${n}' rx='${r2(R)}' fill='url(%23g)'/>`
    + `<rect x='${r2(line / 2)}' y='${r2(line / 2)}' width='${n - line}' height='${n - line}' rx='${r2(Math.max(0, R - line / 2))}' fill='none' stroke='url(%23l)'${line === 1 ? '' : ` stroke-width='${line}'`}/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
}
/** Мягкий ободок жидкого стекла light */
export const rimGlow = (s: Surfaces) => s.custom && s.fill === 'glass' && s.liquid && s.liquidLight && s.liquidGlow;
/** Сила световой рамки жидкого стекла, %. 0 - выключена, тогда рамка карточек обычная */
export const edgeLightPct = (s: Surfaces) => s.custom && s.fill === 'glass' && s.liquid ? s.liquidEdgeLight : 0;
/** Кромка жидкого стекла (не light) отражает то, что вокруг или под карточкой */
export const liquidReflects = (s: Surfaces, mode: Surfaces['liquidReflect']) => s.custom && s.fill === 'glass' && s.liquid && !s.liquidLight && s.liquidReflect === mode;
/** Отражение того, что вокруг: стекло карточек и кнопки подключения рисует слой ::before больше них (generator.ts) */
export const liquidLayer = (s: Surfaces) => liquidReflects(s, 'outside');
/** ::before карточек занят: слоем стекла (отражение того, что вокруг) или полосой поверх содержимого (того, что на карточке) */
export const cardBeforeTaken = (s: Surfaces) => liquidReflects(s, 'outside') || liquidReflects(s, 'content');
/** Есть хоть один блик по кромке */
export const hasHighlight = (s: Surfaces) => s.highlight || s.highlightBottom || rimGlow(s) || edgeLightPct(s) > 0;

export function shadowSet(s: Shadows, scheme: Scheme, pal: Palette, highlight: boolean, highlightBottom = false, glow = false, edge = 0): ShadowSet | null {
  if (s.preset === 'app') return null;
  const dark = scheme === 'dark';
  const k = s.intensity / 100;
  const base = s.color === 'primary' ? pal.primary : s.color === 'power' ? pal.powerOnEnd : s.color === 'custom' ? s.customColor : dark ? '#000000' : mix(pal.background, '#000000', 0.8);
  const boost = dark && s.color === 'auto' ? 3.2 : 1;
  const place = placer(s);

  const color = (l: Layer, mul: number) => {
    const a = Math.min(1, l.a * mul);
    const own = l.c === 'start' ? pal.powerOnStart : l.c === 'end' ? pal.powerOnEnd : pal.primary;
    return l.c && l.c !== 'base' ? rgba(s.color === 'auto' ? own : base, Math.min(1, a * k)) : rgba(base, Math.min(1, a * k * boost));
  };
  // fit - тень карточек, которые стоят в прокрутке страницы: верх укладывается в TOP_ROOM
  const render = (layers: Layer[], mul = 1, grow = 1, fit = false) => layers.map((l) => {
    const p = place(l, grow);
    const { x, y, blur, spread } = fit && !l.inset ? fitTop(p) : p;
    const r = (v: number) => Math.round(v * 10) / 10;
    return `${l.inset ? 'inset ' : ''}${r(x)}px ${r(y)}px ${r(blur)}px ${r(spread)}px ${color(l, mul)}`;
  });
  const hi = (highlight || highlightBottom || glow || edge > 0) ? [highlightShadow(scheme, highlight, highlightBottom, glow, edge)] : [];
  const join = (xs: string[]) => xs.join(', ') || 'none';
  const set = layersOf(s);
  const h = s.hover / 100;
  return {
    card: join([...hi, ...render(set.card, 1, 1, true)]),
    hover: join([...hi, ...render(set.card, h, hoverGrow(s), true)]),
    bare: join(render(set.card, 1, 1, true)),
    bareHover: join(render(set.card, h, hoverGrow(s), true)),
    pop: join(render(set.pop)),
    button: join(render(set.btn))
  };
}

/* ---------- Тень текста ---------- */

export function textShadowCss(t: TextShadowLayer, pal: Palette, scheme: Scheme): string | null {
  if (t.style === 'none') return null;
  const dark = scheme === 'dark';
  const op = t.opacity / 100;
  const base = t.color === 'primary' ? pal.primary : t.color === 'power' ? pal.powerOnEnd : t.color === 'custom' ? t.custom
    : t.style === 'glow' ? pal.primary : dark ? '#000000' : mix(pal.background, '#000000', 0.75);
  const rad = ((t.angle - 90) * Math.PI) / 180;
  const d = t.distance / 100, b = t.blur / 100;
  const off = (dist: number) => `${Math.round(-Math.sin(rad) * dist * d * 10) / 10}px ${Math.round(Math.cos(rad) * dist * d * 10) / 10}px`;
  const c = (a: number) => rgba(base, Math.min(1, a * op));
  switch (t.style) {
    case 'soft': return `${off(1)} ${2 * b}px ${c(0.5)}, ${off(2)} ${8 * b}px ${c(0.35)}`;
    case 'glow': return `0 0 ${6 * b}px ${c(0.8)}, 0 0 ${16 * b}px ${c(0.5)}`;
  }
  return null;
}

/** Насколько тень текста выходит за буквы, px: смещение плюс размытие самого дальнего слоя */
export function textShadowReach(t: TextShadowLayer): number {
  const d = t.distance / 100, b = t.blur / 100;
  switch (t.style) {
    case 'soft': return 2 * d + 8 * b;
    case 'glow': return 16 * b;
  }
  return 0;
}
