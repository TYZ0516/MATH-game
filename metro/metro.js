/* ========== 主題：捷運路網 ========== */
const C = { bg: '#f7f4ec', grid: '#e6e1d4', axis: '#b3ab97', tick: '#8a826f' };
const CHIP = { bg: '#ffffff', rx: 9 };
const BLUE = '#1f6fd1', COLS = ['#d64545', '#2e9e5b', '#e08a1e', '#8a4fd1', '#b0662f', '#0f9aa8'];
const NAMES = ['星河', '楓林', '晴川', '松濤', '月港', '石門', '雲杉', '青埔', '溪洲', '竹圍'];
const colOf = n => COLS[n % COLS.length];
const track = (a, col, w = 7) => `<line ${a} stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const station = ([x, y], on = true, r = 7.5) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="#fff" stroke="${on ? '#1d1d1f' : '#8a826f'}" stroke-width="${on ? 3.5 : 2.5}"/>`;
const xfer = ([x, y]) => `<g><circle cx="${X(x)}" cy="${Y(y)}" r="11" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#1d1d1f"/></g>`;
const box = ([x, y], s) => ({ x: X(x) - s / 2, y: Y(y) - s / 2, w: s, h: s });
function smallStops(L) { // 主線上的整數點畫成小站
  let s = '', n = 0;
  for (let x = -6; x <= 6 && n < 6; x++) for (let y = -6; y <= 6; y++) if (onL(L, [x, y]) && (x + y) % 2 === 0) { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="3" fill="#fff"/>`; n++; }
  return s;
}
const T = {
  levelName: ['第 1 關・路線方向', '第 2 關・並行路線', '第 3 關・轉乘路線', '魔王・環狀線'],
  levelSub: ['由藍線的一般式，選出平行、垂直的斜率', '設一般式，規劃和藍線平行的路線', '設一般式，規劃和藍線垂直的路線（交會處設轉乘站）', '三條新路線和藍線圍成環狀線'],
  goWord: '通車！', okWord: '通車成功！', bossWord: '環狀線完工，列車繞一圈回到起點了！',
  failWord: { angle: '路線方向不對，施工中斷。', pos: '路線沒有經過車站。' },
  homeHTML(done, full, built, justDone, profile, local) {
    const n = done.filter(Boolean).length;
    return `<div class="hero"><h1>捷運路網規劃局</h1><p>直線就是捷運路線。新路線要和既有的藍線<b>並行</b>，或<b>垂直交會</b>設轉乘站。每完成一關，地圖上就多一條通車路線。</p></div>
      <div class="map card">${miniMap(done, full, justDone)}<div class="mapft"><span>已通車 <b>${n}</b> / 4 條路線</span><span>累計規劃 ${built} 條</span></div>${justDone !== null ? `<div class="toast">新路線通車：${MAPL[justDone].name}</div>` : ''}</div>
      ${this.levelName.map((nm, i) => `<button class="lvl" data-l="${i}"><span class="dot" style="background:${MAPL[i].col}"></span><div><div class="n">${nm}</div><div class="s">${this.levelSub[i]}</div></div><div class="st">${done[i] ? (full[i] ? '★ 全對' : '✓ 通車') : ''}</div></button>`).join('')}
      <p class="proto">${profile ? `${esc(profile.seat)} ${esc(profile.name)}・` : ''}所有關卡都開放；${local ? '示範模式，進度存在這支手機。<button id="reset" class="lnk">清除進度</button>' : '進度會自動存檔。'}</p>`;
  },
  loginHTML() {
    return `<div class="hero"><h1>捷運路網規劃局</h1><p>直線就是捷運路線。和既有的藍線<b>並行</b>，或<b>垂直交會</b>設轉乘站，一條一條把路網鋪起來。</p></div>
      <div class="card login"><label for="seat">班級座號（5 碼）</label><input id="seat" inputmode="numeric" maxlength="5" placeholder="例如 10512" autocomplete="off">
      <label for="nm">姓名</label><input id="nm" maxlength="10" autocomplete="off"><button class="go" id="go">進站</button><div class="msg no" id="le" style="background:none;padding:6px 0 0"></div></div>`;
  },
  progressHTML(n) {
    const k = Math.min(n, 12);
    return `<div class="prog"><div class="lines"><i style="background:${BLUE}"></i>${[...Array(k)].map((_, i) => `<i style="background:${colOf(i)}"></i>`).join('')}</div><div>路網：<b>${n}</b> 條新路線</div></div>`;
  },
  board(q) {
    q.name = q.name || pick(NAMES);
    const occ = [], items = [], step = q.type === 'boss' ? q.steps[q.step] : null, P = step ? step.P : q.P;
    let body = track(segAttr(q.L), BLUE) + smallStops(q.L);
    (q.kept || []).forEach((L, i) => body += track(segAttr(L), colOf(st.built - q.kept.length + i)));
    (q.kept || []).forEach(L => { const I = inter(L, q.L); if (I) body += xfer(I); });
    const sts = q.type === 'boss' ? [[q.A, 'A 站'], [q.B, 'B 站'], [q.Dp, 'P 站']] : [[q.P, q.name + '站']];
    sts.forEach(([p]) => occ.push(box(p, 22)));
    sts.forEach(([p, n]) => { body += station(p, p === P); items.push({ t: `${n} ${P2(p)}`, c: p === P ? '#1d1d1f' : '#8a826f', at: around(X(p[0]), Y(p[1]), 24) }); });
    items.unshift({ t: q.type === 'boss' ? '藍線 AB' : '藍線 L', c: BLUE, at: lineChipAt(q.L) });
    return `<svg viewBox="0 0 ${S} ${S}" xmlns="${NS}">${gridSVG(C, occ)}${body}${placeChips(occ, items, CHIP)}</svg>`;
  },
  task(q) {
    const rel = r => r === 'par' ? '<b>平行</b>（並行）' : '<b>垂直</b>（交會處設轉乘站）';
    if (q.type === 'boss') { const s = q.steps[q.step], who = ['A 站', 'B 站', 'P 站'][q.step];
      return `藍線經過 A 站${P2(q.A)}、B 站${P2(q.B)}。要規劃一條繞成矩形的環狀線，共要蓋三條新路線（先自己算藍線的斜率）。<br>第 ${q.step + 1} 條：經過 ${who}${P2(s.P)}，和藍線 ${rel(s.rel)}，寫出點斜式。`; }
    const main = genTxt(q.L);
    if (q.type === 'mc') return `既有藍線 L：${main}<br>新路線經過${q.name}站${P2(q.P)}，和 L ${rel(q.rel)}，新路線的斜率是？`;
    return `既有藍線 L：${main}<br>新路線經過${q.name}站${P2(q.P)}，和 L ${rel(q.rel)}，用一般式寫出新路線。`;
  },
  animate(svg, J, q, cb) {
    const P = q.type === 'boss' ? q.steps[q.step].P : q.P, O = originOf(J.line, P), col = J.ok ? colOf(st.built) : '#b9b2a2';
    const stEl = [...svg.querySelectorAll('circle')].find(c => +c.getAttribute('r') === 7.5 && c.getAttribute('stroke') === '#1d1d1f');
    grow(svg, J.line, O, (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="7" stroke-linecap="round" ${J.ok ? '' : 'stroke-dasharray="10 7"'}/>`, 700, g => {
      if (stEl) svg.appendChild(stEl); // 車站蓋在新路線上面
      if (J.ok) {
        const I = inter(J.line, q.L);
        if (I) { g.insertAdjacentHTML('beforeend', xfer(I)); svg.insertAdjacentHTML('beforeend', placeChips([box(P, 70)], [{ t: '轉乘站', c: '#1d1d1f', at: around(X(I[0]), Y(I[1]), 20) }], CHIP)); }
        else svg.insertAdjacentHTML('beforeend', placeChips([box(P, 70)], [{ t: '並行', c: col, at: lineChipAt(J.line) }], CHIP));
        const seg = clip(J.line, R); train(svg, [seg[0], seg[1]], col, () => cb()); return;
      }
      if (J.kind === 'pos') { const F = foot(J.line, P); g.insertAdjacentHTML('beforeend', `<line x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(F[0])}" y2="${Y(F[1])}" stroke="#d64545" stroke-width="2.5" stroke-dasharray="4 4"/>`); }
      const m = J.kind === 'pos' ? foot(J.line, P) : O;
      g.insertAdjacentHTML('beforeend', `<g transform="translate(${X(m[0])} ${Y(m[1])})"><circle r="12" fill="#d64545"/><path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`);
      cb();
    });
  },
  finale(svg, q) {
    const pts = [q.A, q.B, q.C, q.D, q.A];
    svg.insertAdjacentHTML('beforeend', `<polygon points="${pts.slice(0, 4).map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="#c9a227" stroke-width="5" stroke-linejoin="round" stroke-opacity=".9"/>`);
    [q.A, q.B, q.C, q.D].forEach(p => svg.insertAdjacentHTML('beforeend', xfer(p)));
    train(svg, pts, '#c9a227', () => {}, 3200);
  }
};
function train(svg, pts, col, cb, ms = 1300) { // 列車沿折線跑
  const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
  const P = pts.map(p => [X(p[0]), Y(p[1])]), lens = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = lens.reduce((a, b) => a + b, 0);
  tween(ms, t => {
    let d = t * tot, i = 0; while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
    const a = P[i], b = P[i + 1], k = lens[i] ? d / lens[i] : 0, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    g.innerHTML = `<g transform="translate(${x} ${y}) rotate(${ang})"><rect x="-15" y="-6" width="30" height="12" rx="5" fill="#fff" stroke="${col}" stroke-width="2.5"/><rect x="-10" y="-3" width="5" height="5" rx="1" fill="${col}"/><rect x="-2" y="-3" width="5" height="5" rx="1" fill="${col}"/><rect x="6" y="-3" width="5" height="5" rx="1.5" fill="#1d1d1f"/></g>`;
  }, () => { g.remove(); cb(); });
}

