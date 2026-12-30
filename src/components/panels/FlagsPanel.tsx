// Раздел "Флаги": флаг страны в карточке сервера.

import { useStore } from '../../state/store';
import type { FlagStyle, Flags } from '../../lib/types';
import { SPOTS } from '../../lib/spots';
import { Choice, Group, Row, Segmented, Slider, Toggle } from '../ui';
import { PanelHead, useCfg } from './common';

const STYLES: { value: FlagStyle; label: string; note: string }[] = [
  { value: 'app', label: 'Как в клиенте', note: 'Маленький флаг перед названием' },
  { value: 'edge', label: 'В край', note: 'Флаг во всю высоту у края карточки, к названию растворяется' },
  { value: 'aura', label: 'Отсвет', note: 'Цвета флага мягким светом ложатся на край карточки' },
  { value: 'round', label: 'Круг', note: 'Круглый значок сбоку' },
  { value: 'badge', label: 'Значок', note: 'Флажок сбоку, название по одной линии' },
  { value: 'hide', label: 'Без флагов', note: 'Только название' }
];
/** У каждого вида свой масштаб - с этого размера он начинается */
const START: Partial<Record<FlagStyle, Partial<Flags>>> = {
  edge: { size: 84, opacity: 90 }, aura: { size: 130, opacity: 42, blur: 20 }, badge: { size: 20, opacity: 100 }, round: { size: 22, opacity: 100 }
};

function FlagCard({ style, flags }: { style: FlagStyle; flags: Flags }) {
  const f = { ...flags, ...(style !== flags.style ? START[style] : null) };
  const big = style === 'edge' || style === 'aura', small = style === 'round' || style === 'badge';
  const k = 0.52, to = f.side === 'left' ? 'right' : 'left';
  const mask = `linear-gradient(to ${to}, #000 ${style === 'edge' ? 18 : 30}%, rgba(0, 0, 0, 0.72) 45%, rgba(0, 0, 0, 0.24) 74%, transparent)`;
  const mark = <span className={style === 'round' ? 'fc-round' : 'fc-badge'} style={{ filter: f.dim ? `brightness(${100 - f.dim}%)` : undefined }}>🇳🇱</span>;
  return (
    <span className="flag-card" style={style === 'edge' ? { [f.side === 'left' ? 'paddingLeft' : 'paddingRight']: f.size * k * 0.86 } : undefined}>
      {big && (
        <span className="fc-big" style={{
          fontSize: (f.size * k) / 1.17, width: f.size * k, [f.side]: -4, opacity: f.opacity / 100, maskImage: mask, WebkitMaskImage: mask,
          filter: [style === 'aura' ? `blur(${f.blur * k}px)` : '', f.dim ? `brightness(${100 - f.dim}%)` : ''].join(' ').trim() || undefined
        }}>🇳🇱</span>
      )}
      {small && f.side === 'left' && mark}
      <span className="fc-text">
        <b>{style === 'app' || (style === 'aura' && !f.hideInline) ? '🇳🇱 ' : ''}Нидерланды</b>
        <small>VLESS Reality</small>
      </span>
      <em>48</em>
      {small && f.side === 'right' && mark}
    </span>
  );
}

export function FlagsPanel() {
  const { config, update, set } = useCfg();
  const setUi = useStore((s) => s.set);
  const fl = config.flags;
  // Стиль флага виден в карточках серверов - выбор открывает их страницу
  const show = () => setUi({ page: 'proxies' });
  const apply = (patch: Partial<Flags>) => { update((c) => { c.flags = { ...c.flags, ...patch }; }); show(); };
  return (
    <>
      <PanelHead title="Флаги серверов" text="Как показывать флаг страны в карточке сервера. Работает, если название сервера начинается с эмодзи-флага." />
      <Group title="Вид флага" spot={SPOTS.flags}>
        <div className="flag-grid">
          {STYLES.map((o) => (
            <Choice key={o.value} active={fl.style === o.value} title={o.note} onClick={() => { if (fl.style !== o.value) apply({ style: o.value, ...START[o.value] }); else show(); }}>
              <FlagCard style={o.value} flags={fl} />
              <span>{o.label}</span>
            </Choice>
          ))}
        </div>
      </Group>
      {fl.style !== 'app' && fl.style !== 'hide' && (
        <Group title="Настройка" spot={SPOTS.flags}>
          <Row label="Сторона"><Segmented size="sm" value={fl.side} onChange={(v) => set('flags', 'side', v)} options={[{ value: 'left', label: 'Слева' }, { value: 'right', label: 'Справа' }]} /></Row>
          {(fl.style === 'edge' || fl.style === 'aura') && (
            <>
              <Slider label="Ширина" value={fl.size} min={50} max={180} unit="px" onChange={(v) => set('flags', 'size', v)} />
              <Slider label="Непрозрачность" value={fl.opacity} min={10} max={100} unit="%" onChange={(v) => set('flags', 'opacity', v)} />
            </>
          )}
          {fl.style === 'aura' && (
            <>
              <Slider label="Размытие" value={fl.blur} min={0} max={40} unit="px" onChange={(v) => set('flags', 'blur', v)} />
              <Toggle label="Убрать маленький флаг из названия" checked={fl.hideInline} onChange={(v) => set('flags', 'hideInline', v)} />
            </>
          )}
          {(fl.style === 'badge' || fl.style === 'round') && <Slider label="Размер" value={Math.min(34, fl.size)} min={14} max={34} unit="px" onChange={(v) => set('flags', 'size', v)} />}
          <Slider label="Затемнение" hint="Делает флаг темнее, чтобы он не спорил с текстом" value={fl.dim} min={0} max={80} unit="%" onChange={(v) => set('flags', 'dim', v)} />
          <Toggle label="Ярче у выбранного сервера" hint="Снимает затемнение, делает флаг непрозрачнее и подсвечивает его цветом акцента" checked={fl.selectedBoost} onChange={(v) => set('flags', 'selectedBoost', v)} />
          <Toggle label="Чёрно-белые, цвет при наведении" checked={fl.grayscale} onChange={(v) => set('flags', 'grayscale', v)} />
        </Group>
      )}
      <p className="note">Флаг - это первая «буква» названия сервера, поэтому названия вида <code>🇳🇱 Нидерланды</code> подходят, а <code>Нидерланды 🇳🇱</code> - нет. Переименовать серверы может только провайдер подписки.</p>
    </>
  );
}
