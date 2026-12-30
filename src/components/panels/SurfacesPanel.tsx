// Раздел "Поверхности": карточки, серверы, профили, боковая панель, кнопки и разделители - по вкладкам.

import { useEditScheme, useStore } from '../../state/store';
import { rgba } from '../../lib/color';
import { CLIENT_PREVIEW, SIDEBAR_ICONS, SIDEBAR_ICON_SETS, sidebarIconUri, iconArtOf, iconPaint } from '../../lib/sidebarIcons';
import { SPOTS } from '../../lib/spots';
import type { ButtonStyle, PlainButtons, SettingsNav, HoverStyle, IconPlate, IconShape, NavActive, ProfileSwitch, SelectedHover, SelectedStyle, SidebarIcons, SidebarStyle, Surfaces } from '../../lib/types';
import { Choice, Group, Row, Segmented, Slider, Toggle, cx } from '../ui';
import { CardsGroup, NoRefractionNote } from './CardsGroup';
import { DividersGroup } from './DividersGroup';
import { ColorPick, PanelHead, SubTabs, tones, useCfg, useSubTab, type SubTab, type Tones } from './common';

type Tab = 'cards' | 'servers' | 'profiles' | 'menu' | 'buttons' | 'dividers';
const TABS: SubTab<Tab>[] = [
  { id: 'cards', label: 'Карточки' }, { id: 'servers', label: 'Серверы', page: 'proxies' }, { id: 'profiles', label: 'Профили', page: 'profiles' },
  { id: 'menu', label: 'Меню' }, { id: 'buttons', label: 'Кнопки' }, { id: 'dividers', label: 'Линии' }
];

/** Иконки в плитках выбора набора - те же, что в превью «Как в клиенте» */
const ICON_PREVIEW = SIDEBAR_ICONS.filter((i) => CLIENT_PREVIEW.some((c) => c.key === i.key));

const SIDEBAR: { value: SidebarStyle; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'cards', label: 'Как карточки' }, { value: 'glass', label: 'Стекло' }, { value: 'solid', label: 'Сплошная' }, { value: 'outline', label: 'Контур' }, { value: 'transparent', label: 'Без фона' }
];
const NAV: { value: NavActive; label: string }[] = [
  { value: 'app', label: 'Рамка' }, { value: 'fill', label: 'Заливка' }, { value: 'gradient', label: 'Градиент' }, { value: 'bar', label: 'Полоска' }, { value: 'glow', label: 'Свечение' }, { value: 'solid', label: 'Инверсия' },
  { value: 'capsule', label: 'Капсула' }, { value: 'liquid', label: 'Стекло' }, { value: 'outline', label: 'Контур' }, { value: 'beam', label: 'Луч' }, { value: 'tile', label: 'Плитка' }, { value: 'dot', label: 'Точка' }
];
const SELECTED: { value: SelectedStyle; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'tint', label: 'Тонировка' }, { value: 'gradient', label: 'Градиент' }, { value: 'glow', label: 'Свечение' },
  { value: 'outline', label: 'Обводка' }, { value: 'spotlight', label: 'Луч' }, { value: 'power', label: 'Цвет кнопки' }, { value: 'aurora', label: 'Сияние' },
  { value: 'solid', label: 'Заливка' }, { value: 'bar', label: 'Метка' }, { value: 'halo', label: 'Двойная рамка' }, { value: 'neutral', label: 'Без цвета' }
];
const SELECTED_HOVER: { value: SelectedHover; label: string }[] = [
  { value: 'none', label: 'Нет' }, { value: 'brighten', label: 'Ярче' }, { value: 'lift', label: 'Подъём' }, { value: 'glow', label: 'Свечение' }, { value: 'scale', label: 'Увеличение' }
];
const HOVER: { value: HoverStyle; label: string }[] = [
  { value: 'app', label: 'Подсветка' }, { value: 'lift', label: 'Подъём' }, { value: 'scale', label: 'Увеличение' }, { value: 'glow', label: 'Свечение' }, { value: 'border', label: 'Рамка акцента' }, { value: 'none', label: 'Нет' }
];
const PROFILE_SWITCH: { value: ProfileSwitch; label: string }[] = [
  { value: 'app', label: 'Тускнеет' }, { value: 'pulse', label: 'Пульс' }, { value: 'shimmer', label: 'Блик' }, { value: 'none', label: 'Без эффекта' }
];
const PLATES: { value: IconPlate; label: string }[] = [
  { value: 'app', label: 'Без подложки' }, { value: 'soft', label: 'Мягкая' }, { value: 'tint', label: 'Акцент' }, { value: 'glass', label: 'Стекло' }, { value: 'white', label: 'Светлая' }
];
const SHAPES: { value: IconShape; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'squircle', label: 'Скруглённая' }, { value: 'circle', label: 'Круг' }, { value: 'square', label: 'Квадрат' }
];
const SHAPE_R: Record<IconShape, string> = { app: '6px', squircle: '32%', circle: '50%', square: '0' };
const BUTTONS: { value: ButtonStyle; label: string }[] = [
  { value: 'app', label: 'Как в клиенте' }, { value: 'solid', label: 'Сплошные' }, { value: 'soft', label: 'Мягкие' }, { value: 'outline', label: 'Контурные' }, { value: 'pill', label: 'Капсулы' },
  { value: 'power', label: 'Градиент кнопки' }, { value: 'liquid', label: 'Жидкое стекло' }, { value: 'glass', label: 'Матовые' }, { value: 'glow', label: 'Свечение' }, { value: 'ring', label: 'Рамка-градиент' }, { value: 'invert', label: 'Инверсия' }
];

