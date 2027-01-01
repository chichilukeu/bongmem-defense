// 무한 모드 순위. 맵마다 따로 겨루고, 한 사람에 한 줄(가장 멀리 간 기록)이다. 연결돼 있으면 cloud.js 가 받아 둔 진짜 순위를, 아니면 예시를 돌려준다
import { Save, ARENA, FACES, face, cleared, rank } from './save.js';
import { sum } from './stars.js';
import { STAGES } from './field.js';
import { UNIT } from './units.js';
import { linked, held, look } from './cloud.js';
import { MEM } from './members.js';
const { max, min } = Math;
/** 온라인 순위를 잇기 전에 화면을 볼 수 있게 채워 두는 예시 100명. 공개 사이트에는 넣지 않는다(dev/site.py 가 0 으로 바꾼다) */
export const SAMPLE = 0;
/** 순위판에 싣는 가장 아래 순위 */
export const MOST = 100;
/** 표에는 프로필이 한글 이름으로 적힌다 */
const WHO = Object.fromEntries(FACES.map(id => [MEM[id]?.n, id]));
const A = '졸린 씩씩한 느긋한 배고픈 수줍은 용감한 엉뚱한 부지런한 반짝이는 조용한'.split(' '), B = '염소 고봉밥 뿔피리 길목 파수꾼 풀밭 우주별 주먹밥 종이배 솜뭉치'.split(' '), TOP = ['고봉리주민', '밤샘수비대', '염소목동', '첫웨이브', '코인부자', '느긋한염소', '우주염소지기', '봉치동학생', '길막장인', '별수집가'], BEST = [47, 39, 42, 35, 28], M = {};
const fake = at => M[at] ||= (() => { let s = 7919 * (at + 3); const r = () => (s = s * 16807 % 2147483647) / 2147483647, ids = Object.keys(UNIT), mix = L => { L = [...L]; for (let i = L.length; i > 1;) { const j = r() * i-- | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }, N = [...mix(TOP), ...mix(A.flatMap(a => B.map(b => a + b)))].slice(0, MOST), F = mix(ids); let w = BEST[at]; return N.map((n, i) => { if (i) w = max(3, w - (i < 6 ? 1 + (r() * 2 | 0) : r() < (w - 3) / (MOST + 6 - i) ? 1 : 0)); return { n, f: F[i % F.length], w }; }); })();
/** 지어낸 예시를 보여 주는 중인가. 온라인에 연결되면 진짜 순위만 보여 준다 */
export const sample = () => !!SAMPLE && !linked();
let msg = '순위를 불러오는 중이에요.';
/** 순위가 비었을 때 대신 보여 줄 말 */
export const shut = t => { if (t !== undefined) msg = t; return linked() ? msg : ''; };
/** 맵 하나의 순위. L 위에서부터 [{ n 이름, f 프로필, w 웨이브, me 나인가 }], r 내 순위(0 이면 아직 모름), w 내 기록 */
export const board = id => {
  const at = ARENA.indexOf(id), mine = Save.best[id] || 0, n = Save.me?.n || '나';
  if (linked()) { const b = held(at); return b ? { L: b.L.map((d, i) => ({ ...d, f: WHO[d.f] || 'gobong', me: i + 1 === b.r ? 1 : 0 })), r: b.r, w: max(b.w, mine) } : { L: [], r: 0, w: mine }; }
  const L = SAMPLE ? [...fake(at)] : []; let r = 0; if (mine && SAMPLE) { r = L.filter(a => a.w >= mine).length + 1; if (r <= MOST) { L.splice(r - 1, 0, { n, f: face(), w: mine, me: 1 }); L.length = min(L.length, MOST); } } return { L, r, w: mine };
};
/** 받은 덱을 게임의 봉멤으로 옮긴다. 기록의 덱은 한글 이름, 저장된 팀은 봉멤 번호로 온다 */
const deckOf = L => (Array.isArray(L) ? L : []).map(([n, r, p]) => [UNIT[n] ? n : WHO[n], min(5, max(1, r | 0)), p | 0]).filter(a => UNIT[a[0]]).slice(0, 8), no = i => i < 0 ? '-' : `${(i / 3 | 0) + 1}-${i % 3 + 1}`;
const mineAt = at => { const id = ARENA[at], o = Save.run?.[id]; let hi = -1, hell = 0; for (let i = 0; i < STAGES; i++) { if (cleared(i)) hi = i; if (Save.clear[i + 'm']) hell++; } const ok = o && o.w === Save.best[id]; return { k: ok ? o.k : -1, day: ok ? o.day : '', d: ok ? deckOf(o.d) : Save.team.map(a => [a, rank(a), 0]), cur: ok ? 0 : 1, st: no(hi), hell, star: sum(), W: ARENA.map(a => Save.best[a] || 0) }; };
/** 예시 순위의 선수 카드: 이름에서 지어낸다 */
const fakeCard = (at, d) => { let s = [...d.n].reduce((a, h) => (a * 31 + h.charCodeAt(0)) % 2147483647, 7 + at); const r = () => (s = s * 16807 % 2147483647) / 2147483647, L = Object.keys(UNIT), D = []; r(); while (D.length < 8) D.push([L.splice(r() * L.length | 0, 1)[0], 1 + (r() * 5 | 0), 4 + (r() * r() * 30 | 0)]); return { k: d.w * 26 + (r() * 60 | 0), day: '2027.01.01', d: D, cur: 0, st: no(14), hell: r() * 16 | 0, star: 70 + (r() * 60 | 0), W: ARENA.map((_, i) => i === at ? d.w : r() < .2 ? 0 : max(1, d.w * (.35 + r() * .6) | 0)) }; };
/** 선수 카드에 적을 것: { k 잡은 적(-1 모름), day 세운 날, d 덱 [[봉멤, 랭크, 피해 몫]], cur 그 판의 덱이 아니라 지금 덱인가, st 스토리, hell 마계, star 별, W 맵마다의 기록 }. 온라인이면 약속(Promise)이고 못 받으면 0 */
export const card = (at, d) => d.me ? mineAt(at) : !linked() ? fakeCard(at, d) : look(at, d.n).then(v => v && { k: v.k, day: v.day, d: deckOf(v.d), cur: v.cur, st: /^\d-\d/.test(v.st) ? v.st.slice(0, 3) : '-', hell: v.hell, star: v.star, W: v.W });
