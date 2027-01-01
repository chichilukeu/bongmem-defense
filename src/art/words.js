// 헤이요가 떨어뜨리는 글자: 금덩이처럼 두께가 있는 글자. 도트 하나의 크기는 전투의 다른 그림과 같다.
// 장면: 떨어지는 모습 → 쿵(번쩍) → 빛이 훑고 지나감 → 그대로 → 금이 감 → 조각조각 부서져 내림
import { Px, C } from '../px.js';
import { glyph } from './fxart.js';
import { hash as H } from './world.js';
const { floor, round, max, min } = Math, OL = C('#1b1024'), DEEP = C('#7a3d12'), SIDE = C('#c47a18'), LOW = C('#f0a020'), FACE = C('#ffc933'), LITE = C('#ffe27a'), TOP = C('#fff6cc'), WHITE = C('#ffffff');
/** 떨어지는 말: 이름 → [글자, 크기]. hi 는 아직 멀쩡한 적에게 인사할 때, cut 은 이 한 방에 쓰러질 때, 나머지는 아무 때나 하나씩 돌아가며 */
export const WORD = { hi: ['ㅎㅇ', 66], cut: ['컷', 82], sg: ['ㅅㄱ', 66], gj: ['ㄲㅈ', 66], end: ['끝', 82], nam: ['男', 70, 'Gal'] };
const DEPTH = 6, PADX = 28, PADT = 6, PADB = 12, G = 13, GAP = 6;
/** 글자의 모양만: 빈 가장자리를 잘라 낸다 */
function shape([s, z, font = 'Sec']) {
  const L = [...s].map(q => { const { w, h, m } = glyph(q, z, font, 3); let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % w, y = i / w | 0; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } return { w, m, x0, x1, y0, y1 }; }), y0 = min(...L.map(g => g.y0)), y1 = max(...L.map(g => g.y1)), W = L.reduce((n, g) => n + g.x1 - g.x0 + 1 + GAP, -GAP) + PADX * 2, K = y1 - y0 + 1 + PADT + PADB + DEPTH, a = new Uint8Array(W * K); let X = PADX;
  for (const g of L) { for (let y = g.y0; y <= g.y1; y++) for (let x = g.x0; x <= g.x1; x++) if (g.m[y * g.w + x]) a[(y - y0 + PADT) * W + x - g.x0 + X] = 1; X += g.x1 - g.x0 + 1 + GAP; }
  for (let i = W * (K - 1) - 1; i >= 0; i--) if (a[i] === 1) { let n = 1; while (n <= DEPTH + 1 && a[i + n * W] !== 1) n++; for (let d = 1; d <= DEPTH && a[i + d * W] !== 1; d++) a[i + d * W] = n <= DEPTH + 1 && d > 1 ? 4 : 2; } // 아래로 두께. 획 사이의 좁은 틈은 어둡게 둔다
  const o = a.slice(); for (let y = 2; y < K - 2; y++) for (let x = 2; x < W - 2; x++) if (!a[y * W + x]) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (i * i + j * j < 6 && a[(y + j) * W + x + i]) o[y * W + x] = 3; return { w: W, h: K, a: o }; }
/** 온전한 글자 한 장. band 는 빛줄기의 자리, flash 는 번쩍일 때, cell 을 주면 금이 간다 */
function solid({ w, h, a }, band = -999, flash = 0, cell = 0) {
  const P = new Px(w, h, w / 2, h - PADB), c = P.c, mid = (h - PADB - DEPTH + PADT) / 2;
  for (let i = w; i < a.length - w; i++) { const b = a[i]; if (!b) continue; const x = i % w, y = i / w | 0; let v = OL;
    if (b === 1) { const up = a[i - w] !== 1, up2 = a[i - 2 * w] !== 1, lf = a[i - 1] !== 1, rt = a[i + 1] !== 1, dn = a[i + w] !== 1, k = x + y * .6 - band; v = up ? TOP : dn ? SIDE : lf || up2 ? LITE : rt ? LOW : y > mid ? LOW : FACE; if (k > 0 && k < 14 && k !== 8 && k !== 9) v = dn ? FACE : WHITE; if (flash) v = dn || rt ? LITE : WHITE; }
    else if (b === 4) v = OL; else if (b === 2) v = flash ? FACE : a[i + w] === 3 || !((x + y) % 7) ? DEEP : SIDE;
    if (cell && b !== 3 && (cell[i + 1] !== cell[i] || cell[i + w] !== cell[i])) v = OL; c[i] = v; }
  return P;
}
/** 부서질 때의 조각: 도트마다 어느 조각인지 */
function cells(w, h, sd) { const n = new Int16Array(w * h), gx = floor(w / G) + 3, U = [], V = []; for (let j = 0; j < floor(h / G) + 3; j++) for (let i = 0; i < gx; i++) { U.push((i - 1 + .15 + H(i, j, sd) * .7) * G); V.push((j - 1 + .15 + H(i, j, sd + 9) * .7) * G); } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = floor(x / G) + 1, Y = floor(y / G) + 1; let l = 1e9; for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const k = j * gx + i, q = (x - U[k]) ** 2 + (y - V[k]) ** 2; if (q < l) { l = q; n[y * w + x] = k; } } } n.U = U; n.V = V; return n; }
/** 조각이 튀어 올랐다가 쏟아져 내린다. 바닥에 닿은 조각은 한 번 튀고 사라진다. t 0~1 */
function broken(S, n, t, sd) {
  const { w, h, c } = S, P = new Px(w, h + 16, S.a0[0], S.a0[1] + 16), base = h - PADB + 2, M = {}; for (let i = 0; i < c.length; i++) if (c[i]) (M[n[i]] ||= []).push(i);
  for (const k in M) { const r = H(+k, 3, sd), q = H(+k, 5, sd), L = M[k]; if (t > .45 && r < (t - .45) * 1.5) continue; let y1 = 0; for (const i of L) y1 = max(y1, i / w | 0); const dx = round((n.U[k] - w / 2) * t * .55 + (q - .5) * 12 * t), fall = round(-26 * t * (.5 + r) + 90 * t * t), dy = min(fall, base - y1 + round(r * 5)); for (const i of L) { const x = i % w + dx, y = (i / w | 0) + dy + 16; if (x >= 0 && x < w && y >= 0 && y < h + 16) P.c[y * w + x] = c[i]; } }
  return P;
}
/** 떨어질 때 위로 끌리는 금빛 줄기 */
function falling(S, sd) { const { w, h, c } = S, P = new Px(w, h + 40, S.a0[0], S.a0[1] + 40); P.c.set(c, 40 * w); for (let x = 0; x < w; x++) { let y = 0; while (y < h && !c[y * w + x]) y++; if (y >= h) continue; const k = floor(x / 3), n = H(k, 1, sd); if (n < .45) continue; const L = floor(8 + n * 30); for (let i = 1; i <= L && y + 40 - i >= 0; i++) if (i < L * .5 || (i + k) % 3) P.c[(y + 40 - i) * w + x] = i < L * .35 ? LITE : i < L * .7 ? FACE : LOW; } return P; }
export const WORDS = () => { const O = {}; let sd = 1; for (const k in WORD) { sd += 7; const W = shape(WORD[k]), n = cells(W.w, W.h, sd), S = solid(W), w = W.w, B = solid(W, -999, 0, n); O['w.' + k] = [solid(W, -999, 1), solid(W, w * .3), solid(W, w * .62), solid(W, w * .94), S, S, S, B, ...[.2, .42, .62, .82].map(t => broken(B, n, t, sd))]; O['w.' + k + '.dn'] = [falling(S, sd)]; } return O; };
