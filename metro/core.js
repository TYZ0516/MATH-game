/* 平行與垂直（捷運路網）：數學、出題、判定、作答介面、流程與個人進度 */
const R = 7, U = 22, S = U * (2 * R + 2);
const X = x => (x + R + 1) * U, Y = y => (R + 1 - y) * U;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const feq = (a, b) => a && b && a.n * b.d === b.n * a.d;
const M = n => n < 0 ? '−' + (-n) : String(n);
const ftxt = a => a.d === 1 ? M(a.n) : (a.n < 0 ? '−' : '') + Math.abs(a.n) + '/' + a.d;
const FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const fhtml = a => a.d === 1 ? M(a.n) : (a.n < 0 ? '−' : '') + FR(Math.abs(a.n), a.d);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function parseFrac(s) {
  s = String(s || '').trim().replace(/[−–－]/g, '-').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/／/g, '/').replace(/\s/g, '');
  let m;
  if ((m = s.match(/^([+-]?\d+)\/([+-]?\d+)$/)) && +m[2] !== 0) return fr(+m[1], +m[2]);
  if (/^[+-]?\d+$/.test(s)) return fr(+s, 1);
  return null;
}
const pInt = s => { s = String(s ?? '').trim().replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)); return /^\d+$/.test(s) ? +s : null; };

/* ---------- 直線：ax + by + c = 0 ---------- */
function norm(a, b, c) { const g = gcd(gcd(a, b), c) || 1; a /= g; b /= g; c /= g; if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; } return { a, b, c }; }
const lineVert = x0 => norm(1, 0, -x0), lineHorz = y0 => norm(0, 1, -y0);
const linePS = (m, [x0, y0]) => norm(m.n, -m.d, -m.n * x0 + m.d * y0); // m(x−x0) − (y−y0) = 0
const slopeOf = L => L.b === 0 ? null : fr(-L.a, L.b);
const onL = (L, [x, y]) => Math.abs(L.a * x + L.b * y + L.c) < 1e-9;
const parTo = (L, [x, y]) => norm(L.a, L.b, -(L.a * x + L.b * y));
const perpTo = (L, [x, y]) => norm(L.b, -L.a, -(L.b * x - L.a * y));
const isPar = (A, B) => A.a * B.b - A.b * B.a === 0;
const isPerp = (A, B) => A.a * B.a + A.b * B.b === 0;
function inter(A, B) { const d = A.a * B.b - A.b * B.a; if (!d) return null; return [(A.b * B.c - B.b * A.c) / d, (B.a * A.c - A.a * B.c) / d]; }
function foot(L, [x, y]) { const t = (L.a * x + L.b * y + L.c) / (L.a ** 2 + L.b ** 2); return [x - L.a * t, y - L.b * t]; }
const dist = (L, p) => Math.abs(L.a * p[0] + L.b * p[1] + L.c) / Math.hypot(L.a, L.b);
function clip(L, lim = R + .5) {
  const pts = [];
  if (L.b !== 0) [-lim, lim].forEach(x => pts.push([x, -(L.a * x + L.c) / L.b]));
  if (L.a !== 0) [-lim, lim].forEach(y => pts.push([-(L.b * y + L.c) / L.a, y]));
  const ins = pts.filter(([x, y]) => Math.abs(x) <= lim + 1e-9 && Math.abs(y) <= lim + 1e-9);
  if (ins.length < 2) return null;
  ins.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return [ins[0], ins[ins.length - 1]];
}
function genTxt(L) { // 一般式文字
  const t = (k, v, first) => { if (!k) return ''; const s = k < 0 ? ' − ' : (first ? '' : ' + '); const a = Math.abs(k); return (first && k < 0 ? '−' : s) + (a === 1 && v ? '' : a) + v; };
  let s = t(L.a, 'x', true); s += t(L.b, 'y', !s); s += t(L.c, '', !s); return s + ' = 0';
}
function psHTML(m, [x0, y0]) { // 點斜式 HTML
  const yy = y0 ? `y ${y0 > 0 ? '−' : '+'} ${Math.abs(y0)}` : 'y', xx = x0 ? `x ${x0 > 0 ? '−' : '+'} ${Math.abs(x0)}` : 'x';
  if (!m) return `x = ${M(x0)}`;
  if (m.n === 0) return `y = ${M(y0)}`;
  if (m.d === 1 && m.n === 1) return `${yy} = ${xx}`;
  const k = m.d === 1 && m.n === -1 ? '−' : fhtml(m);
  return `${yy} = ${k}(${xx})`;
}
const P2 = ([x, y]) => `(${M(x)}, ${M(y)})`;

