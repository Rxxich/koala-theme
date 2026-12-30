// Кнопки-сцены: рисунок вместо круга клиента. Каждая собрана из слоёв, которые уже есть в разметке: псевдоэлементы
// круга и блока значков и сами три картинки. Картинку паузы клиент показывает в «Подключено», питания - в «Отключено»,
// обе плавно, поэтому рисунки двух состояний ставятся прямо в них.
//
// Состояние меняется переходами, постоянное движение - ступеньками на общей сетке кадров (frames.ts). Сдвиг состояния
// идёт через transform, а цикл поверх него - через translate, scale и rotate: иначе начало цикла обрывало бы переход.

import { mix } from './color';
import type { Curve } from './frames';
import { accretionArt, armArt, BEER_CAVITY, beerGlassArt, beerInk, bubblesArt, flameArt, foamArt, groundArt, koalaArt, koalaBlinkArt, labelArt, landscapeArt, lockBodyArt, planetArt, rocketArt, rocketClassicArt, shackleArt, smokeArt, starsArt, streaksArt, svg, vinylArt } from './powerArt';
import { B, bakeScopes, C, type Decl, ERR, I, ICONS, IDLE, LOAD, ON, type RuleFn, scoped, svgUrl } from './powerDom';
import type { Palette, PowerStyle, RocketLook, ThemeConfig } from './types';

/** Стили, которые рисует этот модуль */
export const POWER_SCENES: readonly PowerStyle[] = ['rocket', 'beer', 'koala', 'vinyl', 'lock', 'blackhole', 'lava', 'radar', 'daynight'];
/** Сцены, которые движутся всё время, и те, что только при подключении */
export const SCENES_MOVING: readonly string[] = ['rocket', 'beer', 'vinyl', 'blackhole', 'lava', 'radar'];
export const SCENES_LOADING: readonly string[] = ['koala', 'lock'];

const img = (w: number, h: number, body: string, slice = false) => svgUrl(svg(w, h, body, slice));
const cover = (url: string) => `${url} center / 100% 100% no-repeat`;
/** Слой во всю сцену */
const full: Decl[] = ['content: ""', 'position: absolute', 'inset: 0', 'pointer-events: none'];
const at = (state: string, part = '') => `${state} > div${part}`;
const IMG = (n: 1 | 2 | 3) => ` > div > img:nth-of-type(${n})`;
const INNER = ' > div';
/** Картинка состояния во всю сцену: у клиента она 64px и чуть сжата, пока не видна */
const stateImg: Decl[] = ['inset: 0 !important', 'width: 100% !important', 'height: 100% !important', 'max-width: none', 'scale: 1 !important', 'transition: opacity 0.7s ease !important'];
/** Новая картинка проявляется поверх старой, старая уходит следом: если менять их разом, на полпути обе просвечивают */
const swapImg = (n: 1 | 2 | 3, state: string) => [
  { sel: `${C}${IMG(n)}`, decls: ['transition: opacity 0.2s ease 0.22s !important'] },
  { sel: at(state, IMG(n)), decls: ['transition: opacity 0.22s ease !important'] }
];
/** Рисунок подключения фоном блока: снимается с задержкой, когда картинка состояния уже проявилась */
const UNDER = 'background-size 0s linear 0.45s';
const ALERT = (c: string) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"><path d="M36 20V40M36 51V51.200"/></svg>`);

interface Tools { rule: RuleFn; run: (s: number, curve?: Curve, parts?: number) => string; anim: boolean; light: string }

