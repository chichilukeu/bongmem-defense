// 모드 고르기의 카드. 모드 하나가 네 귀를 깎은 보석 한 알이다: 크기와 짜임은 모두 같고 보석의 색만 다르다.
// 모드가 늘면 자리를 고르게 나누고, 넷이 넘으면 옆으로 넘긴다. 봉멤 코어의 카드 안에는 맵 대신 코어가 떠서 방을 비춘다. 아직 준비 중이라(.cor) 테두리가 한 단계 어둡다.
// 잠긴 모드(.lock)는 결정 창살이 가로막고, 띠에 박힌 보석 자리에 열쇠 구멍이 난 자물쇠가 걸린다. 열리는 순간에는 창살이 금이 가다 산산이 깨진다(crack).
// 테두리·빛·코어를 모두 같은 크기의 도트로 찍는다. 옆 카드 속 전장 도트의 꼭 두 배라서 격자가 어긋나지 않는다.
import { PAL, GRID, FACE, CW, CH } from './art/bongcore.js';
import { toLch, fromLch, hex, u32 } from './px.js';
import { dotOf } from './dio.js';
import { VP } from './vp.js';
const { floor, round, max, min, sin, cos, abs, PI, atan2, random, ceil, hypot } = Math, TAU = PI * 2, C = h => u32(...hex(h)), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
/** 보석 [어두움에서 눈부심까지 다섯 단계, 글자가 놓이는 유리의 네 면] */
const GEM = {
  topaz: [['#4b2a1c', '#8f5626', '#cf8f31', '#f7ca5c', '#fff3c4'], ['#2c1b2e', '#332034', '#251627', '#3a263b']],
  amethyst: [['#2d1753', '#5a2fa3', '#8b54dd', '#bd90ff', '#efe0ff'], ['#221540', '#281948', '#1d1137', '#2e1e52']],
  ruby: [['#4a1328', '#92213b', '#d23d47', '#ff7f6b', '#ffdcc6'], ['#2d142f', '#341836', '#251029', '#3b1d3d']],
  emerald: [['#0f3a34', '#1a6b52', '#33ab74', '#7fe7a2', '#dcffe0'], ['#16232f', '#1a2936', '#121d28', '#20313e']],
  sapphire: [['#16265c', '#2450a2', '#3f8ae0', '#86c9ff', '#dcf4ff'], ['#1a1b42', '#1f204b', '#151637', '#272856']],
  prism: [['#2d1753', '#5a2fa3', '#8b54dd', '#bd90ff', '#efe0ff'], ['#1e1339', '#231742', '#190f30', '#2a1c4c']],
};
/** 프리즘 색 여덟 갈래. 저마다 어두움에서 새하얌까지 여섯 단계 */
const FAM = [['#2b1650', '#4a2392', '#7b40d8', '#b57cff', '#e7ccff'], ['#371449', '#6e1f86', '#b536c4', '#ee78ea', '#ffcdfb'], ['#3a1536', '#7c234f', '#c8405f', '#ff7f7c', '#ffd0c0'], ['#38182a', '#7d3526', '#cf6526', '#ff9d45', '#ffdca0'], ['#332026', '#76551f', '#c9962b', '#ffd75c', '#fff3b4'], ['#152b33', '#1d6450', '#37b27a', '#84efac', '#dcffe2'], ['#112b3f', '#125468', '#1f97a0', '#5cdcd0', '#c8fff4'], ['#161f52', '#22489e', '#3c86e2', '#80c6ff', '#d4f1ff']];
/** 벽면이 물드는 색 [은은하게, 진하게] */
const GLASS = [['#291a50', '#43308c'], ['#381a53', '#662f88'], ['#401a46', '#7a2f60'], ['#441d3e', '#83384a'], ['#40233f', '#7c5047'], ['#15313f', '#20645a'], ['#142f49', '#1c5d72'], ['#1a2555', '#2b4896']];
const PX = new Uint32Array(64); FAM.forEach((F, f) => { F.forEach((h, i) => { PX[f * 8 + i + 1] = C(h); }); PX[f * 8 + 6] = PX[f * 8 + 7] = C('#ffffff'); });
/** 어느 쪽으로 어떤 색이 뻗나 [바퀴(오른쪽 0, 아래 .25), 색]. 보내 준 그림의 빛 그대로: 양옆은 보라, 위아래는 주황, 오른쪽 위와 왼쪽 아래는 청록과 초록 */
const HUE = [[0, 0], [.05, 1], [.095, 3], [.15, 4], [.215, 3], [.285, 4], [.325, 5], [.365, 6], [.41, 7], [.45, 0], [.49, 1], [.54, 0], [.575, 1], [.615, 2], [.665, 4], [.71, 3], [.785, 2], [.83, 0], [.865, 7], [.895, 6], [.925, 5], [.955, 4], [.978, 3]];
const N = 2048, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), fam = new Uint8Array(N); for (let i = 0; i < N; i++) { let k = HUE.length - 1; while (k > 0 && HUE[k][0] > i / N) k--; fam[i] = HUE[k][1]; }
/** 가운데에서 본 방향을 한 바퀴 N 칸으로 */
const turn = (y, x) => floor(((atan2(y, x) / TAU + 1) % 1) * N) % N;
/** 늘 같은 모양이 나오는 난수 */
const seed = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const RAYS = (() => { const r = seed(77), n = 13; return Array.from({ length: n }, (_, i) => ({ p: i / n + (r() - .5) * .035, w: .006 + r() * .013, v: (i % 2 ? 1 : -1) * (.0035 + r() * .005), a: .62 + r() * .38, q: r() * TAU, l: .55 + r() * .45 })); })();
/** 가는 빛줄기 */
const LINE = (() => { const r = seed(301), n = 18; return Array.from({ length: n }, (_, i) => ({ p: i / n + (r() - .5) * .05, v: (i % 2 ? -1 : 1) * (.005 + r() * .007), q: r() * TAU, l: .34 + r() * .62 })); })();
/** 코어의 색마다 [그늘, 제 색, 밝음, 눈부심] */
const LIT = Object.fromEntries(Object.entries(PAL).map(([k, h]) => { const [L, c, H] = toLch(h), up = q => fromLch(L + (1 - L) * q, c * (1 - q * .55), H); return [k, [fromLch(L * .84, c * 1.06, H), h, up(.3), up(.78)].map(C)]; }));
/** 면마다 가운데에서 본 방향. 빛이 돌 때 어느 차례에 밝아지는지 정한다 */
const SIDE = (() => { const S = {}; FACE.forEach((r, y) => [...r].forEach((f, x) => { if (f !== '.') { const s = S[f] ||= [0, 0, 0]; s[0] += x - 17.5; s[1] += (y - 28.5) * .62; s[2]++; } })); return Object.fromEntries(Object.entries(S).map(([f, [x, y, n]]) => [f, atan2(y / n, x / n)])); })();
const INK = C('#0d0717'), WHITE = C('#ffffff'), RIB = C('#34225a'), GOLD = GEM.topaz[0].map(C);
/** 깎인 귀의 기울기. 코어의 옆면과 같다(가로 3, 세로 5) */
const CUT = .6, LEAN = hypot(1, CUT);
/** 여덟 면이 받는 빛 [바깥 비탈, 안쪽 비탈]. 빛은 왼쪽 위에서 온다: 위 · 왼위 · 왼 · 왼아래 · 아래 · 오른아래 · 오른 · 오른위 */
const TONE = [[4, 2], [5, 1], [3, 2], [2, 3], [1, 4], [1, 5], [2, 3], [4, 2]];

