// 정예의 특성과 우두머리의 스킬. 보통 적에게는 아무것도 없다. 이름과 설명은 도감(screens.js)이 그대로 읽고, 규칙은 sim.js 가 때맞춰 부른다.
//   TRAIT[적] 정예: born 나올 때   tick 늘   pace 걷는 빠르기   hurt 맞을 때(줄인 피해를 돌려준다. 0 이면 막은 것)   low 맞고도 살아 있을 때   last 쓰러지기 직전(1 이면 버틴다)   pass 막힐 때(1 이면 지나친다)   die 쓰러진 뒤
//   CHIEF[우두머리]: s 차례로 쓰는 스킬 [이름, 하는 일(0 이면 차례에 안 끼고 늘 돈다), 1 이면 달리면서도 쓴다], t 늘 가진 특성(위와 같은 모양). 스킬은 EVERY 초마다, 팔을 들었다가 땅을 치는 순간(.55초 뒤)에 나간다
import { TOTAL, same } from './field.js';
import { faceOf } from './stick.js';
/** 마계에서 깨어난 우두머리: sk 스킬 간격, s 원래 스킬 뒤에 이어 쓰는 새 기술(demon.js 가 채운다) */
export const WK = { sk: 5.5, s: {}, at: {} }, beat = m => m.woke ? WK.sk : EVERY;
const { PI, atan2, hypot, random, min, max, floor, abs } = Math, T = PI * 2;
export const EVERY = 8;
/** 적이 봉멤에게 거는 디버프: 정전기, 눈을 가린 신문, 졸음, 기절(불비), 꿀 */
/** 우두머리는 상태 이상이 30% 덜 먹힌다. 효과 하나마다 한 가지(시간이나 세기나 거리)만 줄인다 */
export const HOLD = .7, held = m => m.big === 2 ? HOLD : 1;
export const JINX = ['numb', 'mute', 'doze', 'daze', 'sticky'];
/** 가까이 있는 다른 적 */
const mates = (S, m, r, f) => { for (const o of S.mobs) if (o !== m && !o.dead && o.d > o.g && S.dist(o, m) < r) f(o); };
/** 앞에 선 봉멤 바로 앞까지만: 훌쩍 뛰거나 밀려가도 막는 봉멤을 건너뛰지 않는다 */
const wall = (S, m, d) => { if (!m.air) for (const u of [...S.decoys, ...S.units]) if (u.pd && u.load + m.w <= u.block) for (const [w, p] of u.ps) if (w === m.ln && p > m.d - 4) d = min(d, p - 31); return min(d, TOTAL - 40); };
const rally = (o, k, t) => { o.sungK = max(o.sung > 0 ? o.sungK : 0, k); o.sung = max(o.sung || 0, t); };
const mend = (S, o, k) => { if (o.hp >= o.mhp) return; o.hp = min(o.mhp, o.hp + o.mhp * k); S.fx('hit2', o.X, o.Y - o.top * .5, { p: 'heal' }); S.bit('f.cross', o.X, o.Y - o.top, -PI / 2, 34, .7); };
export const TRAIT = {
  sikppang: { n: '빵 부스러기', d: '걸으면서 빵 부스러기를 흘린다. 뒤따라오는 적이 주워 먹고 체력을 되찾는다.', tick(S, m, dt) { if (m.blk || m.stun > 0) return; m.cr = (m.cr ?? 1) - dt; if (m.cr > 0) return; m.cr = 1.6; S.lies.push({ f: 'f.crumb', X: m.X, Y: m.Y + 2, d: m.d, ln: m.ln, t: 0, life: 9, eat: 1, by: m }); } },
  sibong: { n: '돌진', d: '숨을 고르다가 뿔을 앞세워 돌진한다. 달리던 힘으로 막아선 봉멤을 두 배로 세게 들이받는다.', pace(S, m, v, dt) { m.dc -= dt; if (m.dc > 0) return v; m.st = 2; m.ram = 1; if (m.dc < -.8) { m.dc = 3.5 + random() * 2; m.ram = 0; } if (random() < .4) S.fx('dust', m.X, m.Y, { p: 'earth' }); return v * 3; }, bump(S, m) { if (!m.ram) return 1; m.ram = 0; m.dc = 4; S.shake(.2); S.fx('hitb', m.X + m.face * 20, m.Y - 22, { p: 'rose' }); return 2; } },
  bongsin: { n: '묵직한 머리', d: '머리가 무거워서 밀리거나 끌려가지 않는다. 멈추게 하는 스킬도 절반만 통한다.', born(S, m) { m.firm = 1; } },
  neugeu: { n: '버럭!', d: '체력이 절반 아래로 떨어지면 버럭 화를 낸다. 걸음이 빨라지고 주먹도 매서워진다.', low(S, m) { if (m.mad || m.hp > m.mhp * .5) return; m.mad = 1; m.v *= 1.5; m.atk *= 1.35; S.fx('hitb', m.X, m.Y - m.top * .6, { p: 'rose' }); S.fx('wave2', m.X, m.Y - 2, { p: 'rose' }); S.shake(.15); S.herald(m, '버럭!'); S.snd('mad', .7); } },
  josu: { n: '빈틈 찾기', d: '돋보기로 빈틈을 찾아낸다. 처음 막아선 봉멤 하나는 옆으로 슥 빠져나간다.', pass(S, m, u) { if (m.slip === u) return 1; if (m.slip) return 0; m.slip = u; S.fx('find', m.X, m.Y - m.top * .7); S.fx('dust', m.X, m.Y, { p: 'earth' }); S.snd('dodge', .5); return 1; } },
  akbo: { n: '행진곡', d: '행진곡을 부르며 걷는다. 둘레의 적이 모두 신이 나서 빨라진다.', tick(S, m, dt) { m.sg = (m.sg ?? 0) - dt; if (m.sg > 0) return; m.sg = .4; mates(S, m, 110, o => rally(o, .28, .6)); if ((m.sn = (m.sn || 0) + 1) % 3 === 0) { S.bit('note', m.X, m.Y - m.top, -PI / 2 + (random() - .5), 60, .9); S.fx('wave', m.X, m.Y - 2, { p: 'wine' }); } } },
  mikki: { n: '통나무 바꿔치기', d: '체력이 절반 아래가 되는 순간, 통나무를 미끼로 남기고 앞으로 사라졌다 나타난다. 그 공격은 통나무가 맞는다.', hurt(S, m, d, o) { if (m.log || o.dot || m.hp - d > m.mhp * .5) return d; m.log = 1; S.fx('poof', m.X, m.Y - 16); S.lies.push({ f: 'f.log', X: m.X, Y: m.Y, t: 0, life: 1.3, hop: 1 }); S.snd('poof', .6, 1.1); if (!m.blk) { m.d = max(m.d, wall(S, m, m.d + 70)); S.place(m); S.fx('poof', m.X, m.Y - 16); } S.herald(m, '바꿔치기!'); return 0; } },
  ilbeol: { n: '벌집', d: '쓰러지면 벌집에서 작은 일벌 셋이 튀어나온다.', die(S, m) { S.fx('hive', m.X, m.Y - m.top * .5); S.snd('a_bia', .7); for (let i = 0; i < 3; i++) S.brood(m, 'ilbeol', (i - 1) * 20); } },
  kiwi: { n: '데굴데굴', d: '몸을 말고 굴러온다. 구르는 동안에는 빠르고, 피해를 거의 받지 않는다. 일어서서 걸을 때를 노리자.', pace(S, m, v, dt) { m.rt = ((m.rt ?? 2.6) + dt) % 5.6; const on = m.rt < 2.4; if (on !== !!m.roll) S.fx('dustring', m.X, m.Y - 1); if (!on) { m.roll = 0; return v; } m.roll = (m.roll || .01) + dt * 7; if (random() < .25) S.fx('dust', m.X - m.face * 12, m.Y, { p: 'earth' }); return v * 1.9; }, hurt(S, m, d, o) { if (!m.roll || m.blk) return d; if (!o.dot) S.fx('hit2', m.X, m.Y - m.top * .5, { p: 'grass' }); return d * .3; } },
  ppanyang: { n: '목숨 하나 더', d: '고양이라서 목숨이 하나 더 있다. 쓰러져도 잠깐 뒤에 부스스 일어난다.', last(S, m) { if (m.re) return 0; m.re = 1; m.hp = m.mhp * .35; m.hide = m.nap = 1.2; m.stun = 0; m.gem = m.crys = m.tox = m.burnT = m.weak = m.rab = m.charm = 0; S.release(m); S.fx('poof', m.X, m.Y - 16); S.rise('ic_haetnyang', m.X, m.Y - m.top - 8, 1); S.snd('meow', .6, .8); return 1; } },
  sodung: { n: '도깨비불', d: '머리의 푸른 불을 끄고 모습을 감춘다. 감춘 동안에는 아무도 노릴 수 없다.', tick(S, m, dt) { if (m.hide > 0 || m.stun > 0) return; m.gh = (m.gh ?? 3) - dt; if (m.gh > 0 || m.blk) return; m.gh = 5; m.hide = 1.6; S.fx('puff', m.X, m.Y - m.top * .5, { p: 'sea' }); S.snd('dodge', .5, .7); } },
  multteok: { n: '미끄럼틀', d: '배를 깔고 미끄러진다. 멀리 갈수록 빨라지고, 부딪히는 힘도 그만큼 세진다.', pace: (S, m, v) => v * min(2.1, 1 + m.ph * .07), bump(S, m) { const k = min(2.1, 1 + m.ph * .07); m.ph *= .3; if (k > 1.4) { S.shake(.15); S.fx('splash', m.X + m.face * 16, m.Y); } return k; } },
  rijel: { n: '축복의 노래', d: '맑은 소리로 노래한다. 4초마다 둘레의 적을 낫게 한다.', tick(S, m, dt) { m.sg = (m.sg ?? 2.5) - dt; if (m.sg > 0 || m.stun > 0) return; m.sg = 4; S.fx('wave2', m.X, m.Y - 2, { p: 'heal' }); S.snd('heal', .4, 1.2); let n = 0; mates(S, m, 120, o => { if (n++ < 9) mend(S, o, o.big ? .05 : .15); }); } },
  haepari: { n: '정전기', d: '둘레에 정전기를 퍼뜨린다. 찌릿한 봉멤은 손이 느려진다.', tick(S, m, dt) { m.sg = (m.sg ?? 0) - dt; if (m.sg > 0) return; m.sg = .35; const L = S.units.filter(u => S.dist(u, m) < 105); for (const u of L) S.jinx(u, 'numb', .7); if ((m.sn = (m.sn || 0) + 1) % 3 || !L.length) return; const u = L[floor(random() * L.length)], x = m.X, y = m.Y - m.top * .4; S.beams.push({ X: x, Y: y, a: atan2(u.Y - 18 - y, u.X - x), len: hypot(u.X - x, u.Y - 18 - y), t: 0, z: 1, w: 1, k: 0 }); S.fx('hit2', u.X, u.Y - 18, { p: 'jel' }); S.snd('h_haeparin', .3, 1.3); } },
  nalgae: { n: '후광 방패', d: '머리 위 후광이 공격을 네 번까지 튕겨 낸다. 잔 공격으로 먼저 깨 두자.', born(S, m) { m.halo = 4; }, hurt(S, m, d, o) { if (!(m.halo > 0) || o.dot) return d; m.halo--; S.fx(m.halo ? 'hit2' : 'hitb', m.X, m.Y - m.top, { p: 'holy' }); S.chips('holy', m.X, m.Y - m.top, m.Y, -PI / 2, m.halo ? 3 : 8, 150); S.snd('ting', .4, 1 + (4 - m.halo) * .08); return 0; } },
};
/** 때리면서 디버프를 건다. '논노논노!'(오마에)로 때리는 것째 막을 수 있고, 맞기 전에 보호막(숍숍)이 있었으면 디버프만 막는다 */
export const jinx = (S, u, k, t, d, m) => { const no = u.no > 0, sh = u.sh > 0; S.wound(u, d, m); if (!no) S.jinx(u, k, t, sh); };
const round_ = (S, m, r, f) => { const L = []; S.shown(o => { const d = S.dist(o, m); if (d < r) L.push([d, o]); }); L.sort((a, b) => a[0] - b[0]).forEach(([, o], i) => f(o, i)); };
/** 땅을 내리친다: 모든 우두머리가 가진 바탕. p 빛깔 */
const slam = (S, m, p, r, k, f) => { S.fx('wave2', m.X, m.Y - 4, { p }); S.fx('slam', m.X, m.Y); S.shake(.3); S.snd('boom', .7); round_(S, m, r, o => { S.wound(o, m.atk * k, m); f?.(o); }); };
/** 필로토스의 바퀴: 1배에서 시작해 여섯 초에 걸쳐 4배까지 빨라진다 */
const spin = m => 1 + 3 * min(1, (m.spin || 0) / 6);
/** 요한의 신문: 마계에서 깨어나면 불이 붙는다 */
export const up4 = o => o.tail ? 24 : faceOf(o.id)[1]; // 신문이 날아가 붙는 높이
const sheet = m => m.woke ? 'newsf' : 'news', glow = m => m.woke ? 'fire' : 'mou';
/** 차례로 쓰는 스킬만 */
export const turns = id => CHIEF[id].s.filter(q => q[1]);
export const CHIEF = {
  imugi: {
    p: 'sea', d: '물을 다스린다. 소매로 물벼락을 내리치고, 물길을 열어 앞선 적들을 단숨에 떠밀어 보낸다.',
    s: [['물벼락', (S, m) => slam(S, m, 'sea', 124, .5, o => S.fx('splash', o.X, o.Y + 4))],
      ['물길 열기', (S, m) => { S.shake(.25); S.fx('wave2', m.X, m.Y - 4, { p: 'sea' }); S.fx('splash', m.X, m.Y + 4); S.snd('u_sora', .6, .8); S.runs.push({ k: 'tide', fw: 1, by: m, ln: m.ln, d: m.d + 6, to: min(TOTAL - 60, m.d + 300), v: 300, r: 40, seen: new Set() }); }]],
  },
  yohan: {
    p: 'mou', d: '호외를 외쳐 모든 적의 걸음을 빠르게 하고, 신문으로 가까운 봉멤의 눈을 가려 2초 동안 공격하지 못하게 한다.',
    s: [['호외요, 호외!', (S, m) => { S.fx('wave2', m.X, m.Y - 4, { p: glow(m) }); S.snd('hawk', .8); for (let i = 0; i < 7; i++) S.bit(sheet(m), m.X, m.Y - 112, -PI / 2 + (i - 3) * .42, 120, .9); for (const o of S.mobs) if (S.hit(o)) { rally(o, .4, 4.5); if (o !== m) S.bit(sheet(m), o.X, o.Y - o.top, -PI / 2 + (random() - .5), 50, .9); } }],
      ['신문 뿌리기', (S, m) => { S.fx('wave2', m.X, m.Y - 4, { p: glow(m) }); S.fx('slam', m.X, m.Y); S.shake(.35); S.snd('news', .8); for (let i = 0; i < 9; i++) S.bit(sheet(m), m.X, m.Y - 40, i / 9 * T, 150); let k = 0; round_(S, m, 185, o => S.toss(sheet(m), { X: m.X, Y: m.Y - 20 }, o.X, o.Y - up4(o), .28 + k++ * .03, () => { if (!(o.hp > 0)) return; S.fx('hit2', o.X, o.Y - up4(o), { p: glow(m) }); S.snd('newson', .5); jinx(S, o, 'mute', 2, m.atk * .15, m); })); }]],
  },
  ilbeol: {
    p: 'honey', d: '새끼 벌을 부르고, 꿀을 던져 봉멤의 손을 끈적하게 만든다. 끈적해진 봉멤은 한참 느리게 때린다.',
    s: [['나와라, 아이들아!', (S, m) => { S.fx('hive', m.X, m.Y - 40); S.fx('wave2', m.X, m.Y - 4, { p: 'honey' }); S.snd('a_bia', .9, .8); for (let i = 0; i < 3; i++) S.brood(m, 'ilbeol', (i - 1) * 27 + 20); }],
      ['꿀 던지기', (S, m) => { round_(S, m, 260, (o, i) => { if (i > 3) return; S.toss('f.glob', { X: m.X, Y: m.Y - m.top * .35 }, o.X, o.Y - 12, .4 + i * .08, () => { S.fx('honey', o.X, o.Y + 4); S.chips('honey', o.X, o.Y - 10, o.Y + 4, -PI / 2, 6, 150); S.snd('h_bia', .6, .8); if (!(o.hp > 0)) return; jinx(S, o, 'sticky', 5, m.atk * .3, m); S.lies.push({ f: 'f.pool', lay: 'decal', anim: 5, X: o.X, Y: o.Y, t: 0, life: 5 }); }); }); S.snd('u_bia', .5, .8); }]],
  },
  philotos: {
    p: 'tox', d: '검을 내리꽂아 길을 따라 번개를 달리게 한다. 막히지 않으면 바퀴를 굴려 최대 4배까지 점점 빨라진다.',
    s: [['번개 검', (S, m) => bolt(S, m), 1], ['바퀴 질주', 0]],
    /* spin 굴린 시간(초): 막히면 0 부터 다시. 기절하면 멈췄다가 그 빠르기부터 이어서 구른다(sim.js 가 기절한 동안 spT 를 맞춰 둔다). rush 는 마계의 '폭주' */
    t: { pace(S, m, v, dt) { m.cast = +(m.stop > 0); if (m.weak > 0 || m.wild && !(m.rush > 0) || S.t - (m.spT ?? S.t) > .25) m.spin = 0; m.spT = S.t; let k = 4.2; if (m.rush > 0) m.rush -= dt; else { if (m.weak > 0 || m.wild || !S.hit(m)) return v; const o = m.spin || 0; m.spin = o + dt; k = spin(m); if (o < 1 && m.spin >= 1 && !(S.t - m.spH < 8)) { m.spH = S.t; S.herald(m, '바퀴 질주'); S.fx('dustring', m.X, m.Y); S.fx('wave2', m.X, m.Y - 4, { p: 'tox' }); S.shake(.2); S.snd('engine', .7); } } m.gz = (m.gz || 0) - dt; if (m.gz <= 0) { m.gz = .28 / k; S.fx('dust', m.X - m.face * 24, m.Y, { p: 'earth' }); S.chips('tox', m.X - m.face * 20, m.Y, m.Y + 4, m.face > 0 ? PI : 0, 1, 170); } return v * k; }, bump(S, m) { const k = m.rush > 0 ? 4 : spin(m); m.rush = m.spin = 0; if (k < 2) return 1; S.shake(.35); S.fx('hitb', m.X + m.face * 34, m.Y - 30, { p: 'tox' }); S.snd('boom', .7); return 1 + (k - 1) * .2; } },
  },
  bongsin: {
    p: 'gold', d: '체력을 십 분의 일 잃을 때마다 봉신이 하나씩 튀어나와, 모두 합쳐 열 봉신이 된다. 지루한 설교를 하면 봉멤이 네 명까지 5초 동안 존다. 맞으면 깬다.',
    s: [['지팡이 찍기', (S, m) => slam(S, m, 'gold', 132, .5)],
      ['지루한 설교', (S, m) => { S.fx('rune', m.X, m.Y - 3, { p: 'gold' }); S.fx('wave2', m.X, m.Y - 4, { p: 'gold' }); S.snd('sermon', .7); let n = 1 + floor(random() * 4); round_(S, m, 215, o => { if (o.no > 0) S.wound(o, 1, m); else if (!o.tail && n-- > 0) S.jinx(o, 'doze', 5); }); }]],
    t: { low(S, m) { const n = min(9, floor((1 - m.hp / m.mhp) * 10 + .001)); while ((m.kids || 0) < n) { m.kids = (m.kids || 0) + 1; S.brood(m, 'bongsin', m.kids % 2 ? 22 : -26); S.snd('poof', .6, .8); } } },
  },
};
/** 번개 검: 앞으로 길을 따라 달리며 가까운 봉멤을 한 번씩 감전시킨다 */
function bolt(S, m) {
  S.fx('slam', m.X, m.Y); S.fx('wave2', m.X, m.Y - 4, { p: 'tox' }); S.shake(.3); S.snd('boom', .6); S.snd('laser', .6); const seen = new Set(), n = 6; let [x, y] = [m.X + m.face * 20, m.Y];
  for (let i = 1; i <= n; i++) { const p = S.spot(min(TOTAL - 30, m.d + i * 44), m.ln), a = x, b = y; x = p.X; y = p.Y + 8; const X = x, Yy = y; S.later(i * .06, () => { S.beams.push({ X: a, Y: b, a: atan2(Yy - b, X - a), len: hypot(X - a, Yy - b), t: 0, z: 1, w: 1.6, k: i * .2, p: 'tox' }); S.fx('hit2', X, Yy - 4, { p: 'tox' }); S.shown(o => { if (seen.has(o) || hypot(o.X - X, (o.Y - Yy) * 1.18) > 48) return; seen.add(o); S.wound(o, m.atk * .5, m); }); }); }
  round_(S, m, 90, o => { if (!seen.has(o)) { seen.add(o); S.wound(o, m.atk * .5, m); } });
}
/** 앞으로 밀려가는 물길(이무기): 작은 적을 태우고 달리고, 길 위의 봉멤을 적신다 */
export const surge = (S, q, dt) => {
  for (const e of S.mobs) if (!e.dead && e.big < 2 && !e.air && !e.blk && !q.seen.has(e) && S.hit(e) && abs(e.d - q.d) < 34 && same(e.d, e.ln, q.ln)) { q.seen.add(e); (q.load ||= []).push([e, e.big ? 60 : 110]); }
  for (const u of [...S.units]) if (u.pd && u.block && !q.seen.has(u) && u.ps.some(([w, d]) => w === q.ln && abs(d - q.d) < 24)) { q.seen.add(u); S.fx('splash', u.X, u.Y + 4); if (!q.by.dead) S.wound(u, q.by.atk * .4, q.by); }
  for (const L of q.load || []) { const e = L[0]; if (e.dead || e.blk || L[1] <= 0) continue; const s = min(L[1], q.v * dt), d = wall(S, e, e.d + s); L[1] -= s; if (d > e.d) { e.d = d; S.place(e); } }
};
/** 우두머리의 한 박자. 스킬을 쓰는 동안(1.1초)에는 1 을 돌려주어 걷거나 때리지 않게 한다 */
export const lead = (S, m, dt) => {
  const s = turns(m.id), w = m.woke && !m.ghost && WK.s[m.id], i = WK.at[m.id], L = !w ? s : i >= 0 ? s.map((q, k) => k === i ? w : q) : [...s, w]; m.rc = (m.rc ?? 6) - dt; if (m.rc < 0 && !(m.stop > 0) && !(m.rush > 0) && !(m.sky > 0) && !m.wild && S.hit(m)) { const [n, f, go] = L[m.sk = ((m.sk ?? -1) + 1) % L.length]; m.rc = beat(m); m.stop = 1.1; m.go = go; S.herald(m, n); S.later(.55, () => { if (!m.dead && !(m.weak > 0)) f(S, m); }); } if (m.stop > 0) { m.stop -= dt; m.cast = 1; return m.go && !m.blk ? 0 : 1; } return 0;
};
