// Разделительные полосы.
//
// Горизонтальные - компонент Separator клиента (components/ui/separator.tsx: data-slot="separator",
// bg-border h-px): строки настроек, панели правил и логов, окна. Вертикальные - полосы на главной
// (pages/home.tsx): две h-8 w-px bg-stroke между цифрами подписки и h-3 w-px bg-stroke между трафиком
// вверх и вниз, плюс вертикальный Separator, если он где-то встретится.
//
// Полоса - пустой div, поэтому рисуем её фоном.
// Скрытая полоса остаётся на месте (visibility): на главной она - колонка сетки, и без неё цифры
// подписки разъехались бы.

import type { Divider, ThemeConfig } from './types';

type Decl = string | false | null | undefined | 0;
type RuleFn = (selector: string | string[], decls: Decl[]) => string;

const P = ':root';
const H = `${P} [data-slot="separator"][data-orientation="horizontal"]`;
/** Линии по бокам «или» в окне нового профиля */
const H_OR = `${P} span.h-px.flex-1.bg-border`;
/**
 * Строки настроек с 1.7 (components/settings/ui.tsx) и меню трея: отдельной полосы между ними нет, это нижняя рамка
 * каждой строки, кроме последней (divide-y). Рамку нельзя укоротить или сделать тающей, поэтому она убирается, а полосу
 * рисует ::after строки
 */
const H_ROWS = `${P} .divide-y:is(.divide-border, [class*="divide-black/"], [class*="divide-stroke/"]) > :not(:last-child)`;
const V_SEP = `${P} [data-slot="separator"][data-orientation="vertical"]`;
/** Полосы главной: высота у клиента - h-8 (2rem) и h-3 (0.75rem) */
const V_HOME: [string, string][] = [[`${P} .h-8.w-px.bg-stroke`, '2rem'], [`${P} .h-3.w-px.bg-stroke`, '0.75rem']];

const cm = (c: string, k: number) => `color-mix(in srgb, ${c} ${Math.round(k)}%, transparent)`;

/** Полоса отличается от клиентской - иначе правил нет совсем */
const changed = (d: Divider) => d.style !== 'app' || d.color !== 'auto' || d.opacity !== 100 || d.size !== 1 || d.length !== 100 || d.effect !== 'none';

function decls(d: Divider, vertical: boolean): Decl[] {
  if (d.style === 'hidden') return ['visibility: hidden'];
  const dir = vertical ? '180deg' : '90deg';
  const auto = vertical ? 'var(--stroke)' : 'var(--border)';
  const raw = d.color === 'primary' ? 'var(--primary)' : d.color === 'power' ? 'var(--gradient-start-power-on)' : d.color === 'custom' ? d.custom : auto;
  const col = cm(raw, d.opacity);
  const style = d.style === 'app' ? 'solid' : d.style;

  let bg: string;
  switch (style) {
    case 'fade': bg = `linear-gradient(${dir}, transparent, ${col}, transparent)`; break;
    // Штрихи с мягким шагом и точки: просветы прозрачные, поэтому полоса годится для любого фона
    case 'dashed': bg = `repeating-linear-gradient(${dir}, ${col} 0 6px, transparent 6px 11px)`; break;
    case 'dotted': bg = `radial-gradient(circle, ${col} ${d.size / 2}px, transparent ${d.size / 2 + 0.3}px) ${vertical ? 'center top' : 'left center'} / ${vertical ? `${d.size}px ${d.size + 5}px` : `${d.size + 5}px ${d.size}px`} ${vertical ? 'repeat-y' : 'repeat-x'}`; break;
    case 'gradient': bg = `linear-gradient(${dir}, ${cm('var(--gradient-start-power-on)', d.opacity)}, ${cm('var(--primary)', d.opacity)}, ${cm('var(--gradient-end-power-on)', d.opacity)})`; break;
    // «Цвет кнопки» у сплошной полосы - его же градиент: у кнопки подключения цвет переливается
    default: bg = d.color === 'power' ? `linear-gradient(${dir}, ${cm('var(--gradient-start-power-on)', d.opacity)}, ${cm('var(--gradient-end-power-on)', d.opacity)})` : col;
  }

  const glowCol = cm(style === 'gradient' ? 'var(--primary)' : raw, Math.min(100, d.opacity * 0.8));
  return [
    `background: ${bg}`,
    vertical ? `width: ${d.size}px` : `height: ${d.size}px`,
    d.size >= 2 && style !== 'dotted' && 'border-radius: 999px',
    d.effect === 'glow' && `box-shadow: 0 0 ${4 + d.size * 2}px ${glowCol}`
  ];
}

export function dividerRules(cfg: ThemeConfig, rule: RuleFn): string {
  const { h, v } = cfg.dividers;
  let css = '';

  if (changed(h)) {
    const base = decls(h, false);
    // Короче обычной - по центру своей строки
    css += rule(H, [...base, h.style !== 'hidden' && h.length < 100 && `width: ${h.length}%`, h.style !== 'hidden' && h.length < 100 && 'margin-inline: auto']);
    css += rule(H_OR, base);
    if (h.style === 'hidden') css += rule(H_ROWS, ['border-bottom-color: transparent !important']);
    else {
      css += rule(H_ROWS, ['position: relative', 'border-bottom-width: 0 !important']);
      css += rule(`${H_ROWS}::after`, ['content: ""', 'position: absolute', 'bottom: 0', `inset-inline: ${(100 - Math.min(100, h.length)) / 2}%`, 'pointer-events: none', ...base]);
    }
  }
  if (changed(v)) {
    const base = decls(v, true);
    const k = v.length / 100;
    css += rule([V_SEP, ...V_HOME.map(([s]) => s)], base);
    if (v.style !== 'hidden' && v.length !== 100) {
      for (const [s, hgt] of V_HOME) css += rule(s, [`height: calc(${hgt} * ${k})`]);
      css += rule(V_SEP, [`height: ${v.length}%`]);
    }
  }
  return css;
}