export function SurfacesPanel() {
  const tab = useSubTab('surfaces', TABS);
  return (
    <>
      <PanelHead title="Поверхности" text="Из чего сделан интерфейс: стекло, рамки, выделение, меню и кнопки." />
      <SubTabs section="surfaces" tabs={TABS} />
      {tab === 'cards' && <CardsGroup />}
      {tab === 'servers' && <ServersTab />}
      {tab === 'profiles' && <ProfilesTab />}
      {tab === 'menu' && <MenuTab />}
      {tab === 'buttons' && <ButtonsTab />}
      {tab === 'dividers' && <DividersGroup />}
    </>
  );
}

/** Плитки стиля выделения: выбранный сервер и текущий профиль */
function SelectedGrid({ value, tone, onPick }: { value: SelectedStyle; tone: Tones; onPick: (v: SelectedStyle) => void }) {
  const { config } = useCfg();
  const s = config.surfaces;
  const p = config.palette[useEditScheme()];
  const stroke = tones(p, s.borderColor, s.borderCustom).pick ?? p.stroke;
  const selPreview = (v: SelectedStyle, t: ReturnType<typeof tones>): React.CSSProperties => {
    const base: React.CSSProperties = { background: rgba(p.card, s.opacity / 100), borderColor: stroke };
    const pa = (k: number) => rgba(t.primary, k);
    switch (v) {
      case 'tint': return { ...base, background: pa(0.18), borderColor: pa(0.55) };
      case 'gradient': return { ...base, background: `linear-gradient(115deg, ${pa(0.32)}, ${pa(0.06)})`, borderColor: pa(0.5) };
      case 'glow': return { ...base, background: pa(0.09), borderColor: pa(0.92), boxShadow: `0 0 13px -1px ${pa(0.5)}, inset 0 0 11px -4px ${pa(0.38)}` };
      case 'outline': return { ...base, borderColor: 'transparent', boxShadow: `inset 0 0 0 1.5px ${t.primary}` };
      case 'power': return { ...base, background: `linear-gradient(115deg, ${rgba(t.a, 0.32)}, ${rgba(t.b, 0.14)})`, borderColor: rgba(t.pick && t.a === t.pick ? t.pick : p.powerOnStroke, 0.6) };
      case 'aurora': return { ...base, background: `linear-gradient(120deg, ${rgba(t.a, 0.34)}, ${pa(0.16)}, ${rgba(t.b, 0.34)})`, borderColor: pa(0.45) };
      case 'spotlight': return { ...base, background: `radial-gradient(120% 160% at 0% 50%, ${pa(0.32)}, transparent 62%), ${base.background}`, borderColor: pa(0.4) };
      case 'solid': return { ...base, background: t.primary, borderColor: t.primary };
      case 'bar': return { ...base, background: `linear-gradient(${t.primary}, ${t.primary}) left center / 3px 54% no-repeat, linear-gradient(90deg, ${pa(0.22)}, transparent 60%), ${base.background}` };
      case 'halo': return { ...base, background: pa(0.07), borderColor: t.primary, boxShadow: `0 0 0 3px ${pa(0.26)}` };
      case 'neutral': return { ...base, background: rgba(p.foreground, 0.14), borderColor: rgba(p.foreground, 0.42) };
      default: return { ...base, background: pa(0.1), borderColor: pa(0.3) };
    }
  };

  return (
    <div className="choice-grid">
      {SELECTED.map((o) => (
        <Choice key={o.value} active={value === o.value} onClick={() => onPick(o.value)}>
          <span className="mini-card" style={selPreview(o.value, tone)}><i style={{ background: o.value === 'solid' ? tone.pf : p.foreground }} /><b style={{ background: o.value === 'solid' ? rgba(tone.pf, 0.7) : p.mutedForeground }} /></span>
          <span>{o.label}</span>
        </Choice>
      ))}
    </div>
  );
}

