// 마계: 보통·어려움과 같은 맵에 붉은 달이 뜨는 난이도. 규칙은 sim.js 가 S.hell 일 때만 부른다. 숫자는 K 하나에 모아 둔다.
import { turns, WK, jinx, up4 } from './foes.js';
import { LANES, TOTAL, CUR, along, cx, cy, TW, TH, GX, GY, COLS, ROWS, kind } from './field.js';
const { PI, min, max, floor, random, hypot, abs, cos, sin } = Math;
export const K = {
  moon: 6, rush: .57, fast: [1.2, 1.15, 1.1, 1.1, 1.2], more: 1, gw: 12, ghost: .28, hp: 1.04, big: { philotos: .97 }, // 붉은 달이 뜨는 간격(웨이브), 몰려오는 시간, 막마다의 걸음(배), 덤으로 오는 정예, 우두머리 그림자가 오는 웨이브와 그 체력, 어려움에 견준 적의 체력, 우두머리마다 따로 곱하는 체력
  ring: 12, run: 3, dash: 1.9, dashb: 1.35, // 1막 종소리: 몇 초마다, 몇 초 동안, 적과 우두머리의 걸음(배)
  close: .7, // 2막 커닝 금지: 붙어 선 봉멤의 공격 속도
  sprout: 5, back: .25, most: 10, // 3막 붉은 싹: 되살아나는 시간과 체력, 한꺼번에 돋는 수
  fog: [[.3, .38], [.62, .7]], near: 58, rest: [0, .05, .08], // 4막 도깨비 안개: 길의 어디(0 입구, 1 덩어리)에 끼는가, 안개에 선 봉멤이 때리는 거리, 안개 속에서 1초에 채우는 체력(보통 적, 정예, 우두머리)
  bomb: [3.35, 5], warn: 2, burnE: .1, burnB: .05, burnU: .2, stun: 2, // 5막 불비: 간격(10초에 두세 개), 미리 달아오르는 시간, 보통 적·정예와 우두머리·봉멤이 잃는 체력, 봉멤이 기절하는 시간
  wv: 1.2, wsk: 5.5, wp: 1.2, honey: .015, merge: .035, // 우두머리 각성: 걸음, 스킬 간격, 쓰러졌다 일어나는 시간, 꿀 하나와 봉신 하나가 채우는 체력
  sk: .25, smax: 2, drop: .1, // 달 조각: 느는 크기(첫째는 공격력, 둘째는 공격 속도), 한 명에게 붙는 수, 정예가 떨굴 확률
};
export const red = (S, w) => w % K.moon === 0, haste = S => K.fast[S.ch] ?? K.fast;
const up = (S, k, n = 1) => { S.rec[k] = (S.rec[k] || 0) + n; };
// ---------- 막마다의 규칙 ----------
/** 1막: 종이 울리는 동안 적이 뛴다. 우두머리에게 가는 중인 적은 after 가 옮긴다 */
export const pace = (S, m) => m.nurse ? 0 : S.bell > 0 ? m.big === 2 ? K.dashb : K.dash : 1;
/** 2막: 상하좌우 네 칸에 다른 봉멤이 붙어 있는가 */
export const close = (S, u) => S.units.some(a => a !== u && abs(a.c - u.c) + abs(a.r - u.r) === 1);
/** 손 빠르기: 커닝 금지에 걸리면 느려지고, 달 조각 둘을 쥐면 빨라진다 */
export const hand = (S, u) => (S.red && S.ch === 1 && close(S, u) ? K.close : 1) * swift(u);
/** 4막: 안개는 붉은 달과 상관없이 늘 낀다. 안개가 낀 구간인가. d 걸어온 거리, g 입구 */
const inFog = (d, g) => { const q = (d - g) / (TOTAL - g); return K.fog.some(([a, b]) => q > a && q < b); };
export const foggy = (S, m) => S.ch === 3 && !m.air && inFog(m.d, m.g);
/** 안개 속의 적은 안개에 함께 선 봉멤이 막고 있거나 바로 앞에 있을 때만 맞는다. 고봉은 언제나 때린다(set 이 없다) */
export const veiled = (S, u, m) => foggy(S, m) && m.blk !== u && !(u.pd && inFog(u.pd, LANES[u.ln].gate) && S.dist(u, m) < K.near);
/** 별 조건에 쓴다: mist 안개에 한 번이라도 들어갔나, out 마지막 안개까지 지나왔나 */
const walked = (S, m) => { if (m.out) return; const q = (m.d - m.g) / (TOTAL - m.g); if (q > K.fog[0][0]) m.mist = 1; if (q >= K.fog.at(-1)[1]) { m.out = 1; up(S, 'out'); } };
/** 안개 속의 정예와 우두머리는 체력을 채운다. 숫자는 1초에 한 번, 그동안 채운 만큼 뜬다 */
const rest = (S, dt) => { for (const m of S.mobs) { if (m.dead) continue; walked(S, m); if (!m.big) continue; const on = foggy(S, m) && S.hit(m) && m.hp < m.mhp; m.mend = max(0, min(1, (m.mend || 0) + (on ? dt : -dt) * 4)); if (on) { const v = min(m.mhp - m.hp, m.mhp * K.rest[m.big] * dt); m.hp += v; m.mv = (m.mv || 0) + v; m.mt = (m.mt || 0) + dt; if (random() < dt * 5) S.bit('f.cross', m.X + (random() - .5) * 44, m.Y - m.top * (.2 + random() * .5), -PI / 2, 26, .8); } if (m.mv > 0 && (m.mt >= 1 || !on)) { if (m.mv >= 1) S.num(floor(m.mv), 'healn', m.X, m.Y - m.top * (m.big === 2 ? .66 : .36)); m.mv = m.mt = 0; } } };
/** 적이 쓰러졌다: 별 조건을 세고, 3막에서는 싹이 돋고, 정예는 가끔 달 조각을 떨군다 */
export const fell = (S, m) => {
  if (m.big === 1 && random() < K.drop) gain(S, m.X, m.Y, m.top);
  if (m.big === 2) { if (m.ghost) S.rec.shade = S.t - m.t0; else if (m.woke) S.rec.woke = S.t - m.woke; }
  if (foggy(S, m)) up(S, 'fog'); if (S.ch === 3 && m.big === 1 && !m.mist) up(S, 'pre');
  if (!S.red) return; if (S.ch === 0 && S.bell > 0) up(S, 'bell'); if (S.burning) up(S, 'lava');
  if (S.ch !== 2 || m.big || m.air || m.free || S.sprouts.length >= K.most) return; S.sprouts.push({ id: m.id, d: m.d, ln: m.ln, X: m.X, Y: m.Y, w: m.wv, t: 0 }); S.snd('sprout', .4, .9 + random() * .2);
};
/** 5막: 불비가 떨어질 수 있는 자리들 [{ d 걸어온 거리, X, Y }]. 길에서 이어진 두 칸의 사이, 곧 길 한가운데다. 2×2칸이 길 양옆의 땅에 반 칸씩 걸친다. 덩어리에 걸치는 자리는 뺀다 */
const SPOT = {}, spots = w => SPOT[CUR + w] ||= (() => { const L = []; let p; for (let d = LANES[w].gate; d < TOTAL; d += 2) { const [x, y] = along(d, w), c = floor((x - GX) / TW), r = floor((y - GY) / TH); if (p && (c !== p[0] || r !== p[1])) { const b = { d, X: (cx(c) + cx(p[0])) / 2, Y: (cy(r) + cy(p[1])) / 2 }; let o = min(c, p[0], r, p[1]) < 0 || max(c, p[0]) >= COLS || max(r, p[1]) >= ROWS; for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) if (kind(p[0] + i, p[1] + j) === 'O' && over(b, p[0] + i, p[1] + j)) o = 1; if (!o) L.push(b); } p = [c, r]; } return L; })();
/** 칸이 불비의 2×2칸에 조금이라도 걸치는가 */
const over = (b, c, r) => abs(cx(c) - b.X) < TW * 1.5 - 1 && abs(cy(r) - b.Y) < TH * 1.5 - 1;
/** 불비가 떨어졌다: 2×2칸 안의 적과 거기에 걸친 봉멤이 함께 다치고 봉멤은 기절한다. 길 옆의 봉멤은 우두머리에게만 쓰러지므로 불비로는 쓰러지지 않는다 */
const burn = (S, b) => {
  S.burning = 1; for (const m of [...S.mobs]) if (S.hit(m) && !m.air && abs(m.X - b.X) < TW + m.r * .4 && abs(m.Y - 8 - b.Y) < TH) S.as(0, () => S.hurt(m, m.mhp * (m.big ? K.burnB : K.burnE), { sure: 1, all: 1, hit: 'fire', big: 1 })); S.burning = 0;
  for (const u of [...S.units]) if (over(b, u.c, u.r)) { const sh = u.sh > 0; if (S.wound(u, u.pd ? u.max * K.burnU : min(u.max * K.burnU, max(0, u.hp - 1)), 0, 1)) S.jinx(u, 'daze', K.stun, sh); }
};
export function tick(S, dt) {
  const was = S.red; S.red = S.wave > 0 && red(S, S.wave) && !(S.clear && S.wave < S.waves) ? 1 : 0; S.sprouts ||= []; S.falls ||= []; S.rec.near = S.rec.near || 0;
  if (was && !S.red) { S.bell = 0; gain(S, S.ox, S.oy + 6, 60); } if (S.red && !was) S.bellT = 4;
  if (S.ch === 0 && S.red) { S.bell = max(0, (S.bell || 0) - dt); if (S.mobs.length && (S.bellT -= dt) <= 0) { S.bellT = K.ring; S.bell = K.run; S.bellS = 0; for (const m of S.mobs) if (S.hit(m) && !m.blk && m.big < 2) S.fx('dust', m.X, m.Y, { p: 'earth' }); } if (S.bell > 0 && (S.bellS -= dt) <= 0) { S.bellS = 1.045; S.snd('bell', .55 + .35 * S.bell / K.run); } if (S.bell > 0 && random() < dt * 14) { const L = S.mobs.filter(m => S.hit(m) && !m.blk && !m.air && !(m.stun > 0)), m = L[floor(random() * L.length)]; if (m) S.fx('dust', m.X - m.face * 10, m.Y, { p: 'earth' }); } }
  if (S.ch === 3) rest(S, dt);
  if (S.ch === 1 && S.red) { const n = S.units.filter(u => close(S, u)).length; if (n > S.rec.near) S.rec.near = n; }
  if (S.sprouts.length) { for (const p of S.sprouts) { p.t += dt; for (const g of S.goats) if (hypot(g.X - p.X, (g.Y - p.Y) * 1.18) < g.r + 12) p.eat = 1; if (p.eat) { S.fx('puff', p.X, p.Y - 10, { p: 'grass' }); S.chips('rose', p.X, p.Y - 8, p.Y + 2, -PI / 2, 6, 150); S.snd('munch', .6); up(S, 'ate'); continue; } if (p.t >= K.sprout) { p.eat = 2; up(S, 'grown'); const e = S.spawn({ id: p.id, big: 0, w: p.w, ln: p.ln }); e.free = 1; e.d = p.d; e.hp = e.mhp * K.back; e.seen = 1; S.place(e); S.fx('poof', p.X, p.Y - 14); S.fx('wave', p.X, p.Y - 2, { p: 'rose' }); S.snd('burst', .5); } } S.sprouts = S.sprouts.filter(p => !p.eat); }
  if (S.ch === 4 && S.red && S.mobs.length) { S.bt = (S.bt ?? 2) - dt; if (S.bt <= 0) { S.bt = K.bomb[0] + random() * (K.bomb[1] - K.bomb[0]); const L = S.units.filter(u => u.pd && u.block), M = S.mobs.filter(m => S.hit(m) && !m.air), t = random() < .5 && L.length ? L[floor(random() * L.length)] : M.length ? M[floor(random() * M.length)] : L[0]; if (t) { const d = t.pd || min(TOTAL - 30, t.d + 30), P = spots(t.ln || 0), i = P.findIndex(p => p.d >= d), L = i < 0 ? P.slice(-1) : P.slice(max(0, i - 1), i + 1), b = L[floor(random() * L.length)]; S.falls.push({ X: b.X, Y: b.Y, t: 0 }); S.snd('crackle', .5); } } }
  for (const b of S.falls) { b.t += dt; if (b.t < K.warn || b.on) continue; b.on = 1; S.shake(.35); S.fx('boom', b.X, b.Y - 10); S.chips('fire', b.X, b.Y - 8, b.Y + 6, -PI / 2, 14, 220); S.light(b.X, b.Y - 10, 130, '#ff9a40', .4); S.snd('lava', .8); burn(S, b); } S.falls = S.falls.filter(b => b.t < K.warn + .85);
}
/** 적이 걸은 뒤: 깨어난 우두머리의 새 기술이 이어지는 움직임 */
export const after = (S, dt) => { for (const m of S.mobs) if (!m.dead) { if (m.sky > 0) soar(S, m, dt); if (m.wild) charge(S, m, dt); if (m.nurse) carry(S, m, dt); if (S.bell > 0 && !m.blk && !(m.stun > 0)) m.jog = (m.jog || 0) + dt * .7; } };
// ---------- 달 조각 ----------
/** 달 조각 하나를 얻는다: 그 자리에서 튀어 올라 화면 위의 표시로 날아간다 */
export const gain = (S, X, Y, top = 40) => { S.shards = (S.shards || 0) + 1; up(S, 'shard'); const a = X < 480 ? 1 : -1; S.loot.push({ f: 'mshardb', X0: X, Y0: Y - top * .55, X: max(40, min(920, X + a * (20 + random() * 14))), Y: max(150, Y + 2), x: X, y: Y - top * .55, t: 0 }); S.snd('shard', .8); };
/** 고른 봉멤에게 붙인다 */
export const give = (S, u) => { if (!(S.shards > 0) || (u.moon || 0) >= K.smax) return 0; S.shards--; u.moon = (u.moon || 0) + 1; u.born = .5; S.fx('lvup0', u.X, u.Y + 4); S.fx('wave2', u.X, u.Y - 4, { p: 'rose' }); S.chips('rose', u.X, u.Y - 24, u.Y, -PI / 2, 10, 190); S.light(u.X, u.Y - 16, 110, '#ff8a70', .5); S.snd('blood', .9); return 1; };
/** 공격력(과 치료량): 첫 달 조각이 올린다 */
export const might = u => u.moon > 0 ? 1 + K.sk : 1;
/** 두 번째 달 조각: 공격 속도(비아트리체는 일벌의 공격 속도) */
export const swift = u => u.moon > 1 ? 1 + K.sk : 1;
// ---------- 우두머리 각성 ----------
/** 체력이 절반 아래로 떨어지면 한 번 쓰러졌다가 깨어난다. 깨어나면 새 기술부터 쓴다 */
export const wake = (S, m) => { if (m.woke || m.big !== 2 || m.hp > m.mhp * .5) return; m.woke = S.t; m.nap = K.wp; m.v *= m.id === 'ilbeol' ? 1 : K.wv; /* 여왕은 꿀을 부르느라 빨라지지 않는다 */ m.rc = min(m.rc ?? 9, 2.2); m.sk = (WK.at[m.id] ?? turns(m.id).length) - 1; S.waked = S.t; S.fx('wave2', m.X, m.Y - 4, { p: 'rose' }); S.fx('slam', m.X, m.Y); S.light(m.X, m.Y - 40, 190, '#ff3a3a', .9); S.dusk = 1; S.shake(.5); S.snd('awake', 1); };
/** 돌아오는 자리: 앞에 선 봉멤 바로 앞까지만 */
const wall = (S, m, d) => { for (const u of [...S.decoys, ...S.units]) if (u.pd && u.load + m.w <= u.block) for (const [w, p] of u.ps) if (w === m.ln && p > m.d - 4) d = min(d, p - 31); return min(d, TOTAL - 40); };
/** 용의 승천: 하늘에 떠 있는 동안에는 비행 적이다. 내려오며 땅을 친다 */
function soar(S, m, dt) { m.sky -= dt; const e = min(1, (m.sk0 - m.sky) / .5, m.sky / .45); m.z = 34 * e * e * (3 - 2 * e); if (random() < dt * 9) S.chips('sea', m.X + (random() - .5) * 40, m.Y - m.z - 6, m.Y + 6, PI / 2, 2, 90); if (m.sky > 0) return; m.sky = 0; m.z = 0; m.air = 0; S.fx('slam', m.X, m.Y); S.fx('wave2', m.X, m.Y - 4, { p: 'sea' }); S.fx('splash', m.X, m.Y + 4); S.shake(.4); S.snd('boom', .8); S.snd('u_sora', .5, .7); S.shown(o => { if (S.dist(o, m) < 124) { S.wound(o, m.atk * .5, m); S.fx('splash', o.X, o.Y + 4); } }); }
/** 폭주: 뒤로 물러났다가 들이받기를 두 번 */
function charge(S, m, dt) { const w = m.wild; w.t -= dt; w.z = (w.z || 0) - dt; if (w.z <= 0) { w.z = .07; S.chips('tox', m.X - m.face * 20, m.Y, m.Y + 4, m.face > 0 ? PI : 0, 1, 170); if (random() < .4) S.beams.push({ X: m.X + (random() - .5) * 50, Y: m.Y - 6, a: -PI / 2 + (random() - .5), len: 26 + random() * 26, t: 0, z: 1, w: 1.2, k: random(), p: 'tox' }); } if (m.stun > 0 || m.nap > 0) return; if (w.p === 'back' && w.t > 0) { S.release(m); m.d = max(m.g + 8, m.d - 70 * dt); S.place(m); } else if (w.p === 'back') { w.p = 'go'; w.t = 1.3; m.rush = 1.3; S.fx('dustring', m.X, m.Y); S.fx('wave2', m.X, m.Y - 4, { p: 'tox' }); S.snd('engine', .8, 1.15); S.shake(.2); } else if (w.p === 'go' && (m.blk && m.hitT > 0 || w.t <= 0)) { if (--w.n > 0) { S.release(m); m.rush = 0; w.p = 'back'; w.t = .42; } else m.wild = 0; } }
/** 여왕에게 꿀을 나르는 새끼 벌, 하나로 합치러 달려가는 봉신 */
function carry(S, m, dt) { const q = m.nurse; if (q.dead || !S.mobs.includes(q)) { m.nurse = 0; return; } S.release(m); const g = q.d - m.d, s = m.nv * (1 - max(m.slow, 0)) * dt; if (m.stun > 0 || m.nap > 0 || m.eat > 0 || m.charm > 0) return; m.d += max(-s, min(s, g)); S.place(m); if (g < 0) m.face = -m.face; if (abs(g) > 12) return; m.dead = 1; S.release(m); q.hp = min(q.mhp, q.hp + q.mhp * m.nk); S.num('+' + floor(q.mhp * m.nk), 'healn', q.X, q.Y - q.top * .7); S.fx('wave2', q.X, q.Y - 4, { p: m.id === 'ilbeol' ? 'honey' : 'gold' }); S.fx('poof', m.X, m.Y - 14); S.bit('f.cross', q.X, q.Y - q.top, -PI / 2, 34, .7); S.snd('gulp', .7, m.id === 'ilbeol' ? 1.2 : .9); }
/** 깨어난 우두머리의 새 기술 [이름, 하는 일]. foes.js 의 lead 가 원래 스킬 뒤에 이어서 돌린다 */
export const WOKEN = {
  imugi: ['용의 승천', (S, m) => { S.release(m); m.air = 1; m.sky = m.sk0 = 4.6; S.fx('wave2', m.X, m.Y - 4, { p: 'sea' }); S.fx('slam', m.X, m.Y); S.fx('splash', m.X, m.Y + 4); S.chips('sea', m.X, m.Y - 10, m.Y + 6, -PI / 2, 16, 230); S.shake(.35); S.snd('w_imugi', .9); }],
  /* 신문 뿌리기 대신 쓴다: 하얀 신문을 그대로 뿌리고 빨간 신문 두 장을 더 날린다. 빨간 신문이 얼굴에 붙은 봉멤은 KO 되거나 되팔 때까지 LV.4 스킬을 못 쓴다(units.js 의 open4). 아직 안 붙은 봉멤 가운데 LV.4 가 열린 쪽부터, 가까운 순서로 */
  yohan: ['긴급 속보', (S, m) => { turns('yohan')[WK.at.yohan][1](S, m); S.snd('w_yohan', .8); const L = S.units.filter(u => !u.seal && !(u.pd && !u.block) && S.dist(u, m) < 260).sort((a, b) => (b.lv >= 4) - (a.lv >= 4) || S.dist(a, m) - S.dist(b, m)); for (let i = 0; i < 2; i++) { const u = L[i], a = i * 2.1 + .6, X = u ? u.X : m.X + cos(a) * 130, Y = u ? u.Y - up4(u) : m.Y + sin(a) * 50; S.later(.22 + i * .15, () => { if (m.dead) return; S.toss('newsr', { X: m.X, Y: m.Y - 40 }, X, Y, .42, () => { if (!u) return S.bit('newsr', X, Y, -PI / 2, 20, .5); if (!S.units.includes(u)) return; S.fx('hit2', X, Y, { p: 'fire' }); S.fx('wave', u.X, u.Y - 4, { p: 'fire' }); S.snd('newson', .9); jinx(S, u, 'seal', 1, m.atk * .1, m); }); }); } }],
  ilbeol: ['여왕의 꿀', (S, m) => { S.fx('hive', m.X, m.Y - 40); S.fx('wave2', m.X, m.Y - 4, { p: 'honey' }); S.snd('w_ilbeol', .9); for (let i = 0; i < 4; i++) { const b = S.mobs.length; S.brood(m, 'ilbeol', [-210, 170, -260, 215][i]); if (S.mobs.length === b) return; const e = S.mobs.at(-1); e.nurse = m; e.nk = K.honey; e.nv = 62; e.honey = 1; } }],
  philotos: ['폭주', (S, m) => { S.release(m); m.wild = { n: 2, p: 'back', t: .55 }; S.fx('wave2', m.X, m.Y - 4, { p: 'tox' }); S.fx('dustring', m.X, m.Y); S.shake(.3); S.snd('w_philotos', .9); }],
  bongsin: ['열 봉신 합체', (S, m) => { const L = S.mobs.filter(e => !e.dead && e.id === 'bongsin' && !e.big && !e.nurse); while (L.length < 2 && S.mobs.length < 80) { S.brood(m, 'bongsin', L.length ? 120 : -130); L.push(S.mobs.at(-1)); } S.fx('rune', m.X, m.Y - 3, { p: 'gold' }); S.fx('wave2', m.X, m.Y - 4, { p: 'gold' }); S.snd('w_bongsin', .9); for (const e of L.slice(0, 6)) { S.release(e); e.nurse = m; e.nk = K.merge; e.nv = 74; S.fx('hit2', e.X, e.Y - e.top * .5, { p: 'gold' }); } }],
};
WK.s = WOKEN; WK.sk = K.wsk; WK.at.yohan = 1; /* 이 차례의 스킬 자리에 깨어난 스킬이 들어간다. 없으면 맨 뒤에 더한다 */
/** 붉은 달 웨이브의 줄: 더 촘촘히 오고, 정예가 하나 더 온다. 가운데 붉은 달에는 우두머리의 그림자가 온다 */
export const horde = (S, w, L, A, boss) => { if (!red(S, w)) return L; for (const e of L) e.at *= K.rush; const t = max(...L.map(e => e.at)); if (w === K.gw) L.push({ id: boss, big: 2, at: t * .5, ghost: 1 }); else if (w < S.waves) for (let i = 0; i < K.more; i++) L.push({ id: A[floor(random() * A.length)], big: 1, at: t * (.35 + i * .3) }); return L; };
