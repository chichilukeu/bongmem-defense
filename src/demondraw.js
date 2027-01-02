// 마계 규칙을 전투 화면에 그린다. scene 은 땅과 캐릭터 사이에, over 는 그 위에 덮인다.
import { Z } from './px.js';
import { K, foggy } from './demon.js';
import { HMOOD } from './demonlook.js';
import { LANES, TOTAL, along, cx, cy } from './field.js';
const { sin, cos, PI, floor, min, max, abs, round } = Math, BLOOD = [1, .16, .2];
/** 1막: 종이 걸린 자리(걸이의 위 가운데). 화면 위의 표시와 겹치지 않는 벽 */
const BELL = { gate: [273, 14], yard: [226, 24], room: [656, 16] };
/** 4막: 안개가 끼는 자리들. 길의 두 구간을 따라 */
const banks = S => S.banks ||= K.fog.flatMap(([a, b]) => { const g = LANES[0].gate, W = TOTAL - g, n = max(2, round((b - a) * W / 40)); return Array.from({ length: n }, (_, i) => along(g + W * (a + (b - a) * (i + .5) / n)).slice(0, 2)); });
/** 안개: 넓은 자락이 천천히 흘러가며 피었다 스러진다. up 0 발밑에 깔리는 것, 1 위를 덮는 옅은 것 */
const mist = (D, S, r, up) => { const g = D.g, F = D.v.F, t = D.t; banks(S).forEach(([x, y], i) => { const T = t / 12 + i * .37 + up * .5, p = T % 1, a = sin(p * PI) ** .7 * r, dx = (p - .5) * (i % 2 ? -52 : 52), dy = (up ? -8 : 8) + sin(t * .4 + i) * 2, A = up ? .085 : .14; g.spr(up ? 'fx' : 'decal', F.hfog[(i * 2 + up + floor(T)) % 3], (x + dx) / Z, (y + dy) / Z, { a: a * A, f: (i + up) % 2, p: -1 }); }); };
/** 안개 속의 적은 살짝만 비친다: 드나들 때 부드럽게 바뀐다 */
export const mistA = (S, m, dt = 1 / 60) => { m.fg = (m.fg || 0) + ((foggy(S, m) ? 1 : 0) - (m.fg || 0)) * min(1, dt * 5); return 1 - .55 * m.fg; };
/** 땅에 깔리는 것 */
export function scene(D, S, dt) {
  const g = D.g, v = D.v, t = D.t, F = v.F; S.redv = max(0, min(1, (S.redv || 0) + (S.red ? dt : -dt) * 1.2)); const r = S.redv, base = HMOOD[S.ch].amb.slice(1).match(/../g).map(h => parseInt(h, 16) / 255), dark = [1, .86, .88]; g.u.amb.value.set(...base.map((c, i) => c * (1 - r) + c * dark[i] * r));
  if (S.ch === 0) { // 종: 울리기 1초 전부터 흔들리기 시작한다
    const [X, Y] = BELL[S.map] || BELL.gate, x = X / Z, y = Y / Z, on = S.bell > 0, soon = S.red && S.mobs.length && S.bellT < 1 ? 1 - S.bellT : 0, k = on ? 2.4 * min(1, S.bell * 1.5) : soon * 1.7; g.spr('main', F.hbell[2 + max(-2, min(2, round(sin(t * 15) * k)))], x, y, { z: 1 }); if (r > 0) g.light(x, y + 24, 34, [1, .8, .4], (.35 + (on ? .5 : 0) + soon * .3) * r);
    if (on) { for (let i = 0; i < 2; i++) { const p = (t * 1.9 + i * .5) % 1; g.spr('fx', F.hring[min(2, floor(p * 3))], x, y + 25, { a: 1 - p * p }); } }
  }
  if (S.ch === 1 && r > 0) { const done = new Set(); for (const a of S.units) for (const b of S.units) { if (a === b || abs(a.c - b.c) + abs(a.r - b.r) !== 1) continue; for (const u of [a, b]) if (!done.has(u)) { done.add(u); D.tile(u.c, u.r, [1, .12, .3], .3 * r + .07 * sin(t * 6), 2); D.frame(u.c, u.r, [1, .4, .55], .95 * r, 2, 1); } if (a.c < b.c || a.r < b.r) (S.eyes ||= []).push([(cx(a.c) + cx(b.c)) / 2, min(cy(a.r), cy(b.r)) - 58]); } }
  for (const p of S.sprouts || []) { const k = p.t / K.sprout, i = k < .1 ? 0 : k < .22 ? 1 : k < .4 ? 2 : k < .66 ? 3 : (t * .7 + p.X * .013) % 1 > .92 ? 5 : 4; g.spr('main', F.rsprout[i], (p.X + (k > .82 ? round(sin(t * 46)) * Z : 0)) / Z, (p.Y + 4) / Z, { z: p.Y / Z }); g.light(p.X / Z, p.Y / Z - 8, 14 + k * 14, [1, .2, .25], .5 + k * .5); }
  if (S.ch === 3) mist(D, S, S.mistv = min(1, (S.mistv || 0) + dt * 1.2), 0); // 안개는 늘 껴 있다. 판이 열릴 때만 부드럽게 나타난다
  for (const b of S.falls || []) { const x = b.X / Z, y = b.Y / Z, k = min(1, b.t / K.warn), hot = b.on ? max(0, 1 - (b.t - K.warn) / .85) : 1; g.spr('decal', F.hwarn[min(3, floor(k * 4))], x, y, { a: hot }); g.light(x, y, 52, [1, .42, .1], (.3 + k * .7) * hot);
    const u = (b.t - K.warn + .5) / .5; if (u > 0 && !b.on) { const h = 1 - u; for (let i = 9; i > 0; i--) { const q = i * 11, w = i < 4 ? 3 : i < 7 ? 2 : 1; g.rect('fx', x + h * 150 + q * .72 + sin(i * 9 + t * 40) * 3, y - 10 - h * 200 - q * .96 + cos(i * 7 + t * 34) * 3, w / Z * 1.5, w / Z * 1.5, i < 4 ? [1, .85, .4] : [1, .5, .16], 1 - i / 11); } g.spr('fx', F.hlava[0], x + h * 150, y - h * 200); g.light(x + h * 150, y - h * 200, 60, [1, .55, .16], .9); } }
}
/** 위에 덮이는 것 */
export function over(D, S, dt) {
  const g = D.g, t = D.t, F = D.v.F, r = S.redv || 0; if (r > 0) g.wash([.5, .02, .1], .13 * r); if (S.ch === 3) mist(D, S, S.mistv || 0, 1);
  for (const [x, y] of S.eyes || []) { const q = (t * .34 + x * .01) % 1; g.spr('fx', F.heye[q < .9 ? 0 : q < .925 || q > .975 ? 1 : 2], x / Z, (y + round(sin(t * 2.2 + x) * 1.2) * Z) / Z, { a: r }); g.light(x / Z, y / Z, 22, [1, .3, .4], .3 * r); } S.eyes = [];
  for (const m of S.mobs) if (m.X > -60) { if (m.big === 2 && (m.woke || m.ghost)) { const x = m.X / Z, z = m.sky > 0 ? m.z : 0, y = m.Y / Z - z; g.light(x, y - 30, 96, BLOOD, .75 + sin(t * 5) * .12); g.spr('main', F.hflame[floor(t * 9) % 6], x, y + 3, { z: m.Y / Z - .5, a: m.ghost ? .75 : .95 }); for (let i = 0; i < 10; i++) { const u = (t * .6 + i / 10) % 1, a = i * 2.4, q = u < .5 ? 2 : 1; g.rect('fx', x + cos(a) * (40 - u * 14), y - 10 - u * 96 + sin(a) * 8, q, q, u < .4 ? [1, .72, .34] : [.95, .24, .2], 1 - u); } } else if (r > 0) g.light(m.X / Z, m.Y / Z - 6, m.big ? 30 : 15, BLOOD, .5 * r); if (m.mend > 0) g.light(m.X / Z, m.Y / Z - m.top / Z * .4, m.big === 2 ? 46 : 32, [.3, 1, .45], (.5 + .15 * sin(t * 6)) * m.mend); if (m.nurse) nursing(g, F, m, t); }
  for (const u of S.units) for (let i = 0; i < (u.moon || 0); i++) g.spr('fx', F.mshard[0], (u.X - 18 + i * 36) / Z, (u.Y - 30 + round(sin(t * 3 + i * 2) * 1.4) * Z) / Z);
}
/** 우두머리에게 가는 길: 새끼 벌은 꿀방울을 안고, 봉신은 금빛에 끌려간다 */
const nursing = (g, F, m, t) => { const q = m.nurse, x = m.X / Z, y = m.Y / Z - m.top / Z * .5, X = q.X / Z, Y = q.Y / Z - q.top / Z * .4, bee = m.id === 'ilbeol', c = bee ? [1, .76, .2] : [1, .86, .42]; if (bee) g.spr('fx', F['f.glob'][0], x, y + 16); const n = Math.max(2, floor(Math.hypot(X - x, Y - y) / 16)); for (let i = 1; i < n; i++) { const u = (i + t * 2.6 % 1) / n; if (u < 1) g.rect('fx', x + (X - x) * u, y + (Y - y) * u - sin(u * PI) * 10, 2, 2, c, .85 * (1 - abs(u - .5))); } g.light(x, y, 20, c, .5); };
