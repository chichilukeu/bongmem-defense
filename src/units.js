// 캐릭터 표(roster.json)를 읽어 배치 규칙으로 바꾼다. 이름·숫자·설명은 모두 roster.json 에서 고친다.
import { SHAPES, OWN, cut, aimed } from './shapes.js';
export { SHAPES };
const { PI, floor, round, min } = Math;
/** 포지션. on 은 따로 정하지 않았을 때 놓는 자리: 탱커와 암살자는 길 위, 나머지는 길 옆(표의 '자리' 칸으로 한 명씩 바꿀 수 있다) */
export const ROLE = { tank: { n: '탱커', c: '#4f8fe8', on: 'road' }, assa: { n: '암살자', c: '#9a62e0', on: 'road' }, deal: { n: '딜러', c: '#e0453a', on: 'lawn' }, supp: { n: '서포터', c: '#f09a2e', on: 'lawn' }, heal: { n: '힐러', c: '#5fb84a', on: 'lawn' } };
export const ORDER = ['tank', 'assa', 'deal', 'supp', 'heal'];
const RID = Object.fromEntries(Object.entries(ROLE).map(([k, r]) => [r.n, k]));
export const ROSTER = (await (await fetch(new URL('./roster.json', import.meta.url), { cache: 'no-store' })).json()).캐릭터;
/** 사거리 글을 읽는다: '둘레 2.3' '한 줄 5' '하트' '직접 그리기 1,0 2,0' → [갈래, 길이, 모양 이름, 모양에 넘기는 값] */
const rg = s => { const [n, g] = cut(s); return n === OWN ? [aimed(s) ? 'd' : 'x', Math.max(1, ...g.flat().map(Math.abs)), n, g] : [SHAPES[n].k, g, n, g]; };
/** v 는 기본과 고유 스킬의 수치를 한데 모은 것, air 는 비행 적도 때리는가(표의 '때리는 적'), sky 는 날아다니는 봉멤인가 */
export const UNIT = Object.fromEntries(ROSTER.filter(r => !r['그림 없음']).map(r => [r.id, { role: RID[r.포지션] || 'deal', cost: +r.가격, n: +r['배치 수'], rg: rg(r.사거리), rt: r.사거리, air: /비행/.test(r['때리는 적']) ? 1 : 0, sky: r.특성 === '비행' ? 1 : 0, on: r.특성 === '비행' ? 'wing' : r.자리 === '길 위' ? 'road' : r.자리 === '길 옆' ? 'lawn' : ROLE[RID[r.포지션] || 'deal'].on, dmg: +r.공격력, cd: +r['공격 간격'], hp: +r.체력, block: r.포지션 === '탱커' ? Math.max(1, +r['막는 수'] || 2) : +r['막는 수'] || 0, v: { ...r['기본 수치'], ...r['고유 수치'] }, rk: r['랭크 수치'] || {}, r5: r['5랭크 수치'] || {}, sc: +r['고유 쿨타임'] || 0, a: r['기본 이름'], ad: r['기본 설명'], s: r['고유 이름'], sd: r['고유 설명'], full: r.이름 }]));
/** 랭크: 도감에서 코어와 고봉밥으로 한 명씩 올린다. core·rice 다음 랭크에 드는 값, up 랭크마다 오르는 몫(포지션별, 처음 값 기준), one 랭크마다 1씩 오르는 공격력, fast 공격 속도가 오르는 랭크. 자기 능력은 표의 '랭크 수치', 마지막 랭크에 바뀌는 다른 능력은 '5랭크 수치' */
export const RANK = { max: 5, core: [1, 3, 6, 8], rice: [80, 135, 170, 220], up: { tank: { dmg: .06, hp: .1 }, assa: { dmg: .08, hp: .08 }, deal: { dmg: .09 }, supp: { dmg: .08, one: 1 }, heal: { dmg: .08, one: 1 } }, fast: [3, 5], as: .06 };
/** 랭크 r 인 봉멤의 능력: 공격력, 공격 간격, 체력(길 위에 서는 봉멤만 오른다), 스킬 수치 */
export const kit = (id, r = 1) => {
  const U = UNIT[id], n = r - 1, k = RANK.up[U.role], v = { ...U.v }; for (const q in U.rk) { v[q] = +(v[q] + U.rk[q] * n).toFixed(2); if (!/\(.+\)$/.test(q)) v[q] = floor(v[q]); } if (r >= RANK.max) Object.assign(v, U.r5);
  return { dmg: round(U.dmg * (1 + (k.dmg || 0) * n) + (k.one || 0) * n), cd: +(U.cd / (1 + RANK.as * RANK.fast.filter(f => r >= f).length)).toFixed(2), hp: round(U.hp * (1 + (U.on === 'road' && k.hp || 0) * n)), v };
};
/** 설명 글의 {수치} 자리를 채운다. next 를 주면 다음 랭크에 바뀌는 수치를 나란히 적는다. 수치와 뒤에 붙은 말(%·배·초…)은 줄이 나뉘지 않는다. 쉼표 뒤 마디를 붙임 빈칸(\u00a0)으로 이어 두면 그 쉼표에서 줄을 바꾼다 */
export const tell = (id, k, r = 1, next) => { const A = kit(id, r).v, B = next && kit(id, r + 1).v; return UNIT[id][k].replace(/, (?=\S*\u00a0)/, ',<br>').replace(/\{(.+?)\}([^\s{]*)/g, (_, n, u) => `<span style="white-space:nowrap">${B && B[n] !== A[n] ? `<em class="nxt">${A[n]}<i></i><s>${B[n]}</s></em>` : `<em>${A[n] ?? n}</em>`}${u}</span>`); };
/** 바라보는 쪽이 있는 봉멤인가(한 줄 · 세 줄 공격) */
export const aims = id => aimed(UNIT[id].rt);
/** 바라보는 쪽으로만 곧게 쏘는가 */
export const line = id => 'lb'.includes(UNIT[id].rg[0]);
/** 놓는 자리: road 길 위, lawn 길 옆, wing 비행 표시가 있는 칸 */
export const seat = id => UNIT[id].on;
export const SEAT = { road: '길 위', lawn: '길 옆', wing: '비행 칸' };
const RC = {};
/** 사거리 칸 목록(오른쪽을 볼 때). 직접 그린 모양은 봉멤이 선 칸도 늘 닿는다: 길 위에서 막아선 적을 때려야 하니까 */
export const reach = id => RC[id] ||= (() => { const [, , n, g] = UNIT[id].rg, P = SHAPES[n], L = []; for (let y = -10; y < 11; y++) for (let x = -10; x < 11; x++) if (P.f(x, y, g) || n === OWN && !x && !y) L.push([x, y]); return L; })();
/** 방향 0 오른쪽 1 아래 2 왼쪽 3 위 */
export const turn = ([x, y], d) => d === 1 ? [-y, x] : d === 2 ? [-x, -y] : d === 3 ? [y, -x] : [x, y];
export const DA = [0, PI / 2, PI, -PI / 2];
/** 맵 위에서 닿는 칸. 맵 전체를 보는 봉멤은 모든 칸 */
export const tiles = (id, c, r, d, W, H) => { if (UNIT[id].rg[0] === 'm') return Array.from({ length: (W + 4) * (H + 6) }, (_, i) => [i % (W + 4) - 2, floor(i / (W + 4)) - 3]); return reach(id).map(p => { const [x, y] = turn(p, aims(id) ? d : 0); return [c + x, r + y]; }); };
/** 전투 중 강화: 1레벨에서 5레벨까지 네 번. pow 공격력(마지막은 승급으로만 닿는 6레벨), hp 체력, cost 가격의 몇 배, uniq 고유 스킬이 열리는 레벨 */
export const LV = { max: 5, pow: [1, 1.5, 2.15, 3, 4.1, 5.2], hp: [1, 1.45, 2, 2.7, 3.5], cost: [.5, .8, 1.1, 1.5], fast: 3, as: 1.3, uniq: 4 };
/** LV.4 고유 스킬을 쓸 수 있는가: 레벨이 되고, 빨간 신문(demon.js 의 요한)에 봉인되지 않았을 때. 봉인은 KO 되거나 되팔 때까지 풀리지 않는다 */
export const open4 = u => u.lv >= LV.uniq && !u.seal;
/** 한계 돌파(무한 모드): LV.5 다음에도 max 까지 강화가 이어진다. g·h 한 번마다 느는 공격력과 체력(LV.5 의 몫), a·b 값(놓는 값의 a 배에서 시작해 한 번마다 b 배씩), cap 가장 비싼 값, step 몇 레벨마다 색이 바뀌고 공격 속도가 느는가, as 그때 느는 공격 속도, low 놓는 값이 이 아래인 싼 봉멤은 as2 */
export const BRK = { max: 100, g: .35, h: .1, a: 1.5, b: .35, cap: 1200, step: 5, as: .1, low: 150, as2: .05 }, brkCost = (id, n) => min(BRK.cap, round(UNIT[id].cost * (BRK.a + BRK.b * n) / 5) * 5), brkAs = id => UNIT[id].cost <= BRK.low ? BRK.as2 : BRK.as;
/** 돌파로 는 공격 속도의 몫 */
export const brkQ = (id, n = 0) => brkAs(id) * floor(n / BRK.step);
/** 힐러의 회복량: 한 번에(hot 이 있으면 1초마다) 채워 주는 체력. 힐러가 아니면 0. 화면에는 공격력 대신 이것을 보인다 */
export const mends = (id, K) => UNIT[id].role === 'heal' && K.v['치료량'] || 0, /* 스킬 설명에 공격력이 나오는 힐러(숍숍)는 회복량과 함께 공격력도 보인다 */ fights = id => /공격력/.test(UNIT[id].ad + UNIT[id].sd), MEND = id => UNIT[id].v['속삭임(초)'] ? '초당 회복량' : '회복량';
/** 공격 속도(배): LV.3 에서 한 번, 그 뒤로는 돌파 다섯 번마다 */
export const quick = (id, lv, n = 0) => (lv >= LV.fast ? LV.as : 1) + brkQ(id, n);
/** 일벌이 한 번 쏘고 다시 쏘기까지(초). 일벌은 돌파와 달 조각(k)으로 빨라지고, LV.3 으로는 빨라지지 않는다 */
export const beeGap = (id, K, n = 0, k = 1) => K.v['일벌 공격 간격(초)'] / ((1 + brkQ(id, n)) * k);
/** 한 번 공격하고 다시 공격하기까지(초). K 는 그 봉멤의 kit, k 는 달 조각처럼 더 곱해지는 속도 */
export const gap = (id, K, lv, n = 0, k = 1) => K.v['일벌 공격 간격(초)'] ? beeGap(id, K, n, k) : K.cd / (quick(id, lv, n) * k);
export const lvCost = (id, lv) => round(UNIT[id].cost * LV.cost[lv - 1] / 5) * 5;
