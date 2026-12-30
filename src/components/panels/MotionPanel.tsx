// Раздел "Анимации".

import { RotateCcw } from 'lucide-react';
import { useStore, useEditScheme } from '../../state/store';
import { EASE } from '../../lib/generator';
import { SPOTS } from '../../lib/spots';
import type { ClickEffect, Easing, Entrance } from '../../lib/types';
import { Button, Choice, Group, Segmented, Slider, Toggle } from '../ui';
import { ColorChoice, PanelHead, SubTabs, useCfg, useSubTab, type SubTab } from './common';

const EASINGS: { value: Easing; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'smooth', label: 'Плавная' }, { value: 'spring', label: 'Пружина' }, { value: 'snappy', label: 'Резкая' }
];
const ENTRANCES: { value: Entrance; label: string }[] = [
  { value: 'none', label: 'Нет' }, { value: 'fade', label: 'Проявление' }, { value: 'rise', label: 'Всплытие' }, { value: 'scale', label: 'Увеличение' }, { value: 'blur', label: 'Из размытия' },
  { value: 'slide', label: 'Сбоку' }, { value: 'pop', label: 'Пружинка' }
];
const CLICKS: { value: ClickEffect; label: string; note: string }[] = [
  { value: 'none', label: 'Нет', note: 'Без эффекта' },
  { value: 'wave', label: 'Волна', note: 'Кольцо расходится из центра - как в Koala Sage & Night' },
  { value: 'ripple', label: 'Капля', note: 'Свет растекается из центра и гаснет' },
  { value: 'glow', label: 'Сияние', note: 'Свет изнутри по краям карточки' },
  { value: 'shine', label: 'Блик', note: 'Полоса света пробегает по карточке' },
  { value: 'echo', label: 'Эхо', note: 'Кольцо расходится наружу от рамки карточки' },
  { value: 'double', label: 'Две волны', note: 'Два кольца друг за другом' },
  { value: 'fill', label: 'Заливка', note: 'Цвет заливает карточку слева направо и тает' },
  { value: 'orbit', label: 'Обход', note: 'Свет один раз обегает рамку' }
];
/** Что меняет ползунок размера у каждого эффекта */
const CLICK_SIZE: Partial<Record<ClickEffect, [string, string]>> = {
  wave: ['Толщина', 'px'], glow: ['Толщина', 'px'], shine: ['Ширина блика', '%'], echo: ['Размах', 'px'], double: ['Толщина', 'px'], orbit: ['Толщина', 'px']
};

type Tab = 'speed' | 'click' | 'enter';
const TABS: SubTab<Tab>[] = [{ id: 'speed', label: 'Скорость' }, { id: 'click', label: 'Нажатие' }, { id: 'enter', label: 'Появление' }];

