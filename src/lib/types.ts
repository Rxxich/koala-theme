// Схема настроек темы. Из этого объекта генератор (lib/generator.ts) собирает CSS,
// он же сохраняется в localStorage, в ссылку "Поделиться" и в конец экспортированного файла.

export type Scheme = 'light' | 'dark';
/** both - светлая и тёмная палитры; dark/light - одна палитра для обоих режимов клиента */
export type Mode = 'both' | 'dark' | 'light';

export interface Palette {
  background: string;
  foreground: string;
  card: string;
  popover: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  mutedForeground: string;
  accent: string;
  border: string;
  stroke: string;
  destructive: string;
  success: string;
  warning: string;
  powerOnStart: string;
  powerOnEnd: string;
  powerOnStroke: string;
  powerOffStart: string;
  powerOffEnd: string;
  powerOffStroke: string;
}
export type PaletteKey = keyof Palette;

export interface GradientStop { color: string; pos: number }
/** Пятно света: центр в % окна, size - ширина, height - высота (нет - как ширина), тоже в % */
export interface MeshBlob { color: string; x: number; y: number; size: number; height?: number }

/** app - как в клиенте (цвет обёртки и карта не трогаются), palette - цвет "Фон" из палитры */
export type BgKind = 'app' | 'palette' | 'solid' | 'linear' | 'radial' | 'conic' | 'mesh' | 'image';
export type BgPattern = 'none' | 'dots' | 'grid' | 'cross' | 'waves' | 'circles' | 'topo' | 'stars' | 'diagonal' | 'hex' | 'halftone' | 'rays';
export type BgAnimation = 'none' | 'flow' | 'pan';

export interface Background {
  kind: BgKind;
  color: string;
  angle: number;
  stops: GradientStop[];
  radialShape: 'circle' | 'ellipse';
  radialX: number;
  radialY: number;
  blobs: MeshBlob[];
  imageUrl: string;
  imageFit: 'cover' | 'contain' | 'repeat';
  imageX: number;
  imageY: number;
  imageBlur: number;
  imageDim: number;
  imageOpacity: number;
  /** Размывать фон (градиент или картинку) на всех страницах, кроме главной */
  blurPages: boolean;
  blurPagesAmount: number;
  animation: BgAnimation;
  animSpeed: number;
  noise: number;
  pattern: BgPattern;
  patternOpacity: number;
  patternScale: number;
  /** Узор растворяется к краям окна */
  patternFade: boolean;
  vignette: number;
}

export interface MapSettings {
  show: boolean;
  opacity: number;
  grayscale: number;
  hue: number;
  brightness: number;
  tintPrimary: boolean;
  blurPages: boolean;
}

/** 'cards' - боковая панель повторяет фон карточек */
export type SidebarStyle = 'app' | 'cards' | 'glass' | 'solid' | 'transparent' | 'outline';
/** Набор иконок бокового меню: как в клиенте или свой - линией, линией с тоном внутри, плотной заливкой (sidebarIconArt.ts) */
export type SidebarIcons = 'app' | 'line' | 'tone' | 'solid' | 'gradient' | 'color';
export type CardFill = 'glass' | 'solid' | 'transparent';
export type NavActive = 'app' | 'fill' | 'gradient' | 'bar' | 'glow' | 'solid' | 'capsule' | 'liquid' | 'outline' | 'dot' | 'beam' | 'tile';
export type SelectedStyle = 'app' | 'tint' | 'gradient' | 'glow' | 'outline' | 'power' | 'aurora' | 'spotlight' | 'solid' | 'bar' | 'halo' | 'neutral';
export type HoverStyle = 'app' | 'lift' | 'glow' | 'scale' | 'border' | 'none';
export type SelectedHover = 'none' | 'brighten' | 'lift' | 'glow' | 'scale';
/** Цвет стиля в «Поверхностях»: 'auto' - свои цвета стиля (обычно акцент палитры), 'power' - цвет кнопки подключения */
export type StyleColor = 'auto' | 'primary' | 'power' | 'foreground' | 'custom';
/** Карточка, на которую щёлкнули, пока профиль переключается ('app' - тускнеет и чуть сжимается) */
export type ProfileSwitch = 'app' | 'pulse' | 'shimmer' | 'none';
/** Меню разделов на странице настроек: как активный пункт боковой панели или как в клиенте */
export type SettingsNav = 'same' | 'app';
/** Кнопки с рамкой (настройки, подключения, правила): как залитые, спокойнее их или как в клиенте */
export type PlainButtons = 'same' | 'quiet' | 'app';
export type ButtonStyle = 'app' | 'solid' | 'soft' | 'outline' | 'pill' | 'power' | 'liquid' | 'glass' | 'glow' | 'ring' | 'invert';
/** Подложка под картинкой группы прокси ('app' - без подложки, как в клиенте) */
export type IconPlate = 'app' | 'soft' | 'tint' | 'glass' | 'white';
export type IconShape = 'app' | 'squircle' | 'circle' | 'square';
/** Градиент карточек: 'soft' - лёгкий (чуть светлее сверху), остальные - свои точки цвета */
export type CardGradient = 'soft' | 'linear' | 'radial' | 'conic';
/** Заготовки градиента карточек (lib/defaults.ts, CARD_GRADIENTS) */
export type CardGradientPreset = 'lighter' | 'deep' | 'accent' | 'corner' | 'halo' | 'floor' | 'duo' | 'slant';

