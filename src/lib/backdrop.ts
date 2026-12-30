// Узоры и частицы для фона окна.
//
// Узор - одна SVG-картинка на всё окно (без viewBox, поэтому линии всегда толщиной в пиксель): внутри либо
// повторяющаяся клетка <pattern>, либо цельный рисунок. К краям он растворяется маской в самой картинке -
// маска на слое погасила бы и зерно, и частицы, которые лежат с узором в одном ::after.
//
// Частицы - три плитки разной глубины: дальняя мелкая и медленная, ближняя крупная и быстрая. В плитке точки
// раскиданы случайно, а размеры плиток не кратны друг другу, поэтому повтор на глаз не виден. Анимация сдвигает
// плитку ровно на её размер (или в несколько раз больше), так что движение зациклено без рывка.

import { mix, rgba } from './color';
import type { Background, Fun, Palette, Scheme } from './types';

const svgUri = (svg: string) => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')}")`;
const r1 = (v: number) => Math.round(v * 10) / 10;
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ---------- Узоры ---------- */

/** Где узор виден: доли окна - центр и радиус пятна. Клетка держится у верха, рисунки - по середине */
const FADE: Record<Exclude<Background['pattern'], 'none'>, [number, number, number]> = {
  dots: [50, 0, 95], grid: [50, 0, 95], cross: [50, 0, 95], waves: [55, 45, 78], circles: [50, 100, 105], topo: [58, 40, 82], stars: [50, 0, 125],
  diagonal: [88, 0, 105], hex: [86, 6, 92], halftone: [50, 100, 92], rays: [50, 0, 105]
};

