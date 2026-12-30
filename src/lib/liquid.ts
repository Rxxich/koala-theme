// Жидкое стекло: SVG-фильтры в data:-адресах для backdrop-filter. Карты сдвигов строятся в самом фильтре.
//   liquidUri     - преломление у кромки (плавное или со складкой), вертикаль линзы, отражение
//   lensXUri      - горизонталь линзы
//   contentRimUri - отражение содержимого карточки
//   lightRimUri   - стекло light
// Где какой фильтр стоит и с какими настройками - generator.ts (liquidFilter, lightFilter)

import { r1, r3 } from './css';
import type { LiquidSmooth, ThemeConfig } from './types';

/** Функция ошибок (Абрамовиц и Стиган 7.1.26, погрешность до 1.5e-7) */
function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x < 0 ? -y : y;
}

/** Обратная функция нормального распределения: бисекцией по erf */
function probit(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  let lo = -8, hi = 8;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (0.5 * (1 + erf(mid / Math.SQRT2)) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Фильтр из примитивов - в url() для backdrop-filter */
const filterUrl = (body: string) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg'><filter id='lg' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'>${body}</filter></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}#lg")`;
};

/**
 * Жидкое стекло: SVG-фильтр для backdrop-filter, фон под стеклом изгибается у краёв, как под линзой.
 * Карта сдвигов строится в самом фильтре, без картинки, и подходит блоку любого размера. По каждой оси
 * две заливки: красная сдвинута на s от дальнего края, зелёная начинается в s от ближнего (подобласть
 * в пикселях от угла блока, так на проход дешевле), обе размываются вдоль оси. После размытия цвет
 * делится на прозрачность, которая у края блока падает так же, поэтому у своего края заливка даёт
 * ровно 1, а у чужого плавно спадает. Разность каналов - сдвиг: у края наибольший и к середине плавно
 * уходит в ноль. Раньше сдвигались копии уже размытого прямоугольника, и та, что у края читала пустоту
 * за блоком, обрывала сдвиг скачком - вдоль кромки шли резкие полосы.
 * Фон берётся ближе к середине: наружу брать нельзя, за краем блока Chromium отражает фон зеркально,
 * и линии ломаются углом. Чтобы фон не складывался гармошкой, сдвиг меняется не быстрее 0.8 px на px:
 * при сильном преломлении кромка сама становится шире.
 * feDisplacementMap в Chromium берёт ближайший пиксель без сглаживания, и тонкие линии фона под стеклом
 * рвутся лесенкой. Сглаживание: 'soft' - размытие на полпикселя после сдвига, почти бесплатно, но мягчает
 * всё стекло; 'exact' - карта сдвигается на ±¼ пикселя и выборки усредняются, середина стекла остаётся
 * чёткой. Радужность (rainbow, %) - три сдвига: красный канал сильнее, синий слабее, каналы собираются
 * непрозрачными, а прозрачность берётся у зелёного. С ней точное сглаживание берёт по две выборки на канал.
 * Замер на 14 карточках 380×88 с фоном, меняющимся каждый кадр, экран 180 Гц: обычное и мягкое - 180
 * кадров/с, точное - 85, радужность - 85, радужность со сглаживанием - 45 (двенадцать выборок давали 20)
 */
export function liquidUri(strength: number, edge: number, smooth: LiquidSmooth = 'off', rainbow = 0, o: LiquidExtra = {}): string {
  const { lens = 1, inset = 0, reflect, fold, foldBlur = 0, foldBlurWhole = false } = o;
  const sd = r1(Math.max(1, edge / 2.5, strength * 0.55));
  const s = Math.max(1, Math.round(sd));
  const red = `<feFlood flood-color='red' result='f'/>`;
  // Размытие кромки складки: из результата преломления o в ob. Всё стекло одним проходом (foldBlurWhole) или
  // только полоса складки по маске - второе вдвое дороже (см. foldRimBlur)
  const rb = fold === undefined || foldBlur <= 0 || strength <= 0 ? '' : foldBlurWhole ? foldWholeBlur(foldBlur) : foldRimBlur(foldBlur);
  const masked = !!rb && !foldBlurWhole;
  /** Карта сдвигов: плавная (shiftMap) или со складкой у кромки (foldMap; маска полосы - только для размытия по ней) */
  const edgeMap = (gain = 1, res = 'm') => fold === undefined ? shiftMap(s, sd, inset, gain, res) : foldMap(strength, edge, fold, inset, gain, res, masked);
  if (lens <= 1 && !inset && !reflect) return filterUrl(red + edgeMap() + refraction(r1(strength * 2), smooth, rainbow, rb ? 'o' : '') + rb);
  // Сдвиг линзы на единицу разности каналов, px. Карта не выходит за 0..1, пока масштаб не меньше 0.4 от него:
  // у высокой карточки разность каналов у края доходит до 0.2
  const lensK = lens > 1 ? (1 - 1 / lens) / LENS_SLOPE : 0;
  const scale = r1(Math.max(2 * strength, lensK * 0.4, 1));
  const lensMap = (res: string) => `${axisMap(0, LENS_S, LENS_SD, inset, `0 0 0 0 0.5 ${r3(lensK / scale)} -${r3(lensK / scale)} 0 0 0.5 0 0 0 0 0 0 0 0 0 1`)} result='${res}'/>`;
  const map = strength > 0 && lensK ? edgeMap(2 * strength / scale, 'e') + lensMap('l') + `<feComposite in='e' in2='l' operator='arithmetic' k2='1' k3='1' k4='-0.5' result='m'/>`
    : strength > 0 ? edgeMap() : lensK ? lensMap('m') : '';
  const blurred = map && rb;
  const body = red + map + (map ? refraction(scale, smooth, rainbow, 'o') + (blurred ? rb : '') : '');
  return filterUrl(body + (reflect ? reflectRim(inset, reflect, map ? (blurred ? 'ob' : 'o') : 'SourceGraphic') : ''));
}

