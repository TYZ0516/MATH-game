/* ========== 跨年煙火秀：畫面、動畫、主畫面夜空 ========== */
const COLS = ['#ff5d8f', '#ffd166', '#4cc9f0', '#9b5de5', '#06d6a0'];
const LVCOL = ['#ff5d8f', '#4cc9f0', '#06d6a0', '#9b5de5', '#ffd166'];
/* 半徑標籤：放在圓的正上方（拖曳點在右邊、圓心坐標在下方，都不會擋到）；太靠上緣時改放圓內上方。根號橫線蓋住整個根號內的數 */
const rLab = (x, yTop, r2) => { const t = sqrtTxt(r2), i = t.indexOf('√'), y = yTop - 10 < 16 ? yTop + 22 : yTop - 10;
  const body = i < 0 ? esc(t) : `${esc(t.slice(0, i))}√<tspan text-decoration="overline">${esc(t.slice(i + 1))}</tspan>`;
  return `<text x="${x}" y="${y}" fill="#ffd166" font-size="14" font-weight="800" text-anchor="middle" stroke="#0b1026" stroke-width="4" paint-order="stroke">r = ${body}</text>`; };
const lab = (x, y, t, c = '#fff', fs = 13, anchor = 'middle') => `<text x="${x}" y="${y}" fill="${c}" font-size="${fs}" font-weight="800" text-anchor="${anchor}" stroke="#0b1026" stroke-width="4" paint-order="stroke">${esc(t)}</text>`;
function starPath(cx, cy, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }
const star = ([x, y], cls = '') => `<path class="star ${cls}" data-x="${x}" data-y="${y}" d="${starPath(X(x), Y(y), 8)}"/>`;
function labOut([x, y], c, t, col) { // 標籤放在離圓心較遠的那一側
  const dx = x - c[0], dy = y - c[1], L = Math.hypot(dx, dy) || 1, ox = dx / L, oy = dy / L;
  let px = X(x) + ox * 22, py = Y(y) - oy * 18 + 4; px = Math.max(34, Math.min(S - 34, px)); py = Math.max(14, Math.min(S - 30, py));
  return lab(px, py, t, col, 12);
}
function skyBase(occ = []) {
  let g = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#1b2150"/></linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="${S}" height="${S}" fill="url(#sky)"/>`;
  for (let i = -R; i <= R; i++) { const ax = i === 0, c = ax ? '#5a6699' : '#1f2a55';
    g += `<line x1="${X(i)}" y1="${Y(R)}" x2="${X(i)}" y2="${Y(-R)}" stroke="${c}" stroke-width="${ax ? 1.4 : 1}"/><line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" stroke="${c}" stroke-width="${ax ? 1.4 : 1}"/>`;
    if (i && i % 2 === 0) g += `<text x="${X(i)}" y="${Y(0) + 13}" fill="#7f8bc0" font-size="10" text-anchor="middle">${M(i)}</text><text x="${X(0) - 4}" y="${Y(i) + 3}" fill="#7f8bc0" font-size="10" text-anchor="end">${M(i)}</text>`; }
  g += `<text x="${X(R) + 6}" y="${Y(0) + 4}" fill="#7f8bc0" font-size="12">x</text><text x="${X(0) + 5}" y="${Y(R) - 6}" fill="#7f8bc0" font-size="12">y</text>`;
  // 城市剪影
  let sk = `M0 ${S}`; const bs = [[0, 12], [18, 18], [34, 9], [50, 16], [70, 11], [86, 20], [104, 13], [126, 17], [146, 10], [164, 19], [184, 12], [204, 16], [222, 9], [240, 18], [262, 13], [280, 21], [300, 11], [318, 16], [336, 12], [352, 12]];
  bs.forEach(([x, h], i) => { const nx = (bs[i + 1] || [S])[0]; sk += ` L${x} ${S - h} L${nx} ${S - h}`; }); sk += ` L${S} ${S} Z`;
  return g + `<path d="${sk}" fill="#05081a"/>`;
}
const pad = ([x, y]) => `<g><circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="#ffd166"/></g>`;
const ring = (h, k, r2, col, extra = '') => `<circle cx="${X(h)}" cy="${Y(k)}" r="${Math.sqrt(r2) * U}" fill="none" stroke="${col}" ${extra}/>`;
const T = {
  levelName: ['第 1 關・定點發射', '第 2 關・瞄準星星', '第 3 關・雙星連線', '第 4 關・照式施放', '魔王・煙火大秀'],
  levelSub: ['給圓心和半徑，寫出圓方程式', '給圓心和圓上一點，先求半徑', '給直徑兩端，先找圓心再求半徑', '看方程式，點出圓心、拉出半徑', '看夜空中的虛線圈，寫出三朵煙火的方程式'],
  goWord: '點火！', okWord: '煙火綻放，星星全亮了！', bossWord: '三朵煙火同時綻放，新年快樂！',
  failWord: { center: '煙火炸錯位置了。', size: '位置對了，但煙火炸的大小不對。' },
  homeHTML(done, full, built, justDone, profile, local) {
    const n = done.filter(Boolean).length;
    return `<div class="hero"><h1>跨年煙火秀</h1><p>煙火在<b>圓心</b>炸開，炸開的大小就是<b>半徑</b>。寫對圓方程式，煙火就會點亮星星。每過一關，夜空多一朵煙火。</p></div>
      <div class="map card">${skyMap(done, full, justDone)}<div class="mapft"><span>已施放 <b>${n}</b> / ${NL} 朵煙火</span><span>累計點火 ${built} 次成功</span></div>${justDone !== null ? `<div class="toast">新的煙火：${this.levelName[justDone].split('・')[1]}</div>` : ''}</div>
      ${this.levelName.map((nm, i) => `<button class="lvl" data-l="${i}"><span class="dot" style="background:${LVCOL[i]}"></span><div><div class="n">${nm}</div><div class="s">${this.levelSub[i]}</div></div><div class="st">${done[i] ? (full[i] ? '★ 全對' : '✓ 施放') : ''}</div></button>`).join('')}
      <p class="proto">${profile ? `${esc(profile.seat)} ${esc(profile.name)}・` : ''}所有關卡都開放；${local ? '示範模式，進度存在這支手機。<button id="reset" class="lnk">清除進度</button>' : '進度會自動存檔。'}</p>`;
  },
  loginHTML() {
    return `<div class="hero"><h1>跨年煙火秀</h1><p>煙火在<b>圓心</b>炸開，炸開的大小就是<b>半徑</b>。寫對圓方程式，讓夜空亮起來！</p></div>
      <div class="card login"><label for="seat">班級座號（5 碼）</label><input id="seat" inputmode="numeric" maxlength="5" placeholder="例如 10512" autocomplete="off">
      <label for="nm">姓名</label><input id="nm" maxlength="10" autocomplete="off"><button class="go" id="go">進場</button><div class="msg no" id="le" style="background:none;padding:6px 0 0"></div></div>`;
  },
  board(q) {
    let g = skyBase(), top = '';
    if (q.type === 'boss') {
      q.kept.forEach((a, i) => g += ring(a.h, a.k, a.r2, COLS[i], `stroke-width="3" filter="url(#glow)"`));
      q.steps.forEach((s, i) => { if (i < q.step) return; const on = i === q.step;
        g += ring(s.h, s.k, s.r2, on ? '#ffffff' : '#56609a', `stroke-width="${on ? 2.2 : 1.4}" stroke-dasharray="6 5"`);
        if (on) g += `<circle cx="${X(s.h)}" cy="${Y(s.k)}" r="2.5" fill="#fff"/>`; });
      latticeOn(q.steps[q.step].h, q.steps[q.step].k, q.steps[q.step].r2).forEach(p => g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.6" fill="#fff" opacity=".9"/>`);
    } else if (q.type === 'r') {
      // 只給方程式，畫面上沒有提示
    } else {
      const c = [q.h, q.k];
      if (q.lv === 0) { g += pad(c); top += lab(X(q.h), Y(q.k) + 24, `發射點 ${P2(c)}`, '#ffd166', 12); latticeOn(q.h, q.k, q.r2).forEach(p => g += star(p)); }
      if (q.lv === 1) { g += pad(c); top += lab(X(q.h), Y(q.k) + 24, `發射點 ${P2(c)}`, '#ffd166', 12); g += star(q.P, 'big'); top += labOut(q.P, c, `★ ${P2(q.P)}`, '#ffe9a8'); }
      if (q.lv === 2) { g += star(q.A, 'big') + star(q.B, 'big'); top += labOut(q.A, c, `A ${P2(q.A)}`, '#ffe9a8') + labOut(q.B, c, `B ${P2(q.B)}`, '#ffe9a8'); }
    }
    return `<svg viewBox="0 0 ${S} ${S}" xmlns="${NS}" style="touch-action:none">${g}<g id="pv"></g><g id="fx"></g>${top}</svg>`;
  },
  task(q) {
    if (q.lv === 0) return `在發射點 ${P2([q.h, q.k])} 施放半徑 <b>r = ${sqrtTxt(q.r2)}</b> 的煙火。寫出煙火的圓方程式。`;
    if (q.lv === 1) return `煙火從發射點 ${P2([q.h, q.k])} 炸開，要剛好點亮星星 ${P2(q.P)}。寫出煙火的圓方程式。`;
    if (q.lv === 2) return `星星 A${P2(q.A)}、B${P2(q.B)} 剛好是煙火的<b>直徑</b>兩端。寫出煙火的圓方程式。`;
    if (q.lv === 3) return `<div class="bigeq">${stdTxt(q.h, q.k, q.r2)}</div>照著方程式，在夜空中點出<b>圓心</b>、拉出<b>半徑</b>，再點火。`;
    return `夜空中有 3 個煙火的預告圈（虛線）。看圖寫出<b>第 ${q.step + 1} 朵</b>（白色虛線圈）的圓方程式。`;
  },
  preview(svg, v) { // 第 4 關：圓心、半徑預覽
    const g = svg.querySelector('#pv'); if (!g) return;
    if (!v.c) { g.innerHTML = ''; return; }
    const [h, k] = v.c, r = v.r2 ? Math.sqrt(v.r2) : 0, hx = X(h + (r || 2)), hy = Y(k);
    g.innerHTML = (r ? ring(h, k, v.r2, '#ffffff', 'stroke-width="2" stroke-dasharray="5 4" opacity=".85"') + `<line x1="${X(h)}" y1="${Y(k)}" x2="${hx}" y2="${hy}" stroke="#ffd166" stroke-width="2"/>` + rLab(X(h), Y(k + r), v.r2) : `<line x1="${X(h)}" y1="${Y(k)}" x2="${hx}" y2="${hy}" stroke="#ffd166" stroke-width="1.5" stroke-dasharray="3 3"/>`)
      + pad([h, k]) + `<circle cx="${hx}" cy="${hy}" r="11" fill="#ffffff" fill-opacity=".18" stroke="#ffd166" stroke-width="2.5"/><circle cx="${hx}" cy="${hy}" r="2.5" fill="#ffd166"/>` + lab(X(h), Y(k) + 24, P2([h, k]), '#ffd166', 12);
  },
  animate(svg, J, q, cb) {
    const a = J.ans, fx = svg.querySelector('#fx'), col = J.ok ? COLS[(q.type === 'boss' ? q.step : st.built) % COLS.length] : '#8c93b8', rr = Math.sqrt(a.r2) * U, cx = X(a.h), cy = Y(a.k);
    const pv = svg.querySelector('#pv'); if (pv) pv.innerHTML = '';
    tween(550, t => { const y = S - (S - cy) * (1 - (1 - t) ** 2); fx.innerHTML = `<line x1="${cx}" y1="${Math.min(S, y + 40)}" x2="${cx}" y2="${y}" stroke="#ffd166" stroke-width="2" opacity=".6"/><circle cx="${cx}" cy="${y}" r="3.5" fill="#fff"/>`; }, () => {
      const N = 48, ps = [...Array(N)].map((_, i) => ({ a: i / N * Math.PI * 2, c: J.ok ? COLS[i % COLS.length] : col, w: .9 + Math.random() * .2 }));
      // 第一段：散開（1.1 秒）
      tween(1100, t => { const e = 1 - (1 - t) ** 3;
        fx.innerHTML = ps.map(p => { const d = rr * e * p.w, x = cx + Math.cos(p.a) * d, y = cy + Math.sin(p.a) * d + 4 * t * t; return `<line x1="${cx + Math.cos(p.a) * d * .72}" y1="${cy + Math.sin(p.a) * d * .72}" x2="${x}" y2="${y}" stroke="${p.c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2.2" fill="${p.c}"/>`; }).join('') + `<circle cx="${cx}" cy="${cy}" r="${8 * (1 - t)}" fill="#fff"/>`;
      }, () => {
        svg.querySelectorAll('.star').forEach(s => { const x = +s.dataset.x, y = +s.dataset.y; if ((x - a.h) ** 2 + (y - a.k) ** 2 === a.r2) s.classList.add('lit'); });
        if (J.ok) sparkle(svg, cx, cy, rr);
        // 第二段：火花停留、慢慢往下飄、閃爍淡出（1.6 秒），同時浮出光圈
        const fin = ring(a.h, a.k, a.r2, col, `stroke-width="3" ${J.ok ? 'filter="url(#glow)"' : 'stroke-dasharray="6 5"'}`);
        tween(1600, t => {
          fx.innerHTML = `<g opacity="${J.ok ? Math.min(1, t * 1.6) : .8 * Math.min(1, t * 2)}">${fin}</g>` + ps.map((p, i) => { const d = rr * p.w * (1 + .06 * t), x = cx + Math.cos(p.a) * d, y = cy + Math.sin(p.a) * d + 4 + 22 * t * t, tw = (i + Math.floor(t * 12)) % 3 ? 1 : .35;
            return `<circle cx="${x}" cy="${y}" r="${3.2 * (1 - t) + .6}" fill="${p.c}" opacity="${(1 - t * .85) * tw}"/>`; }).join('');
        }, () => { fx.innerHTML = fin.replace('<circle', `<circle opacity="${J.ok ? 1 : .8}"`); cb(); });
      });
    });
  },
  finale(svg, q) { q.kept.forEach((a, i) => setTimeout(() => sparkle(svg, X(a.h), Y(a.k), Math.sqrt(a.r2) * U), i * 250)); }
};
function sparkle(svg, cx, cy, rr) {
  const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
  const ps = [...Array(26)].map(() => ({ a: Math.random() * Math.PI * 2, d: rr * (.3 + Math.random() * .9), c: COLS[Math.floor(Math.random() * COLS.length)] }));
  tween(1800, t => { const e = 1 - (1 - t) ** 2; g.innerHTML = ps.map(p => `<circle cx="${cx + Math.cos(p.a) * p.d * e}" cy="${cy + Math.sin(p.a) * p.d * e + 20 * t * t}" r="${2.4 * (1 - t) + .3}" fill="${p.c}" opacity="${1 - t * .8}"/>`).join(''); }, () => g.remove());
}
/* ---------- 主畫面夜空：每完成一關多一朵煙火 ---------- */
const SLOTS = [[60, 70, 26], [150, 52, 32], [250, 64, 28], [100, 128, 24], [215, 122, 30]];
function burst(x, y, r, col, gold, isNew) {
  let s = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += `<line x1="${x + Math.cos(a) * r * .35}" y1="${y + Math.sin(a) * r * .35}" x2="${x + Math.cos(a) * r}" y2="${y + Math.sin(a) * r}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`; }
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="1.5" opacity=".6"/>`;
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; s += `<circle cx="${x + Math.cos(a) * r * 1.12}" cy="${y + Math.sin(a) * r * 1.12}" r="${gold ? 2.6 : 1.8}" fill="${gold ? '#ffd166' : '#fff'}"/>`; }
  return `<g class="bw${isNew ? ' new' : ''}" style="transform-origin:${x}px ${y}px">${s}</g>`;
}
function skyMap(done, full, justDone) {
  let g = `<defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#232a63"/></linearGradient></defs><rect width="340" height="200" rx="10" fill="url(#hs)"/>`;
  for (let i = 0; i < 40; i++) { const x = (i * 83) % 336 + 2, y = (i * 47) % 150 + 4; g += `<circle cx="${x}" cy="${y}" r="${i % 3 ? .8 : 1.3}" fill="#fff" opacity="${.3 + (i % 5) * .12}"/>`; }
  SLOTS.forEach(([x, y, r], i) => {
    if (done[i]) g += `<line x1="${x}" y1="200" x2="${x}" y2="${y + r * .4}" stroke="${LVCOL[i]}" stroke-width="1" opacity=".35" stroke-dasharray="2 4"/>` + burst(x, y, r, LVCOL[i], full[i], justDone === i);
    else g += `<circle cx="${x}" cy="${y}" r="${r * .7}" fill="none" stroke="#4a5288" stroke-dasharray="4 4"/><text x="${x}" y="${y + 4}" fill="#7f8bc0" font-size="11" text-anchor="middle" font-weight="700">第 ${i + 1} 關</text>`;
  });
  if (done.every(Boolean)) g += `<text x="170" y="112" fill="#ffd166" font-size="34" font-weight="900" text-anchor="middle" class="ny" stroke="#070b1f" stroke-width="5" paint-order="stroke">2027 新年快樂</text>`;
  let sk = 'M0 200'; [[0, 14], [22, 22], [40, 12], [60, 26], [82, 16], [100, 30], [116, 18], [140, 24], [162, 14], [184, 28], [204, 17], [226, 22], [246, 12], [268, 26], [290, 15], [312, 20], [340, 20]].forEach(([x, h], i, A) => { const nx = (A[i + 1] || [340])[0]; sk += ` L${x} ${200 - h} L${nx} ${200 - h}`; });
  return `<svg viewBox="0 0 340 200" xmlns="${NS}" role="img" aria-label="夜空小地圖">${g}<path d="${sk} L340 200 Z" fill="#05081a"/></svg>`;
}