/** Слой узора: CSS-значение background (с позицией и размером) */
export function patternLayer(bg: Background, fg: string): string | null {
  if (bg.pattern === 'none' || !FADE[bg.pattern]) return null;
  const hex = fg.slice(0, 7), op = (bg.patternOpacity / 100).toFixed(3), k = Math.max(0.2, bg.patternScale / 100);
  const [fx, fy, fr] = FADE[bg.pattern];
  const FILL = '<rect width="100%" height="100%" fill="url(#p)"/>';
  const cell = (size: number, body: string) => { const s = r1(size * k); return { defs: `<pattern id="p" width="${s}" height="${s}" patternUnits="userSpaceOnUse" x="50%">${body.replace(/\{(\d+)\}/g, (_, v) => String(r1(+v * k)))}</pattern>`, art: FILL }; };
  /** Цельный рисунок 1600×1000, растянутый на окно без искажений, с линиями в пиксель */
  const scene = (body: string) => ({ defs: '', art: `<svg width="100%" height="100%" viewBox="${r1(800 - 800 / k)} ${r1(500 - 500 / k)} ${r1(1600 / k)} ${r1(1000 / k)}" preserveAspectRatio="xMidYMid slice">${body}</svg>` });
  const draw = (): { defs: string; art: string } => {
    switch (bg.pattern) {
      case 'dots': return cell(26, `<circle cx="1" cy="1" r="1" fill="${hex}"/>`);
      case 'grid': return cell(44, `<path d="M.5 0V{44}M0 .5H{44}" stroke="${hex}" fill="none"/>`);
      case 'cross': return cell(46, `<path d="M8 4.5v7M4.5 8h7" stroke="${hex}" fill="none" stroke-linecap="round"/>`);
      case 'diagonal': { const v = r1(14 * k); return { defs: `<pattern id="p" width="${v}" height="${v}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M.5 0V${v}" stroke="${hex}"/></pattern>`, art: FILL }; }
      case 'hex': {
        // Соты со стороной a: в клетке один шестиугольник целиком и половинки соседнего ряда
        const a = 19 * k, w = r1(a * Math.sqrt(3)), m = r1(w / 2), y = (v: number) => r1(a * v);
        return { defs: `<pattern id="p" width="${w}" height="${y(3)}" patternUnits="userSpaceOnUse"><path d="M${m} ${y(3)}V${y(2)}L0 ${y(1.5)}V${y(0.5)}L${m} 0L${w} ${y(0.5)}V${y(1.5)}L${m} ${y(2)}" stroke="${hex}" fill="none"/></pattern>`, art: FILL };
      }
      // Растр: точки мельчают от нижнего края вверх. Ряд точек - одна линия со штрихом нулевой длины и круглыми концами
      case 'halftone': return { defs: '', art: `<svg y="100%" overflow="visible" stroke="${hex}" stroke-linecap="round">${Array.from({ length: 22 }, (_, i) => {
        const step = r1(15 * k);
        return `<path d="M${i % 2 ? r1(step / 2) : 0} ${r1(-step * (i * 0.5 + 0.3))}H4000" stroke-width="${r1(7.4 * k * (1 - i / 22) ** 1.15)}" stroke-dasharray="0 ${step}"/>`;
      }).join('')}</svg>` };
      case 'rays': return scene(`<path d="${Array.from({ length: 43 }, (_, i) => { const t = ((i - 21) * 3.9 * Math.PI) / 180; return `M${Math.round(800 + Math.sin(t) * 150)} ${Math.round(-150 + Math.cos(t) * 150)}L${Math.round(800 + Math.sin(t) * 1900)} ${Math.round(-150 + Math.cos(t) * 1900)}`; }).join('')}" stroke="${hex}" vector-effect="non-scaling-stroke"/>`);
      case 'stars': return { defs: '', art: starField(hex, k) };
      case 'circles': return { defs: '', art: `<g fill="none" stroke="${hex}">${Array.from({ length: 13 }, (_, i) => `<circle cx="50%" cy="112%" r="${Math.round((130 + i * 64 + i * i * 3.4) * k)}" stroke-opacity="${r1(1 - i * 0.055)}"/>`).join('')}</g>` };
      case 'waves': return scene(flowLines(hex));
      default: return scene(contours(hex));
    }
  };
  const { defs, art } = draw();
  const fade = bg.patternFade;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>${defs}${fade
    ? `<radialGradient id="g" cx="${fx}%" cy="${fy}%" r="${fr}%"><stop stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".72"/><stop offset=".7" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect width="100%" height="100%" fill="url(#g)"/></mask>` : ''}</defs>`
    + `<g opacity="${op}"${fade ? ' mask="url(#m)"' : ''}>${art}</g></svg>`;
  return `${svgUri(svg)} 0 0 / 100% 100% no-repeat`;
}

/** Звёздное небо: много едва заметных точек и несколько ярких с мягким ореолом */
function starField(hex: string, k: number): string {
  const rand = seeded(41);
  const n = Math.round(150 / k);
  return `<g fill="${hex}">${Array.from({ length: n }, (_, i) => {
    const x = r1(rand() * 100), y = r1(rand() * 100), big = i % 19 === 0, v = rand();
    const r = big ? 1.3 : 0.45 + v * 0.55;
    return `${big ? `<circle cx="${x}%" cy="${y}%" r="4.5" opacity=".16"/>` : ''}<circle cx="${x}%" cy="${y}%" r="${r.toFixed(2)}" opacity="${big ? 1 : r1(0.25 + v * 0.55)}"/>`;
  }).join('')}</g>`;
}

/** Линии потока: семейство плавных кривых, которое сходится в узкое место и снова расходится, как складка ткани */
function flowLines(hex: string): string {
  const N = 34, X = 9;
  let d = '';
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1) - 0.5;
    const y = (x: number) => 500 + t * (560 - 430 * Math.exp(-((x - 0.62) ** 2) / 0.045)) + 150 * Math.sin(x * 4.4 + 0.6 + t * 0.9) - 60 * Math.cos(x * 7.4 + t * 2.6);
    const pts = Array.from({ length: X * 2 + 1 }, (_, j) => [(j / (X * 2)) * 1700 - 50, y(j / (X * 2))]);
    d += smooth(pts, false);
  }
  return `<path d="${d}" fill="none" stroke="${hex}" vector-effect="non-scaling-stroke"/>`;
}

/** Плавная кривая через середины отрезков: углы ломаной становятся опорными точками */
function smooth(pts: number[][], closed: boolean): string {
  const f = (p: number[]) => `${Math.round(p[0])} ${Math.round(p[1])}`;
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (pts.length < 3) return `M${pts.map(f).join('L')}`;
  if (closed) return `M${f(mid(pts[pts.length - 1], pts[0]))}${pts.map((p, i) => `Q${f(p)} ${f(mid(p, pts[(i + 1) % pts.length]))}`).join('')}`;
  return `M${f(pts[0])}${pts.slice(1, -1).map((p, i) => `Q${f(p)} ${f(i === pts.length - 3 ? pts[pts.length - 1] : mid(p, pts[i + 2]))}`).join('')}`;
}

let contourPath: { thin: string; bold: string } | null = null;
/**
 * Горизонтали карты: высоты - сумма плавных холмов, линии уровня находим по клеткам (marching squares) и сшиваем в
 * непрерывные кривые. Каждая четвёртая жирнее, как на настоящей топокарте. Считается один раз
 */
function contours(hex: string): string {
  contourPath ??= buildContours();
  return `<g fill="none" stroke="${hex}"><path d="${contourPath.thin}" stroke-opacity=".62" vector-effect="non-scaling-stroke"/><path d="${contourPath.bold}" stroke-width="1.4" vector-effect="non-scaling-stroke"/></g>`;
}
function buildContours(): { thin: string; bold: string } {
  const S = 32, W = 55, H = 35;
  // Холмы и впадины: x, y, ширина, высота
  const hills = [[330, 250, 250, 1], [860, 180, 210, 0.75], [1250, 420, 300, 1.15], [620, 640, 260, 0.9], [1080, 860, 230, 0.7], [150, 840, 240, 0.85], [700, 380, 200, -0.55], [1480, 120, 220, -0.4]];
  const at = (x: number, y: number) => hills.reduce((a, [hx, hy, w, h]) => a + h * Math.exp(-((x - hx) ** 2 + ((y - hy) * 1.15) ** 2) / (2 * w * w)), 0) + 0.05 * Math.sin(x / 190 + y / 240) + 0.05 * Math.cos(y / 170 - x / 320);
  const v = Array.from({ length: H + 1 }, (_, j) => Array.from({ length: W + 1 }, (_, i) => at((i - 2) * S, (j - 2) * S)));
  const out = { thin: '', bold: '' };
  for (let n = 0; n < 15; n++) {
    const lv = 0.08 + n * 0.085;
    // Отрезки в клетках. Ключ точки - ребро сетки, на котором она лежит: по нему отрезки и сшиваются
    const next = new Map<string, { p: number[]; to: string[] }>();
    const node = (key: string, p: number[]) => { let q = next.get(key); if (!q) next.set(key, (q = { p, to: [] })); return q; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], d = v[j + 1][i];
      const x = (i - 2) * S, y = (j - 2) * S, lerp = (p: number, q: number) => (lv - p) / (q - p);
      const cuts: [string, number[]][] = [];
      if ((a < lv) !== (b < lv)) cuts.push([`h${j}.${i}`, [x + S * lerp(a, b), y]]);
      if ((b < lv) !== (c < lv)) cuts.push([`v${j}.${i + 1}`, [x + S, y + S * lerp(b, c)]]);
      if ((d < lv) !== (c < lv)) cuts.push([`h${j + 1}.${i}`, [x + S * lerp(d, c), y + S]]);
      if ((a < lv) !== (d < lv)) cuts.push([`v${j}.${i}`, [x, y + S * lerp(a, d)]]);
      for (let q = 0; q + 1 < cuts.length; q += 2) {
        node(cuts[q][0], cuts[q][1]).to.push(cuts[q + 1][0]);
        node(cuts[q + 1][0], cuts[q + 1][1]).to.push(cuts[q][0]);
      }
    }
    const used = new Set<string>();
    // Сначала линии, которые уходят за край (у их конца один сосед), потом замкнутые
    const starts = [...next.keys()].sort((x, y) => next.get(x)!.to.length - next.get(y)!.to.length);
    for (const s of starts) {
      if (used.has(s)) continue;
      const line: number[][] = [];
      let cur: string | undefined = s;
      while (cur) { used.add(cur); line.push(next.get(cur)!.p); cur = next.get(cur)!.to.find((t) => !used.has(t)); }
      if (line.length > 4) out[n % 4 === 1 ? 'bold' : 'thin'] += smooth(line, next.get(s)!.to.length > 1);
    }
  }
  return out;
}

/* ---------- Частицы ---------- */

export interface ParticleSet { layers: string[]; from: string[]; to: string[]; duration: number; steps: number }
/** Частицы перерисовывают всё окно, поэтому ступенек не больше нужного: не чаще 20 в секунду и не меньше полупикселя за шаг */
const PARTICLE_FPS = 20;
/** Плитки трёх глубин, от дальней к ближней: ширина и высота, px */
const DEPTHS: [number, number][] = [[523, 617], [709, 787], [941, 1049]];

interface Kind { duration: number; count: number[]; r: [number, number][]; alpha: number[]; soft: number[]; move: [number, number][]; /** Пузырь - тонкий ободок с бликом, капля - вертикальный штрих */ shape?: 'bubble' | 'streak' }
const KINDS: Record<Exclude<Fun['particles'], 'none'>, Kind> = {
  // Дальний снег мелкий и ползёт, ближний крупный, мягкий и падает втрое быстрее
  snow: { duration: 44, count: [26, 17, 8], r: [[0.7, 1.1], [1.2, 2], [2.2, 3.8]], alpha: [0.7, 1, 0.9], soft: [0, 0.2, 0.7], move: [[0, 1], [1, 2], [-1, 3]] },
  stars: { duration: 260, count: [44, 26, 7], r: [[0.5, 0.8], [0.7, 1.1], [1.2, 1.7]], alpha: [0.7, 0.95, 1], soft: [0, 0, 0.35], move: [[-1, 0], [-1, 0], [-1, 0]] },
  fireflies: { duration: 74, count: [7, 6, 4], r: [[1.8, 2.8], [2.8, 4.4], [4.4, 7]], alpha: [0.9, 1, 0.8], soft: [0.8, 0.8, 1], move: [[1, -1], [-1, -1], [1, -1]] },
  // Пылинки в луче света: мелкие, тёплые, всплывают наискосок
  dust: { duration: 150, count: [32, 20, 9], r: [[0.6, 1.1], [1, 1.8], [1.8, 3.2]], alpha: [0.7, 0.85, 0.6], soft: [0.2, 0.5, 0.9], move: [[1, -1], [1, -1], [2, -1]] },
  bubbles: { duration: 62, count: [9, 6, 3], r: [[1.6, 3], [3, 6], [6, 11]], alpha: [0.6, 0.7, 0.6], soft: [0, 0, 0], move: [[0, -1], [0, -1], [0, -2]], shape: 'bubble' },
  rain: { duration: 9, count: [26, 16, 7], r: [[5, 8], [8, 12], [12, 18]], alpha: [0.35, 0.5, 0.6], soft: [0, 0, 0], move: [[0, 4], [0, 4], [0, 4]], shape: 'streak' }
};

export function particleSet(f: Fun, pal: Palette, scheme: Scheme): ParticleSet | null {
  if (f.particles === 'none' || !KINDS[f.particles]) return null;
  const dark = scheme === 'dark';
  const kind = KINDS[f.particles];
  const auto = f.particles === 'fireflies' ? (dark ? '#ffe2a6' : pal.powerOnEnd) : f.particles === 'dust' && dark ? '#fff0d6' : dark ? '#ffffff' : mix(pal.foreground, pal.background, 0.35);
  const color = f.particlesColor === 'primary' ? pal.primary : f.particlesColor === 'power' ? pal.powerOnStart : f.particlesColor === 'custom' ? f.particlesCustom : auto;
  const hex = rgba(color, 1);
  // В пределах ползунка: от плотности зависит число точек, и огромное число из чужой ссылки вешало вкладку
  const density = Math.min(200, Math.max(30, f.particlesDensity)) / 100;
  const rand = seeded(f.particles.length * 97 + 13);
  const layers: string[] = [], from: string[] = [], to: string[] = [];
  let travel = 0;
  DEPTHS.forEach(([w, h], i) => {
    const [lo, hi] = kind.r[i], soft = kind.soft[i], streak = kind.shape === 'streak';
    const dots = Array.from({ length: Math.max(2, Math.round(kind.count[i] * density)) }, () => {
      const r = lo + rand() * (hi - lo), R = soft ? r * (1 + soft) : r;
      // Точка целиком внутри плитки: на её краю половинки не сошлись бы
      const x = R + 1 + rand() * (w - 2 * R - 2), y = R + 1 + rand() * (h - 2 * R - 2);
      const o = r1(0.55 + rand() * 0.45);
      if (kind.shape === 'streak') return `<rect x="${r1(x)}" y="${r1(y - R)}" width="${i ? 1.2 : 0.9}" height="${r1(R * 2)}" opacity="${o}"/>`;
      if (kind.shape === 'bubble') return `<g opacity="${o}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${R.toFixed(2)}" fill-opacity=".1" stroke="${hex}" stroke-width="${i > 1 ? 1 : 0.8}" stroke-opacity=".75"/><circle cx="${r1(x - R * 0.36)}" cy="${r1(y - R * 0.4)}" r="${(R * 0.17).toFixed(2)}"/></g>`;
      return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${R.toFixed(2)}" opacity="${o}"/>`;
    }).join('');
    const op = (kind.alpha[i] * f.particlesOpacity / 100).toFixed(2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${soft ? `<radialGradient id="s"><stop offset="${r1(0.35 * (1 - soft))}" stop-color="${hex}"/><stop offset=".55" stop-color="${hex}" stop-opacity=".36"/><stop offset="1" stop-color="${hex}" stop-opacity="0"/></radialGradient>` : ''}${streak ? `<linearGradient id="s" x2="0" y2="1"><stop stop-color="${hex}" stop-opacity="0"/><stop offset="1" stop-color="${hex}"/></linearGradient>` : ''}<g fill="${soft || streak ? 'url(#s)' : hex}" opacity="${op}">${dots}</g></svg>`;
    const [dx, dy] = [kind.move[i][0] * w, kind.move[i][1] * h];
    travel = Math.max(travel, Math.hypot(dx, dy));
    layers.push(`${svgUri(svg)} 0 0 / ${w}px ${h}px`);
    from.push('0 0');
    to.push(`${dx}px ${dy}px`);
  });
  const duration = Math.round((kind.duration / Math.max(0.2, f.particlesSpeed / 100)) * 10) / 10;
  return { layers, from, to, duration, steps: Math.max(1, Math.round(Math.min(duration * PARTICLE_FPS, travel * 2))) };
}