export function MotionPanel() {
  const tab = useSubTab('motion', TABS);
  const { config, set } = useCfg();
  const m = config.motion;
  const p = config.palette[useEditScheme()];
  const setUi = useStore((s) => s.set);
  const replay = () => {
    const page = useStore.getState().page;
    const w = document.querySelector<HTMLIFrameElement>('.app-window iframe')?.contentWindow as (Window & { KT?: { replay: () => void } }) | null;
    if (page === 'home') setUi({ page: 'proxies' });
    setTimeout(() => w?.KT?.replay(), 30);
  };
  const fxColor = m.clickColor === 'power' ? p.powerOnStart : m.clickColor === 'foreground' ? p.foreground : m.clickColor === 'custom' ? m.clickCustom : p.primary;

  return (
    <>
      <PanelHead title="Анимации" text="Скорость движения, отклик на нажатие, появление карточек и окон." />
      <SubTabs section="motion" tabs={TABS} />

      {tab === 'speed' && (
        <Group title="Скорость и кривая">
          <Slider label="Длительность" hint="Множитель для всех переходов темы: 0.5 - вдвое быстрее, 2 - вдвое медленнее" value={m.speed} min={0.25} max={3} step={0.05} unit="×" onChange={(v) => set('motion', 'speed', v)} />
          <div className="ease-grid">
            {EASINGS.map((e) => (
              <Choice key={e.value} active={m.easing === e.value} onClick={() => set('motion', 'easing', e.value)}>
                <span className="ease-track"><i style={{ animationTimingFunction: e.value === 'app' ? 'ease' : EASE[e.value], animationDuration: `${1.4 * m.speed}s` }} /></span>
                <span>{e.label}</span>
              </Choice>
            ))}
          </div>
          <Toggle label="Уважать системное «убрать анимации»" hint="Если в Windows выключены эффекты анимации, тема станет статичной" checked={m.reduce} onChange={(v) => set('motion', 'reduce', v)} />
        </Group>
      )}

      {tab === 'click' && (
        <>
          <Group title="Эффект нажатия" hint="Что происходит в момент клика. Попробуйте прямо на плитках ниже - или в окне клиента">
            <div className="fx-grid">
              {CLICKS.map((c) => (
                <Choice key={c.value} active={m.click === c.value} onClick={() => set('motion', 'click', c.value)} title={c.note}>
                  <span className={`fx-demo fx-${c.value}`} style={{ '--fx': fxColor, '--fx-d': `${m.clickDuration}ms`, '--fx-o': `${m.clickOpacity}%`, '--fx-s': `${m.clickSize}px` } as React.CSSProperties}>
                    <i /><b />
                  </span>
                  <span>{c.label}</span>
                </Choice>
              ))}
            </div>
            {/* Вдавливание работает с любым эффектом - держим его сразу под плитками, а не после настроек эффекта */}
            <Toggle label="Нажатие «вдавливает» кнопки и карточки" checked={m.press} onChange={(v) => set('motion', 'press', v)} />
            {m.press && <Slider label="Глубина" value={100 - m.pressScale} min={1} max={10} unit="%" onChange={(v) => set('motion', 'pressScale', 100 - v)} />}
            {m.click !== 'none' && (
              <>
                <ColorChoice value={m.clickColor} custom={m.clickCustom} onChange={(v) => set('motion', 'clickColor', v)} onCustom={(v) => set('motion', 'clickCustom', v)} options={[
                  { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'foreground', label: 'Цвет текста' }, { value: 'custom', label: 'Свой' }
                ]} />
                <Slider label="Длительность" value={m.clickDuration} min={250} max={3000} step={50} unit="мс" onChange={(v) => set('motion', 'clickDuration', v)} />
                {CLICK_SIZE[m.click] && <Slider label={CLICK_SIZE[m.click]![0]} value={m.clickSize} min={4} max={40} unit={CLICK_SIZE[m.click]![1]} onChange={(v) => set('motion', 'clickSize', v)} />}
                <Slider label="Яркость" value={m.clickOpacity} min={10} max={100} unit="%" onChange={(v) => set('motion', 'clickOpacity', v)} />
              </>
            )}
          </Group>
          {m.click !== 'none' && (
            <Group title="Где работает">
              <Toggle label="Карточки серверов" checked={m.clickProxies} onChange={(v) => set('motion', 'clickProxies', v)} />
              <Toggle label="Заголовки групп" checked={m.clickGroups} onChange={(v) => set('motion', 'clickGroups', v)} />
              <Toggle label="Карточки профилей" checked={m.clickProfiles} onChange={(v) => set('motion', 'clickProfiles', v)} />
              <Toggle label="Кнопки" checked={m.clickButtons} onChange={(v) => set('motion', 'clickButtons', v)} />
              <Toggle label="Пункты бокового меню" checked={m.clickNav} onChange={(v) => set('motion', 'clickNav', v)} />
            </Group>
          )}
        </>
      )}

      {tab === 'enter' && (
        <>
          <Group title="Появление карточек" spot={SPOTS.tiles} aside={<Button size="sm" variant="soft" icon={<RotateCcw size={13} />} onClick={replay}>Проиграть</Button>}
            hint="Анимация, с которой карточки появляются при переходе на страницу">
            <div className="entrance-grid">
              {ENTRANCES.map((e) => (
                <Choice key={e.value} active={m.entrance === e.value} onClick={() => { set('motion', 'entrance', e.value); setTimeout(replay, 60); }}>
                  <span className={`ent ent-${e.value}`}><i /><i /><i /></span>
                  <span>{e.label}</span>
                </Choice>
              ))}
            </div>
            {m.entrance !== 'none' && <Slider label="Каскад" hint="Задержка между соседними карточками. 0 - все сразу" value={m.stagger} min={0} max={120} step={5} unit="мс" onChange={(v) => set('motion', 'stagger', v)} />}
          </Group>

          <Group title="Окна и меню" hint="Капля - список или меню выходит каплей из своей кнопки, перемычка тянется и рвётся">
            <Segmented wrap size="sm" value={m.popups} onChange={(v) => set('motion', 'popups', v)} options={[
              { value: 'app', label: 'Как в клиенте' }, { value: 'spring', label: 'Пружина' }, { value: 'fade', label: 'Проявление' }, { value: 'goo', label: 'Капля' }, { value: 'none', label: 'Без анимации' }
            ]} />
          </Group>
        </>
      )}
    </>
  );
}
