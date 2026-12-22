/* 모자이크
   기기 한 대 = 스케치북 한 권. 기기를 손으로 넘기며 그리므로
   그림은 기기에만 저장하고, 방 연결은 입장·순서·시작·점수에만 씁니다. */
{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), { esc } = BG;
const W = 4000, H = 3000;                       // 스케치북 안쪽 좌표
const LAYOUTS = {                               // [칸, 줄]
  rows: [1, 6], cols: [6, 1], grid: [3, 2],
};
const pieceRect = (type, i) => { const [c, r] = LAYOUTS[type]; return [(i % c) * W / c, Math.floor(i / c) * H / r, W / c, H / r]; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const SAVE = 'bg.mosaic', MAXP = 12;
let me = BG.load('bg.mosaic.me', null) || { id: BG.rid(6), name: '' };
BG.save('bg.mosaic.me', me);
let S = null;      // {code, host, room, book, bags, at}
let net = null, beat = null, tick = null, links = 0, joinFail = null, sent = 0;
const persist = () => { if (S) { S.at = Date.now(); if (!BG.save(SAVE, S)) S.nosave = true; } else BG.save(SAVE, null); };

/* ---------- 규칙 ---------- */
const plan = (order, cfg) => {                  // 그리는 사람 수, 차례 수
  const drawers = Math.min(6, order.length - 1);
  return { drawers, turns: cfg.fill ? 6 : drawers };
};
const holder = (order, cfg, owner, turn) => {   // turn번째에 이 스케치북을 든 사람
  const { drawers, turns } = plan(order, cfg), b = order.findIndex(p => p.id === owner);
  return order[(b + (turn >= turns ? drawers : turn % drawers)) % order.length];
};
function draw(bagName, src, avoid) {            // 주머니에서 뽑기: 다 쓸 때까지 같은 것이 다시 안 나옴
  let bag = S.bags[bagName] || [];
  bag = bag.filter(x => src.includes(x));
  if (!bag.length) bag = shuffle(src);
  let i = bag.findIndex(x => !avoid.includes(x)); if (i < 0) i = 0;
  const v = bag.splice(i, 1)[0]; S.bags[bagName] = bag; return v;
}
function startRound() {
  const r = S.room, used = [];
  r.round++; r.phase = 'play'; r.results = {}; r.order = r.players.map(p => ({ ...p })); r.deal = {};
  const words = S.practice === 'friends' ? Object.keys(SAMPLES) : WORDS;
  for (const p of S.practice === 'all' ? r.order.slice(0, 1) : r.order) {
    const w = draw('w', words, used); used.push(w);
    r.deal[p.id] = { w, type: draw('l', Object.keys(LAYOUTS), []), pieces: shuffle([0, 1, 2, 3, 4, 5]) };
  }
  changed();
}

/* ---------- 방 ---------- */
const newCode = () => {                         // 헷갈리는 0·O·1·I는 뺌
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789', all = A + N;
  let c; do c = Array.from(crypto.getRandomValues(new Uint32Array(6)), n => all[n % all.length]).join('');
  while (!/[A-Z]/.test(c) || !/\d/.test(c)); return c;
};
const changed = () => { S.room.v++; sync(); persist(); push(); render(); };
const push = () => { if (S?.host && net) { sent = Date.now(); net.send({ t: 'state', room: S.room }); } };
const myResult = () => S.book?.stage === 'done' ? { round: S.book.round, ok: S.book.ok } : null;
const hello = () => net?.send({ t: 'hi', id: me.id, name: me.name, v: S.room?.v || 0, res: myResult() });

function takeResult(id, res) {
  const r = S.room;
  if (!res || r.phase !== 'play' || res.round !== r.round || !r.deal[id] || r.results[id]) return false;
  r.results[id] = { ok: !!res.ok }; if (res.ok) r.score++; return true;
}
function onMsg(m) {
  if (!S) return;
  if (S.host) {
    const r = S.room;
    if (m.t === 'bye') { if (r.players.some(p => p.id === m.id)) { r.players = r.players.filter(p => p.id !== m.id); changed(); } return; }
    if (m.t !== 'hi' || typeof m.id !== 'string') return;
    let ch = false;
    if (!r.players.some(p => p.id === m.id) && !r.out.includes(m.id) && r.players.length < MAXP) {
      const base = String(m.name || '친구').slice(0, 8); let name = base, n = 2;
      while (r.players.some(p => p.name === name)) name = base + n++;
      r.players.push({ id: m.id, name }); ch = true;
    }
    if (takeResult(m.id, m.res)) ch = true;
    if (ch) changed(); else if (m.v !== r.v && Date.now() - sent > 700) push();
  } else if (m.t === 'state' && m.room?.code === S.code) {
    if (S.room && m.room.v <= S.room.v) return;
    S.room = m.room; clearTimeout(joinFail);
    if (S.room.out.includes(me.id)) return leave('방장이 방에서 내보냈어요.');
    if (!S.room.players.some(p => p.id === me.id)) { if (S.room.players.length >= MAXP) return leave('방이 가득 찼어요.'); }
    sync(); persist(); render();
  } else if (m.t === 'end') leave('방장이 방을 닫았어요.');
}
function sync() {                               // 새 라운드가 오면 새 스케치북을 폄
  const r = S.room;
  if (r.phase === 'play' && r.deal[me.id] && S.book?.round !== r.round)
    S.practice === 'friends' ? friendBooks(r) : S.book = newBook(r, me.id);
}
const newBook = (r, owner) => ({ owner, round: r.round, turn: 0, stage: 'count', endAt: Date.now() + 3000, ink: {}, deal: r.deal[owner], order: r.order, cfg: r.cfg });

/* ---------- 연습 모드 (혼자, 인터넷 연결 없이) ----------
   friends: 나는 한 자리에 앉고 나머지는 가상 친구. 스케치북이 실제처럼 돌아옴
   all:     스케치북 한 권을 들고 모든 사람 역할을 차례로 해 봄 */
const FRIENDS = ['지우', '하준', '서연', '도윤', '수아', '민재'];
const heldBy = (order, cfg, turn) => order.find(p => holder(order, cfg, p.id, turn).id === me.id).id;
function friendBooks(r) {
  const { turns } = plan(r.order, r.cfg); S.books = {};
  for (const p of r.order) {
    const b = S.books[p.id] = newBook(r, p.id);
    for (let t = 0; t < turns; t++) if (holder(r.order, r.cfg, p.id, t).id !== me.id) b.ink[b.deal.pieces[t]] = '@';   // '@' = 가상 친구가 그린 칸
  }
  S.book = S.books[heldBy(r.order, r.cfg, 0)];
}
function swapBook() {                           // 내 것은 넘기고, 이번 차례에 내게 오는 것을 받음
  const o = S.book; S.books[o.owner] = o;
  S.book = S.books[heldBy(o.order, o.cfg, o.turn)]; S.book.turn = o.turn;
}
function practice() {
  const o = BG.load('bg.mosaic.practice', {});
  S = { code: '', host: true, practice: o.mode || 'friends', bags: {}, book: null, room: { code: '', v: 1, phase: 'lobby', round: 0, score: 0, players: [], out: [], order: [], deal: {}, results: {}, cfg: { sec: o.sec || 30, fill: !!o.fill } } };
  crew(o.n || 4); persist(); status(0); render();
}
const crew = n => { const nm = me.name || '나'; S.room.players = [{ id: me.id, name: nm }, ...FRIENDS.filter(f => f !== nm).slice(0, n - 1).map((name, i) => ({ id: 'bot' + i, name }))]; };
function practiceSetup() {
  const r = S.room, n = r.players.length, { drawers, turns } = plan(r.players, r.cfg);
  const seg = (k, list, now) => `<div class="seg">${list.map(([v, t]) => `<button data-p="${k}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="box"><div><h2>혼자 연습하기</h2><p class="mute">방을 만들지 않고 이 기기 하나로 해 봐요.</p></div>
    <div><b>연습 방식</b>${seg('mode', [['friends', '가상 친구와'], ['all', '모든 사람 역할']], S.practice)}
    <p style="margin-top:8px">${S.practice === 'friends' ? '나는 한 사람만 맡고, 나머지 칸은 가상 친구가 그려요. 스케치북을 넘겨받으며 그리고 마지막에 비밀코드를 맞혀요.' : '스케치북 한 권을 들고 그리는 사람부터 맞히는 사람까지 혼자 다 해 봐요. 진짜 게임과 화면 순서가 똑같아요.'}</p></div>
    <div><b>인원 (나 포함)</b>${seg('n', [3, 4, 5, 6, 7].map(x => [x, x + '명']), n)}</div>
    <div><b>한 차례 시간</b>${seg('sec', [20, 30, 45, 60].map(x => [x, x + '초']), r.cfg.sec)}</div>
    ${drawers < 6 ? `<div><b>사람이 모자라 남는 칸</b>${seg('fill', [[0, '비워 두기'], [1, '돌아가며 더 그리기']], +r.cfg.fill)}</div>` : ''}
    <p>스케치북마다 ${drawers}명이 ${turns}칸을 그리고, 그다음 사람이 맞혀요.</p>
    <button class="btn go wide" id="go">연습 시작</button><button class="txt" id="out">연습 끝내기</button></div>`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const k = b.dataset.p, v = b.dataset.v;
    if (k === 'mode') S.practice = v; else if (k === 'n') crew(+v); else if (k === 'sec') r.cfg.sec = +v; else r.cfg.fill = v === '1';
    BG.save('bg.mosaic.practice', { mode: S.practice, n: r.players.length, sec: r.cfg.sec, fill: r.cfg.fill }); persist(); render();
  });
  $('#go').onclick = startRound; $('#out').onclick = () => leave();
}
const tip = t => S.practice ? `<p class="tip"><b>연습 도움말</b> ${t}</p>` : '';
async function connect() {
  const code = S.code; net?.close(); net = null; status(0);
  const n = await openNet(code, onMsg, k => { status(k); if (k) S?.host ? push() : hello(); });
  if (S?.code !== code) return n.close();
  net = n; clearInterval(beat);
  beat = setInterval(() => { if (S && !S.host) hello(); }, 3000);
}
const status = n => { links = n; $('#net').textContent = S?.practice ? '연습 모드' : S ? (n ? '연결됨' : '연결 중…') : ''; };
function leave(msg) {
  net?.close(); net = null; clearInterval(beat); clearInterval(tick); clearTimeout(joinFail);
  S = null; persist(); status(0); if (location.hash) history.replaceState(history.state, '', location.pathname);
  menu(msg);
}
async function askLeave() {
  if (S.practice) { if (await BG.confirm('연습을 끝낼까요?', '연습 점수와 그림이 사라져요.', '끝내기')) leave(); return; }
  if (!await BG.confirm('방에서 나갈까요?', S.host ? '방장이 나가면 방이 닫히고 점수가 사라져요.' : '이 기기의 그림이 사라져요.', '나가기')) return;
  await net?.send(S.host ? { t: 'end' } : { t: 'bye', id: me.id }); leave();
}
const setName = n => { me.name = n.trim().slice(0, 8); BG.save('bg.mosaic.me', me); return me.name; };
function create() {
  const code = newCode();
  S = { code, host: true, bags: {}, book: null, room: { code, v: 1, phase: 'lobby', round: 0, score: 0, players: [{ ...me }], out: [], order: [], deal: {}, results: {}, cfg: { sec: 30, fill: false } } };
  persist(); connect(); render();
}
function join(code) {
  S = { code, host: false, bags: {}, book: null, room: null }; connect(); render();
  joinFail = setTimeout(() => S && !S.room && leave(links ? '방을 찾지 못했어요. 코드가 맞는지, 방장 화면이 켜져 있는지 확인하세요.' : '인터넷에 연결하지 못했어요. 와이파이를 확인하거나 다른 네트워크에서 해 보세요.'), 15000);
}

/* ---------- 화면: 처음, 대기실 ---------- */
const cleanCode = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
function menu(msg = '') {
  const pre = cleanCode(decodeURIComponent(location.hash.slice(1)));
  app.innerHTML = `<form class="box" id="f"><h2>${pre ? '방에 들어가기' : '스케치북을 돌려 그려요'}</h2>
    <p class="err" role="alert">${esc(msg)}</p>
    <label class="f" style="margin:0">이름<input class="in" id="name" maxlength="8" autocomplete="off" value="${esc(me.name)}"></label>
    ${pre ? '' : '<button type="button" class="btn go wide" id="mk">방 만들기</button>'}
    ${pre ? '' : '<button type="button" class="btn sub wide" id="solo">혼자 연습하기</button>'}
    <label class="f" style="margin:0">방 코드<input class="in jua" id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="6자리" style="letter-spacing:.15em;font-size:26px" value="${esc(pre)}"></label>
    <button class="btn wide">코드로 들어가기</button>
    ${pre ? '' : '<p class="mute">방장 화면의 QR을 기기 카메라로 비추면 코드가 자동으로 들어가요.</p>'}</form>`;
  const err = t => $('.err').textContent = t, named = () => setName($('#name').value) || (err('이름을 먼저 써 주세요.'), $('#name').focus(), '');
  $('#code').oninput = e => { if (!e.isComposing) e.target.value = cleanCode(e.target.value); };
  if ($('#solo')) $('#solo').onclick = () => { setName($('#name').value); practice(); };
  if ($('#mk')) $('#mk').onclick = () => named() && create();
  $('#f').onsubmit = e => { e.preventDefault(); if (!named()) return; const c = cleanCode($('#code').value); c.length === 6 ? join(c) : err('방 코드 6자리를 써 주세요.'); };
}
function lobby() {
  const r = S.room, n = r.players.length, host = S.host, top = app.scrollTop;
  let qr = '';
  if (host) { const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0] + '#' + r.code); q.make(); qr = q.createSvgTag({ scalable: true, margin: 0 }); }
  const { drawers, turns } = plan(r.players, r.cfg);
  app.innerHTML = `<div class="box">
    <div class="invite">${host ? `<div class="qr">${qr}</div>` : ''}<div><p>방 코드</p><p class="codeview">${esc(r.code)}</p><p class="mute">${host ? 'QR을 카메라로 비추거나 코드를 입력하면 들어와요.' : '방장이 순서를 정하고 시작할 때까지 기다려요.'}</p></div></div>
    <div><h3 style="font-size:23px;margin-bottom:8px">순서 (${n}명)</h3><ol class="list">${r.players.map((p, i) => `<li><span class="n">${i + 1}</span><b>${esc(p.name)}${p.id === me.id ? ' (나)' : ''}</b>${host ? `<button class="ic" data-m="${i},-1" aria-label="${esc(p.name)} 위로" ${i ? '' : 'disabled'}>▲</button><button class="ic" data-m="${i},1" aria-label="${esc(p.name)} 아래로" ${i < n - 1 ? '' : 'disabled'}>▼</button>${p.id !== me.id ? `<button class="ic" data-k="${i}" aria-label="${esc(p.name)} 내보내기">✕</button>` : ''}` : ''}</li>`).join('')}</ol>
    <p class="mute" style="margin-top:8px">스케치북은 1번 → 2번 → … 순서로 넘기고, 마지막 사람은 1번에게 넘겨요.</p></div>
    ${host ? `<div><b>한 차례 시간</b><div class="seg">${[20, 30, 45, 60].map(s => `<button data-s="${s}" aria-pressed="${r.cfg.sec === s}">${s}초</button>`).join('')}</div></div>
    ${drawers < 6 ? `<div><b>사람이 모자라 남는 칸</b><div class="seg"><button data-f="0" aria-pressed="${!r.cfg.fill}">비워 두기</button><button data-f="1" aria-pressed="${r.cfg.fill}">돌아가며 더 그리기</button></div></div>` : ''}
    <p>${n < 2 ? '두 명 이상 모이면 시작할 수 있어요.' : `스케치북마다 ${drawers}명이 ${turns}칸을 그리고, 그다음 사람이 맞혀요.`}</p>
    <button class="btn go wide" id="go" ${n < 2 ? 'disabled' : ''}>게임 시작</button>` : ''}
    ${r.round ? `<p>지금까지 팀 점수 <b>${r.score}점</b>${host ? ' <button class="txt" id="zero">0점으로</button>' : ''}</p>` : ''}
    <button class="txt" id="out">방 나가기</button></div>`;
  app.scrollTop = top;
  $('#out').onclick = askLeave;
  if (!host) return;
  $('#go').onclick = startRound;
  if ($('#zero')) $('#zero').onclick = () => { r.score = 0; changed(); };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.m.split(',').map(Number); [r.players[i], r.players[i + d]] = [r.players[i + d], r.players[i]]; changed(); });
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { r.out.push(r.players.splice(+b.dataset.k, 1)[0].id); changed(); });
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { r.cfg.sec = +b.dataset.s; changed(); });
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { r.cfg.fill = b.dataset.f === '1'; changed(); });
}

/* ---------- 그림 ---------- */
function paint(cv, book, view, only) {          // only가 있으면 그 칸만 열고 나머지는 덮음
  const x = cv.getContext('2d'), k = cv.width / view[2], { type } = book.deal;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#143a80'; x.fillRect(0, 0, cv.width, cv.height);
  x.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k); x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    const [a, b, w, h] = pieceRect(type, i);
    if (only != null && i !== only) {
      x.fillStyle = '#1f56b3'; x.fillRect(a, b, w, h);
      x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.strokeStyle = '#3f74c9'; x.lineWidth = 12; x.beginPath();
      for (let g = 0; g <= W; g += 166.7) { x.moveTo(g, 0); x.lineTo(g, H); x.moveTo(0, g); x.lineTo(W, g); }
      x.stroke(); x.restore(); continue;
    }
    x.fillStyle = '#fff'; x.fillRect(a, b, w, h);
    x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    for (const s of book.ink[i] === '@' ? SAMPLES[book.deal.w] || [] : book.ink[i] || []) stroke(x, s, 0);
    x.restore();
  }
  x.strokeStyle = '#9db7de'; x.lineWidth = Math.max(10, 1.5 / k);
  for (let i = 0; i < 6; i++) if (only == null || i === only) x.strokeRect(...pieceRect(type, i));
}
function stroke(x, s, from) {
  const p = s.p; x.strokeStyle = x.fillStyle = s.e ? '#fff' : '#16233d'; x.lineWidth = s.w;
  if (p.length === 2) { x.beginPath(); x.arc(p[0], p[1], s.w / 2, 0, 7); x.fill(); return; }
  x.beginPath(); x.moveTo(p[Math.max(0, from)], p[Math.max(0, from) + 1]);
  for (let i = Math.max(0, from) + 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
  x.stroke();
}
const mini = (type, i) => { const [a, b, w, h] = pieceRect(type, i); return `<svg class="mini" viewBox="-60 -60 4120 3120" role="img" aria-label="전체에서 내 칸 위치"><path fill="#1f56b3" d="M-60-60h4120v3120H-60z"/><rect x="${a}" y="${b}" width="${w}" height="${h}" fill="#fff"/></svg>`; };
let audio;
function beep(f, d = .15) {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.15, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch { }
}

/* ---------- 화면: 차례 ---------- */
let ro = null;
function drawScreen() {
  const b = S.book, piece = b.deal.pieces[b.turn], who = holder(b.order, b.cfg, b.owner, b.turn), ink = b.ink[piece] ||= [];
  const total = plan(b.order, b.cfg).turns;
  app.innerHTML = `<div class="play"><div class="info"><div class="secret">비밀코드 (${esc(who.name)}, ${b.turn + 1}/${total})<strong>${esc(b.deal.w)}</strong></div>${mini(b.deal.type, piece)}<div class="sec" role="timer"></div><div class="tbar"><i></i></div></div>
    <div class="stage"><canvas id="cv" aria-label="그림 그리는 칸"></canvas></div>
    <div class="tools"><button data-t="thin">가는 펜</button><button data-t="bold">굵은 펜</button><button data-t="era">지우개</button><button id="undo">되돌리기</button><button class="end" id="end">다 그렸어요</button></div></div>`;
  const cv = $('#cv'), stage = $('.stage'), PENS = { thin: [45, 0], bold: [110, 0], era: [230, 1] };
  let tool = 'thin', view = [0, 0, W, H], cur = null, pid = null;
  const fit = () => {
    const aw = stage.clientWidth - 14, ah = stage.clientHeight - 14; if (aw < 20 || ah < 20) return;
    const r = pieceRect(b.deal.type, piece), whole = Math.min(aw / W, ah / H), pad = 90;
    const big = Math.min(aw / (r[2] + pad * 2), ah / (r[3] + pad * 2));
    // 칸이 손가락으로 그리기에 너무 작으면 내 칸만 크게 보여 줌
    const zoom = Math.min(r[2], r[3]) * whole < 130 && big > whole * 1.25, k = zoom ? big : whole;
    view = zoom ? [r[0] - pad, r[1] - pad, r[2] + pad * 2, r[3] + pad * 2] : [0, 0, W, H];
    const d = Math.min(3, devicePixelRatio || 1);
    cv.style.width = view[2] * k + 'px'; cv.style.height = view[3] * k + 'px'; cv.width = Math.round(view[2] * k * d); cv.height = Math.round(view[3] * k * d);
    paint(cv, b, view, piece);
  };
  ro?.disconnect(); ro = new ResizeObserver(fit); ro.observe(stage); fit();
  const setTool = t => { tool = t; app.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === t)); };
  app.querySelectorAll('[data-t]').forEach(x => x.onclick = () => setTool(x.dataset.t)); setTool('thin');
  const pt = e => { const q = cv.getBoundingClientRect(); return [Math.round(view[0] + (e.clientX - q.left) / q.width * view[2]), Math.round(view[1] + (e.clientY - q.top) / q.height * view[3])]; };
  const live = from => { const x = cv.getContext('2d'); x.save(); x.beginPath(); x.rect(...pieceRect(b.deal.type, piece)); x.clip(); stroke(x, cur, from); x.restore(); };
  cv.onpointerdown = e => { if (pid !== null || e.button) return; e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { } const [w, er] = PENS[tool]; cur = { w, e: er, p: pt(e) }; ink.push(cur); live(0); };
  cv.onpointermove = e => {
    if (e.pointerId !== pid) return; const from = cur.p.length - 2, L = e.getCoalescedEvents?.();
    for (const c of L?.length ? L : [e]) { const [a, c2] = pt(c), n = cur.p.length; if (Math.hypot(a - cur.p[n - 2], c2 - cur.p[n - 1]) > 8) cur.p.push(a, c2); }
    if (cur.p.length - 2 > from) live(from);
  };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== pid) return; pid = null; cur = null; paint(cv, b, view, piece); persist(); };
  $('#undo').onclick = () => { ink.pop(); paint(cv, b, view, piece); persist(); };
  $('#end').onclick = endTurn;
  let last = 99;
  const run = () => {
    const left = Math.max(0, b.endAt - Date.now()), s = Math.ceil(left / 1000);
    if (!$('.sec')) return;
    $('.sec').textContent = s; $('.sec').classList.toggle('hot', s <= 5); $('.tbar i').style.width = left / b.cfg.sec / 10 + '%';
    if (s <= 3 && s > 0 && s !== last) beep(660); last = s;
    if (!left) endTurn();
  };
  clearInterval(tick); tick = setInterval(run, 100); run();
}
function endTurn() { clearInterval(tick); beep(330, .5); const b = S.book; b.turn++; b.stage = 'pass'; persist(); render(); }
function beginTurn() { const b = S.book; b.stage = 'draw'; b.endAt = Date.now() + b.cfg.sec * 1000; persist(); render(); }
const tabs = (b, total) => `<div class="tabs" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < b.turn ? 'ok' : i === b.turn ? 'now' : ''}">${i + 1}</i>`).join('')}</div>`;

function countScreen() {
  const b = S.book, first = holder(b.order, b.cfg, b.owner, 0);
  app.innerHTML = `<div class="pass"><div class="box"><h2>${esc(first.name)} 님,<br>첫 칸을 그려요</h2><div class="cnt"></div><p>비밀코드는 소리 내어 읽지 마세요.</p>${tip('비밀코드를 보고 열린 칸에 들어갈 부분만 그려요. 실제로는 모두가 동시에 자기 스케치북을 그려요.')}</div></div>`;
  const run = () => { const s = Math.ceil((b.endAt - Date.now()) / 1000); if (s <= 0) { clearInterval(tick); beginTurn(); } else if ($('.cnt')) $('.cnt').textContent = s; };
  clearInterval(tick); tick = setInterval(run, 100); run();
}
function passScreen() {
  const b = S.book, { turns } = plan(b.order, b.cfg), fin = b.turn >= turns;
  const next = holder(b.order, b.cfg, b.owner, b.turn), prev = holder(b.order, b.cfg, b.owner, b.turn - 1), same = next.id === prev.id;
  const fr = S.practice === 'friends', from = fr && b.order.find(p => p.id === heldBy(b.order, b.cfg, b.turn)).name;
  const head = same ? `${esc(next.name)} 님이<br>이어서 그려요` : fr ? `${esc(from)} 님의<br>스케치북을 받았어요` : `${esc(next.name)} 님에게<br>넘겨주세요`;
  const help = fr ? (same ? '그릴 사람이 나뿐이라 이어서 그려요.' : `내가 그리던 스케치북은 ${esc(next.name)} 님에게 갔어요. ` + (fin ? '이 스케치북은 내가 한 번도 못 본 거예요. 비밀코드를 맞혀 보세요.' : '앞사람이 그린 칸은 가려져 있어요.'))
    : `지금부터 ${esc(next.name)} 님 역할이에요. ` + (fin ? '실제로 맞히는 사람은 비밀코드를 모르는 상태예요.' : '앞에서 그린 칸은 가려져서 보이지 않아요.');
  app.innerHTML = `<div class="pass"><div class="box">${tabs(b, turns)}<h2>${head}</h2>
    <p>${fin ? '이제 그림을 모두 모아 비밀코드를 맞힐 차례예요.' : '받은 사람이 버튼을 누르면 바로 시간이 흘러요.'}</p>
    <button class="btn go" id="nx" disabled style="font-size:26px;min-height:72px;padding:12px 34px">${fin ? '그림 확인하기' : '다음 그리기'}</button>${tip(help)}<button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button></div></div>`;
  setTimeout(() => { if ($('#nx')) $('#nx').disabled = false; }, 1200);   // 그리던 손이 실수로 누르는 것 방지
  $('#nx').onclick = () => { if (fr) swapBook(); if (fin) { S.book.stage = 'view'; persist(); render(); } else beginTurn(); };
  $('#out').onclick = askLeave;
}
const picture = () => { const cv = $('.pic canvas'); cv.width = 1200; cv.height = 900; paint(cv, S.book, [0, 0, W, H], null); };
function viewScreen() {
  const b = S.book, who = holder(b.order, b.cfg, b.owner, b.turn);
  app.innerHTML = `<form class="box" style="width:min(760px,100%);gap:14px"><div class="pic"><canvas role="img" aria-label="함께 그린 그림"></canvas></div>
    <label class="f" style="margin:0">${esc(who.name)} 님, 무엇을 그린 걸까요?<input class="in" id="ans" autocomplete="off" maxlength="20" placeholder="비밀코드"></label>
    <p class="err" role="alert" style="min-height:0"></p><button class="btn go wide">정답 확인</button><p class="mute">기회는 한 번이에요. 맞히면 팀 점수 +1점!</p></form>`;
  picture();
  const norm = s => s.normalize('NFC').replace(/\s/g, '').toLowerCase();
  $('form').onsubmit = e => {
    e.preventDefault(); const g = $('#ans').value; if (!norm(g)) return $('.err').textContent = '답을 써 주세요.';
    b.guess = g.trim(); b.ok = norm(g) === norm(b.deal.w); b.stage = 'done'; beep(b.ok ? 880 : 220, .5);
    if (S.host) { takeResult(me.id, myResult()); changed(); } else { persist(); hello(); render(); }
  };
}
function doneScreen() {
  const b = S.book, r = S.room, cur = r.round === b.round, done = Object.keys(r.results).length, all = r.order.length, top = app.scrollTop;
  const mine = S.practice === 'friends' ? Object.values(S.books).filter(x => x.owner !== b.owner && Object.values(x.ink).some(i => i !== '@')) : [];
  const owner = b.order.find(p => p.id === b.owner), left = S.practice ? [] : r.order.filter(p => !r.results[p.id]);
  app.innerHTML = `<div class="box" style="width:min(760px,100%);gap:14px"><h2 style="color:${b.ok ? 'var(--blue)' : 'var(--coral)'}">${b.ok ? '정답! +1점' : '아쉬워요'}</h2>
    <p style="font-size:19px">비밀코드는 <b>${esc(b.deal.w)}</b>${b.ok ? '' : `, 적은 답은 <b>${esc(b.guess)}</b>`}</p>
    <div class="pic"><canvas role="img" aria-label="함께 그린 그림"></canvas></div>
    <div class="row" style="align-items:center"><div><p>${S.practice ? '연습 점수' : '팀 점수'}</p><p class="score">${r.score}점</p></div><div><p>${r.round}라운드</p>${S.practice ? '' : `<p>스케치북 ${all}권 중 ${done}권 확인</p>`}${left.length ? `<p class="mute">남은 스케치북: ${left.map(p => esc(p.name)).join(', ')}</p>` : ''}</div></div>
    ${S.practice ? tip(S.practice === 'friends' ? '실제로는 다른 사람들도 동시에 맞히고, 맞힌 수만큼 팀 점수가 올라가요.' : '실제로는 이 기기를 주인에게 돌려주고 다음 라운드를 시작해요.') : `<p><b>${esc(owner.name)}</b> 님에게 이 기기를 돌려주세요.</p>`}
    ${mine.length ? `<h3 style="font-size:23px">내가 그린 칸이 들어간 스케치북</h3><div class="gal">${mine.map(x => `<figure><canvas data-o="${x.owner}" width="600" height="450"></canvas><figcaption>${esc(x.deal.w)}</figcaption></figure>`).join('')}</div>` : ''}
    ${S.host ? `<button class="btn go wide" id="nr">${S.practice ? '한 번 더 연습' : left.length ? '기다리지 않고 다음 라운드' : '다음 라운드'}</button><button class="btn sub wide" id="lb">${S.practice ? '연습 설정 바꾸기' : '대기실로 (순서 바꾸기)'}</button>` : `<p class="mute">${cur ? '방장이 다음 라운드를 시작하면 자동으로 넘어가요.' : ''}</p>`}
    <button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button></div>`;
  app.querySelectorAll('[data-o]').forEach(c => paint(c, S.books[c.dataset.o], [0, 0, W, H], null));
  picture(); app.scrollTop = top; $('#out').onclick = askLeave;
  if (!S.host) return;
  const sure = async () => S.practice || !Object.keys(r.results).length || r.order.every(p => r.results[p.id]) || await BG.confirm('아직 끝나지 않은 스케치북이 있어요', '지금 넘어가면 그 스케치북은 점수를 받지 못해요.', '넘어가기');
  $('#nr').onclick = async () => { if (await sure()) startRound(); };
  $('#lb').onclick = async () => { if (await sure()) { r.phase = 'lobby'; changed(); } };
}

let shown = '';
function render() {
  if (!S) return menu();
  if (!S.room) { app.innerHTML = `<div class="box"><h2>방을 찾는 중…</h2><p class="codeview">${esc(S.code)}</p><button class="txt" id="out">취소</button></div>`; $('#out').onclick = () => leave(); shown = ''; return; }
  const b = S.book, r = S.room;
  if (r.phase === 'lobby') { clearInterval(tick); shown = ''; return S.practice ? practiceSetup() : lobby(); }
  if (!r.deal[me.id]) { shown = ''; app.innerHTML = `<div class="box"><h2>게임이 진행 중이에요</h2><p>다음 라운드부터 함께해요. 이 화면을 켜 두세요.</p><button class="txt" id="out">방 나가기</button></div>`; $('#out').onclick = askLeave; return; }
  // 다른 기기 소식이 와도 그리던 화면은 다시 그리지 않음
  const key = [b.round, b.turn, b.stage].join(); if (b.stage !== 'done' && key === shown) return;
  shown = key; ro?.disconnect(); clearInterval(tick);
  ({ count: countScreen, draw: drawScreen, pass: passScreen, view: viewScreen, done: doneScreen })[b.stage]();
}

/* ---------- 시작 ---------- */
BG.guardHome($('#home'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && net) S.host ? push() : hello(); });
const old = BG.load(SAVE, null), want = cleanCode(decodeURIComponent(location.hash.slice(1)));
if (old?.room && Date.now() - old.at < 6 * 3600e3 && (!want || want === old.code)) { S = old; sync(); S.practice ? status(0) : connect(); render(); }
else menu();
addEventListener('hashchange', () => { if (!S) menu(); else if (cleanCode(location.hash.slice(1)) !== S.code) location.reload(); });
}