/** Сглаживание жидкого стекла (lib/generator.ts, liquidUri) */
export type LiquidSmooth = 'off' | 'soft' | 'exact';
/** Профиль изгиба жидкого стекла (lib/generator.ts, foldMap) */
export type LiquidProfile = 'smooth' | 'fold';
/** Отражение кромки жидкого стекла: нет, то что вокруг карточки (слой стекла больше неё), то что на ней (текст, значки), то что под ней */
export type ReflectMode = 'off' | 'outside' | 'content' | 'surface';
/** Вид стекла карточек: обычное, жидкое, жидкое light */
export type GlassKind = 'glass' | 'liquid' | 'light';
/** Непрозрачность, размытие и насыщенность, которые запоминаются для каждого вида стекла. opacity < 0 - не запомнены */
export interface GlassTone { opacity: number; blur: number; saturate: number }

export interface Surfaces {
  /** false - карточки как в клиенте, правила фона/стекла/рамок не генерируются */
  custom: boolean;
  /** Фон карточек и плиток (при custom) */
  fill: CardFill;
  /** Шероховатость стекла: зерно поверх полупрозрачных поверхностей, % */
  grain: number;
  /** Жидкое стекло: фон под стеклом преломляется у краёв (SVG-фильтр в backdrop-filter). Только при fill: 'glass' */
  liquid: boolean;
  /** Насколько далеко сдвигается фон у самого края, px */
  liquidStrength: number;
  /** Ширина полосы у края, где фон изгибается, px */
  liquidEdge: number;
  /** Профиль изгиба: 'smooth' - плавный, без складки; 'fold' - крутой скос, полоса у края сжата и перевёрнута */
  liquidProfile: LiquidProfile;
  /** Размытие полосы складки у кромки, px. Только при liquidProfile: 'fold', 0 - резкая */
  liquidFoldBlur: number;
  /** Сглаживание преломления: 'soft' - размытие на полпикселя, 'exact' - несколько выборок фона на пиксель */
  liquidSmooth: LiquidSmooth;
  /** Радужность у кромки: красный канал сдвигается сильнее, синий слабее, %. 0 - выключена */
  liquidRainbow: number;
  /** Линза: фон под всей карточкой увеличен, %. 100 - в 1.5 раза, 0 - выключена */
  liquidLens: number;
  /** Отражение кромки: что отражает край стекла - то, что рядом снаружи, что на карточке или что под ней */
  liquidReflect: ReflectMode;
  /** Сила отражения, %: 50 - как есть, больше - ярче */
  liquidReflectShine: number;
  /** Ширина полосы отражения у края, px */
  liquidReflectWidth: number;
  /** Жидкое стекло light: кромка светится тем, что лежит под стеклом в глубине, стекло матовое. Только при liquid */
  liquidLight: boolean;
  /** Ширина светящейся кромки light, px */
  liquidRim: number;
  /** Откуда кромка берёт свет: на сколько px ближе к середине */
  liquidReach: number;
  /** Яркость свечения кромки, %: 100 - как фон под стеклом */
  liquidShine: number;
  /** Кромка светится на любом фоне светлой рамкой. false - только там, где в глубине под стеклом ярче, чем у края */
  liquidRimAlways: boolean;
  /** Свет кромки - размытый фон рядом, а не его сдвинутая копия: мягче и легче при прокрутке */
  liquidLightDiffuse: boolean;
  /** Мягкий светлый ободок по краю стекла light */
  liquidGlow: boolean;
  /** Световая рамка жидкого стекла, %: сверху и снизу кромка светлая, по бокам тёмная. 0 - обычная рамка */
  liquidEdgeLight: number;
  /** Свои непрозрачность, размытие и насыщенность у каждого вида стекла: при переключении вида возвращаются */
  glassMemory: Record<GlassKind, GlassTone>;
  opacity: number;
  blur: number;
  saturate: number;
  borderWidth: number;
  borderOpacity: number;
  radius: number;
  gradient: boolean;
  gradientKind: CardGradient;
  /** Угол линейного и конического градиента, ° */
  gradientAngle: number;
  /** Центр радиального и конического градиента, % */
  gradientX: number;
  gradientY: number;
  /** Точки цвета - для каждой схемы свои: цвета обычно берутся из её палитры */
  gradientStops: Record<Scheme, GradientStop[]>;
  /** Заготовка, от которой берутся точки: они пересчитываются от палитры при каждой её смене. '' - свои точки gradientStops */
  gradientPreset: CardGradientPreset | '';
  highlight: boolean;
  /** Блик по нижней кромке - вместе с верхним в одной переменной --kt-highlight */
  highlightBottom: boolean;
  /** Цвет рамки карточек (при custom). 'auto' - цвет рамок палитры */
  borderColor: StyleColor;
  borderCustom: string;
  sidebar: SidebarStyle;
  sidebarIcons: SidebarIcons;
  navActive: NavActive;
  /** Скругление активного пункта в стиле «Жидкое стекло», px */
  navRadius: number;
  /** Плотность заливки акцентом у активного пункта «Жидкое стекло», % */
  navOpacity: number;
  navColor: StyleColor;
  navCustom: string;
  settingsNav: SettingsNav;
  /** Яркость неактивных разделов настроек: 0 - приглушённый текст клиента, 100 - обычный */
  settingsNavText: number;
  selected: SelectedStyle;
  selectedHover: SelectedHover;
  selectedColor: StyleColor;
  selectedCustom: string;
  hover: HoverStyle;
  /** Наведение на группы прокси и кнопку выбора сервера на главной */
  groupHover: HoverStyle;
  /** Цвет наведения: подсветка, свечение и рамка у серверов и групп */
  hoverColor: StyleColor;
  hoverCustom: string;
  /** Текущий профиль на странице «Профили» - те же стили, что у выбранного сервера */
  profileSelected: SelectedStyle;
  profileSelectedHover: SelectedHover;
  /** Наведение на остальные профили */
  profileHover: HoverStyle;
  profileSwitch: ProfileSwitch;
  profileColor: StyleColor;
  profileCustom: string;
  iconPlate: IconPlate;
  /** Цвет цветных подложек иконок - «Акцент» и «Цвет кнопки» */
  iconColor: StyleColor;
  iconCustom: string;
  iconShape: IconShape;
  /** Отступ картинки от края подложки, px */
  iconPad: number;
  /** Иконка группы чуть увеличивается и наклоняется при наведении */
  iconHover: boolean;
  buttons: ButtonStyle;
  buttonsPlain: PlainButtons;
  /** Скругление кнопок в стиле «Жидкое стекло», px */
  buttonsRadius: number;
  /** Плотность заливки акцентом у кнопок «Жидкое стекло», % */
  buttonsOpacity: number;
  buttonsColor: StyleColor;
  buttonsCustom: string;
}