function ServersTab() {
  const { config, set } = useCfg();
  const s = config.surfaces;
  const p = config.palette[useEditScheme()];
  const selT = tones(p, s.selectedColor, s.selectedCustom), iconT = tones(p, s.iconColor, s.iconCustom);
  return (
    <>
      <Group title="Выбранный сервер" spot={SPOTS.selected}>
        <SelectedGrid value={s.selected} tone={selT} onPick={(v) => set('surfaces', 'selected', v)} />
        <Row label="При наведении" hint="Что происходит, когда курсор над уже выбранным сервером" stack>
          <Segmented<SelectedHover> wrap size="sm" value={s.selectedHover} onChange={(v) => set('surfaces', 'selectedHover', v)} options={SELECTED_HOVER} />
        </Row>
        <ColorPick hint="Авто - цвета самого стиля: акцент, у «Цвета кнопки» и «Сияния» - цвета кнопки подключения. Действует и на стиль клиента" value={s.selectedColor} custom={s.selectedCustom}
          onChange={(v) => set('surfaces', 'selectedColor', v)} onCustom={(v) => set('surfaces', 'selectedCustom', v)} />
      </Group>

      <Group title="Наведение" spot={SPOTS.proxies}>
        <Row label="Карточки серверов" stack>
          <Segmented<HoverStyle> wrap size="sm" value={s.hover} onChange={(v) => set('surfaces', 'hover', v)} options={HOVER} />
        </Row>
        <Row label="Группы и кнопка сервера" hint="Шапки групп на странице «Прокси» и кнопка с названием сервера на главной" stack>
          <Segmented<HoverStyle> wrap size="sm" value={s.groupHover} onChange={(v) => set('surfaces', 'groupHover', v)} options={HOVER} />
        </Row>
        <ColorPick hint="Авто - акцент палитры. Цвет рамки и свечения при наведении, подсветка фона - его оттенком" value={s.hoverColor} custom={s.hoverCustom}
          onChange={(v) => set('surfaces', 'hoverColor', v)} onCustom={(v) => set('surfaces', 'hoverCustom', v)} />
      </Group>

      <Group title="Иконки групп прокси" spot={SPOTS.groupIcons} hint="Картинки, которые провайдер задаёт группам. В клиенте они без подложки">
        <div className="choice-grid">
          {PLATES.map((o) => (
            <Choice key={o.value} active={s.iconPlate === o.value} onClick={() => set('surfaces', 'iconPlate', o.value)}>
              <span className={`gi gi-${o.value}`} style={{ '--p': iconT.primary, '--fg': p.foreground, '--st': p.stroke, '--sec': p.secondary, '--a': iconT.a, '--b': iconT.b,
                '--gi-r': SHAPE_R[s.iconShape], '--gi-pad': o.value === 'app' ? '0px' : `${s.iconPad}px` } as React.CSSProperties}><i /></span>
              <span>{o.label}</span>
            </Choice>
          ))}
        </div>
        {s.iconPlate !== 'app' && <Slider label="Отступ картинки" hint="Расстояние от картинки до края подложки" value={s.iconPad} min={0} max={10} unit="px" onChange={(v) => set('surfaces', 'iconPad', v)} />}
        {s.iconPlate === 'tint' && <ColorPick label="Цвет подложки" hint="Авто - акцент палитры" value={s.iconColor} custom={s.iconCustom}
          onChange={(v) => set('surfaces', 'iconColor', v)} onCustom={(v) => set('surfaces', 'iconCustom', v)} />}
        <Row label="Форма" hint="И у картинок, и у цветных значков групп без картинки" stack>
          <Segmented<IconShape> wrap size="sm" value={s.iconShape} onChange={(v) => set('surfaces', 'iconShape', v)} options={SHAPES} />
        </Row>
        <Toggle label="Оживают при наведении" hint="Иконка чуть увеличивается, когда курсор над группой" checked={s.iconHover} onChange={(v) => set('surfaces', 'iconHover', v)} />
      </Group>
    </>
  );
}

