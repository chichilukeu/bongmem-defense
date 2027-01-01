// 무한 모드 화면: 맵 다섯 장이 나란히 서 있고, 고른 맵만 커튼처럼 넓게 펼쳐지며 순위판이 올라온다. 우두머리는 판 위에 서서 함께 오르내린다
import { ACTS, MAPS, prep } from './field.js';
import { Save, ARENA, arenaOpen, face } from './save.js';
import { VP, pt, box } from './vp.js';
import { medal, N } from './art/medal.js';
import { board, sample, shut as off } from './ranks.js';
import { linked, boards } from './cloud.js';
import { esc } from './account.js';
import { dotOf } from './dio.js';
import { playerWin } from './pcard.js';
import { ico, guard, bgd, faceIn } from './uikit.js';
const { round, max, min } = Math, SEE = 5, WIDE = 358;
/** 우주 염소의 자리(맵 그림의 도트). 맵의 길을 고치면 저절로 따라간다 */
const ORB = Object.fromEntries(ARENA.map(id => { const [c, r] = MAPS[id].orb; return [id, [round(5 + (c + .5) * 50), round(21 + (r + .5) * 44)]]; }));
const MD = {}, mts = (n, w, h, R, no) => { const [s, W, H] = MD[[n, w, h]] ||= (() => { const [c, W, H] = medal(n, w, h, R, no); return [c.toDataURL(), W, H]; })(); return `<i class="mts" style="background-image:url(${s});--n:${N};--w:${W};--h:${H};animation-timing-function:steps(${N});animation-delay:${(n - 1) * .34}s"></i>`; };
/** 순위 번호. 1·2·3위는 빛나는 금·은·동 판 */
const no = n => n && n < 4 ? `<span class="rno">${mts(n, 30, 29, 4, 1)}</span>` : `<span class="rno">${n || '-'}</span>`;
/** 얼굴. 1·2·3위는 테도 금·은·동 */
const pf = (id, n = 9, me) => `<span class="rpf ${n && n < 4 ? 'mt' : ''}"><span class="pf ${me ? 'gd' : ''}">${bgd(id, .85)}${faceIn(id, 36, 29, .85)}</span>${n && n < 4 ? mts(n, 38, 31, 3) : ''}</span>`;
const wv = n => `<span class="rwv"><em>${n}</em>웨이브</span>`;
const row = (d, n) => `<button class="rrw ${n < 4 ? 't' + n : ''} ${d.me ? 'me1' : ''}" data-a="who:${n}" title="덱 보기">${no(n)}${pf(d.f, n)}<b>${esc(d.n)}</b>${wv(d.w)}</button>`;
let at = 0;
export function arena(sc) {
  if (!arenaOpen(at)) at = 0; const s = sc.open('', { c: 'pgs', id: 'arena' }), $ = (q, e = s.e) => e.querySelector(q), BD = ARENA.map(board), card = i => s.e.querySelectorAll('.arc')[i]; let wait = 0;
  /** 펼쳐진 판: 다섯 줄이 보이고 굴리면 100위까지 */
  const open = i => { const { L, r, w } = BD[i]; return `<div class="aro"><div class="arl">${L.length ? L.map((d, k) => row(d, k + 1)).join('') : `<p>${off() || '아직 순위가 없어요.'}</p>`}</div><div class="arb" ${L.length > SEE ? '' : 'hidden'}><i></i></div><${w ? 'button data-a="who:me" title="덱 보기"' : 'div'} class="rrw pan lit my1">${no(r > 3 ? r : r && r + '')}${pf(face(), 9, 1)}<b>${esc(Save.me?.n || '나')}</b>${w ? wv(w) : '<small>아직 기록이 없어요</small>'}</${w ? 'button' : 'div'}><button class="bt g" data-a="run:${ARENA[i]}"><b>도전</b><small>보통 난이도</small></button></div>`; };
  /** 접힌 판: 맵 이름, 그 맵의 1위, 내 기록 */
  const shut = i => { const { L, r, w } = BD[i], o = arenaOpen(i), a = L[0]; return `<div class="arz"><b>${ACTS[i].n}</b>${o ? `<span class="ar1">${a ? `<span class="rno">${mts(1, 26, 25, 3, 1)}</span>` + pf(a.f, 1) + wv(a.w) : '<small>아직 순위가 없어요</small>'}</span><small>${w ? `내 기록 <em>${w}</em>${r ? ` · ${r}위` : ''}` : '내 기록 없음'}</small>` : `<small>${i + 1}-3을 깨면 열려요</small>`}</div>`; };
  /** 그림을 화면 픽셀에 딱 맞춰 깐다. 펼칠 때는 가려져 있던 양옆이 드러날 뿐 그림은 거의 움직이지 않는다(--sx 는 맵 가장자리에 있는 덩어리를 접힌 카드의 가운데로 당겨 오는 만큼) */
  const lay = () => { const d = devicePixelRatio || 1, u = VP.w / 960, k = dotOf(u), w = Math.ceil(WIDE * u * d / 2) * 2, h = Math.ceil(300 * u * d); for (const c of s.e.querySelectorAll('.cut')) { const id = c.dataset.m, [X, Y] = ORB[id], px = max(0, min(960 * k - w, round(X * k - w / 2))), py = max(0, min(540 * k - h, round(Y * k - 74 * u * d))); c.style.cssText = `width:${w / d}px;height:${h / d}px;--mx:${-w / 2 / d}px;--sx:${(px + w / 2 - X * k) / d}px;background:url(assets/map/${id}_b.png) ${-px / d}px ${-py / d}px/${960 * k / d}px ${540 * k / d}px`; /* 염소가 그림 오른쪽 끝에 있으면(봉우리) 펼쳤을 때 우두머리가 가리지 않게 왼쪽에 세운다 */ c.closest('.arc').style.setProperty('--bx', X * k - px > w * .65 ? 158 : 284); } };
  const fix = i => { const e = card(i), l = $('.arl', e), B = $('.arb', e); if (!l) return; const t = B.firstChild, n = () => l.scrollHeight - l.clientHeight, show = () => { t.style.cssText = `--h:${l.clientHeight / l.scrollHeight};--y:${n() ? l.scrollTop / n() : 0}`; }; l.onscroll = show; show(); const to = y => { const b = box(B), q = box(t).height; l.scrollTop = (y - b.top - q / 2) / (b.height - q) * n(); }; B.onpointerdown = e => { e.preventDefault(); B.setPointerCapture(e.pointerId); l.style.scrollSnapType = 'none'; to(pt(e)[1]); B.onpointermove = e => to(pt(e)[1]); B.onpointerup = B.onpointercancel = () => { B.onpointermove = null; l.style.scrollSnapType = ''; }; }; };
  s.draw = () => { BD.splice(0, 5, ...ARENA.map(board)); clearTimeout(wait);
    s.e.innerHTML = `${sc.head('무한 모드')}${sc.gold()}<div class="ars">${ARENA.map((id, i) => { const o = arenaOpen(i), on = i === at; return `<div class="arc ${on ? 'on' : ''} ${o ? '' : 'lock'}" ${o ? `data-a="act:${i}"` : ''}><span class="pf ${on ? 'gd' : ''}"><i class="cut" data-m="${id}"></i></span>${o ? '' : `<i class="lk">${ico('lock')}</i>`}${sample() && o ? '<span class="tag arx">예시 순위</span>' : ''}<div class="arp"><b class="arn">${ACTS[i].n}</b>${o ? guard(ACTS[i].boss) : ''}<div class="pan">${shut(i)}${on ? open(i) : ''}</div></div></div>`; }).join('')}</div><div class="arf tray">${sc.lineup()}</div>`; lay(); fix(at); prep(ARENA[at]); };
  s.draw(); s.resize = s.draw; if (linked()) boards().then(b => { off(b ? '' : '순위를 불러오지 못했어요.'); if (s.e.isConnected) s.draw(); });
  s.act = i => { if (i === at || !arenaOpen(i)) return; const a = card(at), b = card(i), P = $('.pan', b); s.e.querySelectorAll('.arc:not(.on) .aro').forEach(e => e.remove()); at = i; sc.app.snd('tab', .7); P.insertAdjacentHTML('beforeend', open(i)); fix(i); void P.offsetWidth; a.classList.remove('on'); $('.pf', a).classList.remove('gd'); b.classList.add('on'); $('.pf', b).classList.add('gd'); clearTimeout(wait); wait = setTimeout(() => { s.e.querySelectorAll('.arc:not(.on) .aro').forEach(e => e.remove()); prep(ARENA[at]); }, 420); };
  /** 순위의 한 사람을 누르면 선수 카드가 뜬다 */
  s.who = x => { const { L, r, w } = BD[at], d = x === 'me' ? { n: Save.me?.n || '나', f: face(), w, me: 1 } : L[x - 1]; if (!d?.w) return 0; playerWin(sc, d, at, x === 'me' ? r : +x); return 1; };
  const go = d => { for (let i = at + d; i >= 0 && i < ARENA.length; i += d) if (arenaOpen(i)) return s.act(i); };
  s.keys = k => { const l = $('.arc.on .arl'); if (k === 'escape') sc.app.act('back'); else if (k === 'arrowleft' || k === 'a') go(-1); else if (k === 'arrowright' || k === 'd') go(1); else if (k === 'arrowup' || k === 'arrowdown') l?.scrollBy({ top: (k === 'arrowup' ? -1 : 1) * l.clientHeight / SEE, behavior: 'smooth' }); else if (k === 'enter') sc.app.act('run:' + ARENA[at]); };
  return s;
}
