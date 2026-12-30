// Раздел "Тени".

import { useEditScheme } from '../../state/store';
import { shadowSet } from '../../lib/shadows';
import { SPOTS } from '../../lib/spots';
import type { ShadowPreset } from '../../lib/types';
import { Group, Slider, Toggle, cx } from '../ui';
import { ColorChoice, PanelHead, useCfg } from './common';

const SHADOWS: { value: ShadowPreset; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'none', label: 'Без теней' }, { value: 'soft', label: 'Мягкие' }, { value: 'layered', label: 'Многослойные' },
  { value: 'floating', label: 'Парящие' }, { value: 'ambient', label: 'Подсветка снизу' }, { value: 'glow', label: 'Свечение' },
  { value: 'crisp', label: 'Чёткие' }, { value: 'deep', label: 'Глубокие' }, { value: 'duo', label: 'Два цвета' }
];

export function ShadowsPanel() {
  const { config, set } = useCfg();
  const scheme = useEditScheme();
  const s = config.shadows;
  const p = config.palette[scheme];
  const tune = s.preset !== 'app' && s.preset !== 'none';
  const directional = s.preset !== 'glow';

  return (
    <>
      <PanelHead title="Тени" text="Глубина интерфейса: тени карточек, окон и кнопок." />
      <Group title="Стиль теней" spot={SPOTS.tiles}>
        {/* Подложка светлее фона темы: на почти чёрном тени и свечение в образцах не различить */}
        <div className="shadow-grid" style={{ background: `color-mix(in oklab, ${p.background} ${scheme === 'dark' ? 76 : 90}%, ${scheme === 'dark' ? '#aab2c4' : '#8b94a8'})` }}>
          {SHADOWS.map((o) => {
            const sh = o.value === 'app' ? null : shadowSet({ ...s, preset: o.value }, scheme, p, config.surfaces.highlight, config.surfaces.highlightBottom);
            return (
              <button key={o.value} type="button" className={cx('shadow-tile', s.preset === o.value && 'active')} onClick={() => set('shadows', 'preset', o.value)}>
                <span style={{ background: p.card, boxShadow: sh?.card ?? 'none', borderColor: p.stroke }} />
                <small style={{ color: p.foreground }}>{o.label}</small>
              </button>
            );
          })}
        </div>
      </Group>
      {tune && (
        <Group title="Параметры" spot={SPOTS.tiles}>
          <Slider label="Интенсивность" value={s.intensity} min={0} max={250} unit="%" onChange={(v) => set('shadows', 'intensity', v)} />
          {directional && (
            <div className="angle-row">
              <div className="angle-dial" style={{ '--a': `${s.angle}deg` } as React.CSSProperties}
                onPointerDown={(e) => {
                  const el = e.currentTarget, r = el.getBoundingClientRect();
                  const move = (ev: PointerEvent | React.PointerEvent) => {
                    const a = Math.round((Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2)) * 180) / Math.PI);
                    set('shadows', 'angle', (a + 360) % 360);
                  };
                  move(e);
                  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
                  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
                }} title="Направление тени: потяните стрелку"><i /></div>
              <div className="angle-sliders">
                <Slider label="Направление" hint="Куда падает тень: 90° - вниз, 0° - вправо, 180° - влево, 270° - вверх" value={s.angle} min={0} max={359} unit="°" onChange={(v) => set('shadows', 'angle', v)} />
              </div>
            </div>
          )}
          <Slider label="Дальность" hint="Насколько далеко тень отходит от карточки" value={s.distance} min={0} max={300} step={5} unit="%" onChange={(v) => set('shadows', 'distance', v)} />
          <Slider label="Размытие" value={s.blur} min={0} max={300} step={5} unit="%" onChange={(v) => set('shadows', 'blur', v)} />
          <Slider label="Разброс" hint="Тень шире (плюс) или уже (минус) самой карточки" value={s.spread} min={-12} max={12} unit="px" onChange={(v) => set('shadows', 'spread', v)} />
          <Slider label="При наведении" hint="Насколько тень усиливается при наведении на карточку (если наведение - «Подъём»)" value={s.hover} min={100} max={250} step={5} unit="%" onChange={(v) => set('shadows', 'hover', v)} />
          <ColorChoice label="Цвет тени" value={s.color} custom={s.customColor} onChange={(v) => set('shadows', 'color', v)} onCustom={(v) => set('shadows', 'customColor', v)} options={[
            { value: 'auto', label: 'Авто' }, { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'custom', label: 'Свой' }
          ]} />
        </Group>
      )}
      {s.preset !== 'app' && (
        <Group title="Где показывать" spot={SPOTS.tiles}>
          <Toggle label="Карточки и плитки" checked={s.cards} onChange={(v) => set('shadows', 'cards', v)} />
          <Toggle label="Окна, меню, уведомления" checked={s.popups} onChange={(v) => set('shadows', 'popups', v)} />
          <Toggle label="Кнопки" checked={s.buttons} onChange={(v) => set('shadows', 'buttons', v)} />
          <Toggle label="Кнопка подключения" hint="Тень карточек под кнопкой на главной, при наведении - тень наведения. У «Затмения», «Ауры» и шаров своя подсветка - им тень не добавляется"
            checked={s.power} onChange={(v) => set('shadows', 'power', v)} />
        </Group>
      )}
      <p className="note">Тень текста настраивается в разделе «Шрифты».</p>
    </>
  );
}
