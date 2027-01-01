// 맵: 칸과 적이 걷는 길. 배경 그림은 scenery.js 가 그린다. 좌표는 모두 그림 도트(960×540 화면).
import { CHUNK } from './art/world.js';
import { painting } from './scenery.js';
const { min, max, hypot, floor, abs, sign } = Math;
export const TW = 50, TH = 44, GX = 5, GY = 42, COLS = 19, ROWS = 9, HW = 22.5, RAD = 21, Q = TW / TH;
/** 적이 나타나는 자리: 화면 옆 끝에서 바깥으로 EDGE, 아래쪽은 카드 줄 뒤 DOCK. 길 그림은 더 바깥까지 이어진다 */
const EDGE = 16, DOCK = 474;
export const cx = c => GX + (c + .5) * TW, cy = r => GY + (r + .5) * TH;
/** key 는 길의 꺾이는 자리, two 는 두 번째 길(갈라졌다 합쳐지거나, 다른 입구에서 온다). 겹치는 구간은 두 길에 똑같이 적는다. 가운데에서 갈라지는 길은 두 쪽의 길이가 같아야 한다.
    덩어리(orb)는 마지막 길과 같은 줄에 둔다. 어긋나면 길이 둥근 판에 비스듬히 말려 들어간다.
    F 못 놓는 곳 · G 놓는 칸. 길(P)과 덩어리(O)는 key 와 orb 로 저절로 채워진다 */
