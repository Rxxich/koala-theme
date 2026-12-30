// Снимки тем для галереи: каждая тема надевается на макет клиента, главная и прокси сохраняются в public/gallery.
// Запускать после правок в шаблонах, генераторе или макете, при работающем npm run dev:
//   npm run shots            - все темы
//   npm run shots -- pine    - только указанные
// Нужны Node 22+ и Edge или Chrome (свой путь - в переменной BROWSER).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const only = process.argv.slice(2);
const SITE = process.env.SITE ?? 'http://localhost:5178';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'gallery');
const PORT = 9377;
const browser = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!browser) throw new Error('Не найден Edge или Chrome: укажите путь в переменной BROWSER');
mkdirSync(OUT, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'kt-shots-'));
const proc = spawn(browser, ['--headless=new', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(200);
    target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => undefined);
  }
  if (!target) throw new Error('Браузер не запустился');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const wait = new Map();
  let id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data), w = wait.get(d.id); if (w) { wait.delete(d.id); if (d.error) w.j(new Error(d.error.message)); else w.r(d.result); } };
  const send = (method, params = {}) => new Promise((r, j) => { wait.set(++id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (code) => {
    const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };

  await send('Page.enable');
  // Окно - наименьшее, какое даёт клиент, снимок вдвое меньше: в карточке галереи это двойная плотность
  await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 640, deviceScaleFactor: 0.5, mobile: false });
  await send('Page.navigate', { url: `${SITE}/preview/index.html` });
  await sleep(1500);
  // Скорость в макете случайная: на снимках она одна и та же
  const list = await run(`Math.random = () => 0.62;
    const [{ PRESETS }, { GALLERY }, { generateCSS }] = await Promise.all(['data/presets', 'data/themes', 'lib/generator'].map((f) => import('${SITE}/src/' + f + '.ts')));
    window.SHOTS = {};
    for (const p of PRESETS) { const c = p.build(); c.motion.entrance = 'none'; SHOTS[p.id] = { css: generateCSS(c, { embedConfig: false }), mode: c.mode }; }
    for (const t of GALLERY) SHOTS[t.id] = { css: await (await fetch('${SITE}/' + t.file)).text(), mode: t.mode };
    return Object.entries(SHOTS).map(([id, s]) => [id, s.mode]);`);

  const kept = new Set();
  for (const [theme, mode] of list) {
    for (const scheme of ['dark', 'light']) {
      if (mode !== 'both' && mode !== scheme) continue;
      for (const page of ['home', 'proxies']) {
        const file = `${theme}-${scheme}-${page}.webp`;
        kept.add(file);
        if (only.length && !only.includes(theme)) continue;
        await run(`KT.setDark(${scheme === 'dark'}); KT.setCSS(SHOTS['${theme}'].css); KT.go('${page}'); KT.setPower('off'); KT.setPower('on');`);
        await sleep(900);
        const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 84 });
        writeFileSync(join(OUT, file), Buffer.from(data, 'base64'));
      }
    }
  }
  // Снимки удалённых тем не копим
  for (const f of readdirSync(OUT)) if (f.endsWith('.webp') && !kept.has(f)) rmSync(join(OUT, f));
  console.log(`Готово: ${kept.size} снимков в public/gallery`);
  await send('Browser.close').catch(() => {});
} finally {
  proc.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* профиль ещё занят браузером */ }
}