export type ShadowPreset = 'app' | 'none' | 'soft' | 'layered' | 'floating' | 'glow' | 'ambient' | 'crisp' | 'deep' | 'duo';
export interface Shadows {
  preset: ShadowPreset;
  intensity: number;
  color: 'auto' | 'primary' | 'power' | 'custom';
  customColor: string;
  /** Направление света: 90° - тень вниз, 0° - вправо */
  angle: number;
  distance: number;
  blur: number;
  spread: number;
  hover: number;
  cards: boolean;
  popups: boolean;
  buttons: boolean;
  /** Кнопка подключения на главной */
  power: boolean;
}

export type PowerStyle = 'app' | 'minimal' | 'ring' | 'glass' | 'eclipse' | 'aura' | 'pearl' | 'waves' | 'sphere' | 'globe' | 'caustic' | 'toggle'
  | 'rocket' | 'beer' | 'koala' | 'vinyl' | 'lock' | 'blackhole' | 'lava' | 'radar' | 'daynight';
/** Пейзаж тумблера «День и ночь» */
export type DayScene = 'hills' | 'clouds' | 'city' | 'sea';
/** «Пиво»: кружка с ручкой или высокий бокал и что в него налито. power - цветом кнопки */
/** Ракета: нарисованная заново или прежняя, которая летит наискосок */
export type RocketLook = 'new' | 'classic';
export type BeerGlass = 'mug' | 'glass';
export type BeerKind = 'light' | 'dark' | 'cherry' | 'power';
export type PowerShape = 'circle' | 'squircle' | 'square';
/** Цвет рамки круга: 'app' - цвета рамки кнопки из палитры, 'gradient' - градиентом цветов кнопки */
export type PowerRing = 'app' | 'gradient' | 'primary' | 'foreground' | 'custom';
export type PowerVolume = 'none' | 'convex';
export type ToggleLook = 'classic' | 'glass' | 'orb' | 'filament';
/** Цвет ленты «Шара света»: природная призма, цвета кнопки подключения, акцент или свой */
export type OrbColor = 'prism' | 'power' | 'primary' | 'custom';
/**
 * Вид имени провайдера: как в карточке профиля (app - только перенос), приподнятые буквы, матовое стекло, прозрачное
 * стекло с бликами по кромке, стекло плиток по форме букв (pane, «Стекло»)
 */