/** Дополнения жидкого стекла карточек: линза, слой больше карточки, отражение кромки */
interface LiquidExtra {
  /** Увеличение линзы (1 - выключена). Здесь - её вертикаль, горизонталь - отдельным фильтром lensXUri */
  lens?: number;
  /** Слой стекла больше карточки на столько px с каждой стороны: карта сдвигов и отражение - у краёв карточки */
  inset?: number;
  /** Отражение кромки: полоса rim px у края берёт фон на reach px снаружи (outward) или ближе к середине, свет усиливается в shine раз */
  reflect?: Reflect;
  /** Изгиб со складкой у кромки (foldMap) вместо плавного; число - скругление блока, px */
  fold?: number;
  /** Размытие полосы складки у кромки, px (σ у самого края). 0 - без него */
  foldBlur?: number;
  /** Размывать всё стекло одним проходом, а не только полосу складки: под размытием стекла середина почти та же */
  foldBlurWhole?: boolean;
}

/**
 * Размытие кромки складки: в полосе складки фон сжат в несколько раз, и feDisplacementMap, берущий
 * ближайший пиксель, рвёт там линии лесенкой. Результат преломления o размывается целиком и кладётся
 * поверх по маске fm (foldMap): у самого края во всю силу, к концу полосы до нуля, середина остаётся
 * резкой - как чтение более мелкого mip-уровня у края. После размытия прозрачность снова 1: у края блока
 * размытие затягивает пустоту снаружи, а цвет после него уже без домножения на прозрачность (feColorMatrix
 * работает с непредумноженными значениями) - это среднее только того, что внутри.
 * Результат o читается дважды (размытие и наложение) - это вторая цена складки
 */
const foldRimBlur = (sd: number) => `<feGaussianBlur in='o' stdDeviation='${r1(sd)}'/><feColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1'/>`
  + `<feComposite in2='fm' operator='in'/><feComposite in2='o' operator='over' result='ob'/>`;

/**
 * Размытие кромки складки дёшево: результат преломления размывается целиком, одним проходом, без маски и без
 * второго чтения o. Середина стекла размывается тоже, но под своим размытием стекла (blur до url()) это почти не
 * видно. Прозрачность после размытия снова 1, как в foldRimBlur. Замер 14.12 на 56 карточках при прокрутке:
 * по маске - 43 кадра/с, целиком - 86, без размытия - 90. Карту по осям (как у плавного, через таблицу) пробовали -
 * в feDisplacementMap она почти не изгибала, хотя цветом выглядела верно; цена самой карты складки осталась
 */
const foldWholeBlur = (sd: number) => `<feGaussianBlur in='o' stdDeviation='${r1(sd)}'/><feColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1' result='ob'/>`;

/** Спад изгиба со складкой от кромки внутрь: (1 - smoothstep)^FOLD_CURVE */
const FOLD_CURVE = 1.6;

/**
 * Изгиб со складкой: у самой кромки фон берётся на strength px ближе к середине, и сдвиг спадает до нуля
 * на band px: (1 - smoothstep(0, band, t))^1.6. Сдвиг меняется быстрее, чем на пиксель за пиксель, поэтому
 * полоса у края показывает фон глубже под стеклом сжатым и перевёрнутым - как толстая линза с крутым
 * скосом. Плавный изгиб (shiftMap) такую складку как раз не допускает.
 * Сдвиг - наклон потенциала Q(t) = ∫ f: где Q растёт, туда и смотрит выборка, а модуль наклона - f(t).
 * Глубину t даёт h - прямоугольник, отступивший от краёв на σ и размытый на σ = 0.39·radius (как rimMask):
 * линии равной h повторяют скругление, и наклон в углу смотрит к его центру, а не по диагонали. Таблица
 * переводит h в Q / Qmax, наклон - разность копий, сдвинутых на пиксель в обе стороны (как в rimParts).
 * Масштаб сдвига - 2·strength, как у плавного: refraction() общий
 */
