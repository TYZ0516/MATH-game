/* 跨年煙火秀（圓方程式）：數學、出題、判定、作答介面、流程、存檔、示範版 */
const R = 7, U = 22, S = U * (2 * R + 2);
const X = x => (x + R + 1) * U, Y = y => (R + 1 - y) * U;
const IX = px => px / U - R - 1, IY = py => R + 1 - py / U; // 畫面座標 → 坐標
const M = n => n < 0 ? '−' + (-n) : String(n);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pInt = s => { s = String(s ?? '').trim().replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)); return /^\d+$/.test(s) ? +s : null; };
const P2 = ([x, y]) => `(${M(x)}, ${M(y)})`;
const PM = n => n < 0 ? `(${M(n)})` : M(n);
/* √n 化簡：8 → 2√2 */
function sqrtTxt(n) { let a = 1, b = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) { a = k; b = n / (k * k); break; }
  return b === 1 ? String(a) : (a === 1 ? '' : a) + '√' + b; }
/* 標準式文字：(x − h)² + (y − k)² = r² */
function stdTxt(h, k, r2) { const t = (v, c) => v === 0 ? c + '²' : `(${c} ${v > 0 ? '−' : '+'} ${Math.abs(v)})²`; return `${t(h, 'x')} + ${t(k, 'y')} = ${r2}`; }
/* 圓上的格子點 */
function latticeOn(h, k, r2) { const out = []; const r = Math.floor(Math.sqrt(r2));
  for (let dx = -r; dx <= r; dx++) { const d = r2 - dx * dx, dy = Math.round(Math.sqrt(d)); if (dy * dy === d) { out.push([h + dx, k + dy]); if (dy) out.push([h + dx, k - dy]); } }
  return out.filter(([x, y]) => Math.abs(x) <= R && Math.abs(y) <= R); }

/* ---------- 出題 ---------- */
const OFF = [[3, 4], [1, 2], [2, 2], [1, 3], [2, 3], [2, 1], [3, 1], [4, 3], [3, 2], [1, 1]]; // 有兩個分量都不是 0 的位移
const inView = (h, k, r) => Math.abs(h) + r <= 6.6 && Math.abs(k) + r <= 6.6;
const LEVELS = [{ rounds: 4 }, { rounds: 3 }, { rounds: 3 }, { rounds: 4 }, { rounds: 1 }];
function gen(lv, r) {
  for (let t = 0; t < 3000; t++) {
    if (lv === 0) { // 給圓心、半徑 → 寫標準式
      const R2 = r === 3 ? pick([8, 5, 18, 13]) : pick([4, 9, 16, 25]), rr = Math.sqrt(R2);
      let h = rnd(-4, 4), k = rnd(-4, 4); if (r === 0) { h = rnd(1, 4); k = rnd(1, 4); } if (r === 1) { h = -rnd(1, 4); k = rnd(-4, -1); } if (r === 2) { if (Math.random() < .5) h = 0; else k = 0; }
      if (r !== 2 && (!h || !k)) continue; if (!inView(h, k, rr)) continue;
      return { lv, type: 'w', h, k, r2: R2 };
    }
    if (lv === 1) { // 圓心＋圓上一點
      const [a, b] = pick(OFF), sx = Math.random() < .5 ? -1 : 1, sy = Math.random() < .5 ? -1 : 1, h = rnd(-3, 3), k = rnd(-3, 3), R2 = a * a + b * b;
      if (!inView(h, k, Math.sqrt(R2)) || (!h && !k)) continue;
      return { lv, type: 'w', h, k, r2: R2, P: [h + sx * a, k + sy * b] };
    }
    if (lv === 2) { // 直徑兩端
      const [a, b] = pick(OFF.filter(o => o[0] * o[0] + o[1] * o[1] <= 25)), sx = Math.random() < .5 ? -1 : 1, sy = Math.random() < .5 ? -1 : 1, h = rnd(-3, 3), k = rnd(-3, 3), R2 = a * a + b * b;
      if (!inView(h, k, Math.sqrt(R2)) || (!h && !k)) continue;
      return { lv, type: 'w', h, k, r2: R2, A: [h - sx * a, k - sy * b], B: [h + sx * a, k + sy * b] };
    }
    if (lv === 3) { // 讀方程式 → 點圓心、拖半徑
      const R2 = r === 3 ? pick([8, 5, 10, 13]) : pick([4, 9, 16]); let h = rnd(-4, 4), k = rnd(-4, 4);
      if (r === 0 && (h <= 0 || k <= 0)) continue; if (r === 1 && (h >= 0 || k >= 0)) continue; if (r === 2) { if (Math.random() < .5) h = 0; else k = 0; }
      if (r !== 2 && (!h || !k)) continue; if (!inView(h, k, Math.sqrt(R2))) continue;
      return { lv, type: 'r', h, k, r2: R2 };
    }
    // 魔王：看夜空中的虛線圓，寫出三個煙火的方程式
    const steps = [];
    for (let s = 0; s < 3 && steps.length < 3; s++) {
      for (let u = 0; u < 500; u++) { const R2 = pick([4, 9, 2, 8, 5]), h = rnd(-4, 4), k = rnd(-4, 4), rr = Math.sqrt(R2);
        if (!inView(h, k, rr) || steps.some(o => Math.hypot(o.h - h, o.k - k) < 2.5)) continue; steps.push({ h, k, r2: R2 }); break; }
    }
    if (steps.length === 3) return { lv, type: 'boss', steps, step: 0, kept: [] };
  }
}
const cur = () => Q.type === 'boss' ? Q.steps[Q.step] : Q;

