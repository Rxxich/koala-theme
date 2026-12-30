// Раздел "Кнопка подключения".

import { useMemo } from 'react';
import { useStore, useEditScheme } from '../../state/store';
import { sphereImage } from '../../lib/sphere';
import { POWER_ICONED, POWER_PLAIN, POWER_RINGED, POWER_ROUND, POWER_SELF, POWER_STRETCH, POWER_TOGGLES } from '../../lib/power';
import { POWER_SCENES, sceneThumb } from '../../lib/powerScenes';
import type { BeerGlass, RocketLook, BeerKind, DayScene, NameGlassFill, NameLook, OrbColor, PowerFill, PowerHover, PowerIcon, PowerIdle, PowerRing, PowerShape, PowerStyle, PowerVolume, ToggleLook } from '../../lib/types';
import { ColorField } from '../ColorPicker';
import { Choice, Group, Row, Segmented, Slider, Toggle } from '../ui';
import { ColorChoice, PanelHead, SubTabs, useCfg, useSubTab, type SubTab } from './common';
import { SPOTS } from '../../lib/spots';

type Tab = 'style' | 'shape' | 'glow' | 'name' | 'motion';
const TABS: SubTab<Tab>[] = [
  { id: 'style', label: 'Стиль' }, { id: 'shape', label: 'Форма' }, { id: 'glow', label: 'Подсветка' }, { id: 'motion', label: 'Движение' }, { id: 'name', label: 'Надпись', page: 'home' }
];

const STYLES: { title: string; items: { value: PowerStyle; label: string; note: string }[] }[] = [
  { title: 'Свет и форма', items: [
    { value: 'app', label: 'Как в клиенте', note: 'Стандартный круг клиента. Форма, заливка и подсветка настраиваются на соседних вкладках' },
    { value: 'minimal', label: 'Минимал', note: 'Плоский диск без лишнего: подключено - залит акцентом' },
    { value: 'ring', label: 'Кольцо', note: 'Тёмный диск и тонкое светящееся кольцо, которое медленно вращается' },
    { value: 'glass', label: 'Стекло', note: 'Стеклянный диск. При подключении снизу загорается цвет кнопки' },
    { value: 'eclipse', label: 'Затмение', note: 'Чёрный диск, из-за края выходит свет. При подключении разгорается корона' },
    { value: 'aura', label: 'Аура', note: 'Мягкие пятна света медленно перетекают внутри диска' },
    { value: 'pearl', label: 'Перламутр', note: 'Матовый диск с пастельным переливом. Отключено - тусклый, подключено - светится и переливается' },
    { value: 'waves', label: 'Волны', note: 'Тонкие кольца расходятся от кнопки, пока есть соединение' },
    { value: 'sphere', label: 'Сфера из частиц', note: '150 точек вращаются в шаре, как в Koala Sage & Night' },
    { value: 'globe', label: 'Глобус', note: 'Вращающаяся сетка меридианов с огоньками городов' },
    { value: 'caustic', label: 'Шар света', note: 'Прозрачный стеклянный шар, внутри закручивается лента света' },
    { value: 'radar', label: 'Радар', note: 'Луч обходит экран по кругу, отметки загораются, когда он их проходит' }
  ] },
  { title: 'Сцены', items: [
    { value: 'rocket', label: 'Ракета', note: 'Стоит на площадке, при подключении дрожит в дыму, а подключено - летит среди звёзд' },
    { value: 'beer', label: 'Пиво', note: 'Пустой бокал наливается, пока идёт подключение. Подключено - полный, с пеной и пузырьками' },
    { value: 'koala', label: 'Коала', note: 'Спит, пока отключено. Подключение будит её, и дальше она смотрит и моргает' },
    { value: 'vinyl', label: 'Пластинка', note: 'Тонарм опускается на пластинку, и она крутится, пока есть соединение' },
    { value: 'lock', label: 'Замок', note: 'Отключено - открыт, подключено - дужка защёлкивается и замок загорается' },
    { value: 'blackhole', label: 'Чёрная дыра', note: 'Вокруг чёрного диска вращается светящееся кольцо. Отключено - остывшее, серое' },
    { value: 'lava', label: 'Лавовая лампа', note: 'Капли всплывают, сливаются и рвутся. Отключено - лежат на дне' }
  ] },
  { title: 'Тумблеры', items: [
    { value: 'toggle', label: 'Тумблер', note: 'Большой переключатель вместо круга: классический, стекло, шар света или нить' },
    { value: 'daynight', label: 'День и ночь', note: 'Луна над ночным пейзажем сменяется солнцем и ясным днём. Пока идёт подключение - закат' }
  ] }
];
const RINGS: { value: PowerRing; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'gradient', label: 'Градиент' }, { value: 'primary', label: 'Акцент' }, { value: 'foreground', label: 'Цвет текста' }, { value: 'custom', label: 'Свой' }
];
const VOLUMES: { value: PowerVolume; label: string }[] = [
  { value: 'none', label: 'Плоская' }, { value: 'convex', label: 'Выпуклая' }
];