/* ---------- 出題 ---------- */
const POOL = [[1, 1], [2, 1], [3, 1], [1, 2], [1, 3], [2, 3], [3, 2], [3, 4], [4, 3]];
const randSlope = (frac = true) => { const p = frac ? pick(POOL) : pick(POOL.filter(q => q[1] === 1 || q[0] === 1)); return fr((Math.random() < .5 ? -1 : 1) * p[0], p[1]); };
const okPt = ([x, y], r = 5) => Math.abs(x) >= 2 && Math.abs(y) >= 2 && Math.abs(x) <= r && Math.abs(y) <= r;
function mainAndBolt(rel, m) {
  for (let t = 0; t < 2000; t++) {
    const Q = [rnd(-4, 4), rnd(-4, 4)], P = [rnd(-5, 5), rnd(-5, 5)];
    if (!okPt(P) || Q[0] === 0 || Q[1] === 0) continue;
    const L = m === 'v' ? lineVert(Q[0]) : m === 'h' ? lineHorz(Q[1]) : linePS(m, Q);
    if (dist(L, P) < 2.2 || Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 3) continue;
    const seg = clip(L); if (!seg || Math.hypot(seg[0][0] - seg[1][0], seg[0][1] - seg[1][1]) < 8) continue;
    const F = foot(L, P); if (Math.abs(F[0]) > 6 || Math.abs(F[1]) > 6) continue;
    const E = rel === 'par' ? parTo(L, P) : perpTo(L, P); const se = clip(E); if (!se) continue;
    return { L, Q, P, E, m };
  }
}
const LEVELS = [
  { key: 'mc', rounds: 5 }, { key: 'par', rounds: 4 }, { key: 'perp', rounds: 4 }, { key: 'boss', rounds: 1 }
];
function gen(lv, r) {
  if (lv === 0) {
    const plan = ['par', 'perp', 'perp-h', 'perp-v', 'perp'][r];
    const rel = plan.startsWith('par') ? 'par' : 'perp', m = plan === 'perp-h' ? 'h' : plan === 'perp-v' ? 'v' : randSlope(r > 2);
    const g = mainAndBolt(rel, m), ms = slopeOf(g.L), e = slopeOf(g.E);
    let opts;
    if (!ms || ms.n === 0) opts = ['0', '不存在', '1', '−1'];
    else { const cand = [ms, fr(-ms.n, ms.d), fr(ms.d, ms.n), fr(-ms.d, ms.n)].map(ftxt); opts = [...new Set(cand)]; for (const k of [2, -2, 3, -3]) if (opts.length < 4) { const d = ftxt(fr(ms.n * k, ms.d)); if (!opts.includes(d)) opts.push(d); } }
    return { lv, type: 'mc', rel, ...g, ans: e ? ftxt(e) : '不存在', opts: shuffle(opts) };
  }
  if (lv === 1 || lv === 2) { const rel = lv === 1 ? 'par' : 'perp'; return { lv, type: 'ga', rel, ...mainAndBolt(rel, randSlope(r > 0)) }; }
  // 魔王：AB 一邊 + 對邊上的點 D → 圍出矩形
  for (let t = 0; t < 3000; t++) {
    const [p, q] = pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 1]]), s = Math.random() < .5 ? -1 : 1;
    const k = rnd(1, 3), j = rnd(1, 3) * (Math.random() < .5 ? -1 : 1);
    const A = [rnd(-5, 5), rnd(-5, 5)], B = [A[0] + q * k, A[1] + s * p * k], D = [A[0] - s * p * j, A[1] + q * j], C = [B[0] - s * p * j, B[1] + q * j];
    const all = [A, B, C, D]; if (!all.every(v => Math.abs(v[0]) <= 6 && Math.abs(v[1]) <= 6)) continue;
    if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 3.5 || Math.hypot(D[0] - A[0], D[1] - A[1]) < 3.5) continue;
    const L = norm(B[1] - A[1], A[0] - B[0], 0); L.c = -(L.a * A[0] + L.b * A[1]);
    const Dm = [(D[0] + C[0]) / 2, (D[1] + C[1]) / 2]; const Dp = Number.isInteger(Dm[0]) && Number.isInteger(Dm[1]) ? Dm : D; // 對邊上的點（取中點，不是整數就用 D）
    const steps = [{ rel: 'perp', P: A, E: perpTo(L, A) }, { rel: 'perp', P: B, E: perpTo(L, B) }, { rel: 'par', P: Dp, E: parTo(L, Dp) }];
    return { lv, type: 'boss', L, A, B, C, D, Dp, m: slopeOf(L), steps, step: 0 };
  }
}