export type NameLook = 'app' | 'raised' | 'frost' | 'glass' | 'pane';
/** Заливка букв «Стекла»: как у плиток или цветом букв */
export type NameGlassFill = 'tiles' | 'color';
export type PowerFill = 'app' | 'radial' | 'linear' | 'conic' | 'solid' | 'none';
export type PowerHover = 'app' | 'scale' | 'lift' | 'glow' | 'none';
export type PowerIdle = 'none' | 'float' | 'breathe';
export type PowerIcon = 'app' | 'foreground' | 'primary' | 'power' | 'custom' | 'hide';

export interface Power {
  style: PowerStyle;
  size: number;
  animate: boolean;
  speed: number;
  sphereDot: number;
  /* Подсветка позади кнопки - работает с любым стилем */
  /** false - рядом с кнопкой нет света: ни подсветки позади, ни собственного свечения стиля */
  glowAround: boolean;
  glow: number;
  glowSize: number;
  glowBlur: number;
  glowColor: 'power' | 'primary' | 'custom';
  glowCustom: string;
  glowOff: boolean;
  glowPulse: boolean;
  /* Форма и заливка круга */
  shape: PowerShape;
  /** Скругление углов у сквиркла и квадрата, % от высоты */
  corner: number;
  /** Ширина кнопки, % (круг шире 100% становится капсулой) */
  stretch: number;
  fill: PowerFill;
  fillOpacity: number;
  /** Направление линейной и конической заливки, °; у радиальной - откуда падает свет */
  fillAngle: number;
  ringWidth: number;
  ringColor: PowerRing;
  ringCustom: string;
  /** Второе кольцо снаружи: толщина (0 - нет) и зазор до круга, px */
  outerRing: number;
  outerGap: number;
  volume: PowerVolume;
  /** Тень под кнопкой, % */
  drop: number;
  /** Стиль «Стекло»: сила отсвета сверху, % (0 - без него) */
  glassShine: number;
  /* Тумблеры */
  toggleLook: ToggleLook;
  /** Тумблер стоит вертикально: «подключено» - вверху */
  toggleVertical: boolean;
  toggleIcon: boolean;
  /** Тумблер «Стекло»: ручка светится цветом кнопки */
  toggleGlow: boolean;
  /** Тумблер «Стекло»: сила свечения вокруг ручки, % */
  knobGlow: number;
  /** Тумблер «Стекло»: светлое пятно внутри ручки и блик сверху, %. 0 - ровный цвет */
  knobShine: number;
  /** Тумблер «Стекло»: диаметр ручки, px */
  knobSize: number;
  /** Тумблер «Стекло»: непрозрачность ручки, % */
  knobOpacity: number;
  /** «Шар света»: сила затемнения внутри шара, %. 0 - шар прозрачный */
  orbBg: number;
  orbColor: OrbColor;
  orbCustom: string;
  /** Тумблер «Шар света»: световой след за ручкой при подключении, %. 0 - без следа */
  orbTrail: number;
  dayScene: DayScene;
  /** «День и ночь»: днём - подключено (иначе наоборот) */
  dayOn: boolean;
  rocketLook: RocketLook;
  beerGlass: BeerGlass;
  beerKind: BeerKind;
  /* Имя провайдера над кнопкой вместо «Отключено» / «Подключено» */
  providerName: boolean;
  nameLook: NameLook;
  /** Размер имени, px */
  nameSize: number;
  /** Цвет букв: белый или свой */
  nameColor: 'white' | 'custom';
  nameCustom: string;
  /** «Стекло»: заливка и размытие фона как у плиток или свои */
  nameGlassFill: NameGlassFill;
  /** «Стекло» с заливкой цветом букв: её непрозрачность, % */
  nameGlassTint: number;
  /** «Стекло» с заливкой цветом букв: размытие фона под буквами, px */
  nameGlassBlur: number;
  /** «Стекло»: яркость кромки, %. 100 - как световая рамка плиток на полную силу */
  nameGlassRim: number;
  /* Поведение */
  hover: PowerHover;
  idle: PowerIdle;
  icon: PowerIcon;
  iconCustom: string;
  iconSize: number;
}

