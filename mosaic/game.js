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

const SAVE = 'bg.mosaic.v2', MAXP = 12;
const SIM = parent !== window && /^#sim-\d$/.test(location.hash);   // 연습용 나눈 화면 속의 태블릿 한 대
const SIM_PAGE = location.href.split('#')[0];
let me = SIM ? { id: '', name: '' } : BG.load('bg.mosaic.me', null) || { id: BG.rid(6), name: '' };
if (!SIM) BG.save('bg.mosaic.me', me);
let S = null;      // {code, host, room, book, bags, at}
let net = null, beat = null, tick = null, links = 0, joinFail = null, sent = 0;
const persist = () => { if (SIM) return; if (S) { S.at = Date.now(); if (!BG.save(SAVE, S)) S.nosave = true; } else BG.save(SAVE, null); };

/* ---------- 규칙 ---------- */
/* 스케치북 한 권이 도는 길. 자리 번호는 처음 그리는 사람을 0으로 셈.
   항상 6칸을 모두 그리고, 마지막 자리(맞힐 사람)에게 도중에 오면 그리지 않고 넘김 */
const drawersOf = n => Math.min(6, n - 1);
function route(n) {
  const G = drawersOf(n), steps = [];
  for (let pos = 0, i = 0; i < 6; pos++) steps.push(pos % n === G ? { k: 'skip', seat: G } : { k: 'draw', seat: pos % n, i: i++ });
  return [...steps, { k: 'guess', seat: G }];
}
const at = (order, owner, step) => order[(order.findIndex(p => p.id === owner) + step.seat) % order.length];
const guesser = (order, owner) => at(order, owner, { seat: drawersOf(order.length) });
const stepOf = (b, d = 0) => route(b.order.length)[b.turn + d];
const holder = (b, d = 0) => at(b.order, b.owner, stepOf(b, d));   // 지금(또는 d차례 뒤) 이 스케치북을 든 사람
const share = n => { const d = drawersOf(n), a = Math.floor(6 / d); return `스케치북마다 ${d}명이 6칸을 ${6 % d ? `${a}~${a + 1}` : a}칸씩 나눠 그리고, 남은 한 사람이 맞혀요.`; };
function draw(bagName, src, avoid) {            // 주머니에서 뽑기: 다 쓸 때까지 같은 것이 다시 안 나옴
  let bag = S.bags[bagName] || [];
  bag = bag.filter(x => src.includes(x));
  if (!bag.length) bag = shuffle(src);
  let i = bag.findIndex(x => !avoid.includes(x)); if (i < 0) i = 0;
  const v = bag.splice(i, 1)[0]; S.bags[bagName] = bag; return v;
}
function startRound() {
  const r = S.room, used = [];
  r.round++; r.phase = 'play'; r.results = {}; r.vote = null; S.inks = {}; S.myVote = null; r.order = r.players.map(p => ({ ...p })); r.deal = {};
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
const changed = () => { S.room.v++; sync(); persist(); push(); render(); tend(); };
const push = () => { if (S?.host && net) { sent = Date.now(); net.send({ t: 'state', room: S.room }); } };
const bookResult = b => ({ round: b.round, ok: !!b.ok, guess: b.guess, giveup: !!b.giveup, ink: b.ok || b.giveup ? null : pack(b) });
const myResult = () => {                        // 방장이 받았다고 확인되면 더 보내지 않음
  const b = S.book, r = S.room; if (b?.stage !== 'done' || (r?.round === b.round && r.results[me.id])) return null; return bookResult(b);
};
const myVote = () => S.room?.vote && S.myVote?.key === S.room.vote.key && !(me.id in S.room.vote.b) ? S.myVote : null;
const hello = () => net?.send({ t: 'hi', id: me.id, name: me.name, v: S.room?.v || 0, res: myResult(), vote: myVote() });

function takeResult(id, res) {
  const r = S.room;
  if (!res || r.phase !== 'play' || res.round !== r.round || !r.deal[id] || r.results[id]) return false;
  const st = res.ok ? 'ok' : res.giveup ? 'no' : 'wait';                // wait = 투표로 정함
  r.results[id] = { st, guess: String(res.guess || '').slice(0, 20) };
  if (st === 'ok') award(id); if (st === 'wait') S.inks[id] = res.ink;
  return true;
}
function award(id) { const r = S.room, g = guesser(r.order, id); r.score++; (r.pts[g.id] ||= { name: g.name, n: 0 }).n++; }

/* ---------- 인정 투표 (방장 기기가 진행) ----------
   오답이 나온 정답자가 요청하면 한 권씩 열림. 정답자를 뺀 나머지가 한 표씩, 인정이 더 많아야 통과.
   그 순간 기기는 그 스케치북을 맞힌 사람이 들고 있으므로 기기 주인이 아니라 든 사람이 투표함 */
let voteT = null;
const waiting = () => Object.keys(S.room.results).filter(id => S.room.results[id].st === 'wait');
const unfinished = () => S.room.order.filter(p => S.room.deal[p.id] && !S.room.results[p.id]);
const voters = v => S.room.order.filter(p => S.room.players.some(q => q.id === p.id) && p.id !== (S.practice ? v.gid : v.id));
function tend() {                               // 다음 투표 열기, 끝난 투표 닫기
  clearTimeout(voteT); const r = S?.room; if (!S?.host || r.phase !== 'play') return;
  if (!r.vote) { if (waiting().length) openVote(); return; }
  const later = (ms, f) => { const k = r.vote.key; voteT = setTimeout(() => { if (S?.room === r && r.vote?.key === k) { f(); changed(); } }, ms); };
  if (r.vote.done) later(7000, () => r.vote = null);
  else if (S.practice === 'friends' && r.vote.gid === me.id) later(1500, botsVote);
}
function openVote() {
  const r = S.room, id = waiting()[0], d = r.deal[id], g = guesser(r.order, id);
  r.vote = { key: r.round + ':' + id, id, gid: g.id, w: d.w, type: d.type, guess: r.results[id].guess, who: g.name, owner: r.order.find(p => p.id === id).name, ink: S.inks[id] || null, b: {}, done: false };
  changed();
}
function castVote(pid, key, y) {
  const v = S.room.vote; if (!v || v.done || v.key !== key || pid in v.b || !voters(v).some(p => p.id === pid)) return false;
  v.b[pid] = y ? 1 : 0; if (voters(v).every(p => p.id in v.b)) closeVote(); return true;
}
const botsVote = () => { const v = S.room.vote; voters(v).forEach(p => castVote(p.id, v.key, botVote(v))); };
const tally = v => { const a = Object.values(v.b), y = a.filter(Boolean).length; return [y, a.length - y]; };
function closeVote() {
  const r = S.room, v = r.vote, [y, n] = tally(v); if (v.done) return; v.done = true;
  if (y > n) { r.results[v.id].st = 'vote'; award(v.id); } else r.results[v.id].st = 'no';
}
/* 그림을 작게 줄여 보내기: 10분의 1 좌표, 앞 점과의 차이만 */
function pack(b) {
  for (let tol = 20; ; tol *= 2) {
    const out = [0, 1, 2, 3, 4, 5].map(i => (b.ink[i] === '@' ? SAMPLES[b.deal.w] || [] : b.ink[i] || []).map(k => {
      const o = [k.w, k.e]; let px = 0, py = 0;
      for (let j = 0; j < k.p.length; j += 2) {
        const x = Math.round(k.p[j] / 10), y = Math.round(k.p[j + 1] / 10);
        if (j && j < k.p.length - 2 && Math.hypot(x - px, y - py) * 10 < tol) continue;
        o.push(x - px, y - py); px = x; py = y;
      }
      return o;
    }));
    if (tol > 300 || JSON.stringify(out).length < 45000) return out;
  }
}
const unpack = a => Object.fromEntries((Array.isArray(a) ? a : []).slice(0, 6).map((l, i) => [i, l.map(o => {
  const p = []; let x = 0, y = 0; for (let j = 2; j < o.length; j += 2) { x += +o[j] || 0; y += +o[j + 1] || 0; p.push(x * 10, y * 10); } return { w: +o[0] || 45, e: o[1] ? 1 : 0, p };
})]));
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
    if (m.vote && castVote(m.id, m.vote.key, m.vote.y)) ch = true;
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
const heldBy = (r, turn) => r.order.find(p => at(r.order, p.id, route(r.order.length)[turn]).id === me.id).id;
function friendBooks(r) {
  S.books = {};
  for (const p of r.order) {
    const b = S.books[p.id] = newBook(r, p.id);
    for (const t of route(r.order.length)) if (t.k === 'draw' && at(r.order, p.id, t).id !== me.id) b.ink[b.deal.pieces[t.i]] = '@';   // '@' = 가상 친구가 그린 칸
  }
  S.book = S.books[heldBy(r, 0)];
}
function swapBook() {                           // 내 것은 넘기고, 이번 차례에 내게 오는 것을 받음
  const o = S.book; S.books[o.owner] = o;
  S.book = S.books[heldBy(o, o.turn)]; S.book.turn = o.turn;
}
function practice() {
  const o = BG.load('bg.mosaic.practice', {});
  S = { code: '', host: true, practice: o.mode || 'split', bags: {}, book: null, room: { code: '', v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: [], out: [], order: [], deal: {}, results: {}, cfg: { sec: o.sec || 30 } } };
  crew(o.n || 4); persist(); status(0); render();
}
const crew = n => { const nm = me.name || '나'; S.room.players = [{ id: me.id, name: nm }, ...FRIENDS.filter(f => f !== nm).slice(0, n - 1).map((name, i) => ({ id: 'bot' + i, name }))]; };
const NEAR = { 가방: '책가방', 꿀벌: '벌', 개구리: '청개구리', 곰: '곰돌이', 사슴: '루돌프', 학교: '초등학교', 트리: '크리스마스트리' };
function botAnswers(round) {                    // 가상 친구들의 답: 한 명은 꼭 비슷한 답을 써서 투표를 보여 줌
  const L = shuffle(S.room.order.filter(p => !S.room.results[p.id]));
  L.forEach((p, i) => { const x = S.books[p.id], w = x.deal.w; x.round = round; x.guess = i ? w : NEAR[w]; x.ok = i > 0 && Math.random() < .8; x.giveup = i > 0 && !x.ok; takeResult(p.id, bookResult(x)); });
}
const botVote = v => v.guess.includes(v.w) || v.w.includes(v.guess) ? Math.random() < .9 : NEAR[v.w] === v.guess && Math.random() < .5;
function practiceSetup() {
  const r = S.room, n = r.players.length;
  const seg = (k, list, now) => `<div class="seg">${list.map(([v, t]) => `<button data-p="${k}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="box"><div><h2>혼자 연습하기</h2><p class="mute">방을 만들지 않고 이 기기 하나로 해 봐요.</p></div>
    <div><b>연습 방식</b>${seg('mode', [['split', '화면 나누기'], ['friends', '가상 친구와'], ['all', '한 권 따라가기']], S.practice)}
    <p style="margin-top:8px">${S.practice === 'split' ? `태블릿 ${n}대를 한 화면에 나눠 놓고 모두 직접 조작해요. 투표까지 실제 게임과 똑같이 움직여요.` : S.practice === 'friends' ? '나는 한 사람만 맡고, 나머지 칸은 가상 친구가 그려요. 스케치북을 넘겨받으며 그리고 마지막에 비밀코드를 맞혀요.' : '스케치북 한 권을 들고 그리는 사람부터 맞히는 사람까지 혼자 다 해 봐요. 진짜 게임과 화면 순서가 똑같아요.'}</p></div>
    <div><b>인원 (나 포함)</b>${seg('n', [3, 4, 5, 6, 7].map(x => [x, x + '명']), n)}</div>
    <div><b>한 차례 시간</b>${seg('sec', [20, 30, 45, 60].map(x => [x, x + '초']), r.cfg.sec)}</div>
    <p>${share(n)}</p>
    <p class="mute">정답을 비슷하게 써 보면(곰 → 곰돌이) 인정 투표도 연습할 수 있어요.</p>
    <button class="btn go wide" id="go">연습 시작</button><button class="txt" id="out">연습 끝내기</button></div>`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const k = b.dataset.p, v = b.dataset.v;
    if (k === 'mode') S.practice = v; else if (k === 'n') crew(+v); else r.cfg.sec = +v;
    BG.save('bg.mosaic.practice', { mode: S.practice, n: r.players.length, sec: r.cfg.sec }); persist(); render();
  });
  $('#go').onclick = () => S.practice === 'split' ? splitScreen() : startRound(); $('#out').onclick = () => leave();
}

/* 화면 나누기: 실제 게임 화면을 사람 수만큼 띄우고, 중계 서버 대신 이 페이지가 서로 이어 줌 */
let stopSplit = null;
function splitScreen() {
  const ps = S.room.players.map((p, i) => ({ id: 'sim' + i, name: p.name })), n = ps.length, sec = S.room.cfg.sec, foot = $('#score');
  app.innerHTML = `<div class="split"><div class="sbar"><button id="allnext" disabled>모두 다음</button><button id="pause" aria-pressed="false">시간 멈추기</button><button id="quit">끝내기</button></div>
    <div class="cells">${ps.map((p, i) => `<section class="cell surf" data-c="${i}"><button class="chead" data-z="${i}"><b>${esc(p.name)} 스케치북</b><span></span><i>크게</i></button><div class="cv"><iframe title="${esc(p.name)}의 태블릿" src="${esc(SIM_PAGE)}#sim-${i}"></iframe></div></section>`).join('')}</div></div>`;
  const cells = [...app.querySelectorAll('.cell')], fr = cells.map(c => $('iframe', c)), ready = new Set(), stage = Array(n).fill('');
  let zoom = -1, pause = false;
  const post = (i, m) => fr[i].contentWindow?.postMessage(m, '*');
  const layout = () => {
    const box = $('.cells'); if (!box) return; const w = box.clientWidth, h = box.clientHeight, gap = 6, hd = 30, k = zoom >= 0 ? 1 : n; let best = null;
    for (let c = 1; c <= k; c++) {
      const r = Math.ceil(k / c), cw = (w - gap * (c + 1)) / c, ch = (h - gap * (r + 1)) / r - hd;
      const sc = Math.min(1, Math.max(Math.min(cw / 380, ch / 600), Math.min(cw / 640, ch / 340)));   // 세로 화면과 가로 화면 중 크게 보이는 쪽
      const pt = sc * (c === Math.ceil(Math.sqrt(k)) ? 1.2 : 1);       // 크기가 비슷하면 네모난 배치(4명이면 2x2)를 고름
      if (!best || pt > best.pt) best = { c, cw, ch, sc, pt };
    }
    cells.forEach((el, i) => {
      const j = zoom >= 0 ? 0 : i, { c, cw, ch, sc } = best, off = zoom >= 0 && i !== zoom;
      el.style.cssText = `left:${gap + (j % c) * (cw + gap)}px;top:${gap + Math.floor(j / c) * (ch + hd + gap)}px;width:${cw}px;height:${ch + hd}px;${off ? 'visibility:hidden' : ''}`;
      fr[i].style.cssText = `width:${cw / sc}px;height:${ch / sc}px;transform:scale(${sc})`;
      $('i', el).textContent = zoom === i ? '모두 보기' : '크게';
    });
  };
  const ob = new ResizeObserver(layout); ob.observe($('.cells'));
  const step = () => { const d = stage.includes('draw'), p = stage.includes('pass'), b = $('#allnext'); b.disabled = !d && !p; b.textContent = d ? '모두 다 그렸어요' : p ? '모두 넘겨받기' : '모두 다음'; return d ? 'draw' : p ? 'pass' : ''; };
  const onmsg = e => {
    const i = fr.findIndex(f => f.contentWindow === e.source), m = e.data; if (i < 0 || !m?.sim) return;
    if (m.sim === 'ready') { ready.add(i); if (ready.size === n) for (let j = n - 1; j >= 0; j--) post(j, { sim: 'init', design: document.documentElement.dataset.design, me: ps[j], host: j === 0, players: ps, sec }); }
    else if (m.sim === 'net') fr.forEach((_, j) => j !== i && post(j, { sim: 'net', m: m.m }));
    else if (m.sim === 'stage') { stage[i] = m.stage; $('span', cells[i]).textContent = m.who ? `지금 ${m.who}` : ''; cells[i].dataset.s = m.stage; step(); }
    else if (m.sim === 'score') { foot.hidden = false; foot.innerHTML = `<b>연습 누계 <span class="score">${+m.total}점</span></b><span class="each">${m.each.map(([a, b]) => `<span>${esc(a)} ${+b}</span>`).join('')}</span>`; }
  };
  addEventListener('message', onmsg);
  const slow = setTimeout(() => { if (ready.size < n && $('.sbar')) $('.sbar').insertAdjacentHTML('beforeend', '<p class="err">화면이 열리지 않아요. 새로 고침해 주세요.</p>'); }, 12000);
  stopSplit = () => { clearTimeout(slow); ob.disconnect(); removeEventListener('message', onmsg); stopSplit = null; foot.hidden = true; };
  app.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoom = zoom === +b.dataset.z ? -1 : +b.dataset.z; layout(); });
  let pressed = 0;                             // 두 번 연달아 눌려 차례가 건너뛰는 것 방지
  $('#allnext').onclick = () => { if (Date.now() - pressed < 500) return; pressed = Date.now(); const k = step(); fr.forEach((_, i) => stage[i] === k && post(i, { sim: 'next', k })); };
  $('#pause').onclick = e => { pause = !pause; e.currentTarget.setAttribute('aria-pressed', pause); e.currentTarget.textContent = pause ? '시간 다시 가기' : '시간 멈추기'; fr.forEach((_, i) => post(i, { sim: 'pause', on: pause })); };
  $('#quit').onclick = async () => { if (await BG.confirm('연습을 끝낼까요?', '연습 점수와 그림이 사라져요.', '끝내기')) { stopSplit?.(); render(); } };
}
const toParent = m => SIM && parent.postMessage(m, '*');
const report = () => { const b = S?.book; if (SIM && b) toParent({ sim: 'stage', stage: S.room.phase === 'play' ? b.stage : '', who: S.room.phase === 'play' ? holder(b).name : '' }); };
function simBoot() {
  document.body.classList.add('sim');
  addEventListener('message', e => {
    if (e.source !== parent) return; const m = e.data;
    if (m?.sim === 'init') {
      BG.applyDesign(m.design); me = m.me; net = { send: x => toParent({ sim: 'net', m: x }), close() { } };
      S = { code: 'SIM', host: m.host, bags: {}, book: null, room: m.host ? { code: 'SIM', v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: m.players, out: [], order: [], deal: {}, results: {}, cfg: { sec: m.sec } } : null };
      links = 1; if (m.host) startRound(); else render();
    } else if (!S) return;
    else if (m?.sim === 'net') onMsg(m.m);
    else if (m?.sim === 'pause') paused = m.on;
    else if (m?.sim === 'next' && S.book?.stage === m.k) { if (m.k === 'draw') endTurn(); else if ($('#nx')) { $('#nx').disabled = false; $('#nx').click(); } }
  });
  toParent({ sim: 'ready' });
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
  net?.close(); net = null; clearInterval(beat); clearInterval(tick); clearTimeout(joinFail); clearTimeout(voteT);
  S = null; persist(); status(0); scoreBar(); if (location.hash) history.replaceState(history.state, '', location.pathname);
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
  S = { code, host: true, bags: {}, book: null, room: { code, v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: [{ ...me }], out: [], order: [], deal: {}, results: {}, cfg: { sec: 30 } } };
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
    <label class="f" style="margin:0">방 코드<input class="in" id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="6자리" style="letter-spacing:.15em;font-size:24px;font-weight:700" value="${esc(pre)}"></label>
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
  app.innerHTML = `<div class="box">
    <div class="invite">${SIM ? '' : host ? `<div class="qr">${qr}</div>` : ''}<div ${SIM ? 'hidden' : ''}><p>방 코드</p><p class="codeview">${esc(r.code)}</p><p class="mute">${host ? 'QR을 카메라로 비추거나 코드를 입력하면 들어와요.' : '방장이 순서를 정하고 시작할 때까지 기다려요.'}</p></div></div>
    <div><h3 style="font-size:23px;margin-bottom:8px">순서 (${n}명)</h3><ol class="list">${r.players.map((p, i) => `<li class="surf"><span class="n">${i + 1}</span><b>${esc(p.name)}${p.id === me.id ? ' (나)' : ''}</b>${host ? `<button class="ic" data-m="${i},-1" aria-label="${esc(p.name)} 위로" ${i ? '' : 'disabled'}>▲</button><button class="ic" data-m="${i},1" aria-label="${esc(p.name)} 아래로" ${i < n - 1 ? '' : 'disabled'}>▼</button>${p.id !== me.id ? `<button class="ic" data-k="${i}" aria-label="${esc(p.name)} 내보내기">✕</button>` : ''}` : ''}</li>`).join('')}</ol>
    <p class="mute" style="margin-top:8px">스케치북은 1번 → 2번 → … 순서로 넘기고, 마지막 사람은 1번에게 넘겨요.</p></div>
    ${host ? `<div><b>한 차례 시간</b><div class="seg">${[20, 30, 45, 60].map(s => `<button data-s="${s}" aria-pressed="${r.cfg.sec === s}">${s}초</button>`).join('')}</div></div>
    <p>${n < 2 ? '두 명 이상 모이면 시작할 수 있어요.' : share(n)}</p>
    <button class="btn go wide" id="go" ${n < 2 ? 'disabled' : ''}>게임 시작</button>` : ''}
    ${r.round && host ? '<button class="txt" id="zero">누계 점수를 0점으로</button>' : ''}
    <button class="txt" id="out">방 나가기</button></div>`;
  app.scrollTop = top;
  $('#out').onclick = askLeave;
  if (!host) return;
  $('#go').onclick = startRound;
  if ($('#zero')) $('#zero').onclick = () => { r.score = 0; r.pts = {}; changed(); };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.m.split(',').map(Number); [r.players[i], r.players[i + d]] = [r.players[i + d], r.players[i]]; changed(); });
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { r.out.push(r.players.splice(+b.dataset.k, 1)[0].id); changed(); });
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { r.cfg.sec = +b.dataset.s; changed(); });
}

/* ---------- 그림 ---------- */
const tone = n => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim();   // 디자인 색
function paint(cv, book, view, only) {          // only가 있으면 그 칸만 열고 나머지는 덮음
  const x = cv.getContext('2d'), k = cv.width / view[2], { type } = book.deal, cover = tone('cover'), cover2 = tone('cover2');
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = tone('frame'); x.fillRect(0, 0, cv.width, cv.height);
  x.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k); x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    const [a, b, w, h] = pieceRect(type, i);
    if (only != null && i !== only) {
      x.fillStyle = cover; x.fillRect(a, b, w, h);
      x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.strokeStyle = cover2; x.lineWidth = 12; x.beginPath();
      for (let g = 0; g <= W; g += 166.7) { x.moveTo(g, 0); x.lineTo(g, H); x.moveTo(0, g); x.lineTo(W, g); }
      x.stroke(); x.restore(); continue;
    }
    x.fillStyle = '#fff'; x.fillRect(a, b, w, h);
    x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    for (const s of book.ink[i] === '@' ? SAMPLES[book.deal.w] || [] : book.ink[i] || []) stroke(x, s, 0);
    x.restore();
  }
  x.strokeStyle = tone('grid'); x.lineWidth = Math.max(10, 1.5 / k);
  for (let i = 0; i < 6; i++) if (only == null || i === only) x.strokeRect(...pieceRect(type, i));
}
function stroke(x, s, from) {
  const p = s.p; x.strokeStyle = x.fillStyle = s.e ? '#fff' : '#16233d'; x.lineWidth = s.w;
  if (p.length === 2) { x.beginPath(); x.arc(p[0], p[1], s.w / 2, 0, 7); x.fill(); return; }
  x.beginPath(); x.moveTo(p[Math.max(0, from)], p[Math.max(0, from) + 1]);
  for (let i = Math.max(0, from) + 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
  x.stroke();
}
const mini = (type, i) => { const [a, b, w, h] = pieceRect(type, i); return `<svg class="mini" viewBox="-60 -60 4120 3120" role="img" aria-label="전체에서 내 칸 위치"><path style="fill:var(--cover)" d="M-60-60h4120v3120H-60z"/><rect x="${a}" y="${b}" width="${w}" height="${h}" fill="#fff"/></svg>`; };
let audio;
function beep(f, d = .15) {
  if (SIM) return;
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.15, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch { }
}

/* ---------- 화면: 차례 ---------- */
let ro = null, paused = false, lastT = 0;
const holdTime = b => { const n = Date.now(); if (paused) b.endAt += n - lastT; lastT = n; };
function drawScreen() {
  const b = S.book, st = stepOf(b), piece = b.deal.pieces[st.i], who = holder(b), ink = b.ink[piece] ||= [];
  app.innerHTML = `<div class="play"><div class="info"><div class="secret">비밀코드 (${esc(who.name)}, ${st.i + 1}/6)<strong>${esc(b.deal.w)}</strong></div>${mini(b.deal.type, piece)}<div class="sec" role="timer"></div><div class="tbar"><i></i></div></div>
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
  let last = 99; lastT = Date.now();
  const run = () => {
    holdTime(b); const left = Math.max(0, b.endAt - Date.now()), s = Math.ceil(left / 1000);
    if (!$('.sec')) return;
    $('.sec').textContent = s; $('.sec').classList.toggle('hot', s <= 5); $('.tbar i').style.width = left / b.cfg.sec / 10 + '%';
    if (s <= 3 && s > 0 && s !== last) beep(660); last = s;
    if (!left) endTurn();
  };
  clearInterval(tick); tick = setInterval(run, 100); run();
}
function endTurn() { clearInterval(tick); beep(330, .5); const b = S.book; b.turn++; b.stage = 'pass'; persist(); render(); }
function beginTurn() { const b = S.book; b.stage = 'draw'; b.endAt = Date.now() + b.cfg.sec * 1000; persist(); render(); }
const tabs = b => { const i = stepOf(b).i ?? route(b.order.length).slice(0, b.turn).filter(t => t.k === 'draw').length, d = stepOf(b).k === 'draw'; return `<div class="tabs" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(k => `<i class="${k < i ? 'ok' : k === i && d ? 'now' : ''}">${k + 1}</i>`).join('')}</div>`; };

function countScreen() {
  const b = S.book, first = holder(b);
  app.innerHTML = `<div class="pass"><div class="box surf"><h2>${esc(first.name)} 님,<br>첫 칸을 그려요</h2><div class="cnt"></div><p>비밀코드는 소리 내어 읽지 마세요.</p>${tip('비밀코드를 보고 열린 칸에 들어갈 부분만 그려요. 실제로는 모두가 동시에 자기 스케치북을 그려요.')}</div></div>`;
  lastT = Date.now(); const run = () => { holdTime(b); const s = Math.ceil((b.endAt - Date.now()) / 1000); if (s <= 0) { clearInterval(tick); beginTurn(); } else if ($('.cnt')) $('.cnt').textContent = s; };
  clearInterval(tick); tick = setInterval(run, 100); run();
}
function passScreen() {
  const b = S.book, st = stepOf(b), fin = st.k === 'guess', skip = st.k === 'skip', fr = S.practice === 'friends';
  const next = holder(b), prev = holder(b, -1), was = stepOf(b, -1).k === 'skip', nm = p => esc(p.name);
  const nth = st.k === 'draw' ? route(b.order.length).slice(0, b.turn).filter(t => t.k === 'draw' && t.seat === st.seat).length + 1 : 0;
  let head, text = fin ? '이제 그림을 모두 모아 비밀코드를 맞힐 차례예요.' : '받은 사람이 버튼을 누르면 바로 시간이 흘러요.', btn = fin ? '그림 확인하기' : '다음 그리기', help, warn = false;
  if (fr) {                                     // 나는 한 자리에 있고, 스케치북이 나에게 옴
    const got = S.books[heldBy(b, b.turn)];
    if (skip) {
      warn = true; btn = '넘기기'; head = '내가 맞힐 스케치북이<br>왔어요'; text = `그리지 말고 <b>${nm(at(got.order, got.owner, stepOf(b, 1)))}</b> 님에게 넘겨주세요.`;
      help = `${b.order.length}명이라 6칸을 채우려면 스케치북이 한 바퀴를 넘게 돌아요. 내가 맞힐 스케치북은 비밀코드를 보면 안 되니까 그냥 넘겨요.`;
    } else {
      head = fin ? '내가 맞힐<br>스케치북을 받았어요' : '다음 스케치북을<br>받았어요';
      help = fin ? '내가 한 번도 그리지 않은 스케치북이에요. 비밀코드를 맞혀 보세요.' : (was ? '' : `내가 그리던 스케치북은 ${nm(next)} 님에게 갔어요. `) + '앞사람이 그린 칸은 가려져 있어요.';
    }
  } else if (was) {
    warn = true; head = `${nm(prev)} 님은<br>그리지 마세요`; text = `${nm(prev)} 님이 나중에 맞힐 스케치북이에요.<br>그리지 말고 <b>${nm(next)}</b> 님에게 넘겨주세요.`;
    help = `이제 ${nm(next)} 님 역할이에요.`;
  } else {
    head = `${nm(next)} 님에게<br>넘겨주세요`;
    if (skip) { btn = '받았어요'; text = '받은 사람이 버튼을 눌러 주세요.'; }
    help = `지금부터 ${nm(next)} 님 역할이에요. ` + (fin ? '실제로 맞히는 사람은 비밀코드를 모르는 상태예요.' : skip ? '' : '앞에서 그린 칸은 가려져서 보이지 않아요.');
  }
  app.innerHTML = `<div class="pass${warn ? ' warn' : ''}"><div class="box surf">${tabs(b)}<h2>${head}</h2><p style="font-size:18px">${text}</p>
    <button class="btn go" id="nx" disabled style="font-size:26px;min-height:72px;padding:12px 34px">${btn}</button>${nth > 1 ? `<p>${fr ? '내가' : nm(next) + ' 님이'} 그리는 ${nth}번째 칸이에요.</p>` : ''}${tip(help)}<button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button></div></div>`;
  setTimeout(() => { if ($('#nx')) $('#nx').disabled = false; }, SIM ? 250 : 1200);   // 그리던 손이 실수로 누르는 것 방지
  $('#nx').onclick = () => {
    if (fr) swapBook();
    if (skip) { S.book.turn++; S.book.stage = 'pass'; persist(); render(); }
    else if (fin) { S.book.stage = 'view'; persist(); render(); } else beginTurn();
  };
  $('#out').onclick = askLeave;
}
const picture = () => { const cv = $('.pic canvas'); cv.width = 1200; cv.height = 900; paint(cv, S.book, [0, 0, W, H], null); };
function viewScreen() {
  const b = S.book, who = holder(b);
  app.innerHTML = `<form class="box vote" style="gap:14px"><div class="pic"><canvas role="img" aria-label="함께 그린 그림"></canvas></div>
    <div class="vq"><label class="f" style="margin:0">${esc(who.name)} 님, 무엇을 그린 걸까요?<input class="in" id="ans" autocomplete="off" maxlength="20" placeholder="비밀코드"></label>
    <p class="err" role="alert" style="min-height:0"></p><button class="btn go wide">정답 확인</button><button type="button" class="txt" id="giveup">모르겠어요</button><p class="mute">기회는 한 번이에요. 맞히면 1점이에요.</p></div></form>`;
  picture();
  const norm = s => s.normalize('NFC').replace(/\s/g, '').toLowerCase();
  $('form').onsubmit = e => {
    e.preventDefault(); const g = $('#ans').value; if (!norm(g)) return $('.err').textContent = '답을 써 주세요.';
    b.guess = g.trim(); b.ok = norm(g) === norm(b.deal.w); submit();
  };
  $('#giveup').onclick = async () => { if (await BG.confirm('답을 내지 않을까요?', '이 스케치북은 틀린 것으로 해요.', '모르겠어요')) { b.guess = ''; b.ok = false; b.giveup = true; submit(); } };
  const submit = () => {
    beep(b.ok ? 880 : 220, .5);
    if (b.ok || b.giveup) finish(b); else { b.stage = 'ask'; persist(); render(); }
  };
}
function finish(b) {
  b.stage = 'done'; b.doneAt = Date.now();
  if (S.host) {
    takeResult(b.owner, bookResult(b)); if (S.practice === 'friends') botAnswers(b.round); changed();
  } else { persist(); hello(); render(); }
}
function askScreen() {                          // 오답: 투표를 요청할지 정답자가 고름
  const b = S.book;
  app.innerHTML = `<div class="box vote"><div class="vq"><h2 style="color:var(--coral)">오답이에요</h2>
    <div class="versus"><div class="surf">${esc(holder(b).name)} 님의 답<strong>${esc(b.guess)}</strong></div><div class="surf">비밀코드<strong>${esc(b.deal.w)}</strong></div></div>
    <p style="font-size:20px"><b>정답 인정 여부를 투표에 부치겠습니까?</b></p>
    <div class="row"><button class="btn" id="yes">예</button><button class="btn sub" id="no">아니요</button></div>
    <p class="mute">‘예’를 누르면 다른 사람들 화면에 이 그림과 답이 나오고, 다수결로 정해요.</p></div>
    <div class="pic"><canvas role="img" aria-label="함께 그린 그림"></canvas></div></div>`;
  picture();
  $('#yes').onclick = () => finish(b);
  $('#no').onclick = () => { b.giveup = true; finish(b); };
}
function doneScreen() {
  const b = S.book, r = S.room, cur = r.round === b.round, res = Object.values(r.results), all = Object.keys(r.deal).length, top = app.scrollTop;
  const left = unfinished(), wait = waiting(), st = (cur && r.results[b.owner]?.st) || (b.ok ? 'ok' : b.giveup ? 'no' : 'wait'), good = st === 'ok' || st === 'vote';
  const head = { ok: '정답! +1점', vote: '인정! +1점', no: '아쉬워요', wait: '투표를 부탁했어요' }[st];
  const mine = S.practice === 'friends' ? Object.values(S.books).filter(x => x.owner !== b.owner && Object.values(x.ink).some(i => i !== '@')) : [];
  const owner = b.order.find(p => p.id === b.owner);
  app.innerHTML = `<div class="box" style="width:min(760px,100%);gap:14px"><h2 style="color:${good ? 'var(--blue)' : 'var(--coral)'}">${head}</h2>
    <p style="font-size:19px">비밀코드는 <b>${esc(b.deal.w)}</b>${b.ok || !b.guess ? '' : `, 적은 답은 <b>${esc(b.guess)}</b>`}</p>
    <div class="pic"><canvas role="img" aria-label="함께 그린 그림"></canvas></div>
    <p>${r.round}라운드: 스케치북 ${all}권 중 ${res.length}권을 확인했고 <b>${res.filter(x => x.st === 'ok' || x.st === 'vote').length}권</b>을 맞혔어요.</p>
    ${left.length ? `<p class="mute">남은 스케치북: ${left.map(p => esc(p.name)).join(', ')}</p>` : ''}
    ${S.practice ? tip(S.practice === 'friends' ? '가상 친구들도 동시에 답을 냈어요(결과는 무작위). 맞힌 수와 투표로 인정된 답이 모두 아래 누계 점수에 더해져요.' : '실제로는 이 기기를 주인에게 돌려주고 다음 라운드를 시작해요.') : left.length ? '<p class="mute">다른 사람이 투표를 부탁할 수 있으니 이 기기를 그대로 들고 기다려요.</p>' : `<p><b>${esc(owner.name)}</b> 님에게 이 기기를 돌려주세요.</p>`}
    ${mine.length ? `<h3 style="font-size:23px">내가 그린 칸이 들어간 스케치북</h3><div class="gal">${mine.map(x => `<figure><canvas data-o="${x.owner}" width="600" height="450"></canvas><figcaption>${esc(x.deal.w)}</figcaption></figure>`).join('')}</div>` : ''}
    ${S.host && wait.length ? '' : S.host ? `<button class="btn go wide" id="nr">${S.practice ? '한 번 더 연습' : left.length ? '기다리지 않고 다음 라운드' : '다음 라운드'}</button><button class="btn sub wide" id="lb">${S.practice ? '연습 설정 바꾸기' : '대기실로 (순서 바꾸기)'}</button>` : `<p class="mute">${cur ? '방장이 다음 라운드를 시작하면 자동으로 넘어가요.' : ''}</p>`}
    <button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button></div>`;
  app.querySelectorAll('[data-o]').forEach(c => paint(c, S.books[c.dataset.o], [0, 0, W, H], null));
  picture(); app.scrollTop = top; $('#out').onclick = askLeave;
  if (!S.host || !$('#nr')) return;
  const sure = async () => !unfinished().length || await BG.confirm('아직 끝나지 않은 스케치북이 있어요', '지금 넘어가면 그 스케치북은 점수를 받지 못해요.', '넘어가기');
  $('#nr').onclick = async () => { if (await sure()) startRound(); };
  $('#lb').onclick = async () => { if (await sure()) { r.phase = 'lobby'; changed(); } };
}

function voteScreen() {
  const r = S.room, v = r.vote, [y, n] = tally(v), V = voters(v), all = S.practice === 'all', top = app.scrollTop;
  const mineIn = me.id in v.b || S.myVote?.key === v.key, isMe = V.some(p => p.id === me.id), asker = all ? V.find(p => !(p.id in v.b)) : null, can = !v.done && (all ? asker : !mineIn && isMe), pass = v.done && y > n;
  app.innerHTML = `<div class="box vote"><div class="vq">
    <h2 ${v.done ? `style="color:${pass ? 'var(--blue)' : 'var(--coral)'}"` : ''}>${v.done ? (pass ? '인정! +1점' : '인정하지 않아요') : '정답으로 인정할까요?'}</h2>
    <p>${esc(v.owner)} 님의 스케치북을 보고 ${esc(v.who)} 님이 쓴 답이에요.</p>
    <div class="versus"><div class="surf">${esc(v.who)} 님의 답<strong>${esc(v.guess)}</strong></div><div class="surf">비밀코드<strong>${esc(v.w)}</strong></div></div>
    ${can ? `<p><b>${esc(all ? asker.name : S.practice ? me.name || '나' : guesser(r.order, me.id).name)}</b> 님이 투표해 주세요.</p><div class="row"><button class="btn" id="y">인정</button><button class="btn go" id="n">인정 안 함</button></div>`
      : v.done ? `<p style="font-size:20px">인정 <b>${y}표</b>, 인정 안 함 <b>${n}표</b></p>` : `<p style="font-size:18px">${isMe ? '투표했어요. 다른 사람을 기다려요.' : '다른 사람들이 투표하고 있어요.'} (${y + n}/${V.length}명)</p>`}
    ${S.host && v.done ? `<button class="btn go wide" id="vn">${waiting().length ? '다음 투표' : '계속하기'}</button>` : ''}
    <p class="mute">인정이 더 많으면 1점이에요. 표가 같으면 인정되지 않아요.</p>
    ${S.host && !v.done && !S.practice ? '<button class="txt" id="vc">기다리지 않고 투표 마치기</button>' : ''}</div>
    <div class="pic"><canvas role="img" aria-label="${esc(v.owner)} 님 스케치북의 그림"></canvas></div></div>`;
  let bk; try { bk = { deal: { type: v.type, w: v.w }, ink: unpack(v.ink) }; } catch { bk = { deal: { type: v.type, w: v.w }, ink: {} }; }
  const cv = $('.pic canvas'); cv.width = 1200; cv.height = 900; paint(cv, bk, [0, 0, W, H], null); app.scrollTop = top;
  const cast = yes => {
    if (all) { castVote(asker.id, v.key, yes); return changed(); }
    S.myVote = { key: v.key, y: yes };
    if (S.host) { castVote(me.id, v.key, yes); if (S.practice) botsVote(); changed(); }
    else { persist(); hello(); render(); }
  };
  if (can) { $('#y').onclick = () => cast(true); $('#n').onclick = () => cast(false); }
  if ($('#vc')) $('#vc').onclick = () => { closeVote(); changed(); };
  if ($('#vn')) $('#vn').onclick = () => { r.vote = null; changed(); };
}

let shown = '';
function scoreBar() {
  const r = S?.room, f = $('#score'); f.hidden = !r || !r.round; if (f.hidden) return;
  const ids = [...r.players, ...r.order].map(p => p.id), who = new Map([...r.order, ...r.players].map(p => [p.id, p.name]));
  for (const k in r.pts) if (!ids.includes(k)) who.set(k, r.pts[k].name);
  if (SIM) { f.hidden = true; if (S.host) toParent({ sim: 'score', total: r.score, each: [...who].map(([k, n]) => [n, r.pts[k]?.n || 0]) }); return; }
  f.innerHTML = `<b>${S.practice ? '연습 누계' : '모두의 누계'} <span class="score">${r.score}점</span></b><span class="each">${[...who].map(([k, n]) => `<span>${esc(n)} ${r.pts[k]?.n || 0}</span>`).join('')}</span>`;
}
function render() {
  scoreBar();
  if (!S) return menu();
  if (!S.room) { app.innerHTML = `<div class="box"><h2>방을 찾는 중…</h2><p class="codeview">${esc(S.code)}</p><button class="txt" id="out">취소</button></div>`; $('#out').onclick = () => leave(); shown = ''; return; }
  const b = S.book, r = S.room;
  if (r.phase === 'lobby') { report(); clearInterval(tick); shown = ''; return S.practice ? practiceSetup() : lobby(); }
  if (!r.deal[me.id]) { shown = ''; app.innerHTML = `<div class="box"><h2>게임이 진행 중이에요</h2><p>다음 라운드부터 함께해요. 이 화면을 켜 두세요.</p><button class="txt" id="out">방 나가기</button></div>`; $('#out').onclick = askLeave; return; }
  report();
  const hold = r.vote && b.stage === 'done' && r.vote.id !== b.owner ? (b.doneAt || 0) + 2500 - Date.now() : 0;   // 자기 결과를 볼 시간
  if (hold > 0) setTimeout(() => S && render(), hold + 20);
  if (r.vote && hold <= 0 && b.stage === 'done' && b.round === r.round) { const k = 'vote' + r.vote.key; if (shown !== k) app.scrollTop = 0; shown = k; return voteScreen(); }
  // 다른 기기 소식이 와도 그리던 화면은 다시 그리지 않음
  const key = [b.round, b.turn, b.stage].join(); if (b.stage !== 'done' && key === shown) return;
  shown = key; ro?.disconnect(); clearInterval(tick);
  ({ count: countScreen, draw: drawScreen, pass: passScreen, view: viewScreen, ask: askScreen, done: doneScreen })[b.stage]();
}

/* ---------- 시작 ---------- */
if (SIM) simBoot();
else {
BG.guardHome($('#home'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && net) S.host ? push() : hello(); });
const old = BG.load(SAVE, null), want = cleanCode(decodeURIComponent(location.hash.slice(1)));
if (old?.room && Date.now() - old.at < 6 * 3600e3 && (!want || want === old.code)) { S = old; sync(); S.practice ? status(0) : connect(); render(); tend(); }
else menu();
addEventListener('hashchange', () => { if (!S) menu(); else if (cleanCode(location.hash.slice(1)) !== S.code) location.reload(); });
}
}
