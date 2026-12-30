// Базовые элементы управления редактора.

import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, HelpCircle, LocateFixed } from 'lucide-react';
import { useStore } from '../state/store';
import type { Spot } from '../lib/spots';

export function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(' ');
}

/* ---------- Подсказка "?" ---------- */

// Пузырь - в отдельном слое поверх страницы (портал в body, position: fixed): внутри панели его
// обрезала прокрутка панели, как только он заходил на сцену с окном клиента
export function Tip({ text }: { text: string }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const a = anchor.current, b = bubble.current;
    if (!open || !a || !b) return;
    const r = a.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - b.offsetWidth - 8, r.left - 12));
    // Над значком, а если сверху не хватает места - под ним
    const above = r.top - b.offsetHeight - 8;
    b.style.left = `${left}px`;
    b.style.top = `${above >= 8 ? above : r.bottom + 8}px`;
    b.classList.toggle('below', above < 8);
  }, [open]);

  return (
    <span ref={anchor} className="tip" tabIndex={0} aria-label={text}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      <HelpCircle size={13} />
      {open && createPortal(<span ref={bubble} className="tip-bubble" role="tooltip">{text}</span>, document.body)}
    </span>
  );
}

/* ---------- Раздел и строка ---------- */

/** spot - элемент макета, который меняет группа: кнопка в заголовке показывает его в окне клиента (spots.ts) */
export function Group({ title, hint, children, aside, spot }: { title?: string; hint?: string; children: ReactNode; aside?: ReactNode; spot?: Spot }) {
  const set = useStore((s) => s.set);
  // Открыть страницу макета, где есть элемент; обводку и прокрутку к нему делает Stage
  const locate = () => {
    if (!spot) return;
    const { page } = useStore.getState();
    set({ page: spot.pages && !spot.pages.includes(page) ? spot.pages[0] : page, spot: { ...spot, at: Date.now() } });
  };
  return (
    <section className="group">
      {(title || aside) && (
        <header className="group-head">
          <h3>
            {title}{hint && <Tip text={hint} />}
            {spot && <button type="button" className="group-locate" onClick={locate} title="Показать в макете" aria-label="Показать в макете"><LocateFixed size={13} /></button>}
          </h3>
          {aside}
        </header>
      )}
      <div className="group-body">{children}</div>
    </section>
  );
}

export function Row({ label, hint, children, stack }: { label: ReactNode; hint?: string; children: ReactNode; stack?: boolean }) {
  return (
    <div className={cx('row', stack && 'row-stack')}>
      <span className="row-label">{label}{hint && <Tip text={hint} />}</span>
      <div className="row-control">{children}</div>
    </div>
  );
}

/* ---------- Ползунок ---------- */

interface SliderProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  disabled?: boolean;
}

/** Ползунок-полоса: подпись лежит на самой полосе, значение - справа, его можно ввести с клавиатуры */
export function Slider({ label, value, min, max, step = 1, unit = '', hint, onChange, format, disabled }: SliderProps) {
  const at = (v: number) => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
  const [draft, setDraft] = useState<string | null>(null);
  const name = typeof label === 'string' ? label : undefined;
  const text = draft ?? (format ? format(value) : String(value));
  // Диапазон через ноль (сдвиг, наклон) закрашивается от нуля, остальные - от начала
  const zero = min < 0 && max > 0 ? at(0) : 0;
  const p = at(value);
  return (
    <div className={cx('slider', disabled && 'is-disabled')}>
      <div className="slider-bar" style={{ '--p': `${p}%`, '--from': `${Math.min(p, zero)}%`, '--len': `${Math.abs(p - zero)}%` } as React.CSSProperties}>
        <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-label={name} onChange={(e) => onChange(parseFloat(e.target.value))} />
        <span className="slider-label"><span>{label}</span>{hint && <Tip text={hint} />}</span>
      </div>
      <label className="slider-value">
        <input
          value={text} style={{ width: `${Math.max(1, text.length)}ch` }} inputMode="decimal"
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => {
            if (draft !== null) {
              const n = parseFloat(draft.replace(',', '.'));
              if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
            }
            setDraft(null);
          }}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
          disabled={disabled}
          aria-label={name && `${name}: значение`}
        />
        {unit && <span>{unit}</span>}
      </label>
    </div>
  );
}

