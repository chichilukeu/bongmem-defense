// 이어하기: 저장한 팀(decks), 깬 스테이지, 별(star: 조건 셋을 비트로), 무한 모드 기록, 팀, 재화(gold 고봉밥, candy 코어(예전 별사탕, 저장 이름은 그대로)), 성장, 봉멤마다의 랭크(rank), 전투에서 만난 적(met: '이름.0' 기본, .1 정예, .2 우두머리. 아직 없으면 screens.js 의 recall 이 채운다), 무한 모드의 창살이 깨지는 장면을 보았나(unl), 설정, 프로필(pf: 봉멤 하나), 계정(me: n 이름, c 코드, v 온라인 저장 번호, q 아직 안 올린 무한 기록, redo 이름을 다시 정해야 하는 까닭), 이름 선물을 받았나(gift). 이 컴퓨터의 브라우저에 저장하고, 연결돼 있으면 cloud.js 가 온라인에도 올린다. 봉멤 서른한 명은 처음부터 모두 함께한다.
import { UNIT } from './units.js';
import { STAGES } from './field.js';
const KEY = 'bongmem-defense-1';
/** 한 팀의 가장 많은 수 */
export const TEAM = 8;
/** 처음에 짜여 있는 팀 */
const BASE = ['haetnyang', 'nezumi', 'bongsik', 'qupi', 'songpan', 'gekos', 'cecilia', 'anna'];
/** 성장: 이름, 아이콘, 한 단계의 값, 가장 높은 단계, 설명 */
export const GROW = { atk: ['봉멤 공격력', 'punch', '+3%', 10, '모든 봉멤이 더 세게 때려요.'], hp: ['길 위 체력', 'shield', '+4%', 10, '길 위에 서는 봉멤이 더 튼튼해져요.'], coin: ['시작 코인', 'coin', '+12', 10, '코인을 더 가지고 시작해요.'], wal: ['코인 속도', 'bank', '+3%', 10, '코인이 더 빨리 모여요.'], orb: ['우주 염소 체력', 'heart', '+60', 10, '우주 염소가 더 오래 버텨요.'], hero: ['고봉', 'crown', '+5%', 10, '고봉의 공격과 대행진이 세지고 체력도 늘어요.'] };
export const price = lv => 60 + lv * 45 + lv * lv * 5;
/** 설정: 소리(all 전체, bgm 배경음, sfx 전투, ui 버튼, mute 끄기, blur 창을 벗어나면 끄기) · 화면(gfx 그래픽 3 높음 1 중간 0 낮음, shake 흔들림, flash 번쩍임, num 피해 숫자 0 없음 1 치명타만 2 모두, tray 카드 판 0 금테 1 나무, hpn 체력 숫자, say 스킬 이름) · 편의(auto 웨이브 자동, slow 놓을 때 느리게, ap 자동 멈춤, sure 되팔기 전에 묻기) */
export const SET = { all: 1, bgm: .4, sfx: .7, ui: .6, mute: 0, blur: 1, gfx: 3, shake: 1, flash: 1, num: 2, tray: 0, hpn: 1, say: 1, auto: 0, slow: 1, ap: 1, sure: 1 };
const D = { v: 4, clear: {}, star: {}, best: {}, team: [...BASE], decks: [], gold: 0, candy: 0, grow: {}, rank: {}, fav: 'gobong', set: { ...SET }, spd: 1 };
/** 개발자 모드: on 켜짐, free 모두 공짜, cool 기다림 없음, many 배치 수 제한 없음, orb 덩어리 무적, mem 봉멤 무적, stop 적 멈추기 */
export const DEV = { on: 0, free: 1, cool: 1, many: 1, orb: 0, mem: 0, stop: 0 };
export const Save = structuredClone(D);
try {
  const j = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(Save, j); Save.set = { ...D.set, ...j.set }; if (j.all && !j.dev) Save.dev = { ...DEV }; delete Save.all;
  if (j.team && !(j.v >= 2)) { const c = j.clear || {}; Save.clear = Object.fromEntries(Object.entries(c).filter(([k]) => +k[0] < 3 && k.length === 2)); Save.how = 0; } // 아주 예전 저장: 1-1~1-3 만 옮긴다
  if (j.team && !(j.v >= 3)) Save.gold = (j.gold || 0) + (j.tix || 0) * 300; // 모집이 없어졌다: 남은 모집권은 코인으로 돌려준다
  if (Save.set.mute) Object.assign(Save.set, { all: 0, mute: 0 }); Save.set.hpn = Save.set.say = 1; if (Save.set.gfx === 2) Save.set.gfx = 1; if (Save.met?.['akbo.2']) { delete Save.met['akbo.2']; Save.met['yohan.2'] = 1; } // 2막 우두머리가 악보 대장에서 요한으로 바뀌었다. 설정 창에서 뺀 항목이 꺼진 채 남지 않게 한다(그래픽의 '보통'은 중간으로)
  if (!(j.v >= 4)) { const K = Object.keys(Save.clear).filter(k => Save.clear[k]); Save.star = Object.fromEntries(K.map(k => [k, 1])); Save.candy = K.length; } // 별이 셋으로 늘었다: 깬 스테이지는 첫 별을 딴 것으로 옮기고, 그만큼 코어도 넣어 둔다
  delete Save.dev; Save.v = 4; delete Save.own; delete Save.tix; delete Save.pity;
} catch { /* 저장이 깨졌으면 처음부터 */ }
Save.team = [...new Set(Save.team)].filter(id => UNIT[id]).slice(0, TEAM);
/** 팀 편성에서 세운 여덟 자리. 빈 자리는 0. 자리 기록이 팀과 어긋나면 앞에서부터 채운다 */
export const seats = () => { const P = Save.pos?.filter(Boolean).join() === Save.team.join() ? Save.pos : Save.team; return Array.from({ length: TEAM }, (_, i) => P[i] || 0); };
/** 팀 보관함: 저장해 둔 팀 다섯. 선 자리까지 그대로 적고 빈 자리는 0. 아직 저장하지 않은 칸은 0 */
export const DECKS = 5, deck = i => { const L = Save.decks?.[i], P = Array.from({ length: TEAM }, (_, k) => UNIT[L?.[k]] ? L[k] : 0); return P.some(Boolean) ? P : 0; };
/** 저장할 때마다 온라인에도 알린다(cloud.js 가 fn 을 채운다) */
export const heard = { on: 1, fn: 0 };
export const store = () => { if (heard.on) heard.fn?.(); try { localStorage.setItem(KEY, JSON.stringify(Save)); } catch { /* 저장할 수 없는 창 */ } };
export const cleared = i => !!(Save.clear[`${i}n`] || Save.clear[`${i}h`] || Save.clear[`${i}m`]);
export const opened = i => !!Save.dev?.on || i === 0 || cleared(i - 1);
/** 마계는 그 스테이지의 어려움을 깨면 열린다 */
export const hellOpen = i => !!Save.dev?.on || !!Save.clear[`${i}h`];
/** 내 프로필로 고른 봉멤. 아직 안 골랐으면 팀의 첫 봉멤 */
/** 프로필로 고를 수 있는 얼굴: 고봉과 봉멤 서른한 명 */
export const FACES = ['gobong', ...Object.keys(UNIT)];
export const face = () => [Save.pf, ...Save.team].find(id => FACES.includes(id)) || BASE[0];
/** 무한 모드 한 판의 덱: [봉멤, 랭크, 그 판에서 준 피해의 몫(%)]. 기록을 세우면 run(맵마다 { w 웨이브, k 잡은 적, d 덱, day 날짜 })에 남긴다 */
export const lineOf = S => { const all = Object.values(S.dealt).reduce((a, b) => a + b, 0) || 1; return S.team.filter(id => UNIT[id]).map(id => [id, Math.min(5, S.rank[id] || 1), Math.round((S.dealt[id] || 0) / all * 100)]); };
export const today = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}.${z(d.getMonth() + 1)}.${z(d.getDate())}`; };
/** 봉멤의 랭크(1~5) */
export const rank = id => Math.min(5, Save.rank[id] || 1);
/** 다음에 할 스테이지 */
export const upNext = () => { for (let i = 0; i < STAGES; i++) if (!cleared(i)) return i; return STAGES - 1; };
/** 무한 모드는 1-3 을 깨면 열린다. 개발자 모드에서는 늘 열려 있다 */
export const endless = () => cleared(2) || !!Save.dev?.on;
/** 무한 모드 맵: 막마다 하나. 그 막의 마지막 스테이지(1-3, 2-3, …)를 깨면 열린다 */
export const ARENA = ['gate', 'city2', 'town3', 'wood2', 'peak3'], arenaOpen = i => !!Save.dev?.on || cleared(i * 3 + 2);
/** 이기면 받는 고봉밥. h 0 보통, 1 어려움(1.5배), 2 마계(2배). 처음 깨면 다시 두 배 */
export const reward = (i, h, first) => (110 + i * 22 + (i % 3 === 2 ? 80 : 0)) * [1, 1.5, 2][+h || 0] * (first ? 2 : 1);
/** 개발자 모드를 켜고 끈다. 켤 때 진짜 기록을 따로 챙겨 두고, 끌 때 back 이면 그 기록으로 돌아간다 */
const REAL = ['clear', 'star', 'best', 'run', 'gold', 'candy', 'grow', 'rank', 'team', 'pos', 'met'];
export const devOn = (on, back) => { const V = Save.dev ||= { ...DEV }; if (on) { V.real = structuredClone(Object.fromEntries(REAL.map(k => [k, Save[k]]))); } else { if (back && V.real) for (const k of REAL) { if (V.real[k] === undefined) delete Save[k]; else Save[k] = V.real[k]; } delete V.real; } V.on = on ? 1 : 0; store(); };
/** 처음부터 다시: 설정과 계정만 남기고 모두 지운다 */
export const wipe = () => { const { gift } = Save; delete Save.dev; adopt({}); if (gift) Save.gift = gift; store(); };
/** 이름이 딱 "고봉"인 사람의 선물: 고봉밥 6000, 코어 90, 1~5막의 보통과 어려움을 모두 별 셋으로. 계정마다 한 번만 준다. 기록을 지우면 다시 주지 않는다. 도감의 만난 적은 비워 두면 깬 스테이지를 보고 다시 채워진다 */
export const treat = () => { if (Save.gift || Save.dev?.on || Save.me?.n !== '고봉') return 0; Save.gift = 1; Save.gold += 6000; Save.candy += 90; for (let i = 0; i < STAGES; i++) for (const h of 'nh') { Save.clear[i + h] = 1; Save.star[i + h] = 7; } delete Save.met; return 1; };
/** 기록을 통째로 바꾼다. 설정과 계정은 그대로 둔다 */
export const adopt = j => { const { set, me, dev } = Save; for (const k in Save) delete Save[k]; Object.assign(Save, structuredClone(D), structuredClone(j), { set }, me && { me }, dev && { dev }); Save.team = [...new Set(Save.team)].filter(id => UNIT[id]).slice(0, TEAM); };