export function sceneRules(cfg: ThemeConfig, { rule, run, anim }: Omit<Tools, 'light'>): string {
  const pw = cfg.power;
  const scopes = bakeScopes(cfg);
  // Без «Свечения вокруг кнопки» вместо цветной тени стиля остаётся обычная тёмная
  const lit = (light: string, plain: string) => pw.glowAround ? light : plain;
  let out = '';
  /** Правило со своими картинками у каждой схемы */
  const baked = (part: string, decls: (p: Palette, light: boolean) => Decl[]) => {
    for (const { scheme, sel } of scopes) out += rule(scoped(sel, part), decls(cfg.palette[scheme], scheme === 'light'));
  };
  const loop = (part: string, name: string, timing: string, extra: Decl[] = []) => { if (anim) out += rule(part, [`animation: kt-${name} ${timing} infinite`, ...extra]); };
  /** Сцена без круга клиента: пустой блок 128px, рисунок - в слоях */
  const bare = (decls: Decl[]) => {
    out += rule(C, ['position: relative', 'isolation: isolate', 'border: 0 !important', 'background: none !important', 'backdrop-filter: none !important', 'box-shadow: none !important', ...decls]);
    out += rule(I, ['position: absolute !important', 'inset: 0', 'width: 100% !important', 'height: 100% !important']);
  };
  // Состояние видно по рисунку: значки и спиннер не нужны, знак ошибки сцены ставят сами
  const hideIcons = (keep: number[] = []) => { out += rule([`${I} > svg`, ...[1, 2, 3].filter((n) => !keep.includes(n)).map((n) => `${I} > img:nth-of-type(${n})`)], ['display: none !important']); };
  const alert = (c: string, decls: Decl[] = []) => { out += rule(`${C}${IMG(3)}`, [`content: ${ALERT(c)}`, 'inset: 32px !important', 'z-index: 5', ...decls]); };

  switch (pw.style) {
    case 'rocket': {
      if (pw.rocketLook === 'classic') {
        // Прежний вид: ракета стоит на холме, при подключении трясётся, подключено - летит вправо-вверх сквозь звёзды
        out += rule(C, ['overflow: hidden', 'position: relative', 'background: radial-gradient(circle at 50% 28%, #23305a, #0b1022 72%) !important', 'backdrop-filter: none !important']);
        out += rule(at(ON), ['background: radial-gradient(circle at 72% 28%, color-mix(in srgb, var(--gradient-start-power-on) 26%, #151c3c), #070a16 72%) !important']);
        const star = (r: number, x: number, y: number) => `radial-gradient(${r}px ${r}px at ${x}px ${y}px, #fff, transparent)`;
        out += rule(`${C}::before`, [...full, 'opacity: 0.55', `background: ${[star(1.2, 12, 18), star(1, 46, 8), star(1.4, 30, 40), star(1, 56, 52), star(1, 8, 58)].join(', ')}`, 'background-size: 64px 64px']);
        out += rule(at(ON, '::before'), ['opacity: 1']);
        // Земля: верх холма на 74% высоты круга - там, где сопло. Сверху - площадка и тень
        out += rule(`${C}::after`, ['content: ""', 'position: absolute', 'left: -15%', 'right: -15%', 'bottom: -58%', 'height: 84%', 'border-radius: 50%', 'pointer-events: none',
          'background: radial-gradient(22px 3px at 50% 2px, rgba(0, 0, 0, 0.55), transparent), radial-gradient(30px 5px at 50% 3px, color-mix(in srgb, var(--gradient-end-power-off) 35%, #4a5470) 60%, transparent 62%), radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--gradient-end-power-off) 55%, #2a3350), #161b2e 70%)',
          'transition: transform 1.2s cubic-bezier(0.5, 0, 0.2, 1)']);
        out += rule(at(ON, '::after'), ['transform: translateY(70%)']);
        hideIcons();
        out += rule(I, ['transform: translateY(12px)', 'transition: transform 1s cubic-bezier(0.34, 1.3, 0.64, 1)']);
        out += rule(`${I}::before`, ['content: ""', 'position: absolute', 'inset: 4px', 'z-index: 1', 'filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35))']);
        baked(`${I}::before`, (p, light) => [`background: ${img(64, 64, rocketClassicArt(p, light))} center / contain no-repeat`]);
        out += rule(`${I}::after`, ['content: ""', 'position: absolute', 'left: 50%', 'top: 47px', 'width: 12px', 'height: 22px', 'margin-left: -6px', 'border-radius: 50% / 30% 30% 70% 70%', 'transform-origin: 50% 0', 'transform: scaleY(0)', 'opacity: 0',
          'background: radial-gradient(ellipse at 50% 15%, #fff 0 12%, #fff2a8 24%, #ffb703 48%, #fb5607 70%, transparent 76%)', 'filter: blur(0.4px) drop-shadow(0 0 6px #ff9f1c)', 'transition: transform 0.5s ease, opacity 0.3s ease']);
        out += rule(at(LOAD, `${INNER}::after`), ['opacity: 0.9', 'transform: scaleY(0.55)']);
        out += rule(at(ON, INNER), ['transform: translate(5px, -7px) rotate(45deg)']);
        out += rule(at(ON, `${INNER}::after`), ['opacity: 1', 'transform: scaleY(1.35)']);
        loop(at(ON, '::before'), 'rk-stars', run(0.7));
        // translate и scale, а не transform: взлёт и посадка остаются переходом, и рывка в начале и в конце нет
        loop(at(LOAD, INNER), 'rk-shake', run(0.2, 'linear', 2));
        loop(at(ON, INNER), 'rk-fly', run(1.6, 'ease-in-out', 2));
        loop([at(LOAD, `${INNER}::after`), at(ON, `${INNER}::after`)].join(', '), 'rk-flame', run(0.27, 'linear', 2));
        out += rule(at(ERR, INNER), ['transform: translateY(13px) rotate(-22deg)', 'filter: grayscale(0.7)']);
        out += rule(at(ERR), ['border-color: var(--destructive) !important']);
        break;
      }
      // Иллюминатор с ночным небом. Стоит на площадке, при подключении дрожит в дыму, подключено - летит, выглядывая
      // за верхний край. Небо и земля обрезаны каждый своим кругом, поэтому сам круг ракету не обрезает
      bare([`background: ${cover(img(128, 128, planetArt()))}, radial-gradient(120% 92% at 50% 114%, #a45ec4 0, #4a3a8c 32%, #1c1f49 62%, #0c1027) !important`, 'border-radius: 50% !important',
        'box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12), inset 0 -12px 28px rgba(4, 6, 24, 0.35), 0 12px 30px -12px rgba(10, 12, 40, 0.6) !important', 'transition: box-shadow 0.8s ease !important']);
      out += rule(`${C}::before`, [...full, 'border-radius: 50%', `background: ${img(128, 128, starsArt())} 0 0 / 128px 128px`]);
      out += rule(`${C}::after`, [...full, `background: ${cover(img(128, 128, groundArt()))}`, 'border-radius: 50%', 'transition: background-position 1.6s cubic-bezier(0.5, 0, 0.4, 1)']);
      out += rule(I, ['z-index: 1', 'transform-origin: 50% 60%', 'transition: transform 1.3s cubic-bezier(0.5, 0, 0.2, 1)']);
      const body: Decl[] = ['content: ""', 'position: absolute', 'left: 50%', 'pointer-events: none'];
      out += rule(`${I}::before`, [...body, 'z-index: 1', 'top: 33px', 'width: 44px', 'height: 70px', 'margin-left: -22px']);
      out += rule(`${I}::after`, [...body, 'top: 99px', 'width: 24px', 'height: 44px', 'margin-left: -12px', 'transform-origin: 50% 0', 'transform: scaleY(0)', 'opacity: 0', 'transition: transform 0.5s ease, opacity 0.3s ease']);
      baked(`${I}::before`, (p) => [`background: ${cover(img(44, 70, rocketArt(p)))}`]);
      baked(`${I}::after`, (p) => [`background: ${cover(img(24, 44, flameArt(p)))}`]);
      out += rule(`${C}${IMG(1)}`, [...stateImg, `content: ${img(128, 128, smokeArt())}`, 'opacity: 0 !important', 'z-index: 2']);
      hideIcons([1]);
      // Подключено
      out += rule(at(ON), [`box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 -12px 28px rgba(4, 6, 24, 0.35), ${lit('0 10px 44px -8px color-mix(in srgb, var(--gradient-end-power-on) 65%, transparent)', '0 12px 30px -12px rgba(10, 12, 40, 0.6)')} !important`]);
      out += rule(at(ON, '::before'), [`background: ${img(128, 128, streaksArt())} 0 0 / 128px 128px, ${img(128, 128, starsArt())} 0 0 / 128px 128px`]);
      out += rule(at(ON, '::after'), ['background-position: 0 72px']);
      out += rule(at(ON, INNER), ['transform: translate(3px, -20px) rotate(12deg)']);
      out += rule(at(ON, `${INNER}::after`), ['transform: scaleY(1)', 'opacity: 1']);
      loop(at(ON, '::before'), 'rk-stars', run(2.4));
      loop([at(ON, `${INNER}::before`)].join(), 'rk-fly', `${run(2.6, 'ease-in-out')}`, ['animation-direction: alternate']);
      loop(at(ON, `${INNER}::after`), 'rk-flame', run(0.4, 'linear', 2));
      // Подключение: дым, короткое пламя, дрожь
      out += rule(at(LOAD, INNER), ['transform: none']);
      out += rule(at(LOAD, '::after'), ['background-position: center']);
      out += rule(at(LOAD, IMG(1)), ['opacity: 1 !important']);
      out += rule(at(LOAD, `${INNER}::after`), ['transform: scaleY(0.4)', 'opacity: 1']);
      loop(at(LOAD, `${INNER}::before`), 'rk-shake', run(0.2, 'linear', 2), ['animation-direction: normal']);
      loop(at(LOAD, `${INNER}::after`), 'rk-flame', run(0.27, 'linear', 2));
      loop(at(LOAD, IMG(1)), 'rk-smoke', run(1.2, 'ease-in-out'), ['animation-direction: alternate']);
      out += rule(at(ERR), [`box-shadow: inset 0 0 0 2px var(--destructive), ${lit('0 10px 30px -10px color-mix(in srgb, var(--destructive) 60%, transparent)', '0 12px 30px -12px rgba(10, 12, 40, 0.6)')} !important`]);
      out += rule(at(ERR, INNER), ['transform: translate(-4px, 3px) rotate(-13deg)', 'filter: grayscale(0.85) brightness(0.8)']);
      break;
    }

    case 'beer': {
      // Бокал: полость обрезана по форме стекла, внутри столб пива ходит вверх-вниз, поверх - само стекло, над краем
      // шапка пены. Отключено - пусто, при подключении наливается, подключено - полный с пеной и пузырьками
      const cav = BEER_CAVITY[pw.beerGlass];
      bare(['border-radius: 0 !important', 'overflow: visible']);
      out += rule(I, [`inset: ${cav.y}px auto auto ${cav.x}px`, `width: ${cav.w}px !important`, `height: ${cav.h}px !important`, `clip-path: path('${cav.path}')`, 'z-index: 1']);
      const column: Decl[] = [...full, 'transform: translateY(104%)', 'transition: transform 0.8s cubic-bezier(0.5, 0, 0.7, 0.4)'];
      out += rule(`${I}::before`, column);
      out += rule(`${I}::after`, [...column, `background: ${img(66, 110, bubblesArt())} 0 0 / 66px 110px`, 'mask: linear-gradient(transparent 14px, #000 34px)', 'opacity: 0.85']);
      baked(`${I}::before`, (p) => {
        const { body: [c1, c2, c3], foam } = beerInk(pw.beerKind, p);
        // Пена на поверхности, тёмные края круглого стекла, столб света посередине
        return [`background: linear-gradient(${foam[0]}, ${foam[1]}) 0 0 / 100% 9px no-repeat, linear-gradient(90deg, rgba(0, 0, 0, 0.2), transparent 24% 76%, rgba(0, 0, 0, 0.22)), radial-gradient(60% 70% at 42% 40%, ${c1}, transparent), linear-gradient(${c2}, ${c3})`];
      });
      baked(`${C}::after`, (_, light) => [...full, 'z-index: 2', `background: ${cover(img(128, 128, beerGlassArt(pw.beerGlass, light)))}`]);
      baked(`${C}::before`, (p) => [...full, 'z-index: 3', `background: ${cover(img(128, 128, foamArt(pw.beerGlass, beerInk(pw.beerKind, p).foam)))}`]);
      out += rule(`${C}::before`, [`transform-origin: 50% ${cav.y + 4}px`, 'transform: scale(0.9, 0)', 'opacity: 0', 'transition: transform 0.3s ease, opacity 0.2s ease', 'filter: drop-shadow(0 2px 2px rgba(60, 30, 0, 0.22))']);
      out += rule([at(LOAD, `${INNER}::before`), at(LOAD, `${INNER}::after`)], ['transform: translateY(46%)', 'transition: transform 3.6s cubic-bezier(0.2, 0.6, 0.4, 1)']);
      out += rule([at(ON, `${INNER}::before`), at(ON, `${INNER}::after`)], ['transform: translateY(4%)', 'transition: transform 1.3s cubic-bezier(0.2, 0.7, 0.3, 1)']);
      out += rule(at(ON, '::before'), ['transform: none', 'opacity: 1', 'transition: transform 0.8s cubic-bezier(0.34, 1.5, 0.64, 1) 0.75s, opacity 0.3s ease 0.75s']);
      // Пока наливается, пена ещё не поднялась
      out += rule(at(LOAD, '::before'), ['transform: scale(0.9, 0)', 'opacity: 0']);
      loop(at(ON, `${INNER}::after`), 'beer-bubbles', run(3.7));
      loop(at(LOAD, `${INNER}::after`), 'beer-bubbles', run(1.4));
      out += rule(at(ERR, '::after'), ['filter: drop-shadow(0 0 8px color-mix(in srgb, var(--destructive) 80%, transparent))']);
      hideIcons([3]);
      alert('#f0445c', ['inset: 12px 0 0 !important', 'margin: auto']);
      break;
    }

    case 'koala': {
      // Спит, пока отключено, при подключении просыпается и покачивается, подключено - глаза открыты и моргают
      bare(['background: linear-gradient(180deg, #2b3350, #4a5478) !important', 'border-radius: 50% !important',
        'box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1), 0 10px 28px -12px rgba(10, 14, 34, 0.55) !important', 'transition: box-shadow 0.6s ease !important']);
      out += rule(`${C}::before`, [...full, 'border-radius: 50%', 'background: radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--gradient-start-power-on) 82%, white), var(--gradient-end-power-on))', 'opacity: 0', 'transition: opacity 0.6s ease']);
      // Поворот вокруг центра круга: тело обрезано по нему, и при другой оси край тела вышел бы наружу
      const wake = 'transform 0.6s cubic-bezier(0.34, 1.5, 0.64, 1)';
      out += rule(I, [`background: ${img(128, 128, koalaArt('look'))} center / 0 0 no-repeat`, `transition: ${wake}, ${UNDER}`, 'transform: rotate(-5deg)']);
      const moods = (['awake', 'sleep', 'dizzy'] as const).map((m) => img(128, 128, koalaArt(m)));
      moods.forEach((m, i) => { out += rule(`${C}${IMG((i + 1) as 1 | 2 | 3)}`, [...stateImg, `content: ${m}`]); });
      for (const r of [...swapImg(1, ON), ...swapImg(2, IDLE), ...swapImg(3, ERR)]) out += rule(r.sel, r.decls);
      // При подключении картинки клиента спрятаны: проснувшаяся коала - фоном блока
      out += rule(at(LOAD, INNER), ['background-size: 100% 100%', `transition: ${wake}`, 'transform: none']);
      out += rule(`${I}::after`, [...full, 'z-index: 1', `background: ${cover(img(128, 128, koalaBlinkArt()))}`, 'opacity: 0']);
      out += rule(`${I} > svg`, ['display: none !important']);
      out += rule(at(ON), [`box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2), ${lit('0 10px 40px -8px color-mix(in srgb, var(--gradient-end-power-on) 60%, transparent)', '0 10px 28px -12px rgba(10, 14, 34, 0.55)')} !important`]);
      out += rule([at(ON, '::before'), at(LOAD, '::before')], ['opacity: 1']);
      out += rule(at(LOAD, '::before'), ['opacity: 0.55']);
      out += rule(at(ON, INNER), ['transform: none']);
      loop(at(ON, `${INNER}::after`), 'ko-blink', '4.6s step-end');
      loop(at(LOAD, INNER), 'ko-sway', run(1, 'ease-in-out'), ['animation-direction: alternate']);
      out += rule(at(LOAD, `${INNER}::after`), ['animation: none']);
      out += rule(at(ERR, '::before'), ['background: linear-gradient(180deg, color-mix(in srgb, var(--destructive) 75%, white), var(--destructive))', 'opacity: 1']);
      break;
    }

    case 'vinyl': {
      // Пластинка: дорожки и блики стоят, вращается только яблоко - круглым дорожкам вращение всё равно не видно.
      // Тонарм отведён, при подключении опускается на дорожку
      bare([`background: ${cover(img(128, 128, vinylArt()))} !important`, 'border-radius: 50% !important', 'box-shadow: 0 14px 30px -10px rgba(0, 0, 0, 0.6) !important', 'transition: box-shadow 0.8s ease !important']);
      out += rule(`${C}::after`, [...full, 'z-index: 1', 'border-radius: 50%', 'background: conic-gradient(from 18deg, transparent 4%, rgba(255, 255, 255, 0.24) 11%, transparent 18% 54%, rgba(255, 255, 255, 0.17) 61%, transparent 68%)', 'mask: radial-gradient(circle, transparent 26px, #000 27px 62px, transparent 63px)']);
      out += rule(`${C}::before`, [...full, 'z-index: 3', 'transform-origin: 114px 12px', 'transform: rotate(-33deg)', 'transition: transform 1s cubic-bezier(0.5, 0, 0.2, 1)', 'filter: drop-shadow(0 4px 4px rgba(0, 0, 0, 0.45))']);
      baked(`${C}::before`, (_, light) => [`background: ${cover(img(128, 128, armArt(light)))}`]);
      out += rule(`${I}::before`, ['content: ""', 'position: absolute', 'inset: 39px', 'border-radius: 50%', 'filter: grayscale(0.85) brightness(0.8)', 'transition: filter 0.6s ease']);
      baked(`${I}::before`, (p) => [`background: ${cover(img(50, 50, labelArt(p.powerOnStart, p.powerOnEnd)))}`]);
      out += rule([at(ON, '::before'), at(LOAD, '::before')], ['transform: none']);
      out += rule(at(ON), [`box-shadow: ${lit('0 12px 44px -8px color-mix(in srgb, var(--gradient-end-power-on) 60%, transparent)', '0 14px 30px -10px rgba(0, 0, 0, 0.6)')} !important`]);
      out += rule([at(ON, `${INNER}::before`), at(LOAD, `${INNER}::before`)], ['filter: none']);
      loop([at(ON, `${INNER}::before`), at(LOAD, `${INNER}::before`)].join(', '), 'spin', run(3.4));
      loop(at(LOAD, `${INNER}::before`), 'spin', run(1.4));
      hideIcons([3]);
      out += rule(at(ERR, `${INNER}::before`), ['background: var(--destructive)', 'filter: none']);
      alert('#ffffff');
      break;
    }

    case 'lock': {
      // Замок: отключено - дужка откинута, при подключении она примеряется, подключено - защёлкнута и корпус загорается
      bare(['border-radius: 0 !important']);
      out += rule(`${C}::before`, [...full, 'transform-origin: 89px 56px', 'transform: translateY(-9px) rotate(22deg)', 'transition: transform 0.5s cubic-bezier(0.34, 1.6, 0.64, 1)']);
      out += rule(I, ['z-index: 1', 'filter: drop-shadow(0 12px 14px rgba(0, 0, 0, 0.28))']);
      // Нейтральный корпус - из цветов схемы: смесь карточки и текста, поэтому он виден на любом фоне
      baked(`${C}::before`, (p) => [`background: ${cover(img(128, 128, shackleArt(mix(p.card, p.foreground, 0.42), mix(p.card, p.foreground, 0.62))))}`]);
      out += rule([`${C}${IMG(1)}`, `${C}${IMG(2)}`], stateImg);
      for (const r of [...swapImg(1, ON), ...swapImg(2, IDLE)]) out += rule(r.sel, r.decls);
      baked(`${C}${IMG(2)}`, (p) => [`content: ${img(128, 128, lockBodyArt(mix(p.card, p.foreground, 0.2), mix(p.card, p.foreground, 0.1), mix(p.card, p.foreground, 0.62), mix(p.card, p.foreground, 0.3)))}`]);
      baked(`${C}${IMG(1)}`, (p) => [`content: ${img(128, 128, lockBodyArt(p.powerOnStart, p.powerOnEnd, mix(p.powerOnEnd, '#000000', 0.62), mix(p.powerOnStart, '#ffffff', 0.45)))}`]);
      baked(I, (p) => [`background: ${img(128, 128, lockBodyArt(mix(p.card, p.foreground, 0.2), mix(p.card, p.foreground, 0.1), p.powerOnStart, mix(p.card, p.foreground, 0.3)))} center / 0 0 no-repeat`, `transition: ${UNDER}`]);
      baked(at(LOAD, INNER), () => ['background-size: 100% 100%', 'transition: none']);
      baked(at(ERR, INNER), (p) => [`background: ${cover(img(128, 128, lockBodyArt(mix(p.destructive, '#ffffff', 0.12), mix(p.destructive, '#000000', 0.15), mix(p.destructive, '#000000', 0.6), mix(p.destructive, '#ffffff', 0.4))))}`]);
      out += rule(at(ON, '::before'), ['transform: none']);
      out += rule(at(ON, INNER), [`filter: drop-shadow(${lit('0 10px 20px color-mix(in srgb, var(--gradient-end-power-on) 55%, transparent)', '0 12px 14px rgba(0, 0, 0, 0.28)')})`]);
      out += rule(at(LOAD, '::before'), ['transform: translateY(-9px)']);
      loop(at(LOAD, '::before'), 'lock-try', run(0.7, 'ease-in-out'), ['animation-direction: alternate']);
      hideIcons([1, 2]);
      break;
    }

    case 'blackhole': {
      // Чёрная дыра: за диском - кольцо света, согнутого тяготением, поперёк - аккреционный диск. Он один и тот же в
      // двух слоях: целиком под чёрным кругом и ближней половиной поверх него
      const disk: Decl[] = ['content: ""', 'position: absolute', 'left: -36px', 'top: -36px', 'width: 200px', 'height: 200px', 'pointer-events: none', 'border-radius: 50%', 'transform: scaleY(0.2) rotate(0deg)'];
      out += rule(B, ['--kt-bh: #6d7690', '--kt-bh2: #3b4258']);
      out += rule([ON, LOAD], ['--kt-bh: var(--gradient-start-power-on)', '--kt-bh2: var(--gradient-end-power-on)']);
      out += rule(ERR, ['--kt-bh: var(--destructive)', '--kt-bh2: var(--destructive)']);
      bare(['border-radius: 50% !important', 'transition: filter 0.8s ease !important']);
      // rotate, а не transform: transform занимают наведение и движение в покое
      out += rule(C, ['rotate: -13deg']);
      const halo = `radial-gradient(circle, transparent 34px, #fff 36px, color-mix(in srgb, var(--kt-bh) 45%, white) 38.5px, ${lit('color-mix(in srgb, var(--kt-bh) 80%, transparent) 42px, color-mix(in srgb, var(--kt-bh2) 26%, transparent) 50px, transparent 62px', 'transparent 41px')})`;
      out += rule(`${C}::before`, [...disk, 'z-index: 0']);
      out += rule(`${C}::after`, [...full, 'z-index: 1', 'border-radius: 50%', `background: radial-gradient(circle, #000 0 35px, transparent 36px), ${halo}`]);
      out += rule(I, ['z-index: 2', 'inset: 64px -36px -36px', 'width: auto !important', 'height: auto !important', 'overflow: hidden']);
      out += rule(`${I}::before`, [...disk, 'left: 0', 'top: -100px']);
      const off = img(200, 200, accretionArt('#8d97b3', '#4a5270', 0.5));
      out += rule([`${C}::before`, `${I}::before`], [`background: ${cover(off)}`]);
      const parts = (state: string) => [at(state, '::before'), at(state, `${INNER}::before`)];
      for (const { scheme, sel } of scopes) {
        const p = cfg.palette[scheme];
        const disc = `background: ${cover(img(200, 200, accretionArt(p.powerOnStart, p.powerOnEnd, 1)))}`;
        out += rule([...parts(ON), ...parts(LOAD)].map((x) => scoped(sel, x)), [disc]);
      }
      loop([...parts(ON), ...parts(LOAD)].join(', '), 'bh-disk', run(7));
      loop(parts(LOAD).join(', '), 'bh-disk', run(2.2));
      hideIcons();
      break;
    }

    case 'lava': {
      // Лавовая лампа: капли сливаются и рвутся. Слияние - размытие и порог по прозрачности на блоке с каплями
      const goo = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g' x='-20%25' y='-20%25' width='140%25' height='140%25' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='5'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8'/%3E%3C/filter%3E%3C/svg%3E%23g")`.replace('%23g")', '#g")');
      out += rule(B, ['--kt-lv-a: var(--gradient-start-power-off)', '--kt-lv-b: var(--gradient-end-power-off)']);
      out += rule([ON, LOAD], ['--kt-lv-a: var(--gradient-start-power-on)', '--kt-lv-b: var(--gradient-end-power-on)']);
      out += rule(ERR, ['--kt-lv-a: var(--destructive)', '--kt-lv-b: color-mix(in srgb, var(--destructive) 70%, black)']);
      bare(['border-radius: 50% !important', 'overflow: hidden', 'background: radial-gradient(circle at 50% 100%, color-mix(in srgb, var(--kt-lv-b) 46%, #0b0c14), #0b0c14 78%) !important',
        `box-shadow: ${lit('0 12px 34px -12px color-mix(in srgb, var(--kt-lv-b) 60%, transparent)', '0 12px 28px -12px rgba(0, 0, 0, 0.5)')} !important`]);
      out += rule(I, [`filter: ${goo}`]);
      const drop: Decl[] = ['border-radius: 50%', 'background: radial-gradient(circle at 40% 30%, color-mix(in srgb, var(--kt-lv-a) 88%, white), var(--kt-lv-a) 45%, var(--kt-lv-b))'];
      out += rule(`${I}::before`, ['content: ""', 'position: absolute', 'left: 6px', 'right: 6px', 'bottom: -22px', 'height: 54px', 'border-radius: 50%', 'background: linear-gradient(var(--kt-lv-a), var(--kt-lv-b))']);
      out += rule(`${I}::after`, ['content: ""', 'position: absolute', 'left: 24px', 'right: 24px', 'top: -16px', 'height: 28px', 'border-radius: 50%', 'background: var(--kt-lv-a)', 'opacity: 0', 'transition: opacity 0.6s ease']);
      const blobs: [number, number, number][] = [[30, 40, 0], [72, 30, 1], [54, 22, 2]];
      const EMPTY = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>');
      blobs.forEach(([x, d], i) => { out += rule(`${C}${IMG((i + 1) as 1 | 2 | 3)}`, [`content: ${EMPTY}`, `inset: auto auto 2px ${x - 8}px !important`, `width: ${d}px !important`, `height: ${d}px !important`, 'opacity: 1 !important', 'scale: 1 !important', 'transition: none !important', ...drop]); });
      out += rule(`${C}::after`, [...full, 'z-index: 1', 'border-radius: 50%', 'background: radial-gradient(44% 24% at 34% 15%, rgba(255, 255, 255, 0.5), transparent), radial-gradient(circle, transparent 60%, rgba(255, 255, 255, 0.14) 100%)', 'box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 -8px 18px rgba(0, 0, 0, 0.35)']);
      out += rule(`${I} > svg`, ['display: none !important']);
      out += rule([at(ON, `${INNER}::after`), at(LOAD, `${INNER}::after`)], ['opacity: 1']);
      const secs = [5.2, 6.8, 4.4];
      blobs.forEach((_, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        loop([at(ON, IMG(n)), at(LOAD, IMG(n))].join(', '), `lv-${n}`, run(secs[i], 'ease-in-out', 2));
        loop(at(LOAD, IMG(n)), `lv-${n}`, run(secs[i] / 2.6, 'ease-in-out', 2));
      });
      if (!anim) blobs.forEach((_, i) => { out += rule(at(ON, IMG((i + 1) as 1 | 2 | 3)), [`translate: 0 ${[-46, -70, -30][i]}px`]); });
      break;
    }

    case 'radar': {
      // Экран радара: тонкие круги, луч и отметки, которые загораются, когда луч их проходит
      out += rule(B, ['--kt-rd: color-mix(in srgb, var(--gradient-start-power-off) 55%, #8a93a8)']);
      out += rule([ON, LOAD], ['--kt-rd: var(--gradient-start-power-on)']);
      out += rule(ERR, ['--kt-rd: var(--destructive)']);
      const ring = (r: number, k: number) => `radial-gradient(circle, transparent ${r - 0.9}px, color-mix(in srgb, var(--kt-rd) ${k}%, transparent) ${r - 0.3}px ${r + 0.3}px, transparent ${r + 0.9}px)`;
      const axis = (deg: number) => `linear-gradient(${deg}deg, transparent calc(50% - 0.5px), color-mix(in srgb, var(--kt-rd) 20%, transparent) calc(50% - 0.5px) calc(50% + 0.5px), transparent calc(50% + 0.5px))`;
      bare(['border-radius: 50% !important', `background: radial-gradient(circle, var(--kt-rd) 0 2.500px, transparent 3.500px), ${ring(20, 42)}, ${ring(40, 34)}, ${axis(0)}, ${axis(90)}, radial-gradient(circle, color-mix(in srgb, var(--kt-rd) 20%, #07090d), #07090d 72%) !important`,
        `box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--kt-rd) 60%, transparent), ${lit('0 0 34px -8px color-mix(in srgb, var(--kt-rd) 60%, transparent)', '0 0 0 transparent')} !important`]);
      out += rule(`${C}::before`, [...full, 'border-radius: 50%', 'background: conic-gradient(transparent 62%, color-mix(in srgb, var(--kt-rd) 12%, transparent) 72%, color-mix(in srgb, var(--kt-rd) 72%, transparent) 99.4%, #fff 99.700%, transparent)', 'opacity: 0', 'transition: opacity 0.6s ease']);
      const blip = (x: number, y: number, r: number) => `radial-gradient(circle at ${x}px ${y}px, #fff 0 ${r * 0.5}px, var(--kt-rd) ${r}px, color-mix(in srgb, var(--kt-rd) 35%, transparent) ${r * 1.9}px, transparent ${r * 3}px)`;
      const blips: Decl[] = [...full, 'opacity: 0', 'transition: opacity 0.5s ease'];
      out += rule(`${I}::before`, [...blips, `background: ${blip(90, 38, 2.6)}, ${blip(98, 78, 1.9)}`]);
      out += rule(`${I}::after`, [...blips, `background: ${blip(36, 86, 2.4)}, ${blip(42, 40, 1.8)}`]);
      out += rule([at(ON, '::before'), at(LOAD, '::before')], ['opacity: 1']);
      out += rule([at(ON, `${INNER}::before`), at(ON, `${INNER}::after`)], ['opacity: 0.9']);
      loop([at(ON, '::before'), at(LOAD, '::before')].join(', '), 'spin', run(4));
      loop(at(LOAD, '::before'), 'spin', run(1.6));
      loop(at(ON, `${INNER}::before`), 'rd-1', run(4, 'linear', 2));
      loop(at(ON, `${INNER}::after`), 'rd-2', run(4, 'linear', 2));
      hideIcons([3]);
      alert('#ffffff');
      break;
    }

    case 'daynight': {
      // Тумблер-пейзаж: на дорожке целая картина, у каждого состояния своя, они сменяются плавно. Ручка - солнце, луна
      // проявляется поверх него. При подключении - закат: он лежит под картинами и виден, пока обе спрятаны
      const w = pw.ringWidth, knob = Math.min(56, 74 - 2 * w - 10), own = pw.ringColor !== 'app' && pw.ringColor !== 'gradient';
      const scene = (night: boolean, on: boolean) => cover(img(152, 74, landscapeArt(pw.dayScene, night ? 'night' : 'day', on ? 115 : 37), true));
      bare(['width: 152px !important', 'height: 74px !important', 'border-radius: 999px !important', 'overflow: hidden',
        `border: ${w}px solid ${own ? 'var(--stroke-power-off)' : pw.dayOn ? '#4b5785' : '#dff0ff'} !important`, `background: ${cover(img(152, 74, landscapeArt(pw.dayScene, 'dusk', 76), true))} !important`,
        'box-shadow: 0 12px 28px -10px rgba(8, 14, 44, 0.55) !important', 'transition: border-color 0.7s ease, box-shadow 0.7s ease !important']);
      out += rule(at(ON), [!own && `border-color: ${pw.dayOn ? '#dff0ff' : '#4b5785'} !important`, `box-shadow: ${lit(`0 12px 34px -8px ${pw.dayOn ? 'rgba(74, 160, 255, 0.6)' : 'rgba(90, 100, 220, 0.6)'}`, '0 12px 28px -10px rgba(8, 14, 44, 0.55)')} !important`]);
      // Картины и тени дорожки
      const pic = (n: 1 | 2, night: boolean) => { out += rule(`${C}${IMG(n)}`, [...stateImg, `content: ${scene(night, n === 1).replace(' center / 100% 100% no-repeat', '')}`, 'object-fit: cover']); };
      pic(1, !pw.dayOn); pic(2, pw.dayOn);
      out += rule(`${C}::after`, [...full, 'z-index: 3', 'border-radius: inherit', 'box-shadow: inset 0 3px 7px rgba(4, 8, 30, 0.42), inset 0 -1.500px 2px rgba(255, 255, 255, 0.28)']);
      const ball: Decl[] = ['content: ""', 'position: absolute', 'z-index: 2', 'left: 50%', 'top: 50%', `width: ${knob}px`, `height: ${knob}px`, `margin: -${knob / 2}px`, 'border-radius: 50%', 'pointer-events: none', 'transform: translateX(-39px)',
        'transition: transform 0.75s cubic-bezier(0.4, 1.3, 0.5, 1), opacity 0.6s ease, box-shadow 0.7s ease'];
      const halo = (c: string, k: number) => [9, 19, 30].map((r, i) => `0 0 0 ${r}px rgba(${c}, ${[0.16, 0.1, 0.06][i] * k})`).join(', ');
      out += rule(`${I}::before`, [...ball, 'background: radial-gradient(circle at 36% 28%, #fffbe0, #ffe27a 34%, #fdbb2b 78%, #f59f13)', `box-shadow: inset -3px -5px 9px rgba(214, 110, 0, 0.35), inset 2px 3px 4px rgba(255, 255, 255, 0.7), 0 4px 12px rgba(20, 30, 70, 0.35), ${halo('255, 255, 255', 1)}`]);
      out += rule(`${I}::after`, [...ball, 'background: radial-gradient(circle at 31% 36%, #a5afc4 0 10%, transparent 11%), radial-gradient(circle at 66% 60%, #aab4c8 0 14%, transparent 15%), radial-gradient(circle at 40% 76%, #b1bbcd 0 7%, transparent 8%), radial-gradient(circle at 64% 26%, #b4bdcf 0 6%, transparent 7%), radial-gradient(circle at 36% 28%, #ffffff, #d6dce8 62%, #b3bccf)',
        `box-shadow: inset -4px -6px 10px rgba(40, 52, 92, 0.35), inset 2px 3px 4px rgba(255, 255, 255, 0.8), 0 4px 12px rgba(4, 8, 30, 0.5), 0 0 22px rgba(196, 210, 255, 0.45), ${halo('205, 216, 255', 0.75)}`]);
      const moon = (state: string, night: boolean) => rule(`${state}::after`, [`opacity: ${night ? 1 : 0}`]);
      out += moon(I, pw.dayOn) + moon(at(ON, INNER), !pw.dayOn);
      out += rule([at(ON, `${INNER}::before`), at(ON, `${INNER}::after`)], ['transform: translateX(39px)']);
      out += rule([at(LOAD, `${INNER}::before`), at(LOAD, `${INNER}::after`), at(ERR, `${INNER}::before`), at(ERR, `${INNER}::after`)], ['transform: none']);
      out += rule([at(LOAD, `${INNER}::after`), at(ERR, `${INNER}::after`)], ['opacity: 0']);
      out += rule(at(LOAD, `${INNER}::before`), ['background: radial-gradient(circle at 36% 28%, #ffe9c2, #ffa45e 45%, #ee5a4c)']);
      out += rule(at(ERR), ['border-color: var(--destructive) !important']);
      out += rule(at(ERR, `${INNER}::before`), ['background: var(--destructive)']);
      hideIcons([1, 2, 3]);
      out += rule(`${C}${IMG(3)}`, [`content: ${ALERT('#ffffff')}`, 'inset: 0 !important', 'margin: auto', 'width: 48px !important', 'height: 48px !important', 'z-index: 4']);
      break;
    }
  }
  if (pw.style !== 'daynight' && pw.style !== 'koala') out += rule(ICONS, ['fill: none']);
  return out;
}