/* ---------- Переключатель ---------- */

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; hint?: string }) {
  const sw = (
    <button type="button" role="switch" aria-checked={checked} className={cx('switch', checked && 'on')} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
  if (!label) return sw;
  return (
    <div className="row toggle-row" onClick={(e) => { if ((e.target as HTMLElement).closest('.switch')) return; onChange(!checked); }}>
      <span className="row-label">{label}{hint && <Tip text={hint} />}</span>
      {sw}
    </div>
  );
}

/* ---------- Сегменты ---------- */

export interface Option<T extends string> { value: T; label: ReactNode; title?: string; disabled?: boolean }

/** Выбор одного из нескольких. wrap - вариантов много: отдельные кнопки вместо общей полосы, они переносятся на новые строки */
export function Segmented<T extends string>({ value, options, onChange, size, wrap }: { value: T; options: Option<T>[]; onChange: (v: T) => void; size?: 'sm'; wrap?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  // Подложка выбранного переезжает к нему: её место и ширина - в переменных
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || wrap) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>('.active');
      el.style.setProperty('--x', `${on?.offsetLeft ?? 0}px`);
      el.style.setProperty('--w', `${on?.offsetWidth ?? 0}px`);
    };
    place();
    // Переезд включается после первого показа: иначе подложка выезжала бы от левого края
    const raf = requestAnimationFrame(() => el.classList.add('is-ready'));
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [value, wrap]);
  return (
    <div ref={box} className={cx(wrap ? 'chips' : 'segmented', size === 'sm' && !wrap && 'segmented-sm')} role="radiogroup">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} title={o.title} disabled={o.disabled}
          className={cx(value === o.value && 'active')} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Свёрнутый блок ---------- */

/** Открытые блоки: раздел перерисовывается при смене вкладки, а раскрытое должно остаться раскрытым */
const opened = new Set<string>();

/** Тонкие настройки, которые нужны не всем: под заголовком, по нажатию */
export function Disclosure({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => opened.has(id));
  const flip = () => { if (open) opened.delete(id); else opened.add(id); setOpen(!open); };
  return (
    <div className={cx('disclosure', open && 'open')}>
      <button type="button" className="disclosure-head" aria-expanded={open} onClick={flip}>
        <span>{title}</span>{note && <small>{note}</small>}<ChevronDown size={15} />
      </button>
      {open && <div className="disclosure-body">{children}</div>}
    </div>
  );
}

/* ---------- Карточки выбора (пресеты) ---------- */

export function Choice({ active, onClick, children, title, className }: { active?: boolean; onClick: () => void; children: ReactNode; title?: string; className?: string }) {
  return (
    <button type="button" className={cx('choice', active && 'active', className)} onClick={onClick} title={title} aria-pressed={active}>
      {children}
    </button>
  );
}

/* ---------- Поле ввода ---------- */

