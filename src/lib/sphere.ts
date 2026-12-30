// Глобус кнопки подключения из анимированного SVG.
//
// В CSS нельзя провести линии между точками, которые вращаются в 3D, поэтому вращение посчитано
// заранее: для каждого кадра - проекция шара на плоскость, а SMIL плавно перетекает между кадрами
// (у всех кадров одинаковая структура пути, и браузер интерполирует координаты). Картинка служит
// маской (mask-image), цвет даёт фон элемента - так сфера берёт цвета кнопки из палитры и меняет
// их по состоянию без отдельных картинок. SMIL в SVG-картинках работает без скриптов, CSP клиента
// разрешает data:-картинки (img-src * data:).

type V3 = [number, number, number];
interface Pt { x: number; y: number; z: number }

const C0 = 128;
const RAD = 112;
const TILT = 0.36;
/** Кадров на оборот: шаг 18°, на глаз движение по кругу гладкое (отклонение от дуги - меньше пикселя) */
const FRAMES = 20;

const n = (v: number) => String(Math.round(v));
const f1 = (v: number) => String(Math.round(v * 10) / 10);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Поворот вокруг вертикальной оси на угол a, наклон к зрителю, проекция (с лёгкой перспективой) */
function rot(p: V3, a: number, persp: boolean): Pt {
  const [x0, y0, z0] = p;
  const x1 = x0 * Math.cos(a) + z0 * Math.sin(a), z1 = -x0 * Math.sin(a) + z0 * Math.cos(a);
  const y2 = y0 * Math.cos(TILT) - z1 * Math.sin(TILT), z2 = y0 * Math.sin(TILT) + z1 * Math.cos(TILT);
  const k = persp ? 4 / (4 - z2) : 1;
  return { x: C0 + x1 * RAD * k, y: C0 - y2 * RAD * k, z: z2 };
}

const angles = (animated: boolean) => animated ? Array.from({ length: FRAMES + 1 }, (_, i) => (i / FRAMES) * Math.PI * 2) : [0];
const loop = (dur: number) => `dur='${dur}s' repeatCount='indefinite'`;

/** Яркий узел: ореол дышит, по кадрам меняются положение и прозрачность (за шаром узел гаснет).
 *  В неподвижном кадре ореол тоже замирает: любая SMIL-анимация заставляет браузер перерисовывать кнопку каждый кадр */
function hub(p: V3, i: number, as: number[], dur: number, persp: boolean): string {
  const pos = as.map((a) => rot(p, a, persp));
  const op = (q: Pt) => f1(clamp((q.z + 0.05) * 1.8));
  if (pos.length === 1) return `<g fill='#fff' transform='translate(${n(pos[0].x)} ${n(pos[0].y)})' opacity='${op(pos[0])}'><circle r='8' opacity='.3'/><circle r='3.4'/></g>`;
  const halo = `<circle r='8' opacity='.3'><animate attributeName='r' values='6;11;6' dur='${f1(2.2 + i * 0.37)}s' repeatCount='indefinite'/></circle><circle r='3.4'/>`;
  return `<g fill='#fff'><animateTransform attributeName='transform' type='translate' ${loop(dur)} values='${pos.map((q) => `${n(q.x)} ${n(q.y)}`).join(';')}'/>`
    + `<animate attributeName='opacity' ${loop(dur)} values='${pos.map(op).join(';')}'/>${halo}</g>`;
}

