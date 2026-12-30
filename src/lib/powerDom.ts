// Селекторы кнопки подключения и мелочи, общие для её стилей (power.ts) и сцен (powerScenes.ts). Разметка - в power.ts

import type { Scheme, ThemeConfig } from './types';

/** Сама кнопка */
export const B = ':root [data-guide="home-power-toggle"]';
/** Круг клиента: на нём классы состояния */
export const C = `${B} > div`;
/** Блок значков внутри круга */
export const I = `${B} > div > div`;
export const ICONS = `${I} > :is(img, svg)`;
const ON_HAS = ':has(> div[class*="border-stroke-power-on"])';
const LOAD_HAS = ':has(svg[role="status"]:not(.opacity-0))';
const ERR_HAS = ':has(> div > div > img:nth-of-type(3).opacity-100)';
export const ON = `${B}${ON_HAS}`;
export const LOAD = `${B}${LOAD_HAS}`;
export const ERR = `${B}${ERR_HAS}`;
/** Выключено и не подключается (покой) */
export const IDLE = `${B}:not(${ON_HAS}):not(${LOAD_HAS})`;

export type Decl = string | false | null | undefined | 0;
export type RuleFn = (selector: string | string[], decls: Decl[]) => string;

export const svgUrl = (svg: string) => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')}")`;

/** Схемы, для которых нужно "запечь" цвета в картинки */
export function bakeScopes(cfg: ThemeConfig): { scheme: Scheme; sel: string }[] {
  if (cfg.mode === 'dark') return [{ scheme: 'dark', sel: 'html:root' }];
  if (cfg.mode === 'light') return [{ scheme: 'light', sel: 'html:root' }];
  return [{ scheme: 'light', sel: 'html:not(.dark)' }, { scheme: 'dark', sel: 'html.dark' }];
}
export const scoped = (sel: string, part: string) => part.replace(':root', sel);