/** 봉멤 코어가 떠 있는 방. 깎아 놓은 결정 속 같은 어두운 방에서 코어의 빛이 벽을 면째로 물들인다 */
class Core {
  constructor(cv) {
    Object.assign(this, { cv, X: cv.getContext('2d'), t: 0, glow: 0, pow: 0, S: new Float32Array(N), Ln: new Float32Array(N), spk: [], wave: [] }); const r = seed(5);
    this.shard = Array.from({ length: 8 }, (_, i) => ({ a: i / 8 * TAU + r() * .4, rx: .66 + r() * .26, ry: 6 + r() * 6, y: (i % 3 - 1) * 14 + r() * 6 - 3, w: [2, 3, 2, 3, 2, 3, 2, 2][i], f: [7, 1, 3, 6, 4, 0, 5, 2][i], v: .32 + r() * .16, q: r() * TAU })); this.mote = Array.from({ length: 22 }, () => [r(), r(), r() * TAU, .5 + r()]);
  }
  ring() { this.pow = 1; this.wave.push([0, 1.25], [-.14, 1], [-.3, .8]); this.beat = this.t; for (let i = 0; i < 12; i++) this.twinkle(1); }
  twinkle(near) { const a = random() * TAU, d = near ? 1.1 + random() * 1.1 : 1.15 + random() * 1.7; this.spk.push([round(this.cx + cos(a) * d * 18), round(this.cy + sin(a) * d * 26), 0, .5 + random() * .45, fam[turn(sin(a), cos(a))], random() < .4 ? 3 : 2]); }
  /** 도트 수가 정해지면 벽을 깎는다 */
  fit(W, H, px) {
    const n = W * H, { cv } = this, cx = this.cx = W >> 1, cy = this.cy = (H >> 1) + 2; Object.assign(this, { W, H }); cv.width = W; cv.height = H; cv.style.width = px(W); cv.style.height = px(H); this.im = this.X.createImageData(W, H); this.o = new Uint32Array(this.im.data.buffer);
    const A = this.A = new Uint16Array(n), R = this.R = new Float32Array(n), K = this.K = new Float32Array(n), B = this.B = new Float32Array(n), I = this.I = new Uint8Array(n), id = new Int16Array(n);
    // 벽: 코어를 둘러싼 깎인 면들. 빛은 점이 아니라 면째로 물든다(스테인드글라스처럼)
    const T = ['#130a22', '#170d29', '#1b1030', '#201338', '#26183f', '#2b1b45'], ZN = [2.1, 3.3, 5, 7.2, 10.4], SN = [8, 12, 12, 16, 16, 20], M = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, dx = x + .5 - cx, dy = y + .5 - cy, a = (atan2(dy, dx) / TAU + 1) % 1, k = abs(dx) / 18 + abs(dy) / 28.5; A[i] = floor(a * N) % N; R[i] = hypot(dx, dy); K[i] = k; B[i] = BAY[(y & 3) * 4 + (x & 3)]; let j = 0; while (j < 5 && k > ZN[j]) j++; const m = SN[j], z = floor((a * m + (j & 1 ? .5 : 0)) % m), g = j * 20 + z; id[i] = g; let c = M.get(g); if (!c) M.set(g, c = [M.size, j, z, 0, 0, 0]); c[3]++; c[4] += dx; c[5] += dy; I[i] = c[0]; }
    const mix = (a, b, t) => { const p = hex(a), q = hex(b); return u32(...p.map((v, i) => round(v + (q[i] - v) * t))); };
    this.wall = [...M.values()].map(([, j, z, c, X, Y]) => { const a = turn(Y, X), [p, q] = GLASS[fam[a]], b = T[min(5, ((z * 7 + j * 5) % 3) + (j > 2 ? 2 : j))]; return { a, r: hypot(X / c, Y / c), k: z * 1.7 + j, c: [C(b), mix(b, p, .6), C(p), mix(p, q, .45), C(q)] }; }); this.tint = new Uint32Array(this.wall.length);
    // 면과 면 사이의 모서리는 한 단계 밝은 선
    this.rib = []; for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x; if (id[i] !== id[i + 1] || id[i] !== id[i + W]) this.rib.push(i); }
  }
  tick(dt, on) {
    this.t += dt; const { t } = this; this.glow += ((on ? 1 : 0) - this.glow) * min(1, dt * 7); this.pow = max(0, this.pow - dt * 1.1);
    // 심장이 뛰듯 3.4초마다 한 번 크게 빛난다
    if (this.beat === undefined || t - this.beat > 3.4) { this.beat = t; if (t > .2) this.wave.push([0, .8]); for (let i = 0; i < 4; i++) this.twinkle(1); } if (random() < dt * (3 + on * 6)) this.twinkle(0);
    this.spk = this.spk.filter(s => (s[2] += dt) < s[3]); this.wave = this.wave.filter(w => (w[0] += dt) < 1.5);
    const b = t - this.beat, hit = b < .12 ? b / .12 : max(0, 1 - (b - .12) / 1.5); this.hit = hit * hit; this.born = 1 - (1 - cl(t / .8)) ** 3; this.E = this.born * (1 + .3 * this.hit + .24 * this.glow + .5 * this.pow); this.far = hypot(this.W, this.H) * .6 * this.E;
    // 어느 쪽으로 얼마나 센 빛이 뻗는지 한 바퀴를 미리 셈한다
    const { S, Ln } = this; for (let i = 0; i < N; i++) { const a = i / N * TAU; S[i] = .1 + .16 * cos(a) ** 4 + .1 * sin(a) ** 6; Ln[i] = .62; }
    for (const r of RAYS) { const c = ((r.p + r.v * t) % 1 + 1) % 1 * N, w = r.w * N * (1 + this.glow * .25), a = r.a * (.78 + .32 * sin(t * 1.1 + r.q)), z = ceil(w); for (let k = -z; k <= z; k++) { const i = (floor(c) + k + N) % N, v = a * (1 - abs(k - c % 1) / w); if (v > S[i]) { S[i] = v; Ln[i] = r.l; } } }
  }
  draw() {
    const { t, W, H, o, A, R, K, B, S, Ln, cx, hit, born, far, I, wall, tint, rib } = this, cy = this.cy + round(sin(t * 1.45) * 2.2), off = cy - this.cy, hr = 1.05 + .3 * hit + .35 * this.glow + this.pow * .7, hs = 3.1 * born + .6 * hit + this.pow;
    wall.forEach((w, i) => { let m = 0; for (let k = -70; k <= 70; k += 14) m += S[(w.a + k + N) % N]; const v = (m / 11) * 7.5 * max(0, 1 - w.r / (far * .92)) * (1 + .5 * hit + this.pow) + .28 * sin(t * .8 + w.k * 2.1); tint[i] = w.c[max(0, min(4, floor(v + .45)))]; });
    for (let y0 = 0, i = 0; y0 < H; y0++) for (let x = 0, m0 = max(0, min(H - 1, y0 - off)) * W; x < W; x++, i++) {
      const y = m0 + x, r = R[y], k = K[y] - 1, a = A[y]; let v = k < hr ? (k < 0 ? hs : hs * (1 - k / hr) ** 1.5) : 0; const u = r / (far * Ln[a]); if (u < 1) { const m = S[a] - .1 - u * .46; if (m > 0) v += m * (1 - u) * 7.4; }
      const l = floor(v + B[i] * .34 + .3); o[i] = l > 0 ? PX[fam[a] * 8 + (l > 4 ? 5 : l + 1)] : tint[I[i]];
    }
    for (const i of rib) if (o[i] === tint[I[i]]) o[i] = RIB;
    const P = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) o[y * W + x] = c; }, F = (x, y) => fam[turn(y - cy, x - cx)] * 8;
    // 코어 모양 그대로 퍼지는 물결
    for (const [w, pw] of this.wave) { if (w < 0) continue; const p = w / 1.5, z = 1.1 + (1 - (1 - p) ** 2.2) * 3.6, hw = 18 * z, hh = 28.5 * z, L = round((1 - p) * 4.6 * pw); if (L < 1) continue; for (let y = -floor(hh); y <= hh; y++) { const x = round(hw * (1 - abs(y) / hh)); for (const sx of [cx + x, cx - 1 - x]) { if (p > .5 && (sx + y & 1)) continue; P(sx, cy + y, PX[F(sx, cy + y) + min(5, L)]); if (p < .4) P(sx + (sx < cx ? 1 : -1), cy + y, PX[F(sx, cy + y) + max(1, L - 1)]); } } }
    // 가는 빛줄기: 한 도트 굵기로 끝까지 이어진다
    for (const r of LINE) { const a = ((r.p + r.v * t) % 1 + 1) % 1, ux = cos(a * TAU), uy = sin(a * TAU), m = max(abs(ux), abs(uy)), L = far * r.l * (.8 + .25 * sin(t * .9 + r.q)) * 1.02, f = fam[floor(a * N) % N] * 8; for (let q = 8; q < L * m; q++) { const d = q / m, x = floor(cx + ux * d), y = floor(cy + uy * d); if (abs(ux * d) / 18 + abs(uy * d) / 28.5 < 1.02) continue; const l = 5.2 * (1 - d / L); if (l < .7 && q & 1) continue; P(x, y, PX[f + max(2, min(5, ceil(l)))]); } }
    // 떠다니는 먼지
    for (const [a, c, p, v] of this.mote) { const x = floor(cx + (a - .5) * W + sin(t * .7 + p) * 4), y = floor(((c - t * .022 * v) % 1 + 1) % 1 * H), l = sin(t * 2 * v + p); if (l > -.2) P(x, y, PX[F(x, y) + (l > .6 ? 4 : 3)]); }
    for (const s of this.shard) if (sin(s.a + t * s.v) < 0) this.chip(s, cy, P);
    this.gem(cy, P);
    for (const s of this.shard) if (sin(s.a + t * s.v) >= 0) this.chip(s, cy, P);
    // 반짝이는 별빛
    for (const [x, y, a, l, f, z] of this.spk) { const p = a / l, m = p < .25 ? 1 : p < .7 ? z : 1; if (p < .12 || p > .88) { P(x, y, PX[f * 8 + 4]); continue; } P(x, y, WHITE); for (let i = 1; i <= m; i++) for (const [u, v] of [[i, 0], [-i, 0], [0, i], [0, -i]]) P(x + u, y + v, PX[f * 8 + (i === m ? 4 : 5)]); }
    this.X.putImageData(this.im, 0, 0);
  }
  /** 맴도는 결정 조각. 가운데 모서리를 옮겨서 도는 것처럼 보이게 한다 */
  chip(s, cy, P) {
    const { t, cx, W } = this, a = s.a + t * s.v, z = sin(a), k = 1 + this.pow * .25, x = round(cx + cos(a) * s.rx * W * .5 * k), y = round(cy + s.y + z * s.ry + sin(t * 1.7 + s.q) * 1.6), w = s.w, h = round(w * 1.7), rd = round(sin(t * 1.5 + s.q) * w * .7), b = z < 0 ? -1 : 0, f = s.f * 8; for (let j = -h; j <= h; j++) { const e = round(w * (1 - abs(j) / (h + .4))); for (let i = -e; i <= e; i++) P(x + i, y + j, PX[f + max(1, (abs(i) === e && b === 0 && i < rd ? 5 : i < rd ? (j < 0 ? 4 : 3) : i === rd ? 5 : j < 0 ? 3 : 2) + b)]); }
  }
  gem(cy, P) {
    const { t, W, H, o, cx, hit } = this, a = t * .95, hot = this.pow > .72 ? 2 : hit > .8 ? 1 : 0, x0 = cx - CW / 2, y0 = cy - 29, gl = (t % 3.4) * 74 - 60, st = {}; for (const f in SIDE) { const c = cos(SIDE[f] - a); st[f] = c > .82 ? 1 : c < -.72 ? -1 : 0; } st.e = cos(PI - a) > .3 ? 1 : 0; st.f = cos(a) > .3 ? 1 : 0; st.R = st.H = 0;
    for (let y = 0; y < CH; y++) { const Y = y0 + y; if (Y < 0 || Y >= H) continue; const r = GRID[y], m = FACE[y]; for (let x = 0; x < CW; x++) { const c = r[x]; if (c === '.' || x0 + x < 0 || x0 + x >= W) continue; const g = x + y * .7 - gl, s = st[m[x]] + hot + (g > 0 && g < 5 ? 1 : 0) + (g > 6.5 && g < 8 ? 1 : 0); o[Y * W + x0 + x] = LIT[c][s < -1 ? 0 : s > 2 ? 3 : s + 1]; } }
    // 한가운데의 별빛
    const p = max(hit, this.pow, this.glow * .4), X = x0 + 18, Yc = y0 + 29, inn = (x, y) => (GRID[y - y0] || '')[x - x0] > ' ' && GRID[y - y0][x - x0] !== '.', tone = (x, y, i, n) => inn(x, y) ? (i < n * .7 ? WHITE : C('#f4fff0')) : PX[fam[turn(y - cy, x - cx)] * 8 + (i < n * .55 ? 6 : i < n * .8 ? 5 : 4)];
    const V = round(9 + p * 30), Z = round(7 + p * 38), g = round(4 + p * 3 + sin(t * 3) * .8); for (let i = 1; i <= V; i++) { if (i > V * .82 && i & 1) continue; P(X, Yc - i, tone(X, Yc - i, i, V)); P(X, Yc + i, tone(X, Yc + i, i, V)); } for (let i = 1; i <= Z; i++) { if (i > Z * .82 && i & 1) continue; P(X + i, Yc, tone(X + i, Yc, i, Z)); P(X - i, Yc, tone(X - i, Yc, i, Z)); } for (let i = 2; i <= g + 1; i++) for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) P(X + u * i, Yc + v * i, WHITE);
    const z = 1 + (p > .35) + (p > .85); for (let v = -z; v <= z; v++) for (let u = -z; u <= z; u++) if (abs(u) + abs(v) <= z + (z > 1 ? 1 : 0)) P(X + u, Yc + v, WHITE);
  }
}

