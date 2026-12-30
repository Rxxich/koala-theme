// Рисунки кнопок-сцен: содержимое SVG без обёртки. Поле 128×128, у «Дня и ночи» - дорожка 152×74. Ими же рисуются
// плитки в панели (sceneThumb), поэтому плитка всегда совпадает с кнопкой.

import { mix } from './color';
import type { BeerGlass, BeerKind, DayScene, Palette } from './types';

/** slice - рисунок заполняет блок других пропорций с обрезкой, а не вписывается в него с полями */
export const svg = (w: number, h: number, body: string, slice = false) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${slice ? ' preserveAspectRatio="xMidYMid slice"' : ''}>${body}</svg>`;
const stops = (...list: [number, string, number?][]) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
const vgrad = (id: string, ...list: [number, string, number?][]) => `<linearGradient id="${id}" x2="0" y2="1">${stops(...list)}</linearGradient>`;

/* ---------- Ракета ---------- */

/** Ракета 44×70 с соплом: корпус светлый, обтекатель и стабилизаторы - цветами кнопки */
export const rocketArt = (p: Palette) => {
  const a = p.powerOnStart, b = p.powerOnEnd;
  return `<defs><linearGradient id="rb">${stops([0, '#ffffff'], [0.55, '#eef1f8'], [1, '#b9c2d8'])}</linearGradient>
  <linearGradient id="rn">${stops([0, mix(a, '#ffffff', 0.25)], [0.6, a], [1, b])}</linearGradient>
  <linearGradient id="rw" x2="1" y2="1">${stops([0, '#8fe3ff'], [1, '#2a5fc4'])}</linearGradient><clipPath id="rc"><path d="M22 2C31 11 35 24 35 37C35 47 33.500 55 31.500 61H12.500C10.500 55 9 47 9 37C9 24 13 11 22 2Z"/></clipPath></defs>
  <path d="M10.500 39C4 44 1 52 1.500 62.500C1.600 64 3 64.600 4.200 63.700L13 57.500Z" fill="${mix(b, '#000000', 0.12)}"/><path d="M33.500 39C40 44 43 52 42.500 62.500C42.400 64 41 64.600 39.800 63.700L31 57.500Z" fill="${mix(b, '#000000', 0.3)}"/>
  <path d="M15.500 60H28.500L30 67H14Z" fill="#4a5470"/><path d="M14 64.500H30L30.400 67.500H13.600Z" fill="#2d3550"/>
  <g clip-path="url(#rc)"><rect width="44" height="66" fill="url(#rb)"/><path d="M0 0H44V19Q22 24.500 0 19Z" fill="url(#rn)"/><rect y="52" width="44" height="3.400" fill="url(#rn)"/></g>
  <circle cx="22" cy="32.500" r="7.600" fill="#cdd5e6"/><circle cx="22" cy="32.500" r="5.700" fill="url(#rw)"/><path d="M18.600 31.200A3.800 3.800 0 0 1 22.500 28.600" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".9"/>
  <path d="M22 44V63" stroke="${mix(b, '#000000', 0.12)}" stroke-width="3.400" stroke-linecap="round"/>`;
};
/** Пламя 24×44: снаружи цвет кнопки, в середине белое */
export const flameArt = (p: Palette) => `<defs>${vgrad('f1', [0, mix(p.powerOnStart, '#ffd166', 0.35)], [1, p.powerOnEnd, 0])}${vgrad('f2', [0, '#fff'], [0.55, '#ffe9a8'], [1, '#ffb84d', 0])}</defs>
  <path d="M4 0H20C24 12 18 27 12 44C6 27 0 12 4 0Z" fill="url(#f1)"/><path d="M7 0H17C19.500 8 16 17 12 28C8 17 4.500 8 7 0Z" fill="url(#f2)"/>`;
/** Дым у старта */
export const smokeArt = () => `<g fill="#dfe4f5"><circle cx="30" cy="106" r="10" opacity=".55"/><circle cx="44" cy="102" r="9" opacity=".8"/><circle cx="55" cy="106" r="8"/><circle cx="73" cy="106" r="8"/><circle cx="84" cy="102" r="9" opacity=".8"/><circle cx="98" cy="106" r="10" opacity=".55"/><circle cx="64" cy="109" r="9"/></g>`;
/** Земля с площадкой */
export const groundArt = () => `<defs><clipPath id="gc"><circle cx="64" cy="64" r="64"/></clipPath>${vgrad('g1', [0, '#5d4a9e'], [1, '#33296a'])}${vgrad('g2', [0, '#3a2f78'], [1, '#1b1744'])}</defs><g clip-path="url(#gc)">
  <path d="M0 96Q22 82 44 92T88 90T128 84V128H0Z" fill="url(#g1)"/><path d="M0 108Q30 98 64 102T128 100V128H0Z" fill="url(#g2)"/><rect x="42" y="101" width="44" height="4.500" rx="2.200" fill="#8f86c9"/><rect x="47" y="105.500" width="34" height="3" rx="1.500" fill="#5a5095"/></g>`;
/** Небо: далёкая планета с кольцом */
export const planetArt = () => `<g transform="rotate(-22 30 36)"><ellipse cx="30" cy="36" rx="17" ry="4.200" fill="none" stroke="#e2c7ff" stroke-opacity=".55" stroke-width="1.600"/><circle cx="30" cy="36" r="8.500" fill="#c08bea"/><path d="M21.500 36A8.500 8.500 0 0 0 38.500 36Q30 40 21.500 36Z" fill="#8d5bc4"/><path d="M13 36A17 4.200 0 0 0 47 36" fill="none" stroke="#f0e0ff" stroke-width="1.600"/></g>`;
/** Плитка звёзд 128×128. streak - ближние звёзды вытянуты скоростью */
const STARS = [[14, 12, 0.9], [40, 58, 0.7], [58, 18, 1.1], [82, 40, 0.8], [102, 14, 0.9], [118, 66, 1.1], [22, 88, 1], [66, 96, 0.7], [94, 104, 1], [48, 118, 0.8], [110, 116, 0.7], [8, 48, 0.7]];
export const starsArt = () => `<g fill="#fff">${STARS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${i % 3 ? 0.55 : 0.95}"/>`).join('')}</g>`;
export const streaksArt = () => `<g stroke="#fff" stroke-linecap="round" stroke-width="1.300">${[[20, 10, 16], [104, 34, 20], [36, 74, 12], [88, 84, 18], [116, 98, 12], [12, 104, 14]].map(([x, y, l], i) => `<path d="M${x} ${y}v${l}" opacity="${i % 2 ? 0.35 : 0.6}"/>`).join('')}</g>`;

/* ---------- День и ночь ---------- */

export type DayTime = 'day' | 'dusk' | 'night';
const SKY: Record<DayTime, [number, string][]> = {
  day: [[0, '#3a93ee'], [0.55, '#7fc6fb'], [1, '#d9f0ff']], dusk: [[0, '#3b2f70'], [0.5, '#b9527f'], [1, '#ffb57c']], night: [[0, '#080d29'], [0.55, '#1a2150'], [1, '#3c3a7a']]
};
const NIGHT_STARS = [[20, 14], [48, 9], [70, 24], [96, 12], [122, 22], [141, 11], [34, 33], [84, 37], [110, 41], [58, 45], [12, 40], [146, 34], [77, 6], [130, 46], [100, 30]];
const spark = (x: number, y: number, r: number) => { const k = r * 0.26; return `<path d="M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}z"/>`; };
const pick = <T,>(t: DayTime, day: T, dusk: T, night: T) => ({ day, dusk, night })[t];

/** Пейзаж дорожки целиком: небо, звёзды и низ. sunX - где стоит солнце или луна: под ним блики на воде */
export function landscapeArt(kind: DayScene, t: DayTime, sunX: number): string {
  let s = `<defs>${vgrad('s', ...SKY[t])}</defs><rect width="152" height="74" fill="url(#s)"/>`;
  if (t !== 'day') s += `<g fill="#fff" opacity="${t === 'night' ? 1 : 0.5}">${NIGHT_STARS.map(([x, y], i) => t === 'night' || y < 20 ? `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.7 : 1.1}" opacity="${i % 2 ? 0.55 : 0.95}"/>` : '').join('')}${t === 'night' ? spark(60, 16, 3.2) + spark(104, 25, 2.6) + spark(28, 23, 2.8) + spark(88, 17, 2) : ''}</g>`;
  // Маленькие облака - в свободной половине неба
  const free = sunX > 76 ? 24 : 104;
  if (t !== 'night') s += `<g fill="${pick(t, '#ffffff', '#ffc3ad', '')}" opacity="${t === 'day' ? 0.9 : 0.55}"><path d="M${free} 25a5 5 0 0 1 1-9.900a8 8 0 0 1 15-1.600a6 6 0 0 1 3 11.500z"/><path d="M${free + 34} 21a3.500 3.500 0 0 1 .6-6.900a5.500 5.500 0 0 1 10.400-1a4 4 0 0 1 2 7.900z" opacity=".75"/></g>`;
  if (kind === 'clouds') {
    const [back, front] = pick(t, ['#c4e3fb', '#ffffff'], ['#d9788c', '#f7a48f'], ['#2b346c', '#3f4a8c']);
    s += `<g fill="${back}"><circle cx="18" cy="68" r="15"/><circle cx="42" cy="62" r="14"/><circle cx="66" cy="65" r="13"/><circle cx="92" cy="58" r="15"/><circle cx="118" cy="62" r="14"/><circle cx="142" cy="55" r="16"/><rect y="63" width="152" height="12"/></g>`
      + `<g fill="${front}"><circle cx="6" cy="75" r="12"/><circle cx="30" cy="71" r="13"/><circle cx="55" cy="73" r="12"/><circle cx="79" cy="68" r="14"/><circle cx="105" cy="71" r="12"/><circle cx="128" cy="66" r="14"/><circle cx="151" cy="68" r="12"/><rect y="70" width="152" height="5"/></g>`;
  } else if (kind === 'hills') {
    const [a, b, c, tree] = pick(t, ['#a7d7a8', '#6dbb70', '#46994f', '#2b7038'], ['#a3507f', '#74396d', '#4b2856', '#351c42'], ['#2c3769', '#212a56', '#161d42', '#0e1431']);
    s += `<path d="M0 54 20 38 38 50 60 32 86 49 108 35 130 47 152 37V74H0z" fill="${a}"/>${t === 'night' ? '' : `<path d="M60 32 52.500 38 58 40 61.500 37.500 66 41 69 38z" fill="#fff" opacity=".85"/>`}`
      + `<path d="M0 62Q30 46 62 57T124 53T152 51V74H0z" fill="${b}"/><path d="M0 68Q30 58 70 67T152 61V74H0z" fill="${c}"/>`
      + `<g fill="${tree}"><path d="M10 68l4-12 4 12zM19 67l3.500-10 3.500 10zM117 67l4-13 4 13zM126 66l4.500-15 4.500 15zM137 64l4-12 4 12z"/></g>`;
  } else if (kind === 'city') {
    const [back, front] = pick(t, ['#a9cff2', '#5f97d2'], ['#97466f', '#56295c'], ['#262f66', '#0f153a']);
    const far = [[2, 40, 14], [18, 32, 12], [34, 44, 16], [54, 34, 13], [70, 42, 17], [90, 30, 12], [104, 40, 16], [124, 34, 12], [138, 44, 14]];
    const near = [[0, 54, 12], [14, 46, 13], [30, 56, 15], [47, 48, 12], [62, 55, 18], [82, 45, 13], [98, 54, 14], [115, 47, 13], [131, 56, 21]];
    s += `<g fill="${back}">${far.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="1"/>`).join('')}<path d="M95.500 22h1v9h-1zM23.500 25h1v8h-1z"/></g>`
      + `<g fill="${front}">${near.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="30" rx="1"/>`).join('')}</g>`;
    // Окна: днём - светлые стёкла, ночью горят
    const lit = pick(t, '#cfe6fb', '#ffcf8a', '#ffd873');
    s += `<g fill="${lit}">${near.flatMap(([x, y, w], b) => Array.from({ length: Math.floor((w - 3) / 4) * 4 }, (_, i) => {
      const cols = Math.floor((w - 3) / 4), cx = x + 2.5 + (i % cols) * 4, cy = y + 4 + Math.floor(i / cols) * 5;
      return cy > 70 || (b * 7 + i * 5) % 4 === 0 ? '' : `<rect x="${cx}" y="${cy}" width="2" height="2.600" opacity="${(b + i) % 3 ? 0.9 : 0.5}"/>`;
    })).join('')}</g>`;
  } else {
    const [w1, w2, shine] = pick(t, ['#2f8ddb', '#1b66ad', '#e9f7ff'], ['#7e3a72', '#40245a', '#ffd3a1'], ['#1b2257', '#0a0f2c', '#cdd7ff']);
    s += `<defs>${vgrad('w', [0, w1], [1, w2])}</defs><rect y="49" width="152" height="25" fill="url(#w)"/><rect y="49" width="152" height=".8" fill="${shine}" opacity=".5"/>`
      + `<g stroke="${shine}" stroke-width="1.500" stroke-linecap="round">${[[0, 14, 0.95], [-6, 9, 0.7], [4, 18, 0.75], [-2, 8, 0.6], [2, 24, 0.5]].map(([dx, l, o], i) => `<path d="M${sunX + dx - l / 2} ${53 + i * 4.300}h${l}" opacity="${o}"/>`).join('')}${[[8, 58, 7], [30, 66, 10], [56, 57, 6], [70, 68, 9], [96, 60, 7], [122, 69, 10], [140, 57, 7]].map(([x, y, l], i) => `<path d="M${x} ${y}h${l}" opacity="${i % 2 ? 0.22 : 0.34}"/>`).join('')}</g>`;
    const bx = sunX > 76 ? 40 : 112;
    s += `<g transform="translate(${bx} 38)"><path d="M0 13h16l-3 5H3z" fill="${pick(t, '#b4552d', '#2f1a3e', '#070b22')}"/><path d="M8.500 0v12H1z" fill="${pick(t, '#ffffff', '#ffd9c2', '#8b97d6')}"/><path d="M9.800 3v9h5.500z" fill="${pick(t, '#e4eef8', '#f0a58e', '#6470b4')}"/></g>`;
  }
  return s;
}

