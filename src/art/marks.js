// 적의 머리 위에 뜨는 작은 표시. 도트를 하나하나 찍었다(줄여서 쓰면 뭉개진다). 기준점은 아래 가운데
import { Px, C } from '../px.js';
import { hash as H } from './world.js';
const K = { o: '#1b1024', V: '#6a35d9', v: '#8f58ff', l: '#c6a4ff', w: '#ffffff', r: '#ff4766', d: '#3b1550', s: '#efe4ff', m: '#c3a2f0', e: '#b45cff' };
const draw = S => { const L = S.trim().split('\n').map(q => q.trim()), w = L[0].length, P = new Px(w, L.length, w / 2, L.length); L.forEach((q, y) => [...q].forEach((k, x) => { if (K[k]) P.c[y * w + x] = C(K[k]); })); return P; };
/** 광견병: 이를 드러낸 미친개. 두 장이 으르렁거린다 */
const mad = [`
  .oo.........oo.
  ovvo.......ovvo
  ovlvooooooovlvo
  ovvlllllllllvvo
  .ovvllllllvvvo.
  .orrvvlllvvrro.
  .ovrrvvlvvrrVo.
  .ovvvvooovvvVo.
  ..owowowowowo..
  ..odddddddddo..
  ..owowowowowo..
  ...ooooooooo...`, `
  .oo.........oo.
  ovvo.......ovvo
  ovlvooooooovlvo
  ovvlllllllllvvo
  .ovvllllllvvvo.
  .orrvvlllvvrro.
  .ovrrvvlvvrrVo.
  .ovvvvooovvvVo.
  ..owowowowowo..
  ..owowowowowo..
  ...ooooooooo...
  ...............`];
/** 힘이 빠진 저주: 해골 */
const curse = [`
  ...ooooooo...
  .oosssssssoo.
  .ossssssssmo.
  osssssssssmmo
  osooossooosmo
  osoeossoeosmo
  osooossooosmo
  ommsssosssmmo
  .oomssssmmoo.
  ...osososo...
  ...osososo...
  ....ooooo....`];
/** 적이 무는 자국: 하얀 이 두 줄이 딱 다물고 조각나 사라진다. g 벌어진 만큼, k 부서진 만큼(0~1), s 다물 때 튀는 짧은 선 */
const nip = (g, k = 0, s = 0) => {
  const w = 29, h = 31, P = new Px(w, h, w / 2, h / 2), W = C('#ffffff'), S = C('#d9d3e6'), O = C('#4a4358'), a = new Uint8Array(w * h), cx = 14, cy = 15, tri = x => 1 - Math.abs(((x % 4) + 4) % 4 - 2) / 2;
  for (let x = -9; x <= 9; x++) { const b = 6 - Math.round(x * x / 20), L = 2 + Math.round((5 - x * x / 27) * tri(x)), M = 2 + Math.round((5 - x * x / 27) * tri(x + 2)); for (let i = 0; i < L; i++) a[(cy - g - b + i) * w + cx + x] = i ? 1 : 2; for (let i = 0; i < M; i++) { const q = (cy + g + b - i) * w + cx + x; a[q] = a[q] || (i ? 1 : 2); } }
  if (k) for (let i = 0; i < a.length; i++) if (H(i % w / 3 | 0, (i / w | 0) / 3 | 0, 4) < k) a[i] = 0;
  if (s) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 3; i++) a[(cy + y * (7 + s + i)) * w + cx + x * (8 + s + i)] = 1;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; P.c[i] = a[i] ? a[i] === 2 ? S : W : a[i - 1] || a[i + 1] || a[i - w] || a[i + w] ? O : 0; }
  return P;
};
/** 적이 오는 길을 알려 주는 빨간 화살표 16×16: 오른쪽, 아래, 왼쪽, 위. 어느 쪽을 보든 빛은 위에서 떨어진다. g 는 잔상으로 쓰는 민무늬 */
const WAYC = { o: C('#4d1220'), b: C('#d63c3a'), l: C('#ff8064'), d: C('#a32632') };
const ways = g => [0, 1, 2, 3].map(k => {
  const P = new Px(16, 16, 8, 8), body = (x, y) => { for (let i = 0; i < k; i++) [x, y] = [y, 15 - x]; const v = Math.min(y, 15 - y); return v > 0 && (x > 6 && x < 7 + v + (v > 6) || v > 4 && x > 0 && x < 7); };
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.c[y * 16 + x] = g ? body(x, y) ? WAYC.b : 0 : body(x, y) ? !body(x, y - 1) ? WAYC.l : !body(x, y + 1) ? WAYC.d : WAYC.b : body(x - 1, y) || body(x + 1, y) || body(x, y - 1) || body(x, y + 1) ? WAYC.o : 0;
  return P;
});
export const MARKS = () => ({ nip: [nip(6), nip(3), nip(0, 0, 1), nip(0, 0, 3), nip(0, .45), nip(0, .75)], madS: mad.map(draw), skullS: curse.map(draw), wayS: ways(0), wayG: ways(1) });