function grid(F = []) { const g = Array.from({ length: 9 }, (_, r) => Array.from({ length: 19 }, (_, c) => r < 2 || r > 7 || c < 1 || c > 17 ? 'F' : 'G')); for (const [c, r] of F) g[r][c] = 'F'; return g.map(a => a.join('')); }
export const MAPS = {
  gate: { n: '학교 정문 앞', wing: [[6, 6], [9, 6], [7, 2]], scene: 'gate', orb: [9.5, 3], key: [[3, 11], [3, 7], [15, 7], [15, 5], [5, 5], [5, 3], [8.4, 3]], rows: [
    'FFFFFFFFFFFFFFFFFFF', 'FFFFFFFFFFFFFFFFFFF', 'FFGGGGGGFOOFGGGGGFF', 'FGGGGGGGGOOGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FFFFFFFFFFFFFFFFFFF'] },
  yard: { n: '운동장', wing: [[2, 3], [9, 3], [13, 4], [6, 2]], scene: 'yard', orb: [17.3, 5], key: [[-6, 1], [4, 1], [4, 6], [10, 6], [10, 2], [14, 2], [14, 5], [16.2, 5]], rows: [
    'FFFFFFFFFFFFFFFFFFF', 'GGGGGGGGGGGGGGGFFFF', 'GGGGGGGGGGGGGGGGFFF', 'GGGGGGGGGGGGGGGGGFF', 'GGGGGGGGGGGGGGGGGFF', 'FGGGGGGGGGGGGGGGGOO', 'FGGGGGGGGGGGGGGGGOO', 'FFGGGGGGGGGGGGGGGFF', 'FFFFFGGGGFFGGGFFFFF'] },
  room: { n: '교실', wing: [[8, 5], [11, 6], [13, 3], [4, 4]], scene: 'room', orb: [16.6, 3], key: [[2, 1.1], [2, 7], [6, 7], [6, 3], [10, 3], [10, 7], [14, 7], [14, 3], [15.6, 3]], rows: [
    'FFFFFFFFFFFFFFFFFFF', 'FFFFFFFFFFFFFFFFFFF', 'FGGGFGGGGGGGFGGGFFF', 'FGGGGGGGGGGGGGGGOOF', 'GGGGGGGGGGGGGGGGOOF', 'GGGGGGGGGGGGGGGGGGF', 'GGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGFFFGGGGGFFFF'] },
  gate2: { n: '학교 정문 앞', wing: [[13, 6], [10, 6], [12, 3]], scene: 'gate', dusk: 1, orb: [9.5, 3], key: [[15, 11], [15, 7], [11, 7], [11, 5], [7, 5], [7, 7], [2, 7], [2, 3], [8.4, 3]], rows: [
    'FFFFFFFFFFFFFFFFFFF', 'FFFFFFFFFFFFFFFFFFF', 'FFGGGGGGFOOFGGGGGFF', 'FGGGGGGGGOOGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FGGGGGGGGGGGGGGGGGF', 'FFFFFFFFFFFFFFFFFFF'] },
  // ---- 2막 봉치동
  city1: { n: '봉치동 로비', wing: [[2, 5], [7, 4], [12, 3], [6, 7]], scene: 'lobby', orb: [16.6, 3], key: [[-6, 6], [3, 6], [3, 3], [8, 3], [8, 6], [13, 6], [13, 3], [15.5, 3]], rows: grid([[17, 2], [17, 3], [16, 2], [18, 6]]) },
  city2: { n: '봉치동 교실', wing: [[15, 5], [11, 3], [7, 5], [5, 6]], scene: 'class', orb: [3, 2.8], key: [[17, 1.1], [17, 3], [13, 3], [13, 5], [9, 5], [9, 7], [3, 7], [3, 4.1]], rows: grid([[2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [6, 3], [7, 3], [17, 5]]) },
  city3: { n: '무인 WWE룸', wing: [[2, 5], [8, 7], [13, 5], [16, 4]], scene: 'wwe', orb: [6.5, 3], key: [[17, 1.1], [17, 6], [1, 6], [1, 3], [5.4, 3]], rows: grid([[6, 2], [7, 2], [6, 3], [7, 3], [12, 2], [13, 2], [14, 2], [15, 2], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5]]) },
  // ---- 3막 고봉리
  town1: { n: '마을 입구', wing: [[7, 4], [3, 4], [12, 6], [13, 4]], scene: 'town', orb: [15, 2.8], key: [[-6, 5], [10, 5], [10, 2], [5, 2], [5, 7], [15, 7], [15, 4.1]], rows: grid([[15, 2], [16, 2], [16, 3], [14, 2], [14, 3]]) },
  town2: { n: '논밭 길', wing: [[5, 4], [9, 6], [12, 4]], scene: 'town', orb: [16.6, 3], key: [[-6, 5], [3, 5], [3, 3], [11, 3], [11, 5], [14, 5], [14, 3], [15.4, 3]], two: [[-6, 5], [3, 5], [3, 7], [11, 7], [11, 5], [14, 5], [14, 3], [15.4, 3]], rows: grid([[17, 2], [17, 3], [16, 2], [6, 5], [7, 5], [8, 5]]) },
  town3: { n: '마을회관 앞', wing: [[3, 4], [7, 6], [12, 4], [15, 4]], scene: 'town', orb: [9.5, 3], key: [[24, 5], [2, 5], [2, 3], [5, 3], [5, 7], [14, 7], [14, 3], [10.8, 3]], rows: grid([[9, 2], [10, 2], [9, 3], [8, 2], [8, 3]]) },
  // ---- 4막 봉따정
  wood1: { n: '등산로 입구', wing: [[5, 6], [9, 4], [11, 5], [14, 4]], scene: 'wood', orb: [17, 5], key: [[-6, 7], [4, 7], [4, 5], [7, 5], [7, 3], [12, 3], [12, 5], [15.8, 5]], rows: grid([[17, 4], [17, 5], [16, 4]]) },
  wood2: { n: '야영장', wing: [[6, 5], [12, 5], [3, 5], [9, 7]], scene: 'wood', orb: [9, 2.8], key: [[-6, 3], [4, 3], [4, 6], [14, 6], [14, 3], [10.3, 3]], rows: grid([[8, 2], [9, 2], [10, 2], [8, 3], [9, 3]]) },
  wood3: { n: '정자 앞', wing: [[5, 4], [9, 5], [13, 4], [7, 7]], scene: 'wood', orb: [16.8, 6], key: [[24, 3], [3, 3], [3, 6], [15.6, 6]], rows: grid([[17, 5], [17, 6], [16, 5], [16, 7], [17, 7]]) },
  // ---- 5막 봉우리
  peak1: { n: '눈길', wing: [[7, 4], [9, 6], [13, 4], [14, 6]], scene: 'peak', orb: [4, 3], key: [[-6, 7], [16, 7], [16, 5], [11, 5], [11, 3], [5.3, 3]], rows: grid([[3, 2], [4, 2], [5, 2], [3, 3], [4, 3]]) },
  peak2: { n: '얼음 호수', wing: [[5, 4], [10, 5], [14, 5], [8, 7]], scene: 'peak', orb: [17, 6], key: [[13, 11], [13, 3], [3, 3], [3, 6], [15.8, 6]], rows: grid([[17, 5], [17, 6], [16, 5]]) },
  peak3: { n: '꼭대기', wing: [[5, 6], [6, 3], [10, 3], [11, 5]], scene: 'peak', orb: [17, 6], key: [[24, 4], [3, 4], [3, 7], [8, 7], [8, 2], [13, 2], [13, 6], [15.8, 6]], rows: grid([[17, 5], [17, 6], [16, 5]]) },
};
for (const k in MAPS) MAPS[k].id = k;
/** 다섯 막. 막마다 스테이지 셋, 셋째 끝에 우두머리. foe 는 [이름, 처음 섞이는 웨이브], tough 는 맵에 맞춘 적의 단단함(배. 둘이면 [보통, 어려움]), chief 셋째 스테이지의 정예와 우두머리만 더 단단하게(배) */
export const ACTS = [
  { n: '봉즈란고교', maps: ['gate', 'yard', 'room'], boss: 'imugi', song: 'act1', dark: 'dark1', tough: [1, .92, 1], foe: [[['sikppang', 1], ['sibong', 4], ['bongsin', 9]], [['sikppang', 1], ['sibong', 3], ['bongsin', 7], ['neugeu', 13]], [['sikppang', 1], ['sibong', 2], ['bongsin', 4], ['rijel', 7], ['neugeu', 11]]] },
  { n: '봉치동', maps: ['city1', 'city2', 'city3'], boss: 'yohan', song: 'act2', dark: 'dark2', tough: [.98, 1, .873], foe: [[['akbo', 1], ['josu', 4], ['mikki', 8], ['neugeu', 13]], [['akbo', 1], ['josu', 2], ['mikki', 5], ['rijel', 6], ['neugeu', 11]], [['josu', 1], ['akbo', 1], ['mikki', 3], ['ilbeol', 5], ['neugeu', 9]]] },
  { n: '고봉리', maps: ['town1', 'town2', 'town3'], boss: 'ilbeol', song: 'act3', dark: 'dark3', tough: [.98, .92, .93], chief: .9, foe: [[['bongsin', 1], ['kiwi', 4], ['ilbeol', 6], ['neugeu', 12]], [['bongsin', 1], ['mikki', 2], ['ilbeol', 4], ['kiwi', 6], ['neugeu', 10]], [['kiwi', 1], ['bongsin', 1], ['ilbeol', 3], ['mikki', 5], ['neugeu', 8]]] },
  { n: '봉따정', maps: ['wood1', 'wood2', 'wood3'], boss: 'philotos', song: 'act4', dark: 'dark4', tough: [1.1, 1.04, .9], foe: [[['ppanyang', 1], ['mikki', 3], ['sodung', 5], ['ilbeol', 8]], [['ppanyang', 1], ['sodung', 2], ['ilbeol', 4], ['mikki', 6], ['neugeu', 10]], [['ppanyang', 1], ['sodung', 1], ['mikki', 3], ['ilbeol', 4], ['neugeu', 7]]] },
  { n: '봉우리', maps: ['peak1', 'peak2', 'peak3'], boss: 'bongsin', song: 'act5', dark: 'dark5', tough: [[1.02, .98], .85, [1, .92]], chief: 1.04, foe: [[['multteok', 1], ['bongsin', 2], ['rijel', 4], ['haepari', 8], ['neugeu', 12]], [['multteok', 1], ['rijel', 3], ['kiwi', 4], ['nalgae', 6], ['neugeu', 9]], [['multteok', 1], ['bongsin', 2], ['haepari', 3], ['nalgae', 5], ['rijel', 7], ['neugeu', 8]]] },
];
/** 스테이지 번호(0~14) → [막, 순서, 맵 이름] */
export const stageOf = s => [floor(s / 3), s % 3, ACTS[floor(s / 3)].maps[s % 3]];
export const STAGES = 15;
/** 길은 하나이거나 둘이다. LANES[번호] = { P 점들, D 거리, off 덧댄 거리, gate 화면에 들어서는 거리 }. 걸어온 거리 d 는 어느 길에서나 '끝까지 남은 거리'가 같도록 짧은 길에 off 를 덧댄다: 합쳐진 뒤로는 두 길의 d 가 같다 */
export let CUR = '', MAP = [], TOTAL = 0, GATE = 0, ORB = [0, 0], LANES = []; let SEG = [], gen = 0;
export const kind = (c, r) => MAP[r]?.[c] || 'F';
export const free = (c, r) => kind(c, r) === 'G', road = (c, r) => kind(c, r) === 'P', wing = (c, r) => kind(c, r) === 'H';
/** 꺾인 길의 모서리를 둥글려 [점들, 점마다 걸어온 거리]로 만든다 */
function bend(K) {
  const L = [K[0]], D = [0]; for (let i = 1; i < K.length - 1; i++) { const [a, b, c] = [K[i - 1], K[i], K[i + 1]], u = [sign(b[0] - a[0]), sign(b[1] - a[1])], v = [sign(c[0] - b[0]), sign(c[1] - b[1])]; for (let k = 0; k <= 8; k++) { const t = k / 8, p = [b[0] - u[0] * RAD, b[1] - u[1] * RAD / Q], q = [b[0] + v[0] * RAD, b[1] + v[1] * RAD / Q]; L.push([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * b[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * b[1] + t * t * q[1]]); } } L.push(K.at(-1));
  for (let i = 1; i < L.length; i++) D[i] = D[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return [L, D];
}
const walk = (P, D, d) => { let i = 1; while (i < P.length - 1 && D[i] < d) i++; const a = P[i - 1], b = P[i], t = (d - D[i - 1]) / (D[i] - D[i - 1] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, sign(b[0] - a[0])]; };
/** 지금 맵을 건드리지 않고 다른 맵의 길을 본다(스테이지 고르기 그림): { at(d) 자리와 방향, len 길이 } */
const lanes = M => { const L = [M.key, ...M.two ? [M.two] : []].map(K => { const Q = K.map(([c, r]) => [cx(c), cy(r)]), [P, D] = bend(Q); return { P, D, out: max(0, -EDGE - Q[0][0], Q[0][0] - 960 - EDGE, Q[0][1] - DOCK) }; }), T = max(...L.map(l => l.D.at(-1))); for (const l of L) { l.off = T - l.D.at(-1); l.gate = l.off + l.out; } return L; };
const TR = {}; export const trail = id => TR[id] ||= (() => { const L = lanes(MAPS[id]), len = L[0].D.at(-1) + L[0].off; return { n: L.length, at: (d, w = 0) => walk(L[w].P, L[w].D, d - L[w].off), from: w => L[w].off, len }; })();
/** 맵을 바꾼다. 길 가운데 선은 모서리를 둥글린다 */
export function setMap(id) { if (id !== CUR) { take(id); gen++; } return MAPS[id]; }
function take(id) {
  const M = MAPS[id], g = M.rows.map(s => [...s]); CUR = id; ORB = M.orb;
  for (const K of [M.key, M.two || []]) for (let i = 1; i < K.length; i++) { const [a, b] = [K[i - 1], K[i]], n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 4; for (let k = 0; k <= n; k++) { const c = floor(a[0] + (b[0] - a[0]) * k / n + .5), r = floor(a[1] + (b[1] - a[1]) * k / n + .5); if (g[r]?.[c] === 'G' || g[r]?.[c] === 'B') g[r][c] = 'P'; } } for (const [c, r] of M.wing || []) if (g[r][c] !== 'P') g[r][c] = 'H';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (g[r][c] === 'G' && hypot((c - ORB[0]) * TW / 60, (r - ORB[1]) * TH / 44) < .9) g[r][c] = 'O'; /* 둥근 판이 덮은 칸에는 못 세운다 */ MAP = g.map(a => a.join(''));
  LANES = lanes(M); TOTAL = LANES[0].D.at(-1) + LANES[0].off; GATE = LANES[0].gate; SEG = LANES.flatMap(({ P }) => P.map((p, i) => [p, P[i + 1] || [cx(ORB[0]), cy(ORB[1])]]));
  /* 두 길이 마주 와서 합쳐지거나 양쪽으로 갈라지는 자리는 바깥 가장자리가 패이지 않게 곧은 토막을 덧댄다 */ if (M.two) M.key.forEach((p, i) => { const j = M.two.findIndex(q => q[0] === p[0] && q[1] === p[1]); if (j < 0) return; for (const k of [-1, 1]) { const a = M.key[i + k], b = M.two[j + k]; if (!a || !b) continue; const u = sign(a[0] - p[0]), v = sign(a[1] - p[1]); if (u + sign(b[0] - p[0]) || v + sign(b[1] - p[1])) continue; const x = cx(p[0]), y = cy(p[1]), m = RAD / Q; SEG.push([[x - u * RAD, y - v * m], [x + u * RAD, y + v * m]]); } });
}
/** 그려 둔 맵 그림. 마을과 가장 최근의 셋만 남긴다 */
const BUFS = new Map(), keep = (id, b) => { BUFS.delete(id); BUFS.set(id, b); for (const k of BUFS.keys()) if (BUFS.size > 4 && k !== 'gate2') { BUFS.delete(k); break; } return b; };
let job = null; const finish = () => { const J = job; job = null; for (;;) { const r = J.g.next(); if (r.done) return keep(J.id, r.value); } };
/** 지금 맵의 그림. 미리 그리던 중이면 남은 것만 마저 그린다 */
/** 마계 색으로 그릴까 */
export let HELL = 0; export const setHell = v => { v = v ? 1 : 0; if (v !== HELL) { HELL = v; gen++; } };
const key = () => CUR + (HELL ? '~' : ''), sheet = () => { const k = key(); if (BUFS.has(k)) return keep(k, BUFS.get(k)); if (job?.id !== k) job = { id: k, g: painting(MAPS[CUR], HELL ? CUR : 0) }; return finish(); };
/** 다음에 갈 맵을 화면이 끊기지 않게 조금씩 미리 그려 둔다. 그리는 동안만 그 맵으로 갈아 끼웠다가 되돌린다 */
export function prep(id) {
  if (BUFS.has(id) || job?.id === id) return; const J = job = { id, g: painting(MAPS[id]) }, step = () => { if (job !== J) return; const was = CUR, t = performance.now(); if (was !== id) take(id); let r; do r = J.g.next(); while (!r.done && performance.now() - t < 5); if (was !== id) take(was); if (r.done) { job = null; keep(id, r.value); } else setTimeout(step, 12); }; setTimeout(step, 60);
}
export const mapGen = () => gen;
/** w 번 길을 d 만큼 걸어온 자리와 방향 */
export const along = (d, w = 0) => { const L = LANES[w]; return walk(L.P, L.D, d - L.off); };
/** along 과 같은 셈을 새 배열 없이 o 에 적는다. 적마다 한 걸음에 세 번씩 부르는 곳(sim.js 의 place)에 쓴다 */
export const alongTo = (d, w, o) => { const { P, D, off } = LANES[w]; d -= off; let i = 1; while (i < P.length - 1 && D[i] < d) i++; const a = P[i - 1], b = P[i], t = (d - D[i - 1]) / (D[i] - D[i - 1] || 1); o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; return o; };
/** 그 자리(d)에서 w 번 길이 v 번 길과 겹쳐 있는가 */
export const same = (d, w, v) => { if (w === v) return true; const a = along(d, w), b = along(d, v); return hypot(a[0] - b[0], a[1] - b[1]) < 2; };
/** 이 칸을 지나는 길들: [[길 번호, d], ...]. 길이 스스로 엇갈리는 칸은 같은 길이 두 번 나온다. 끝에 가까운 것부터 */
export const passes = (x, y) => { const R = []; LANES.forEach(({ P, D, off }, w) => { const L = []; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], u = q[0] - p[0], v = q[1] - p[1], l = u * u + v * v || 1, t = max(0, min(1, ((x - p[0]) * u + (y - p[1]) * v) / l)), e = hypot(x - p[0] - u * t, y - p[1] - v * t), d = D[i - 1] + t * (D[i] - D[i - 1]) + off; if (e > 16) continue; const o = L.find(o => abs(o[0] - d) < 60); if (!o) L.push([d, e]); else if (e < o[1]) { o[0] = d; o[1] = e; } } for (const [d] of L) R.push([w, d]); }); return R.sort((a, b) => b[1] - a[1]); };
/** 이 자리에서 가장 가까운 길의 거리 값 */
export const onPath = (x, y) => { let b = 1e9, o = 0; for (const { P, D, off } of LANES) for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], u = q[0] - p[0], v = q[1] - p[1], l = u * u + v * v || 1, t = max(0, min(1, ((x - p[0]) * u + (y - p[1]) * v) / l)), d = hypot(x - p[0] - u * t, y - p[1] - v * t); if (d < b) { b = d; o = D[i - 1] + t * (D[i] - D[i - 1]) + off; } } return o; };
/** 길 가운데 선까지의 거리(가로 도트 기준). 그림에서는 길이 둥근 판 가운데까지 곧게 이어진다(끝이 둥글게 말리지 않게) */
const gap = (x, y, i) => { const [p, q] = SEG[i], X = p[0], Y = p[1] * Q, u = q[0] - X, v = q[1] * Q - Y, l = u * u + v * v || 1, t = max(0, min(1, ((x - X) * u + (y - Y) * v) / l)), dx = x - X - u * t, dy = y - Y - v * t; return dx * dx + dy * dy; };
export const toPath = (x, y) => { let b = 1e9; y *= Q; for (let i = 0; i < SEG.length; i++) { const d = gap(x, y, i); if (d < b) b = d; } return Math.sqrt(b); };
/** 넓은 자리의 거리를 한꺼번에 잰다. 16칸 묶음마다 가까운 토막만 추려 보므로 하나씩 재는 것과 값은 같고 훨씬 빠르다 */
export const toPaths = (x0, y0, x1, y1, put) => { const N = 16; for (let v = y0; v < y1; v += N) for (let u = x0; u < x1; u += N) { const X = u + N / 2, Y = (v + N / 2) * Q, L = SEG.map((_, i) => Math.sqrt(gap(X, Y, i))), m = min(...L) + N * 1.5 * max(1, Q), I = []; L.forEach((d, i) => { if (d <= m) I.push(i); }); for (let y = v; y < min(v + N, y1); y++) for (let x = u; x < min(u + N, x1); x++) { let b = 1e9; for (const i of I) { const d = gap(x + .5, (y + .5) * Q, i); if (d < b) b = d; } put(x, y, Math.sqrt(b)); } } };
/** 그리기 도구가 쓰는 256 조각 */
export const piece = (i, j) => { const b = sheet(), n = CHUNK, o = new Uint32Array(n * n), X = i * n - b.X0, Y = j * n - b.Y0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = X + x, q = Y + y; o[y * n + x] = p >= 0 && q >= 0 && p < b.W && q < b.H ? b.c[q * b.W + p] : b.c[0]; } return o; };