/* ---------- 判定 ---------- */
const ERR = { hsign: '圓心坐標的正負號', swap: '圓心 x、y 放反', center: '圓心找錯（其他）', mid: '中點（圓心）算錯', r2: 'r 和 r² 搞混', dist: '半徑（距離）算錯', diam: '直徑當成半徑', rad: '半徑看錯', other: '其他' };
function centerDiag(h, k, c, lv) {
  if (h === c.k && k === c.h && c.h !== c.k) return { code: 'swap', msg: `圓心 x、y 放反了：圓心是 ${P2([c.h, c.k])}。` };
  if ((h === -c.h || h === c.h) && (k === -c.k || k === c.k)) return { code: 'hsign', msg: `(x − h)² 裡是「減掉」圓心坐標：圓心 ${P2([c.h, c.k])} 要寫成 ${stdTxt(c.h, c.k, 'r²').replace(' = r²', '')}。` };
  if (lv === 2) return { code: 'mid', msg: '圓心是兩端點的中點：((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2)。' };
  return { code: 'center', msg: '圓心位置不對。' };
}
/* 寫方程式：(x [s] n)² + (y [s] n)² = r² */
function judgeW(v, q, c) {
  const nx = pInt(v.nx), ny = pInt(v.ny), R2 = pInt(v.r2);
  if (nx === null || ny === null || R2 === null) return { bad: '三個空格都要填 0 以上的整數（圓心坐標是 0 就填 0）。' };
  if (!R2) return { bad: '半徑不能是 0。' };
  const h = v.sx === '−' ? nx : -nx, k = v.sy === '−' ? ny : -ny, ans = { h, k, r2: R2 };
  if (h !== c.h || k !== c.k) return Object.assign({ ok: false, kind: 'center', ans }, centerDiag(h, k, c, q.lv));
  if (R2 !== c.r2) {
    const rr = Math.sqrt(c.r2), isInt = Number.isInteger(rr);
    let code = 'dist', msg = `半徑不對：r² 應該是多少？`;
    if (isInt && R2 === rr) { code = 'r2'; msg = `等號右邊是 r²：r = ${rr}，要寫 ${rr}² = ${c.r2}。`; }
    else if (q.lv === 0 && !isInt) { code = 'r2'; msg = `r = ${sqrtTxt(c.r2)}，r² = (${sqrtTxt(c.r2)})² = ${c.r2}。`; }
    else if (q.lv === 2 && R2 === 4 * c.r2) { code = 'diam'; msg = 'AB 是直徑，半徑只有一半：用圓心到 A 的距離算 r²。'; }
    else if (q.lv >= 1 && Number.isInteger(Math.sqrt(R2)) && R2 * R2 === c.r2) { code = 'r2'; msg = `距離平方 Δx² + Δy² 就是 r²，不用再開根號：r² = ${c.r2}。`; }
    else if (q.lv === 1 || q.lv === 2) msg = `半徑算錯：r² = Δx² + Δy²，用圓心到${q.lv === 1 ? '星星' : ' A'} 的距離算。`;
    else if (q.lv === 4) { code = 'rad'; msg = '半徑看錯：從圓心往右（或往上）數到圓周有幾格？斜的要用距離公式。'; }
    return { ok: false, kind: 'size', code, msg, ans };
  }
  const tip = (nx === 0 && v.sx === '+') || (ny === 0 && v.sy === '+') ? '（圓心坐標是 0 時，可以直接寫成 x² 或 y²。）' : '';
  return { ok: true, ans, msg: tip };
}
/* 讀方程式：點圓心、拖半徑 */
function judgeR(v, c) {
  if (!v.c) return { bad: '先在夜空中點一下，放好圓心。' };
  if (!v.r2) return { bad: '拖曳圓心旁的白色圓點，拉出半徑。' };
  const [h, k] = v.c, ans = { h, k, r2: v.r2 };
  if (h !== c.h || k !== c.k) {
    const d = centerDiag(h, k, c, 3); if (d.code === 'hsign') d.msg = `圓心坐標的正負號錯了：(x − h)² 裡是「減掉」h，${stdTxt(c.h, c.k, c.r2).split(' + ')[0]} 的圓心 x 坐標是 ${M(c.h)}。`;
    return Object.assign({ ok: false, kind: 'center', ans }, d);
  }
  if (v.r2 !== c.r2) {
    if (v.r2 === c.r2 * c.r2) return { ok: false, kind: 'size', code: 'r2', msg: `等號右邊是 r²：r² = ${c.r2}，所以 r = ${sqrtTxt(c.r2)}，不是 ${c.r2}。`, ans };
    return { ok: false, kind: 'size', code: 'rad', msg: `半徑不對：r² = ${c.r2}，r = ${sqrtTxt(c.r2)}。`, ans };
  }
  return { ok: true, ans, msg: '' };
}

