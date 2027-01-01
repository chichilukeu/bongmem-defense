// 이름 정하기, 프로필 고르기, 계정 불러오기, 설정의 계정 칸
import { Save, FACES, face } from './save.js';
import { join, find, take, linked } from './cloud.js';
import { MEM } from './members.js';
import { ico, pen, bgd, faceIn } from './uikit.js';
import { PH } from './vp.js';
/** 이름: 한글(초성만 적어도 된다), 영어, 숫자 2~8글자. 규칙은 수퍼베이스의 bd_join 과 같다 */
const OK = /^[가-힣ㄱ-ㅎa-zA-Z0-9]{2,8}$/, LEN = 8, CODE = 6, clean = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE);
const SAY = { len: '2~8글자로 적어 주세요.', chr: '한글, 영어, 숫자만 쓸 수 있어요.', bad: '쓸 수 없는 이름이에요.', taken: '이미 있는 이름이에요.', none: '없는 코드예요. 다시 확인해 주세요.', slow: '너무 여러 번 눌렀어요. 조금 뒤에 다시 해 주세요.', off: '지금은 연결할 수 없어요.', redo: { taken: '그 이름은 다른 사람이 먼저 쓰고 있어요.', bad: '그 이름은 쓸 수 없어요.', none: '이름을 다시 정해 주세요.' } };
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** 글자를 적는 창의 공통 부분. 한글을 짜 맞추는 중에는 건드리지 않고, 엔터는 다 짜 맞춘 다음에 듣는다 */
const typed = (s, f, on, go) => { const fit = () => { on(); }; f.oninput = e => { if (!e.isComposing) fit(); }; f.addEventListener('compositionend', () => setTimeout(fit)); let t = 0; f.onkeydown = e => { if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); clearTimeout(t); t = setTimeout(go, e.isComposing ? 60 : 0); } }; if (PH) { /* 휴대폰은 칸을 눌렀을 때만 자판을 띄우고, 눈 표시를 눌러도 자판을 닫지 않는다 */ s.e.addEventListener('mousedown', e => { if (e.target.closest('.ace')) e.preventDefault(); }); return; } setTimeout(() => f.focus(), 80); s.e.addEventListener('pointerdown', e => { if (!e.target.closest('input')) setTimeout(() => f.focus()); }); };
/** 누르면 프로필을 바꾸는 얼굴. 한 변 n, 그림 크기 z */
const me1 = (id, n, z) => `<button class="apf" data-a="acpf" title="프로필 바꾸기" aria-label="프로필 바꾸기"><span class="pf">${bgd(id, z)}${faceIn(id, n, n, z)}</span><i class="bt">${pen(n > 60 ? 1 : 0)}</i></button>`;
/** 프로필 고르기: 고봉과 봉멤 서른한 명 가운데 하나. 누르면 바로 바뀐다 */
export function faceWin(sc, now, pick) {
  const s = sc.open(`<div class="acw acf" data-w=""><b class="ctt">프로필 고르기</b><div class="afs">${FACES.map(id => `<button class="${id === now ? 'on' : ''}" data-a="acpick:${id}"><span class="pf ${id === now ? 'gd' : ''}">${bgd(id, 1.5)}${faceIn(id, 60, 66, 1.5)}</span><b>${MEM[id].s}</b></button>`).join('')}</div><button class="bt" data-a="no">닫기</button></div>`, { c: 'dim top9', id: 'face' });
  s.pick = id => { sc.close(s, 1); if (FACES.includes(id)) pick(id); }; s.keys = k => { if (k === 'escape') sc.app.act('no'); }; return s;
}
/** 처음 들어올 때 이름과 프로필을 정한다. 정하면 go 로 이어 간다. 처음 얼굴은 아무나 한 명 */
export function nameWin(sc, go) {
  const old = Save.me?.redo; let pf = FACES.includes(Save.pf) ? Save.pf : FACES[Math.random() * FACES.length | 0]; const s = sc.open(`<div class="acw" data-w=""><b class="ctt">이름 정하기</b><div class="acn"><span class="acp">${me1(pf, 92, 2)}</span><label><span>이름<i></i></span><input type="text" data-tx maxlength="${LEN}" placeholder="2~8글자" spellcheck="false" autocomplete="off" value="${esc(old ? Save.me.n : '')}"></label></div><p></p><div class="two">${linked() ? '<button class="bt" data-a="acload">계정 불러오기</button>' : ''}<button class="bt g big" data-a="acgo"><b>시작하기</b></button></div></div>`, { c: 'dim nmw', id: 'name' });
  const $ = q => s.e.querySelector(q), f = $('input'), p = $('p'), c = $('label i'), b = $('.g'), note = (t, bad) => { p.textContent = t || (linked() ? '순위에 보이는 이름이에요. 기록과 함께 온라인에 저장돼요.' : '게임에서 쓸 이름이에요.'); p.classList.toggle('bad', !!bad); }; let busy = 0;
  const count = () => { c.textContent = `${f.value.length}/${LEN}`; }; note(old && SAY.redo[old], old); count(); f.oncompositionupdate = () => setTimeout(count);
  s.up = async () => { if (busy) return; const n = f.value.trim(), no = m => { sc.app.snd('deny', .6); note(SAY[m], 1); f.focus(); }; if (n.length < 2 || n.length > LEN) return no('len'); if (!OK.test(n)) return no('chr'); busy = 1; b.disabled = true; b.firstChild.textContent = '확인하는 중'; Save.pf = pf; const r = await join(n); if (!s.e.isConnected) return; if (r.err) { busy = 0; b.disabled = false; b.firstChild.textContent = '시작하기'; return no(r.err); } sc.app.snd('ok'); sc.close(s, 1); go(); };
  s.face = () => faceWin(sc, pf, id => { pf = id; $('.acp').innerHTML = me1(pf, 92, 2); if (!PH) setTimeout(() => f.focus()); });
  s.load = () => loadWin(sc, () => { sc.close(s, 1); go(); }); s.keys = k => { if (k === 'escape') sc.app.act('back'); }; typed(s, f, () => { count(); note(); }, s.up); return s;
}
/** 계정 코드로 불러오기. 적는 글자는 눈 표시를 켜야 보인다 */
export function loadWin(sc, done) {
  const s = sc.open(`<div class="acw" data-w=""><b class="ctt">계정 불러오기</b><label class="acc"><input type="text" data-tx maxlength="12" spellcheck="false" autocomplete="off" autocapitalize="characters" aria-label="계정 코드">${'<i></i>'.repeat(CODE)}<button class="bt ace" data-a="acsee" title="코드 보기" aria-label="코드 보기"></button></label><p></p><div class="two"><button class="bt" data-a="no">취소</button><button class="bt g big" data-a="acgo"><b>불러오기</b></button></div></div>`, { c: 'dim top9', id: 'load' });
  const $ = q => s.e.querySelector(q), f = $('input'), p = $('p'), b = $('.g'), L = [...s.e.querySelectorAll('.acc>i')], note = (t, bad) => { p.textContent = t || '계정 코드 6글자를 적어 주세요.'; p.classList.toggle('bad', !!bad); }; let see = 0, busy = 0;
  const show = () => { L.forEach((e, i) => { const h = f.value[i]; e.textContent = h ? see ? h : '●' : ''; e.className = i === Math.min(f.value.length, CODE - 1) ? 'on' : ''; }); $('.ace').innerHTML = ico(see ? 'eye' : 'eyex'); }; note(); show();
  s.see = () => { see = !see; show(); if (!PH) f.focus(); };
  s.up = async () => { if (busy) return; const no = m => { sc.app.snd('deny', .6); note(SAY[m], 1); f.focus(); }; if (f.value.length < CODE) { sc.app.snd('deny', .6); note('6글자를 모두 적어 주세요.', 1); return; } busy = 1; b.disabled = true; b.firstChild.textContent = '찾는 중'; const r = await find(f.value); if (!s.e.isConnected) return; busy = 0; b.disabled = false; b.firstChild.textContent = '불러오기'; if (r.err) return no(r.err); const yes = () => { take(r); sc.app.snd('ok'); sc.close(s, 1); done(); }; if (Save.me?.n || Object.keys(Save.clear).length) sc.ask(`'${esc(r.name)}' 계정을 불러올까요?`, `이 ${PH ? '휴대폰' : '컴퓨터'}의 지금 기록 대신 이 계정의 기록을 써요.`, '불러오기', yes); else yes(); };
  s.yes = 0; s.keys = k => { if (k === 'escape') sc.app.act('no'); }; typed(s, f, () => { const v = clean(f.value); if (v !== f.value) f.value = v; note(); show(); }, s.up); return s;
}
/** 설정 · 편의의 맨 위 칸. 코드는 늘 가린 채로 열린다. 온라인 저장이 없는 판(클로드 링크)에는 이름과 프로필만 보인다 */
export const meBox = (see, copied, play) => { const m = Save.me; if (!m?.n) return ''; const id = face(); return `<div class="acb">${me1(id, 46, 1)}<div><small>계정 이름</small><b>${esc(m.n)}</b></div>${linked() ? `<div class="acd"><small>계정 코드</small>${m.c ? `<span class="${see ? 'on' : ''}">${[...m.c].map(h => `<i>${see ? h : '●'}</i>`).join('')}</span>` : '<em>받아 오는 중이에요</em>'}</div>${m.c ? `<button class="bt ace" data-a="acsee" title="코드 ${see ? '가리기' : '보기'}" aria-label="코드 ${see ? '가리기' : '보기'}">${ico(see ? 'eye' : 'eyex')}</button>` : ''}<div class="act"><button class="bt" data-a="accopy" ${m.c ? '' : 'disabled'}>${copied ? '복사했어요!' : '코드 복사하기'}</button>${play ? '' : '<button class="bt" data-a="acload">계정 불러오기</button>'}</div>` : ''}</div>`; };
export const copy = async t => { try { await navigator.clipboard.writeText(t); return 1; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = 0; try { ok = document.execCommand('copy'); } catch { /* 복사할 수 없는 창 */ } a.remove(); return ok; } };