export function PowerPanel() {
  const { config, set, update } = useCfg();
  const setUi = useStore((s) => s.set);
  const power = useStore((s) => s.power);
  const tab = useSubTab('power', TABS);
  const scheme = useEditScheme();
  const p = config.palette[scheme];
  const pw = config.power;
  const orb = { '--a': p.powerOnStart, '--b': p.powerOnEnd, '--s': p.powerOnStroke, '--bg': p.background, '--c': p.card, '--p': p.primary } as React.CSSProperties;
  const pick = (v: PowerStyle) => {
    update((c) => { c.power.style = v; });
    setUi({ page: 'home', power: power === 'off' ? 'on' : power });
  };
  /** Рисунок круглый и свой: форма, рамка и заливка к нему не относятся */
  const round = POWER_ROUND.includes(pw.style), self = POWER_SELF.includes(pw.style);
  // Настройки «Шара света»: и у стиля кнопки, и у ручки тумблера
  const orbControls = (
    <>
      <Slider label="Сила фона" hint="Плотность стекла внутри шара. Меньше - сквозь шар виден фон, 0 - остаются только обод и лента" value={pw.orbBg} min={0} max={100} unit="%" onChange={(v) => set('power', 'orbBg', v)} />
      <ColorChoice<OrbColor> label="Цвет ленты" hint="Ядро ленты всегда белое, цвет получают свечение по её сторонам и блики на ободе. Призма - природные голубой и тёплый, цвет кнопки - «Подключено» из палитры"
        value={pw.orbColor} custom={pw.orbCustom} onChange={(v) => set('power', 'orbColor', v)} onCustom={(v) => set('power', 'orbCustom', v)} options={[
          { value: 'prism', label: 'Призма' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'primary', label: 'Акцент' }, { value: 'custom', label: 'Свой' }
        ]} />
    </>
  );
  const toggle = pw.style === 'toggle', track = POWER_TOGGLES.includes(pw.style);
  const plain = POWER_PLAIN.includes(pw.style);
  // Глобус в плитке - та же картинка, что попадёт в тему: вращение под курсором, в покое неподвижный кадр
  const globe = useMemo(() => ({ '--globe': sphereImage(true, 30), '--globe-s': sphereImage(false, 30) }) as React.CSSProperties, []);

  // Плитки сцен рисуются теми же картинками, что и сами кнопки
  const thumbs = useMemo(() => Object.fromEntries(POWER_SCENES.map((s) => [s, sceneThumb(s, p, scheme === 'light', pw.rocketLook)])), [p, scheme, pw.rocketLook]);

  return (
    <>
      <PanelHead title="Кнопка подключения" text="Главная кнопка на домашней странице. Её цвета - в палитре." />
      <SubTabs section="power" tabs={TABS} />

      {tab === 'style' && (
        <>
          <Group title="Стиль" spot={SPOTS.power}>
            {STYLES.map((g) => (
              <div key={g.title}>
                <p className="power-kind">{g.title}</p>
                <div className="power-grid">
                  {g.items.map((o) => (
                    <Choice key={o.value} active={pw.style === o.value} onClick={() => pick(o.value)} title={o.note}>
                      {thumbs[o.value] ? <span className={`orb-scene ${o.value === 'daynight' ? 'wide' : ''}`} style={{ backgroundImage: thumbs[o.value] }} />
                        : <span className={`orb orb-${o.value}`} style={o.value === 'globe' ? { ...orb, ...globe } : orb}><i /></span>}
                      <span>{o.label}</span>
                    </Choice>
                  ))}
                </div>
              </div>
            ))}
            <p className="note">{STYLES.flatMap((g) => g.items).find((o) => o.value === pw.style)!.note}</p>
          </Group>

          {pw.style === 'rocket' && (
            <Group title="Ракета" spot={SPOTS.power}>
              <Row label="Вид"><Segmented<RocketLook> size="sm" value={pw.rocketLook} onChange={(v) => set('power', 'rocketLook', v)} options={[{ value: 'new', label: 'Новая' }, { value: 'classic', label: 'Старая' }]} /></Row>
            </Group>
          )}

          {pw.style === 'beer' && (
            <Group title="Пиво" spot={SPOTS.power}>
              <Row label="Бокал"><Segmented<BeerGlass> size="sm" value={pw.beerGlass} onChange={(v) => set('power', 'beerGlass', v)} options={[{ value: 'mug', label: 'Кружка' }, { value: 'glass', label: 'Высокий' }]} /></Row>
              <Row label="Что налито" stack><Segmented<BeerKind> wrap size="sm" value={pw.beerKind} onChange={(v) => set('power', 'beerKind', v)} options={[
                { value: 'light', label: 'Светлое' }, { value: 'dark', label: 'Тёмное' }, { value: 'cherry', label: 'Вишнёвое' }, { value: 'power', label: 'Цвет кнопки' }
              ]} /></Row>
            </Group>
          )}

          {pw.style === 'daynight' && (
            <Group title="День и ночь" spot={SPOTS.power}>
              <Row label="Пейзаж" stack><Segmented<DayScene> wrap size="sm" value={pw.dayScene} onChange={(v) => set('power', 'dayScene', v)} options={[
                { value: 'hills', label: 'Горы' }, { value: 'clouds', label: 'Облака' }, { value: 'city', label: 'Город' }, { value: 'sea', label: 'Море' }
              ]} /></Row>
              <Toggle label="День, когда подключено" hint="Выключите - и подключение будет ночью, а отключённая кнопка - днём" checked={pw.dayOn} onChange={(v) => set('power', 'dayOn', v)} />
            </Group>
          )}

          {pw.style === 'caustic' && <Group title="Шар света" spot={SPOTS.power}>{orbControls}</Group>}

          {toggle && (
            <Group title="Тумблер" spot={SPOTS.power}>
              {pw.style === 'toggle' && (
                <>
                  <Row label="Вид" stack><Segmented<ToggleLook> wrap size="sm" value={pw.toggleLook} onChange={(v) => set('power', 'toggleLook', v)} options={[{ value: 'classic', label: 'Классический' }, { value: 'glass', label: 'Стекло' }, { value: 'orb', label: 'Шар света' }, { value: 'filament', label: 'Нить' }]} /></Row>
                  <Toggle label="Вертикально" hint="Тумблер стоит стоймя: «подключено» вверху" checked={pw.toggleVertical} onChange={(v) => set('power', 'toggleVertical', v)} />
                  {pw.toggleLook === 'filament' && <p className="note">Дорожка - стекло карточек из «Поверхностей», как у вида «Стекло». Вдоль неё тонкая нить: при подключении она загорается цветами кнопки, бусина уезжает к концу «подключено».</p>}
                  {pw.toggleLook === 'orb' && (
                    <>
                      <p className="note">Дорожка - стекло карточек из «Поверхностей», как у вида «Стекло». На ручке маленький шар с лентой света.</p>
                      {orbControls}
                      <Slider label="Световой след" hint="Тонкая линия света за ручкой, когда подключено. 0 - без следа" value={pw.orbTrail} min={0} max={100} unit="%" onChange={(v) => set('power', 'orbTrail', v)} />
                      <Slider label="Размер ручки" value={pw.knobSize} min={36} max={66} unit="px" onChange={(v) => set('power', 'knobSize', v)} />
                    </>
                  )}
                  {pw.toggleLook === 'glass' && (
                    <>
                      <p className="note">Дорожка - стекло карточек из «Поверхностей»: непрозрачность, градиент, размытие, насыщенность, шероховатость, цвет и заметность рамки, блики по верхней и нижней кромке. Толщина рамки - на вкладке «Форма».</p>
                      <Toggle label="Свечение ручки" hint="Ручка светится цветом кнопки подключения, свет растекается по стеклу. Выключите - останется ручка цвета кнопки с обычной тенью" checked={pw.toggleGlow} onChange={(v) => set('power', 'toggleGlow', v)} />
                      {pw.toggleGlow && <Slider label="Сила свечения" hint="Насколько далеко и ярко свет от ручки расходится по стеклу. 0 - без свечения и без тени" value={pw.knobGlow} min={0} max={100} unit="%" onChange={(v) => set('power', 'knobGlow', v)} />}
                      <Slider label="Свет внутри ручки" hint="Светлое пятно в середине ручки и блик сверху: из-за них ручка выглядит светящейся изнутри. 0 - ровный цвет кнопки" value={pw.knobShine} min={0} max={100} unit="%" onChange={(v) => set('power', 'knobShine', v)} />
                      <Slider label="Размер ручки" value={pw.knobSize} min={36} max={66} unit="px" onChange={(v) => set('power', 'knobSize', v)} />
                      <Slider label="Непрозрачность ручки" hint="Меньше - сквозь ручку видна дорожка, как у стеклянной капли. Значок на ручке остаётся чётким" value={pw.knobOpacity} min={0} max={100} unit="%" onChange={(v) => set('power', 'knobOpacity', v)} />
                    </>
                  )}
                  {(pw.toggleLook === 'classic' || pw.toggleLook === 'glass') && <Toggle label="Значок на ручке" hint="Питание и пауза. Спиннер подключения и знак ошибки видны всегда" checked={pw.toggleIcon} onChange={(v) => set('power', 'toggleIcon', v)} />}
                </>
              )}
            </Group>
          )}
        </>
      )}

      {tab === 'shape' && (
        <>
          <Group title="Форма и заливка" spot={SPOTS.power}>
            <Slider label="Размер" value={pw.size} min={70} max={150} unit="%" onChange={(v) => set('power', 'size', v)} />
            {!round && !track && (
              <Row label="Форма"><Segmented<PowerShape> size="sm" value={pw.shape} options={[{ value: 'circle', label: 'Круг' }, { value: 'squircle', label: 'Сквиркл' }, { value: 'square', label: 'Квадрат' }]}
                onChange={(v) => update((c) => { c.power.shape = v; if (v !== 'circle') c.power.corner = v === 'square' ? 20 : 34; })} /></Row>
            )}
            {!round && !track && pw.shape !== 'circle' && <Slider label="Скругление углов" hint="Доля от высоты кнопки. 50% - углы полностью круглые" value={pw.corner} min={0} max={50} unit="%" onChange={(v) => set('power', 'corner', v)} />}
            {POWER_STRETCH.includes(pw.style) && <Slider label="Ширина" hint="Круг шире 100% становится капсулой, сквиркл и квадрат - прямоугольником" value={pw.stretch} min={100} max={200} step={5} unit="%" onChange={(v) => set('power', 'stretch', v)} />}
            {(plain || pw.style === 'glass') && (
              <>
                <Row label="Заливка" stack>
                  <Segmented<PowerFill> wrap size="sm" value={pw.fill} onChange={(v) => set('power', 'fill', v)} options={[
                    { value: 'app', label: 'Как в клиенте' }, { value: 'radial', label: 'Радиальная' }, { value: 'linear', label: 'Линейная' }, { value: 'conic', label: 'Коническая' }, { value: 'solid', label: 'Сплошная' }, { value: 'none', label: 'Прозрачная' }
                  ]} />
                </Row>
                {pw.fill !== 'app' && pw.fill !== 'none' && pw.style !== 'glass' && <Slider label="Плотность заливки" value={pw.fillOpacity} min={10} max={100} unit="%" onChange={(v) => set('power', 'fillOpacity', v)} />}
                {(pw.fill === 'radial' || pw.fill === 'linear' || pw.fill === 'conic' || (plain && pw.ringColor === 'gradient')) && (
                  <Slider label="Направление" hint="Угол градиента заливки и градиентной рамки. У радиальной заливки - откуда падает свет" value={pw.fillAngle} min={0} max={360} unit="°" onChange={(v) => set('power', 'fillAngle', v)} />
                )}
              </>
            )}
            {!self && <Slider label={pw.style === 'ring' || pw.style === 'waves' ? 'Толщина колец' : 'Толщина рамки'} value={pw.ringWidth} min={0} max={6} step={0.5} unit="px" onChange={(v) => set('power', 'ringWidth', v)} />}
            {pw.style === 'glass' && <p className="note">Стекло - как у карточек в «Поверхностях»: непрозрачность (она же плотность заливки), размытие, насыщенность, шероховатость, цвет и заметность рамки, блики по верхней и нижней кромке. «Прозрачная» заливка - стекло цвета карточек.</p>}
            {pw.style === 'glass' && <Slider label="Отсвет сверху" hint="Мягкий свет по верхней половине диска. 0 - ровное стекло" value={pw.glassShine} min={0} max={200} step={5} unit="%" onChange={(v) => set('power', 'glassShine', v)} />}
            {POWER_RINGED.includes(pw.style) && (plain || pw.ringWidth > 0) && (
              <ColorChoice<PowerRing> label="Цвет рамки" hint={plain ? 'Градиент - цветами кнопки подключения, по направлению выше' : 'Свой цвет - когда подключено, отключено - он же вполсилы'}
                value={!plain && pw.ringColor === 'gradient' ? 'app' : pw.ringColor} custom={pw.ringCustom}
                onChange={(v) => set('power', 'ringColor', v)} onCustom={(v) => set('power', 'ringCustom', v)}
                options={plain ? RINGS : RINGS.filter((r) => r.value !== 'gradient').map((r) => r.value === 'app' ? { ...r, label: 'По стилю' } : r)} />
            )}
            {plain && (
              <>
                <Slider label="Внешнее кольцо" hint="Второе тонкое кольцо вокруг кнопки с зазором. 0 - нет" value={pw.outerRing} min={0} max={6} step={0.5} unit="px" onChange={(v) => set('power', 'outerRing', v)} />
                {pw.outerRing > 0 && <Slider label="Зазор до кольца" value={pw.outerGap} min={2} max={16} unit="px" onChange={(v) => set('power', 'outerGap', v)} />}
              </>
            )}
            {pw.style === 'sphere' && <Slider label="Размер частиц" value={pw.sphereDot} min={0.8} max={3} step={0.1} unit="px" onChange={(v) => set('power', 'sphereDot', v)} />}
            {!self && (
              <>
                <Toggle label="Тень из раздела «Тени»" hint="Тень карточек под кнопкой, при наведении - тень наведения. То же, что «Тени» → «Где показывать» → «Кнопка подключения»"
                  checked={config.shadows.power} onChange={(v) => set('shadows', 'power', v)} />
                {config.shadows.power && config.shadows.preset === 'app' && <p className="note">Сейчас тени «Как в клиенте» - выберите стиль во вкладке «Тени», и тень появится.</p>}
              </>
            )}
          </Group>

          {plain && (
            <Group title="Объём" spot={SPOTS.power}>
              <Segmented<PowerVolume> wrap size="sm" value={pw.volume} onChange={(v) => set('power', 'volume', v)} options={VOLUMES} />
              <Slider label="Тень под кнопкой" value={pw.drop} min={0} max={100} unit="%" onChange={(v) => set('power', 'drop', v)} />
            </Group>
          )}

          {POWER_ICONED.includes(pw.style) && (
            <Group title="Иконка" spot={SPOTS.power}>
              <Segmented<PowerIcon> wrap size="sm" value={pw.icon} onChange={(v) => set('power', 'icon', v)} options={[
                { value: 'app', label: 'По стилю' }, { value: 'foreground', label: 'Цвет текста' }, { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'custom', label: 'Свой' }, { value: 'hide', label: 'Скрыть' }
              ]} />
              {pw.icon === 'custom' && <Row label="Свой цвет"><ColorField value={pw.iconCustom} onChange={(v) => set('power', 'iconCustom', v)} /></Row>}
              {pw.icon !== 'hide' && <Slider label="Размер иконки" value={pw.iconSize} min={50} max={140} unit="%" onChange={(v) => set('power', 'iconSize', v)} />}
            </Group>
          )}
        </>
      )}

      {tab === 'glow' && (
        <>
          <Group title="Свечение" spot={SPOTS.power}>
            <Toggle label="Свечение вокруг кнопки" hint="Выключите - и рядом с кнопкой не будет света: ни подсветки позади, ни собственного свечения стиля. Рисунок внутри кнопки и обычная тень остаются" checked={pw.glowAround} onChange={(v) => set('power', 'glowAround', v)} />
          </Group>
          {pw.glowAround && (
        <Group title="Подсветка позади" spot={SPOTS.power} hint="Цветное свечение под кнопкой. Работает с любым стилем, кроме сферы (у неё своё)">
          <Slider label="Сила" value={pw.glow} min={0} max={100} unit="%" onChange={(v) => set('power', 'glow', v)} />
          {pw.glow > 0 && (
            <>
              <Slider label="Размер" value={pw.glowSize} min={100} max={300} step={5} unit="%" onChange={(v) => set('power', 'glowSize', v)} />
              <Slider label="Мягкость" value={pw.glowBlur} min={0} max={60} unit="px" onChange={(v) => set('power', 'glowBlur', v)} />
              <ColorChoice value={pw.glowColor} custom={pw.glowCustom} onChange={(v) => set('power', 'glowColor', v)} onCustom={(v) => set('power', 'glowCustom', v)}
                options={[{ value: 'power', label: 'Цвет кнопки' }, { value: 'primary', label: 'Акцент' }, { value: 'custom', label: 'Свой' }]} />
              <Toggle label="Светиться и когда отключено" checked={pw.glowOff} onChange={(v) => set('power', 'glowOff', v)} />
              <Toggle label="Дышать при подключении" checked={pw.glowPulse} onChange={(v) => set('power', 'glowPulse', v)} />
            </>
          )}
        </Group>
          )}
        </>
      )}

      {tab === 'name' && (
        <Group title="Имя провайдера" spot={SPOTS.providerName} hint="Над кнопкой вместо «Отключено» и «Подключено»">
          <Toggle label="Имя и логотип над кнопкой" hint={pw.nameLook === 'app' ? 'Имя и логотип - как в карточке профиля, без своего вида' : 'Выключено - буквы вдавлены, подключено - светятся, при ошибке красные'}
            checked={pw.providerName} onChange={(v) => { set('power', 'providerName', v); setUi({ page: 'home' }); }} />
          {pw.providerName && (
            <>
              <Row label="Вид имени" stack>
                <Segmented<NameLook> wrap size="sm" value={pw.nameLook} onChange={(v) => set('power', 'nameLook', v)} options={[
                  { value: 'app', label: 'Как в клиенте' }, { value: 'raised', label: 'Объёмные' }, { value: 'frost', label: 'Матовое стекло' }, { value: 'glass', label: 'Прозрачное стекло' }, { value: 'pane', label: 'Стекло' }
                ]} />
              </Row>
              {pw.nameLook === 'glass' && <p className="note">Почти прозрачные буквы с бликами по кромке, сквозь них виден фон. Лучше смотрится крупно.</p>}
              {pw.nameLook === 'pane' && (
                <>
                  <p className="note">Стекло плиток в форме букв: сквозь них виден размытый фон, по кромке - свет, как у световой рамки плиток. Свет вокруг букв и тень под ними у этого вида не рисуются, эмодзи в имени тоже становятся стеклом.</p>
                  <Row label="Заливка и размытие" stack>
                    <Segmented<NameGlassFill> size="sm" value={pw.nameGlassFill} onChange={(v) => set('power', 'nameGlassFill', v)} options={[
                      { value: 'tiles', label: 'Как у плиток' }, { value: 'color', label: 'Цветом букв' }
                    ]} />
                  </Row>
                  {pw.nameGlassFill === 'tiles' && <p className="note">Заливка, размытие и насыщенность - из «Карточки и плитки».</p>}
                  {pw.nameGlassFill === 'color' && (
                    <>
                      <Slider label="Плотность заливки" hint="0 - буквы из чистого стекла, видны только по кромке и размытому фону" value={pw.nameGlassTint} min={0} max={60} unit="%" onChange={(v) => set('power', 'nameGlassTint', v)} />
                      <Slider label="Размытие фона" hint="Заметно на обоях с картинкой или узором, на ровном градиенте почти не видно" value={pw.nameGlassBlur} min={0} max={24} unit="px" onChange={(v) => set('power', 'nameGlassBlur', v)} />
                    </>
                  )}
                  <Slider label="Кромка" hint="Яркость света по кромке букв. 100 - как световая рамка плиток на полную силу" value={pw.nameGlassRim} min={0} max={150} unit="%" onChange={(v) => set('power', 'nameGlassRim', v)} />
                </>
              )}
              {pw.nameLook === 'app' && <p className="note">Только перенос: имя остаётся таким же, как в карточке профиля, и почти не прибавляет теме веса. У остальных видов - фильтры по форме букв, это несколько килобайт.</p>}
              {pw.nameLook !== 'app' && <Slider label="Размер" value={pw.nameSize} min={16} max={48} unit="px" onChange={(v) => set('power', 'nameSize', v)} />}
              {pw.nameLook !== 'app' && (pw.nameLook !== 'pane' || pw.nameGlassFill === 'color') && (
                <>
                  <Row label="Цвет букв"><Segmented size="sm" value={pw.nameColor} onChange={(v) => set('power', 'nameColor', v)} options={[{ value: 'white', label: 'Белый' }, { value: 'custom', label: 'Свой' }]} /></Row>
                  {pw.nameColor === 'custom' && <Row label="Свой цвет" hint="В тёмной схеме буквы светлее этого цвета, в светлой - точно такие"><ColorField value={pw.nameCustom} onChange={(v) => set('power', 'nameCustom', v)} /></Row>}
                </>
              )}
              <p className="note">Тема не копирует текст, а переносит его: имя и логотип уходят из карточки профиля сверху, объявление провайдера остаётся отдельной карточкой.</p>
            </>
          )}
        </Group>
      )}

      {tab === 'motion' && (
        <Group title="Поведение" spot={SPOTS.power}>
          {pw.style !== 'sphere' && (
            <>
              <Row label="Наведение" stack>
                <Segmented<PowerHover> wrap size="sm" value={pw.hover} onChange={(v) => set('power', 'hover', v)} options={[
                  { value: 'app', label: 'Как в клиенте' }, { value: 'scale', label: 'Увеличение' }, { value: 'lift', label: 'Подъём' }, { value: 'glow', label: 'Ярче подсветка' }, { value: 'none', label: 'Без отклика' }
                ]} />
              </Row>
              <Row label="В покое (отключено)" stack>
                <Segmented<PowerIdle> wrap size="sm" value={pw.idle} onChange={(v) => set('power', 'idle', v)} options={[
                  { value: 'none', label: 'Стоит' }, { value: 'float', label: 'Парит' }, { value: 'breathe', label: 'Дышит' }
                ]} />
              </Row>
            </>
          )}
          <Toggle label="Анимации стиля" hint="Вращение, волны, перетекание и другие движения выбранного стиля" checked={pw.animate} onChange={(v) => set('power', 'animate', v)} />
          <Slider label="Скорость анимаций" value={pw.speed} min={0.3} max={3} step={0.1} unit="×" onChange={(v) => set('power', 'speed', v)} />
        </Group>
      )}
    </>
  );
}