function foldMap(strength: number, band: number, radius: number, inset = 0, gain = 1, res = 'm', withMask = false): string {
  const sd = r1(Math.max(1, 0.39 * radius, band / 3));
  const m = Math.max(1, Math.round(sd));
  const a = inset + m;
  const ss = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
  const f = (t: number) => t <= 0 ? 0 : strength * Math.pow(1 - ss(t / band), FOLD_CURVE);
  // Q на сетке в десятую пикселя от кромки до band, дальше постоянна
  const step = 0.1;
  const qs = [0];
  for (let t = step; t <= band + step; t += step) qs.push(qs[qs.length - 1] + (f(t - step) + f(t)) / 2 * step);
  const qmax = qs[qs.length - 1];
  const Q = (t: number) => t <= 0 ? 0 : qs[Math.min(qs.length - 1, Math.round(t / step))];
  const table = Array.from({ length: 128 }, (_, i) => Math.round(Q(m + sd * probit(i / 127)) / qmax * 1000) / 1000).join(' ');
  // R = 0.5 + k·(Q(x+1) - Q(x-1)) / Qmax: сдвиг (Q(x+1) - Q(x-1)) / 2 в долях масштаба 2·strength
  const k = r3(gain * qmax / (4 * strength));
  const slope = (dx: number, dy: number, row: string) => `<feOffset in='g' dx='${-dx}' dy='${-dy}' result='q'/>`
    + `<feOffset in='gm' dx='${dx}' dy='${dy}'/><feComposite in2='q' operator='arithmetic' k2='1' k3='1'/><feColorMatrix values='${row}'`;
  // Маска полосы fm: (1 - smoothstep(0, band, t))^1.3, за кромкой - 0. Линии равной h скруглены, и t < 0 - это
  // и угол за скруглением. Раньше там была 1, и у отражения «На карточке» (filter у прямоугольного содержимого,
  // копия непрозрачна) полоса заливала углы - карточки становились квадратными, тем сильнее, чем больше размытие
  const mask = (t: number) => t < 0 ? 0 : Math.pow(1 - ss(t / band), 1.3);
  const maskTable = Array.from({ length: 128 }, (_, i) => Math.round(mask(m + sd * probit(i / 127)) * 1000) / 1000).join(' ');
  return `<feFlood result='ra'/><feOffset dx='-${a}' dy='-${a}' result='rb'/><feFlood x='${a}' y='${a}' width='99999' height='99999'/><feComposite in2='rb' operator='in'/>`
    + `<feGaussianBlur stdDeviation='${sd}'${withMask ? ` result='fh'` : ''}/>`
    + (withMask ? `<feComponentTransfer result='fm'><feFuncA type='table' tableValues='${maskTable}'/></feComponentTransfer><feComponentTransfer in='fh'>` : '<feComponentTransfer>')
    + `<feFuncA type='table' tableValues='${table}'/></feComponentTransfer>`
    + `<feColorMatrix values='0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1' result='g'/><feColorMatrix in='g' values='0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1' result='gm'/>`
    + `${slope(1, 0, `${k} -${k} 0 0 0.5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1`)} result='fx'/>`
    + `${slope(0, 1, `0 0 0 0 0 ${k} -${k} 0 0 0.5 0 0 0 0 0 0 0 0 0 1`)}/>`
    + `<feComposite in2='fx' operator='arithmetic' k2='1' k3='1' result='${res}'/>`;
}

/**
 * Вертикаль линзы: карта сдвигов с короткой заливкой (s 10px) и широким размытием (σ 40px). У карточек до
 * 80px высотой разность каналов от середины к краю растёт почти ровно, на LENS_SLOPE за пиксель, - фон
 * увеличен одинаково по всей высоте, мелкие детали не вытягиваются в полосы. У высоких плиток увеличение
 * к середине слабеет. Горизонталь - lensXUri: в долях блока ровно по всей ширине
 */
const LENS_S = 10;

const LENS_SD = 40;
const LENS_SLOPE = 0.00455;

/** Линза: увеличение из настройки, 100% - в 1.5 раза */
export const lensZoom = (pct: number) => 1 + Math.max(0, pct) / 200;

/**
 * Горизонталь линзы жидкого стекла: фон под блоком растянут в zoom раз от середины, одинаково по всей
 * ширине. Всё в долях блока (primitiveUnits='objectBoundingBox'), поэтому подходит блоку любой ширины.
 * Красная заливка левой половины и зелёная правой, размытые на половину ширины и делённые на
 * прозрачность, дают почти прямой наклон от края до края. Вертикаль так не сделать: масштаб
 * feDisplacementMap в долях блока Chromium считает от ширины и для y, и низкая карточка растягивалась
 * по высоте в разы. Вертикаль - в liquidUri, в пикселях
 */