/* ---------- 判定 ---------- */
const ERR = { v2p: '垂直寫成平行', p2v: '平行寫成垂直', swap: '對調（取倒數）後沒變號', sign: '只變號沒對調（沒取倒數）', hv: '水平線、鉛直線搞混', k: 'k 移項沒變號', calc: '代入計算錯', pt: '點的正負號（環狀線）', other: '其他' };
function slopeCode(rel, ms, s) {
  const neg = fr(-ms.n, ms.d), inv = ms.n ? fr(ms.d, ms.n) : null, ninv = ms.n ? fr(-ms.d, ms.n) : null;
  if (rel === 'par') return feq(s, ninv) ? 'p2v' : feq(s, neg) ? 'sign' : feq(s, inv) ? 'swap' : 'other';
  return feq(s, ms) ? 'v2p' : feq(s, neg) ? 'sign' : feq(s, inv) ? 'swap' : 'other';
}
function slopeDiag(rel, ms, s) { // ms 主線斜率、s 學生斜率
  const neg = fr(-ms.n, ms.d), inv = ms.n ? fr(ms.d, ms.n) : null, ninv = ms.n ? fr(-ms.d, ms.n) : null;
  if (rel === 'par') {
    if (feq(s, ninv)) return '你寫的是垂直的斜率。平行的直線，斜率要和原直線一樣。';
    if (feq(s, neg)) return '斜率的正負號錯了。平行就是斜率完全相同。';
    if (feq(s, inv)) return '斜率分子分母顛倒了。平行就是斜率完全相同。';
    return `斜率不對。原直線斜率是 ${ftxt(ms)}，平行的斜率也要是 ${ftxt(ms)}。`;
  }
  if (feq(s, ms)) return '你寫的是平行的斜率。垂直要取「負倒數」。';
  if (feq(s, neg)) return '只變了號，還要取倒數（分子分母對調）。';
  if (feq(s, inv)) return '只取了倒數，還要變號。';
  return `斜率不對。原直線斜率 ${ftxt(ms)}，垂直的斜率是負倒數 ${ftxt(ninv)}。`;
}
function posDiag(L, P) {
  const [x, y] = P;
  if (onL(L, [-x, -y]) || onL(L, [-x, y]) || onL(L, [x, -y])) return `點的正負號錯了：過 ${P2(P)} 要寫成 y ${y > 0 ? '−' : '+'} ${Math.abs(y)}、x ${x > 0 ? '−' : '+'} ${Math.abs(x)}（是「減掉」坐標）。`;
  if (onL(L, [y, x])) return 'x、y 坐標放反了。';
  return `角度對了，但沒有通過 ${P2(P)}。`;
}
/* 學生的點斜式：{s1,n1,m,s2,n2}，y s1 n1 = m(x s2 n2) */
function judgePS(a, rel, Lmain, P) {
  const n1 = pInt(a.n1), n2 = pInt(a.n2), m = parseFrac(a.m);
  if (n1 === null || n2 === null) return { bad: '兩個空格都要填 0 以上的整數。' };
  if (!m) return { bad: '斜率請填整數或分數，例如 −2/3。' };
  const y0 = a.s1 === '−' ? n1 : -n1, x0 = a.s2 === '−' ? n2 : -n2, line = linePS(m, [x0, y0]);
  const ms = slopeOf(Lmain), okSlope = rel === 'par' ? isPar(line, Lmain) : isPerp(line, Lmain);
  if (!okSlope) return { ok: false, kind: 'angle', line, msg: slopeDiag(rel, ms, m), code: slopeCode(rel, ms, m) };
  if (!onL(line, P)) { const [x, y] = P, pt = [[-x, -y], [-x, y], [x, -y], [y, x]].some(q => onL(line, q)); return { ok: false, kind: 'pos', line, msg: posDiag(line, P), code: pt ? 'pt' : 'calc' }; }
  const note = (x0 !== P[0] || y0 !== P[1]) ? `（你用的是 ${P2([x0, y0])}，它也在這條線上，一樣正確。）` : '';
  return { ok: true, line, msg: note };
}
/* 學生的一般式：{sa,a,sb,b,sc,c} */
function judgeGen(v, rel, Lmain, P) {
  const g = k => { const n = pInt(v[k]); return n === null ? null : (v['s' + k] === '−' ? -n : n); };
  const a = g('a'), b = g('b'), c = g('c');
  if (a === null || b === null || c === null) return { bad: '三個空格都要填 0 以上的整數。' };
  if (!a && !b) return { bad: 'x、y 的係數不能都是 0。' };
  const line = { a, b, c }, ms = slopeOf(Lmain), okDir = rel === 'par' ? isPar(line, Lmain) : isPerp(line, Lmain);
  if (!okDir) return { ok: false, kind: 'angle', line, msg: b ? slopeDiag(rel, ms, fr(-a, b)) : '這是鉛直線，方向不對。' };
  if (!onL(line, P)) return { ok: false, kind: 'pos', line, msg: `方向對了，但沒有通過 ${P2(P)}：把 x = ${M(P[0])}、y = ${M(P[1])} 代進去檢查常數項。` };
  const tips = []; if (gcd(gcd(a, b), c) > 1) tips.push('係數還可以約分'); if (a < 0) tips.push('習慣把 x 係數寫成正的');
  return { ok: true, line, msg: tips.length ? `（小提醒：${tips.join('，')}。）` : '' };
}

