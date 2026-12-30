// Сборка CSS: правила, секции, числа с единицами

export type Decl = string | false | null | undefined | 0;

export function rule(selector: string | string[], decls: Decl[]): string {
  const body = decls.filter(Boolean) as string[];
  if (!body.length) return '';
  const sel = Array.isArray(selector) ? selector.join(',\n') : selector;
  return `${sel} {\n${body.map((d) => (d.startsWith('/*') ? `    ${d}` : `    ${d};`)).join('\n')}\n}\n`;
}

export function section(n: number, title: string, note: string, body: string): string {
  if (!body.trim()) return '';
  const lines = note ? `\n${note.split('\n').map((l) => `   ${l}`).join('\n')}` : '';
  return `\n/* =====================================================================\n   ${n}. ${title.toUpperCase()}${lines}\n   ===================================================================== */\n\n${body}`;
}

export const pct = (v: number) => `${Math.round(v * 100) / 100}%`;
export const px = (v: number) => `${Math.round(v * 100) / 100}px`;
export const cm = (color: string, amount: number, to = 'transparent') => `color-mix(in srgb, ${color} ${pct(amount)}, ${to})`;
export const r1 = (x: number) => Math.round(x * 10) / 10;
export const r3 = (x: number) => Math.round(x * 1000) / 1000;
