// 무한 모드 아래 줄의 무대. 한 자리는 88×78 도트이고 여덟 자리가 이어진다. 등 뒤로 그 봉멤의 빛이 내려와 발밑을 비춘다
import { ramp } from './aura.js';
const { abs, sqrt } = Math, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const SW = 88, SH = 78, FL = 58;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** id 가 없으면 불이 꺼진 빈자리 */
export function stand(id) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = SW; c.height = SH; const box = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, R = id ? ramp(id) : null, I = g.createImageData(SW, FL), put = (x, y, [r, v, b], a) => { const i = (y * SW + x) * 4; I.data[i] = r; I.data[i + 1] = v; I.data[i + 2] = b; I.data[i + 3] = a; };
  // 빛: 위에서 좁고 바닥에서 넓은 두 겹. 겹의 가장자리는 점을 엇갈려 찍는다
  if (R) { const L = rgb(R[3]), M = rgb(R[2]); for (let y = 0; y < 53; y++) for (let x = 0; x < SW; x++) { const d = abs(x + .5 - SW / 2) / (19 + y * .36), e = (BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .22, k = d + e < .55 ? 2 : d + e < .9 ? 1 : 0; if (k) put(x, y, k > 1 ? L : M, (k > 1 ? 74 : 62) * (.45 + y / 53 * .75)); } }
  g.putImageData(I, 0, 0);
  // 바닥: 밝은 윗면, 발밑의 빛 동그라미, 금빛 모서리, 어두운 앞면
  box(0, 52, SW, 8, '#5c4070'); box(0, 52, SW, 1, '#7a5692');
  if (R) for (let j = 0; j < 6; j++) { const n = Math.round(sqrt(1 - ((j + .5 - 3) / 3) ** 2) * 30); box(SW / 2 - n, 53 + j, n * 2, 1, R[2]); if (j > 0 && j < 5) { const m = n - 7; box(SW / 2 - m, 53 + j, m * 2, 1, R[3]); } }
  box(0, 60, SW, 1, '#f2b43c'); box(0, 61, SW, 1, '#b06a26'); box(0, 62, SW, 16, '#2a1834'); box(0, 62, SW, 1, '#1b0f22');
  // 이름판
  box(4, 63, SW - 8, 14, '#1b0f22'); box(3, 64, SW - 6, 12, '#1b0f22'); box(4, 64, SW - 8, 12, '#4b2f5b'); box(4, 64, SW - 8, 1, '#6b4a80'); box(4, 75, SW - 8, 1, '#38223f'); return c;
}
/** 무대의 양 끝 마구리 */
export function cap(s) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 4; c.height = SH; ['#1b0f22 51 27 0 1', '#7a5692 52 1 1 3', '#5c4070 53 7 1 3', '#f2b43c 60 1 1 3', '#b06a26 61 1 1 3', '#1b0f22 62 1 1 3', '#2a1834 63 15 1 3'].forEach(q => { const [k, y, h, x, w] = q.split(' '); g.fillStyle = k; g.fillRect(s > 0 ? 4 - x - w : +x, +y, +w, +h); }); return c; }
