// 마계의 화면 조각: 달 모양 표시, 막마다의 규칙 이름과 그림, 알림, 시작 창
import { Px, C } from './px.js';
import { pic, BFC } from './uikit.js';
import { bossSet } from './art/mobs.js';
import { ART } from './art/pack.js';
import { awaken } from './demonlook.js';
import { INK } from './art/frame.js';
import { K } from './demon.js';
const { hypot, floor, round, min, max, sin } = Math;
/** 막마다의 규칙: 이름, 붉은 달 알림에 적는 말, 창에 적는 말. ever 붉은 달이 아니어도 늘 걸려 있는 규칙(알림에는 규칙 이름을 적지 않는다) */
export const RULE = [
  { n: '쉬는 시간 종', w: '종이 울리면 적이 뛴다', t: `종이 ${K.ring}초마다 울린다. 울리는 ${K.run}초 동안 모든 적이 뛰어온다.` },
  { n: '커닝 금지', w: '붙어 선 봉멤은 느려진다', t: `감독관의 눈이 뜬다. 상하좌우로 붙어 선 봉멤은 둘 다 공격 속도가 ${round((1 - K.close) * 100)}% 느려진다.` },
  { n: '붉은 싹', w: '쓰러진 적이 다시 돋아난다', t: `쓰러진 적의 자리에 싹이 돋는다. 고봉의 염소가 먹지 않으면 ${K.sprout}초 뒤에 체력 ${K.back * 100}%로 살아난다.` },
  { n: '도깨비 안개', ever: 1, w: '적이 더 촘촘히 몰려온다', t: `안개 속의 적은 그 안에 선 봉멤과 고봉만 때릴 수 있다.<br>안개 속에서 1초마다 정예는 체력을 ${K.rest[1] * 100}%, 우두머리는 ${K.rest[2] * 100}% 회복한다.` },
  { n: '불비', w: '길에 용암이 떨어진다', t: `달아오른 길에 용암이 떨어진다. 2×2칸에 걸치면 적은 체력 ${K.burnE * 100}%(정예·우두머리 ${K.burnB * 100}%)를, 봉멤은 ${K.burnU * 100}%를 잃고 ${K.stun}초 동안 기절한다.` },
];
const ink = '#1b0a18', rim = P => { const { w, h } = P, E = P.c.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (E[y * w + x] >>> 24) continue; const n = (a, b) => a >= 0 && b >= 0 && a < w && b < h && E[b * w + a] >>> 24; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) P.c[y * w + x] = C(ink); } return P; };
/** 달이 차오르는 여섯 걸음: 가는 초승달에서 보름달까지. 마지막 걸음에 붉은 달이 된다 */
const LIT = [.14, .32, .52, .74, .92, 1], HUE = [['#8a5a6a', '#c98f86', '#f0c8a4', '#fff0d0'], ['#8a5a6a', '#c98f86', '#f0c8a4', '#fff0d0'], ['#8a5262', '#cc8a7e', '#f4c098', '#ffecc8'], ['#8a4658', '#d07a6c', '#f6ae84', '#ffe0b4'], ['#86384a', '#cc5c52', '#f28c68', '#ffc896'], ['#7d1220', '#b81f2c', '#e23c38', '#ff7a52']], OFF = ['#3b2a4c', '#4c385f', '#5d4872', '#6f5a86'];
/** 달 26×26. k 걸음(0~5), off 는 아직 오지 않은 달 */
export const moonPx = (k, off = 0) => {
  const w = 26, P = new Px(w, w, 13, 13), R = 10.2, T = off ? OFF : HUE[k], put = (x, y, c) => { P.c[y * w + x] = C(c); };
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const dx = x + .5 - 13, dy = y + .5 - 13, r = hypot(dx, dy); if (r > R) continue; if (dx < Math.sqrt(R * R - dy * dy) * (1 - 2 * LIT[k]) && k < 5) { put(x, y, off ? '#241832' : '#4a2a4a'); continue; } const l = (-dx * .55 - dy * .85) / R + (R - r) * .05; put(x, y, T[l > .55 ? 3 : l > -.1 ? 2 : l > -.62 ? 1 : 0]); }
  if (k > 2) for (const [x, y, v, q] of [[9, 8, 2, 1], [8, 9, 3, 1], [9, 10, 2, 1], [15, 13, 3, 0], [15, 14, 4, 0], [16, 15, 3, 0], [10, 17, 3, 0], [11, 18, 2, 0], [17, 8, 2, 1]]) for (let i = 0; i < v; i++) { const p = y * w + x + i; if (P.c[p] !== C(off ? '#241832' : '#4a2a4a')) P.c[p] = C(T[q]); }
  return rim(P);
};
export const moon = (k, off = 0, c = '') => pic(`hm${k}${off}`, () => moonPx(k, off), 'hmn ' + c);
/** 큰 붉은 달: 달 조각과 같은 색. 지름 n 점, off 는 아직 열리지 않은 달 */
const HOLE = [[-.42, -.24, .2], [.14, -.55, .12], [.38, .12, .21], [-.2, .44, .15], [.62, -.3, .085], [-.68, .26, .08], [.04, -.06, .07], [.28, .64, .1], [-.1, -.76, .06], [.7, .22, .06], [-.5, .58, .06]], BIG = ['#3f0a1e', '#64102a', '#94182e', '#c42836', '#e6443c', '#fb7050', '#ffa878', '#ffd0a0'], DIM = ['#1c0f22', '#2a1830', '#392340', '#4a3052', '#5b3f64', '#6e5078', '#84648e', '#9c7ca4'];
const bigPx = (n, off) => {
  const w = n + 4, c = w / 2, P = new Px(w, w, c, c), R = n / 2, T = off ? DIM : BIG, V = new Int8Array(w * w).fill(-1), sea = (x, y) => sin(x * 3.1 + 1.2 + sin(y * 2.3) * 1.1) * .5 + sin(y * 3.7 - .6 + sin(x * 2.9) * .9) * .5;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = (x + .5 - c) / R, Y = (y + .5 - c) / R, r = hypot(X, Y); if (r > 1) continue; const z = Math.sqrt(1 - r * r), l = -X * .5 - Y * .58 + z * .52; let t = l > .93 ? 6 : l > .72 ? 5 : l > .4 ? 4 : l > .06 ? 3 : l > -.22 ? 2 : l > -.48 ? 1 : 0; if (r > 1 - 1.6 / R && l > .42) t = 7; else if (sea(X, Y) > .3 && t > 1) t--; for (const [a, b, q] of HOLE) { const dx = X - a, dy = (Y - b) * 1.06, d = hypot(dx, dy) / q, e = (dx * .62 + dy * .72) / (q * d + 1e-6), i = 1 - 1.5 / (q * R); if (d < i) t = max(0, t - (e < -.25 && d > .5 ? 2 : 1)); else if (d < 1) t = e > .15 ? min(6, t + 1) : max(0, t - 1); } V[y * w + x] = t; }
  for (let q = 0; q < 2; q++) { const o = V.slice(); for (let y = 1; y < w - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; if (o[p] < 0) continue; const N = [o[p - 1], o[p + 1], o[p - w], o[p + w]].filter(v => v >= 0); if (N.length > 2 && !N.includes(o[p])) V[p] = N.sort((a, b) => a - b)[1]; } } // 홀로 튄 점을 고른다
  for (let i = 0; i < V.length; i++) if (V[i] >= 0) P.c[i] = C(T[V[i]]); return rim(P);
};
export const bigMoon = (n = 100, off = 0) => pic(`hbm${n}${off}`, () => bigPx(n, off), 'hbm');
/** 지금 웨이브의 달: 여섯 웨이브에 걸쳐 차오른다 */
export const phase = w => w < 1 ? 0 : (w - 1) % K.moon;
/** 그림이 있는 데까지만 자른다 */
const trim = P => { const { w, h, c } = P; let a = w, b = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c[y * w + x] >>> 24) { a = min(a, x); x1 = max(x1, x); b = min(b, y); y1 = max(y1, y); } const o = new Px(x1 - a + 1, y1 - b + 1); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.c[y * o.w + x] = c[(y + b) * w + x + a]; return o; };
/** 달 조각: 1 표시 옆의 작은 것, 2 단추에 놓는 것 */
export const shard = (z = 1, c = '') => pic('hsd' + z, () => trim(ART[z > 1 ? 'hl17' : 'hl18']), 'cn0 hsh ' + c);
/** 마계 그림 한 칸(assets/hell.png) 48×48 */
const cell = (n, c = '') => `<i class="hli ${c}" style="--x:${n % 8};--y:${n >> 3}"></i>`;
/** 막마다의 규칙 그림과 달 조각 그림 */
export const ruleIco = i => cell(i), shardIco = () => cell(5);