export function lensXUri(zoom: number): string {
  // Разность каналов у края при размытии на половину ширины - её растягиваем до полного сдвига
  const sd = 0.5;
  const phi = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));
  const k = r3(0.5 / (2 * (phi(0) - phi(-0.5 / sd)) / (phi(0) - phi(-1 / sd)) - 1));
  const body = `<feFlood flood-color='red' result='f'/><feOffset dx='-0.5' result='p'/><feFlood flood-color='lime' x='0.5' width='1'/>`
    + `<feComposite in2='p' operator='arithmetic' k2='1' k3='1'/><feGaussianBlur stdDeviation='${sd} 0'/><feColorMatrix values='${k} -${k} 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0 0 0 0 0 1'/>`
    + `<feDisplacementMap in='SourceGraphic' scale='${r3(1 - 1 / zoom)}' xChannelSelector='R' yChannelSelector='G'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg'><filter id='lx' x='0' y='0' width='1' height='1' primitiveUnits='objectBoundingBox' color-interpolation-filters='sRGB'>${body}</filter></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}#lx")`;
}

/**
 * Карта сдвигов m из liquidUri: красный канал - сдвиг по x, зелёный - по y, 0.5 - без сдвига, 0 и 1 - полный.
 * Красная заливка f - перед ней. gain - доля полного сдвига, если масштаб сдвига больше нужного этой карте
 */
function shiftMap(s: number, sd: number, inset = 0, gain = 1, res = 'm'): string {
  // У края разность каналов равна erf(s/σ/√2) - растягиваем её до полного сдвига
  const k = Math.round(500 * gain / erf(s / sd / Math.SQRT2)) / 1000;
  return `${axisMap(s, 0, sd, inset, `${k} -${k} 0 0 0.5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1`)} result='x'/>`
    + `${axisMap(0, s, sd, inset, `0 0 0 0 0 ${k} -${k} 0 0 0.5 0 0 0 0 0 0 0 0 0 1`)}/>`
    + `<feComposite in2='x' operator='arithmetic' k2='1' k3='1' result='${res}'/>`;
}

/**
 * Одна ось карты сдвигов: красная заливка до s от дальнего края, зелёная - от s у ближнего, обе размыты вдоль
 * оси. inset - край карточки отстоит от края слоя: заливки обрезаются по карточке, и у её края прозрачность
 * после размытия падает так же, как у края слоя. Последний примитив без result и без закрывающей скобки
 */
const axisMap = (dx: number, dy: number, sd: number, inset: number, row: string) => (inset
  ? `<feOffset in='f' dx='${-(dx && dx + inset)}' dy='${-(dy && dy + inset)}' result='p'/><feFlood x='${dx && inset}' y='${dy && inset}' width='99999' height='99999'/>`
    + `<feComposite in='p' operator='in' result='p'/><feOffset in='f' dx='${-(dx && inset)}' dy='${-(dy && inset)}' result='q'/>`
    + `<feFlood flood-color='lime' x='${dx && dx + inset}' y='${dy && dy + inset}' width='99999' height='99999'/><feComposite in2='q' operator='in'/>`
  : `<feOffset in='f' dx='${-dx}' dy='${-dy}' result='p'/><feFlood flood-color='lime' x='${dx}' y='${dy}' width='99999' height='99999'/>`)
  + `<feComposite in2='p' operator='arithmetic' k2='1' k3='1'/><feGaussianBlur stdDeviation='${dx ? sd : 0} ${dy ? sd : 0}'/><feColorMatrix values='${row}'`;

/** Каналы для радужности: только красный, только зелёный, только синий; прозрачность - 1 */
const CHANNEL = ['1 0 0 0 0 0 0 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0'].map((m) => `${m} 0 0 0 0 1`);

/** Сколько выборок фона на точку стекла: для предупреждения о нагрузке в панели */
export const liquidSamples = (smooth: LiquidSmooth, rainbow: number) => (rainbow > 0 ? 3 : 1) * (smooth !== 'exact' ? 1 : rainbow > 0 ? 2 : 4);

