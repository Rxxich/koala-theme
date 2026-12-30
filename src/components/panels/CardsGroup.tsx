// «Карточки и плитки»: вид фона, стекло и его изгиб, рамка, градиент, скругление.

import { FlaskConical, Info } from 'lucide-react';
import { svgBackdrop } from '../../lib/env';
import { useEditScheme, useStore } from '../../state/store';
import { cardPreview, liquidOn } from '../../lib/generator';
import { cardStops, defaultConfig, detachCardGradient } from '../../lib/defaults';
import { SPOTS } from '../../lib/spots';
import type { CardFill, CardGradient, GlassKind, LiquidProfile, LiquidSmooth, ReflectMode, Surfaces, ThemeConfig } from '../../lib/types';
import { GradientEditor } from '../GradientEditor';
import { Button, Choice, Disclosure, Group, Row, Segmented, Slider, Toggle } from '../ui';
import { CardGradientTiles } from './CardGradients';
import { ColorPick, LoadMeter, SchemeSwitch, tones, useCfg } from './common';

/** Фон карточек: 'app' - как в клиенте (свои настройки выключены), 'liquid' - стекло с преломлением, 'light' - матовое стекло со светящейся кромкой */
type FillChoice = CardFill | 'app' | GlassKind;
const CARD_FILL: { value: FillChoice; label: string; note: string }[] = [
  { value: 'app', label: 'Как в клиенте', note: 'Карточки выглядят как в Koala Clash' },
  { value: 'glass', label: 'Стекло', note: 'Полупрозрачные карточки с размытым фоном' },
  { value: 'liquid', label: 'Жидкое стекло', note: 'Фон у краёв карточки изгибается, как под толстой линзой. Лучше всего видно на картинке или узоре' },
  { value: 'light', label: 'Стекло light', note: 'Матовое стекло, кромка светится тем, что лежит под ним: яркая картинка подсвечивает края карточки' },
  { value: 'solid', label: 'Сплошные', note: 'Без прозрачности - самый лёгкий вариант' },
  { value: 'transparent', label: 'Без фона', note: 'Только текст поверх фона окна, выбранный сервер по-прежнему выделяется' }
];
const PROFILE: { value: LiquidProfile; label: React.ReactNode; title?: string }[] = [
  { value: 'smooth', label: 'Плавный' },
  { value: 'fold', label: <><FlaskConical size={13} />Экспериментальный</>, title: 'Крутой скос толстой линзы: у кромки фон сжат и перевёрнут' }
];
const SMOOTH: { value: LiquidSmooth; label: string }[] = [{ value: 'off', label: 'Нет' }, { value: 'soft', label: 'Мягкое' }, { value: 'exact', label: 'Точное' }];
const REFLECT: { value: ReflectMode; label: string; note: string }[] = [
  { value: 'off', label: 'Нет', note: '' },
  { value: 'outside', label: 'Вокруг карточки', note: 'В кромке - то, что лежит рядом с карточкой: яркая картинка возле неё красит край своим цветом.' },
  { value: 'content', label: 'На карточке', note: 'В кромке - текст, флаги и цифры пинга самой карточки, у кнопки подключения - её значок. Видно на любом фоне.' },
  { value: 'surface', label: 'Под карточкой', note: 'В кромке - фон под самим стеклом, ближе к середине. Действует и на боковую панель.' }
];

/** Сайт открыт не в Chromium: превью не покажет преломление, хотя в Koala Clash оно будет */
export function NoRefractionNote() {
  if (svgBackdrop) return null;
  return (
    <div className="csp-note">
      <Info size={14} />
      <span>Этот браузер не рисует преломление, превью показывает обычное стекло. В Koala Clash всё работает, а чтобы увидеть здесь, откройте сайт в Chrome, Edge или Яндекс Браузере.</span>
    </div>
  );
}

/** Стекло под жидкое: размытие 4px, непрозрачность до 30%, насыщенность от 150% - как у жидкого стекла Apple */
function thinGlass(s: Surfaces) {
  s.blur = 4;
  s.opacity = Math.min(s.opacity, 30);
  s.saturate = Math.max(s.saturate, 150);
}

/** Матовое стекло под light: фон проступает мягкими цветными пятнами */
function frostedGlass(s: Surfaces) {
  s.blur = 10;
  s.opacity = 40;
  s.saturate = 120;
}