/* ---------- 流程 ---------- */
/* 模式：TEACH（?teach 老師示範版，不存資料）、DEMO（?demo 或沒有 Firebase 設定，進度存在這支手機）、雲端（Firebase，進度存在學生個人） */
const TEACH = /[?&]teach\b/.test(location.search);
const DEMO = !TEACH && (/[?&]demo\b/.test(location.search) || typeof firebaseConfig === 'undefined' || !firebaseConfig.apiKey);
const NL = LEVELS.length;
let lv = 0, round = 0, Q = null, tried = false, busy = false, inp = {}, stars = Array(NL).fill(0), justDone = null, demoK = 0;
let st = blank();
function blank() { return { done: Array(NL).fill(0), full: Array(NL).fill(0), built: 0, tries: 0, ok: 0, err: {}, cur: 0 }; }
const KEY = 'fireworks-circle-v1', DBPATH = 'fireworks/players/';
let cloud = null;
function save() {
  if (TEACH) return;
  if (cloud) { try { cloud.ref.set(JSON.parse(JSON.stringify(Object.assign({}, st, { at: firebase.database.ServerValue.TIMESTAMP })))).catch(() => {}); } catch (e) {} return; } // 存檔失敗也不能卡住遊戲
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}
function loadLocal() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) st = Object.assign(blank(), d); } catch (e) {} }
function resetAll() { const p = st.profile; st = blank(); if (p) st.profile = p; stars = Array(NL).fill(0); save(); home(); }
const app = document.getElementById('app');
function home() {
  if (TEACH) { start(lv); return; }
  app.innerHTML = T.homeHTML(st.done, st.full, st.built, justDone, st.profile, !cloud); justDone = null;
  const rs = document.getElementById('reset'); if (rs) rs.onclick = () => { if (rs.dataset.k) resetAll(); else { rs.dataset.k = 1; rs.textContent = '再按一次，確定清除進度'; } };
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(+b.dataset.l));
}
function start(i) { lv = i; round = 0; stars[i] = 0; if (!TEACH) { st.cur = i; save(); } next(); }
function next() { Q = gen(lv, round) || gen(lv, round); tried = false; busy = false; inp = initInp(); demoK = 0; draw(); toTop(); }
const toTop = () => { try { if (document.activeElement) document.activeElement.blur(); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }; // 換題後捲回最上面，看得到新的夜空
function initInp() { return Q.type === 'r' ? { c: null, r2: 0 } : { sx: '−', nx: '', sy: '−', ny: '', r2: '' }; }
function inputHTML() {
  if (Q.type === 'r') return `<div class="readout" id="ro">${roTxt()}</div><p class="hint">在夜空中點一下放圓心，再拖曳白色圓點拉出半徑。</p>`;
  return `<div class="eq">( x <button class="sg" data-s="sx">${inp.sx}</button><input id="nx" inputmode="numeric" value="${esc(inp.nx)}" aria-label="x 後面的數"> )² + ( y <button class="sg" data-s="sy">${inp.sy}</button><input id="ny" inputmode="numeric" value="${esc(inp.ny)}" aria-label="y 後面的數"> )² = <input id="r2" class="m" inputmode="numeric" value="${esc(inp.r2)}" aria-label="r 平方"></div><p class="hint">按 − / + 切換符號；圓心坐標是 0 就填 0</p>`;
}
const roTxt = () => `圓心 ${inp.c ? P2(inp.c) : '(□, □)'}　半徑 r = ${inp.r2 ? sqrtTxt(inp.r2) : '□'}`;
function draw() {
  const L = LEVELS[lv], cnt = Q.type === 'boss' ? `第 ${Q.step + 1} / 3 朵` : `${round + 1} / ${L.rounds}`;
  const board = `<div class="board" id="board">${T.board(Q)}</div>`, task = `<div class="card task">${T.task(Q)}</div>`,
    input = `<div class="card in" id="in">${inputHTML()}<button class="go" id="go">${T.goWord}</button><div id="fb"></div></div>`;
  if (TEACH) app.innerHTML = `<div class="chips"><b>跨年煙火秀・示範</b>${T.levelName.map((n, i) => `<button class="chip${i === lv ? ' on' : ''}" data-tl="${i}">${n}</button>`).join('')}<button class="chip" id="tnew">換一題</button><span class="rd">${cnt}</span></div>
      <div class="tw"><div>${board}</div><div>${task}${input}${demoPanel()}</div></div>`;
  else app.innerHTML = `<div class="top"><button class="back" id="bk" aria-label="回關卡選單">‹</button><div class="tt">${T.levelName[lv]}</div><div class="rd">${cnt}</div></div>${board}${task}${input}`;
  bind();
}
/* ---------- 示範版 ---------- */
function answerOf(q) { const c = cur();
  if (q.type === 'r') return { c: [c.h, c.k], r2: c.r2 };
  return { sx: c.h < 0 ? '+' : '−', nx: String(Math.abs(c.h)), sy: c.k < 0 ? '+' : '−', ny: String(Math.abs(c.k)), r2: String(c.r2) }; }
function demoSteps(q) {
  const c = cur(), eq = stdTxt(c.h, c.k, c.r2), rt = sqrtTxt(c.r2);
  if (q.lv === 0) return [`圓心 (h, k) = ${P2([c.h, c.k])}，半徑 r = ${rt}`, `標準式 (x − h)² + (y − k)² = r²：減掉圓心坐標，r² = ${Number.isInteger(Math.sqrt(c.r2)) ? rt + '²' : '(' + rt + ')²'} = ${c.r2}`, `答：${eq}`];
  if (q.lv === 1) { const [x, y] = q.P; return [`圓心 ${P2([c.h, c.k])}，星星 ${P2(q.P)} 在圓上，所以半徑 = 兩點距離`, `r² = (${M(x)} − ${PM(c.h)})² + (${M(y)} − ${PM(c.k)})² = ${(x - c.h) ** 2} + ${(y - c.k) ** 2} = ${c.r2}`, `答：${eq}`]; }
  if (q.lv === 2) { const [A, B] = [q.A, q.B]; return [`圓心是中點：((${M(A[0])} + ${PM(B[0])}) ÷ 2, (${M(A[1])} + ${PM(B[1])}) ÷ 2) = ${P2([c.h, c.k])}`, `半徑 = 圓心到 A 的距離：r² = (${M(A[0])} − ${PM(c.h)})² + (${M(A[1])} − ${PM(c.k)})² = ${c.r2}`, `答：${eq}`]; }
  if (q.lv === 3) return [`${eq}：(x − h)² 減掉的就是圓心坐標`, `圓心 ${P2([c.h, c.k])}`, `r² = ${c.r2}，所以 r = ${rt}`];
  return [`看虛線圓：圓心 ${P2([c.h, c.k])}`, `從圓心數到圓周上的格子點，r² = ${c.r2}（r = ${rt}）`, `答：${eq}`];
}
function demoPanel() { const S2 = demoSteps(Q);
  return `<div class="card demo"><b>示範解法</b><ol>${S2.slice(0, demoK).map(x => `<li>${x}</li>`).join('')}</ol>${demoK < S2.length ? `<button class="go alt" id="dnext">${demoK ? '下一步' : '開始示範'}</button>` : `<button class="go alt" id="dfill">把答案填進去</button>`}</div>`; }
function bind() {
  const bk = document.getElementById('bk'); if (bk) bk.onclick = home;
  if (TEACH) {
    app.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { lv = +b.dataset.tl; start(lv); });
    document.getElementById('tnew').onclick = () => next();
    const dn = document.getElementById('dnext'); if (dn) dn.onclick = () => { demoK++; draw(); };
    const df = document.getElementById('dfill'); if (df) df.onclick = () => { inp = Object.assign(initInp(), answerOf(Q)); busy = false; draw(); };
  }
  app.querySelectorAll('.sg').forEach(b => b.onclick = () => { const k = b.dataset.s; inp[k] = inp[k] === '−' ? '+' : '−'; b.textContent = inp[k]; });
  app.querySelectorAll('#in input').forEach(e => e.oninput = () => { inp[e.id] = e.value; });
  if (Q.type === 'r') bindDrag();
  document.getElementById('go').onclick = fire;
}
/* 點圓心＋拖半徑：半徑吸附到 r² 是整數的長度 */
function bindDrag() {
  const svg = document.querySelector('#board svg'); let mode = null;
  const pt = e => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * S, (e.clientY - b.top) / b.height * S]; };
  const snapC = ([px, py]) => [Math.max(-R, Math.min(R, Math.round(IX(px)))), Math.max(-R, Math.min(R, Math.round(IY(py))))];
  svg.addEventListener('pointerdown', e => {
    if (busy) return; const p = pt(e);
    if (inp.c) { const hx = X(inp.c[0] + Math.sqrt(inp.r2 || 0)), hy = Y(inp.c[1]); if (Math.hypot(p[0] - (inp.r2 ? hx : X(inp.c[0]) + 2 * U), p[1] - hy) < 26) { mode = 'r'; svg.setPointerCapture(e.pointerId); return; } }
    inp.c = snapC(p); mode = 'c'; svg.setPointerCapture(e.pointerId); T.preview(svg, inp);
    document.getElementById('ro').textContent = roTxt();
  });
  svg.addEventListener('pointermove', e => {
    if (!mode || busy) return; const p = pt(e);
    if (mode === 'c') inp.c = snapC(p);
    else { const d = Math.hypot(IX(p[0]) - inp.c[0], IY(p[1]) - inp.c[1]); inp.r2 = Math.max(1, Math.min(81, Math.round(d * d))); }
    T.preview(svg, inp); document.getElementById('ro').textContent = roTxt();
  });
  const up = () => { mode = null; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  T.preview(svg, inp);
}
function fire() {
  if (busy) return;
  const fb = document.getElementById('fb'), c = cur();
  const J = Q.type === 'r' ? judgeR(inp, c) : judgeW(inp, Q, c);
  if (J.bad) { fb.innerHTML = `<div class="msg no">${J.bad}</div>`; return; }
  if (document.activeElement) document.activeElement.blur(); // 收起手機鍵盤，避免下一個按鈕要按兩次
  busy = true; document.getElementById('go').disabled = true;
  const firstTry = !tried; tried = true;
  if (!TEACH) { st.tries++; if (J.ok) st.ok++; else { const k = J.code || 'other'; st.err[k] = (st.err[k] || 0) + 1; } save(); }
  T.animate(document.querySelector('#board svg'), J, Q, () => after(J, firstTry));
}
function after(J, firstTry) {
  const fb = document.getElementById('fb');
  if (J.ok) {
    st.built++;
    if (Q.type === 'boss' && Q.step < 2) {
      fb.innerHTML = `<div class="msg ok">${T.okWord} ${J.msg}</div><button class="go" id="next">下一朵 →</button>`;
      document.getElementById('next').onclick = () => { Q.kept.push(J.ans); Q.step++; tried = false; busy = false; inp = initInp(); draw(); toTop(); };
      return;
    }
    if (firstTry) stars[lv]++;
    const last = round + 1 >= LEVELS[lv].rounds;
    if (Q.type === 'boss') { Q.kept.push(J.ans); T.finale(document.querySelector('#board svg'), Q); }
    fb.innerHTML = `<div class="msg ok">${Q.type === 'boss' ? T.bossWord : T.okWord} ${J.msg}</div><button class="go" id="next">${last ? '完成這一關 ✓' : '下一題 →'}</button>`;
    const nxb = document.getElementById('next'); nxb.onclick = () => { if (last) { if (TEACH) { lv = (lv + 1) % NL; start(lv); return; } if (!st.done[lv]) justDone = lv; st.done[lv] = 1; if (stars[lv] >= LEVELS[lv].rounds) st.full[lv] = 1; st.cur = Math.min(lv + 1, NL - 1); save(); home(); } else { round++; next(); } };
  } else {
    fb.innerHTML = `<div class="msg no">${T.failWord[J.kind] || ''}${J.msg}</div><button class="go alt" id="ag">修改後再試一次</button>`;
    document.getElementById('ag').onclick = () => { busy = false; draw(); toTop(); };
  }
}
/* ---------- 動畫工具 ---------- */
const NS = 'http://www.w3.org/2000/svg';
function tween(ms, step, cb) { const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(f); else cb && cb(); })(t0); }
/* ---------- 啟動 ---------- */
function boot() {
  if (TEACH) { document.body.classList.add('teach'); start(0); return; }
  if (DEMO) { loadLocal(); home(); return; }
  app.innerHTML = '<p class="proto" style="text-align:center;margin-top:30vh">連線中…</p>';
  firebase.initializeApp(firebaseConfig);
  let uid = null;
  firebase.auth().onAuthStateChanged(async u => {
    if (!u) { firebase.auth().signInAnonymously().catch(e => app.innerHTML = `<p class="msg no">連線失敗，請重新整理（${esc(e.code)}）</p>`); return; }
    if (uid) return; uid = u.uid;
    const ref = firebase.database().ref(DBPATH + uid);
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
/* ===== 根號：根號上方的橫線完整蓋住根號內的式子（12/30）=====
   遊戲畫面（題目、回饋、教學、坐標圖）中的「√…」自動改寫：
   √(式子) → 橫線蓋住整個式子（括號拿掉）；√18、√a → 橫線蓋住數字或文字 */
(function(){
  if(typeof document==='undefined'||typeof MutationObserver==='undefined'||!document.createElement)return;
  const st=document.createElement('style');
  st.textContent='.rt{white-space:nowrap}.rt>.rs{margin-right:-.04em}.rt>.rc{display:inline-block;border-top:.075em solid currentColor;line-height:1.05;padding:.08em .06em 0 .04em;margin-top:.02em}';
  document.head.appendChild(st);
  // 把一段文字切成 [文字, {rad:被開方式}] 片段
  function split(s){const out=[];let i=0,buf='';
    while(i<s.length){const c=s[i];
      if(c!=='√'){buf+=c;i++;continue;}
      let j=i+1,inner=null;
      if(s[j]==='('){let d=0,k=j;for(;k<s.length;k++){if(s[k]==='(')d++;else if(s[k]===')'){d--;if(!d)break;}}
        if(k<s.length){inner=s.slice(j+1,k);j=k+1;}}
      else{const m=s.slice(j).match(/^[0-9A-Za-z.²]+/);if(m){inner=m[0];j+=m[0].length;}}
      if(inner===null){buf+=c;i++;continue;}
      if(buf)out.push(buf);buf='';out.push({rad:inner});i=j;}
    if(buf)out.push(buf);return out;}
  const SVGNS='http://www.w3.org/2000/svg';
  function fix(node){
    if(node.nodeType===3){
      const t=node.nodeValue;if(t.indexOf('√')<0)return;const p=node.parentNode;if(!p||p.closest&&p.closest('.rt,textarea,script,style'))return;
      const parts=split(t);if(!parts.some(x=>typeof x!=='string'))return;
      const inSvg=p.namespaceURI===SVGNS;const frag=document.createDocumentFragment();
      parts.forEach(x=>{if(typeof x==='string'){frag.appendChild(document.createTextNode(x));return;}
        if(inSvg){const a=document.createElementNS(SVGNS,'tspan');a.textContent='√';const b=document.createElementNS(SVGNS,'tspan');b.setAttribute('text-decoration','overline');b.textContent=x.rad;frag.appendChild(a);frag.appendChild(b);return;}
        const w=document.createElement('span');w.className='rt';const a=document.createElement('span');a.className='rs';a.textContent='√';const b=document.createElement('span');b.className='rc';b.textContent=x.rad;w.appendChild(a);w.appendChild(b);frag.appendChild(w);});
      p.replaceChild(frag,node);return;}
    if(node.nodeType===1){if(node.matches&&node.matches('.rt,textarea,script,style'))return;
      const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const list=[];while(w.nextNode())if(w.currentNode.nodeValue.indexOf('√')>=0)list.push(w.currentNode);list.forEach(fix);}}
  const start=()=>{fix(document.body);new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(fix);})).observe(document.body,{childList:true,subtree:true,characterData:true});};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