/* ---------- Пиво ---------- */

export const BEER: Record<Exclude<BeerKind, 'power'>, { body: [string, string, string]; foam: [string, string] }> = {
  light: { body: ['#ffdc62', '#f9b11f', '#dd7d08'], foam: ['#fffdf5', '#f3e2bd'] },
  dark: { body: ['#7d4320', '#43200f', '#1d0c06'], foam: ['#fbecd2', '#d9b98a'] },
  cherry: { body: ['#ff7384', '#d9264b', '#8c1031'], foam: ['#fff3f3', '#f5bfc6'] }
};
export const beerInk = (kind: BeerKind, p: Palette) => kind !== 'power' ? BEER[kind]
  : { body: [mix(p.powerOnStart, '#ffffff', 0.18), mix(p.powerOnStart, p.powerOnEnd, 0.6), mix(p.powerOnEnd, '#000000', 0.32)] as [string, string, string], foam: ['#ffffff', mix(p.powerOnStart, '#ffffff', 0.72)] as [string, string] };

/** Полость бокала: место на поле 128×128 и контур, которым обрезается пиво */
export const BEER_CAVITY: Record<BeerGlass, { x: number; y: number; w: number; h: number; path: string }> = {
  mug: { x: 21, y: 26, w: 66, h: 86, path: 'M0 0H66L63.500 77Q63 86 54 86H12Q3 86 2.500 77Z' },
  glass: { x: 33, y: 22, w: 62, h: 90, path: 'M0 0H62C63.500 22 59 38 55 54C52.500 65 52.500 74 53.500 82Q53 90 45 90H17Q9 90 8.500 82C9.500 74 9.500 65 7 54C3 38 -1.500 22 0 0Z' }
};
/** Стекло поверх пива: контур, толстое дно, блики. У светлой схемы стекло серо-синее, белое на белом не видно */
export function beerGlassArt(kind: BeerGlass, light: boolean): string {
  const ink = light ? '#52647f' : '#ffffff', k = light ? 0.85 : 1;
  const o = (v: number) => (v * k).toFixed(2);
  const shine = `<g fill="#fff"><rect x="${kind === 'mug' ? 28 : 41}" y="34" width="6.500" height="${kind === 'mug' ? 62 : 30}" rx="3.250" opacity=".55"/><rect x="${kind === 'mug' ? 38 : 51}" y="34" width="2.600" height="${kind === 'mug' ? 46 : 22}" rx="1.300" opacity=".3"/></g>`;
  if (kind === 'mug') {
    return `<path d="M88 40H98Q115 40 115 57V79Q115 96 98 96H87" fill="none" stroke="${ink}" stroke-opacity="${o(0.2)}" stroke-width="11"/>`
      + `<path d="M89.500 34.500H98Q120.500 34.500 120.500 57V79Q120.500 101.500 98 101.500H87.500M89 45.500H98Q109.500 45.500 109.500 57V79Q109.500 90.500 98 90.500H88" fill="none" stroke="${ink}" stroke-opacity="${o(0.62)}" stroke-width="1.600"/>`
      + `<path d="M17 20H91L88 111Q87.500 122 77 122H31Q20.500 122 20 111Z" fill="${ink}" fill-opacity="${o(0.07)}" stroke="${ink}" stroke-opacity="${o(0.72)}" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M23 109Q24 114 31 114H77Q84 114 85 109L84.800 112Q84 119 77 119H31Q24 119 23.200 112Z" fill="${ink}" fill-opacity="${o(0.4)}"/>${shine}<rect x="77" y="40" width="3.400" height="58" rx="1.700" fill="#fff" opacity=".28"/>`;
  }
  return `<path d="M29.500 14H98.500C100.500 40 96 58 92 76C89.500 87 90 98 91.500 108Q93 122 82 122H46Q35 122 36.500 108C38 98 38.500 87 36 76C32 58 27.500 40 29.500 14Z" fill="${ink}" fill-opacity="${o(0.07)}" stroke="${ink}" stroke-opacity="${o(0.72)}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M41 112Q43 115 49 115H79Q85 115 87 112Q87.500 119 80 119H48Q40.500 119 41 112Z" fill="${ink}" fill-opacity="${o(0.4)}"/>${shine}<path d="M90 30Q90.500 48 85.500 66" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3" stroke-linecap="round"/>`;
}
/** Шапка пены 128×60 над краем бокала, с одним потёком */
export function foamArt(kind: BeerGlass, [hi, lo]: readonly [string, string]): string {
  const [x0, x1, y] = kind === 'mug' ? [15, 93, 24] : [27, 101, 20];
  const n = 6, step = (x1 - x0) / n;
  const puffs = Array.from({ length: n + 1 }, (_, i) => `<circle cx="${(x0 + 4 + i * (step - 1.3)).toFixed(1)}" cy="${y - 3 - [0, 4, 1, 6, 2, 5, 0][i]}" r="${[8, 9.5, 9, 10, 9, 9.5, 8][i]}"/>`).join('');
  return `<defs>${vgrad('fm', [0, hi], [0.62, hi], [1, lo])}</defs><g fill="url(#fm)"><g fill="${hi}">${puffs}</g><rect x="${x0 - 3}" y="${y - 6}" width="${x1 - x0 + 6}" height="13" rx="6.500"/><path d="M${x0 + 8} ${y}h11v21a5.500 5.500 0 0 1-11 0z"/><path d="M${x1 - 24} ${y}h8v12a4 4 0 0 1-8 0z"/></g>`
    + `<g fill="${lo}" opacity=".6"><circle cx="${x0 + 25}" cy="${y - 8}" r="2.200"/><circle cx="${x0 + 46}" cy="${y - 4}" r="1.600"/><circle cx="${x0 + 58}" cy="${y - 9}" r="2.400"/><circle cx="${x0 + 10}" cy="${y - 5}" r="1.500"/></g>`;
}
export const bubblesArt = () => `<g fill="#fff">${[[9, 12, 1.6], [24, 40, 2.2], [40, 8, 1.3], [52, 52, 1.9], [16, 66, 1.4], [34, 72, 1.8], [58, 26, 1.4], [46, 88, 1.3], [6, 92, 2], [28, 100, 1.2]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${i % 2 ? 0.75 : 0.5}"/>`).join('')}</g>`;

/* ---------- Коала ---------- */

export type KoalaMood = 'awake' | 'sleep' | 'look' | 'dizzy';
export function koalaArt(mood: KoalaMood): string {
  const tuft = (cx: number, from: number) => Array.from({ length: 6 }, (_, i) => { const t = ((from + i * 34) * Math.PI) / 180; return `<circle cx="${(cx + 17.5 * Math.cos(t)).toFixed(1)}" cy="${(43 + 17.5 * Math.sin(t)).toFixed(1)}" r="7"/>`; }).join('');
  const ear = (cx: number, from: number, dx: number) => `<g fill="#97a3b9"><circle cx="${cx}" cy="43" r="20"/>${tuft(cx, from)}</g><circle cx="${cx + dx}" cy="45" r="12.500" fill="#f3c3cd"/><circle cx="${cx + dx * 1.8}" cy="47.500" r="9" fill="#e6a5b4" opacity=".55"/>`;
  const eye = (x: number) => mood === 'sleep' ? `<path d="M${x - 6.500} 68.500q6.500 6 13 0" fill="none" stroke="#2a3042" stroke-width="3" stroke-linecap="round"/>`
    : mood === 'dizzy' ? `<path d="M${x - 5} 64l10 10m0-10l-10 10" stroke="#2a3042" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="${x}" cy="69" r="6.300" fill="#232838"/><circle cx="${x + (mood === 'look' ? 2.500 : 2)}" cy="66.600" r="2.200" fill="#fff"/><circle cx="${x - 2}" cy="71.500" r="1.100" fill="#fff" opacity=".7"/>`;
  return `<defs>${vgrad('kf', [0, '#c2ccdb'], [1, '#98a4ba'])}${vgrad('kn', [0, '#4a5168'], [1, '#1d2130'])}<clipPath id="kc"><circle cx="64" cy="64" r="64"/></clipPath></defs><g clip-path="url(#kc)"><ellipse cx="64" cy="130" rx="45" ry="29" fill="#8d99b0"/><ellipse cx="64" cy="133" rx="25" ry="21" fill="#dfe5ef"/></g><g transform="translate(4.500 5) scale(.93)">${ear(27, 110, 3)}${ear(101, -100, -3)}
  <path d="M64 32C89 32 106 48 106 71C106 94 87 107 64 107C41 107 22 94 22 71C22 48 39 32 64 32Z" fill="url(#kf)"/><path d="M57 34q3-8 7-9 0 5 3 6 3-3 6-3-1 5-3 7z" fill="#c2ccdb"/>
  <path d="M64 77C80 77 90 83 90 91C90 100 78 105 64 105C50 105 38 100 38 91C38 83 48 77 64 77Z" fill="#e4e9f1" opacity=".85"/>
  <ellipse cx="35" cy="84" rx="6.500" ry="4.200" fill="#f09aac" opacity="${mood === 'awake' ? 0.75 : 0.4}"/><ellipse cx="93" cy="84" rx="6.500" ry="4.200" fill="#f09aac" opacity="${mood === 'awake' ? 0.75 : 0.4}"/>${eye(43)}${eye(85)}
  <path d="M64 60C71.500 60 75 66.500 75 75C75 84 71 89 64 89C57 89 53 84 53 75C53 66.500 56.500 60 64 60Z" fill="url(#kn)"/><ellipse cx="60" cy="67" rx="3" ry="4.500" fill="#fff" opacity=".3"/>
  ${mood === 'awake' ? '<path d="M54.500 93.500Q64 101.500 73.500 93.500" fill="none" stroke="#3a4056" stroke-width="2.600" stroke-linecap="round"/>' : mood === 'dizzy' ? '<path d="M55 98q4.500-5 9 0t9 0" fill="none" stroke="#3a4056" stroke-width="2.400" stroke-linecap="round"/>' : '<path d="M59 95.500q5 3 10 0" fill="none" stroke="#3a4056" stroke-width="2.400" stroke-linecap="round"/>'}
  ${mood === 'sleep' ? '<g fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M62 13h8l-8 9h8" opacity=".9"/><path d="M75 3h6l-6 7h6" opacity=".55"/></g>' : ''}</g>`;
}
/** Закрытые веки поверх открытых глаз - моргание */
export const koalaBlinkArt = () => `<g><circle cx="43" cy="69" r="7.600" fill="#a9b5c8"/><circle cx="85" cy="69" r="7.600" fill="#a9b5c8"/><path d="M36.500 70q6.500 5 13 0M78.500 70q6.500 5 13 0" fill="none" stroke="#2a3042" stroke-width="2.800" stroke-linecap="round"/></g>`;

/* ---------- Пластинка ---------- */

export const vinylArt = () => `<defs><radialGradient id="v">${stops([0, '#26262c'], [0.6, '#141418'], [0.97, '#0a0a0d'], [1, '#2c2c33'])}</radialGradient></defs><circle cx="64" cy="64" r="64" fill="url(#v)"/><g fill="none" stroke="#fff">${Array.from({ length: 15 }, (_, i) => `<circle cx="64" cy="64" r="${28 + i * 2.300}" stroke-opacity="${i % 5 === 4 ? 0.02 : 0.075}" stroke-width=".7"/>`).join('')}</g>`;
/** Яблоко 50×50: рисунок несимметричный, иначе вращения не видно */
export const labelArt = (a: string, b: string) => `<defs><linearGradient id="l" x2="1" y2="1">${stops([0, a], [1, b])}</linearGradient></defs><circle cx="25" cy="25" r="25" fill="url(#l)"/><path d="M25 0A25 25 0 0 1 50 25H25Z" fill="#fff" opacity=".2"/><path d="M25 50A25 25 0 0 1 0 25H25Z" fill="#000" opacity=".14"/><circle cx="25" cy="25" r="21" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>
  <path d="M15 13.500h20M18.500 17h13" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".9"/><path d="M19 37h12" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".6"/><circle cx="25" cy="25" r="4.200" fill="#0d0d10"/><circle cx="25" cy="25" r="2" fill="#d6d6de"/>`;
/** Тонарм: ось в точке 114, 12. Без поворота игла стоит на дорожке */
export const armArt = (light: boolean) => `<defs><linearGradient id="ar">${stops([0, light ? '#8d95a6' : '#ffffff'], [1, light ? '#5c6474' : '#a9afbd'])}</linearGradient></defs><circle cx="114" cy="12" r="11" fill="#2b2d35"/><circle cx="114" cy="12" r="10.500" fill="none" stroke="#fff" stroke-opacity=".16"/><path d="M114 12L111 50L99 72" fill="none" stroke="url(#ar)" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/><rect x="92" y="69" width="9.500" height="15" rx="2.500" fill="#e7e9f0" transform="rotate(28 97 76)"/><rect x="94" y="71" width="5.500" height="4" rx="1" fill="#3a3d48" transform="rotate(28 97 76)"/><circle cx="114" cy="12" r="5" fill="url(#ar)"/>`;

/* ---------- Замок ---------- */

export const lockBodyArt = (top: string, bottom: string, hole: string, rim: string) => `<defs>${vgrad('lb', [0, top], [1, bottom])}</defs><rect x="16" y="50" width="96" height="74" rx="24" fill="url(#lb)"/><rect x="16.750" y="50.750" width="94.500" height="72.500" rx="23.250" fill="none" stroke="${rim}" stroke-width="1.500"/><circle cx="64" cy="81" r="8.500" fill="${hole}"/><path d="M60.500 84h7l2.200 15.500a2.500 2.500 0 0 1-2.500 2.800h-6.400a2.500 2.500 0 0 1-2.500-2.800z" fill="${hole}"/>`;
export const shackleArt = (c1: string, c2: string) => `<defs><linearGradient id="sh">${stops([0, c1], [0.35, c2], [1, c1])}</linearGradient></defs><path d="M39 62V33A25 25 0 0 1 89 33V62" fill="none" stroke="url(#sh)" stroke-width="12" stroke-linecap="round"/>`;

/* ---------- Чёрная дыра ---------- */

/** Диск 200×200 с прожилками: сжатый по вертикали, он вращается и мерцает. a, b - цвета, m - яркость */
export const accretionArt = (a: string, b: string, m: number) => {
  const arc = (r: number, from: number, len: number, w: number, c: string, o: number) => { const f = (from * Math.PI) / 180, t = ((from + len) * Math.PI) / 180;
    return `<path d="M${(100 + r * Math.cos(f)).toFixed(1)} ${(100 + r * Math.sin(f)).toFixed(1)}A${r} ${r} 0 ${len > 180 ? 1 : 0} 1 ${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-opacity="${(o * m).toFixed(2)}"/>`; };
  const hot = mix(a, '#ffffff', 0.72);
  return `<defs><radialGradient id="ac">${stops([0.36, hot, 0], [0.39, '#ffffff', m], [0.5, hot, 0.95 * m], [0.63, a, 0.85 * m], [0.82, b, 0.45 * m], [1, b, 0])}</radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#ac)"/><g fill="none" stroke-linecap="round">`
    + [[46, 10, 90, 4, mix(b, '#000000', 0.35), 0.4], [52, 160, 120, 4, mix(b, '#000000', 0.35), 0.45], [60, 40, 90, 4, mix(b, '#000000', 0.45), 0.5], [62, 210, 100, 3, '#fff', 0.7], [70, 300, 130, 3, hot, 0.7], [70, 110, 80, 5, mix(b, '#000000', 0.5), 0.5], [79, 20, 100, 3, hot, 0.6], [80, 190, 80, 4, mix(b, '#000000', 0.5), 0.45], [89, 250, 90, 2.5, a, 0.6], [89, 60, 80, 2, hot, 0.45]].map(([r, f, l, w, c, o]) => arc(r as number, f as number, l as number, w as number, c as string, o as number)).join('') + '</g>';
};