/** 금이 가는 세 순간과 깨지는 순간(초) */
const BEAT = [.6, 1, 1.35, 1.8];
/** 카드 한 줄. e 카드들이 놓인 틀, top 지금 이 화면이 맨 위에 있나, set 설정(번쩍임, 흔들림) */
export class Gems {
  constructor(e, top, set) {
    Object.assign(this, { e, top, set, t: 0, last: 0, hot: '', show: 0 }); this.L = [...e.querySelectorAll('.md')].map((el, i) => ({ el, i, a: el.dataset.a, k: el.dataset.g, cv: el.querySelector('.gem'), X: el.querySelector('.gem').getContext('2d'), g0: i * .55, lock: el.classList.contains('lock'), soon: +el.classList.contains('cor') }));
    const c = this.L.find(c => c.k === 'prism'); if (c) c.core = new Core(c.el.querySelector('.mpf canvas')); this.core = c?.core;
    e.addEventListener('pointerover', ev => { const m = ev.target.closest('.md'); this.hot = m ? m.dataset.a : ''; }); e.addEventListener('pointerleave', () => { this.hot = ''; }); e.addEventListener('wheel', ev => { if (e.scrollWidth > e.clientWidth + 2) { e.scrollLeft += ev.deltaY || ev.deltaX; ev.preventDefault(); } }, { passive: false });
    this.step = this.step.bind(this); this.fit(); requestAnimationFrame(this.step);
  }
  /** 창 크기에 맞춰 카드 자리를 도트에 맞게 나눈다 */
  fit() {
    const d = devicePixelRatio || 1, u = VP.w / 960, D = 2 * dotOf(u), key = [D, d, VP.w, VP.h].join(); if (key === this.key) return; Object.assign(this, { key, D, d }); const px = v => v * D / d + 'px', U = v => round(v * u * d / D), n = this.L.length, m = min(4, n), W = floor(VP.w * d / D), gap = U(14), w = floor((W - 2 * U(16) - gap * (m - 1)) / m), x0 = W - w * m - gap * (m - 1) >> 1, h = U(472), cut = round(h * .615), ct = U(46);
    this.y0 = U(54); this.e.style.top = px(this.y0); this.e.style.height = px(h);
    for (const c of this.L) { const { el, cv, X } = c; Object.assign(c, { w, h, cut, x: x0 + c.i * (w + gap) }); Object.assign(el.style, { left: px(c.x), top: 0, width: px(w), height: px(h) }); cv.width = w; cv.height = h; cv.style.width = px(w); cv.style.height = px(h); c.im = X.createImageData(w, h); c.o = new Uint32Array(c.im.data.buffer); this.carve(c, ct);
      const M = el.querySelector('.mpf'), e = ct, f = ct * CUT, i = 2; M.style.height = px(cut); M.style.clipPath = `polygon(${[[f + i, i], [w - f - i, i], [w - i, e + i], [w - i, cut], [i, cut], [i, e + i]].map(([x, y]) => px(x) + ' ' + px(y)).join()})`; el.querySelector('.mcp').style.top = px(cut + 3); c.core?.fit(w, cut, px); }
    if (n > m) { let s = this.e.querySelector('.mend'); if (!s) { s = document.createElement('i'); s.className = 'mend'; this.e.append(s); } s.style.left = px(x0 * 2 + n * (w + gap) - gap - 1); }
  }
  /** 보석을 깎는다: 바깥 먹선, 비탈 셋, 안쪽 먹선, 그 아래는 글자가 놓이는 유리 */
  carve(c, ct) {
    const { w, h, cut, o } = c, [R, S] = GEM[c.k].map(L => L.map(C)), f = ct * CUT; c.R = R; c.ct = ct; c.bz = []; c.cg = c.put = c.cr = c.sky = 0; o.fill(0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, r = w - 1 - x, b = h - 1 - y, q = [y, (x + y * CUT - f) / LEAN, x, (x + b * CUT - f) / LEAN, b, (r + b * CUT - f) / LEAN, r, (r + y * CUT - f) / LEAN]; let s = 0; for (let k = 1; k < 8; k++) if (q[k] < q[s]) s = k; const z = floor(q[s] + 1e-6); if (z < 0) continue;
      if (z === 0 || z === 4) { o[i] = INK; continue; } if (z < 4) { c.bz.push([i, z === 1 ? TONE[s][0] : z === 2 ? max(1, TONE[s][0] - 1) : TONE[s][1], x + y * CUT, x, y]); continue; }
      if (y < cut) { if (z === 5) o[i] = 0x55170d0d; continue; } const g = (floor((x * CUT + y) / 24) + floor((y - x * .35) / 33)) & 3; o[i] = S[g];
    }
    // 그림과 글 사이의 띠와 한가운데에 박힌 작은 보석
    const pt = (x, y, col) => { o[y * w + x] = col; }; for (let x = 5; x < w - 5; x++) { pt(x, cut - 1, INK); pt(x, cut + 2, INK); c.bz.push([cut * w + x, 4, x + cut * CUT, x, cut], [(cut + 1) * w + x, 2, x + cut * CUT, x, cut + 1]); }
    const cx = w >> 1, W = 6, H = 10; for (let y = -H - 1; y <= H + 1; y++) for (let x = -W - 1; x <= W + 1; x++) { const k = abs(x) / (W + .4) + abs(y) / (H + .4); if (k > 1.2) continue; const X = cx + x, Y = cut + y, i = Y * w + X; c.bz = c.bz.filter(v => v[0] !== i); if (k > 1) { o[i] = INK; continue; } c.bz.push([i, x === 0 ? 5 : y < 0 ? (x < 0 ? 4 : 3) : x < 0 ? 3 : 2, X + Y * CUT, X, Y]); }
    c.cx = cx; c.cy = c.core ? (cut >> 1) + 2 : cut >> 1; if (c.lock) this.cage(c); c.bz = c.bz.map(([i, k, g, x, y]) => [i, k, g, turn(y - c.cy, x - cx)]); c.sig = '';
  }
  /** 결정 창살과 자물쇠. 기둥은 육각기둥이라 세 면이 보인다. put 은 도트마다 [밝기, x, y, 재질(0 결정, 1 금, 2 자물쇠 결정, 3 자물쇠 금), 어느 부분] */
  cage(c) {
    const { w, cut, o, cx } = c, half = (w >> 1) - 15, n = 1 + max(1, round(half / 23)), gap = half / max(1, n - 1), X = [], put = c.put = new Map(); let part = ''; for (let i = 0; i < n; i++) { const d = round(gap * i); X.push(d); if (d) X.push(-d); } X.sort((a, b) => abs(a) - abs(b));
    const ink = (x, y) => put.set(y * w + x, [0, x, y, 0, part]), pt = (x, y, k, m = 0) => put.set(y * w + x, [k, x, y, m, part]), r = seed(91); c.cr = [[], [], []];
    X.forEach((d, q) => {
      part = 'p' + q; const x0 = cx + d, y0 = 9 + round(abs(d) * .16) + (abs(d) > half - 6 ? 3 : 0), y1 = cut - 2, at = [4, 5, 3, 3, 3, 2, 1]; // 왼쪽 면, 모서리, 앞면, 모서리, 오른쪽 면
      for (let y = y0; y <= y1; y++) { const j = y - y0, hw = min(4, ceil(j * CUT)); for (let u = -hw; u <= hw; u++) { const x = x0 + u; if (abs(u) === hw) { ink(x, y); continue; } if (j < 7) { const e = round(j * .24); pt(x, y, u < -e ? 5 : u <= e ? (u === -e ? 5 : 4) : 2); } else pt(x, y, j === 7 ? (u < -1 ? 5 : u < 2 ? 4 : 2) : at[u + 3]); } }
      // 앞면에 어린 결: 비스듬한 짧은 빛
      for (let k = 0; k < 4; k++) { const y = y0 + 16 + floor(r() * (y1 - y0 - 26)); for (let i = 0; i < 3; i++) pt(x0 + 1 - i, y + i, k & 1 ? 2 : 4); }
      // 금이 가는 길: 곧은 마디가 지그재그로 이어진 한 도트 선이 아래에서 위로 달린다. 마디가 꺾이는 곳에서 잔금이 갈라진다
      const L = [], end = y0 + 5 + floor(r() * 12); let u = 0, v = r() < .5 ? 1 : -1, y = y1; while (y > end) { const m = 6 + floor(r() * 6), up = r() < .2; for (let i = 0; i < m && y > end; i++, y--) { if (!up && i % 3 && abs(u + v) < 3) u += v; L.push(y * w + x0 + u); } if (r() < .62) for (let i = 1; i < 6 && abs(u + v * i) < 4; i++) L.push((y + 1 + i) * w + x0 + u + v * i); v = -v; } c.cr[min(2, (q + 1) >> 1)].push(L);
    });
    // 창살을 묶는 금빛 가로대 둘
    [27, cut - 20].forEach((y0, q) => { part = 'r' + q; for (let x = 5; x < w - 5; x++) { ink(x, y0); pt(x, y0 + 1, 4, 1); pt(x, y0 + 2, 3, 1); pt(x, y0 + 3, 2, 1); ink(x, y0 + 4); } for (const d of X) if (d || !q) for (let v = -4; v <= 4; v++) for (let u = -3; u <= 3; u++) { const k = abs(u) / 2.6 + abs(v) / 3.6; if (k > 1.32) continue; k > 1 ? ink(cx + d + u, y0 + 2 + v) : pt(cx + d + u, y0 + 2 + v, u === 0 && v < 1 ? 5 : v < 0 ? (u < 0 ? 5 : 4) : u < 0 ? 3 : 2, 1); } });
    // 자물쇠: 금테를 두른 보석 한가운데에 열쇠 구멍
    part = 'l'; const W = 9.6, H = 16, ly = c.ly = cut - 6; for (let v = -17; v <= 17; v++) for (let u = -11; u <= 11; u++) { const k = abs(u) / W + abs(v) / H, x = cx + u, y = ly + v; if (k > 1.13) continue; if (k > 1) { ink(x, y); continue; } if (k > .74) { pt(x, y, v < 0 ? (u < 0 ? 5 : 4) : u < 0 ? 3 : 2, 3); continue; } if (k > .64) { ink(x, y); continue; } if (v < 1 ? hypot(u, v + 2) < 2.4 : v < 6 && abs(u) < 2) ink(x, y); else pt(x, y, v < -1 ? (u < 0 ? 5 : 4) : u < 0 ? 3 : 2, 2); }
    // 자물쇠의 금: 열쇠 구멍에서 모서리로
    [[[0, 0], [3, -4], [2, -8], [5, -9]], [[0, 0], [-3, 3], [-2, 7], [-4, 9], [-3, 13]], [[0, 0], [-4, -3], [-3, -7], [-1, -13]], [[0, 2], [4, 4], [3, 8], [1, 14]]].forEach((K, q) => { const L = []; for (let i = 1; i < K.length; i++) { const [a, b] = K[i - 1], [e, f] = K[i], m = max(abs(e - a), abs(f - b)); for (let j = i > 1 ? 1 : 0; j <= m; j++) L.push((ly + round(b + (f - b) * j / m)) * w + cx + round(a + (e - a) * j / m)); } L.fine = 1; c.cr[min(2, q)].push(L); });
    c.bz = c.bz.filter(v => !put.has(v[0])); c.cg = []; for (const [i, [k, x, y, m]] of put) { o[i] = INK; if (k) c.cg.push([i, k, x + y * CUT, m]); }
  }
  /** 눌렀을 때: 창살이 번뜩인다 */
  jolt(a) { const c = this.L.find(c => c.a === a); if (c) c.hit = 1; }
  /** 잠긴 카드가 처음 열리는 장면. 금이 세 번 가고 산산이 깨진다. on(무엇, 몇째) 로 때를 알린다: hit 금, open 깨지는 순간 */
  crack(a, on) { const c = this.L.find(c => c.a === a); if (c?.lock) this.show = { c, on, t: 0, n: 0 }; }
  /** 장면을 기다리지 않고 바로 깨뜨린다. 보여 주는 중이 아니면 거짓 */
  hurry() { const S = this.show; if (!S || S.n > 3) return false; S.t = max(S.t, BEAT[3] - .001); return true; }
  /** 금 간 자리로 빛이 샌다. 금은 아래에서 위로 달리고, 창살 뒤에서는 자물쇠를 가운데로 빛살이 번진다 */
  leak(c, n) {
    const { o, R, w, cut, cx, ly, put } = c, T = this.show.t, B = [0xffffff & R[2], 0xffffff & R[3]]; c.sky ||= (() => { const L = [], f = c.ct * CUT; for (let y = 5; y < cut - 1; y++) for (let x = max(5, ceil(f + 5.8 - y * CUT)), e = w - x; x < e; x++) { const i = y * w + x; if (!put.has(i)) { const a = ((atan2(y - ly, x - cx) / TAU + 1) % 1) * 46, q = abs(a % 1 - .5) * 2, k = floor(a) * 7 % 5; L.push([i, k < 3 ? (.5 + k * .22) * (1 - q * 1.15) : 0, hypot(x - cx, y - ly), o[i]]); } } return L; })();
    const far = [0, 62, 104, 158][n] * min(1, .35 + (T - BEAT[n - 1]) / .16); for (const [i, k, r, z] of c.sky) { const v = k * (1 - r / far) * (1.1 + n * .3) + max(0, 1 - r / (far * .42)) * .5; o[i] = v > .52 ? 0xa8000000 + B[1] : v > .3 ? 0x80000000 + B[0] : v > .12 ? 0x48000000 + B[0] : z; }
    for (let q = 0; q < n; q++) for (const L of c.cr[q]) { const m = min(1, (T - BEAT[q]) / .11) * L.length; for (let i = 0; i < m; i++) { const p = L[i], old = n - q; if (!put.has(p)) continue; if (!L.fine) for (const k of [1, -1]) if (put.get(p + k)?.[0] && o[p + k] !== WHITE) o[p + k] = old > 1 ? R[4] : k > 0 ? R[0] : o[p + k]; o[p] = WHITE; } }
  }
  /** 창살이 깨지는 순간: 조각과 빛을 온 화면에 흩뿌린다 */
  burst() {
    const S = this.show, { c } = S, { w, o, cx, cut } = c, r = random, d = this.d, D = this.D, W = ceil(VP.w * d / D), H = ceil(VP.h * d / D), cv = document.createElement('canvas'), ox = c.x - round(this.e.scrollLeft * d / D), oy = this.y0, P = {}, cuts = {};
    for (const [, [k, x, y, m, part]] of c.put) { let id = part; if (part[0] === 'p') { const L = cuts[part] ||= Array.from({ length: 14 }, (_, i) => 12 + i * 10 + r() * 6), J = [0, 2, 1, -1, -2, 0, 2, 1, -1][(x + 90) % 9]; id += ':' + L.filter(v => v < y + J).length; } else if (part[0] === 'r') id += ':' + floor((x + (part === 'r1' ? 7 : 0)) / 17); else id += ':' + (x < cx ? 0 : 1) + (y < c.ly ? 0 : 1); (P[id] ||= []).push([x, y, k, m & 1]); }
    S.P = Object.values(P).filter(L => L.length > 5).map(L => { let sx = 0, sy = 0; for (const [x, y] of L) { sx += x; sy += y; } const X = round(sx / L.length), Y = round(sy / L.length), R = ceil(max(...L.map(([x, y]) => hypot(x - X, y - Y)))) + 1, n = R * 2 + 1, g = new Int8Array(n * n); for (const [x, y, k, m] of L) g[(y - Y + R) * n + x - X + R] = k ? k + m * 8 : -1; const a = atan2(Y - cut * .62, X - cx + (r() - .5) * 16), v = 70 + r() * 150; return { x: X + ox, y: Y + oy, R, n, g, vx: cos(a) * v * 1.25, vy: sin(a) * v - 60 - r() * 70, a: 0, w: (r() - .5) * 15, f: 0, q: 3 + r() * 9, l: .9 + r() * .7, t: 0 }; });
    S.dust = Array.from({ length: 70 }, () => { const a = r() * TAU, v = 40 + r() * 210; return { x: ox + cx + (r() - .5) * w * .6, y: oy + r() * cut, vx: cos(a) * v, vy: sin(a) * v - 50, l: .4 + r() * .9, t: 0, z: r() < .3 ? 1 : 0 }; }); S.ray = Array.from({ length: 13 }, (_, i) => [(i + r() * .6) / 13 * TAU, .3 + r() * .7]);
    cv.className = 'brk'; cv.width = W; cv.height = H; cv.style.width = W * D / d + 'px'; cv.style.height = H * D / d + 'px'; this.e.after(cv); const X = cv.getContext('2d'), im = X.createImageData(W, H); Object.assign(S, { cv, X, im, ox, o: new Uint32Array(im.data.buffer), W, H, x: ox + cx, y: oy + (cut >> 1) }); c.lock = 0; c.hit = 0; this.carve(c, c.ct); c.at = this.t;
  }
  shards(dt) {
    const S = this.show, { o, W, H, c, x: X, y: Y } = S, { R, w, cut, i: q } = c, t = S.b += dt, P = (x, y, k) => { if (x >= 0 && y >= 0 && x < W && y < H) o[y * W + x] = k; }; o.fill(0);
    // 번쩍: 그림 자리가 하얗게 찼다가 걷힌다
    if (this.set.flash && t < .2) { const k = t < .07 ? WHITE : R[4], f = c.ct * CUT; for (let y = 5; y < cut - 1; y++) { const e = max(5, ceil(f + 5.8 - y * CUT)); for (let x = e; x < w - e; x++) if (t < .13 || (x + y & 1)) P(S.ox + x, this.y0 + y, k); } }
    // 뻗는 빛: 뿌리는 굵고 끝은 가늘다. 물결은 보석 모양 그대로 한 번, 뒤따라 옅게 한 번
    if (t < .26) for (const [a, l] of S.ray) { const p = t / .26, L = (60 + 96 * l) * (1 - (1 - p) ** 3), s = L * p, ux = cos(a), uy = sin(a), m = max(abs(ux), abs(uy)); for (let q = max(16, s) * m; q < L * m; q++) { const e = q / m, x = round(X + ux * e), y = round(Y + uy * e), z = 1 - e / L; P(x, y, z > .25 ? WHITE : R[4]); if (z > .4) { const [u, v] = abs(ux) > abs(uy) ? [0, 1] : [1, 0]; P(x + u, y + v, R[4]); if (z > .7) P(x - u, y - v, R[4]); } } }
    for (const [dl, v, big] of [[0, 5, 4.6], [.1, 3, 3.6]]) { const p = (t - dl) / .4; if (p < 0 || p > 1) continue; const z = 1.8 + (1 - (1 - p) ** 2.6) * big, hw = 18 * z, hh = 28.5 * z, k = R[max(1, round(v * (1 - p * .55)) - 1)], n = p < .3 ? 3 : p < .6 ? 2 : 1; for (let y = -floor(hh); y <= hh; y++) { const x = round(hw * (1 - abs(y) / hh)); for (const s of [1, -1]) for (let e = 0; e < n; e++) { if (p > .72 && (x + y & 1) || x < e) continue; P(X + (s > 0 ? x - e : e - 1 - x), Y + y, e ? R[max(1, min(4, 5 - n + e) - 1)] : k); } } }
    for (const s of S.dust) { s.t += dt; if (s.t > s.l) continue; s.vx *= 1 - dt * 1.6; s.vy += 150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const p = s.t / s.l, x = round(s.x), y = round(s.y), k = R[p < .35 ? 4 : p < .7 ? 3 : 2]; P(x, y, k); if (s.z && p < .6) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(x + u, y + v, R[3]); }
    // 돌면서 떨어지는 조각. 넓은 면이 보일 때마다 번쩍인다
    for (const s of S.P) { s.t += dt; if (s.t > s.l) continue; s.vy += 330 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt; s.f += s.q * dt; const z = cos(s.f), fx = (abs(z) < .22 ? .22 : abs(z)) * (z < 0 ? -1 : 1), up = abs(z) > .93 ? 1 : 0, ca = cos(s.a), sa = sin(s.a), x0 = round(s.x), y0 = round(s.y), thin = s.t > s.l * .8; for (let v = -s.R; v <= s.R; v++) for (let u = -s.R; u <= s.R; u++) { const a = round((u * ca + v * sa) / fx) + s.R, b = round(v * ca - u * sa) + s.R; if (a < 0 || b < 0 || a >= s.n || b >= s.n) continue; const k = s.g[b * s.n + a]; if (!k || thin && (x0 + u + y0 + v & 1)) continue; P(x0 + u, y0 + v, k < 0 ? INK : (k > 8 ? GOLD : R)[min(5, (k & 7) + up) - 1]); } }
    const j = this.set.shake * max(0, 1 - t / .38); this.e.style.transform = j ? `translate(${round(sin(t * 74) * 2.4 * j) * this.D / this.d}px,${round(cos(t * 61) * 2 * j) * this.D / this.d}px)` : '';
    S.X.putImageData(S.im, 0, 0); if (t > 1.7) { S.cv.remove(); this.show = 0; }
  }
  step(now) {
    if (!this.e.isConnected) { this.show?.cv?.remove(); return; } requestAnimationFrame(this.step); if (now - this.last < (this.show ? 14 : 30)) return; const dt = min(.06, (now - this.last) / 1000); this.last = now; if (!this.top()) return; this.fit(); this.tick(dt); this.draw();
  }
  tick(dt) {
    this.t += dt; this.core?.tick(dt, this.hot === 'core'); for (const c of this.L) if (c.hit > 0) c.hit = max(0, c.hit - dt * 4.5); const S = this.show; if (!S) return; if (S.n > 3) { this.shards(dt); return; }
    if (!S.n && document.querySelector('.curt')) return; // 전투에서 나와 화면이 밝아지는 동안은 기다린다
    S.t += dt; if (S.t > BEAT[S.n]) { S.n++; if (S.n > 3) { S.b = 0; this.burst(); S.on('open'); } else { S.c.hit = 1; S.on('hit', S.n - 1); } }
    // 금이 갈 때마다 카드가 도트 단위로 떨린다
    const h = S.c.hit, j = this.set.shake && h > 0 && S.n < 4 ? round(sin(h * 26) * h * (.6 + S.n * .6)) : 0; S.c.el.style.transform = j ? `translateX(${j * this.D / this.d}px)` : '';
  }
  draw() {
    // 저마다 차례를 두고 빛이 비스듬히 훑고 지나간다. 마우스와 상관없이 5초마다 저절로
    for (const c of this.L) {
      const k = (this.t + 1.2 - c.g0) % 5 * 230 - 10, on = c.a === this.hot, jt = c.hit > .5 ? 1 : 0, n = c.lock && this.show?.c === c ? this.show.n : 0, g = !c.lock && k < (c.w + c.h) * 1.1 ? round(k) : -99, up = on ? 1 : 0, sig = g + ':' + up + jt + n; if (sig === c.sig && !c.core && !n) continue; c.sig = sig; const { o, R, core } = c;
      const lit = G => { const m = G - g; return m > 0 && m < 7 ? 2 : m > 9 && m < 12 ? 1 : 0; }, Au = GOLD;
      if (core) {
        const { S, E, pow } = core; for (const [i, v, G, a] of c.bz) { const s = S[a] * E, l = max(1, v - c.soon) + up + lit(G) + (s > .5 ? 1 : 0) + (s > .85 ? 1 : 0) + (pow > .5 ? 1 : 0); o[i] = PX[fam[a] * 8 + min(l > 5 ? 6 : 5, l)]; }
      } else {
        const dim = c.lock ? 1 : 0; for (const [i, v, G] of c.bz) o[i] = R[max(1, min(5, v - dim + up + lit(G))) - 1]; for (const [i, v, G, m] of c.cg || []) o[i] = (m & 1 ? Au : R)[max(1, min(5, v + jt + (m ? 0 : up - 1))) - 1];
        if (n) this.leak(c, n);
      }
      c.X.putImageData(c.im, 0, 0);
    }
    this.core?.draw();
  }
}