export function TextField({ value, onChange, placeholder, mono, onCommit, ...rest }: { value: string; onChange?: (v: string) => void; onCommit?: (v: string) => void; placeholder?: string; mono?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  return (
    <input className={cx('field', mono && 'mono')} value={value} placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
      onBlur={(e) => onCommit?.(e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Enter' && onCommit) onCommit((e.target as HTMLInputElement).value); }}
      spellCheck={false} {...rest} />
  );
}

/* ---------- Выпадающий список ---------- */

export interface SelectOption<T extends string> { value: T; label: string; note?: string; group?: string; style?: React.CSSProperties }

/** bare - без рамки и фона, для панели инструментов. minWidth - ширина списка, если он шире кнопки */
export function Select<T extends string>({ value, options, onChange, bare, minWidth = 0, label }: {
  value: T; options: SelectOption<T>[]; onChange: (v: T) => void; bare?: boolean; minWidth?: number; label?: string;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const typed = useRef({ text: '', time: 0 });
  const id = useId();
  const current = options.find((o) => o.value === value);

  const show = () => { setAt(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); };
  const close = useCallback(() => setOpen(false), []);
  const pick = (i: number) => { const o = options[i]; if (o && o.value !== value) onChange(o.value); close(); };
  // Выбранное видно сразу, а при переходе стрелками список прокручивается следом
  useLayoutEffect(() => { if (open) list.current?.querySelector('.at')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); }
      return;
    }
    const to = { ArrowDown: Math.min(options.length - 1, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: options.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); setAt(to); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(at); return; }
    if (e.key === 'Tab') { close(); return; }
    // Набор первых букв ведёт к пункту, как в системном списке
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : '') + e.key.toLowerCase(), time: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setAt(i);
    }
  };

  return (
    <>
      <button ref={btn} type="button" className={cx('select', bare && 'select-bare', open && 'open')} role="combobox" aria-haspopup="listbox" aria-expanded={open}
        aria-controls={open ? id : undefined} aria-activedescendant={open ? `${id}-${at}` : undefined} aria-label={label ? `${label}: ${current?.label ?? ''}` : undefined} title={label}
        onClick={() => (open ? close() : show())} onKeyDown={onKey}>
        <span style={current?.style}>{current?.label}</span><ChevronDown size={14} />
      </button>
      <Popover anchor={btn.current} open={open} onClose={close} width={Math.max(btn.current?.offsetWidth ?? 0, minWidth)}>
        <div ref={list} id={id} className="options" role="listbox">
          {options.map((o, i) => (
            <Fragment key={o.value}>
              {o.group && o.group !== options[i - 1]?.group && <div className="options-group" role="presentation">{o.group}</div>}
              {/* mousedown не забирает фокус у кнопки: клавиши продолжают работать */}
              <button type="button" id={`${id}-${i}`} role="option" tabIndex={-1} aria-selected={o.value === value} className={cx('option', i === at && 'at')}
                onMouseDown={(e) => e.preventDefault()} onMouseMove={() => { if (i !== at) setAt(i); }} onClick={() => pick(i)}>
                <span style={o.style}>{o.label}</span>{o.note && <small>{o.note}</small>}{o.value === value && <Check size={14} />}
              </button>
            </Fragment>
          ))}
        </div>
      </Popover>
    </>
  );
}

/* ---------- Всплывающее окно у элемента ---------- */

export function Popover({ anchor, open, onClose, children, width = 280, placement = 'bottom' }: { anchor: HTMLElement | null; open: boolean; onClose: () => void; children: ReactNode; width?: number; placement?: 'bottom' | 'right' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchor) return;
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const h = ref.current?.offsetHeight ?? 300;
      let left = placement === 'right' ? r.right + 10 : r.left;
      let top = placement === 'right' ? r.top - 8 : r.bottom + 8;
      left = Math.max(8, Math.min(window.innerWidth - width - 8, left));
      if (top + h > window.innerHeight - 8) top = Math.max(8, (placement === 'right' ? window.innerHeight - h - 8 : r.top - h - 8));
      setPos({ left, top });
    };
    place();
    const ro = new ResizeObserver(place);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener('resize', place);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); };
  }, [open, anchor, width, placement]);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor?.contains(t)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [open, anchor, onClose]);

  if (!open) return null;
  return createPortal(
    <div ref={ref} className="popover" style={{ width, left: pos?.left ?? -9999, top: pos?.top ?? -9999 }}>
      {children}
    </div>,
    document.body
  );
}

/* ---------- Кнопки ---------- */

export function Button({ children, variant = 'ghost', size, icon, ...rest }: { variant?: 'primary' | 'ghost' | 'soft' | 'danger'; size?: 'sm' | 'icon'; icon?: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} className={cx('btn', `btn-${variant}`, size && `btn-${size}`, rest.className)}>
      {icon}{children}
    </button>
  );
}