/* 一般式假設：① 設 ax + by + k = 0（填 a、b）② 代入點求 k */
function judgeGA(v, rel, L, P) {
  const g = k => { const n = pInt(v[k]); return n === null ? null : (v['s' + k] === '−' ? -n : n); };
  const a = g('a'), b = g('b'), k = g('k');
  if (a === null || b === null) return { bad: '① 的 x、y 係數都要填（0 以上的整數）。' };
  if (!a && !b) return { bad: 'x、y 的係數不能都是 0。' };
  if (k === null) return { bad: '② 的 k 要填。' };
  const line = { a, b, c: k }, same = (u, w) => u[0] * w[1] - u[1] * w[0] === 0;
  const ok = rel === 'par' ? same([a, b], [L.a, L.b]) : same([a, b], [L.b, -L.a]);
  if (!ok) {
    let msg, code;
    if (rel === 'par') { code = same([a, b], [L.b, -L.a]) || same([a, b], [L.b, L.a]) ? 'p2v' : same([a, b], [L.a, -L.b]) ? 'sign' : 'other';
      msg = code === 'p2v' ? '這是垂直的寫法。平行要保留 L 的 x、y 係數，只換常數項。'
      : code === 'sign' ? 'x、y 係數的正負號要和 L 一樣。平行：保留 x、y 係數。' : `平行要保留 L 的 x、y 係數：設 ${genTxt({ a: L.a, b: L.b, c: 0 }).replace(' = 0', '')} + k = 0。`; }
    else { code = same([a, b], [L.a, L.b]) ? 'v2p' : same([a, b], [L.b, L.a]) ? 'swap' : 'other';
      msg = code === 'v2p' ? '這是平行的寫法。垂直要把 x、y 係數對調，再改一個正負號。'
      : code === 'swap' ? 'x、y 係數對調了，但還要改一個正負號。' : '垂直：把 x、y 係數對調，再改一個正負號。'; }
    const ms = slopeOf(L), s = b ? fr(-a, b) : null;
    return { ok: false, kind: 'angle', code, line: b || a ? line : null, msg: msg + (ms && s ? `（L 的斜率 ${ftxt(ms)}，你的是 ${ftxt(s)}）` : '') };
  }
  const want = -(a * P[0] + b * P[1]);
  if (k !== want) {
    const msg = k === -want ? '方向對了，k 的正負號錯了：移項到另一邊要變號。' : `方向對了，但 k 算錯：把 x = ${M(P[0])}、y = ${M(P[1])} 代進 ${genTxt({ a, b, c: 0 }).replace(' = 0', '')} + k = 0 再算一次。`;
    return { ok: false, kind: 'pos', line, msg, code: k === -want ? 'k' : 'calc' };
  }
  const tips = []; if (gcd(gcd(a, b), k) > 1) tips.push('係數還可以約分'); if (a < 0) tips.push('習慣把 x 係數寫成正的');
  return { ok: true, line, msg: `新路線：${genTxt(line)}` + (tips.length ? `（小提醒：${tips.join('，')}。）` : '') };
}

