// 성장 화면 아래 판: 제단의 맨 아랫단. 돌 앞면에 밤하늘 창을 파고 그 안에 글과 강화 접시를 놓는다.
// 도트 하나가 화판 하나(2u)라 뒤의 제단(assets/bg/altar.png)과 굵기도 돌 색도 같다.
import { Px, C, rng } from '../px.js';
const { floor, hypot, min, max, round } = Math, K = '#0d1026', BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
export const STEP = [234, 58];
/** 돌 아랫단과 밤하늘 창 */
export function step() {
  const [W, H] = STEP, P = new Px(W, H), R = rng(23), T = 6, put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) P.c[y * W + x] = C(c); };
  const blot = Array.from({ length: 46 }, () => [R() * W, T + R() * (H - T), 4 + R() * 9, 1.4 + R() * 2.4, R() < .55]);
  for (let y = 0; y < T; y++) { const i = round((T - y) * 1.7); for (let x = i; x < W - i; x++) put(x, y, y === 0 ? '#c3cde8' : hypot((x % 61 - 30) / 14, y - 3) < 1.1 ? '#8b9ac4' : '#a3b0d4'); }
  for (let y = T; y < H; y++) for (let x = 0; x < W; x++) {
    if (y === H - 1 || (x === 0 || x === W - 1) && y > T) { put(x, y, K); continue; }
    let c = '#4a5682'; for (const [bx, by, rx, ry, up] of blot) if (hypot((x - bx) / rx, (y - by) / ry) < 1) c = up ? '#5a6a94' : '#403f7c';
    if (y === T) c = '#6c7da2'; else if (y >= H - 4) c = '#2b3058'; else if (x === 1 || x === W - 2) c = '#5a6a94'; put(x, y, c);
  }
  // 이끼
  for (const [x, y] of [[9, 8], [10, 8], [10, 9], [47, 7], [48, 7], [48, 8], [186, 8], [187, 8], [186, 9], [224, 7], [225, 7], [225, 8], [3, 40], [3, 41], [230, 47], [230, 48], [4, 41]]) put(x, y, '#218387');
  const x0 = 6, y0 = 10, x1 = W - 7, y1 = H - 7, cut = (x, y) => min(x - x0, x1 - x) + min(y - y0, y1 - y), S = [[122, 14], [139, 19], [146, 33], [126, 44], [141, 47], [112, 39], [148, 13]];
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const q = cut(x, y), e = min(x - x0, x1 - x, y - y0, y1 - y); if (q < 2) { if (q === 1 && e >= -1) put(x, y, y > H / 2 ? '#6c7da2' : '#20244a'); continue; }
    if (e < 0) { put(x, y, y > y1 || x > x1 ? '#6c7da2' : '#20244a'); continue; }
    if (e === 0 || q === 2) { put(x, y, y < y0 + 6 || x < x0 + 6 ? '#d8a24a' : '#a8742e'); continue; }
    if (e === 1 || q === 3) { put(x, y, '#080a1c'); continue; }
    // 하늘: 위는 짙고 아래로 밝아지며, 은하수가 비스듬히 흐른다
    const v = (y - y0) / (y1 - y0) * 2.2 + max(0, 1 - Math.abs((x - 118) * .34 + (y - 33) * 1.0) / 17) * 1.5, i = min(3, floor(v + bay(x, y) * .8)); put(x, y, ['#0f1230', '#171a42', '#212458', '#2c2f6c'][max(0, i)]);
  }
  for (const [x, y] of S) put(x, y, '#7b8db2');
  for (const [x, y] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) { put(x, y, '#fff2a8'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y + b, '#ffc52e'); }
  return P;
}
/** 강화 접시. can 달빛 금접시, low 식은 돌접시, max 다 키움, re 처음부터(개발자 모드). dn 이면 눌린 모습 */
const DISH = { can: ['#fff6bf', '#ffdc5a', '#ffc52e', '#f2a51e', '#a4560e', '#6b3014'], low: ['#8b98c0', '#5d6894', '#505a86', '#454a78', '#2f3260', '#20244a'], max: ['#d8a24a', '#2c2f6c', '#242758', '#1d2048', '#6b3f14', '#43260e'], re: ['#d9c6ff', '#8f78d8', '#7d64c8', '#6a50b0', '#43307c', '#2c1f56'] };
export function dish(k, dn = 0) {
  const W = 73, H = 36, P = new Px(W, H), [hi, a, b, c, lo, lo2] = DISH[k], D = 4, put = (x, y, v) => { P.c[y * W + x] = C(v); }, top = dn ? 2 : 0, th = dn ? D - 2 : D;
  for (let y = top; y < H; y++) for (let x = 0; x < W; x++) {
    const f = H - 1 - th, u = min(x, W - 1 - x), up = y - top, dw = H - 1 - y, fd = f - y; if (u + min(up, dw) < 3) continue;
    const e = min(u, up, dw); if (e === 0 || u + min(up, dw) === 3) { put(x, y, K); continue; }
    if (fd < 0 || fd < 1 && u < 2 || u + fd < 3) { put(x, y, dw < 2 ? lo2 : lo); continue; }
    if (up === 1 || u === 1 || u + up === 4) { put(x, y, hi); continue; } if (fd === 0) { put(x, y, c); continue; }
    if (k === 'max' ? up === 3 || fd === 2 || u === 3 : 0) { put(x, y, '#8a5c26'); continue; }
    const v = (up - 2) / (f - top - 3) * 2 + bay(x, y) * .9; put(x, y, [a, b, c][min(2, floor(v))]);
  }
  return P;
}
