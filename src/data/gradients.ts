// Шаблоны фона: свет на тёмном или светлом поле и фотографии.
//
// Шаблон - это свет, а не цветные пятна: один-два близких оттенка заходят из-за края окна и гаснут к середине, где
// стоят карточки и кнопка. Поэтому текст читается, а стеклу есть что преломлять.

import type { Background, Scheme } from '../lib/types';

export interface GradientPreset {
  id: string;
  name: string;
  scheme: Scheme;
  bg: Partial<Background>;
}

type Light = [color: string, x: number, y: number, width: number, height?: number];
/** Свет: цвет, центр и размеры в % окна. Первый - сверху. Лёгкое зерно убирает полосы на длинных переходах */
const light = (color: string, ...lights: Light[]): Partial<Background> => ({
  kind: 'mesh', color, noise: 4, blobs: lights.map(([c, x, y, size, height]) => ({ color: c, x, y, size, ...(height ? { height } : null) }))
});
/** Живой фон: тот же свет медленно перетекает */
const flow = (bg: Partial<Background>, speed = 36): Partial<Background> => ({ ...bg, animation: 'flow', animSpeed: speed });
/** Край планеты: дуга света над тёмным диском, центр которого далеко под окном */
export const arc = (color: string, disc: string, rim: string, glow: string, haze: string): Partial<Background> => ({
  kind: 'radial', radialShape: 'circle', radialX: 50, radialY: 150, color, noise: 4, stops: [
    { color: disc, pos: 0 }, { color: disc, pos: 37 }, { color: rim, pos: 40 }, { color: glow, pos: 41.5 }, { color: haze, pos: 48 }, { color, pos: 68 }
  ]
});

/** Небо: ровные полосы света от верхнего края к нижнему */
const sky = (...stops: [string, number][]): Partial<Background> => ({ kind: 'linear', angle: 180, color: stops[0][0], noise: 4, stops: stops.map(([color, pos]) => ({ color, pos })) });
/** Планета над головой: та же дуга света, но у верхнего края окна */
const zenith = (color: string, disc: string, rim: string, glow: string, haze: string): Partial<Background> => ({ ...arc(color, disc, rim, glow, haze), radialY: -62 });