/** Прежняя ракета, 64×64: летит носом вправо-вверх, поэтому рисунок стоит прямо, а поворачивает его кнопка */
export const rocketClassicArt = (p: Palette, light: boolean) => {
  const body = light ? '#f7f8fb' : '#eef1f7', shade = light ? '#d5dae4' : '#c9d0de';
  return `<path d="M19 34 9 44v7l10-5zM45 34l10 10v7l-10-5z" fill="${p.powerOnEnd}"/><path d="M32 3c10 8 14 19 14 31v11H18V34C18 22 22 11 32 3z" fill="${body}"/>`
    + `<path d="M32 3c10 8 14 19 14 31v11h-7V34c0-12-2-22-7-31z" fill="${shade}"/><path d="M32 3c4.5 3.6 7.7 8 9.8 13H22.2C24.3 11 27.5 6.6 32 3z" fill="${p.powerOnEnd}"/>`
    + `<circle cx="32" cy="27" r="6.5" fill="${shade}"/><circle cx="32" cy="27" r="4.5" fill="${p.powerOnStart}"/><circle cx="30.5" cy="25.5" r="1.4" fill="#fff" opacity=".8"/>`
    + `<path d="M29 45h6v8h-6z" fill="${p.powerOnEnd}" opacity=".9"/><path d="M26 45h12l-2 5h-8z" fill="#5b6475"/>`;
};
