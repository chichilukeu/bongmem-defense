// 화면은 1920×1080 하나로 짠다(도트 960×540 을 2배). 창이 다르면 비율을 지킨 채 줄이거나 키운다.
export const DW = 960, DH = 540, VP = { x: 0, y: 0, w: 1920, h: 1080, rot: 0 };
/** 손가락으로 하는 기기(휴대폰·태블릿)인가. 휴대폰에서만 바뀌는 것은 모두 이 값과 html 의 ph(손가락)·sm(작은 화면)·rot(세로로 들었을 때)에 걸려 있어 PC 화면은 그대로다 */
export const PH = matchMedia('(pointer:coarse)').matches ? 1 : 0;
export function fitVP() {
  const rot = VP.rot = PH && innerHeight > innerWidth ? 1 : 0, W = rot ? innerHeight : innerWidth, H = rot ? innerWidth : innerHeight, s = Math.min(W / 1920, H / 1080), w = Math.round(1920 * s), h = Math.round(1080 * s); Object.assign(VP, { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h, iw: innerWidth });
  if (PH) { const c = document.documentElement.classList, b = document.body.style; c.add('ph'); c.toggle('sm', w < 880); c.toggle('rot', !!rot); b.width = rot ? W + 'px' : ''; b.height = rot ? H + 'px' : ''; b.transform = rot ? `translateX(${H}px) rotate(90deg)` : ''; }
  for (const id of ['cv', 'ui']) { const e = document.getElementById(id); if (e) Object.assign(e.style, { left: VP.x + 'px', top: VP.y + 'px', width: w + 'px', height: h + 'px' }); } return VP;
}
/** 누른 자리와 조각의 자리. 세로로 든 휴대폰에서는 게임이 옆으로 누워 있으므로 눕기 전의 자리로 되돌린다 */
export const pt = e => VP.rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
export const box = e => { const r = e.getBoundingClientRect(); return VP.rot ? { left: r.top, right: r.bottom, top: innerWidth - r.right, bottom: innerWidth - r.left, width: r.height, height: r.width } : r; };
