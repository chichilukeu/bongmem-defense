// 무한 모드 기록 게이지: 맵 그림이 왼쪽에서 차오르고, 오른쪽 끝은 맵 색 물결 두 겹이 세로로 넘실거린다. 오른쪽 한 켠(1 - ROOM)은 숫자가 앉게 비운다
const { sin, max, min, round } = Math, P = 2;
/** 게이지의 크기(1920 화면에서 그림 한 도트가 한 픽셀) */
export const GW = 956, GH = 38; const ROOM = .9;
/** 맵마다 그림에서 베어 오는 줄의 맨 위, 앞 물결과 뒤 물결의 색 */
const CUT = { gate: [69, '#dd6a27', '#ffa23e'], city2: [51, '#3f6fe0', '#74a6ff'], town3: [75, '#4f9a2a', '#9ad84e'], wood2: [95, '#1d8f72', '#54d3a0'], peak3: [65, '#7770de', '#aeb4ff'] };
const INK = '#2a1530', FOAM = '#fff5de', ST = {};
/** 맵 그림 한 줄. 이름이 잘 읽히게 왼쪽을 어둡게 가라앉혀 둔다 */
const strip = id => ST[id] ||= new Promise(r => { const g = new Image(); g.onload = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = GW; c.height = GH; x.drawImage(g, -2, -CUT[id][0]); x.fillStyle = '#1d1226'; for (let X = 0; X < GW; X += P) { const a = .8 - X / P / 210; if (a <= 0) break; x.globalAlpha = a; x.fillRect(X, 0, P, GH); } r(c); }; g.onerror = () => { ST[id] = 0; r(0); }; g.src = `assets/map/${id}_b.png`; });
/** L: [{ c 캔버스, id 맵, v 0~1 }]. 화면에서 사라지면 저절로 멈춘다. calm 이면 이미 다 차오른 채로 시작한다 */
export function pour(L, calm) {
  let t0 = 0, was = 0; const R = GH / P, G = L.filter(a => a.v > 0).map((a, n) => { a.c.width = GW; a.c.height = GH; if (a.c.offsetWidth * devicePixelRatio < GW) a.c.style.imageRendering = 'auto'; const o = { x: a.c.getContext('2d'), v: a.v, n, k: CUT[a.id], g: 0 }; strip(a.id).then(g => { o.g = g; }); return o; }), E = [0, 1, 2].map(() => new Array(R));
  const draw = now => {
    if (!G.length || !L[0].c.isConnected) return; requestAnimationFrame(draw); if (now - was < 62) return; was = now; if (G.some(a => !a.g) && !t0 && now - (draw.s ||= now) < 1500) return; t0 ||= now - (calm ? 4000 : 0); const t = (now - t0) / 1000;
    for (const { x, v, n, k, g } of G) {
      const up = 1 - (1 - min(1, max(0, t - .1 - n * .07) / 1.05)) ** 3, end = v * ROOM * GW / P * up, T = t * 3.1 + n * 1.7, [A, B, C] = E, bar = (c, a, b, y, o = 1) => { a = max(0, a); if (b <= a) return; x.globalAlpha = o; x.fillStyle = c; x.fillRect(a * P, y * P, (b - a) * P, P); }; x.clearRect(0, 0, GW, GH);
      for (let y = 0; y < R; y++) { const a = end + (sin(y * .34 - T) * 3 + sin(y * .17 + T * .6) * 1.3) * up, b = max(a + 2, end + 5 + sin(y * .34 - T * .9 + 1.5) * 3.2 * up); A[y] = round(a); B[y] = round(b); C[y] = round(max(b + 2, end + 10 + sin(y * .3 - T * .8 + 3) * 3.4 * up)); }
      for (let y = 0; y < R; y++) {
        const a = A[y], b = B[y], c = C[y]; if (g && a > 0) { x.globalAlpha = 1; x.drawImage(g, 0, y * P, a * P, P, 0, y * P, a * P, P); }
        bar(k[2], a - 7, a - 2, y, .4); for (let i = 7; i < 11; i++) if ((a - i + y) & 1) bar(k[2], a - i - 1, a - i, y, .4); bar(FOAM, a - 2, a, y, .9);
        bar(k[1], a, b, y); bar('#fff', b - 1, b, y, .45); bar(k[2], b, c, y); bar('#fff', c - 1, c, y, .45); bar(INK, c, max(c, C[y - 1] || 0, C[y + 1] || 0) + 1, y);
      }
    }
  }; requestAnimationFrame(draw);
}