export function sceneKeyframes(pw: ThemeConfig['power']): Record<string, string> {
  switch (pw.style) {
    case 'rocket': if (pw.rocketLook === 'classic') return {
      'rk-stars': 'to { background-position: -64px 64px; }',
      'rk-fly': '0%, 100% { translate: 0 0; rotate: 0deg; } 50% { translate: 3px -3px; rotate: -2deg; }',
      'rk-flame': '0%, 100% { scale: 0.92 0.88; } 50% { scale: 1.06 1.16; }',
      'rk-shake': '0%, 100% { translate: -0.8px 0; } 50% { translate: 0.8px -0.8px; }'
    };
    return {
      'rk-stars': 'to { background-position: 0 256px, 0 128px; }',
      'rk-fly': 'from { translate: 0 0; } to { translate: 0 -5px; }',
      'rk-flame': '0%, 100% { scale: 1 1; } 50% { scale: 0.88 1.2; }',
      'rk-shake': '0%, 100% { translate: -0.8px 0; } 50% { translate: 0.8px -0.8px; }',
      'rk-smoke': 'from { translate: 0 1px; scale: 0.96; } to { translate: 0 -2px; scale: 1.05; }'
    };
    case 'beer': return { 'beer-bubbles': 'to { background-position: 0 -110px; }' };
    case 'koala': return { 'ko-blink': '0% { opacity: 0; } 95% { opacity: 1; } 98% { opacity: 0; }', 'ko-sway': 'from { rotate: -4deg; } to { rotate: 4deg; }' };
    case 'vinyl': case 'radar': return {
      spin: 'to { transform: rotate(360deg); }',
      // Отметка вспыхивает, когда луч её проходит (сверху по часовой), и гаснет к следующему обороту
      ...(pw.style === 'radar' && { 'rd-1': '0%, 100% { opacity: 0.25; } 22% { opacity: 1; }', 'rd-2': '0%, 100% { opacity: 0.45; } 66% { opacity: 1; }' })
    };
    case 'lock': return { 'lock-try': 'from { translate: 0 0; } to { translate: 0 6px; }' };
    case 'blackhole': return { 'bh-disk': 'from { transform: scaleY(0.2) rotate(0deg); } to { transform: scaleY(0.2) rotate(360deg); }' };
    case 'lava': return {
      'lv-1': '0%, 100% { translate: 0 4px; } 50% { translate: 6px -78px; }',
      'lv-2': '0%, 100% { translate: 0 -84px; } 50% { translate: -5px 6px; }',
      'lv-3': '0%, 100% { translate: -4px 2px; } 50% { translate: 8px -66px; }'
    };
    default: return {};
  }
}