/** Сдвиг фона по карте m из liquidUri: одна выборка или несколько, один канал или три. res - имя итога, если он нужен дальше */
function refraction(scale: number, smooth: LiquidSmooth, rainbow: number, res = ''): string {
  const disp = (map: string, sc: number, res: string) =>
    `<feDisplacementMap in='SourceGraphic' in2='${map}' scale='${sc}' xChannelSelector='R' yChannelSelector='G' result='${res}'/>`;
  const avg = (a: string, b: string, res: string) => `<feComposite in='${a}' in2='${b}' operator='arithmetic' k2='0.5' k3='0.5' result='${res}'/>`;
  // ¼ пикселя в единицах карты, но не меньше одного шага из 255. С радужностью - две выборки по диагонали
  const lv = Math.round(Math.max(1, Math.round(63.75 / scale)) / 255 * 1e4) / 1e4;
  const taps = smooth !== 'exact' ? [] : rainbow > 0 ? [[lv, lv], [-lv, -lv]] : [[lv, lv], [lv, -lv], [-lv, lv], [-lv, -lv]];
  const jitter = taps.map(([x, y], i) => `<feColorMatrix in='m' values='1 0 0 0 ${x} 0 1 0 0 ${y} 0 0 1 0 0 0 0 0 1 0' result='j${i}'/>`).join('');
  /** Фон, сдвинутый с масштабом sc, в результат res */
  const shifted = (sc: number, res: string) => {
    if (!taps.length) return disp('m', sc, res);
    const each = taps.map((_, i) => disp(`j${i}`, sc, `${res}${i}`)).join('');
    return taps.length === 2 ? each + avg(`${res}0`, `${res}1`, res)
      : each + avg(`${res}0`, `${res}1`, `${res}a`) + avg(`${res}2`, `${res}3`, `${res}b`) + avg(`${res}a`, `${res}b`, res);
  };
  const a = (rainbow / 100) * 0.3;
  const out = rainbow <= 0 ? shifted(scale, 'o')
    : shifted(r1(scale * (1 + a)), 'sr') + shifted(scale, 'sg') + shifted(r1(scale * (1 - a)), 'sb')
      + `<feColorMatrix in='sr' values='${CHANNEL[0]}' result='cr'/><feColorMatrix in='sg' values='${CHANNEL[1]}' result='cg'/><feColorMatrix in='sb' values='${CHANNEL[2]}'/>`
      + `<feComposite in2='cr' operator='arithmetic' k2='1' k3='1'/><feComposite in2='cg' operator='arithmetic' k2='1' k3='1'/><feComposite in2='sg' operator='in' result='o'/>`;
  // Мягкое: крайний пиксель после размытия прозрачен на 16% - под рамкой не видно. Наложить его поверх
  // резкого стоило бы 20% кадров: второе чтение результата o заставляет держать его в памяти
  return jitter + out + (smooth === 'soft' ? `<feGaussianBlur stdDeviation='0.5'${res ? ` result='${res}'` : ''}/>` : '');
}

interface Reflect {
  rim: number; reach: number; shine: number; radius: number; outward: boolean; exact?: boolean;
  /** Полоса по закону складки (foldMap): сдвиг strength px у самой кромки спадает до нуля за band px, и то, что
   * глубже, ложится в полосу сжатым и перевёрнутым. rim и reach тогда не нужны */
  fold?: { strength: number; band: number };
}

/** Маска полосы у кромки k (rimParts): таблица от h - прямоугольника, отступившего от краёв на σ и размытого на σ */
function rimMask(inset: number, rim: number, radius: number): string {
  const sd = r1(Math.max(1, 0.39 * radius, rim / 2));
  const m = Math.max(1, Math.round(sd));
  const a = inset + m;
  const fade = rim * 0.3;
  const prof = (t: number) => t < 0 || t > rim ? 0 : t < fade ? 0.5 + 0.5 * t / fade : 0.5 + 0.5 * Math.cos(Math.PI * (t - fade) / (rim - fade));
  // У прямого края h = Φ((t - m)/σ): по h находим расстояние t от края, по нему - яркость полосы
  const table = Array.from({ length: 64 }, (_, i) => Math.round(prof(m + sd * probit(i / 63)) * 100) / 100).join(' ');
  return `<feFlood result='ra'/><feOffset dx='-${a}' dy='-${a}' result='rb'/><feFlood x='${a}' y='${a}' width='99999' height='99999'/><feComposite in2='rb' operator='in'/>`
    + `<feGaussianBlur stdDeviation='${sd}' result='h'/><feComponentTransfer result='k'><feFuncA type='table' tableValues='${table}'/></feComponentTransfer>`;
}

/**
 * Полоса у кромки - общая для отражения (reflectRim) и light (lightRimUri): маска k - яркость полосы по
 * глубине, и карта сдвигов rm - у края во всю силу внутрь (outward - наружу), к середине ноль.
 * Маска - таблица от h, размытого прямоугольника (как его строить - lightRimUri): линии равной глубины h
 * повторяют скругление блока. Карту раньше считали наклоном того же h, и Chromium размывал h заново для
 * каждого из пяти чтений (маска и четыре сдвинутые копии): на 32 карточках при прокрутке это была половина
 * цены стекла. Теперь по каждой оси ступенька, размытая только вдоль оси (axisMap, как у преломления): у
 * прямых краёв сдвиг тот же, а у угла - по диагонали, а не вдоль скругления. Так можно, пока скругление не
 * больше ступеньки: у круглой кнопки на диагонали обе ступеньки уже нулевые, и там (и с exact) карта
 * прежняя, по наклону h
 */