export type Easing = 'app' | 'smooth' | 'spring' | 'snappy';
export type Entrance = 'none' | 'fade' | 'rise' | 'scale' | 'blur' | 'slide' | 'pop';
export type ClickEffect = 'none' | 'ripple' | 'wave' | 'glow' | 'shine' | 'echo' | 'double' | 'fill' | 'orbit';
export interface Motion {
  speed: number;
  easing: Easing;
  entrance: Entrance;
  stagger: number;
  press: boolean;
  pressScale: number;
  popups: 'app' | 'spring' | 'fade' | 'goo' | 'none';
  reduce: boolean;
  /* Эффект при нажатии */
  click: ClickEffect;
  clickColor: 'primary' | 'power' | 'foreground' | 'custom';
  clickCustom: string;
  clickDuration: number;
  clickSize: number;
  clickOpacity: number;
  clickProxies: boolean;
  clickGroups: boolean;
  clickProfiles: boolean;
  clickButtons: boolean;
  clickNav: boolean;
}

export type TextShadow = 'none' | 'soft' | 'glow';
/**
 * Где тень текста: заголовки, подписка на главной и её цифры (numbers), таймер подключения, скорость, названия
 * серверов, пинг, группы, пункты меню, подписи, кнопки или весь текст
 */
export type TextShadowTarget = 'titles' | 'subscription' | 'numbers' | 'timer' | 'speed' | 'servers' | 'ping' | 'groups' | 'menu' | 'muted' | 'buttons' | 'all';
/** Одна тень текста: свой вид и свои места. Место может быть только у одной тени */
export interface TextShadowLayer {
  style: TextShadow;
  targets: TextShadowTarget[];
  color: 'auto' | 'primary' | 'power' | 'custom';
  custom: string;
  blur: number;
  distance: number;
  angle: number;
  opacity: number;
}
export interface Fonts {
  imports: string[];
  ui: string;
  heading: string;
  mono: string;
  scale: number;
  weight: number;
  headingWeight: number;
  letterSpacing: number;
  tabular: boolean;
  uppercaseTitles: boolean;
  smoothing: boolean;
  /** Шрифт twemoji для текстов в карточках без класса flag-emoji (описание сервера) */
  flagFix: boolean;
  /** Тени текста, до трёх (TEXT_SHADOW_MAX). Всегда хотя бы одна, выключенная - style: 'none' */
  textShadows: TextShadowLayer[];
}