/* ---------- 標籤 ---------- */
const tw = t => [...t].reduce((w, c) => w + (/[0-9]/.test(c) ? 7.6 : /[(),\s.]/.test(c) ? 4.2 : /[A-Za-z]/.test(c) ? 8 : 13), 0) + 10;
function placeChips(occ, items, sty) {
  return items.map(it => {
    const w = tw(it.t), h = 19; let best = null, bs = Infinity;
    it.at.forEach(([cx, cy], k) => {
      const r = { x: cx - w / 2, y: cy - h / 2, w, h }; let sc = k * .4;
      if (r.x < 2 || r.y < 2 || r.x + w > S - 2 || r.y + h > S - 2) sc += 100;
      occ.forEach(o => { if (r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h) sc += 10; });
      if (sc < bs) { bs = sc; best = r; }
    });
    occ.push(best);
    return `<rect x="${best.x}" y="${best.y}" width="${w}" height="${h}" rx="${sty.rx}" fill="${sty.bg}" stroke="${it.c}" stroke-width="1.3"/><text x="${best.x + w / 2}" y="${best.y + 14}" fill="${it.tc || it.c}" font-size="13" font-weight="700" text-anchor="middle">${esc(it.t)}</text>`;
  }).join('');
}
const around = (x, y, d) => [[x, y - d], [x, y + d], [x + d + 18, y], [x - d - 18, y], [x + d + 10, y - d], [x - d - 10, y - d], [x + d + 10, y + d], [x - d - 10, y + d]];
function lineChipAt(L, occ) { // 主線標籤的候選位置：沿線不同地方，往法向偏移
  const seg = clip(L, R - .3); if (!seg) return [];
  const [p, q] = seg, nx = L.a / Math.hypot(L.a, L.b), ny = L.b / Math.hypot(L.a, L.b), out = [];
  [.12, .88, .3, .7, .5].forEach(t => { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;[1, -1].forEach(s => out.push([X(x + s * nx * .9), Y(y + s * ny * .9)])); });
  return out;
}
function gridSVG(c, occ = []) {
  let g = `<rect width="${S}" height="${S}" fill="${c.bg}"/>`;
  for (let i = -R; i <= R; i++) {
    const ax = i === 0;
    g += `<line x1="${X(i)}" y1="${Y(R)}" x2="${X(i)}" y2="${Y(-R)}" stroke="${ax ? c.axis : c.grid}" stroke-width="${ax ? 1.6 : 1}"/><line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" stroke="${ax ? c.axis : c.grid}" stroke-width="${ax ? 1.6 : 1}"/>`;
    if (i && i % 2 === 0) {
      const w = M(i).length * 6 + 2, hit = r => occ.some(o => r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h);
      if (!hit({ x: X(i) - w / 2, y: Y(0) + 4, w, h: 12 })) g += `<text x="${X(i)}" y="${Y(0) + 14}" fill="${c.tick}" font-size="10" text-anchor="middle">${M(i)}</text>`;
      if (!hit({ x: X(0) - 4 - w, y: Y(i) - 6, w, h: 12 })) g += `<text x="${X(0) - 4}" y="${Y(i) + 3}" fill="${c.tick}" font-size="10" text-anchor="end">${M(i)}</text>`;
    }
  }
  return g + `<text x="${X(R) + 6}" y="${Y(0) + 4}" fill="${c.tick}" font-size="12">x</text><text x="${X(0) + 5}" y="${Y(R) - 6}" fill="${c.tick}" font-size="12">y</text>`;
}
const segAttr = L => { const s = clip(L); return s ? `x1="${X(s[0][0])}" y1="${Y(s[0][1])}" x2="${X(s[1][0])}" y2="${Y(s[1][1])}"` : ''; };
const segLen = L => { const s = clip(L); return s ? Math.hypot(X(s[0][0]) - X(s[1][0]), Y(s[0][1]) - Y(s[1][1])) : 0; };