function ProfilesTab() {
  const { config, set } = useCfg();
  const setUi = useStore((st) => st.set);
  const s = config.surfaces;
  const p = config.palette[useEditScheme()];
  const profT = tones(p, s.profileColor, s.profileCustom);
  /** Настройки профилей - и превью переходит на страницу профилей, где их видно */
  const setProfile = <K extends 'profileSelected' | 'profileSelectedHover' | 'profileHover' | 'profileSwitch' | 'profileColor' | 'profileCustom'>(k: K, v: Surfaces[K]) => {
    set('surfaces', k, v);
    setUi({ page: 'profiles' });
  };
  return (
    <Group title="Текущий профиль" spot={SPOTS.profiles} hint="Карточки подписок на странице «Профили»">
      <SelectedGrid value={s.profileSelected} tone={profT} onPick={(v) => setProfile('profileSelected', v)} />
      <Row label="Наведение на текущий" stack>
        <Segmented<SelectedHover> wrap size="sm" value={s.profileSelectedHover} onChange={(v) => setProfile('profileSelectedHover', v)} options={SELECTED_HOVER} />
      </Row>
      <Row label="Наведение на остальные" stack>
        <Segmented<HoverStyle> wrap size="sm" value={s.profileHover} onChange={(v) => setProfile('profileHover', v)} options={HOVER} />
      </Row>
      <Row label="Переключение" hint="Что происходит с карточкой, на которую щёлкнули, пока Koala Clash переключает профиль" stack>
        <Segmented<ProfileSwitch> wrap size="sm" value={s.profileSwitch} onChange={(v) => setProfile('profileSwitch', v)} options={PROFILE_SWITCH} />
      </Row>
      <ColorPick hint="Авто - цвета самого стиля. Текущий профиль, рамка и свечение при наведении - и у стиля клиента" value={s.profileColor} custom={s.profileCustom}
        onChange={(v) => setProfile('profileColor', v)} onCustom={(v) => setProfile('profileCustom', v)} />
    </Group>
  );
}