/** aura - размытое пятно цветов флага у края карточки, edge - флаг в край карточки, растворяется к тексту */
export type FlagStyle = 'app' | 'hide' | 'aura' | 'edge' | 'badge' | 'round';
export interface Flags {
  style: FlagStyle;
  /** «Отсвет»: убрать маленький флаг из названия */
  hideInline: boolean;
  /** Значок и круг: сторона, px; «Отсвет» и «В край»: ширина флага, px */
  size: number;
  opacity: number;
  /** «Отсвет»: размытие, px */
  blur: number;
  /** Затемнение флага, % */
  dim: number;
  side: 'right' | 'left';
  selectedBoost: boolean;
  grayscale: boolean;
}

export interface Extras {
  scrollbar: 'app' | 'thin' | 'accent' | 'hidden';
  selection: boolean;
  tooltip: 'app' | 'card' | 'accent' | 'glass';
  title: 'app' | 'accent';
  focusRing: boolean;
  statusColor: boolean;
  /** Скрыть в меню профиля пункты «Редактировать информацию», «файл», «правила» и «Открыть файл» */
  noProfileEdit: boolean;
  customCss: string;
}

export type Particles = 'none' | 'snow' | 'stars' | 'fireflies' | 'dust' | 'bubbles' | 'rain';
export type PingGlow = 'none' | 'bar' | 'dot' | 'tint';
export interface Fun {
  /** Подсветка карточки сервера по задержке: зелёная, жёлтая, красная */
  ping: PingGlow;
  /** Точка пинга - вместо цифр задержки на кнопке проверки, а не в углу карточки */
  pingDotInPlace: boolean;
  /** Диаметр точки пинга, px */
  pingDotSize: number;
  /** Спрятать цифры пинга (видны при наведении на кнопку проверки) */
  pingHide: boolean;
  /** Цифры пинга не появляются и при наведении */
  pingHideHover: boolean;
  /** Фон окна откликается на подключение (на главной) */
  reactive: boolean;
  reactiveStrength: number;
  /** Бегущая градиентная рамка у выбранного сервера */
  runningBorder: boolean;
  particles: Particles;
  particlesOver: boolean;
  particlesDensity: number;
  particlesSpeed: number;
  particlesOpacity: number;
  particlesColor: 'auto' | 'primary' | 'power' | 'custom';
  particlesCustom: string;
}

export type DividerStyle = 'app' | 'hidden' | 'solid' | 'fade' | 'gradient' | 'dashed' | 'dotted';
export type DividerEffect = 'none' | 'glow';
export interface Divider {
  style: DividerStyle;
  color: 'auto' | 'primary' | 'power' | 'custom';
  custom: string;
  /** Непрозрачность цвета, % */
  opacity: number;
  /** Толщина, px */
  size: number;
  /** Длина от обычной, % */
  length: number;
  effect: DividerEffect;
}
/** Разделительные полосы: горизонтальные (настройки, правила, логи, окна) и вертикальные на главной */
export interface Dividers {
  h: Divider;
  v: Divider;
}

export interface ThemeConfig {
  version: 1;
  name: string;
  author: string;
  description: string;
  mode: Mode;
  palette: Record<Scheme, Palette>;
  background: Record<Scheme, Background>;
  map: MapSettings;
  surfaces: Surfaces;
  dividers: Dividers;
  shadows: Shadows;
  power: Power;
  motion: Motion;
  fonts: Fonts;
  flags: Flags;
  extras: Extras;
  fun: Fun;
}

/** Рекурсивно-частичный тип - для пресетов, которые меняют только часть настроек */
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };
