// Галерея: готовые темы (CSS-файлы) и шаблоны конструктора.

import { useMemo } from 'react';
import { Eye, Download, Wand2, Sparkles } from 'lucide-react';
import { useStore } from '../state/store';
import { GALLERY, type GalleryTheme } from '../data/themes';
import { PRESETS } from '../data/presets';
import { downloadText, fetchTheme } from '../lib/share';
import { Button, cx } from './ui';

/** Снимок темы на макете клиента (public/gallery, снимает npm run shots). Под курсором - страница прокси */
function Shot({ id, scheme }: { id: string; scheme: 'light' | 'dark' }) {
  return (
    <span className="shot" style={{ '--next': `url("gallery/${id}-${scheme}-proxies.webp")` } as React.CSSProperties}>
      <img src={`gallery/${id}-${scheme}-home.webp`} alt="" width={400} height={320} loading="lazy" />
    </span>
  );
}

function GalleryCard({ t }: { t: GalleryTheme }) {
  const viewing = useStore((s) => s.viewing);
  const dark = useStore((s) => s.dark);
  const set = useStore((s) => s.set);
  const replace = useStore((s) => s.replace);
  const notify = useStore((s) => s.notify);
  const download = async () => {
    try {
      downloadText(t.file.split('/').pop()!, await fetchTheme(t.file));
    } catch { notify('Не удалось скачать файл'); }
  };
  const preset = PRESETS.find((p) => p.id === t.preset);
  return (
    <article className={cx('gcard', viewing === t.id && 'active')}>
      <button type="button" className="gcard-thumbs" onClick={() => set({ viewing: t.id, tab: 'gallery' })} title="Смотреть в окне клиента">
        <Shot id={t.id} scheme={dark || t.mode === 'dark' ? 'dark' : 'light'} />
      </button>
      <div className="gcard-body">
        <div className="gcard-title">
          <h3>{t.name}</h3>
          <span className="badge">{t.mode === 'dark' ? 'Тёмная' : 'Светлая + тёмная'}</span>
        </div>
        <p>{t.description}</p>
        <div className="feature-chips">{t.features.map((f) => <span key={f}>{f}</span>)}</div>
        <div className="btn-row">
          <Button size="sm" variant={viewing === t.id ? 'primary' : 'soft'} icon={<Eye size={14} />} onClick={() => set({ viewing: viewing === t.id ? null : t.id })}>{viewing === t.id ? 'Открыта' : 'Смотреть'}</Button>
          <Button size="sm" variant="soft" icon={<Download size={14} />} onClick={download}>Скачать</Button>
          {preset && <Button size="sm" variant="ghost" icon={<Wand2 size={14} />} title={`Открыть в конструкторе пресет «${preset.name}» - похожий по цветам и настроению`}
            onClick={() => { replace(preset.build(), `Открыт пресет «${preset.name}». Ctrl+Z - вернуть свою тему`); set({ tab: 'editor', section: 'palette' }); }}>В конструктор</Button>}
        </div>
      </div>
    </article>
  );
}

export function Gallery() {
  const replace = useStore((s) => s.replace);
  const set = useStore((s) => s.set);
  const dark = useStore((s) => s.dark);
  const built = useMemo(() => PRESETS.map((p) => ({ p, cfg: p.build() })), []);

  return (
    <div className="gallery">
      <header className="panel-head">
        <h2>Галерея</h2>
        <p>Нажмите на тему, чтобы открыть её в окне клиента. Наведите курсор - покажется страница прокси.</p>
      </header>

      <h3 className="gallery-sub"><Wand2 size={14} />Шаблоны конструктора</h3>
      <p className="note">Поменяйте что угодно и скачайте как свою тему.</p>
      <div className="preset-grid">
        {built.map(({ p, cfg }) => {
          const scheme = cfg.mode === 'light' ? 'light' : cfg.mode === 'dark' ? 'dark' : dark ? 'dark' : 'light';
          return (
            <button key={p.id} type="button" className="pcard" onClick={() => { replace(cfg, `Открыт шаблон «${p.name}». Ctrl+Z - вернуть свою тему`); set({ tab: 'editor', section: 'palette' }); }}>
              <Shot id={p.id} scheme={scheme} />
              <span className="pcard-name">{p.name}</span>
              <span className="pcard-desc">{p.description}</span>
              <span className="feature-chips">{p.tags.map((tg) => <span key={tg}>{tg}</span>)}</span>
            </button>
          );
        })}
      </div>

      <h3 className="gallery-sub"><Sparkles size={14} />Готовые темы</h3>
      <p className="note">Написаны вручную и открываются в окне клиента как есть, их настройки в конструкторе не меняются.</p>
      <div className="gallery-list">{GALLERY.map((t) => <GalleryCard key={t.id} t={t} />)}</div>
    </div>
  );
}