/** Плитка сцены в панели: рисунок «Подключено» одной картинкой */
export function sceneThumb(style: PowerStyle, p: Palette, light: boolean, rocket: RocketLook = 'new'): string {
  const g = (x: number, y: number, body: string, t = '') => `<g transform="translate(${x} ${y})${t}">${body}</g>`;
  const a = p.powerOnStart, b = p.powerOnEnd;
  const disc = (fill: string, extra = '') => `<defs>${extra}</defs><circle cx="64" cy="64" r="64" fill="${fill}"/>`;
  const one = (body: string) => img(128, 128, body);
  switch (style) {
    case 'rocket': if (rocket === 'classic') return one(`${disc('url(#sky)', `<radialGradient id="sky" cx=".72" cy=".28" r=".8"><stop stop-color="${mix('#151c3c', a, 0.26)}"/><stop offset=".8" stop-color="#070a16"/></radialGradient>`)}${starsArt()}<g transform="translate(69 57) rotate(45) scale(1.15) translate(-32 -32)"><path d="M27 50h10q1 14-5 23q-6-9-5-23z" fill="#fb5607"/><path d="M29 50h6q1 9-3 15q-4-6-3-15z" fill="#ffd166"/>${rocketClassicArt(p, light)}</g>`);
    return one(`${disc('url(#sky)', '<radialGradient id="sky" cx=".5" cy="1.140" r="1.100"><stop stop-color="#a45ec4"/><stop offset=".32" stop-color="#4a3a8c"/><stop offset=".62" stop-color="#1c1f49"/><stop offset="1" stop-color="#0c1027"/></radialGradient>')}${planetArt()}${starsArt()}<g transform="translate(5 -16) rotate(12 64 74)">${g(52, 99, flameArt(p))}${g(42, 33, rocketArt(p))}</g>`);
    case 'beer': {
      const { body: [, c2, c3], foam } = beerInk('light', p), cav = BEER_CAVITY.mug;
      return one(`<defs><linearGradient id="bb" x2="0" y2="1"><stop stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs>${g(cav.x, cav.y, `<path d="${cav.path}" fill="url(#bb)"/>`)}${g(cav.x, 40, bubblesArt(), ' scale(1 .65)')}${beerGlassArt('mug', light)}${foamArt('mug', foam)}`);
    }
    case 'koala': return one(`${disc('url(#kb)', `<linearGradient id="kb" x2="0" y2="1"><stop stop-color="${mix(a, '#ffffff', 0.2)}"/><stop offset="1" stop-color="${b}"/></linearGradient>`)}${koalaArt('awake')}`);
    case 'vinyl': return one(`${vinylArt()}<path d="M64 64L96 9A64 64 0 0 1 118 30Z" fill="#fff" opacity=".12"/><path d="M64 64L32 119A64 64 0 0 1 10 98Z" fill="#fff" opacity=".1"/>${g(39, 39, labelArt(a, b))}${armArt(light)}`);
    case 'lock': return one(`${shackleArt(mix(p.card, p.foreground, 0.42), mix(p.card, p.foreground, 0.62))}${lockBodyArt(a, b, mix(b, '#000000', 0.62), mix(a, '#ffffff', 0.45))}`);
    case 'blackhole': return one(`<defs><radialGradient id="h"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".57" stop-color="#fff"/><stop offset=".63" stop-color="${mix(a, '#ffffff', 0.4)}"/><stop offset=".72" stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><clipPath id="hf"><rect x="-100" y="0" width="200" height="100"/></clipPath></defs><g transform="translate(64 64) rotate(-13) scale(.86)"><g transform="scale(1 .2) translate(-100 -100)">${accretionArt(a, b, 1)}</g><circle r="64" fill="url(#h)"/><circle r="36" fill="#000"/><g clip-path="url(#hf)"><g transform="scale(1 .2) translate(-100 -100)">${accretionArt(a, b, 1)}</g></g></g>`);
    case 'lava': return one(`${disc('url(#lb)', `<radialGradient id="lb" cy="1"><stop stop-color="${mix('#0b0c14', b, 0.46)}"/><stop offset="1" stop-color="#0b0c14"/></radialGradient><linearGradient id="la" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="lc"><circle cx="64" cy="64" r="64"/></clipPath>`)}<g clip-path="url(#lc)" fill="url(#la)"><path d="M0 128V104Q30 92 44 96C52 98 48 84 52 78A17 17 0 1 1 72 82C74 90 78 96 90 95Q112 94 128 106V128Z"/><circle cx="86" cy="38" r="15"/><circle cx="40" cy="34" r="9"/><ellipse cx="64" cy="2" rx="34" ry="10"/></g><ellipse cx="44" cy="20" rx="24" ry="12" fill="#fff" opacity=".2"/>`);
    case 'radar': return one(`${disc(mix('#07090d', a, 0.16))}<g fill="none" stroke="${a}"><circle cx="64" cy="64" r="20" opacity=".5"/><circle cx="64" cy="64" r="41" opacity=".42"/><circle cx="64" cy="64" r="62.800" stroke-width="2.400" opacity=".75"/><path d="M64 2V126M2 64H126" opacity=".25"/></g><path d="M64 64L64 2A62 62 0 0 1 117.700 33Z" fill="${a}" opacity=".32"/><path d="M64 64L88 7A62 62 0 0 1 117.700 33Z" fill="${a}" opacity=".45"/><path d="M64 64L117.700 33" stroke="#fff" stroke-width="2.200"/><circle cx="92" cy="80" r="4.500" fill="${a}"/><circle cx="36" cy="84" r="3.500" fill="${a}" opacity=".8"/><circle cx="44" cy="38" r="3" fill="${a}" opacity=".6"/>`);
    default: return img(152, 74, `<defs><clipPath id="t"><rect width="152" height="74" rx="37"/></clipPath><radialGradient id="sn" cx=".36" cy=".28"><stop stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffe27a"/><stop offset="1" stop-color="#f9a91c"/></radialGradient></defs><g clip-path="url(#t)">${landscapeArt('hills', 'day', 115)}<circle cx="115" cy="37" r="37" fill="#fff" opacity=".16"/><circle cx="115" cy="37" r="28" fill="url(#sn)"/></g>`);
  }
}