function globeSvg(animated: boolean, dur: number): string {
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const as = angles(animated);
  let front = '', back = '';
  // Параллели при вращении не двигаются - это неподвижные эллипсы: ближняя дуга яркая, дальняя тусклая
  for (const deg of [-60, -30, 0, 30, 60]) {
    const phi = (deg * Math.PI) / 180, r = Math.cos(phi);
    const cy = C0 - RAD * Math.sin(phi) * ct, rx = RAD * r, ry = RAD * r * st;
    const c = (-Math.sin(phi) * st) / (r * ct);
    const P = (t: number) => `${f1(C0 + rx * Math.cos(t))} ${f1(cy + ry * Math.sin(t))}`;
    const full = `M${f1(C0 - rx)} ${f1(cy)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0`;
    if (c <= -1) { front += full; continue; }
    if (c >= 1) { back += full; continue; }
    const t1 = Math.asin(c), t2 = Math.PI - t1, large = t2 - t1 > Math.PI ? 1 : 0;
    front += `M${P(t1)}A${f1(rx)} ${f1(ry)} 0 ${large} 1 ${P(t2)}`;
    back += `M${P(t2)}A${f1(rx)} ${f1(ry)} 0 ${1 - large} 1 ${P(t1 + Math.PI * 2)}`;
  }
  // Меридианы - большие круги через полюса. Проекция большого круга - эллипс с большой полуосью R,
  // поэтому каждый меридиан - круг, сжатый по одной оси и повёрнутый. Ближняя половина эллипса -
  // со стороны y > 0 в сжатых координатах, её вырезает clipPath
  let meridians = '';
  for (let m = 0; m < 6; m++) {
    const lam = (m * Math.PI) / 6;
    let prev = 0;
    const rotV: string[] = [], scaleV: string[] = [];
    as.forEach((a, i) => {
      const nx0 = Math.sin(lam), nz0 = -Math.cos(lam);
      const nx = nx0 * Math.cos(a) + nz0 * Math.sin(a), nz1 = -nx0 * Math.sin(a) + nz0 * Math.cos(a);
      const ny = -nz1 * st, nz = nz1 * ct;
      const L = Math.hypot(nx, ny) || 1;
      const ux = ny / L, uy = -nx / L;
      const wx = ny * 0 - nz * uy, wy = nz * ux - nx * 0;
      let ang = (Math.atan2(-uy, ux) * 180) / Math.PI;
      if (i > 0) { while (ang - prev > 180) ang -= 360; while (ang - prev < -180) ang += 360; }
      prev = ang;
      // Знак z у второй оси всегда отрицательный, поэтому ближняя половина - при обратном знаке сжатия
      const k = -(wx * uy - wy * ux);
      rotV.push(f1(ang));
      scaleV.push(`1 ${Math.round(k * 1000) / 1000}`);
    });
    // Толщина без масштаба (иначе сжатый круг истончается) - в пикселях экрана, поэтому тоньше параллелей
    const ring = `<circle r='112' vector-effect='non-scaling-stroke' stroke-width='.8' clip-path='url(#f)' stroke-opacity='.75'/><circle r='112' vector-effect='non-scaling-stroke' stroke-width='.8' clip-path='url(#b)' stroke-opacity='.2'/>`;
    meridians += rotV.length > 1
      ? `<g><animateTransform attributeName='transform' type='rotate' ${loop(dur)} values='${rotV.join(';')}'/><g><animateTransform attributeName='transform' type='scale' ${loop(dur)} values='${scaleV.join(';')}'/>${ring}</g></g>`
      : `<g transform='rotate(${rotV[0]})'><g transform='scale(${scaleV[0]})'>${ring}</g></g>`;
  }
  const cities: V3[] = [[0.35, 0.55, 0.76], [-0.6, 0.2, 0.77], [0.8, -0.3, -0.52], [-0.2, -0.5, -0.84], [0.1, 0.9, -0.42]].map((p) => {
    const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l] as V3;
  });
  return `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256' viewBox='0 0 256 256' fill='none' stroke='#fff' stroke-width='1.5'>`
    + `<defs><clipPath id='f'><rect x='-130' y='0' width='260' height='130'/></clipPath><clipPath id='b'><rect x='-130' y='-130' width='260' height='130'/></clipPath></defs>`
    + `<circle cx='128' cy='128' r='112' stroke-opacity='.55'/>`
    + `<path d='${back}' stroke-opacity='.2'/><path d='${front}' stroke-opacity='.7'/>`
    + `<g transform='translate(128 128)'>${meridians}</g>`
    + `<g stroke='none'>${cities.map((p, i) => hub(p, i, as, dur, false)).join('')}</g>`
    + `</svg>`;
}

const cache = new Map<string, string>();

/** Картинка глобуса для mask-image. animated=false - неподвижный первый кадр (для выключенной кнопки) */
export function sphereImage(animated: boolean, dur: number): string {
  const key = `${animated}:${dur}`;
  let v = cache.get(key);
  if (!v) {
    v = `url("data:image/svg+xml,${globeSvg(animated, dur).replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
    cache.set(key, v);
  }
  return v;
}