/* ---------- 流程 ---------- */
/* 模式：TEACH（?teach 老師示範版，不存資料）、DEMO（?demo 或沒有 Firebase 設定，進度存在這支手機）、雲端（Firebase，進度存在學生個人） */
const TEACH = /[?&]teach\b/.test(location.search);
const DEMO = !TEACH && (/[?&]demo\b/.test(location.search) || typeof firebaseConfig === 'undefined' || !firebaseConfig.apiKey);
let lv = 0, round = 0, Q = null, tried = false, busy = false, inp = {}, stars = [0, 0, 0, 0], justDone = null, demoK = 0;
let st = blank(); // 學生紀錄
function blank() { return { done: [0, 0, 0, 0], full: [0, 0, 0, 0], built: 0, tries: 0, ok: 0, err: {}, cur: 0 }; }
const KEY = 'metro-pp-v1';
let cloud = null; // { ref } 雲端模式時才有
function save() {
  if (TEACH) return;
  if (cloud) { cloud.ref.set(Object.assign({}, st, { at: firebase.database.ServerValue.TIMESTAMP })).catch(() => {}); return; }
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}
function loadLocal() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) st = Object.assign(blank(), d); } catch (e) {} }
function resetAll() { const p = st.profile; st = blank(); if (p) st.profile = p; stars = [0, 0, 0, 0]; save(); home(); }
const app = document.getElementById('app');
function home() {
  if (TEACH) { start(lv); return; }
  app.innerHTML = T.homeHTML(st.done, st.full, st.built, justDone, st.profile, !cloud); justDone = null;
  const rs = document.getElementById('reset'); if (rs) rs.onclick = () => { if (rs.dataset.k) resetAll(); else { rs.dataset.k = 1; rs.textContent = '再按一次，確定清除進度'; } };
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(+b.dataset.l));
}
function start(i) { lv = i; round = 0; stars[i] = 0; if (!TEACH) { st.cur = i; save(); } next(); }
function next() { Q = gen(lv, round); tried = false; busy = false; inp = initInp(); demoK = 0; draw(); }
function initInp() { if (Q.type === 'mc') return { pick: null }; if (Q.type === 'ga') return { sa: '+', a: '', sb: '+', b: '', sk: '+', k: '' }; return { s1: '−', n1: '', m: '', s2: '−', n2: '' }; }
const curRel = () => Q.type === 'boss' ? Q.steps[Q.step].rel : Q.rel;
const curP = () => Q.type === 'boss' ? Q.steps[Q.step].P : Q.P;
function inputHTML() {
  if (Q.type === 'mc') return `<div class="opts">${Q.opts.map(o => `<button class="opt${inp.pick === o ? ' on' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><p class="hint">提示：ax + by + c = 0 的斜率 m = −a/b</p>`;
  if (Q.type === 'ga') { const t = (k, v) => `<button class="sg" data-s="s${k}">${inp['s' + k]}</button><input id="i${k}" inputmode="numeric" value="${esc(inp[k])}" aria-label="${v} 的係數">${v}`;
    return `<div class="row"><span class="lab">① 設新路線</span><div class="eq">${t('a', 'x')} ${t('b', 'y')} + k = 0</div></div>
      <div class="row"><span class="lab">② 代入${P2(curP())}</span><div class="eq">k = <button class="sg" data-s="sk">${inp.sk}</button><input id="ik" inputmode="numeric" value="${esc(inp.k)}" aria-label="k"></div></div>
      <p class="hint">按 + / − 切換正負號，空格只填數字</p>`; }
  return `<div class="eq">y <button class="sg" data-s="s1">${inp.s1}</button><input id="n1" inputmode="numeric" value="${esc(inp.n1)}" aria-label="y 後面的數"> = <input id="m" class="m" value="${esc(inp.m)}" placeholder="斜率" aria-label="斜率">( x <button class="sg" data-s="s2">${inp.s2}</button><input id="n2" inputmode="numeric" value="${esc(inp.n2)}" aria-label="x 後面的數"> )</div><p class="hint">斜率可以填分數，例如 −2/3；按 − / + 切換符號</p>`;
}
function draw() {
  const L = LEVELS[lv], cnt = Q.type === 'boss' ? `第 ${Q.step + 1} / 3 條` : `${round + 1} / ${L.rounds}`;
  const board = `<div class="board" id="board">${T.board(Q)}</div>`, task = `<div class="card task">${T.task(Q)}</div>`,
    input = `<div class="card in" id="in">${inputHTML()}<button class="go" id="go">${T.goWord}</button><div id="fb"></div></div>`;
  if (TEACH) {
    app.innerHTML = `<div class="chips"><b>捷運路網・示範</b>${T.levelName.map((n, i) => `<button class="chip${i === lv ? ' on' : ''}" data-tl="${i}">${n}</button>`).join('')}<button class="chip" id="tnew">換一題</button><span class="rd">${cnt}</span></div>
      <div class="tw"><div>${board}</div><div>${task}${input}${demoPanel()}</div></div>`;
  } else app.innerHTML = `<div class="top"><button class="back" id="bk" aria-label="回關卡選單">‹</button><div class="tt">${T.levelName[lv]}</div><div class="rd">${cnt}</div></div>
    ${T.progressHTML(st.built)}${board}${task}${input}`;
  bind();
}
/* ---------- 示範版：逐步解法 ---------- */
function answerOf(q) {
  if (q.type === 'mc') return { pick: q.ans };
  const P = curP(), rel = curRel();
  if (q.type === 'ga') { let [a, b] = rel === 'par' ? [q.L.a, q.L.b] : [q.L.b, -q.L.a]; if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; } const k = -(a * P[0] + b * P[1]);
    return { sa: a < 0 ? '−' : '+', a: String(Math.abs(a)), sb: b < 0 ? '−' : '+', b: String(Math.abs(b)), sk: k < 0 ? '−' : '+', k: String(Math.abs(k)) }; }
  const E = q.steps[q.step].E, e = slopeOf(E);
  return { s1: P[1] > 0 ? '−' : '+', n1: String(Math.abs(P[1])), m: ftxt(e).replace('−', '-'), s2: P[0] > 0 ? '−' : '+', n2: String(Math.abs(P[0])) };
}
const PM = n => n < 0 ? `(${M(n)})` : M(n);
function demoSteps(q) {
  const P = curP(), rel = curRel(), word = rel === 'par' ? '平行' : '垂直';
  if (q.type === 'mc') {
    const L = q.L, ms = slopeOf(L);
    const s1 = ms ? `L：${genTxt(L)}，斜率 m = −a/b = −${PM(L.a)}/${PM(L.b)} = ${ftxt(ms)}` : `L：${genTxt(L)}，b = 0，是鉛直線，斜率不存在`;
    const s2 = !ms ? '和鉛直線垂直的是水平線，斜率 0' : ms.n === 0 ? '和水平線垂直的是鉛直線，斜率不存在' : rel === 'par' ? `平行：斜率相同，也是 ${ftxt(ms)}` : `垂直：斜率相乘 = −1，取負倒數 → ${q.ans}`;
    return [s1, s2, `答案：${q.ans}`];
  }
  if (q.type === 'ga') {
    const A = answerOf(q), a = (A.sa === '−' ? -1 : 1) * A.a, b = (A.sb === '−' ? -1 : 1) * A.b, k = (A.sk === '−' ? -1 : 1) * A.k, head = genTxt({ a, b, c: 0 }).replace(' = 0', '');
    return [rel === 'par' ? `平行：x、y 係數照抄 L，設新路線 ${head} + k = 0` : `垂直：L 的 x、y 係數對調，再改一個正負號，設新路線 ${head} + k = 0`,
      `代入 ${P2(P)}：${M(a)}×${PM(P[0])} + ${PM(b)}×${PM(P[1])} + k = 0 → k = ${M(k)}`, `新路線：${genTxt({ a, b, c: k })}`];
  }
  const mAB = slopeOf(q.L), e = slopeOf(q.steps[q.step].E);
  return [`AB 的斜率 = (${M(q.B[1])} − ${PM(q.A[1])}) ÷ (${M(q.B[0])} − ${PM(q.A[0])}) = ${ftxt(mAB)}`,
    rel === 'par' ? `平行 AB：斜率一樣是 ${ftxt(e)}` : `垂直 AB：取負倒數，斜率 ${ftxt(e)}`, `過 ${P2(P)} 的點斜式：${psHTML(e, P)}`];
}
function demoPanel() { const S = demoSteps(Q);
  return `<div class="card demo"><b>示範解法</b><ol>${S.slice(0, demoK).map(x => `<li>${x}</li>`).join('')}</ol>${demoK < S.length ? `<button class="go alt" id="dnext">${demoK ? '下一步' : '開始示範'}</button>` : `<button class="go alt" id="dfill">把答案填進去</button>`}</div>`; }
