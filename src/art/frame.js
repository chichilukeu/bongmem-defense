// 화면 틀: 덩어리의 복슬복슬한 털과 금빛 뿔에서 가져온 모양. 크림색 판, 도톰한 단추, 나무 게시판 창. 뿔은 제목에만 쓴다. 모두 전투 도트와 같은 굵기.
import { mix, ramp } from '../px.js';
const { sin, cos, PI, hypot, sqrt, max, min, floor, round } = Math;
export const INK = '#2a1530', CREAM = '#fff5de';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, box = (x, X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
/** 귀를 둥글린 네모. cut 은 위에서부터 깎는 칸 수 */
const round4 = (x, X, Y, w, h, c, cut = [3, 1, 1]) => { x.fillStyle = c; for (let j = 0; j < h; j++) { const n = cut[min(j, h - 1 - j)] || 0; x.fillRect(X + n, Y + j, w - n * 2, 1); } };
/** 크림색 판 24×24, 8칸 9분할. 아래가 두꺼운 카드 한 장 */
export function plate(body = CREAM, lo = '#dfbb8a', hi = '#ffffff', line = INK) { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, line); round4(x, 1, 1, 22, 22, lo, [2, 1]); round4(x, 1, 1, 22, 19, body, [2, 1]); box(x, 3, 1, 18, 1, hi); box(x, 1, 3, 1, 14, hi); box(x, 2, 2, 1, 1, hi); return c; }
/** 단추 24×24, 8칸 9분할. 도톰한 옆면과 왼쪽 위의 반짝임. lo 옆면이 짙은 정도, d 옆면을 얇게 할 칸 수 */
export function slab(col, lo = .28, d = 0) { const [c, x] = mk(24, 24), r = ramp(col); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, mix(r[1], INK, lo), [2, 1]); round4(x, 1, 1, 22, 18 + d, col, [2, 1]); box(x, 3, 1, 18, 1, mix(col, '#ffffff', .62)); box(x, 2, 2, 20, 2, mix(col, '#ffffff', .24)); box(x, 1, 3, 1, 13 + d, mix(col, '#ffffff', .24)); box(x, 2, 17 + d, 20, 2, mix(col, r[1], .6)); box(x, 3, 3, 3, 1, '#ffffff'); box(x, 3, 4, 1, 1, '#ffffff'); return c; }
/** 그림을 끼우는 테 24×24, 8칸 9분할(가운데는 비어 있다). 스티커처럼 크림 테를 두른다 */
export function rim(col = CREAM, lo = '#e3c79a') { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, col, [2, 1]); box(x, 3, 22, 18, 1, lo); box(x, 22, 4, 1, 16, lo); round4(x, 3, 3, 18, 18, INK, [1]); x.globalCompositeOperation = 'destination-out'; round4(x, 4, 4, 16, 16, '#000', [1]); return c; }
/** 그림과 이름을 함께 담는 종이 24×24, 8칸 9분할. 도감의 칸. 테 두께와 귀 모양은 rim 과 같다 */
export function sheet(col = CREAM, lo = '#e3c79a', hi = '#ffffff') { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, col, [2, 1]); box(x, 3, 1, 18, 1, hi); box(x, 1, 3, 1, 17, hi); box(x, 3, 22, 18, 1, lo); box(x, 22, 4, 1, 16, lo); return c; }
/** 빛이 오는 쪽 */
const Lt = (() => { const l = hypot(-.45, -.78, .55); return [-.45 / l, -.78 / l, .55 / l]; })();
/** 나무 테 게시판. 1학년 봉반 교실의 칠판·게시판과 같은 나무에 종이를 붙였다. w×h 도트로 꼭 맞춰 그린다 */
export function board(w, h, body = CREAM) {
  const [c, x] = mk(w, h), H = h - 4, L = '#e0a062', M = '#bd7440', D = '#8f4f2b', G = '#a5623a', N = 10; x.globalAlpha = .34; round4(x, 0, 4, w, H, '#14081c'); x.globalAlpha = 1;
  round4(x, 0, 0, w, H, INK); round4(x, 1, 1, w - 2, H - 2, M, [2, 1]); box(x, 3, 1, w - 6, 1, '#f2c48a'); box(x, 2, 2, w - 4, 1, L); box(x, 1, 3, 1, H - 6, L); box(x, w - 2, 3, 1, H - 6, D); box(x, 2, H - 3, w - 4, 1, D); box(x, 3, H - 2, w - 6, 1, D);
  for (let i = 0, p = 14; p < w - 26; i++, p += 19 + i * 13 % 17) { const n = 7 + i * 7 % 12; box(x, p, 4 + i % 3, n, 1, G); box(x, w - p - n, H - 5 - i % 3, n, 1, G); } // 나뭇결
  for (let i = 0, p = 16; p < H - 26; i++, p += 17 + i * 11 % 15) { const n = 6 + i * 5 % 11; box(x, 4 + i % 3, p, 1, n, G); box(x, w - 5 - i % 3, H - p - n, 1, n, G); }
  for (const [X, Y] of [[4, 4], [w - 8, 4], [4, H - 8], [w - 8, H - 8]]) { round4(x, X - 1, Y - 1, 6, 6, INK, [1]); box(x, X, Y, 4, 4, '#efa42c'); box(x, X, Y, 3, 1, '#ffeb94'); box(x, X, Y, 1, 3, '#ffeb94'); box(x, X + 1, Y + 3, 3, 1, '#b3681f'); } // 놋쇠 못
  round4(x, N, N, w - N * 2, H - N * 2, INK, [1]); round4(x, N + 1, N + 1, w - N * 2 - 2, H - N * 2 - 2, body, [0]); box(x, N + 1, N + 1, w - N * 2 - 2, 2, mix(body, '#c9a878', .55)); box(x, N + 1, N + 1, 1, H - N * 2 - 2, mix(body, '#c9a878', .4)); return c;
}
/** 팀 보관함: 자줏빛 여행 트렁크. 놋쇠 모서리와 잠금쇠가 달렸고, t 도트 높이의 뚜껑에 제목이 놓인다. w×h 도트로 꼭 맞춰 그린다 */
export function trunk(w, h, t = 46) {
  const [c, x] = mk(w, h), H = h - 4, N = 7, A = '#5c3d74', B = '#4a2f5f', G = '#efa42c', Y = '#ffdc78', O = '#a8601c'; x.globalAlpha = .4; round4(x, 0, 4, w, H, '#14081c'); x.globalAlpha = 1;
  round4(x, 0, 0, w, H, INK, [4, 2, 1, 1]); round4(x, 1, 1, w - 2, H - 2, A, [3, 2, 1]); box(x, 4, 1, w - 8, 1, '#8a66a6'); box(x, 1, 4, 1, H - 9, '#75528f'); box(x, 2, H - 3, w - 4, 1, B); box(x, 4, H - 2, w - 8, 1, '#38224a'); box(x, w - 2, 4, 1, H - 8, B);
  for (let i = 24; i < w - 26; i += 6) { box(x, i, 4, 3, 1, '#7d5b98'); box(x, i, H - 5, 3, 1, '#7d5b98'); } for (let j = 24; j < H - 26; j += 6) { box(x, 4, j, 1, 3, '#7d5b98'); box(x, w - 5, j, 1, 3, '#7d5b98'); } // 바늘땀
  round4(x, N, N, w - N * 2, H - N * 2, INK, [2, 1]); round4(x, N + 1, N + 1, w - N * 2 - 2, H - N * 2 - 2, '#2a1836', [1]); // 안쪽 벨벳
  round4(x, N + 1, N + 1, w - N * 2 - 2, t - N - 2, '#402750', [1]); box(x, N + 2, N + 1, w - N * 2 - 4, 1, '#5f4076'); box(x, N + 1, t - 2, w - N * 2 - 2, 1, '#331e42'); box(x, N, t - 1, w - N * 2, 4, INK); box(x, N + 1, t, w - N * 2 - 2, 1, Y); box(x, N + 1, t + 1, w - N * 2 - 2, 1, G); box(x, N + 1, t + 3, w - N * 2 - 2, 2, '#1f1129'); // 뚜껑과 놋쇠 띠
  const cap = (X, Y0, fx, fy) => { const n = 20, on = (i, j) => i >= 0 && j >= 0 && i + j < n && !(i > 6 && j > 6) && (i > 3 || j > 3 - i - (i === 1)) && !(i < 2 && j < 2 && i + j < 2); for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const P = fx > 0 ? X + i : X - i, Q = fy > 0 ? Y0 + j : Y0 - j; if (P < 0 || Q < 0 || P >= w || Q >= H) continue; if (on(i, j)) { const up = fy > 0 ? !on(i, j - 1) : !on(i, j + 1), dn = fy > 0 ? !on(i, j + 1) : !on(i, j - 1); box(x, P, Q, 1, 1, up ? Y : dn ? O : G); } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) box(x, P, Q, 1, 1, INK); } const P = fx > 0 ? X + 3 : X - 4, Q = fy > 0 ? Y0 + 3 : Y0 - 4; box(x, P, Q, 2, 2, '#fff3c0'); box(x, P + 1, Q + 1, 1, 1, O); };
  cap(1, 1, 1, 1); cap(w - 2, 1, -1, 1); cap(1, H - 2, 1, -1); cap(w - 2, H - 2, -1, -1); // 놋쇠 모서리
  const L = (w >> 1) - 13, T = t - 11; round4(x, L, T, 26, 20, INK, [2, 1]); round4(x, L + 1, T + 1, 24, 18, G, [1]); box(x, L + 2, T + 1, 22, 1, Y); box(x, L + 1, T + 2, 1, 14, Y); box(x, L + 2, T + 18, 22, 1, O); box(x, L + 24, T + 2, 1, 16, O); round4(x, L + 9, T + 4, 8, 8, INK, [2, 1]); box(x, L + 12, T + 11, 2, 4, INK); box(x, L + 11, T + 12, 4, 3, INK); for (const X of [L + 4, L + 20]) { box(x, X, T + 9, 2, 2, O); box(x, X, T + 9, 1, 1, '#fff3c0'); } return c; // 잠금쇠
}
/** 트렁크의 서랍 24×24, 8칸 9분할. 채운 서랍은 앞으로 볼록하고, 빈 서랍은 안으로 꺼져 있다 */
export function drawer(k) {
  const [c, x] = mk(24, 24); if (!k) { round4(x, 0, 0, 24, 24, '#1a0e24', [2, 1]); round4(x, 1, 1, 22, 22, '#2b1a39', [1]); box(x, 2, 1, 20, 2, '#20122c'); box(x, 2, 23, 20, 1, '#4d3162'); return c; }
  const [b, hi, lo, rim] = k > 1 ? ['#6f4d8a', '#a57fc0', '#4b3061', '#ffc52e'] : ['#543a69', '#7f5e9a', '#36213f', 0]; round4(x, 0, 0, 24, 24, INK, [2, 1]); if (rim) { round4(x, 1, 1, 22, 22, rim, [1]); box(x, 2, 1, 20, 1, '#fff0a0'); box(x, 2, 22, 20, 1, '#c4741f'); round4(x, 2, 2, 20, 20, INK, [1]); round4(x, 3, 3, 18, 18, b, [0]); box(x, 3, 3, 18, 1, hi); box(x, 3, 19, 18, 2, lo); }
  else { round4(x, 1, 1, 22, 22, b, [1]); box(x, 2, 1, 20, 1, hi); box(x, 1, 2, 1, 18, mix(b, hi, .5)); box(x, 1, 20, 22, 2, lo); box(x, 2, 22, 20, 1, lo); } return c;
}
/** 서랍의 이름표: 놋쇠 틀에 끼운 종이 34×30. on 이 없으면 색이 죽은 빈 이름표 */
export function label(on) { const [c, x] = mk(34, 30), [G, Y, O, P, S] = on ? ['#efa42c', '#ffdc78', '#a8601c', CREAM, '#dcc09a'] : ['#5b4270', '#75598c', '#3f2a50', '#33203f', '#281733']; round4(x, 0, 0, 34, 30, INK, [2, 1]); round4(x, 1, 1, 32, 28, G, [1]); box(x, 2, 1, 30, 1, Y); box(x, 1, 2, 1, 25, Y); box(x, 2, 28, 30, 1, O); box(x, 32, 2, 1, 26, O); box(x, 4, 4, 26, 22, INK); box(x, 5, 5, 24, 20, P); box(x, 5, 5, 24, 2, S); return c; }
/** 창 위에 거는 현수막. 교문의 '봉멤 문화제' 현수막과 같은 천 */
export function banner(w = 168, h = 34) {
  const [c, x] = mk(w, h), R = '#c22b36', S = '#9c1c2c', Q = '#6e1224', B = h - 6; for (const s of [0, 1]) { const X = i => s ? w - 1 - i : i; for (let j = 0; j < B; j++) { const n = floor(5 - abs5(j, B)), Y = j + 5; for (let i = max(0, n); i < 20; i++) box(x, X(i), Y, 1, 1, i === max(0, n) || j === 0 || j === B - 1 ? INK : i > 14 ? Q : S); } }
  box(x, 12, 0, w - 24, B, INK); box(x, 13, 1, w - 26, B - 2, R); box(x, 13, 1, w - 26, 1, '#e8606a'); box(x, 13, B - 3, w - 26, 2, S); for (let i = 16; i < w - 18; i += 4) { box(x, i, 3, 2, 1, '#ffc52e'); box(x, i, B - 5, 2, 1, '#ffc52e'); } return c;
}
const abs5 = (j, B) => Math.abs(j - (B - 1) / 2) / ((B - 1) / 2) * 6;
/** 전투 카드 판: 카드 뒤에 깔리는 판의 바탕(body)과 위쪽 테(edge). 옆으로 되풀이된다. 0 금테 보라 판, 1 나무 선반 */
export const TRAY = [() => {
  const [e, x] = mk(8, 16), [b, y] = mk(32, 32); ['#2a1530', '#ffe9a6', '#f2b43c', '#f2b43c', '#b06a26', '#2a1530', '#7a5692'].forEach((c, j) => box(x, 0, j, 8, 1, c)); box(x, 0, 7, 8, 9, '#4b2f5b');
  box(y, 0, 0, 32, 32, '#3f264c'); for (let i = 0; i < 16; i++) for (const [X, Y] of [[16 + i, i], [16 - i, i], [i, 16 + i], [31 - i, 15 + i]]) box(y, X % 32, Y % 32, 1, 1, '#472c56'); return { edge: e, body: b };
}, () => {
  const roll = s => () => (s = s * 16807 % 2147483647) / 2147483647, [e, x] = mk(96, 16), [b, y] = mk(96, 48), lay = (q, X, Y, w, c) => { for (const d of [0, -96]) box(q, X + d, Y, w, 1, c); }; let r = roll(7);
  [INK, INK, '#f0bd7c', ...Array(5).fill('#c98346'), '#a5632f', '#8a4f28', '#8a4f28', INK, ...Array(4).fill('#3a2016')].forEach((c, j) => box(x, 0, j, 96, 1, c)); for (let i = 0; i < 15; i++) { const X = r() * 96 | 0, Y = 4 + (r() * 4 | 0); lay(x, X, Y, 5 + (r() * 12 | 0), i % 3 ? '#b8753b' : '#db9a5a'); }
  for (const X of [0, 48]) { box(x, X, 2, 1, 9, INK); box(x, X + 1, 2, 1, 7, '#f0bd7c'); box(x, X + 47, 3, 1, 6, '#a5632f'); for (const n of [4, 43]) { box(x, X + n, 5, 2, 2, '#5a3018'); box(x, X + n, 5, 1, 1, '#ffe3b0'); } }
  r = roll(21); for (let k = 0; k < 3; k++) { const Y = k * 16, s = [20, 68, 40][k]; box(y, 0, Y, 96, 16, ['#6a3e26', '#633922', '#6f4229'][k]); box(y, 0, Y, 96, 1, '#835033'); box(y, 0, Y + 15, 96, 1, '#3a2016'); for (let i = 0; i < 9; i++) { const X = r() * 96 | 0, v = Y + 2 + (r() * 12 | 0); lay(y, X, v, 6 + (r() * 16 | 0), i % 2 ? '#59321e' : '#774830'); } box(y, s, Y, 1, 16, '#3a2016'); box(y, s + 1, Y + 1, 1, 14, '#835033'); } return { edge: e, body: b };
}];
// ---------- 뿔 ----------
const GOLD = ['#8a4a1c', '#c4741f', '#efa42c', '#ffcf4a', '#ffeb94', '#fffbe0'];
/** 말린 금빛 뿔. k 크기, s 가 -1 이면 왼쪽 뿔 */
export function horn(k = 1, s = 1) {
  const W = floor(48 * k) + 4, H = floor(46 * k) + 4, [c, x] = mk(W, H), hx = s > 0 ? 17 * k + 2 : W - 17 * k - 2, hy = 24 * k + 2, L = []; for (let i = 0; i < 190; i++) { const t = i / 190, a = -PI * .62 + t * PI * 2.15, r = (17 - t * 12.4) * k; L.push([hx + s * (cos(a) * r * 1.02 + 6 * k), hy + sin(a) * r * .94, (6.9 - t * 5) * k, t]); }
  for (const p of [0, 1]) for (const [px, py, r, t] of L) for (let j = floor(py - r - 2); j <= py + r + 2; j++) for (let i = floor(px - r - 2); i <= px + r + 2; i++) { const X = i + .5 - px, Y = j + .5 - py, d = hypot(X, Y); if (!p) { if (d < r + 1.1) box(x, i, j, 1, 1, INK); continue; } if (d > r) continue; const u = X / r, v = Y / r, l = max(0, u * Lt[0] + v * Lt[1] + sqrt(max(0, 1 - u * u - v * v)) * Lt[2]), g = t * 13 % 1; box(x, i, j, 1, 1, g < .2 ? l > .5 ? GOLD[2] : GOLD[1] : GOLD[max(0, min(5, floor((.2 + l * .78 + (g < .4 ? .08 : 0)) * 6)))]); }
  return c;
}
/** 큰 글씨: 도트로 떠서 두꺼운 먹선과 옆면을 두른다. c [위, 아래, 옆면] */
export function big(t, px, c = ['#fff3a8', '#ffb524', '#b3581a'], o = {}) {
  const [m, a] = mk(8, 8); a.font = `${px}px Sec`; const w = Math.ceil(a.measureText(t).width) + 14, h = round(px * 1.12) + 14, d = o.d ?? 4, [q, y] = mk(w, h); y.font = a.font; y.textBaseline = 'top'; y.fillStyle = '#fff'; y.fillText(t, 7, 6); const D = y.getImageData(0, 0, w, h).data, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && D[(j * w + i) * 4 + 3] > 120; let y0 = h, y1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { y0 = min(y0, j); y1 = max(y1, j); }
  const [e, x] = mk(w, h), K = o.ln ?? 2, put = (i, j, v) => box(x, i, j, 1, 1, v), any = (i, j) => { for (let b = -K; b <= K + d; b++) for (let g = -K; g <= K; g++) if (g * g + (b > d ? (b - d) ** 2 : b < 0 ? b * b : 0) <= K * K + 1 && on(i - g, j - b)) return 1; return 0; };
  const out = new Uint8Array(w * h), Q = [0]; out[0] = 1; while (Q.length) { const p = Q.pop(), i = p % w, j = p / w | 0; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < w && b < h && !out[b * w + a] && !on(a, b) && !any(a, b)) { out[b * w + a] = 1; Q.push(b * w + a); } } // 글자 속 빈 곳은 먹으로 메운다
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (on(i, j)) { const k = (j - y0) / (y1 - y0 || 1); put(i, j, !on(i, j - 1) ? '#ffffff' : k < .5 ? c[0] : c[1]); continue; } let s = 0; for (let b = 1; b <= d; b++) if (on(i, j - b)) { s = 1; break; } if (s) put(i, j, c[2]); else if (!out[j * w + i]) put(i, j, INK); } void m; void q; return e;
}
/** 바닥 무늬: 작은 염소 머리가 비스듬히 놓인 천 */
export function cloth(a = '#2f1c3b', b = '#372245') { const [c, x] = mk(64, 48), M = ['.##.......##.', '##.##...##.##', '#...#####...#', '##..#####..##', '.##########..', '...#######...', '...#######...', '....#####....', '.....###.....']; box(x, 0, 0, 64, 48, a); x.fillStyle = b; for (const [X, Y] of [[8, 7], [40, 31]]) M.forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') x.fillRect(X + i, Y + j, 1, 1); })); return c; }