function rimParts(inset: number, rim: number, radius: number, outward: boolean, exact = false): string {
  const mask = rimMask(inset, rim, radius);
  // Ступенька в s px от края, размыта на ss: по всей полосе (до rim) сдвиг упирается в полный, за ней спадает
  const ss = r1(Math.max(1, rim / 4));
  const s = Math.max(1, Math.round(rim + 2 * ss));
  if (!exact && radius <= 2.5 * s) {
    // Разность каналов axisMap в t px от края: 1 - Φ((t - s)/ss) / Φ(t/ss); на rim она дотягивается до 0.5
    const phi = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));
    const k = Math.ceil(520 / (1 - phi((rim - s) / ss) / phi(rim / ss))) / 1000;
    const [p, n] = outward ? [-k, k] : [k, -k];
    return mask + `<feFlood flood-color='red' result='f'/>`
      + `${axisMap(s, 0, ss, inset, `${p} ${n} 0 0 0.5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1`)} result='rx'/>`
      + `${axisMap(0, s, ss, inset, `0 0 0 0 0 ${p} ${n} 0 0 0.5 0 0 0 0 0 0 0 0 0 1`)}/>`
      + `<feComposite in2='rx' operator='arithmetic' k2='1' k3='1' result='rm'/>`;
  }
  // Разность h(+d) - h(-d) на внутренней границе полосы (|z| = 1.18) - с неё карта упирается в 0 или 1.
  // h впереди - из красного канала g, позади - из зелёного gm. Пиксели из-за края блока прозрачны и
  // читаются как h = 0: у края разность только растёт, сдвиг всё так же внутрь
  const sd = r1(Math.max(1, 0.39 * radius, rim / 2));
  const d = Math.max(1, Math.round(sd / 2));
  const k = Math.round(1000 / (erf((1.18 + d / sd) / Math.SQRT2) - erf((1.18 - d / sd) / Math.SQRT2))) / 1000;
  const slope = (dx: number, dy: number, row: string) => `<feOffset in='g' dx='${-dx}' dy='${-dy}' result='q'/>`
    + `<feOffset in='gm' dx='${dx}' dy='${dy}'/><feComposite in2='q' operator='arithmetic' k2='1' k3='1'/><feColorMatrix values='${row}'`;
  // Наклон h смотрит к середине: сдвиг по нему берёт фон глубже под карточкой, с обратным знаком - снаружи
  const [p, n] = outward ? [`-${k}`, `${k}`] : [`${k}`, `-${k}`];
  return mask
    + `<feColorMatrix in='h' values='0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1' result='g'/><feColorMatrix in='h' values='0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 1' result='gm'/>`
    + `${slope(d, 0, `${p} ${n} 0 0 0.5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1`)} result='rx'/>`
    + `${slope(0, d, `0 0 0 0 0 ${p} ${n} 0 0 0.5 0 0 0 0 0 0 0 0 0 1`)}/>`
    + `<feComposite in2='rx' operator='arithmetic' k2='1' k3='1' result='rm'/>`;
}

/**
 * Отражение кромки жидкого стекла: у края карточки полоса шириной rim показывает то, что лежит на reach px
 * от края - снаружи (outward: яркая картинка рядом с карточкой подсвечивает её край своим цветом) или под
 * самой карточкой, ближе к середине. Фон снаружи видит только слой больше карточки (inset px с каждой
 * стороны), поэтому отражение того, что вокруг, есть лишь у слоя. Форма полосы и сдвиг - как у light
 * (lightRimUri), только прямоугольник отступает от краёв слоя ещё на inset. Копия фона размыта на
 * полтора пикселя: иначе край картинки ложился на кромку резким отрезком. Светится только то, что снаружи ярче фона под полосой: lighten, а
 * затем difference с тем же фоном дают max(копия - фон, 0) с непрозрачностью 1 (arithmetic с вычитанием
 * обнулил бы прозрачность, а с ней и цвет). Эта разница, усиленная в shine раз, прибавляется к стеклу base.
 * Сравнение - с фоном до преломления: так результат преломления читается один раз. Когда его читали
 * трижды (lighten, усиление, наложение), стекло с отражением давало 64 кадра/с вместо 127.
 * src - что отражается (по умолчанию фон), base пустой - на выходе одна полоса, прозрачная вне её,
 * soft - размытие копии, px. opaque - копия после размытия снова непрозрачна: у обычного filter за краем
 * блока пусто, и полоса у самой кромки тускнела бы (backdrop-filter там отражает фон зеркально).
 * Каждое чтение результата Chromium считает заново со всей цепочкой до него: второе чтение копии стоит
 * столько же, сколько первое. Поэтому усиление 1 (сила 50%) - без своего прохода
 */