function bind() {
  const bk = document.getElementById('bk'); if (bk) bk.onclick = home;
  if (TEACH) {
    app.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { lv = +b.dataset.tl; start(lv); });
    document.getElementById('tnew').onclick = () => next();
    const dn = document.getElementById('dnext'); if (dn) dn.onclick = () => { demoK++; draw(); };
    const df = document.getElementById('dfill'); if (df) df.onclick = () => { inp = Object.assign(initInp(), answerOf(Q)); busy = false; draw(); };
  }
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => { inp.pick = b.dataset.o; app.querySelectorAll('.opt').forEach(o => o.classList.toggle('on', o === b)); });
  app.querySelectorAll('.sg').forEach(b => b.onclick = () => { const k = b.dataset.s; inp[k] = inp[k] === '−' ? '+' : '−'; b.textContent = inp[k]; });
  app.querySelectorAll('#in input').forEach(e => e.oninput = () => { inp[e.id.replace(/^i/, '')] = e.value; });
  document.getElementById('go').onclick = fire;
}
function fire() {
  if (busy) return;
  const fb = document.getElementById('fb'), rel = curRel(), P = curP();
  let J;
  if (Q.type === 'mc') { if (!inp.pick) { fb.innerHTML = `<div class="msg no">先選一個斜率。</div>`; return; }
    const ok = inp.pick === Q.ans;
    J = { ok, line: ok ? Q.E : null, msg: ok ? '' : (Q.ans === '不存在' ? '原直線是水平線（斜率 0），垂直的是鉛直線，斜率不存在。' : Q.ans === '0' ? '原直線是鉛直線，垂直的是水平線，斜率是 0。' : slopeDiag(rel, slopeOf(Q.L), parseFrac(inp.pick.replace('−', '-')) || fr(999))) };
    if (!ok) { const sp = ['0', '不存在']; J.code = sp.includes(Q.ans) || sp.includes(inp.pick) ? 'hv' : slopeCode(rel, slopeOf(Q.L), parseFrac(inp.pick.replace('−', '-'))); }
    if (!ok) { J.kind = 'angle'; const ms0 = slopeOf(Q.L); J.msg = `L 的斜率 m = −a/b = ${ms0 ? ftxt(ms0) : '不存在（b = 0）'}。` + J.msg; }
    if (!ok && (inp.pick === '不存在' || inp.pick === '0') && Q.ans !== inp.pick) J.msg = rel === 'par' ? '平行的斜率要和原直線一樣。' : '垂直要取原直線斜率的負倒數。';
    if (!ok) { const s = inp.pick === '不存在' ? null : parseFrac(inp.pick.replace('−', '-')); J.line = s === null ? lineVert(P[0]) : linePS(s, P); }
  } else if (Q.type === 'ga') J = judgeGA(inp, rel, Q.L, P);
  else J = judgePS(inp, rel, Q.L, P);
  if (J.bad) { fb.innerHTML = `<div class="msg no">${J.bad}</div>`; return; }
  busy = true; document.getElementById('go').disabled = true;
  const firstTry = !tried; tried = true;
  if (!TEACH) { st.tries++; if (J.ok) st.ok++; else { const c = J.code || 'other'; st.err[c] = (st.err[c] || 0) + 1; } save(); }
  T.animate(document.querySelector('#board svg'), J, Q, () => after(J, firstTry));
}
function after(J, firstTry) {
  const fb = document.getElementById('fb');
  if (J.ok) {
    st.built++; const pr = document.querySelector('.prog'); if (pr) pr.outerHTML = T.progressHTML(st.built);
    if (Q.type === 'boss' && Q.step < 2) {
      fb.innerHTML = `<div class="msg ok">${T.okWord} ${J.msg}</div><button class="go" id="nx">下一根 →</button>`;
      document.getElementById('nx').onclick = () => { Q.kept = (Q.kept || []).concat([J.line]); Q.step++; tried = false; busy = false; inp = initInp(); draw(); };
      return;
    }
    if (firstTry) stars[lv]++;
    const last = round + 1 >= LEVELS[lv].rounds;
    if (Q.type === 'boss') { Q.kept = (Q.kept || []).concat([J.line]); T.finale(document.querySelector('#board svg'), Q); }
    fb.innerHTML = `<div class="msg ok">${Q.type === 'boss' ? T.bossWord : T.okWord} ${J.msg}</div><button class="go" id="nx">${last ? '完成這一關 ✓' : '下一題 →'}</button>`;
    document.getElementById('nx').onclick = () => { if (last) { if (TEACH) { lv = (lv + 1) % LEVELS.length; start(lv); return; } if (!st.done[lv]) justDone = lv; st.done[lv] = 1; if (stars[lv] >= LEVELS[lv].rounds) st.full[lv] = 1; st.cur = Math.min(lv + 1, 3); save(); home(); } else { round++; next(); } };
  } else {
    fb.innerHTML = `<div class="msg no">${T.failWord[J.kind] || ''}${J.msg}</div><button class="go alt" id="ag">修改後再試一次</button>`;
    document.getElementById('ag').onclick = () => { busy = false; draw(); };
  }
}