/** 마계의 창: 까맣게 탄 나무 테에 붉은 금이 번진다. 여느 창(board)과 같은 두께, 같은 못 자리 */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export function hboard(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), H = h - 4, N = 10, box = (X, Y, a, b, q) => { x.fillStyle = q; x.fillRect(X, Y, a, b); }, r4 = (X, Y, a, b, q, cut = [3, 1, 1]) => { x.fillStyle = q; for (let j = 0; j < b; j++) { const n = cut[min(j, b - 1 - j)] || 0; x.fillRect(X + n, Y + j, a - n * 2, 1); } };
  const L = '#5c2740', M = '#3b1630', D = '#200a1c', G = '#2a0f24'; x.globalAlpha = .45; r4(0, 4, w, H, '#0c0410'); x.globalAlpha = 1; r4(0, 0, w, H, INK); r4(1, 1, w - 2, H - 2, M, [2, 1]); box(3, 1, w - 6, 1, '#8a3a50'); box(2, 2, w - 4, 1, L); box(1, 3, 1, H - 6, L); box(w - 2, 3, 1, H - 6, D); box(2, H - 3, w - 4, 1, D); box(3, H - 2, w - 6, 1, D);
  for (let i = 0, p = 14; p < w - 26; i++, p += 19 + i * 13 % 17) { const n = 7 + i * 7 % 12; box(p, 4 + i % 3, n, 1, G); box(w - p - n, H - 5 - i % 3, n, 1, G); } for (let i = 0, p = 16; p < H - 26; i++, p += 17 + i * 11 % 15) { const n = 6 + i * 5 % 11; box(4 + i % 3, p, 1, n, G); box(w - 5 - i % 3, H - p - n, 1, n, G); }
  let sd = 11; const R = () => { sd = sd * 16807 % 2147483647; return sd / 2147483647; }, crack = (X, Y, dx, dy, n) => { for (let i = 0; i < n; i++) { const e = i / n; box(X, Y, 1, 1, e < .35 ? '#ffb45e' : e < .7 ? '#f2582c' : '#a81e28'); if (i % 3 === 1 && e < .8) box(X + (dy ? 1 : 0), Y + (dx ? 1 : 0), 1, 1, '#7d1220'); X += dx; Y += dy; if (R() < .45) { if (dx) Y += R() < .5 ? -1 : 1; else X += R() < .5 ? -1 : 1; } if (dx) Y = Y < N ? max(3, min(N - 2, Y)) : max(H - N + 1, min(H - 4, Y)); else X = X < N ? max(3, min(N - 2, X)) : max(w - N + 1, min(w - 4, X)); } };
  for (const [q, s] of [[.18, 1], [.7, -1], [.9, 1]]) { crack(round(w * q), 5, s, 0, 34); crack(round(w * (1 - q)), H - 6, -s, 0, 30); } for (const q of [.25, .62]) { crack(5, round(H * q), 0, 1, 28); crack(w - 6, round(H * (1 - q)), 0, -1, 28); }
  for (const [X, Y] of [[4, 4], [w - 8, 4], [4, H - 8], [w - 8, H - 8]]) { r4(X - 1, Y - 1, 6, 6, INK, [1]); box(X, Y, 4, 4, '#c8282f'); box(X, Y, 3, 1, '#ff9a6a'); box(X, Y, 1, 3, '#ff9a6a'); box(X + 1, Y + 3, 3, 1, '#6a0f1e'); }
  r4(N, N, w - N * 2, H - N * 2, INK, [1]); const T = ['#4a1328', '#3b1026', '#2e0e22', '#260c1e'], X0 = N + 1, Y0 = N + 1, W = w - N * 2 - 2, B = H - N * 2 - 2; // 달빛이 위에서 번지는 안쪽
  for (let j = 0; j < B; j++) for (let i = 0; i < W; i++) { const d = hypot((i - W / 2) / (W * .62), (j + 14) / (B * .72)) * 3.1, k = floor(d + BAY[(j & 3) * 4 + (i & 3)] - .5); box(X0 + i, Y0 + j, 1, 1, T[max(0, min(3, k))]); } box(X0, Y0, W, 1, '#1a0714'); return c;
}
/** 각성한 우두머리의 얼굴 */
export const wokeFace = (id, q = 'u', w = 58, h = 50) => pic('hw' + id, () => { const P = awaken(id, bossSet(id).go[0]), W = P.w; let x0 = W, y0 = P.h, x1 = 0, y1 = 0; for (let i = 0; i < P.c.length; i++) if (P.c[i]) { const x = i % W, y = i / W | 0; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } const e = document.createElement('canvas'), x = e.getContext('2d'), [X, Y] = BFC[id]; e.width = w; e.height = h; const I = x.createImageData(w, h), A = new Uint32Array(I.data.buffer), ox = x0 + max(0, min(x1 - x0 + 1 - w, X + 1 - (w >> 1))), oy = y0 + max(0, min(y1 - y0 + 1 - h, Y + 1 - (h >> 1))); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) A[j * w + i] = P.c[(oy + j) * W + ox + i]; x.putImageData(I, 0, 0); return e; }, 'wkf', '', q);
/** 붉은 달이 뜨는 웨이브마다 무엇이 오는가. k 는 막의 몇째 스테이지인가 */
export const CAL = k => [[K.moon, '정예'], [K.gw, '우두머리<br>그림자'], [18, k === 2 ? '각성<br>우두머리' : '정예 셋']];
/** 우두머리 각성: 새 기술 */
export const WAKE = { imugi: ['용의 승천', '하늘로 올라 잠깐 비행 적이 된다.'], yohan: ['긴급 속보', '신문을 붙여 LV.4의 스킬을 봉인한다.'], ilbeol: ['여왕의 꿀', '새끼 벌이 꿀을 날라 체력을 채운다.'], philotos: ['폭주', '바퀴에 번개를 두르고 두 번 달린다.'], bongsin: ['열 봉신 합체', '살아 있는 봉신을 삼켜 체력을 채운다.'] };