function MenuTab() {
  const { config, set } = useCfg();
  const s = config.surfaces;
  const p = config.palette[useEditScheme()];
  const navT = tones(p, s.navColor, s.navCustom);
  // Краска набора «Градиент» записана переменными темы - в панели им нужны значения палитры
  const iconVars = { '--gradient-start-power-on': p.powerOnStart, '--gradient-end-power-on': p.powerOnEnd, '--primary': p.primary } as React.CSSProperties;
  return (
    <>
      <Group title="Фон панели" spot={SPOTS.sidebar}>
        <Segmented<SidebarStyle> wrap size="sm" value={s.sidebar} onChange={(v) => set('surfaces', 'sidebar', v)} options={SIDEBAR} />
      </Group>

      <Group title="Иконки" spot={SPOTS.sidebar}>
          <div className="icon-sets">
            {SIDEBAR_ICON_SETS.map((o) => (
              <Choice key={o.value} active={s.sidebarIcons === o.value} onClick={() => set('surfaces', 'sidebarIcons', o.value)} title={o.note}>
                <span className="icon-set">
                  {o.value === 'app'
                    ? CLIENT_PREVIEW.map((ic) => <svg key={ic.key} viewBox={ic.viewBox} aria-hidden><path d={ic.d} fill="currentColor" /></svg>)
                    : ICON_PREVIEW.map((ic) => { const m = sidebarIconUri(iconArtOf(o.value as Exclude<SidebarIcons, 'app'>), ic.art); return <i key={ic.key} style={{ WebkitMaskImage: m, maskImage: m, backgroundImage: iconPaint(o.value, ic.art) ?? undefined, ...iconVars }} />; })}
                </span>
                {o.label}
              </Choice>
            ))}
          </div>
      </Group>

      <Group title="Активный пункт" spot={SPOTS.sidebar}>
          <div className="nav-demo">
            {NAV.map((o) => (
              <button key={o.value} type="button" className={cx('nav-demo-item', `nd-${o.value}`, s.navActive === o.value && 'active')} onClick={() => set('surfaces', 'navActive', o.value)}
                style={{ '--p': navT.primary, '--pf': navT.pf, '--fg': p.foreground, '--bg': p.background, '--ac': p.accent, '--st': navT.pick ?? p.stroke, '--a': navT.a, '--b': navT.b, '--card': p.card,
                  '--inv': navT.pick ?? p.foreground, '--inv-fg': navT.pick ? navT.pf : p.background, '--r': `${s.navRadius}px`, '--o': `${s.navOpacity}%` } as React.CSSProperties}>
                <span className="nd-pill"><i />{o.label}</span>
              </button>
            ))}
          </div>
        {s.navActive === 'liquid' && (
          <>
            <NoRefractionNote />
            <Slider label="Скругление пункта" hint="Пункт меню высотой 32px: от 16px - круг или капсула. Преломление берёт силу и кромку из «Жидкого стекла» карточек, только слабее, а сглаживание и радужность - те же"
              value={s.navRadius} min={0} max={16} unit="px" onChange={(v) => set('surfaces', 'navRadius', v)} />
            <Slider label="Непрозрачность пункта" hint="Насколько плотно пункт залит цветом акцента. 0 - чистое стекло: остаются только блики и тонкая кромка"
              value={s.navOpacity} min={0} max={100} unit="%" onChange={(v) => set('surfaces', 'navOpacity', v)} />
          </>
        )}
        <ColorPick hint="Авто - цвета самого стиля. У «Рамки» - цвет рамки, у «Инверсии» - заливка" value={s.navColor} custom={s.navCustom}
          onChange={(v) => set('surfaces', 'navColor', v)} onCustom={(v) => set('surfaces', 'navCustom', v)} />
      </Group>

      <Group title="Разделы в настройках" spot={SPOTS.settingsNav} hint="Меню слева на странице настроек: «Подключение», «Основные», «Интерфейс»">
        {s.navActive === 'app' ? (
          <p className="note">Сейчас как в клиенте: открытый раздел слабо залит цветами кнопки подключения, остальные - приглушённым текстом. Выберите выше любой другой стиль активного пункта, и он появится и здесь.</p>
        ) : (
          <>
            <Segmented<SettingsNav> wrap size="sm" value={s.settingsNav} onChange={(v) => set('surfaces', 'settingsNav', v)} options={[
              { value: 'same', label: 'Как активный пункт' }, { value: 'app', label: 'Как в клиенте' }
            ]} />
            {s.settingsNav === 'same' && (
              <Slider label="Яркость остальных" hint="Текст закрытых разделов. 0 - приглушённый, как в клиенте, 100 - как обычный текст" value={s.settingsNavText} min={0} max={100} unit="%" onChange={(v) => set('surfaces', 'settingsNavText', v)} />
            )}
          </>
        )}
      </Group>
    </>
  );
}

