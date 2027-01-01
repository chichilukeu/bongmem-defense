// 마계의 그림: 붉은 싹, 감독관의 눈, 종, 안개, 떨어지는 용암, 깨어난 우두머리, 막마다의 빛과 떠다니는 것. 픽셀랩에서 뽑은 것(assets/hell.png)과 여기서 그리는 것 모두 다른 그림과 같은 도트 굵기다.
import { Px, C } from './px.js';
import { BOSS, bossSet } from './art/mobs.js';
import { ART } from './art/pack.js';
const { sin, cos, PI, hypot, floor, min, max, abs, round } = Math;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
/** 8×8 디더링 판: 옅은 데서 짙은 데까지 점이 고르게 늘어난다 */
const BAY8 = Array.from({ length: 64 }, (_, i) => { const x = i & 7, y = i >> 3; let v = 0; for (let b = 0; b < 3; b++) v = v * 4 + ((x ^ y) >> b & 1) * 2 + (y >> b & 1); return (v + .5) / 64; }), ease = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const recolor = (P, f) => { const o = Object.assign(Object.create(Object.getPrototypeOf(P)), P, { c: P.c.slice() }); for (let i = 0; i < o.c.length; i++) if (o.c[i] >>> 24) o.c[i] = (f((o.c[i] | 0xff000000) >>> 0) & 0xffffff | o.c[i] & 0xff000000) >>> 0; return o; };
/** 우두머리마다 각성한 색: 원래 색 → 바꿀 색. top 은 머리(위에서 몇 할까지)에서만 다르게 바꿀 색 */
const WOKE = {
  imugi: { top: [.44, { f2f0fb: '#fff4ec', d5d6ec: '#ecd2d0', bfbddd: '#cfa8ae', a6a4ca: '#a97a8a', '8786ad': '#7d5068', '3d385d': '#3a1c30', '6374a8': '#8a5468', '735476': '#c8282f', a87b9a: '#ff7a4a', '5b3b82': '#7d1220', '86aed2': '#e8a090' }], '04030a': '#0c0208', f2f0fb: '#54243a', d5d6ec: '#46192e', bfbddd: '#381124', a6a4ca: '#2b0c1c', '8786ad': '#200816', '735476': '#a81c28', '5b3b82': '#6a0e1e', a87b9a: '#e8483a', '6374a8': '#5a1020', '3d385d': '#1c0812', '86aed2': '#ffb060', '3fb9c4': '#ff2a1e', fae1cd: '#f4d4c4', d7a7a0: '#b9807e' },
  yohan: { top: [.47, { '917648': '#ff3a1e' }], '050408': '#0c0208', '171b2b': '#260a16', '3f4d6b': '#7a1226', '6a7c8c': '#a81c28', '372f2d': '#1c0812', '585049': '#3a1222', '47131c': '#6a0c16', '86352a': '#d2321e', b85624: '#6a1a22', dd947f: '#b47470', f9c5aa: '#f0cdbe', '917648': '#5c2a1e', f0ece2: '#ffdca0', b5aa9c: '#f0702c', '86a9d8': '#e8483a' },
  ilbeol: { top: [.2, { fbc935: '#ffd04a', e99a2a: '#e08a1e', '682f19': '#7a2e12' }], fbc935: '#e22c2c', e99a2a: '#a0162a', d4e8e8: '#ff9c84', a6cbd1: '#c8443c', '682f19': '#4a1420', '4e1d10': '#340c18', '3c0a03': '#240812', '2c0804': '#14040c', b81c27: '#4a1440', '7c0f25': '#280a24', debc8f: '#6a4c5c', fbe9bb: '#a88494', fbf8d3: '#d8b8c0', ad6837: '#8a1a26' },
  philotos: { '57656e': '#33222a', '9daeb6': '#5e434c', '8999a1': '#4c343d', cbdbe2: '#a07c7e', '707f86': '#3e2932', afbec6: '#77575e', '22262f': '#1a0c13', '16171c': '#12070d', '3a3f45': '#26151d', '62e235': '#ff3a26', '2c8a39': '#b01420', '132d19': '#420812', '010a02': '#1a0306', '000102': '#0a0206', '030507': '#0d0308' },
  bongsin: { f6c4af: '#9a86a2', c99282: '#6a5678', fde2d4: '#c8b4c8', e9988d: '#c23a4a', '6a4e40': '#371226', '483025': '#210a18', '9a6d47': '#5c1c34', af1926: '#e6282a', '6b1222': '#8c0e20', e1cfa8: '#f4d8b4', aa9775: '#b88a70', fdfbf9: '#ff4a2c', eabd5a: '#ffcf52', daa748: '#e8982a', '070201': '#0a0208' },
};
/** 각성: 색을 갈아입히고, 정예의 금빛 테두리처럼 붉은 테두리를 한 줄 두른다 */
export const awaken = (id, P, near = 0) => {
  const o = recolor(P, v => v), w = P.w, h = P.h, c = o.c, T = WOKE[id], M = new Map(), num = s => (parseInt(s.slice(4, 6), 16) << 16 | parseInt(s.slice(2, 4), 16) << 8 | parseInt(s.slice(0, 2), 16)) >>> 0, to = s => C(s) & 0xffffff; for (const k in T) if (k.length === 6) M.set(num(k), to(T[k])); const KS = [...M.keys()], RG = v => [v & 255, v >> 8 & 255, v >> 16 & 255], NR = new Map(), kin = v => { if (!near || M.has(v)) return v; let k = NR.get(v); if (k === undefined) { const [r, g, b] = RG(v); let bd = 1e9; for (const q of KS) { const [R, G, B] = RG(q), d = (R - r) ** 2 * .3 + (G - g) ** 2 * .59 + (B - b) ** 2 * .3; if (d < bd) { bd = d; k = q; } } NR.set(v, k); } return k; }; const U = new Map(Object.entries(T.top?.[1] || {}).map(([k, v]) => [num(k), to(v)]));
  let y0 = h, y1 = 0; for (let i = 0; i < c.length; i++) if (c[i] >>> 24) { const y = i / w | 0; y0 = min(y0, y); y1 = max(y1, y); } const cut = T.top ? y0 + (y1 - y0) * T.top[0] : 0, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && P.c[y * w + x] >>> 24;
  for (let i = 0; i < c.length; i++) { if (!(c[i] >>> 24)) continue; const v = kin(c[i] & 0xffffff), y = i / w | 0, n = (y < cut && U.get(v)) || M.get(v); if (n !== undefined) c[i] = (n | c[i] & 0xff000000) >>> 0; }
  const R = C('#ff3a2a'); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) c[y * w + x] = R;
  return o;
};
/** 각성한 우두머리를 감싸는 붉은 불길 */
export const flame = i => { const w = 184, h = 206, P = new Px(w, h, w / 2, h - 16), pal = ['#5a0a1c', '#a8162a', '#e2362c', '#ff7a3a', '#ffc06a'].map(C), T = i / 6 * 2 * PI, V = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x - w / 2) / 68, Y = (y - (h - 74)) / 68, up = max(0, (h - 74 - y) / (h - 74)); const n = sin(x * .11 + sin(y * .05 + T) * 1.6) * .16 + sin(x * .23 - y * .09 + T * 2) * .09 + sin(x * .047 + T) * .1; const r = hypot(X * (1 + up * .75), Y * (Y < 0 ? .72 : 1.08)) - n * (1 + up * 1.4); V[y * w + x] = 1.04 - r; } const on = new Uint8Array(w * h), Q = []; for (let y = h - 90; y < h; y++) for (let x = w / 2 - 30; x < w / 2 + 30; x++) if (V[y * w + x] > .3 && !on[y * w + x]) { on[y * w + x] = 1; Q.push(y * w + x); } while (Q.length) { const p = Q.pop(); for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && !on[q] && V[q] > .14) { on[q] = 1; Q.push(q); } } for (let k = 0; k < 6; k++) { const o = on.slice(); for (let p = w; p < w * h - w; p++) if (!o[p] && V[p] > 0 && (o[p - 1] || o[p + 1] || o[p - w] || o[p + w])) on[p] = 1; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = V[y * w + x], d = BAY[(y & 3) * 4 + (x & 3)], q = v * 7 - d; if (!on[y * w + x] || q < 0 || v > .62 + d * .1) continue; P.c[y * w + x] = pal[min(4, floor(q))]; } return P; };
/** 부드러운 잡음(안개의 모양) */
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const a = floor(x), b = floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hash(a, b, s) * (1 - p) + hash(a + 1, b, s) * p) * (1 - q) + (hash(a, b + 1, s) * (1 - p) + hash(a + 1, b + 1, s) * p) * q; };
/** 안개 한 자락: 같은 모양을 다섯 겹으로 좁혀 가며 옅게 겹친다. 가장자리는 옅고 가운데로 갈수록 짙다. 겹마다의 색 */
export const FOGC = ['#b9d9cf', '#c4e2d8', '#cfeae0', '#dbf2ea', '#e8faf4'];
/** 다섯 겹을 한 장에: 점마다 어느 겹이 덮는지를 빨강 값에 적는다(겹친 색은 gfx.js 가 셈한다) */
const fog = n => { const P = new Px(176, 72, 88, 36); FOGC.forEach((_, k) => layer(n, k).forEach((v, i) => { if (v) P.c[i] = (P.c[i] | 0xff000000 | 8 << k) >>> 0; })); return P; };
/** n 모양, k 몇째 겹 */
const layer = (n, k) => {
  const w = 176, h = 72, T = .1 + k * .145, on = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x + .5 - w / 2) / (w / 2), Y = (y + .5 - h / 2) / (h / 2), v = 1 - (abs(X) ** 1.9 + abs(Y) ** 1.9) + (noise(x / 30, y / 11, n * 9 + 1) * .7 + noise(x / 13, y / 6, n * 9 + 2) * .3 - .5) * 1.15 * (1 - .35 * k / FOGC.length); if (v > T && hypot(X, Y) < .97) on[y * w + x] = 1; }
  for (let r = 0; r < 3; r++) { const o = on.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) q += o[(y + j) * w + x + i]; on[y * w + x] = q > 4 ? 1 : 0; } } // 톱니와 홀로 튄 점을 고른다
  const S = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) if (on[i] && !S[i]) { const Q = [i], L = []; S[i] = 1; while (Q.length) { const p = Q.pop(); L.push(p); for (const q of [p - 1, p + 1, p - w, p + w]) if (on[q] && !S[q]) { S[q] = 1; Q.push(q); } } if (L.length < 60) for (const p of L) on[p] = 0; }
  return on;
};
/** 불비가 떨어질 자리(2×2칸): 바닥이 가운데부터 달아오른다. i 가 클수록 멀리 번지고 밝다. 둘레에는 선을 긋지 않고 성글게 흩은 점(디더링)으로 어디까지인지만 비친다. 색이 바뀌는 자리도 점을 섞어 층이 지지 않게 한다 */
const warn = i => {
  const w = 132, h = 116, P = new Px(w, h, w / 2, h / 2), [far, hot, rim] = [[.6, .5, .2], [.8, .6, .26], [.98, .76, .32], [1.1, 1, .42]][i], G = ['#8a240c', '#b8380c', '#e0600f', '#f98a20', '#ffb548'].map(C);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (abs((x + .5 - w / 2) / 50) ** 2.6 + abs((y + .5 - h / 2) / 44) ** 2.6) ** (1 / 2.6), a = (1 - ease(.02, far, q)) * hot, b = (q < .96 ? ease(.55, .96, q) : 1 - ease(.96, 1.2, q)) * rim, k = BAY8[(y & 7) * 8 + (x & 7)], m = BAY8[(y + 3 & 7) * 8 + (x + 5 & 7)]; if (max(a * .9, b) > k) P.c[y * w + x] = G[a * .9 >= b ? max(0, min(4, floor(a * 5 - .45 + (m - .5) * 1.1))) : b - k > .2 ? 2 : 1]; } return P;
};
/** 종: 걸이는 그대로 있고 종만 흔들린다(줄마다 옆으로 밀어 기울인다). i 는 -2 … 2 */
const HOOK = 11, bell = i => { const A = ART.hl0, P = new Px(60, 48, 30, 4); for (let y = 0; y < 48; y++) { const s = y > HOOK ? round((y - HOOK) * i * .11) : 0; for (let x = 0; x < 48; x++) { const v = A.c[y * 48 + x]; if (v) P.c[y * 60 + x + 6 + s] = v; } } return P; };
/** 종에서 퍼지는 소리: 양옆의 굽은 선. k 가 클수록 멀리 */
const ringw = k => { const w = 110, h = 64, P = new Px(w, h, w / 2, h / 2), R = 25 + k * 9, a = .62 - k * .04, c = C(['#fff0b0', '#ffd45a', '#d8963a'][k]), K1 = C('#2a1024'); for (const s of [0, PI]) for (let q = -a; q <= a; q += .012) for (const [r, v] of [[R - 1, K1], [R + 2, K1]]) P.c[round(h / 2 + sin(s + q) * r) * w + round(w / 2 + cos(s + q) * r)] = v; for (const s of [0, PI]) for (let q = -a; q <= a; q += .012) for (const r of [R, R + 1]) P.c[round(h / 2 + sin(s + q) * r) * w + round(w / 2 + cos(s + q) * r)] = c; return P; };
/** 그림이 있는 데까지만 잘라 기준점을 다시 잡는다. ax, ay 는 48×48 칸 안의 기준 자리 */
const cell = (k, ax = 24, ay = 24) => { const A = ART['hl' + k], P = new Px(48, 48, ax, ay); P.c.set(A.c); return P; };
export function moonArt(A) {
  A.add('rsprout', [8, 9, 10, 11, 12, 13].map(k => cell(k, 24, 44))); A.add('heye', [14, 15, 16].map(k => cell(k))); A.add('mshard', [cell(18)]); A.add('mshardb', [cell(17)]); A.add('hlava', [cell(4, 16, 33)]); A.add('hbell', [-2, -1, 0, 1, 2].map(bell)); A.add('hring', [0, 1, 2].map(ringw));
  A.add('hfog', [0, 1, 2].map(fog)); A.add('hflame', [0, 1, 2, 3, 4, 5].map(flame)); A.add('hwarn', [0, 1, 2, 3].map(warn));
  for (const id in BOSS) { const S = bossSet(id); for (const k in S) A.add(`h.${id}.${k}`, S[k].map(P => awaken(id, P))); }
}
/** 막마다의 빛과 떠다니는 것 */
export const HMOOD = [
  { air: 'hleaf', amb: '#e6daf6', night: 1, haze: .03, cloud: 0, ray: 0, lo: [.96, .9, 1.06], hi: [1.04, .98, 1] },
  { air: 'mote', amb: '#e2d6f8', night: 1, haze: .03, cloud: 0, ray: 0, lo: [.95, .88, 1.08], hi: [1.03, .98, 1.03], light: [.8, .42, 1.15] },
  { air: 'hpetal', amb: '#f6e2dc', night: 1, haze: .02, cloud: 0, ray: 0, lo: [1, .9, .98], hi: [1.05, .99, .95] },
  { air: 'wisp', amb: '#d2e8e2', night: 1, haze: .04, cloud: 0, ray: 0, lo: [.9, .98, 1.02], hi: [.99, 1.03, .97] },
  { air: 'ash', amb: '#f2dcd4', night: 1, haze: .03, cloud: 0, ray: 0, lo: [1, .92, .96], hi: [1.05, .99, .93] },
];
/** 떠다니는 것. p 하나를 (x,y) 에 그린다 */
export const AIR = {
  hleaf: (g, F, p, x, y) => g.spr('top', F.leaf[floor(p.p * 1.4) % 3], x, y, { c: [1, .42, .46] }),
  hpetal: (g, F, p, x, y) => g.spr('top', F.petal[floor(p.p * 1.4) % 3], x, y, { a: .95, c: [1, .3, .32] }),
  mote: (g, F, p, x, y) => { const a = .35 + .5 * sin(p.p * 1.5); if (a > 0) { g.rect('top', x, y, p.k ? 1 : 2, p.k ? 1 : 2, p.k === 1 ? [1, .5, .85] : [.78, .5, 1], a); if (!p.k) g.light(x, y, 16, [.7, .35, 1], a * .7); } },
  wisp: (g, F, p, x, y) => { const a = .4 + .5 * sin(p.p * 1.3); if (a > 0) { g.rect('top', x, y, p.k ? 1 : 2, p.k ? 1 : 2, p.k ? [.7, 1, .6] : [.85, 1, .7], a); if (!p.k) g.light(x, y, 22, [.45, 1, .4], a * .8); } },
  ash: (g, F, p, x, y) => { if (p.k) g.rect('top', x, y, p.s > 1.1 ? 2 : 1, p.s > 1.1 ? 2 : 1, [.62, .55, .57], .8); else { const a = .5 + .5 * sin(p.p * 3); g.rect('top', x, y, p.s > 1 ? 2 : 1, p.s > 1 ? 2 : 1, [1, .56 + a * .2, .16], .9); if (p.s > 1.1) g.light(x, y, 12, [1, .45, .1], .5 * a); } },
};
/** 위로 떠오르는 것인가 */
export const RISE = { mote: 9, wisp: 6, ash: 0 };
