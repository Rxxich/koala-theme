// Рисунки иконок бокового меню - внутренность <svg>, цвет чёрный: иконка идёт в маску, важна только непрозрачность.
// Все наборы нарисованы с одних и тех же силуэтов на сетке 24×24, поэтому иконки одного роста и веса.

export type IconKey = 'home' | 'profiles' | 'proxies' | 'connections' | 'rules' | 'logs' | 'settings' | 'panel';
export type IconSet = 'line' | 'tone' | 'solid';

/** Рисунок занимает 3.5-20.5, поля срезаны: в 20 px иконка ложится пиксель в пиксель */
export const ICON_VIEWBOX = '2 2 20 20';

/** shape - замкнутые контуры (их набор может залить), detail - линии внутри, link - линии снаружи контуров */
const SHAPES: Record<IconKey, { shape: string; detail?: string; link?: string }> = {
  home: { shape: '<path d="M4 11.2c0-.8.35-1.55.95-2.05l5.35-4.6a2.6 2.6 0 0 1 3.4 0l5.35 4.6c.6.5.95 1.25.95 2.05v6.3a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>', detail: '<path d="M9.6 16.4h4.8"/>' },
  profiles: { shape: '<circle cx="12" cy="7.9" r="4.1"/><path d="M12 14.6c4 0 7 1.9 7.6 4.4.2.9-.5 1.5-1.4 1.5H5.8c-.9 0-1.6-.6-1.4-1.5.6-2.5 3.6-4.4 7.6-4.4z"/>' },
  proxies: { shape: '<rect x="3.5" y="4" width="17" height="6.2" rx="2.4"/><rect x="3.5" y="13.8" width="17" height="6.2" rx="2.4"/>', detail: '<path d="M7.4 7.1h.01M7.4 16.9h.01M13 7.1h3.8M13 16.9h3.8"/>' },
  connections: { shape: '<path d="M6 8.2h12v3.2a6 6 0 0 1-12 0z"/>', link: '<path d="M9.2 3.6v4.2M14.8 3.6v4.2M12 17.6v2.9"/>' },
  rules: { shape: '<circle cx="5.9" cy="12" r="2.4"/><circle cx="18.1" cy="6.2" r="2.4"/><circle cx="18.1" cy="17.8" r="2.4"/>', link: '<path d="M8.4 12c4.4 0 2.8-5.8 7.2-5.8M8.4 12c4.4 0 2.8 5.8 7.2 5.8"/>' },
  logs: { shape: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.6"/>', detail: '<path d="m7.7 9.4 2.8 2.6-2.8 2.6M12.9 15h3.5"/>' },
  settings: { shape: '<circle cx="15.2" cy="7.8" r="2.7"/><circle cx="8.8" cy="16.2" r="2.7"/>', link: '<path d="M3.6 7.8h8.7M18.1 7.8h2.3M3.6 16.2h2.3M11.7 16.2h8.7"/>' },
  panel: { shape: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.6"/>', detail: '<path d="M9.4 4.8v14.4"/>' }
};

const stroke = (w: number, body: string, color = 'black') => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;

/** Рисунок иконки: линией, линией с тоном внутри или заливкой с прорезями */
export function iconArt(set: IconSet, key: IconKey): string {
  const { shape, detail = '', link = '' } = SHAPES[key];
  if (set === 'line') return stroke(1.7, shape + detail + link);
  if (set === 'tone') return `<g opacity=".26">${shape}</g>${stroke(1.7, shape + detail + link)}`;
  // Заливка чуть шире линии по краю, поэтому силуэт того же размера, что у линейной иконки
  const body = `<g stroke="black" stroke-width="1.7" stroke-linejoin="round">${shape}</g>${stroke(2.1, link)}`;
  return detail ? `<mask id="m"><path d="M0 0h24v24H0z" fill="white"/>${stroke(1.8, detail)}</mask><g mask="url(#m)">${body}</g>` : body;
}
