// Нагрузка жидкого стекла: во что обойдётся тема при прокрутке и анимациях.
//
// Замеры на экране 180 Гц (стекло каждой карточки пересчитывается каждый кадр):
//   без линзы и отражения 180 кадров/с, линза 127, отражение «Вокруг карточки» 91, «Под карточкой» 85, линза с
//   отражением 66-69 (25 карточек); точное сглаживание и радужность - по 85, вместе 45 (14 карточек);
//   light: рассеянный свет 132, с копией фона 100 (32 карточки); экспериментальный профиль с размытием кромки -
//   86 одним проходом и 43 по маске, когда у стекла нет своего размытия (56 карточек).
// Отражение «На карточке» у серверов и групп - обычный filter содержимого, прокрутку он почти не замедляет.

import { bgAnimation, liquidOn, schemeScopes } from './generator';
import { liquidSamples } from './liquid';
import type { ThemeConfig } from './types';

export interface GlassLoad {
  level: 1 | 2 | 3 | 4;
  /** Что утяжеляет стекло и как облегчить */
  notes: string[];
}

/** null - жидкого стекла в теме нет, говорить не о чем */
export function glassLoad(cfg: ThemeConfig): GlassLoad | null {
  const s = cfg.surfaces;
  if (!liquidOn(s)) return null;
  const notes: string[] = [];
  let points = 1;
  const add = (n: number, note: string) => { points += n; notes.push(note); };

  if (s.blur > 4) add(s.blur > 16 ? 2 : 1, `Размытие фона ${s.blur}px. До 4px оно почти бесплатно.`);
  if (s.liquidLight) {
    if (s.liquidLightDiffuse) add(1, 'Светящаяся кромка light, рассеянный свет - лёгкий вариант.');
    else add(2, 'Светящаяся кромка light. «Рассеянный свет» примерно на треть легче.');
  } else {
    const n = liquidSamples(s.liquidSmooth, s.liquidRainbow);
    if (n > 1) add(n > 4 ? 3 : 2, `${s.liquidRainbow > 0 && s.liquidSmooth === 'exact' ? 'Радужность с точным сглаживанием' : s.liquidRainbow > 0 ? 'Радужность' : 'Точное сглаживание'}: ${n} ${n < 5 ? 'выборки' : 'выборок'} фона на точку вместо одной.`);
    if (s.liquidLens > 0) add(1, 'Линза: стекло примерно в полтора раза тяжелее.');
    if (s.liquidReflect === 'outside' || s.liquidReflect === 'surface') add(2, 'Отражение кромки: примерно вдвое тяжелее. «На карточке» при прокрутке серверов легче.');
    if (s.liquidProfile === 'fold') {
      if (s.liquidFoldBlur > 0 && s.blur === 0) add(2, 'Размытие кромки без размытия фона: вдвое тяжелее. Поставьте размытие фона хотя бы 1px - кромка станет почти бесплатной.');
      else add(1, 'Экспериментальный профиль сложнее плавного.');
    }
  }
  const moving = schemeScopes(cfg.mode).map((x) => x.scheme).filter((sc) => bgAnimation(cfg.background[sc]) !== 'none');
  if (moving.length) add(2, `Анимированный фон${moving.length === 2 ? '' : moving[0] === 'light' ? ' светлой схемы' : ' тёмной схемы'}: стекло пересчитывается всё время, даже когда ничего не происходит.`);
  return { level: Math.min(4, points) as GlassLoad['level'], notes };
}