export const GRADIENTS: GradientPreset[] = [
  // Тёмные
  { id: 'horizon', name: 'Горизонт', scheme: 'dark', bg: arc('#05070d', '#04060b', '#a9c8ff', '#3f6fdc', '#142552') },
  { id: 'spotlight', name: 'Софит', scheme: 'dark', bg: light('#08090b', ['#5d6675', 50, -16, 46, 62], ['#23272f', 50, -8, 105, 78]) },
  { id: 'graphite', name: 'Графит', scheme: 'dark', bg: light('#0b0c0e', ['#2b2f36', 18, -12, 95, 82], ['#17191d', 100, 110, 80, 70]) },
  { id: 'polar', name: 'Полярный свет', scheme: 'dark', bg: flow(light('#040a0d', ['#22a489', 18, -14, 66, 58], ['#176b84', 66, -16, 74, 66], ['#1c3168', 106, 8, 66, 92])) },
  { id: 'indigo', name: 'Индиго', scheme: 'dark', bg: light('#080914', ['#4a50c4', 88, -14, 84, 82], ['#25296a', 36, -10, 96, 78], ['#191c47', 0, 110, 90, 70]) },
  { id: 'lagoon', name: 'Лагуна', scheme: 'dark', bg: flow(light('#041014', ['#11707c', 12, 108, 78, 62], ['#0b4657', 70, 116, 90, 66], ['#0a2c3c', 88, -10, 70, 54])) },
  { id: 'pine', name: 'Хвоя', scheme: 'dark', bg: light('#070c0a', ['#2d6b50', 100, -12, 90, 86], ['#173528', 28, -14, 90, 70], ['#143024', 6, 112, 90, 66]) },
  { id: 'ember', name: 'Закат', scheme: 'dark', bg: light('#0c090d', ['#f0854a', 50, 118, 78, 32], ['#a5413f', 50, 116, 120, 52], ['#3f1f3f', 50, 108, 170, 88]) },
  { id: 'velvet', name: 'Бархат', scheme: 'dark', bg: light('#0f0709', ['#8f2440', 90, -12, 86, 82], ['#481324', 32, -10, 96, 74], ['#340e1b', 0, 112, 90, 70]) },
  { id: 'copper', name: 'Медь', scheme: 'dark', bg: light('#0f0b09', ['#8a4c2b', 4, -12, 76, 70], ['#3c2318', 62, -14, 90, 66], ['#24160f', 100, 112, 80, 58]) },
  { id: 'dusk', name: 'Сумерки', scheme: 'dark', bg: light('#0b0c16', ['#a45d72', 50, 122, 130, 42], ['#4b4175', 50, 114, 170, 78], ['#1a2146', 50, -10, 150, 80]) },
  { id: 'plum', name: 'Слива', scheme: 'dark', bg: light('#0d0912', ['#6d3a86', 8, -12, 86, 82], ['#33204c', 74, -10, 96, 74], ['#291938', 100, 112, 90, 70]) },
  { id: 'abyss', name: 'Глубина', scheme: 'dark', bg: light('#030810', ['#2c6ea3', 50, -22, 62, 62], ['#123a63', 50, -14, 110, 84], ['#061527', 50, 112, 130, 50]) },
  { id: 'smoke', name: 'Дым', scheme: 'dark', bg: light('#0c0c0c', ['#3a3733', 92, 104, 84, 74], ['#232220', 20, -12, 96, 72]) },
  { id: 'dawn-arc', name: 'Рассвет на орбите', scheme: 'dark', bg: arc('#090708', '#070506', '#ffd9b0', '#d9703f', '#44202a') },
  { id: 'aurora-arc', name: 'Изумрудная дуга', scheme: 'dark', bg: arc('#040908', '#030706', '#b9f5dc', '#229a77', '#0c3a35') },
  { id: 'midnight', name: 'Полночь', scheme: 'dark', bg: sky(['#03050c', 0], ['#081226', 42], ['#12284f', 78], ['#28518c', 100]) },
  { id: 'blue-hour', name: 'Синий час', scheme: 'dark', bg: sky(['#0a1130', 0], ['#1b2352', 38], ['#372b58', 64], ['#5c3555', 84], ['#8d4b42', 100]) },
  { id: 'cobalt', name: 'Кобальт', scheme: 'dark', bg: light('#04060d', ['#1f58ff', 50, -30, 76, 58], ['#0d2a80', 50, -18, 126, 84]) },
  { id: 'ultraviolet', name: 'Ультрафиолет', scheme: 'dark', bg: light('#08060f', ['#7a3cff', 4, 110, 66, 62], ['#3a1c86', 20, 116, 110, 86], ['#1b1140', 96, -10, 80, 60]) },
  { id: 'cherry', name: 'Вишня', scheme: 'dark', bg: light('#0d0508', ['#e0315c', 104, 108, 62, 58], ['#6d1533', 90, 112, 110, 84], ['#2a0c1a', 4, -10, 84, 62]) },
  { id: 'amber', name: 'Янтарь', scheme: 'dark', bg: light('#0c0905', ['#c77b14', 96, -20, 64, 58], ['#573408', 84, -14, 108, 82], ['#241707', 0, 112, 90, 62]) },
  { id: 'two-lights', name: 'Два света', scheme: 'dark', bg: light('#07090c', ['#0f7f86', -8, 38, 52, 96], ['#c4551f', 108, 62, 50, 92]) },
  { id: 'zenith', name: 'Планета над головой', scheme: 'dark', bg: zenith('#06070d', '#04050a', '#d9ccff', '#7657dc', '#251a4d') },

  // Светлые
  { id: 'mist', name: 'Туман', scheme: 'light', bg: light('#eef1f4', ['#ffffff', 24, -10, 90, 74], ['#d3dce6', 96, 108, 100, 78]) },
  { id: 'pearl', name: 'Жемчуг', scheme: 'light', bg: light('#f2f0ec', ['#ffffff', 30, -8, 84, 70], ['#ddd8cf', 90, 112, 100, 74], ['#e6e8ee', 0, 104, 70, 56]) },
  { id: 'sky', name: 'Небо', scheme: 'light', bg: light('#edf4fb', ['#b5d3f2', 50, -20, 130, 82], ['#ffffff', 50, 112, 130, 62]) },
  { id: 'dawn', name: 'Рассвет', scheme: 'light', bg: light('#f8f2f1', ['#ffcfae', 50, 122, 120, 48], ['#f6c6cb', 50, 118, 170, 78], ['#d5dff2', 50, -14, 150, 74]) },
  { id: 'glacier', name: 'Лёд', scheme: 'light', bg: flow(light('#eef6f8', ['#b7dfe8', 10, -12, 84, 72], ['#ffffff', 60, 40, 60, 50], ['#c5d5ef', 100, 106, 90, 74])) },
  { id: 'sage', name: 'Шалфей', scheme: 'light', bg: light('#f0f4f0', ['#c4d9cb', 96, -10, 96, 80], ['#ffffff', 20, 30, 70, 60], ['#dfe6d3', 0, 110, 90, 60]) },
  { id: 'linen', name: 'Лён', scheme: 'light', bg: light('#f5f1ea', ['#e6d3b8', 96, 110, 100, 74], ['#ffffff', 24, -8, 90, 72]) },
  { id: 'lilac', name: 'Сирень', scheme: 'light', bg: light('#f4f1f8', ['#d8c9ec', 8, -12, 92, 78], ['#ffffff', 70, 36, 64, 54], ['#cfd6f0', 100, 110, 88, 66]) },
  { id: 'blush', name: 'Пудра', scheme: 'light', bg: light('#f9f2f1', ['#f1cdca', 92, -12, 96, 80], ['#ffffff', 26, 26, 70, 56], ['#f1e0d2', 4, 112, 90, 60]) },
  { id: 'stone', name: 'Камень', scheme: 'light', bg: light('#e9eaec', ['#ffffff', 50, -18, 100, 70], ['#cfd2d7', 50, 118, 140, 64]) },
  { id: 'clear-day', name: 'Ясный день', scheme: 'light', bg: sky(['#9cc8f5', 0], ['#c6e0fa', 38], ['#e6f2fd', 72], ['#f7fbff', 100]) },
  { id: 'evening', name: 'Вечернее небо', scheme: 'light', bg: sky(['#cdd3f3', 0], ['#e4d6ef', 40], ['#f8dcdc', 74], ['#ffe3c4', 100]) },
  { id: 'mint', name: 'Мята', scheme: 'light', bg: light('#eef8f4', ['#a4e3cb', 8, 112, 84, 72], ['#ffffff', 34, 6, 80, 60], ['#cdeaf0', 100, -10, 84, 66]) },
  { id: 'peach', name: 'Персик', scheme: 'light', bg: light('#fdf4ee', ['#ffbf98', 100, -16, 78, 70], ['#ffffff', 28, 30, 70, 58], ['#ffdcd0', 6, 112, 92, 62]) },
  { id: 'butter', name: 'Сливочный', scheme: 'light', bg: light('#fcf8ec', ['#f7dc8f', 50, -30, 108, 74], ['#ffffff', 50, 60, 90, 60]) }
];