/* ---------- 主畫面小地圖：每完成一關加一條路線 ---------- */
const MU = [0.958, -0.287], MN = [0.287, 0.958];
const mp = (c, d, k) => [c[0] + d[0] * k, c[1] + d[1] * k];
const MAPL = [
  { name: '方向線', col: '#d64545', c: mp([170, 104], MU, 98), d: MN, h: 66, tag: [300, 162] },
  { name: '並行線', col: '#2e9e5b', c: mp([170, 104], MN, 46), d: MU, h: 150, tag: [62, 199] },
  { name: '轉乘線', col: '#e08a1e', c: mp([170, 104], MU, -60), d: MN, h: 78, tag: [84, 26] },
  { name: '環狀線', col: '#c9a227', loop: true, c: mp(mp([170, 104], MU, 20), MN, 23), a: 52, b: 34, tag: [206, 50] }
];
const BL = { c: [170, 104], d: MU, h: 162 };
const ends = l => [mp(l.c, l.d, -l.h), mp(l.c, l.d, l.h)];
const loopPts = l => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, r]) => mp(mp(l.c, MU, s * l.a), MN, r * l.b));
function segX(p, q, r, s) { // 兩線段交點
  const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (!d) return null;
  const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
  return t > 0 && t < 1 && u > 0 && u < 1 ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] : null;
}
function miniMap(done, full, justDone) {
  const f = p => p.map(v => v.toFixed(1)).join(' '), segs = [];
  let g = `<rect width="340" height="210" rx="10" fill="#f7f4ec"/>`;
  for (let i = 0; i < 9; i++) g += `<line x1="${i * 42 + 2}" y1="0" x2="${i * 42 + 2}" y2="210" stroke="#ebe6d9"/>`;
  for (let i = 0; i < 6; i++) g += `<line x1="0" y1="${i * 42 + 0}" x2="340" y2="${i * 42}" stroke="#ebe6d9"/>`;
  const draw = (pts, col, on, isNew, closed) => {
    const d = 'M' + pts.map(f).join(' L') + (closed ? ' Z' : '');
    if (!on) return `<path d="${d}" fill="none" stroke="#cfc8b6" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="100" class="${isNew ? 'newline' : ''}"/>`;
  };
  const train = (pts, col, closed, dur) => {
    const d = 'M' + pts.map(f).join(' L') + (closed ? ' Z' : '');
    return `<g><rect x="-9" y="-4.5" width="18" height="9" rx="3.5" fill="#fff" stroke="${col}" stroke-width="2"/><rect x="3" y="-2" width="3.5" height="4" rx="1" fill="#1d1d1f"/><animateMotion dur="${dur}s" repeatCount="indefinite" rotate="auto" path="${d}" ${closed ? '' : 'keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"'}/></g>`;
  };
  const be = ends(BL); g += draw(be, BLUE, true); segs.push({ pts: be, on: true, i: -1 });
  MAPL.forEach((l, i) => { const pts = l.loop ? loopPts(l) : ends(l); g += draw(pts, l.col, done[i], justDone === i, l.loop); segs.push({ pts: l.loop ? [...pts, pts[0]] : pts, on: done[i], i }); });
  // 站：端點與交會點（兩條都通車才畫轉乘站）
  let st = '';
  segs.forEach(s => { if (!s.on || s.i === 3) return; [s.pts[0], s.pts[s.pts.length - 1]].forEach(p => st += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${s.i >= 0 && full[s.i] ? '#ffd54a' : '#fff'}" stroke="#1d1d1f" stroke-width="2"/>`); });
  for (let a = 0; a < segs.length; a++) for (let b = a + 1; b < segs.length; b++) {
    if (!segs[a].on || !segs[b].on) continue;
    const A = segs[a].pts, B = segs[b].pts;
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) { const p = segX(A[i], A[i + 1], B[j], B[j + 1]); if (p) st += `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#fff" stroke="#1d1d1f" stroke-width="2.2"/><circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#1d1d1f"/>`; }
  }
  if (full[3] && done[3]) loopPts(MAPL[3]).forEach(p => st += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#ffd54a" stroke="#1d1d1f" stroke-width="2"/>`);
  let tr = train(be, BLUE, false, 9);
  MAPL.forEach((l, i) => { if (done[i]) tr += train(l.loop ? loopPts(l) : ends(l), l.col, !!l.loop, l.loop ? 7 : 6 + i); });
  // 線名
  const tag = (p, txt, col, on) => { const w = txt.length * 13 + 12; return `<g transform="translate(${Math.min(Math.max(p[0], w / 2 + 3), 337 - w / 2)} ${Math.min(Math.max(p[1], 12), 198)})"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="10" fill="${on ? col : '#e6e1d4'}"/><text y="4.5" text-anchor="middle" font-size="12" font-weight="800" fill="${on ? '#fff' : '#8a826f'}">${txt}</text></g>`; };
  let tags = tag(mp(be[0], MU, 30), '藍線', BLUE, true);
  MAPL.forEach((l, i) => { tags += tag(l.tag, done[i] ? l.name : `第 ${i + 1} 關`, l.col, done[i]); });
  return `<svg viewBox="0 0 340 210" xmlns="${NS}" role="img" aria-label="路網小地圖">${g}${st}${tr}${tags}</svg>`;
}
