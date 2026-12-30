// Разделители: горизонтальные полосы в настройках и вертикальные на главной.

import { useState } from 'react';
import { useEditScheme, useStore } from '../../state/store';
import { rgba } from '../../lib/color';
import { SPOTS } from '../../lib/spots';
import type { Divider, DividerEffect, DividerStyle } from '../../lib/types';
import { Choice, Group, Row, Segmented, Slider } from '../ui';
import { ColorChoice, useCfg } from './common';

const DIV_STYLES: { value: DividerStyle; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'solid', label: 'Сплошная' }, { value: 'fade', label: 'Тающая' }, { value: 'gradient', label: 'Градиент' }, { value: 'dashed', label: 'Штрихи' }, { value: 'dotted', label: 'Точки' }, { value: 'hidden', label: 'Скрыть' }
];
const DIV_EFFECTS: { value: DividerEffect; label: string }[] = [
  { value: 'none', label: 'Нет' }, { value: 'glow', label: 'Свечение' }
];

export function DividersGroup() {
  const { config, update } = useCfg();
  const setUi = useStore((st) => st.set);
  const p = config.palette[useEditScheme()];
  const [which, setWhich] = useState<'h' | 'v'>('h');
  const d = config.dividers[which];
  const put = <K extends keyof Divider>(k: K, v: Divider[K]) => update((c) => { c.dividers[which][k] = v; }, `dividers.${which}.${k}`);
  // Превью переходит туда, где эти полосы видно: горизонтальные - в настройках, вертикальные - на главной
  const pick = (w: 'h' | 'v') => { setWhich(w); setUi({ page: w === 'h' ? 'settings' : 'home' }); };

  const demo = (st: DividerStyle): React.CSSProperties => {
    const base = which === 'v' ? p.stroke : p.border;
    const raw = d.color === 'primary' ? p.primary : d.color === 'power' ? p.powerOnStart : d.color === 'custom' ? d.custom : base;
    const col = rgba(raw, d.opacity / 100);
    switch (st) {
      case 'hidden': return { background: 'transparent', outline: `1px dashed ${rgba(p.foreground, 0.2)}` };
      case 'fade': return { background: `linear-gradient(90deg, transparent, ${col}, transparent)` };
      case 'gradient': return { background: `linear-gradient(90deg, ${p.powerOnStart}, ${p.primary}, ${p.powerOnEnd})` };
      case 'dashed': return { background: `repeating-linear-gradient(90deg, ${col} 0 6px, transparent 6px 11px)` };
      case 'dotted': return { background: `radial-gradient(circle, ${col} 1px, transparent 1.3px) left center / 6px 2px repeat-x` };
      case 'app': return { background: base };
      default: return { background: d.color === 'power' ? `linear-gradient(90deg, ${p.powerOnStart}, ${p.powerOnEnd})` : col };
    }
  };

  return (
    <Group title="Разделители" spot={SPOTS.dividers} hint="Тонкие полосы между строками настроек, под панелью правил и логов, в окнах - и вертикальные полосы между цифрами подписки и трафика на главной">
      <Segmented<'h' | 'v'> size="sm" value={which} onChange={pick} options={[{ value: 'h', label: 'Горизонтальные' }, { value: 'v', label: 'Вертикальные на главной' }]} />
      <div className="div-grid">
        {DIV_STYLES.map((o) => (
          <Choice key={o.value} active={d.style === o.value} onClick={() => put('style', o.value)}>
            <span className="div-demo"><i style={demo(o.value)} /></span>
            <span>{o.label}</span>
          </Choice>
        ))}
      </div>
      {d.style !== 'hidden' && (
        <>
          {d.style !== 'gradient' && <ColorChoice value={d.color} custom={d.custom} onChange={(v) => put('color', v)} onCustom={(v) => put('custom', v)}
            options={[{ value: 'auto', label: 'Как в клиенте' }, { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'custom', label: 'Свой' }]} />}
          <Slider label="Непрозрачность" value={d.opacity} min={10} max={100} unit="%" onChange={(v) => put('opacity', v)} />
          <Slider label="Толщина" hint={which === 'h' ? 'Высота полосы' : 'Ширина полосы'} value={d.size} min={1} max={6} unit="px" onChange={(v) => put('size', v)} />
          <Slider label="Длина" hint={which === 'h' ? 'Короткая полоса встаёт по центру строки' : 'Высота полосы от обычной'} value={d.length} min={20} max={which === 'h' ? 100 : 150} step={5} unit="%" onChange={(v) => put('length', v)} />
          <Row label="Эффект" stack><Segmented size="sm" wrap value={d.effect} onChange={(v) => put('effect', v)} options={DIV_EFFECTS} /></Row>
        </>
      )}
    </Group>
  );
}