/** Вид стекла карточек; null - карточки не стеклянные или как в клиенте */
const glassKind = (s: Surfaces): GlassKind | null => !s.custom || s.fill !== 'glass' ? null : !s.liquid ? 'glass' : s.liquidLight ? 'light' : 'liquid';

export function CardsGroup() {
  const { config, set, update } = useCfg();
  const notify = useStore((st) => st.notify);
  const s = config.surfaces;
  const scheme = useEditScheme();
  const p = config.palette[scheme];
  /** Любая настройка карточек включает "свои поверхности" */
  const setCard = <K extends keyof Surfaces>(k: K, v: Surfaces[K]) => update((c) => { c.surfaces[k] = v; c.surfaces.custom = true; }, `surfaces.${k}`);
  const liquid = liquidOn(s);
  const light = liquid && s.liquidLight;
  const bend = liquid && !light;
  const fold = s.liquidProfile === 'fold';
  const edgeLight = liquid && s.liquidEdgeLight > 0;
  const fill: FillChoice = !s.custom ? 'app' : glassKind(s) ?? s.fill;
  /**
   * Смена фона карточек. У каждого вида стекла свои непрозрачность, размытие и насыщенность: уходя с вида,
   * они запоминаются, а при возврате восстанавливаются - прозрачное жидкое стекло не превращается в матовое
   * после примерки light. В первый раз light делает стекло матовым, а жидкое - прозрачнее, если оно густое
   */
  const pickFill = (v: FillChoice) => {
    const from = glassKind(s);
    const to = v === 'glass' || v === 'liquid' || v === 'light' ? v : null;
    const memo = to && to !== from && s.glassMemory[to].opacity >= 0 ? s.glassMemory[to] : null;
    const first = to && to !== from && !memo ? to : null;
    // Густое стекло (по умолчанию размытие 24px) прячет преломление целиком - при выборе жидкого делаем его прозрачнее
    const thick = first === 'liquid' && (s.blur > 8 || s.opacity > 40);
    update((c) => {
      const cs = c.surfaces;
      if (from) cs.glassMemory[from] = { opacity: cs.opacity, blur: cs.blur, saturate: cs.saturate };
      cs.custom = v !== 'app';
      if (v === 'app') return;
      cs.fill = to ? 'glass' : (v as CardFill);
      cs.liquid = to === 'liquid' || to === 'light';
      cs.liquidLight = to === 'light';
      if (memo) Object.assign(cs, memo);
      else if (first === 'light') frostedGlass(cs);
      else if (thick) thinGlass(cs);
    });
    if (memo) notify(`Вернулись настройки этого стекла: непрозрачность ${memo.opacity}%, размытие ${memo.blur}px. Ctrl+Z - отменить`);
    else if (first === 'light') notify('Стекло стало матовым: размытие 10px, непрозрачность 40% - так фон проступает мягкими пятнами. Ctrl+Z - вернуть');
    else if (thick) notify('Стекло стало прозрачнее: размытие 4px, непрозрачность до 30% - иначе преломления не видно. Ctrl+Z - вернуть');
  };
  const glass = s.fill === 'glass' && s.custom;
  const stroke = tones(p, s.borderColor, s.borderCustom).pick ?? p.stroke;
  const reflect = REFLECT.find((r) => r.value === s.liquidReflect);

  return (
    <>
      <Group title="Фон карточек" spot={SPOTS.tiles} hint="Карточки серверов, плитки главной, профили и окна. Боковая панель повторяет их, если у неё выбрано «Как карточки»">
        <div className="fill-grid" style={{ '--bg': p.background, '--a': p.powerOnStart, '--b': p.primary, '--c': p.card, '--st': p.stroke, '--fg': p.foreground } as React.CSSProperties}>
          {CARD_FILL.map((o) => (
            <Choice key={o.value} active={fill === o.value} onClick={() => pickFill(o.value)} title={o.note}>
              <span className="fd"><i className={`fd-card fd-${o.value}`}><b /><b /></i></span>
              <span>{o.label}</span>
            </Choice>
          ))}
        </div>
        <p className="note">{CARD_FILL.find((o) => o.value === fill)!.note}.{light && ' Действует и на стеклянную боковую панель и кнопку подключения «Стекло».'}</p>
        {glass && (
          <>
            <Slider label="Непрозрачность" hint="100% - карточки сплошные, меньше - сквозь них виден фон" value={s.opacity} min={0} max={100} unit="%" onChange={(v) => setCard('opacity', v)} />
            <Slider label="Размытие фона" hint="Матовое стекло под полупрозрачными карточками. 0 - выключить" value={s.blur} min={0} max={60} unit="px" onChange={(v) => setCard('blur', v)} />
            <Slider label="Насыщенность" value={s.saturate} min={50} max={250} unit="%" disabled={s.blur === 0} onChange={(v) => setCard('saturate', v)} />
            <Slider label="Шероховатость" hint="Мелкое зерно поверх стекла, как у пескоструйного. Действует и на стеклянную боковую панель, окна и меню" value={s.grain} min={0} max={100} unit="%" onChange={(v) => setCard('grain', v)} />
          </>
        )}
        {bend && (s.blur > 8 || s.opacity > 40) && (
          <Button size="sm" variant="soft" title="Размытие 4px, непрозрачность до 30%, насыщенность от 150%. Сильное размытие и плотная заливка прячут преломление"
            onClick={() => update((c) => thinGlass(c.surfaces))}>Сделать стекло прозрачнее</Button>
        )}
      </Group>

      {bend && (
        <Group title="Изгиб у кромки" spot={SPOTS.tiles}>
          <NoRefractionNote />
          <LoadMeter />
          <Segmented<LiquidProfile> size="sm" value={s.liquidProfile} options={PROFILE}
            onChange={(v) => update((c) => { c.surfaces.liquidProfile = v; c.surfaces.custom = true; if (v === 'fold') Object.assign(c.surfaces, { liquidStrength: 30, liquidEdge: 12 }); }, 'surfaces.liquidProfile')} />
          <p className="note">{fold ? 'Крутой скос толстой линзы: узкая полоса у края показывает фон сжатым и перевёрнутым, середина ровная.' : 'Фон у края изгибается мягко и нигде не складывается.'}</p>
          <Slider label="Преломление" hint={fold ? 'Из какой глубины под стеклом кромка берёт фон. Складка видна, когда преломление заметно больше ширины кромки, лучше всего - в 2-3 раза. 0 - фон не изгибается'
            : 'Насколько сдвигается фон у самого края. При сильном преломлении кромка сама становится шире, чтобы фон не ломался складкой. Если мелкие детали у края вытягиваются в полосы - уменьшите его или расширьте кромку. 0 - фон не изгибается'}
            value={s.liquidStrength} min={0} max={40} unit="px" onChange={(v) => setCard('liquidStrength', v)} />
          <Slider label="Ширина кромки" hint="Полоса у края, где фон изгибается. Узкая - середина остаётся ровной, широкая - вся карточка как увеличительное стекло" value={s.liquidEdge} min={6} max={50} unit="px" onChange={(v) => setCard('liquidEdge', v)} />
          {fold && <Slider label="Размытие кромки" hint={s.blur > 0 ? 'Сглаживает рваные линии там, где фон сжат. Пока у стекла есть своё размытие, вместе с кромкой чуть размывается и середина - так это почти бесплатно'
            : 'Сглаживает рваные линии там, где фон сжат. Размывается только полоса у края, середина резкая. Это вдвое тяжелее: с размытием фона хотя бы 1px кромка размывается почти бесплатно'}
            value={s.liquidFoldBlur} min={0} max={4} step={0.5} unit="px" onChange={(v) => setCard('liquidFoldBlur', v)} />}
          <Row label="Отражение кромки" stack hint="Край стекла подсвечивается тем, что ярче него. Тёмное отражения не даёт">
            <Segmented<ReflectMode> wrap size="sm" value={s.liquidReflect} options={REFLECT} onChange={(v) => setCard('liquidReflect', v)} />
          </Row>
          {reflect && s.liquidReflect !== 'off' && (
            <>
              <p className="note">{reflect.note}{fold && (s.liquidReflect === 'content' ? ' Глубина, ширина и размытие - из ползунков выше.' : ' Ширина - как у кромки.')}</p>
              <Slider label="Сила отражения" hint="50% - отражение как есть, больше - ярче" value={s.liquidReflectShine} min={10} max={100} unit="%" onChange={(v) => setCard('liquidReflectShine', v)} />
              {!fold && <Slider label="Ширина отражения" value={s.liquidReflectWidth} min={3} max={20} unit="px" onChange={(v) => setCard('liquidReflectWidth', v)} />}
            </>
          )}
          <Disclosure id="liquid-fine" title="Тонкая настройка" note="линза, радужность, сглаживание">
            <Slider label="Линза" hint="Фон под всей карточкой увеличен, как под лупой. У боковой панели линзы нет: она слишком высокая. 0 - выключить" value={s.liquidLens} min={0} max={100} unit="%" onChange={(v) => setCard('liquidLens', v)} />
            <Slider label="Радужность" hint="У кромки цвета расходятся, как в призме. 0 - выключить" value={s.liquidRainbow} min={0} max={100} unit="%" onChange={(v) => setCard('liquidRainbow', v)} />
            <Row label="Сглаживание" hint="Тонкие линии узора под стеклом рвутся лесенкой. Мягкое - стекло размывается на полпикселя, почти бесплатно. Точное - линии ровные, середина чёткая, но стекло вдвое тяжелее">
              <Segmented<LiquidSmooth> size="sm" value={s.liquidSmooth} options={SMOOTH} onChange={(v) => setCard('liquidSmooth', v)} />
            </Row>
          </Disclosure>
        </Group>
      )}

      {light && (
        <Group title="Светящаяся кромка" spot={SPOTS.tiles}>
          <NoRefractionNote />
          <LoadMeter />
          <Slider label="Ширина кромки" hint="Узкая - тонкая светящаяся грань, широкая - толстый скос стекла" value={s.liquidRim} min={3} max={20} unit="px" onChange={(v) => setCard('liquidRim', v)} />
          <Slider label="Глубина отсвета" hint="Откуда кромка берёт свет: на сколько пикселей ближе к середине" value={s.liquidReach} min={6} max={60} unit="px" onChange={(v) => setCard('liquidReach', v)} />
          <Slider label="Яркость кромки" hint="Во сколько раз усиливается свет. 100% - как есть" value={s.liquidShine} min={100} max={300} step={10} unit="%" onChange={(v) => setCard('liquidShine', v)} />
          <Toggle label="Рассеянный свет" hint="Кромку подсвечивает размытое пятно фона рядом, а не его копия: свечение мягче, а при прокрутке стекло примерно на треть легче" checked={s.liquidLightDiffuse} onChange={(v) => setCard('liquidLightDiffuse', v)} />
          <Toggle label="Кромка светится всегда" hint="Выключено - кромка загорается только над яркими местами фона. Включено - светлая рамка на любом фоне, даже на чёрном" checked={s.liquidRimAlways} onChange={(v) => setCard('liquidRimAlways', v)} />
          <Toggle label="Мягкий ободок" hint="Светлое свечение по всему краю стекла изнутри. Вместе с бликами по кромке получается толстое стекло" checked={s.liquidGlow} onChange={(v) => setCard('liquidGlow', v)} />
        </Group>
      )}

      {s.custom && s.fill !== 'transparent' && (
        <Group title="Рамка и блики" spot={SPOTS.tiles}>
          {liquid && <Slider label="Световая рамка" hint="Рамка толстого стекла: сверху и снизу кромка ловит свет, по бокам темнеет. Заменяет обычную рамку и блики, прокрутку не замедляет. 0 - обычная рамка" value={s.liquidEdgeLight} min={0} max={100} unit="%" onChange={(v) => setCard('liquidEdgeLight', v)} />}
          {!edgeLight && (
            <>
              <Slider label="Толщина рамки" value={s.borderWidth} min={0} max={3} step={0.5} unit="px" onChange={(v) => setCard('borderWidth', v)} />
              {s.borderWidth > 0 && (
                <>
                  <Slider label="Заметность рамки" value={s.borderOpacity} min={0} max={100} unit="%" onChange={(v) => setCard('borderOpacity', v)} />
                  <ColorPick label="Цвет рамки" hint="Авто - цвет рамок из палитры. Рамки карточек, плиток, профилей, окон и боковой панели" value={s.borderColor} custom={s.borderCustom}
                    onChange={(v) => setCard('borderColor', v)} onCustom={(v) => setCard('borderCustom', v)} />
                </>
              )}
              <Toggle label="Блик по верхней кромке" hint="Светлая линия сверху, как у стекла. Не работает со стилем теней «Неоморфизм» - у него свой объём" checked={s.highlight} onChange={(v) => setCard('highlight', v)} />
              <Toggle label="Блик по нижней кромке" hint="Светлая линия снизу, слабее верхней: свет, прошедший сквозь толщу стекла. Не работает с «Неоморфизмом»" checked={s.highlightBottom} onChange={(v) => setCard('highlightBottom', v)} />
            </>
          )}
        </Group>
      )}

      <Group title="Форма и градиент" spot={SPOTS.tiles}>
        <Slider label="Скругление" hint="От этого значения считаются все радиусы: кнопки, поля, карточки. 0 - острые углы" value={Math.round(s.radius * 160) / 10} min={0} max={28} step={0.5} unit="px" onChange={(v) => set('surfaces', 'radius', v / 16)} />
        <div className="radius-demo">
          {[0.6, 1, 1.4].map((k) => <span key={k} style={{ borderRadius: `calc(${s.radius}rem * ${k})`, borderColor: s.custom ? stroke : p.stroke, borderWidth: s.borderWidth,
            background: cardPreview(s, p, scheme, Math.max(30, s.custom && s.fill === 'solid' ? 100 : s.opacity)) }} />)}
        </div>
        {s.fill !== 'transparent' && <Toggle label="Градиент карточек" hint="Действует и на боковую панель «Как карточки» и «Стекло». Включает свои настройки карточек" checked={s.custom && s.gradient} onChange={(v) => setCard('gradient', v)} />}
        {s.fill !== 'transparent' && s.custom && s.gradient && <CardGradientBlock />}
      </Group>
    </>
  );
}