function ButtonsTab() {
  const { config, set } = useCfg();
  const s = config.surfaces;
  const p = config.palette[useEditScheme()];
  const btnT = tones(p, s.buttonsColor, s.buttonsCustom);
  return (
    <Group title="Кнопки" spot={SPOTS.buttons} hint="«Сохранить», «Импортировать» и кнопки в настройках. Красные кнопки вроде «Сбросить» остаются как в клиенте">
      <div className="btn-demo">
        {BUTTONS.map((o) => (
          <button key={o.value} type="button" className={cx('btn-demo-item', s.buttons === o.value && 'active')} onClick={() => set('surfaces', 'buttons', o.value)}>
            <span className={`bd bd-${o.value}`} style={{ '--p': btnT.primary, '--pf': o.value === 'liquid' && s.buttonsOpacity < 45 ? p.foreground : btnT.pf, '--a': btnT.a, '--b': btnT.b, '--card': p.card, '--inv': btnT.pick ?? p.foreground, '--inv-fg': btnT.pick ? btnT.pf : p.background,
              '--fg': p.foreground, '--r': `${s.buttonsRadius}px`, '--o': `${s.buttonsOpacity}%` } as React.CSSProperties}>{o.value === 'app' ? 'Да' : 'Кнопка'}</span>
            {o.value === 'app' && <span className="bd bd-line">Нет</span>}
            <small>{o.label}</small>
          </button>
        ))}
      </div>
      {s.buttons !== 'app' && (
        <Row label="Кнопки в настройках" stack hint="И остальные кнопки с рамкой: в подключениях и правилах. В окнах они всегда спокойнее, чтобы главная кнопка была заметнее">
          <Segmented<PlainButtons> wrap size="sm" value={s.buttonsPlain} onChange={(v) => set('surfaces', 'buttonsPlain', v)} options={[
            { value: 'same', label: 'В том же стиле' }, { value: 'quiet', label: 'Спокойнее' }, { value: 'app', label: 'Как в клиенте' }
          ]} />
        </Row>
      )}
      {s.buttons === 'liquid' && (
        <>
          <NoRefractionNote />
          <Slider label="Скругление кнопок" hint="У всех кнопок с текстом, как у «Капсул». Кнопки высотой 36px: от 18px - капсула. Преломление берёт силу и кромку из «Жидкого стекла» карточек, только слабее, а сглаживание и радужность - те же"
            value={s.buttonsRadius} min={0} max={18} unit="px" onChange={(v) => set('surfaces', 'buttonsRadius', v)} />
          <Slider label="Непрозрачность кнопок" hint="Насколько плотно кнопки залиты цветом акцента. Ниже 45% текст на них - цвета текста темы: сквозь кнопку уже виден фон карточки, а не акцент"
            value={s.buttonsOpacity} min={0} max={100} unit="%" onChange={(v) => set('surfaces', 'buttonsOpacity', v)} />
        </>
      )}
      <ColorPick hint="Авто - акцент палитры, у «Градиента кнопки» - цвета кнопки подключения. Текст на кнопке станет чёрным или белым - что читается лучше" value={s.buttonsColor} custom={s.buttonsCustom}
        onChange={(v) => set('surfaces', 'buttonsColor', v)} onCustom={(v) => set('surfaces', 'buttonsCustom', v)} />
    </Group>
  );
}
