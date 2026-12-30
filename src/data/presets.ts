// Готовые темы конструктора. Каждая собирается из настроек по умолчанию + изменений,
// поэтому её можно открыть, поменять что угодно и сохранить как свою.

import { deepMerge, makeBackground, styledBase } from '../lib/defaults';
import type { DeepPartial, Palette, ThemeConfig } from '../lib/types';
import { gradientById } from './gradients';
import { paletteById } from './palettes';

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  tags: string[];
  build: () => ThemeConfig;
}

const grad = (id: string) => gradientById(id)!.bg;
const pal = (id: string) => paletteById(id)!;

function make(name: string, description: string, paletteId: string | { light: Palette; dark: Palette }, patch: DeepPartial<ThemeConfig>): ThemeConfig {
  const base = styledBase();
  const p = typeof paletteId === 'string' ? pal(paletteId) : paletteId;
  const cfg = deepMerge(base, { name, description, palette: { light: p.light, dark: p.dark }, ...patch } as DeepPartial<ThemeConfig>);
  cfg.background.light = makeBackground(cfg.background.light);
  cfg.background.dark = makeBackground(cfg.background.dark);
  return cfg;
}

export const PRESETS: ThemePreset[] = [
  {
    id: 'eclipse', name: 'Затмение', tags: ['тёмная', 'монохром'],
    description: 'Чёрный диск, из-за которого выходит белый свет. Ни одного цвета, кроме жемчужного',
    build: () => make('Затмение', 'Чёрный диск и белый свет', 'pearl', {
      mode: 'dark',
      background: { dark: grad('spotlight') },
      map: { show: false },
      surfaces: { opacity: 42, blur: 26, saturate: 110, radius: 0.95, sidebarIcons: 'line', navActive: 'fill', selected: 'spotlight', buttons: 'soft' },
      shadows: { preset: 'layered', intensity: 80 },
      power: { style: 'eclipse', size: 108, glow: 0 },
      motion: { entrance: 'blur', popups: 'spring' }
    })
  },
  {
    id: 'horizon', name: 'Горизонт', tags: ['светлая и тёмная', 'стекло'],
    description: 'Рассвет на орбите: дуга света под кнопкой, холодное стекло и тонкое светящееся кольцо',
    build: () => make('Горизонт', 'Дуга света над краем планеты', 'glacier', {
      background: { dark: { ...grad('horizon'), pattern: 'stars', patternOpacity: 80 }, light: grad('sky') },
      map: { show: false },
      surfaces: { opacity: 34, blur: 24, saturate: 150, radius: 1, sidebarIcons: 'line', navActive: 'capsule', selected: 'glow', buttons: 'pill' },
      shadows: { preset: 'ambient', intensity: 60 },
      power: { style: 'ring', glow: 35, glowSize: 170 },
      flags: { style: 'round', size: 22 },
      motion: { entrance: 'rise', popups: 'spring' }
    })
  },
  {
    id: 'liquid', name: 'Жидкое стекло', tags: ['преломление', 'капля'],
    description: 'Карточки преломляют линии фона у кромки, списки выходят каплей из кнопок, тумблер вместо круга',
    build: () => make('Жидкое стекло', 'Стекло, которое гнёт фон', 'ocean-deep', {
      background: {
        dark: { ...grad('lagoon'), animation: 'none', pattern: 'topo', patternOpacity: 34, patternFade: false },
        light: { ...grad('glacier'), animation: 'none', pattern: 'topo', patternOpacity: 24, patternFade: false }
      },
      map: { show: false },
      surfaces: { opacity: 26, blur: 1, saturate: 150, radius: 1.15, liquid: true, liquidProfile: 'fold', liquidStrength: 30, liquidEdge: 12, liquidFoldBlur: 1.5,
        sidebarIcons: 'solid', navActive: 'liquid', navOpacity: 22, selected: 'glow', buttons: 'liquid' },
      shadows: { preset: 'layered', intensity: 90 },
      power: { style: 'toggle', toggleLook: 'glass', glow: 0 },
      motion: { popups: 'goo', click: 'echo' }
    })
  },
  {
    id: 'graphite', name: 'Графит', tags: ['минимализм', 'без размытия'],
    description: 'Ровный графит, тонкие рамки и один барвинковый акцент. Лёгкая тема и для слабых компьютеров',
    build: () => make('Графит', 'Графит и барвинок', 'graphite', {
      background: { dark: grad('graphite'), light: grad('stone') },
      map: { show: false },
      surfaces: { fill: 'solid', opacity: 100, blur: 0, radius: 0.7, highlight: false, sidebar: 'solid', sidebarIcons: 'solid', navActive: 'solid', selected: 'outline', hover: 'border', buttons: 'app' },
      shadows: { preset: 'soft', intensity: 70 },
      power: { style: 'minimal', glow: 0 },
      motion: { entrance: 'fade', easing: 'snappy' }
    })
  },
  {
    id: 'pearl', name: 'Жемчуг', tags: ['светлая и тёмная', 'шар света'],
    description: 'Тёплый белый на тёплом чёрном. На стеклянном тумблере - шар, внутри которого закручивается свет',
    build: () => make('Жемчуг', 'Тёплый белый и шар света', 'pearl', {
      background: { dark: grad('smoke'), light: grad('pearl') },
      map: { show: false },
      surfaces: { opacity: 48, blur: 24, saturate: 115, radius: 1.05, sidebarIcons: 'tone', navActive: 'capsule', selected: 'tint', buttons: 'pill' },
      shadows: { preset: 'floating', intensity: 80 },
      power: { style: 'toggle', toggleLook: 'orb', glow: 0 },
      flags: { style: 'round', size: 22 },
      motion: { entrance: 'rise', popups: 'goo', click: 'shine' }
    })
  },
  {
    id: 'pine', name: 'Хвоя', tags: ['светлая и тёмная', 'карта высот'],
    description: 'Хвойный лес с горизонталями топографической карты, от кнопки расходятся тонкие кольца',
    build: () => make('Хвоя', 'Лес и линии высот', 'forest', {
      background: { dark: { ...grad('pine'), pattern: 'topo', patternOpacity: 26 }, light: { ...grad('sage'), pattern: 'topo', patternOpacity: 22 } },
      map: { show: false },
      surfaces: { opacity: 58, blur: 20, radius: 0.9, sidebarIcons: 'tone', navActive: 'fill', selected: 'tint', buttons: 'soft' },
      shadows: { preset: 'layered', intensity: 80 },
      power: { style: 'waves', glow: 0 },
      flags: { style: 'edge', size: 84, opacity: 90 },
      motion: { entrance: 'rise' }
    })
  },
  {
    id: 'sunset', name: 'Закат', tags: ['светлая и тёмная', 'тёплая'],
    description: 'Полоса заката у нижнего края окна, внутри кнопки медленно переливается тот же свет',
    build: () => make('Закат', 'Последний свет у горизонта', 'sunset', {
      background: { dark: grad('ember'), light: grad('dawn') },
      map: { show: false },
      surfaces: { opacity: 44, blur: 26, saturate: 150, radius: 1.1, sidebarIcons: 'solid', navActive: 'gradient', selected: 'gradient', buttons: 'power' },
      shadows: { preset: 'floating', intensity: 70 },
      power: { style: 'aura', glow: 40, glowSize: 180 },
      motion: { entrance: 'scale', popups: 'spring', click: 'ripple', clickOpacity: 40 }
    })
  },
  {
    id: 'indigo', name: 'Индиго', tags: ['светлая и тёмная', 'сфера'],
    description: 'Глубокий синий со звёздами, сфера из частиц и цвета флагов, которые светятся на краю карточек',
    build: () => make('Индиго', 'Синяя глубина и сфера из частиц', 'indigo', {
      background: { dark: { ...grad('indigo'), pattern: 'stars', patternOpacity: 90 }, light: grad('lilac') },
      map: { show: false },
      surfaces: { opacity: 40, blur: 26, saturate: 150, radius: 1, sidebarIcons: 'tone', navActive: 'glow', selected: 'glow', buttons: 'app' },
      shadows: { preset: 'ambient', intensity: 70 },
      power: { style: 'sphere', size: 108 },
      flags: { style: 'aura', size: 130, opacity: 42, blur: 20 },
      motion: { entrance: 'blur', popups: 'spring' }
    })
  },
  {
    id: 'mist', name: 'Туман', tags: ['светлая и тёмная', 'спокойная'],
    description: 'Ни одного яркого пятна: матовые карточки, мягкие тени, стеклянная кнопка',
    build: () => make('Туман', 'Белое на сером', 'slate', {
      background: { light: grad('mist'), dark: grad('graphite') },
      map: { show: false },
      surfaces: { opacity: 70, blur: 18, saturate: 110, radius: 1, sidebar: 'cards', sidebarIcons: 'line', navActive: 'solid', selected: 'outline', buttons: 'pill' },
      shadows: { preset: 'floating', intensity: 75 },
      power: { style: 'glass', glow: 0 },
      motion: { entrance: 'fade' }
    })
  },
  {
    id: 'velvet', name: 'Бархат', tags: ['светлая и тёмная', 'нить'],
    description: 'Тёмный бордовый бархат и вертикальный тумблер с нитью, которая загорается при подключении',
    build: () => make('Бархат', 'Бордо и горящая нить', 'burgundy', {
      background: { dark: grad('velvet'), light: grad('blush') },
      map: { show: false },
      surfaces: { opacity: 46, blur: 24, saturate: 140, radius: 0.85, sidebarIcons: 'solid', navActive: 'bar', selected: 'spotlight', buttons: 'soft' },
      shadows: { preset: 'layered', intensity: 90 },
      power: { style: 'toggle', toggleLook: 'filament', toggleVertical: true, glow: 0 },
      motion: { entrance: 'rise', popups: 'goo' }
    })
  },
  {
    id: 'polar', name: 'Полярный свет', tags: ['живой фон', 'глобус'],
    description: 'Северное сияние медленно перетекает у верхнего края, кнопка - вращающийся глобус',
    build: () => make('Полярный свет', 'Живое сияние и глобус', 'aurora', {
      background: { dark: grad('polar'), light: grad('glacier') },
      map: { show: false },
      surfaces: { opacity: 36, blur: 28, saturate: 160, radius: 1, sidebarIcons: 'line', navActive: 'capsule', selected: 'aurora', buttons: 'pill' },
      shadows: { preset: 'ambient', intensity: 60 },
      power: { style: 'globe', size: 108, glow: 30 },
      motion: { entrance: 'blur' }
    })
  },
  {
    id: 'launch', name: 'Старт', tags: ['светлая и тёмная', 'ракета'],
    description: 'Полуночное небо со звёздами, ракета ждёт на площадке и взлетает при подключении',
    build: () => make('Старт', 'Ночное небо и ракета', 'cobalt', {
      background: { dark: { ...grad('midnight'), pattern: 'stars', patternOpacity: 90 }, light: grad('clear-day') },
      map: { show: false },
      surfaces: { opacity: 40, blur: 24, saturate: 140, radius: 1, sidebarIcons: 'solid', navActive: 'tile', selected: 'halo', buttons: 'glow' },
      shadows: { preset: 'floating', intensity: 80 },
      power: { style: 'rocket', size: 112, glow: 0 },
      flags: { style: 'round', size: 22 },
      motion: { entrance: 'rise', popups: 'spring', click: 'orbit' }
    })
  },
  {
    id: 'taproom', name: 'Янтарное', tags: ['светлая и тёмная', 'бокал'],
    description: 'Тёплый свет барной лампы. При подключении бокал наполняется и поднимается пена',
    build: () => make('Янтарное', 'Барная лампа и полный бокал', 'amber', {
      background: { dark: grad('amber'), light: grad('butter') },
      map: { show: false },
      surfaces: { opacity: 52, blur: 22, saturate: 130, radius: 0.9, sidebarIcons: 'tone', navActive: 'beam', selected: 'bar', buttons: 'app' },
      shadows: { preset: 'deep', intensity: 70 },
      power: { style: 'beer', size: 112, glow: 0 },
      motion: { entrance: 'rise', popups: 'goo', click: 'fill' }
    })
  },
  {
    id: 'event-horizon', name: 'Горизонт событий', tags: ['тёмная', 'чёрная дыра'],
    description: 'Пустота, звёзды и раскалённый диск вокруг чёрной дыры. Интерфейс почти без цвета, чтобы её не заслонять',
    build: () => make('Горизонт событий', 'Пустота и раскалённый диск', 'orange', {
      mode: 'dark',
      background: { dark: { kind: 'solid', color: '#050506', pattern: 'stars', patternOpacity: 100, patternFade: false } },
      map: { show: false },
      surfaces: { opacity: 34, blur: 16, saturate: 100, radius: 0.85, sidebarIcons: 'line', navActive: 'dot', selected: 'neutral', buttons: 'ring' },
      shadows: { preset: 'none' },
      power: { style: 'blackhole', size: 118, glow: 0 },
      motion: { entrance: 'blur', popups: 'fade', click: 'glow' }
    })
  },
  {
    id: 'side-a', name: 'Сторона А', tags: ['светлая и тёмная', 'пластинка'],
    description: 'Бирюзовый свет слева, медный справа, как в кино. Пластинка крутится, пока вы подключены',
    build: () => make('Сторона А', 'Бирюза, медь и пластинка', 'cinema', {
      background: { dark: grad('two-lights'), light: grad('mist') },
      map: { show: false },
      surfaces: { opacity: 44, blur: 28, saturate: 150, radius: 0.8, sidebarIcons: 'gradient', navActive: 'fill', selected: 'power', buttons: 'power' },
      shadows: { preset: 'duo', intensity: 60 },
      power: { style: 'vinyl', size: 116, glow: 0 },
      motion: { entrance: 'slide', popups: 'spring', click: 'double' }
    })
  },
  {
    id: 'eucalyptus', name: 'Эвкалипт', tags: ['светлая и тёмная', 'коала'],
    description: 'Мятный воздух и коала на кнопке: спит, пока вы не в сети, и просыпается при подключении. Иконки меню цветные',
    build: () => make('Эвкалипт', 'Мята и сонная коала', 'mint', {
      background: { dark: grad('pine'), light: grad('mint') },
      map: { show: false },
      surfaces: { opacity: 60, blur: 20, saturate: 130, radius: 1.25, sidebar: 'cards', sidebarIcons: 'color', navActive: 'tile', selected: 'tint', buttons: 'pill' },
      shadows: { preset: 'floating', intensity: 70 },
      power: { style: 'koala', size: 116, glow: 0 },
      flags: { style: 'round', size: 22 },
      motion: { easing: 'spring', entrance: 'pop', popups: 'spring', click: 'ripple' }
    })
  },
  {
    id: 'lava', name: 'Лава', tags: ['светлая и тёмная', 'лавовая лампа'],
    description: 'Ультрафиолет из нижнего угла, а в кнопке медленно всплывают и сливаются тёплые капли',
    build: () => make('Лава', 'Ультрафиолет и тёплые капли', 'ultraviolet', {
      background: { dark: grad('ultraviolet'), light: grad('evening') },
      map: { show: false },
      surfaces: { opacity: 38, blur: 28, saturate: 165, radius: 1.1, sidebarIcons: 'gradient', navActive: 'capsule', selected: 'gradient', buttons: 'power' },
      shadows: { preset: 'ambient', intensity: 65 },
      power: { style: 'lava', size: 110, glow: 25 },
      motion: { entrance: 'scale', popups: 'goo', click: 'ripple' }
    })
  },
  {
    id: 'day-night', name: 'День и ночь', tags: ['светлая и тёмная', 'тумблер'],
    description: 'Днём ясное небо, ночью синий час. Тумблер переводит солнце в луну над холмами',
    build: () => make('День и ночь', 'Небо и тумблер с солнцем', 'peach', {
      background: { dark: grad('blue-hour'), light: grad('clear-day') },
      map: { show: false },
      surfaces: { opacity: 44, blur: 26, saturate: 145, radius: 1.1, sidebarIcons: 'solid', navActive: 'glow', selected: 'solid', buttons: 'pill' },
      shadows: { preset: 'floating', intensity: 75 },
      power: { style: 'daynight', glow: 0 },
      motion: { entrance: 'rise', popups: 'spring', click: 'shine' }
    })
  },
  {
    id: 'vault', name: 'Сейф', tags: ['минимализм', 'без размытия'],
    description: 'Матовый графит, чёткие края и один оранжевый акцент. Замок защёлкивается при подключении',
    build: () => make('Сейф', 'Графит, апельсин и замок', 'orange', {
      background: { dark: grad('graphite'), light: grad('stone') },
      map: { show: false },
      surfaces: { fill: 'solid', opacity: 100, blur: 0, radius: 0.55, highlight: false, sidebar: 'solid', sidebarIcons: 'solid', navActive: 'outline', selected: 'solid', selectedHover: 'none', hover: 'border', buttons: 'app' },
      shadows: { preset: 'crisp', intensity: 90 },
      power: { style: 'lock', glow: 0 },
      motion: { entrance: 'fade', easing: 'snappy', click: 'orbit' }
    })
  },
  {
    id: 'cherry', name: 'Вишня', tags: ['светлая и тёмная', 'жемчужина'],
    description: 'Вишнёвый свет из угла, жемчужина вместо круга и тонкие рамки с градиентом',
    build: () => make('Вишня', 'Вишнёвый свет и жемчужина', 'cherry', {
      background: { dark: grad('cherry'), light: grad('blush') },
      map: { show: false },
      surfaces: { opacity: 40, blur: 26, saturate: 150, radius: 1, sidebarIcons: 'tone', navActive: 'beam', selected: 'halo', buttons: 'ring' },
      shadows: { preset: 'deep', intensity: 60 },
      power: { style: 'pearl', glow: 0 },
      flags: { style: 'aura', size: 130, opacity: 42, blur: 20 },
      motion: { entrance: 'blur', popups: 'goo', click: 'wave' }
    })
  },
  {
    id: 'sonar', name: 'Сонар', tags: ['тёмная', 'радар'],
    description: 'Тонкая сетка прибора, изумрудный луч обходит круг и находит цели',
    build: () => make('Сонар', 'Сетка и изумрудный луч', 'emerald-night', {
      mode: 'dark',
      background: { dark: { kind: 'solid', color: '#040b08', pattern: 'grid', patternOpacity: 15 } },
      map: { show: false },
      surfaces: { opacity: 50, blur: 12, saturate: 110, radius: 0.6, sidebarIcons: 'line', navActive: 'bar', selected: 'outline', buttons: 'soft' },
      shadows: { preset: 'crisp', intensity: 80 },
      power: { style: 'radar', size: 116, glow: 0 },
      motion: { entrance: 'fade', easing: 'snappy', click: 'wave' }
    })
  },
  {
    id: 'koala-classic', name: 'Koala Classic+', tags: ['карта', 'как в клиенте'],
    description: 'Знакомый Koala Clash с картой мира, только аккуратнее: стекло, мягкие тени и кольцо вокруг кнопки',
    build: () => make('Koala Classic+', 'Привычный вид, только аккуратнее', 'koala', {
      background: { light: { kind: 'solid', color: '#c5d4f1' }, dark: { kind: 'solid', color: '#080f16' } },
      map: { show: true, opacity: 65 },
      surfaces: { opacity: 50, blur: 24, radius: 0.75 },
      power: { style: 'ring', glow: 45 }
    })
  }
];

export const presetById = (id: string) => PRESETS.find((p) => p.id === id);
