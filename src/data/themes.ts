// Готовые темы - написанные вручную CSS-файлы (лежат в public/themes).
// Их нельзя разобрать на настройки конструктора, поэтому они открываются "как есть",
// а кнопка "Похожая в конструкторе" загружает ближайший пресет.

export interface GalleryTheme {
  id: string;
  name: string;
  file: string;
  author: 'koala-theme';
  description: string;
  mode: 'both' | 'dark';
  features: string[];
  preset: string;
}

export const GALLERY: GalleryTheme[] = [
  {
    id: 'sage-night', name: 'Koala Sage & Night', file: 'themes/koala-sage-night.css', author: 'koala-theme', mode: 'both',
    description: 'Шалфей днём, ночное небо вечером. Кнопка подключения - вращающаяся сфера из 150 частиц, флаг сервера во всю высоту у края карточки.',
    features: ['Сфера из частиц', 'Флаги в край', 'Палитра Sage', 'Зерно на фоне'],
    preset: 'pine'
  },
  {
    id: 'dark-bento', name: 'Koala Dark Bento', file: 'themes/koala-dark-bento.css', author: 'koala-theme', mode: 'dark',
    description: 'Тёмный минимализм: главная пересобрана бенто-плитками, графит, тонкие линии и один барвинковый акцент. Микровзаимодействия на каждое действие.',
    features: ['Бенто-сетка', 'Микровзаимодействия', 'Барвинковый акцент', 'Только тёмная'],
    preset: 'graphite'
  }
];

export const galleryById = (id: string) => GALLERY.find((t) => t.id === id);