function reflectRim(inset: number, r: Reflect, base: string, src = 'SourceGraphic', soft = 1.5, opaque = false): string {
  const g = r1(r.shine);
  // Складка: карта и маска полосы - те же, что у изгиба фона (foldMap), маска fm становится k
  const parts = r.fold
    ? foldMap(r.fold.strength, r.fold.band, r.radius, inset, 1, 'rm', true) + `<feColorMatrix in='fm' values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0' result='k'/>`
    : rimParts(inset, r.rim, r.radius, r.outward, r.exact);
  const scale = r1(r.fold ? r.fold.strength * 2 : r.reach * 2);
  return parts
    + `<feDisplacementMap in='${src}' in2='rm' scale='${scale}' xChannelSelector='R' yChannelSelector='G'/>${soft > 0 ? `<feGaussianBlur stdDeviation='${soft}'/>` : ''}`
    + (opaque ? `<feColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1'/>` : '')
    + `<feBlend in2='${src}' mode='lighten'/><feBlend in2='${src}' mode='difference'${g === 1 ? ` result='gl'` : ''}/>`
    + (g === 1 ? '' : `<feColorMatrix values='${g} 0 0 0 0 0 ${g} 0 0 0 0 0 ${g} 0 0 0 0 0 1 0' result='gl'/>`)
    + (base ? `<feComposite in2='k' operator='in'/><feComposite in='${base}' operator='arithmetic' k2='1' k3='1'/>`
      // Одна полоса: её кладут поверх (mix-blend-mode к результату стекла Chromium не применяет), и где
      // отражать нечего, она должна быть прозрачной, а не чёрной. Непрозрачность - сумма каналов (не
      // меньше любого из них, иначе цвет срезало бы): чёрная заливка с прозрачностью 1 - сумма, вычтенная
      // из отражения, оставляет его цвет и даёт ему такую непрозрачность
      : `<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 1'/>`
        + `<feComposite in='gl' operator='arithmetic' k2='1' k3='-1'/><feComposite in2='k' operator='in'/>`);
}

/** Отражение кромки: ширина полосы, откуда она берёт фон (reach), на сколько слой стекла больше карточки (pad), усиление света */
/**
 * Со складкой полоса отражения «Под карточкой» и «Вокруг карточки» - шириной кромки складки: отражение ложится
 * туда же, где фон сжат и перевёрнут. Карту складки отражение не переиспользует: каждое чтение результата Chromium
 * считает заново со всей цепочкой, и вторая карта складки (14.12, 56 карточек) давала 44 кадра/с против 53 у
 * своей полосы по осям (rimParts)
 */
export const reflectGeo = (s: ThemeConfig['surfaces']) => {
  const rim = s.liquidProfile === 'fold' ? Math.max(3, Math.min(20, s.liquidEdge)) : s.liquidReflectWidth;
  const reach = rim + 6;
  return { rim, reach, pad: reach + 4, shine: 2 * s.liquidReflectShine / 100 };
};

/**
 * Отражение того, что на самой карточке: текст, флаг, цифры пинга у края отражаются в кромке. Стекло
 * под содержимым его не видит, поэтому фильтр стоит у слоя поверх содержимого (surfaceRules). Карточка со
 * своим стеклом - корень фона для потомков: слою видны только её заливка, рамка и содержимое, полупрозрачные.
 * Их кладём на чёрное (пустое отражения не даёт), и на выходе остаётся одна полоса у края: яркое с карточки
 * на reach px ближе к середине, полупрозрачное там, где отражение слабое. Раньше им просто ставили
 * непрозрачность 1: при карточках с непрозрачностью 0 край свечения (точка пинга, активный пункт «Свечение»)
 * становился сплошным цветом, а почти прозрачные точки получали случайный цвет - вокруг шли цветные кольца.
 * Копия размыта на 4px: при полутора у верхнего края группы читалась копия её названия, будто текст двоится.
 * fill - то же для обычного filter у содержимого карточки (surfaceRules): ему видно только содержимое, без
 * заливки карточки, поэтому оно кладётся на её цвет (cardFill), а полоса - поверх самого содержимого.
 * Карта сдвигов - прежняя, по наклону h (exact): filter у содержимого и так почти бесплатен, а вид одобрен.
 * Со складкой (профиль изгиба «Складка») полоса - по её закону и с её силой и шириной кромки: текст и значки у
 * края отражаются сжатыми и перевёрнутыми, как фон под стеклом. Копия размыта не на 4px, а как кромка складки:
 * перевёрнутый текст и есть вид толстого стекла, а двоящийся заголовок группы при складке не читается - он сжат
 */
