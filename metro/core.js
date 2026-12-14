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
  if (!okSlope) return { ok: false, kind: 'angle', line, msg: slopeDiag(rel, ms, m) };
  if (!onL(line, P)) return { ok: false, kind: 'pos', line, msg: posDiag(line, P) };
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
    let msg;
    if (rel === 'par') msg = same([a, b], [L.b, -L.a]) || same([a, b], [L.b, L.a]) ? '這是垂直的寫法。平行要保留 L 的 x、y 係數，只換常數項。'
      : same([a, b], [L.a, -L.b]) ? 'x、y 係數的正負號要和 L 一樣。平行：保留 x、y 係數。' : `平行要保留 L 的 x、y 係數：設 ${genTxt({ a: L.a, b: L.b, c: 0 }).replace(' = 0', '')} + k = 0。`;
    else msg = same([a, b], [L.a, L.b]) ? '這是平行的寫法。垂直要把 x、y 係數對調，再改一個正負號。'
      : same([a, b], [L.b, L.a]) ? 'x、y 係數對調了，但還要改一個正負號。' : '垂直：把 x、y 係數對調，再改一個正負號。';
    const ms = slopeOf(L), s = b ? fr(-a, b) : null;
    return { ok: false, kind: 'angle', line: b || a ? line : null, msg: msg + (ms && s ? `（L 的斜率 ${ftxt(ms)}，你的是 ${ftxt(s)}）` : '') };
  }
  const want = -(a * P[0] + b * P[1]);
  if (k !== want) {
    const msg = k === -want ? '方向對了，k 的正負號錯了：移項到另一邊要變號。' : `方向對了，但 k 算錯：把 x = ${M(P[0])}、y = ${M(P[1])} 代進 ${genTxt({ a, b, c: 0 }).replace(' = 0', '')} + k = 0 再算一次。`;
    return { ok: false, kind: 'pos', line, msg };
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
let lv = 0, round = 0, Q = null, tried = false, busy = false, inp = {}, stars = [0, 0, 0, 0], done = [0, 0, 0, 0], full = [0, 0, 0, 0], built = 0, justDone = null;
/* 學生個人進度：目前存在這支手機（之後改存 Firebase） */
const KEY = 'metro-pp-v1';
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { done = d.done || done; full = d.full || full; built = d.built || 0; } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ done, full, built })); } catch (e) {} }
function resetAll() { done = [0, 0, 0, 0]; full = [0, 0, 0, 0]; stars = [0, 0, 0, 0]; built = 0; save(); home(); }
const app = document.getElementById('app');
function home() {
  app.innerHTML = T.homeHTML(done, full, built, justDone); justDone = null;
  const rs = document.getElementById('reset'); if (rs) rs.onclick = () => { if (rs.dataset.k) resetAll(); else { rs.dataset.k = 1; rs.textContent = '再按一次，確定清除進度'; } };
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(+b.dataset.l));
}
function start(i) { lv = i; round = 0; stars[i] = 0; next(); }
function next() { Q = gen(lv, round); tried = false; busy = false; inp = initInp(); draw(); }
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
function draw(res) {
  const L = LEVELS[lv];
  app.innerHTML = `<div class="top"><button class="back" id="bk" aria-label="回關卡選單">‹</button><div class="tt">${T.levelName[lv]}</div><div class="rd">${Q.type === 'boss' ? `第 ${Q.step + 1} / 3 根` : `${round + 1} / ${L.rounds}`}</div></div>
    ${T.progressHTML(built)}
    <div class="board" id="board">${T.board(Q)}</div>
    <div class="card task">${T.task(Q)}</div>
    <div class="card in" id="in">${inputHTML()}<button class="go" id="go">${T.goWord}</button><div id="fb"></div></div>`;
  bind();
}
function bind() {
  document.getElementById('bk').onclick = home;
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
    if (!ok) { J.kind = 'angle'; const ms0 = slopeOf(Q.L); J.msg = `L 的斜率 m = −a/b = ${ms0 ? ftxt(ms0) : '不存在（b = 0）'}。` + J.msg; }
    if (!ok && (inp.pick === '不存在' || inp.pick === '0') && Q.ans !== inp.pick) J.msg = rel === 'par' ? '平行的斜率要和原直線一樣。' : '垂直要取原直線斜率的負倒數。';
    if (!ok) { const s = inp.pick === '不存在' ? null : parseFrac(inp.pick.replace('−', '-')); J.line = s === null ? lineVert(P[0]) : linePS(s, P); }
  } else if (Q.type === 'ga') J = judgeGA(inp, rel, Q.L, P);
  else J = judgePS(inp, rel, Q.L, P);
  if (J.bad) { fb.innerHTML = `<div class="msg no">${J.bad}</div>`; return; }
  busy = true; document.getElementById('go').disabled = true;
  const firstTry = !tried; tried = true;
  T.animate(document.querySelector('#board svg'), J, Q, () => after(J, firstTry));
}
function after(J, firstTry) {
  const fb = document.getElementById('fb');
  if (J.ok) {
    built++; save(); const pr = document.querySelector('.prog'); if (pr) pr.outerHTML = T.progressHTML(built);
    if (Q.type === 'boss' && Q.step < 2) {
      fb.innerHTML = `<div class="msg ok">${T.okWord} ${J.msg}</div><button class="go" id="nx">下一根 →</button>`;
      document.getElementById('nx').onclick = () => { Q.kept = (Q.kept || []).concat([J.line]); Q.step++; tried = false; busy = false; inp = initInp(); draw(); };
      return;
    }
    if (firstTry) stars[lv]++;
    const last = round + 1 >= LEVELS[lv].rounds;
    if (Q.type === 'boss') { Q.kept = (Q.kept || []).concat([J.line]); T.finale(document.querySelector('#board svg'), Q); }
    fb.innerHTML = `<div class="msg ok">${Q.type === 'boss' ? T.bossWord : T.okWord} ${J.msg}</div><button class="go" id="nx">${last ? '完成這一關 ✓' : '下一題 →'}</button>`;
    document.getElementById('nx').onclick = () => { if (last) { if (!done[lv]) justDone = lv; done[lv] = 1; if (stars[lv] >= LEVELS[lv].rounds) full[lv] = 1; save(); home(); } else { round++; next(); } };
  } else {
    fb.innerHTML = `<div class="msg no">${T.failWord[J.kind] || ''}${J.msg}</div><button class="go alt" id="ag">修改後再試一次</button>`;
    document.getElementById('ag').onclick = () => { busy = false; const k = inp; draw(); inp = k; };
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
