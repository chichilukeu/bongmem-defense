// 순위에서 사람을 누르면 뜨는 선수 카드: 왼쪽은 프로필이 선 금테 카드, 오른쪽은 기록을 세운 판의 덱과 그 사람의 기록, 아래는 맵마다의 무한 모드 기록(맵 그림이 차오르고 끝이 물결치는 게이지)
import { Save, ARENA, TEAM, store } from './save.js';
import { MEM } from './members.js';
import { ACTS } from './field.js';
import { medal } from './art/medal.js';
import { big } from './art/frame.js';
import { card } from './ranks.js';
import { esc } from './account.js';
import { moon } from './demonui.js';
import { pour, GW, GH } from './wave.js';
import { pic, ico, idle, bgd, face3, gems } from './uikit.js';
const { max, ceil } = Math;
const C0 = {}, mts = (n, w, h, R, no) => { const [s, W, H] = C0[[n, w, h]] ||= (() => { const [c, W, H] = medal(n, w, h, R, no, 1); return [c.toDataURL(), W, H]; })(); return `<i class="mts" style="background-image:url(${s});--n:1;--w:${W};--h:${H};animation:none"></i>`; };
const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
/** d: 순위의 한 줄 { n, f, w, me }, at 맵 번호, r 순위 */
export function playerWin(sc, d, at, r) {
  const s = sc.open('', { c: 'dim', id: 'pcard' }), $ = q => s.e.querySelector(q); let I = 0, err = 0, shown = 0;
  const now = () => Save.team.join(), ids = () => (I?.d || []).map(a => a[0]), same = () => ids().join() === now();
  const slot = (a, top) => { if (!a) return '<div class="pcc em"></div>'; const [id, k] = a, on = a === top; return `<div class="pcc ${on ? 'mv' : ''}">${on ? '<span class="tag gd">최고 피해</span>' : ''}<span class="pf ${on ? 'gd' : ''}"><span class="par">${bgd(id, 1.5)}${face3(id, 78, 61, 1.5)}</span><span class="pnm">${MEM[id].s}${gems(id, k)}</span></span></div>`; };
  s.draw = () => {
    const L = I?.d || [], top = L.filter(a => a[2] > 0).sort((a, b) => b[2] - a[2])[0], W = I?.W || ARENA.map((_, i) => err && i === at ? d.w : 0), full = max(20, ceil((max(0, ...W) + 1) / 10) * 10), st = (i, t, v) => `<div>${i}<span><small>${t}</small><b>${I ? v : '-'}</b></span></div>`;
    s.e.innerHTML = `<div class="pcw ${shown ? '' : 'in'}"><div class="pcb" data-w=""></div><div class="pcl ${r && r < 4 ? '' : 'pl'}"><span class="psk">${bgd(d.f, 4)}<i class="pel"></i>${idle(d.f)}</span><div class="pin"><b class="pol">${esc(d.n)}</b><span>${pic('pcw' + d.w, () => big(d.w, 60), 'pbg')}<b class="pol">웨이브</b></span><small>${ACTS[at].n}${I?.day ? ' · ' + I.day : ''}</small></div>${r && r < 4 ? `<span class="prk">${mts(r, 44, 42, 5, 1)}</span>${mts(r, 210, 446, 4)}` : `<span class="prk tag">${r || '-'}</span>`}</div><button class="bt r xx" data-a="back">${ico('x')}</button>
<div class="prt"><div class="pcs">${Array.from({ length: TEAM }, (_, i) => slot(L[i], top)).join('')}${err ? '<p><span>덱을 불러오지 못했어요.</span></p>' : ''}</div>${I?.cur ? '<span class="tag pcu">지금 덱</span>' : ''}
<div class="pcst">${st(ico('skull'), '잡은 적', I?.k >= 0 ? num(I.k) : '-')}${st(ico('flag'), '스토리', I?.st)}${st(moon(3), '마계', `${I?.hell}/15`)}${st(ico('star'), '별', I?.star)}</div>
<div class="pgs2">${ACTS.slice(0, 5).map((A, i) => `<div class="${i === at ? 'on' : ''} ${W[i] ? '' : 'no'}"><canvas width="${GW}" height="${GH}"></canvas><em>${A.n}</em><b>${W[i] || '-'}</b></div>`).join('')}</div>
<button class="bt g" data-a="follow" ${L.length && !same() ? '' : 'disabled'}>${ico('team')}<b>${L.length && same() ? '지금 쓰고 있는 덱이에요' : '이 덱 따라 하기'}</b></button></div></div>`;
    pour([...s.e.querySelectorAll('.pgs2 canvas')].map((c, i) => ({ c, id: ARENA[i], v: (W[i] || 0) / full })), shown === 2); shown = I ? 2 : 1;
  };
  s.follow = () => { const L = ids(); if (!L.length || same()) return; sc.app.snd('ui'); sc.ask('이 덱으로 바꿀까요?', '지금 팀 대신 이 덱을 써요.', '바꾸기', () => { Save.team = L; delete Save.pos; store(); sc.close(s); }); };
  s.keys = k => { if (k === 'escape') sc.app.act('back'); else if (k === 'enter') sc.app.act('follow'); };
  const got = card(at, d, r); if (got.then) { s.draw(); got.then(v => { if (!s.e.isConnected) return; if (v) I = v; else err = 1; s.draw(); }); } else { I = got; s.draw(); }
  return s;
}