/* ---------- 動畫工具 ---------- */
const NS = 'http://www.w3.org/2000/svg';
const ease = t => 1 - (1 - t) ** 3;
function grow(svg, L, O, mk, ms, cb) { // 從 O 往兩端長出直線；mk(x1,y1,x2,y2) 回傳 SVG 片段
  const seg = clip(L), g = document.createElementNS(NS, 'g'); svg.appendChild(g);
  if (!seg) { cb(g); return; }
  const t0 = performance.now();
  (function f(now) {
    const e = ease(Math.min(1, (now - t0) / ms)), a = [O[0] + (seg[0][0] - O[0]) * e, O[1] + (seg[0][1] - O[1]) * e], b = [O[0] + (seg[1][0] - O[0]) * e, O[1] + (seg[1][1] - O[1]) * e];
    g.innerHTML = mk(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]));
    if (e < 1) requestAnimationFrame(f); else cb(g);
  })(t0);
}
function tween(ms, step, cb) { const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(f); else cb && cb(); })(t0); }
const originOf = (L, P) => onL(L, P) ? P : foot(L, P);

/* ---------- 啟動 ---------- */
function loginHTML() { return T.loginHTML(); }
function boot() {
  if (TEACH) { document.body.classList.add('teach'); start(0); return; }
  if (DEMO) { loadLocal(); home(); return; }
  app.innerHTML = '<p class="proto" style="text-align:center;margin-top:30vh">連線中…</p>';
  firebase.initializeApp(firebaseConfig);
  let uid = null;
  firebase.auth().onAuthStateChanged(async u => {
    if (!u) { firebase.auth().signInAnonymously().catch(e => app.innerHTML = `<p class="msg no">連線失敗，請重新整理（${esc(e.code)}）</p>`); return; }
    if (uid) return; uid = u.uid;
    const ref = firebase.database().ref('metro/players/' + uid);
    let d = null; try { d = (await ref.get()).val(); } catch (e) {}
    st = Object.assign(blank(), d || {}); delete st.at; cloud = { ref };
    if (st.profile) home(); else showLogin();
  });
}
function showLogin() {
  app.innerHTML = T.loginHTML();
  const $ = id => document.getElementById(id);
  $('go').onclick = () => {
    const seat = parseInt($('seat').value, 10), name = $('nm').value.trim();
    if (!(seat >= 10101 && seat <= 99999)) { $('le').textContent = '請輸入 5 碼班級座號，例如 10512'; return; }
    if (!name) { $('le').textContent = '請輸入姓名'; return; }
    st.profile = { seat, name: name.slice(0, 10) }; save(); home();
  };
}
