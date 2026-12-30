// Общее для панелей: доступ к конфигу, шапка и вкладки раздела, схема, выбор цвета стиля, нагрузка стекла.

import { useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Gauge, Moon, Sun } from 'lucide-react';
import { useStore, useEditScheme, type PreviewPage, type Section } from '../../state/store';
import { readableOn } from '../../lib/color';
import { glassLoad } from '../../lib/load';
import type { Palette, Scheme, StyleColor, ThemeConfig } from '../../lib/types';
import { ColorField } from '../ColorPicker';
import { Row, Segmented, cx } from '../ui';

export function useCfg() {
  const config = useStore((s) => s.config);
  const update = useStore((s) => s.update);
  /** Изменить поле: set('surfaces', 'blur', 20) */
  function set<K extends keyof ThemeConfig, F extends keyof ThemeConfig[K]>(group: K, field: F, value: ThemeConfig[K][F]) {
    update((c) => { (c[group] as ThemeConfig[K])[field] = value; }, `${String(group)}.${String(field)}`);
  }
  return { config, update, set };
}

/* ---------- Шапка и вкладки раздела ---------- */

export function PanelHead({ title, text, aside }: { title: string; text: string; aside?: ReactNode }) {
  return (
    <header className="panel-head">
      <div><h2>{title}</h2>{aside}</div>
      <p>{text}</p>
    </header>
  );
}

export interface SubTab<T extends string> {
  id: T;
  label: string;
  /** Страница макета, без которой настроек вкладки не видно: открывается вместе с вкладкой */
  page?: PreviewPage;
}

/** Вкладка раздела, открытая сейчас. Запоминается у каждого раздела своя */
export function useSubTab<T extends string>(section: Section, tabs: SubTab<T>[]): T {
  const id = useStore((s) => s.sub[section]);
  return (tabs.find((t) => t.id === id) ?? tabs[0]).id;
}

/** Вкладки длинного раздела. Остаются наверху панели при прокрутке */
export function SubTabs<T extends string>({ section, tabs }: { section: Section; tabs: SubTab<T>[] }) {
  const set = useStore((s) => s.set);
  const active = useSubTab(section, tabs);
  const top = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const open = (t: SubTab<T>) => {
    set({ sub: { ...useStore.getState().sub, [section]: t.id }, ...(t.page && { page: t.page }) });
    // Если панель прокручена, новая вкладка начинается с начала, а не с середины
    const stuck = top.current && bar.current && top.current.getBoundingClientRect().top < bar.current.getBoundingClientRect().top;
    if (stuck) top.current!.scrollIntoView({ block: 'start' });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (tabs.findIndex((t) => t.id === active) + step + tabs.length) % tabs.length;
    open(tabs[i]);
    (bar.current?.children[i] as HTMLElement | undefined)?.focus();
  };
  return (
    <>
      <div ref={top} className="subtabs-top" />
      <div ref={bar} className="subtabs" role="tablist" onKeyDown={onKey}>
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === active} tabIndex={t.id === active ? 0 : -1} className={cx(t.id === active && 'active')} onClick={() => open(t)}>{t.label}</button>
        ))}
      </div>
    </>
  );
}

/** "Настраиваю: светлая / тёмная" - переключает и превью, чтобы сразу видеть результат */
export function SchemeSwitch({ note }: { note?: string }) {
  const scheme = useEditScheme();
  const mode = useStore((s) => s.config.mode);
  const set = useStore((s) => s.set);
  return (
    <Row label={note ?? 'Настраиваю схему'}>
      <Segmented<Scheme> size="sm" value={scheme} onChange={(v) => set({ dark: v === 'dark' })} options={[
        { value: 'light', label: <><Sun size={13} />Светлая</>, disabled: mode === 'dark' }, { value: 'dark', label: <><Moon size={13} />Тёмная</>, disabled: mode === 'light' }
      ]} />
    </Row>
  );
}

/* ---------- Цвет стиля ---------- */

const STYLE_COLORS: { value: StyleColor; label: string }[] = [
  { value: 'auto', label: 'Авто' }, { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'foreground', label: 'Цвет текста' }, { value: 'custom', label: 'Свой' }
];

export type Tones = ReturnType<typeof tones>;
/** Цвета превью с выбранным цветом стиля - как accentVars в генераторе: акцент и цвета кнопки подключения заменяются им */
export function tones(p: Palette, c: StyleColor, custom: string) {
  const x = c === 'primary' ? p.primary : c === 'power' ? p.powerOnStart : c === 'foreground' ? p.foreground : c === 'custom' ? custom : null;
  return { pick: x, primary: x ?? p.primary, a: x && c !== 'power' ? x : p.powerOnStart, b: x && c !== 'power' ? x : p.powerOnEnd, pf: x && c !== 'primary' ? readableOn(x) : p.primaryForeground };
}

/** Выбор цвета из списка. «Свой» открывает поле цвета */
export function ColorChoice<T extends string>({ label = 'Цвет', hint, value, custom, options, onChange, onCustom }: {
  label?: string; hint?: string; value: T; custom: string; options: { value: T; label: string }[]; onChange: (v: T) => void; onCustom: (v: string) => void;
}) {
  return (
    <>
      <Row label={label} hint={hint} stack><Segmented<T> wrap size="sm" value={value} onChange={onChange} options={options} /></Row>
      {value === 'custom' && <Row label="Свой цвет"><ColorField value={custom} onChange={onCustom} /></Row>}
    </>
  );
}

/** Выбор цвета стиля: цвета палитры или свой */
export function ColorPick({ hint = 'Авто - цвета самого стиля', ...rest }: {
  label?: string; hint?: string; value: StyleColor; custom: string; onChange: (v: StyleColor) => void; onCustom: (v: string) => void;
}) {
  return <ColorChoice<StyleColor> hint={hint} options={STYLE_COLORS} {...rest} />;
}

/* ---------- Нагрузка стекла ---------- */

const LOAD_NAMES = ['', 'небольшая', 'заметная', 'высокая', 'очень высокая'];

/** Насколько жидкое стекло нагрузит видеокарту. Причины - по нажатию */
export function LoadMeter() {
  const load = glassLoad(useStore((s) => s.config));
  const [open, setOpen] = useState(false);
  if (!load) return null;
  return (
    <div className={cx('load', `load-${load.level}`)}>
      <button type="button" className="load-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Gauge size={14} />
        <span>Нагрузка на видеокарту</span>
        <b>{LOAD_NAMES[load.level]}</b>
        <span className="load-bars" aria-hidden>{[1, 2, 3, 4].map((i) => <i key={i} className={cx(i <= load.level && 'on')} />)}</span>
        <ChevronDown size={14} className="load-caret" />
      </button>
      {open && (
        <div className="load-body">
          <p>Неподвижное стекло ничего не стоит. Оно пересчитывается, когда что-то движется: при прокрутке серверов и любой анимации.</p>
          {load.notes.length > 0 && <ul>{load.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
