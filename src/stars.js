// 별: 스테이지마다 보통 셋, 어려움 셋, 마계 셋. 첫 별은 언제나 끝까지 깨는 것(보통 15웨이브, 어려움과 마계 18웨이브), 나머지 둘은 스테이지마다 다르다. 뒤로 갈수록 살짝 어렵다.
// 한 판을 깼을 때만 센다. 한 번 딴 별은 사라지지 않고, 여러 판에 나눠 모아도 된다. 숫자는 보통 실력의 결과를 재서 정했다.
import { WAVES } from './sim.js';
import { Save } from './save.js';
const { ceil, min } = Math;
/** 조건의 갈래. t 적는 말, v 지금 값, 'up' 은 채우면 끝까지 남고 'keep' 은 마지막까지 지켜야 한다. ok 는 이룬 것인가, no 는 이제는 이룰 수 없는가, w 는 진행을 적는 말 */
const least = (t, v, o) => ({ t, v, ok: (x, n) => x >= n, w: (x, n) => `${min(x, n)}/${n}`, ...o }), most = (t, v, o) => ({ t, v, ok: (x, n) => x <= n, no: (x, n) => x > n, w: (x, n) => `${x}/${n}`, keep: 1, ...o });
export const GOAL = {
  clear: { t: n => `${n}웨이브 클리어`, v: S => S.wave, ok: (x, n, S) => !!S.won, w: (x, n) => `${x}/${n}` },
  hp: { t: n => `우주 염소 체력 ${n} 이상`, v: S => ceil(S.hp), ok: (x, n) => x >= n, w: x => `${x}`, keep: 1 },
  leak: most(n => n ? `놓친 적 ${n}마리 이하` : '적을 한 마리도 놓치지 않기', S => S.rec.leak),
  air: most(n => n ? `놓친 비행 적 ${n}마리 이하` : '비행 적을 모두 잡기', S => S.rec.air),
  big: most(n => n ? `놓친 정예 ${n}마리 이하` : '정예를 모두 잡기', S => S.rec.big),
  ko: most(n => n ? `쓰러진 봉멤 ${n}명 이하` : '봉멤이 쓰러지지 않기', S => S.rec.ko),
  few: most(n => `봉멤 ${n}명 이하로 클리어`, S => S.rec.most),
  boss: { t: n => `우두머리를 ${n}초 안에 잡기`, v: S => { const b = S.mobs.find(m => m.big === 2); return S.rec.boss ? ceil(S.rec.boss) : b ? ceil(S.t - b.t0) : 0; }, ok: (x, n, S) => !!S.rec.boss && x <= n, no: (x, n) => x > n, w: (x, n) => x ? `${x}/${n}초` : '' },
  set: least(n => `봉멤 ${n}명 이상 배치`, S => S.rec.most),
  role: least(() => '다섯 포지션 모두 배치', S => S.rec.role),
  l5: least(n => `LV.5 봉멤 ${n}명 이상`, S => S.rec.l5),
  wal: least(n => `돼지 LV.${n}까지 키우기`, S => S.wal + 1),
  mar: least(n => `대행진 ${n}번 이상`, S => S.rec.mar),
  one: least(n => `대행진 한 번에 적 ${n}마리 잡기`, S => S.rec.one),
  last: most(() => '마지막 웨이브의 적을 모두 잡기', S => S.rec.last),
  skip: least(n => `웨이브 ${n}번 이상 넘기기`, S => S.rec.skip),
  goat: least(n => `염소로 적 ${n}마리 잡기`, S => S.rec.goat),
  // 마계의 별: 붉은 달과 막마다의 규칙에서 나온다
  bell: least(n => `종이 울릴 때 적 ${n}마리 잡기`, S => S.rec.bell || 0),
  near: most(n => n ? `붉은 달에 붙어 선 봉멤 ${n}명 이하` : '붉은 달에 봉멤끼리 붙이지 않기', S => S.rec.near || 0),
  grown: most(n => `되살아난 적 ${n}마리 이하`, S => S.rec.grown || 0),
  ate: least(n => `염소로 붉은 싹 ${n}개 먹기`, S => S.rec.ate || 0),
  fog: least(n => `안개 속의 적 ${n}마리 잡기`, S => S.rec.fog || 0),
  out: most(n => `안개를 모두 지나온 적 ${n}마리 이하`, S => S.rec.out || 0),
  pre: least(n => `첫 안개 앞에서 정예 ${n}마리 잡기`, S => S.rec.pre || 0),
  lava: least(n => `용암으로 적 ${n}마리 잡기`, S => S.rec.lava || 0),
  shard: least(n => `달 조각 ${n}개 모으기`, S => S.rec.shard || 0),
  moon: most(n => n ? `붉은 달에 놓친 적 ${n}마리 이하` : '붉은 달에 적을 놓치지 않기', S => S.rec.moon || 0),
  shade: { t: n => `우두머리 그림자를 ${n}초 안에 잡기`, v: S => { const b = S.mobs.find(m => m.ghost); return S.rec.shade ? ceil(S.rec.shade) : b ? ceil(S.t - b.t0) : 0; }, ok: (x, n, S) => !!S.rec.shade && x <= n, no: (x, n) => x > n, w: (x, n) => x ? `${x}/${n}초` : '' },
  woke: { t: n => `깨어난 우두머리를 ${n}초 안에 잡기`, v: S => { const b = S.mobs.find(m => m.woke && !m.ghost); return S.rec.woke ? ceil(S.rec.woke) : b ? ceil(S.t - b.woke) : 0; }, ok: (x, n, S) => !!S.rec.woke && x <= n, no: (x, n) => x > n, w: (x, n) => x ? `${x}/${n}초` : '' },
};
/** 스테이지마다 [보통의 둘째·셋째, 어려움의 둘째·셋째] */
const N = 'hp:900 set:6|hp:900 set:10,big:0 mar:5|ko:3 one:15,air:2 boss:110|air:1 boss:110,hp:900 role:5|leak:2 skip:6,big:0 set:10|hp:950 set:12,hp:900 boss:105|air:2 l5:5,leak:3 wal:5|leak:2 wal:7,ko:3 l5:4|big:0 l5:7,air:2 boss:100|hp:950 boss:105,hp:950 skip:5|leak:2 skip:7,air:1 few:11|big:0 few:11,ko:2 boss:95|hp:900 last:0,leak:3 goat:100|air:1 set:14,hp:1000 one:12|big:1 l5:9,hp:1000 boss:90|hp:1000 boss:105';
const LIST = N.split(',').map(s => s.split('|').map((m, h) => [['clear', WAVES[h]], ...m.split(' ').map(g => { const [k, n] = g.split(':'); return [k, +n]; })]));
/** 마계의 둘째·셋째 */
const HELL = 'bell:22 shard:3,moon:1 shade:45,bell:25 woke:25,near:5 moon:1,shard:3 near:4,near:2 woke:35,ate:20 moon:2,grown:35 shade:55,ate:30 woke:40,fog:25 moon:1,shard:4 out:3,pre:8 woke:45,lava:4 moon:1,lava:5 shade:50,moon:0 woke:50'.split(',').map(m => [['clear', WAVES[1]], ...m.split(' ').map(g => { const [k, n] = g.split(':'); return [k, +n]; })]);
/** 그 스테이지의 별 조건 셋: [[갈래, 숫자], …]. h 0 보통, 1 어려움, 2 마계 */
export const goals = (i, h) => h > 1 ? HELL[i] : LIST[i][h ? 1 : 0];
export const says = ([k, n]) => GOAL[k].t(n);
/** 지금 판에서 조건 하나가 어떻게 되고 있나: on 지금 깨면 딴다, no 이제 틀렸다, w 진행 */
export const look = ([k, n], S) => { const G = GOAL[k], v = G.v(S); return { on: G.ok(v, n, S), no: !!G.no?.(v, n, S), w: G.w(v, n), v }; };
/** 깬 판에서 딴 별: 이룬 조건마다 한 비트 */
export const earn = S => S.endless || !S.won ? 0 : goals(S.stage, S.lvl).reduce((a, g, i) => a | (look(g, S).on ? 1 << i : 0), 0);
export const bits = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1);
/** 별 하나마다 얻는 코어 */
export const per = h => h > 1 ? 3 : 1;
/** 난이도의 이름과 저장 이름표 */
export const LVN = ['보통', '어려움', '마계'], LVK = 'nhm';
/** 지금까지 딴 별(비트). 막 하나나 전체의 합도 센다 */
export const have = (i, h) => Save.star[i + LVK[+h || 0]] || 0;
export const sum = (a = 0, b = LIST.length) => { let n = 0; for (let i = a; i < b; i++) for (const h of [0, 1, 2]) n += bits(have(i, h)); return n; };
