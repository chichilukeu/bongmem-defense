// 온라인 계정과 순위: 이름을 등록하고, 진행도를 저장하고, 코드로 불러오고, 무한 모드 순위를 받아 온다.
// 표와 규칙은 수퍼베이스_붙여넣기.sql. 연결이 없거나 끊겨도 게임은 그대로 되고, 다시 이어지면 밀린 것을 보낸다.
import { Save, store, heard, adopt, treat, face, ARENA } from './save.js';
import { MEM } from './members.js';
import { LINK } from './link.js';
const { max } = Math, GAP = 20000, PC = 'bongmem-pc', SKIP = ['set', 'dev', 'me', 'face'];
export const linked = () => !!(LINK.url && LINK.key);
const ask = async (fn, a, bye) => { const r = await fetch(`${LINK.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: LINK.key, 'content-type': 'application/json' }, body: JSON.stringify(a), keepalive: !!bye, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw Error(r.status); return r.json(); };
/** 이 브라우저의 번호. 다른 컴퓨터에서 더 나중에 저장했는지 가리는 데만 쓴다 */
const pc = () => { let v = localStorage.getItem(PC); if (!v) localStorage.setItem(PC, v = crypto.randomUUID()); return v; };
/** 온라인에 올리는 저장. 소리와 화면 설정은 컴퓨터마다 따로다. face 는 표에서 읽기 쉽게 적는 프로필의 한글 이름 */
const snap = () => ({ ...Object.fromEntries(Object.entries(Save).filter(([k]) => !SKIP.includes(k))), face: MEM[face()].n });
const keep = () => { heard.on = 0; store(); heard.on = 1; };
/** 이름 선물은 그 이름이 정말 내 것이 된 다음에 준다(온라인에서는 코드를 받은 뒤) */
const gift = () => Save.me && (Save.me.c || !linked()) && treat();
let tm = 0, busy = 0, more = 0, last = -GAP;
/** 이름을 등록한다. { err } 는 taken 이미 있는 이름, bad 쓸 수 없는 이름, slow 너무 여러 번, off 연결 안 됨 */
export const join = async n => { if (!linked()) { Save.me = { n }; gift(); keep(); return {}; } try { const r = await ask('bd_join', { p_name: n }); if (r.err) return r; Save.me = { n: r.name, c: r.code, v: 0 }; gift(); keep(); push(1); return {}; } catch { Save.me = { n }; keep(); return {}; } };
/** 코드로 계정을 찾는다. 찾기만 하고, take 를 불러야 이 컴퓨터의 기록이 바뀐다 */
export const find = async c => { if (!linked()) return { err: 'off' }; try { return await ask('bd_load', { p_code: c }); } catch { return { err: 'off' }; } };
export const take = r => { adopt(r.save); Save.me = { n: r.name, c: r.code, v: r.ver }; B = 0; if (gift()) push(1); keep(); };
/** 진행도를 올린다. 바로(now) 아니면 조금 모았다가 20초에 한 번 */
export const push = now => { if (!linked() || !Save.me?.n || Save.me.redo || Save.dev?.on) return; if (tm && !now) return; clearTimeout(tm); tm = setTimeout(send, now ? 0 : max(3000, last + GAP - performance.now())); };
async function send(bye) {
  clearTimeout(tm); tm = 0; if (busy) { more = 1; return; } busy = 1; last = performance.now(); let fail = 0;
  try {
    const m = Save.me; if (!m.c) { const r = await ask('bd_join', { p_name: m.n }); if (r.code) { m.c = r.code; m.n = r.name; m.v = 0; gift(); keep(); } else { if (r.err !== 'slow') { m.redo = r.err; keep(); } return; } }
    const q = Object.entries(m.q || {}).map(([at, r]) => ({ at: +at, ...r })), r = await ask('bd_save', { p_code: m.c, p_pc: pc(), p_ver: m.v || 0, p_save: snap(), p_run: q }, bye === 1); if (Save.me !== m) return;
    if (r.err === 'none') { delete m.c; m.redo = 'none'; } else if (!r.err || r.err === 'old') { for (const a of q) if (m.q?.[a.at]?.w === a.w && m.q[a.at].k === a.k) delete m.q[a.at]; if (r.err) adopt(r.save); m.n = r.name; m.v = r.ver; if (q.length) B = 0; } keep();
  } catch { fail = 1; } finally { busy = 0; if (more || fail) { more = 0; clearTimeout(tm); tm = setTimeout(send, fail ? 60000 : 1500); } }
}
/** 무한 모드 한 판이 끝났다: 맵마다 가장 좋은 기록 하나를 들고 있다가 올린다 */
export const ran = (map, w, k) => { const at = ARENA.indexOf(map), m = Save.me; if (at < 0 || w < 1 || !m || Save.dev?.on) return; const o = (m.q ||= {})[at]; if (!o || w > o.w || w === o.w && k > o.k) m.q[at] = { w, k, f: MEM[face()].n }; keep(); push(1); };
let B = 0, bt = 0;
/** 다섯 맵의 순위. 30초 안에 다시 열면 받아 둔 것을 쓴다 */
export const boards = async () => { if (!linked()) return 0; if (B && performance.now() - bt < 30000) return B; try { B = await ask('bd_board', { p_code: Save.me?.c || null }); bt = performance.now(); } catch { return 0; } return B; };
export const held = i => B?.[i];
heard.fn = () => push();
document.addEventListener('visibilitychange', () => { if (document.hidden && tm && linked()) send(1); });
if (gift()) keep(); if (Save.me?.n) push(1);