export function contentRimUri(s: ThemeConfig['surfaces'], radius: number, reach?: number, fill?: string): string {
  const g = reflectGeo(s);
  const fold = s.liquidProfile === 'fold' && s.liquidStrength > 0 ? { strength: s.liquidStrength, band: s.liquidEdge } : undefined;
  return filterUrl(`<feFlood${fill ? ` flood-color='${fill}'` : ''}/><feComposite in='SourceGraphic' operator='over' result='s'/>`
    + reflectRim(0, { rim: g.rim, reach: reach ?? g.reach, shine: g.shine, radius, outward: false, exact: true, fold }, '', 's', fold ? s.liquidFoldBlur : 4, !!fill)
    + (fill ? `<feComposite in2='SourceGraphic' operator='over'/>` : ''));
}

/**
 * Жидкое стекло light: кромка светится тем, что лежит под стеклом в глубине, как в толстом стекле, где
 * свет уходит к краям: цветная кнопка под серединой панели подсвечивает её верхнюю и нижнюю кромку, а
 * середина - фон как есть. У края берётся копия фона на reach px ближе к середине. Светится только то,
 * что в ней ярче фона у самого края (lighten по каналам), и эта разница усиливается в shine/100 раз:
 * D + g·(max(копия, D) - D). На ровном фоне копия совпадает с краем, и кромки не видно вовсе.
 * arithmetic с k2 + k3 = 1 оставляет прозрачность единицей. always - светлая рамка на любом фоне: копия
 * насыщеннее в 1.6 раза и целиком ярче в shine/100 раз.
 * Полоса повторяет скругление блока радиуса radius. Фильтр формы блока не знает (SourceAlpha в
 * backdrop-filter непрозрачен везде), поэтому форма строится сама: прямоугольник, отступивший от краёв на
 * σ, размыт на σ = 0.39·radius. Линии равной «глубины» h у такого размытия скруглены, и при этом σ та, что
 * проходит по краю (h = 0.16), совпадает со скруглением блока и у прямых краёв, и на диагонали угла.
 * Маска свечения - таблица от h: у самого края вполовину (край темнее, как у толстого стекла), сильнее
 * всего на трети полосы и к rim до нуля. Сдвиг - вдоль наклона h, усиленного так, что по всей полосе он
 * упирается в полный reach: копия фона ровная, а не растянутая. Сразу за полосой сдвиг спадает и фон
 * складывается, но маска там уже ноль. Наклон - разность h в σ/2 по обе стороны: шаг в px блока растёт
 * вместе с размытием при масштабе экрана и zoom кнопки. Свёртка 3×3 брала соседние пиксели экрана, и на
 * крупной кнопке (σ 25 px × 1.5 × 1.5) их разница - пара ступенек из 255: сдвиг дрожал, кромка рябила.
 * σ не меньше rim/2 - иначе у острых углов наклон h был бы только в паре пикселей у края.
 * Без размытия стекла включается мягкое сглаживание. Одна выборка фона - легче обычного жидкого стекла.
 * Маску и карту строит rimParts: у карточек карта - ступеньки по осям, по наклону h - только у круглых кнопок.
 * diffuse - свет берётся не копией фона в reach px, а фоном, размытым на reach/2: кромку подсвечивает пятно
 * рядом, без отражения формы. Карта сдвигов тогда не нужна, а дорого именно её построение: на 32 карточках
 * при прокрутке 132 кадра/с вместо 100
 */
export function lightRimUri(rim: number, reach: number, shine: number, smooth: LiquidSmooth = 'off', radius = 14, always = false, diffuse = false): string {
  const g = r1(shine / 100);
  const lit = always
    ? `<feColorMatrix type='saturate' values='1.6'/><feComponentTransfer><feFuncR type='linear' slope='${g}'/><feFuncG type='linear' slope='${g}'/>`
      + `<feFuncB type='linear' slope='${g}'/></feComponentTransfer>`
    : `<feBlend in2='SourceGraphic' mode='lighten'/><feComposite in2='SourceGraphic' operator='arithmetic' k2='${g}' k3='${r1(1 - g)}'/>`;
  const copy = diffuse ? `<feGaussianBlur in='SourceGraphic' stdDeviation='${r1(reach / 2)}'/>`
    : `<feDisplacementMap in='SourceGraphic' in2='rm' scale='${r1(reach * 2)}' xChannelSelector='R' yChannelSelector='G'/>`;
  const glow = `${copy}${lit}<feComposite in2='k' operator='in'/><feComposite in2='SourceGraphic' operator='over'/>`;
  return filterUrl((diffuse ? rimMask(0, rim, radius) : rimParts(0, rim, radius, false)) + glow + (smooth === 'soft' ? `<feGaussianBlur stdDeviation='0.5'/>` : ''));
}