export const gradientById = (id: string) => GRADIENTS.find((g) => g.id === id);

/* ---------- Фотографии ---------- */

export interface Photo { id: string; name: string; scheme: Scheme; tone: string }

/** Бесплатные фото с Unsplash (images.unsplash.com разрешает прямые ссылки) */
export const PHOTOS: Photo[] = [
  { id: '1531366936337-7c912a4589a7', name: 'Северное сияние', scheme: 'dark', tone: '#0b1a2e' },
  { id: '1483347756197-71ef80e95f73', name: 'Сияние над лесом', scheme: 'dark', tone: '#06120f' },
  { id: '1519681393784-d120267933ba', name: 'Млечный Путь', scheme: 'dark', tone: '#0d1422' },
  { id: '1477346611705-65d1883cee1e', name: 'Горы в сумерках', scheme: 'dark', tone: '#1a1420' },
  { id: '1540959733332-eab4deabeeaf', name: 'Токио', scheme: 'dark', tone: '#0c0b18' },
  { id: '1511884642898-4c92249e20b6', name: 'Туманный лес', scheme: 'dark', tone: '#121612' },
  { id: '1663970206579-c157cba7edda', name: 'Синие волны', scheme: 'dark', tone: '#070818' },
  { id: '1542401886-65d6c61db217', name: 'Дюны', scheme: 'light', tone: '#d9a77a' },
  { id: '1507295386538-ddd5e86cd597', name: 'Бирюзовое море', scheme: 'light', tone: '#5ac1c4' },
  { id: '1454496522488-7a8e488e8606', name: 'Заснеженные пики', scheme: 'light', tone: '#d8e2ee' },
  { id: '1571564756948-51c10b7f058e', name: 'Туманное озеро', scheme: 'light', tone: '#d7dde3' },
  { id: '1505051508008-923feaf90180', name: 'Бирюзовый закат', scheme: 'dark', tone: '#0f2a33' }
];

export const photoUrl = (id: string, w = 1920) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;
export const photoThumb = (id: string) => `https://images.unsplash.com/photo-${id}?w=320&h=200&q=60&auto=format&fit=crop`;
export const photoById = (id: string) => PHOTOS.find((p) => p.id === id);
