// 순위 1·2·3위의 금·은·동 테: 깎은 금속 모서리에 빛이 한 번씩 비스듬히 훑고 지나가고, 끝에서 작은 별이 반짝인다. 여러 장을 옆으로 이어 붙여 CSS 로 넘긴다
import { INK } from './frame.js';
const { min, max, floor, round, hypot } = Math;
/** 어두운 곳에서 밝은 곳까지 여섯 단계, 번호가 앉는 바탕(위·아래) */
const METAL = [null,
  { t: ['#6e3512', '#b4661c', '#e8982a', '#ffc53a', '#ffe58a', '#fffbe2'], b: ['#8a4415', '#6b300f'] },
  { t: ['#3d4560', '#727d9e', '#a3aecb', '#ccd6ea', '#eaf0fb', '#ffffff'], b: ['#55607f', '#3f4866'] },
  { t: ['#4e2112', '#8a4524', '#bd6c38', '#e0955a', '#f7c394', '#fff0dd'], b: ['#7a3a1e', '#5a2613'] }];
/** 장 수. 앞 SW 장 동안 빛이 지나가고 나머지는 쉰다 */
const NN = 44, SW = 17; export const N = NN;
const STAR = [[], [[0, 0]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3]]];
/** 귀를 깎은 네모 안쪽으로 몇 도트 들어와 있는가. 밖이면 -1 */
const deep = (x, y, w, h) => { const a = min(x, w - 1 - x), b = min(y, h - 1 - y); return a + b < 2 ? -1 : min(a, b, a + b - 2); };
/** w×h 도트 테 한 줄(장 N 개, 1 이면 빛이 지나가지 않는 그림 한 장). n 순위, R 금속 두께, no 번호를 앉히는가 */
export function medal(n, w, h, R = 3, no = 0, N = NN) {
  const { t: T, b: B } = METAL[n], c = document.createElement('canvas'), x = c.getContext('2d'), P = 3, W = w + P * 2, H = h + P * 2, box = (X, Y, s) => { x.fillStyle = s; x.fillRect(X, Y, 1, 1); }; c.width = W * N; c.height = H;
  let D = 0; if (no) { const q = document.createElement('canvas'), g = q.getContext('2d', { willReadFrequently: true }); q.width = w; q.height = h; g.font = `${round(h * .78)}px Sec`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(n, w / 2, h / 2); const I = g.getImageData(0, 0, w, h).data, L = []; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (I[(j * w + i) * 4 + 3] > 118) { L.push([i, j]); x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j); } const dx = round((w - 1 - x0 - x1) / 2), dy = round((h - 1 - y0 - y1) / 2); D = new Set(L.map(([i, j]) => (j + dy) * w + i + dx)); D.top = y0 + dy; D.bot = y1 + dy; }
  const far = w + h * .8;
  for (let f = 0; f < N; f++) {
    const s = f < SW && N > 1 ? -8 + (far + 14) * f / (SW - 1) : -99;
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const d = deep(X, y, w, h); if (d < 0) continue; const Q = X + y * .8 - s, lit = Q >= 0 && Q < 4 ? 2 : Q > -3 && Q < 7 ? 1 : 0, put = k => box(f * W + P + X, P + y, k);
      if (d === 0 || d === R + 1) { put(INK); continue; }
      if (d <= R) { // 금속: 바깥 줄은 위·왼쪽이 밝고, 가운데 줄은 둘레를 따라 밝기가 물결치며, 안쪽 줄은 거꾸로 꺾인다
        const ul = min(X, y * w / h) <= min(w - 1 - X, (h - 1 - y) * w / h), wave = (X * 1.1 + y * 1.7) % 17, k = d === 1 ? (ul ? 4 : 1) : d === R ? (ul ? 1 : 3) : (wave < 5 ? 4 : wave < 8 ? 3 : wave < 14 ? 2 : 3) - (R > 3 && d === 2 && !ul ? 1 : 0);
        put(T[min(5, k + lit)]); continue; }
      if (!no) continue; const i = y * w + X;
      if (D.has(i)) put(T[min(5, (y - D.top) / (D.bot - D.top) < .5 ? 5 : 4) ]); else if (D.has(i - w) || D.has(i - w - 1) || D.has(i - 1)) put(INK); else put(lit > 1 ? T[1] : B[y < h / 2 ? 0 : 1]);
    }
    const q = f - SW + 4, z = q < 0 || q > 9 ? 0 : [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][q]; for (const [a, b] of STAR[z]) box(f * W + P + w - 4 + a, P + 3 + b, hypot(a, b) > 2.5 ? T[4] : '#ffffff');
  }
  return [c, W, H];
}