/* ---------- Градиент карточек ---------- */

const CARD_GRADIENT_KINDS: { value: CardGradient; label: string }[] = [
  { value: 'soft', label: 'Лёгкий' }, { value: 'linear', label: 'Линейный' }, { value: 'radial', label: 'Радиальный' }, { value: 'conic', label: 'Конический' }
];

/** Свой градиент карточек: точки цвета, как у фона окна. Точки у светлой и тёмной схемы свои */
function CardGradientBlock() {
  const { config, update } = useCfg();
  const s = config.surfaces;
  const scheme = useEditScheme();
  const p = config.palette[scheme];
  // Как и остальные настройки карточек, любая правка градиента включает свои поверхности
  const edit = (fn: (c: ThemeConfig) => void, key?: string) => update((c) => { fn(c); c.surfaces.custom = true; }, key);
  const put = <K extends 'gradientAngle' | 'gradientX' | 'gradientY'>(k: K, v: Surfaces[K]) => edit((c) => { c.surfaces[k] = v; }, `surfaces.${k}`);
  const pickKind = (v: CardGradient) => edit((c) => {
    // Первый переход на свой градиент: точки - из палитры темы («Светлее сверху»), а не стандартной палитры клиента
    if (c.surfaces.gradientKind === 'soft' && v !== 'soft' && !c.surfaces.gradientPreset
      && JSON.stringify(c.surfaces.gradientStops) === JSON.stringify(defaultConfig().surfaces.gradientStops)) c.surfaces.gradientPreset = 'lighter';
    c.surfaces.gradientKind = v;
  });
  const own = s.gradientKind !== 'soft';
  return (
    <div className="card-grad" id="card-gradient">
      <Segmented<CardGradient> size="sm" value={s.gradientKind} onChange={pickKind} options={CARD_GRADIENT_KINDS} />
      {!own && <p className="note">Карточка чуть светлее сверху - объём без теней. Свои цвета и положения - в линейном, радиальном и коническом.</p>}
      {own && (
        <>
          <CardGradientTiles />
          <p className="note">{s.gradientPreset
            ? 'Цвета заготовки берутся из палитры и меняются вместе с ней. Если подвинуть или перекрасить точку, градиент станет своим и от палитры отвяжется.'
            : 'Свои точки цвета: от палитры они не зависят. Заготовка выше снова свяжет градиент с палитрой.'}</p>
          {config.mode === 'both' && <SchemeSwitch note="Цвета для схемы" />}
          <GradientEditor stops={cardStops(s, p, scheme)} onChange={(stops) => edit((c) => { detachCardGradient(c); c.surfaces.gradientStops[scheme] = stops; }, 'surfaces.gradientStops')}
            swatches={[p.card, p.primary, p.powerOnStart, p.powerOnEnd, p.foreground, p.background, p.accent]} />
          <p className="note">Прозрачность точек - от непрозрачности карточек выше.</p>
          {s.gradientKind !== 'radial' && <Slider label="Угол" value={s.gradientAngle} min={0} max={360} unit="°" onChange={(v) => put('gradientAngle', v)} />}
          {s.gradientKind !== 'linear' && (
            <>
              <Slider label="Центр по горизонтали" value={s.gradientX} min={0} max={100} unit="%" onChange={(v) => put('gradientX', v)} />
              <Slider label="Центр по вертикали" value={s.gradientY} min={0} max={100} unit="%" onChange={(v) => put('gradientY', v)} />
            </>
          )}
        </>
      )}
    </div>
  );
}
