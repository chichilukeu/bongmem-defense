// 휴대폰에서만 쓰는 것: 전체 화면과 가로 고정, 화면 꺼짐 막기, 손가락으로 고봉 움직이기. 모양은 phone.css
import { PH, VP, pt, box } from './vp.js';
import { Save } from './save.js';
import { HERO } from './attacks.js';
const D = document, { hypot, max, min } = Math;
/** 전체 화면을 쓸 수 있는 브라우저인가. 아이폰은 사이트의 전체 화면을 막아 두었다 */
export const canFull = () => !!D.fullscreenEnabled && !!D.documentElement.requestFullscreen;
/** 화면을 꽉 채우고, 휴대폰은 가로로 고정한다 */
export const wide = async () => { await D.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (PH) try { await screen.orientation.lock('landscape'); } catch { /* 고정할 수 없으면 세로로 들었을 때 게임이 옆으로 눕는다 */ } };
/** 처음 누를 때 전체 화면으로. 설정에서 껐으면 하지 않는다 */
export const touchUp = ui => { if (!PH) return; lie(ui); addEventListener('pointerup', () => { if (Save.set.fs !== 0 && canFull() && !D.fullscreenElement) wide().catch(() => { }); }, { once: true, capture: true }); };
/** 세로로 든 채 게임이 옆으로 누우면 브라우저가 목록과 막대를 엉뚱한 쪽으로 민다. 그때만 손가락을 직접 따라가게 한다 */
const lie = ui => ui.addEventListener('pointerdown', e => {
  if (!VP.rot || !e.isPrimary) return; const L = e.target.closest('.dgr,.arl'), I = e.target.closest('input[type=range]'), on = (m, up) => { const end = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); up?.(); }; addEventListener('pointermove', m); addEventListener('pointerup', end); addEventListener('pointercancel', end); };
  if (I) { const set = e => { const b = box(I), s = +I.step || .05; I.value = max(0, min(1, Math.round((pt(e)[0] - b.left) / b.width / s) * s)); I.dispatchEvent(new Event('input', { bubbles: true })); }; set(e); on(e => e.isPrimary && set(e)); return; }
  if (L) { let y = pt(e)[1], v = 0, t = e.timeStamp; L.style.scrollSnapType = 'none'; on(e => { if (!e.isPrimary) return; const q = pt(e)[1], d = y - q; L.scrollTop += d; v = v * .4 + d / max(1, e.timeStamp - t) * .6; y = q; t = e.timeStamp; }, () => { let n = performance.now(); const go = a => { const k = min(40, a - n); n = a; v *= .994 ** k; L.scrollTop += v * k; if (Math.abs(v) > .03 && L.isConnected) requestAnimationFrame(go); else L.style.scrollSnapType = ''; }; requestAnimationFrame(go); }); }
});
/** 이름과 코드를 적을 때: 휴대폰 자판이 화면의 절반을 가리므로, 적는 창을 남은 자리에 맞춰 옮기고 키운다. 세로로 들었으면 창도 바로 세운다. fit 은 창의 나무 판을 새 크기로 다시 그린다 */
let tall = innerHeight; const box1 = () => { const e = D.activeElement; return e?.matches?.('input[data-tx]') ? e : null; };
/** 자판 때문에 줄어든 화면인가. 그때는 게임 크기를 다시 맞추지 않는다 */
export const typing = () => PH && box1() && innerWidth === VP.iw ? 1 : 0;
export const keys = (fit, size) => {
  if (!PH || !window.visualViewport) return; const V = visualViewport, C = D.documentElement.classList; let w = null;
  const put = () => {
    const f = box1(), e = f?.closest('.acw'); if (w && w !== e) { w.style.translate = w.style.rotate = w.style.scale = ''; w = null; } const up = e && V.height < tall * .8; C.toggle('kb', !!up); C.toggle('kbs', !!up && V.height < 330); fit();
    if (!up) { if (e) e.style.translate = e.style.rotate = e.style.scale = ''; else { if (scrollY || scrollX) scrollTo(0, 0); if (innerHeight !== tall || innerWidth !== VP.iw) size(); } return; }
    w = e; e.style.translate = e.style.rotate = e.style.scale = ''; const r = e.getBoundingClientRect(), W = e.offsetWidth, H = e.offsetHeight, s = min((V.width - 16) / W, (V.height - 14) / (H + 24), 1.5), x = V.offsetLeft + V.width / 2 - (r.left + r.right) / 2, y = V.offsetTop + V.height / 2 - (r.top + r.bottom) / 2 + (C.contains('kbs') ? 0 : 8);
    e.style.translate = VP.rot ? `${y}px ${-x}px` : `${x}px ${y}px`; e.style.rotate = VP.rot ? '-90deg' : ''; e.style.scale = s;
  };
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(put, 60); }; V.addEventListener('resize', soon); V.addEventListener('scroll', soon); addEventListener('focusin', soon); addEventListener('focusout', soon);
};
/** 게임 크기를 맞춘 때의 높이를 적어 둔다 */
export const full1 = () => { tall = innerHeight; };
/** 싸우는 동안 화면이 저절로 꺼지지 않게 한다 */
let lock = 0; export const awake = on => { if (!PH || !navigator.wakeLock) return; if (!on) { lock?.release?.(); lock = 0; } else if (!lock) { lock = 1; navigator.wakeLock.request('screen').then(l => { lock ? lock = l : l.release(); l.onrelease = () => { lock = 0; }; }).catch(() => { lock = 0; }); } };
/** 고봉을 부른 다음 땅을 누르면 그리로 걸어가고, 누른 채 끌면 손가락을 따라온다. 가까운 적은 알아서 들이받는다 */
export const lead = (app, S) => {
  const h = S.hero; if (!h.on || h.ko > 0) { app.walk = 0; return {}; } const to = app.step || app.fire && app.m; app.step = 0; if (to) { const [x, y] = to; app.walk = [max(14, min(946, x)), max(S.map === 'yard' ? 92 : 146, min(446, y))]; }
  let w = app.walk, dx = w ? w[0] - h.X : 0, dy = w ? w[1] - h.Y : 0; if (w && hypot(dx, dy) < 5) { app.walk = 0; dx = dy = 0; } const t = S.first(h, HERO.r); return { l: 0, u: 0, r: dx, d: dy, dash: 0, fire: !!t, x: t?.X, y: t?.Y };
};
