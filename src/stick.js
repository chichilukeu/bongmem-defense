// 얼굴에 붙는 것(요한의 신문)의 자리. 봉멤이 숨 쉬고 걷고 때리며 머리가 움직이면 그만큼 따라간다.
import { heroSet } from './art/heroes.js';
/** 서 있는 그림에서 얼굴의 한가운데: 발에서 [앞으로 몇 도트, 위로 몇 도트] */
const FACE = { gaho: [2, 36], gekos: [2, 36], bia: [3, 32], heiyo: [3, 40], temur: [2, 36], mikaelin: [3, 31], mikaela: [1, 32], tesmer: [0, 35], haesoo: [2, 33], anna: [3, 32], omae: [2, 36], hazel: [4, 34], bongsik: [1, 36], qupi: [3, 31], cecilia: [3, 33], ihyeong: [2, 27], haetnyang: [3, 33], nezumi: [2, 32], songpan: [2, 36], gangja: [3, 35], luciel: [2, 34], shopshop: [2, 30], sora: [4, 33], myoyeon: [2, 32], harua: [3, 32], kano: [2, 34], haeparin: [2, 33], rir: [3, 32], pakkang: [2, 33], reuni: [2, 32], yeool: [3, 31] }, MID = [2, 33], STILL = [0, 0];
export const faceOf = id => FACE[id] || MID;
const SEEN = new Map(), near = (a, b) => a === b || Math.abs((a & 255) - (b & 255)) + Math.abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.abs((a >> 16 & 255) - (b >> 16 & 255)) < 54;
const RING = []; for (let j = -12; j < 15; j++) for (let i = -14; i < 15; i++) RING.push([i, j, Math.abs(i) + Math.abs(j)]); RING.sort((a, b) => a[2] - b[2]);
/** 서 있는 그림의 얼굴 언저리를 이 장면에서 찾아, 머리가 옮겨 간 만큼을 돌려준다 */
const seek = (id, P) => {
  const B = heroSet(id).idle[0], [fx, fy] = faceOf(id), X = Math.round(B.a0[0] + fx), Y = Math.round(B.a0[1] - fy), L = []; for (let y = Y - 9; y < Y + 9; y += 2) for (let x = X - 12; x < X + 12; x += 2) { const c = B.c[y * B.w + x]; if (c) L.push([x - B.a0[0], y - B.a0[1], c]); }
  const ax = Math.round(P.a0[0]), ay = Math.round(P.a0[1]), N = L.length, { w, h, c } = P;
  // 가까운 자리부터 맞춰 보고, 지금까지 찾은 것보다 나을 수 없으면 바로 그만둔다
  let best = -1, at = STILL; for (const s of RING) { const cost = s[2] * .15; let miss = N - cost - best; if (miss <= 0) break; for (let k = 0; k < N; k++) { const q = L[k], u = q[0] + ax + s[0], v = q[1] + ay + s[1], p = u >= 0 && v >= 0 && u < w && v < h && c[v * w + u]; if (!(p && near(p, q[2])) && --miss <= 0) break; } if (miss > 0) { best += miss; at = s; } } return best < N * .42 ? STILL : at;
};
/** r 지금 그린 장면(그림판의 한 칸), F 그림판. 장면마다 한 번만 찾는다 */
export const lean = (id, r, F) => { let M = SEEN.get(id); if (!M) { SEEN.set(id, M = new Map()); const S = heroSet(id); for (const a in S) if (F[`${id}.${a}`] && S[a]?.length) F[`${id}.${a}`].forEach((q, k) => M.set(q, S[a][k])); } const v = M.get(r); if (!v) return STILL; if (Array.isArray(v)) return v; const d = seek(id, v); M.set(r, d); return d; };
