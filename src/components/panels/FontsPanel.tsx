// Раздел "Шрифты": шрифты по ролям, настройка текста и его тень.

import { useEffect, useState } from 'react';
import { Plus, X, Copy, ExternalLink, Info, AlertTriangle } from 'lucide-react';
import { useStore } from '../../state/store';
import { FONT_EXAMPLE_URL, FONT_KINDS, GOOGLE_FONTS, SYSTEM_FONTS, extractFontUrl, familiesFromUrl, googleFontUrl, isGoogleFontsUrl, isMonoFont, type FontInfo } from '../../lib/fonts';
import { useEditScheme } from '../../state/store';
import { textShadowCss } from '../../lib/shadows';
import { copyText } from '../../lib/share';
import { TEXT_SHADOW_MAX, textShadowLayer } from '../../lib/defaults';
import type { Fonts, TextShadow, TextShadowLayer, TextShadowTarget } from '../../lib/types';
import { Button, Disclosure, Group, Row, Segmented, Select, Slider, TextField, Toggle, cx } from '../ui';
import { ColorChoice, PanelHead, SubTabs, useCfg, useSubTab, type SubTab } from './common';

/** Подгружает шрифты в сам сайт, чтобы образцы в списках рисовались нужным шрифтом */
function useSiteFonts(urls: string[]) {
  useEffect(() => {
    for (const u of urls) {
      if (!isGoogleFontsUrl(u) || document.querySelector(`link[data-kt-font="${CSS.escape(u)}"]`)) continue;
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = u; l.dataset.ktFont = u;
      document.head.appendChild(l);
    }
  }, [urls.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
}

type Tab = 'fonts' | 'text' | 'shadow';
const TABS: SubTab<Tab>[] = [{ id: 'fonts', label: 'Шрифты' }, { id: 'text', label: 'Текст' }, { id: 'shadow', label: 'Тень текста' }];

type Role = 'ui' | 'heading' | 'mono';
const ROLE_LABEL: Record<Role, string> = { ui: 'Интерфейс', heading: 'Заголовки', mono: 'Цифры' };
const SAMPLE = 'Koala Clash · Подключено 128 ms';

export function FontsPanel() {
  const { config, update, set } = useCfg();
  const notify = useStore((s) => s.notify);
  const tab = useSubTab('fonts', TABS);
  const f = config.fonts;
  const [role, setRole] = useState<Role>('ui');
  const [kind, setKind] = useState<FontInfo['kind'] | 'all'>('all');
  const scheme = useEditScheme();
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const families = [...new Set(f.imports.flatMap(familiesFromUrl))];

  // Образцы шрифтов каталога: только нужные буквы (параметр text) - это лёгкие запросы
  const previewUrls = GOOGLE_FONTS.map((g) => `https://fonts.googleapis.com/css2?family=${g.family.replace(/ /g, '+')}&text=${encodeURIComponent(g.family + 'Аа лат')}`);
  useSiteFonts([...f.imports, ...previewUrls]);

  const addUrl = (raw: string) => {
    const url = extractFontUrl(raw);
    if (!url || !isGoogleFontsUrl(url)) { setError('Нужна ссылка вида https://fonts.googleapis.com/css2?family=...'); return null; }
    const fams = familiesFromUrl(url);
    if (!fams.length) { setError('В ссылке не найден параметр family='); return null; }
    update((c) => { if (!c.fonts.imports.includes(url)) c.fonts.imports.push(url); });
    setError(''); setLink('');
    return fams;
  };
  const applyFamily = (family: string, r: Role = role) => update((c) => { c.fonts[r] = family; }, `font-${r}`);

  const quickAdd = (family: string, weights?: string | null) => {
    const exists = families.includes(family);
    if (!exists) update((c) => { c.fonts.imports.push(googleFontUrl(family, weights)); });
    applyFamily(family);
    notify(`${family} → ${ROLE_LABEL[role].toLowerCase()}`);
  };

  const options = (r: Role) => [
    { value: '', label: 'Как в клиенте (системный)' },
    ...families.map((x) => ({ value: x, label: x, group: 'Подключённые Google Fonts', style: { fontFamily: `"${x}", system-ui` } })),
    ...SYSTEM_FONTS.filter((s) => r !== 'mono' || s.kind === 'mono' || s.kind === 'display').map((s) => ({ value: s.family, label: s.family, note: s.note, group: 'Системные шрифты Windows', style: { fontFamily: `"${s.family}", system-ui` } }))
  ];
  const fontOf = (r: Role) => (f[r] ? `"${f[r]}", system-ui` : 'system-ui');

  return (
    <>
      <PanelHead title="Шрифты" text="В клиенте гарантированно работают только системные шрифты Windows: Google Fonts он не загружает." />
      <SubTabs section="fonts" tabs={TABS} />

      {tab === 'fonts' && (
        <>
          <Group title="Шрифты по ролям">
            {(['ui', 'heading', 'mono'] as Role[]).map((r) => (
              <div key={r} className="font-role">
                <div className="font-role-head">
                  <span className="row-label">{ROLE_LABEL[r]}</span>
                  <Select value={f[r]} onChange={(v) => applyFamily(v, r)} options={options(r)} minWidth={280} label={`Шрифт: ${ROLE_LABEL[r].toLowerCase()}`} />
                </div>
                <div className="font-sample" style={{ fontFamily: fontOf(r), fontWeight: r === 'heading' ? f.headingWeight : f.weight }}>
                  {r === 'mono' ? '01:24:37 · 184.2 GB · 48 ms' : r === 'heading' ? 'Главная · Прокси' : SAMPLE}
                </div>
                {f[r] && !SYSTEM_FONTS.some((s) => s.family === f[r]) && (
                  <div className="csp-note warn">
                    <AlertTriangle size={14} />
                    <span>{f[r]} есть только в Google Fonts, Koala Clash его не загрузит{r === 'mono' && !isMonoFont(f[r]) ? ', и цифры не изменятся' : ''}. Он появится у тех, у кого установлен в Windows: fonts.google.com → Get font → Download → открыть .ttf → «Установить», затем перезапустить клиент.</span>
                  </div>
                )}
              </div>
            ))}
          </Group>

          <Group title="Каталог Google Fonts" hint="Щелчок подключает шрифт из Google Fonts и сразу применяет его к выбранной роли">
            <Row label="Для чего"><Segmented<Role> size="sm" value={role} onChange={setRole} options={[{ value: 'ui', label: 'Интерфейс' }, { value: 'heading', label: 'Заголовки' }, { value: 'mono', label: 'Цифры' }]} /></Row>
            <Segmented wrap size="sm" value={kind} onChange={setKind} options={FONT_KINDS} />
            <div className="font-chips">
              {GOOGLE_FONTS.filter((g) => (kind === 'all' || g.kind === kind) && (role !== 'mono' || g.kind === 'mono' || g.kind === 'display' || kind !== 'all')).map((g) => (
                <button key={g.family} type="button" className={cx('font-chip', f[role] === g.family && 'active')} style={{ fontFamily: `"${g.family}", system-ui` }}
                  onClick={() => quickAdd(g.family, g.weights)} title={g.latin ? `${g.family}: только латиница - русский текст покажется запасным шрифтом` : `Подключить ${g.family} из Google Fonts`}>
                  {g.family}<small>{g.latin ? 'Aa · лат' : 'Аа'}</small>
                </button>
              ))}
            </div>
          </Group>

          <Group title="Google Fonts по ссылке" hint="Вставьте ссылку на шрифт, код <link> или @import - конструктор сам найдёт названия шрифтов">
            <div className="font-add">
              <TextField mono value={link} placeholder={FONT_EXAMPLE_URL} onChange={(v) => { setLink(v); setError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { const fams = addUrl(link); if (fams) applyFamily(fams[0]); } }} />
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => { const fams = addUrl(link); if (fams) applyFamily(fams[0]); }}>Добавить</Button>
            </div>
            {error && <p className="note note-bad">{error}</p>}
            <Disclosure id="font-howto" title="Как получить ссылку">
              <div className="howto">
              <ol>
                <li>Откройте <a href="https://fonts.google.com/?subset=cyrillic" target="_blank" rel="noreferrer">fonts.google.com <ExternalLink size={11} /></a> - фильтр уже показывает шрифты с кириллицей.</li>
                <li>Выберите шрифт → <b>Get font</b> → <b>Get embed code</b>.</li>
                <li>Скопируйте адрес из строки <code>&lt;link href="..."&gt;</code> или весь блок целиком.</li>
                <li>Вставьте сюда и нажмите «Добавить». Шрифт сразу применится к выбранной роли.</li>
              </ol>
              <div className="example">
                <span>Пример ссылки:</span>
                <code>{FONT_EXAMPLE_URL}</code>
                <div className="btn-row">
                  <Button size="sm" variant="soft" icon={<Copy size={13} />} onClick={async () => notify((await copyText(FONT_EXAMPLE_URL)) ? 'Ссылка скопирована' : 'Не удалось скопировать')}>Копировать</Button>
                  <Button size="sm" variant="soft" icon={<Plus size={13} />} onClick={() => { const fams = addUrl(FONT_EXAMPLE_URL); if (fams) applyFamily(fams[0]); }}>Подключить пример</Button>
                </div>
                <span>Несколько шрифтов в одной ссылке: <code>?family=Inter:wght@400;600&amp;family=JetBrains+Mono</code></span>
              </div>
              </div>
            </Disclosure>
            {f.imports.length > 0 && (
              <ul className="font-list">
                {f.imports.map((u) => (
                  <li key={u}>
                    <span className="font-list-name" style={{ fontFamily: `"${familiesFromUrl(u)[0]}", system-ui` }}>{familiesFromUrl(u).join(', ')}</span>
                    <code title={u}>{u.replace('https://fonts.googleapis.com/css2?', '')}</code>
                    <button type="button" className="icon-btn" title="Убрать шрифт" onClick={() => update((c) => {
                      const fams = familiesFromUrl(u);
                      c.fonts.imports = c.fonts.imports.filter((x) => x !== u);
                      for (const r of ['ui', 'heading', 'mono'] as Role[]) if (fams.includes(c.fonts[r])) c.fonts[r] = '';
                    })}><X size={14} /></button>
                  </li>
                ))}
              </ul>
            )}
            <div className="csp-note">
              <Info size={14} />
              <span>Koala Clash берёт шрифты только из своих файлов и из Windows (защита CSP): шрифт с Google Fonts там не загрузится ни по ссылке, ни встроенный в тему. Для темы, которую получат все подписчики, берите системные.</span>
            </div>
          </Group>
        </>
      )}

      {tab === 'text' && (
        <Group title="Настройка текста">
          <Slider label="Масштаб интерфейса" hint="Меняет размер всего: текста, отступов, кнопок" value={f.scale} min={85} max={120} unit="%" onChange={(v) => set('fonts', 'scale', v)} />
          <Slider label="Насыщенность текста" value={f.weight} min={300} max={600} step={50} onChange={(v) => set('fonts', 'weight', v)} />
          <Slider label="Насыщенность заголовков" value={f.headingWeight} min={300} max={900} step={50} onChange={(v) => set('fonts', 'headingWeight', v)} />
          <Slider label="Межбуквенный интервал" value={f.letterSpacing} min={-4} max={10} step={0.5} unit="%" onChange={(v) => set('fonts', 'letterSpacing', v)} />
          <Toggle label="Цифры одинаковой ширины" hint="Скорость и пинг не «прыгают» при обновлении" checked={f.tabular} onChange={(v) => set('fonts', 'tabular', v)} />
          <Toggle label="Заголовок страницы капсом" checked={f.uppercaseTitles} onChange={(v) => set('fonts', 'uppercaseTitles', v)} />
          <Toggle label="Сглаживание шрифтов" checked={f.smoothing} onChange={(v) => set('fonts', 'smoothing', v as Fonts['smoothing'])} />
          <Toggle label="Фикс флагов в описании сервера" hint="Нужен только клиенту до 1.7: в Windows флаги в описании сервера и других текстах карточки там показываются буквами (NL, DE). С 1.7 клиент сам рисует флаги во всех текстах" checked={f.flagFix} onChange={(v) => set('fonts', 'flagFix', v)} />
        </Group>
      )}

      {tab === 'shadow' && <TextShadowGroup scheme={scheme} />}
    </>
  );
}

const TEXT_SHADOWS: { value: TextShadow; label: string }[] = [
  { value: 'none', label: 'Нет' }, { value: 'soft', label: 'Мягкая' }, { value: 'glow', label: 'Свечение' }
];

/** Места тени текста - в порядке панели */
const TEXT_PLACES: { value: TextShadowTarget; label: string }[] = [
  { value: 'titles', label: 'Заголовки' }, { value: 'subscription', label: 'Подписка' }, { value: 'numbers', label: 'Цифры подписки' }, { value: 'timer', label: 'Таймер' }, { value: 'speed', label: 'Скорость' },
  { value: 'servers', label: 'Серверы' }, { value: 'ping', label: 'Пинг' }, { value: 'groups', label: 'Группы' }, { value: 'menu', label: 'Меню' },
  { value: 'muted', label: 'Подписи' }, { value: 'buttons', label: 'Кнопки' }, { value: 'all', label: 'Весь текст' }
];

function TextShadowGroup({ scheme }: { scheme: 'light' | 'dark' }) {
  const { config, update } = useCfg();
  const list = config.fonts.textShadows;
  const [pick, setPick] = useState(0);
  const i = Math.min(pick, list.length - 1);
  const t = list[i];
  const p = config.palette[scheme];
  const set = <K extends keyof TextShadowLayer>(k: K, v: TextShadowLayer[K]) => update((c) => { c.fonts.textShadows[i][k] = v; }, `fonts.textShadows.${i}.${k}`);
  const preview = (v: TextShadow) => textShadowCss({ ...t, style: v }, p, scheme) ?? 'none';
  /** Номер тени, у которой место (с 1); 0 - ни у какой */
  const owner = (k: TextShadowTarget) => list.findIndex((l) => l.targets.includes(k)) + 1;
  // Место - только у одной тени: отмеченное здесь снимается с остальных
  const toggle = (k: TextShadowTarget) => update((c) => {
    const on = c.fonts.textShadows[i].targets.includes(k);
    c.fonts.textShadows.forEach((l, j) => { l.targets = l.targets.filter((x) => x !== k); if (j === i && !on) l.targets.push(k); });
  }, 'fonts.textShadows');
  const add = () => {
    // Новой тени - первое свободное место, кроме «Весь текст»
    const free = TEXT_PLACES.find((o) => o.value !== 'all' && !owner(o.value))?.value;
    update((c) => { c.fonts.textShadows.push(textShadowLayer({ style: 'soft', targets: free ? [free] : [] })); }, 'fonts.textShadows');
    setPick(list.length);
  };
  const remove = () => { update((c) => { c.fonts.textShadows.splice(i, 1); }, 'fonts.textShadows'); setPick(Math.max(0, i - 1)); };
  return (
    <Group title="Тень текста" hint="Тень у заголовков, названий серверов, цифр и других текстов. Теней можно сделать до трёх: у каждой свой вид и свои места. Цвет и форма подстраиваются под палитру">
      {list.length > 1 && (
        <div className="ts-tabs">
          <Segmented size="sm" value={String(i)} onChange={(v) => setPick(Number(v))} options={list.map((_, j) => ({ value: String(j), label: `Тень ${j + 1}` }))} />
          <Button size="sm" icon={<X size={13} />} onClick={remove}>Убрать</Button>
        </div>
      )}
      <div className="ts-grid" style={{ background: p.background, color: p.foreground }}>
        {TEXT_SHADOWS.map((o) => (
          <button key={o.value} type="button" className={cx('ts-tile', t.style === o.value && 'active')} onClick={() => set('style', o.value)}>
            <b style={{ textShadow: preview(o.value) }}>Аа</b>
            <small>{o.label}</small>
          </button>
        ))}
      </div>
      {t.style !== 'none' && (
        <>
          <Row label="Где" stack hint="Место может быть только у одной тени. Цифра на кнопке - у какой тени оно сейчас, нажатие переносит его сюда. «Подписка» - карточки профиля на главной: название, объявление и подписи «Трафика осталось», «Истекает»; их значения - «Цифры подписки». «Таймер» и «Скорость» - под кнопкой подключения. «Весь текст» - тень у всего остального текста">
            <div className="ts-where">
              {TEXT_PLACES.map((o) => {
                const n = owner(o.value);
                return (
                  <button key={o.value} type="button" className={cx('chip', n === i + 1 && 'active')} title={n && n !== i + 1 ? `Сейчас у тени ${n}` : undefined} onClick={() => toggle(o.value)}>
                    {o.label}{n > 0 && n !== i + 1 && <small>{n}</small>}
                  </button>
                );
              })}
            </div>
          </Row>
          {!t.targets.length && <p className="note">Отметьте, где нужна эта тень</p>}
          <ColorChoice value={t.color} custom={t.custom} onChange={(v) => set('color', v)} onCustom={(v) => set('custom', v)}
            options={[{ value: 'auto', label: 'Авто' }, { value: 'primary', label: 'Акцент' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'custom', label: 'Свой' }]} />
          <Slider label="Заметность" value={t.opacity} min={5} max={100} unit="%" onChange={(v) => set('opacity', v)} />
          <Slider label="Размытие" value={t.blur} min={0} max={300} step={5} unit="%" onChange={(v) => set('blur', v)} />
          {t.style === 'soft' && (
            <>
              <Slider label="Дальность" value={t.distance} min={0} max={400} step={10} unit="%" onChange={(v) => set('distance', v)} />
              <Slider label="Направление" hint="90° - тень вниз, 0° - вправо" value={t.angle} min={0} max={359} unit="°" onChange={(v) => set('angle', v)} />
            </>
          )}
          {list.length < TEXT_SHADOW_MAX && (
            <Button size="sm" variant="soft" icon={<Plus size={13} />} onClick={add}>Другая тень для других текстов</Button>
          )}
        </>
      )}
    </Group>
  );
}
