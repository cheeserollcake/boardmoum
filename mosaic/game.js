/* 모자이크
   기기 한 대 = 스케치북 한 권. 기기를 손으로 넘기며 그리므로
   그리는 동안 그림은 기기에만 있고, 맞히는 차례에 모두의 화면에 보여 주려고 방으로 보냅니다. */
{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), { esc } = BG;
const W = 4000, H = 3000;                       // 스케치북 안쪽 좌표
const LAYOUTS = {                               // [칸, 줄]
  rows: [1, 6], cols: [6, 1], grid: [3, 2],
};
const pieceRect = (type, i) => { const [c, r] = LAYOUTS[type]; return [(i % c) * W / c, Math.floor(i / c) * H / r, W / c, H / r]; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const SAVE = 'bg.mosaic.v3', MAXP = 12;
/* 컴퓨터가 끼면(room.mix) 태블릿을 돌리지 않음: 각자 자기 태블릿을 들고 있고 스케치북이 화면으로 돌아옴.
   내가 그린 칸은 다 그린 뒤에 한꺼번에 방장에게 보내고, 컴퓨터의 칸은 방장 기기가 그림 */
const isCom = id => /^(com|bot)\d+$/.test(id), LV = () => BG.load('bg.lv', 3), virt = () => S?.practice === 'friends' || !!S?.room?.mix;
const HOWP = parent !== window && location.hash === '#how', SIM = HOWP || parent !== window && /^#sim-\d$/.test(location.hash);   // 연습용 나눈 화면 속의 태블릿 한 대
const SIM_PAGE = location.href.split('#')[0];
let me = SIM ? { id: '', name: '' } : BG.load('bg.mosaic.me', null) || { id: BG.rid(6), name: '' };
if (!SIM) BG.save('bg.mosaic.me', me);
let S = null;      // {code, host, room, book, bags, at}
let net = null, beat = null, tick = null, links = 0, joinFail = null, sent = 0;
const persist = () => { if (SIM) return; if (S) { S.at = Date.now(); if (!BG.keep(SAVE, S)) S.nosave = true; } else BG.keep(SAVE, null); };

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
const LEVELS = [1, 2, 3], levelOf = r => LEVELS.includes(r.cfg.level) ? r.cfg.level : 1;
const levelPick = r => `<div class="seg">${LEVELS.map(v => `<button type="button" data-lv="${v}" aria-pressed="${levelOf(r) === v}">${v}단계</button>`).join('')}</div>`;
const wireLevel = r => app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { r.cfg.level = +b.dataset.lv; changed(); });
function startRound() {
  const r = S.room, used = [];
  r.round++; r.phase = 'play'; r.results = {}; r.ready = []; r.nx = []; r.turn = null; r.over = r.force = false; S.inks = {}; S.ballots = {}; S.act = null; clearTimeout(botT); r.order = r.players.map(p => ({ ...p })); r.deal = {}; r.mix = !S.practice && r.order.some(p => isCom(p.id)); r.got = []; S.parts = {}; S.mine = null;
  const lv = levelOf(r), easy = S.practice === 'friends' || r.mix, words = easy ? WORDS[lv].filter(w => window.W.get(answersOf(w)[0])?.e) : WORDS[lv]; r.level = lv;
  for (const p of S.practice === 'all' ? r.order.slice(0, 1) : r.order) {
    const w = draw('w' + (easy ? 'f' : '') + lv, words, used); used.push(w);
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
const myPic = () => {                           // 방장이 받았다고 확인되면 더 보내지 않음
  const b = S.book, r = S.room; if (r?.mix) return S.mine?.round === r.round && !r.got.includes(me.id) ? S.mine : null; return b?.stage === 'ready' && r && !(r.round === b.round && r.ready.includes(me.id)) ? { round: b.round, ink: pack(b) } : null;
};
const myAct = () => {                           // 아직 반영되지 않은 내 답이나 투표
  const a = S.act, t = S.room?.turn; if (a?.do === 'round') return S.room?.over && a.key === 'r' + S.room.round && !S.room.nx.includes(me.id) ? a : null;
  if (!a || !t || a.key !== t.key) return null;
  return (a.do === 'answer' && t.stage === 'guess') || (a.do === 'ask' && t.stage === 'ask') || (a.do === 'next' && t.stage === 'result' && !t.nx.includes(me.id)) || (a.do === 'vote' && t.stage === 'vote' && !t.voted.includes(me.id)) ? a : null;
};
const hello = () => net?.send({ t: 'hi', id: me.id, name: me.name, v: S.room?.v || 0, pic: myPic(), act: myAct() });

/* ---------- 맞히기 (방장 기기가 진행) ----------
   순서 1번부터 한 명씩. r.turn이 지금 차례이고 모든 기기가 같은 그림을 봄.
   guess 답 쓰는 중 → (오답이면) ask 투표에 부칠지 → vote 투표 → result 결과
   이때 기기는 그 스케치북을 맞힐 사람이 들고 있음 */
const norm = x => String(x).normalize('NFC').replace(/\s/g, '').toLowerCase();
const inRoom = id => S.room.players.some(p => p.id === id);
const unready = () => S.room.mix ? S.room.ready.length ? [] : S.room.order.filter(p => !isCom(p.id) && inRoom(p.id) && !S.room.got.includes(p.id)) : S.room.order.filter(p => S.room.deal[p.id] && inRoom(p.id) && !S.room.ready.includes(p.id));
const voters = t => S.room.order.filter(p => inRoom(p.id) && (S.practice || S.room.mix ? p.id !== t.gid : p.id !== t.id && S.room.ready.includes(p.id)));
const bookOf = gid => S.room.order.find(o => guesser(S.room.order, o.id).id === gid).id;
const queue = () => S.room.order.map(p => bookOf(p.id)).filter(id => S.room.ready.includes(id) && !S.room.results[id]);
function takePic(id, pic) {
  const r = S.room; if (r.mix) { if (!pic?.mix || r.phase !== 'play' || pic.round !== r.round || r.got.includes(id) || r.ready.length) return false; r.got.push(id); S.parts[id] = pic.mix; openNext(); return true; }
  if (!pic || r.phase !== 'play' || pic.round !== r.round || !r.deal[id] || r.ready.includes(id)) return false;
  r.ready.push(id); S.inks[id] = pic.ink; openNext(); return true;
}
function openNext() {
  const r = S.room; if (r.phase !== 'play' || r.turn || (unready().length && !r.force)) return; if (r.mix && !r.ready.length) gather();
  const id = queue()[0]; r.over = !id && !unready().length; if (!id) return;
  const g = guesser(r.order, id); S.ballots = {};
  r.turn = { key: r.round + ':' + id, id, gid: g.id, who: g.name, owner: r.order.find(p => p.id === id).name, type: r.deal[id].type, ink: S.inks[id] || null, stage: 'guess', guess: '', w: '', voted: [], nx: [] };
}
/* 칸마다 그린 사람의 그림을 모아 스케치북을 완성 */
const painter = (b, i) => at(b.order, b.owner, route(b.order.length).find(t => t.k === 'draw' && b.deal.pieces[t.i] === i));
function gather() {
  const r = S.room; for (const o of r.order) { const b = { owner: o.id, order: r.order, deal: r.deal[o.id] }; S.inks[o.id] = [0, 1, 2, 3, 4, 5].map(i => { const p = painter(b, i); return isCom(p.id) ? packOne(comPic(b.deal.w, i, p)) : S.parts[p.id]?.[o.id]?.[i] || []; }); r.ready.push(o.id); }
}
const doer = t => S.room.mix ? t.gid : t.id;      // 답을 낼 수 있는 기기
function act(id, a) {                           // 답, 투표 요청, 투표를 반영. id는 기기(연습에서는 사람)
  const r = S.room, t = r.turn; if (!a) return false;
  if (a.do === 'round') { if (r.phase !== 'play' || !r.over || a.key !== 'r' + r.round || r.nx.includes(id) || !here().includes(id)) return false; r.nx.push(id); allNext(); return true; }
  if (!t || a.key !== t.key) return false;
  if (a.do === 'next') { if (t.stage !== 'result' || t.nx.includes(id) || !here().includes(id)) return false; t.nx.push(id); allNext(); return true; }
  const w = r.deal[t.id].w;
  if (a.do === 'answer' && t.stage === 'guess' && id === doer(t)) {
    t.guess = String(a.guess || '').trim().slice(0, 20); t.w = w;
    if (!t.guess) endAct('no'); else if (answersOf(w).some(x => norm(x) === norm(t.guess))) endAct('ok'); else t.stage = 'ask';
  } else if (a.do === 'ask' && t.stage === 'ask' && id === doer(t)) {
    if (a.yes && voters(t).length) t.stage = 'vote'; else endAct('no');
  } else if (a.do === 'vote' && t.stage === 'vote' && !t.voted.includes(id) && voters(t).some(p => p.id === id)) {
    S.ballots[id] = a.yes ? 1 : 0; t.voted.push(id); countVotes();      // 누가 무엇을 골랐는지는 방장 기기 안에만 두고 보내지 않음
  } else return false;
  return true;
}
function countVotes(force) {
  const t = S.room.turn; if (!force && !voters(t).every(p => t.voted.includes(p.id))) return;
  const a = Object.values(S.ballots); t.yes = a.filter(Boolean).length; t.no = a.length - t.yes; endAct(t.yes * 2 > a.length ? 'vote' : 'no');   // 고른 사람의 절반을 넘어야 인정. 고르지 않은 사람은 기권
}
function endAct(st) {
  const r = S.room, t = r.turn; t.stage = 'result'; t.st = st; r.results[t.id] = { st, guess: t.guess, who: t.who };
  if (st !== 'no') { r.score++; (r.pts[t.gid] ||= { name: t.who, n: 0 }).n++; }
}
/* 다음 차례, 다음 라운드: 방에 있는 모두가 눌러야 넘어감 */
const here = () => S.room.order.filter(p => inRoom(p.id) && (S.room.mix || S.room.ready.includes(p.id))).map(p => p.id);   // 아직 그리는 사람은 기다리지 않음
function allNext(force) {
  const r = S.room, t = r.turn, L = t ? t.nx : r.nx; if (t ? t.stage !== 'result' : !r.over) return; if (!force && !here().every(id => L.includes(id))) return;
  if (t) { r.turn = null; openNext(); } else startRound();
}
/* 15초 동안 다 누르지 않으면 저절로 넘어감 */
let voteK = '', voteT = 0;
setInterval(() => {                             // 투표하고 15초가 지나면 남은 사람은 기권
  const r = S?.room, t = r?.turn, k = r?.phase === 'play' && ['vote', 'ask'].includes(t?.stage) ? t.stage + t.key : ''; if (k !== voteK) { voteK = k; voteT = Date.now(); } if (!k) return; const left = Math.max(0, 15 - Math.floor((Date.now() - voteT) / 1000)), q = document.querySelector('[data-vt]'); if (q) q.textContent = t.stage === 'ask' ? `${left}초 안에 고르지 않으면 투표하지 않아요.` : `${left}초 안에 고르지 않으면 기권이에요.`; if (S.host && !left) { voteK = '-'; t.stage === 'ask' ? endAct('no') : countVotes(true); changed(); }
}, 400);
let restK = '', restT = 0;
setInterval(() => {
  const r = S?.room, t = r?.turn, q = document.querySelector('[data-rest]'), k = r?.phase === 'play' && (t ? t.stage === 'result' && t.key : r.over && 'r' + r.round) || ''; if (k !== restK) { restK = k; restT = Date.now(); } if (!k) return;
  const left = Math.max(0, 15 - Math.floor((Date.now() - restT) / 1000)); if (q) q.textContent = `모두 누르면 넘어가요. ${left}초 뒤에는 저절로 넘어가요.`; if (S.host && !left) { restT = Date.now(); allNext(true); changed(); }
}, 500);
const nextTurn = () => { S.room.turn = null; openNext(); changed(); };
const r_over = () => S.room.over && S.room.nx.length;
function gone(id) {                             // 나간 기기를 기다리지 않도록
  const t = S.room.turn; if (S.room.phase !== 'play') return;
  if (!t) { openNext(); if (r_over()) allNext(); } else if (t.stage === 'result') allNext(); else if (doer(t) === id) endAct('no'); else if (t.stage === 'vote') countVotes();
}
function send(a, as) {                          // 화면에서 누른 것
  a.key = a.do === 'round' ? 'r' + S.room.round : S.room.turn.key;
  if (S.host) { if (act(as || me.id, a)) changed(); } else { S.act = a; persist(); hello(); render(); }
}
let botT = null;
/* 컴퓨터가 그린 그림(4000x3000): 칸마다 그린 사람이 달라 솜씨, 크기, 자리가 서로 어긋남 */
const PICS = {}, comPic = (w, i, p) => { const k = answersOf(w)[0], key = [k, i, p?.id, p?.sd, S.room.round].join(); if (!PICS[key]) { B.as(p, p?.id || 'x'); PICS[key] = INK.rough(SAMPLES[k] || INK.of(k).map(s => ({ w: 48, e: 0, p: s.p.map(v => v * 4) })), 4000, 3000, key, Math.round(B.sk(3, 9)), true).map(s => ({ ...s, w: Math.max(30, Math.min(120, s.w)) })); } return PICS[key]; };
function tend() {                               // 컴퓨터의 답, 투표, 다음 누르기
  clearTimeout(botT); const r = S?.room, t = r?.turn; if (!S?.host || !virt() || r.phase !== 'play') return;
  if (r.mix && (t?.stage === 'result' || !t && r.over)) { const L = here().filter(id => isCom(id) && !(t ? t.nx : r.nx).includes(id)); if (L.length) botT = setTimeout(() => { if (S?.room !== r || r.turn !== t) return; const key = t ? t.key : 'r' + r.round; L.forEach(id => act(id, { do: t ? 'next' : 'round', key })); changed(); }, 900); return; }
  if (!t || t.stage === 'result') return;
  const key = t.key, st = t.stage, g = r.order.find(p => p.id === t.gid); if (!isCom(t.gid) && st !== 'vote') return;
  const L = voters(t).filter(p => isCom(p.id) && !t.voted.includes(p.id)); if (st === 'vote' && !L.length) return; B.as(g, t.gid);
  botT = setTimeout(() => {
    if (S?.room !== r || r.turn !== t || t.stage !== st) return; const w = r.deal[t.id].w, id = r.mix ? t.gid : t.id; B.as(g, t.gid);
    if (st === 'guess') act(id, { key, do: 'answer', guess: botGuess(answersOf(w)[0]) });
    else if (st === 'ask') act(id, { key, do: 'ask', yes: W2(t.guess, w) && B.ok(.6) });
    else { const p = L[0]; B.as(p, p.id); act(p.id, { key, do: 'vote', yes: botVote(t) }); }
    changed();
  }, st === 'guess' ? B.sk(5500, 3000) + B.R(1500) : st === 'vote' ? 500 + B.R(900) : 1800);
}
/* 그림을 작게 줄여 보내기: 10분의 1 좌표, 앞 점과의 차이만 */
const thin = (L, tol) => L.map(k => {
  const o = [k.w, k.e || 0]; let px = 0, py = 0;
  for (let j = 0; j < k.p.length; j += 2) {
    const x = Math.round(k.p[j] / 10), y = Math.round(k.p[j + 1] / 10);
    if (j && j < k.p.length - 2 && Math.hypot(x - px, y - py) * 10 < tol) continue;
    o.push(x - px, y - py); px = x; py = y;
  }
  return o;
});
const packOne = L => { for (let tol = 20; ; tol *= 2) { const o = thin(L || [], tol); if (tol > 300 || JSON.stringify(o).length < 7400) return o; } };
function pack(b) {
  for (let tol = 20; ; tol *= 2) {
    const out = [0, 1, 2, 3, 4, 5].map(i => thin(b.ink[i] === '@' ? comPic(b.deal.w, i, painter(b, i)) : b.ink[i] || [], tol));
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
    if (m.t === 'bye') { if (r.players.some(p => p.id === m.id)) { r.players = r.players.filter(p => p.id !== m.id); gone(m.id); changed(); } return; }
    if (m.t !== 'hi' || typeof m.id !== 'string') return;
    let ch = false;
    if (r.phase === 'lobby' && r.players.length >= MAXP && !r.out.includes(m.id) && !r.players.some(p => p.id === m.id)) { const i = r.players.findLastIndex(p => isCom(p.id)); if (i >= 0) r.players.splice(i, 1); }   // 자리가 없으면 컴퓨터가 비켜 줌
    if (!r.players.some(p => p.id === m.id) && !r.out.includes(m.id) && r.players.length < MAXP) {
      const base = String(m.name || '친구').slice(0, 8); let name = base, n = 2;
      while (r.players.some(p => p.name === name)) name = base + n++;
      r.players.push({ id: m.id, name }); ch = true;
    }
    if (takePic(m.id, m.pic)) ch = true;
    if (act(m.id, m.act)) ch = true;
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
    virt() ? friendBooks(r) : S.book = newBook(r, me.id);
}
const newBook = (r, owner) => ({ owner, round: r.round, turn: 0, stage: 'count', endAt: Date.now() + 3000, ink: {}, deal: r.deal[owner], order: r.order, cfg: r.cfg });

/* ---------- 연습 모드 (혼자, 인터넷 연결 없이) ----------
   friends: 나는 한 자리에 앉고 나머지는 컴퓨터. 스케치북이 실제처럼 돌아옴
   all:     스케치북 한 권을 들고 모든 사람 역할을 차례로 해 봄 */
const FRIENDS = ['지우', '하준', '서연', '도윤', '수아', '민재', '예린'];
const heldBy = (r, turn) => r.order.find(p => at(r.order, p.id, route(r.order.length)[turn]).id === me.id).id;
function friendBooks(r) {
  S.books = {};
  for (const p of r.order) {
    const b = S.books[p.id] = newBook(r, p.id);
    for (const t of route(r.order.length)) if (t.k === 'draw' && at(r.order, p.id, t).id !== me.id) b.ink[b.deal.pieces[t.i]] = '@';   // '@' = 컴퓨터가 그린 칸
  }
  S.book = S.books[heldBy(r, 0)];
}
function swapBook() {                           // 내 것은 넘기고, 이번 차례에 내게 오는 것을 받음
  const o = S.book; S.books[o.owner] = o;
  S.book = S.books[heldBy(o, o.turn)]; S.book.turn = o.turn;
}
function practice() {
  const o = BG.load('bg.mosaic.practice', {});
  S = { code: '', host: true, practice: o.mode || 'friends', bags: {}, book: null, room: { code: '', v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: [], out: [], order: [], deal: {}, results: {}, cfg: { sec: o.sec || 30, level: o.level || 1 } } };
  crew(o.n || 4); persist(); status(0); render();
}
const crew = n => { const my = BG.load('bg.names', []), nm = my[0] || (me.name && me.name !== '나' ? me.name : '민준'), L = [nm]; for (let i = 1; i < n; i++) L.push(my[i] && !L.includes(my[i]) ? my[i] : FRIENDS.find(f => !L.includes(f) && !my.includes(f)) || FRIENDS.find(f => !L.includes(f)) || i + 1 + '번'); S.room.players = L.map((name, i) => ({ id: i ? 'bot' + (i - 1) : me.id, name })); relevel(LV()); };
const relevel = lv => { BG.save('bg.lv', lv); const L = S.room.players.filter(p => isCom(p.id)); L.forEach(p => { delete p.lv; delete p.sk; }); L.forEach(p => Object.assign(p, B.roll(lv, L))); };
function addCom() { const P = S.room.players; let n = 1; while (P.some(p => p.id === 'com' + n)) n++; const nm = FRIENDS.find(f => !P.some(p => p.name.replace('(컴)', '') === f)) || '컴퓨터' + n; P.push({ id: 'com' + n, name: nm + '(컴)', ...B.roll(LV(), P) }); }
const NEAR = { 가방: '책가방', 꿀벌: '벌', 개구리: '청개구리', 곰: '곰돌이', 사슴: '루돌프', 학교: '초등학교', 트리: '크리스마스트리' };
/* 컴퓨터의 답: 실력에 따라 스물에 한 번에서 열에 일곱 번까지 맞히고, 가끔 비슷하게 씀 */
const botGuess = k => NEAR[k] && Math.random() < .2 ? NEAR[k] : Math.random() < .04 + .66 * B.q * B.q ? k : window.W.wrong(k);
const W2 = (g, w) => { const k = answersOf(w)[0], a = window.W.get(g), b = window.W.get(k); return NEAR[k] === g || !!(a && b && a.h.some(h => b.h.includes(h))); };   // 답이 비밀코드와 관련 있는지
const botVote = v => window.W.same(v.guess, answersOf(v.w)[0]) ? B.ok(.92) : Math.random() < (NEAR[answersOf(v.w)[0]] === v.guess ? .5 : W2(v.guess, v.w) ? .12 : .03);
function practiceSetup() {
  const r = S.room, n = r.players.length;
  const seg = (k, list, now) => `<div class="seg">${list.map(([v, t]) => `<button data-p="${k}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="box"><div><h2>혼자 연습하기</h2><p class="mute">방을 만들지 않고 이 기기 하나로 해 봐요.</p></div>
    <div><b>연습 방식</b>${seg('mode', [['friends', '컴퓨터와 하기'], ['split', '모두 내가 하기'], ['all', '한 권 따라가기']], S.practice)}
    <p style="margin-top:8px">${S.practice === 'split' ? `태블릿 ${n}대를 한 화면에 나눠 놓고 모두 직접 조작해요. 맞히기와 투표까지 실제 게임과 똑같이 움직여요.` : S.practice === 'friends' ? '나는 한 사람만 맡고, 나머지 칸은 컴퓨터가 그려요. 스케치북을 넘겨받으며 그리고 마지막에 비밀코드를 맞혀요.' : '스케치북 한 권을 들고 그리는 사람부터 맞히는 사람까지 혼자 다 해 봐요. 진짜 게임과 화면 순서가 똑같아요.'}</p></div>
    <div><b>인원 (나 포함)</b>${seg('n', [3, 4, 5, 6, 7].map(x => [x, x + '명']), n)}</div>
    <div><div class="nmh"><b>이름</b>${S.ren ? '' : '<button type="button" class="txt" id="ren">이름 바꾸기</button>'}</div>${S.ren ? `<div class="names" style="margin-top:8px">${r.players.map((p, i) => `<label class="nmf"><small>${S.practice === 'friends' ? i ? '컴퓨터 ' + i : '나' : i + 1 + '번'}</small><input class="in" id="nm${i}" maxlength="8" autocomplete="off" value="${esc(p.name)}"></label>`).join('')}</div>` : `<p class="nms">${r.players.map((p, i) => `<span>${esc(p.name)}${!i && S.practice === 'friends' ? ' (나)' : ''}</span>`).join('')}</p>`}</div>
    ${S.practice === 'friends' ? `<div><b>컴퓨터 레벨</b>${seg('com', [1, 2, 3, 4, 5].map(x => [x, x]), LV())}<p class="mute" style="margin-top:6px">1이 가장 서툴고 5가 가장 잘해요. 같은 레벨이라도 컴퓨터마다 솜씨가 조금씩 달라요.</p></div>` : ''}
    <div><b>단어 단계</b>${seg('level', LEVELS.map(x => [x, x + '단계']), levelOf(r))}</div>
    <div><b>한 차례 시간</b>${seg('sec', [20, 30, 45, 60].map(x => [x, x + '초']), r.cfg.sec)}</div>
    <p>${share(n)}</p>
    <p class="mute">정답을 비슷하게 써 보면(곰 → 곰돌이) 인정 투표도 연습할 수 있어요.</p>
    <button class="btn go wide" id="go">연습 시작</button><button class="btn how-b wide" id="howm">▶ 설명 보기</button><button class="txt" id="out">연습 끝내기</button><p class="mute" style="font-size:14px;text-align:center">버전 ${esc(BG.version)}</p></div>`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const k = b.dataset.p, v = b.dataset.v;
    if (k === 'mode') S.practice = v; else if (k === 'n') crew(+v); else if (k === 'com') relevel(+v); else if (k === 'level') r.cfg.level = +v; else r.cfg.sec = +v;
    BG.save('bg.mosaic.practice', { mode: S.practice, n: r.players.length, sec: r.cfg.sec, level: levelOf(r) }); persist(); render();
  });
  const names = () => { r.players.forEach((p, i) => { const x = $('#nm' + i), v = x?.value.trim().slice(0, 8); if (v && !r.players.some(q => q !== p && q.name === v)) p.name = v; }); if (S.ren) BG.save('bg.names', r.players.map(p => p.name)); };
  r.players.forEach((p, i) => { if ($('#nm' + i)) $('#nm' + i).onchange = () => { names(); persist(); }; }); if ($('#ren')) $('#ren').onclick = () => { S.ren = true; render(); };
  $('#howm').onclick = () => HOWTO.open(HOWG);
  $('#go').onclick = () => { names(); S.practice === 'split' ? splitScreen() : startRound(); }; $('#out').onclick = () => leave();
}

/* 화면 나누기: 실제 게임 화면을 사람 수만큼 띄우고, 중계 서버 대신 이 페이지가 서로 이어 줌 */
let stopSplit = null;
function splitScreen() {
  const ps = S.room.players.map((p, i) => ({ id: 'sim' + i, name: p.name })), n = ps.length, sec = S.room.cfg.sec, level = levelOf(S.room), foot = $('#score');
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
    if (m.sim === 'ready') { ready.add(i); if (ready.size === n) for (let j = n - 1; j >= 0; j--) post(j, { sim: 'init', design: document.documentElement.dataset.design, me: ps[j], host: j === 0, players: ps, sec, level }); }
    else if (m.sim === 'net') fr.forEach((_, j) => j !== i && post(j, { sim: 'net', m: m.m }));
    else if (m.sim === 'stage') { stage[i] = m.stage; $('span', cells[i]).textContent = m.who ? `지금 ${m.who}` : ''; cells[i].dataset.s = m.stage; cells[i].classList.toggle('turn', !!m.turn); step(); }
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
const report = () => { const b = S?.book; if (SIM && b) toParent({ sim: 'stage', stage: S.room.phase === 'play' ? b.stage : '', who: S.room.phase === 'play' ? holder(b).name : '', turn: S.room.phase === 'play' && S.room.turn?.id === me.id && S.room.turn.stage !== 'result' }); };
function simBoot() {
  document.body.classList.add('sim');
  addEventListener('message', e => {
    if (e.source !== parent) return; const m = e.data;
    if (m?.sim === 'init') {
      BG.applyDesign(m.design); me = m.me; net = { send: x => toParent({ sim: 'net', m: x }), close() { } };
      S = { code: 'SIM', host: m.host, bags: {}, book: null, room: m.host ? { code: 'SIM', v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: m.players, out: [], order: [], deal: {}, results: {}, cfg: { sec: m.sec, level: m.level } } : null };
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
  net?.close(); net = null; clearInterval(beat); clearInterval(tick); clearTimeout(joinFail); clearTimeout(botT);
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
  S = { code, host: true, bags: {}, book: null, room: { code, v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: [{ ...me }], out: [], order: [], deal: {}, results: {}, cfg: { sec: 30, level: 1 } } };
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
    ${pre ? '' : '<button type="button" class="btn how-b wide" id="howm">▶ 설명 보기</button>'}
    ${pre ? '' : '<p class="mute">방장 화면의 QR을 기기 카메라로 비추면 코드가 자동으로 들어가요.</p>'}</form>`;
  const err = t => $('.err').textContent = t, named = () => setName($('#name').value) || (err('이름을 먼저 써 주세요.'), $('#name').focus(), '');
  $('#code').oninput = e => { if (!e.isComposing) e.target.value = cleanCode(e.target.value); };
  if ($('#howm')) $('#howm').onclick = () => HOWTO.open(HOWG);
  if ($('#solo')) $('#solo').onclick = () => { setName($('#name').value); practice(); };
  if ($('#mk')) $('#mk').onclick = () => named() && create();
  $('#f').onsubmit = e => { e.preventDefault(); if (!named()) return; const c = cleanCode($('#code').value); c.length === 6 ? join(c) : err('방 코드 6자리를 써 주세요.'); };
}
function lobby() {
  const r = S.room, n = r.players.length, host = S.host, top = app.scrollTop;
  let qr = '';
  if (host) { const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0] + '#' + r.code); q.make(); qr = q.createSvgTag({ scalable: true, margin: 0 }); }
  app.innerHTML = `<div class="box">
    <div class="invite">${SIM ? '' : host ? `<div class="qr">${qr}</div>` : ''}<div ${SIM ? 'hidden' : ''}><p>방 코드</p><p class="codeview">${esc(r.code)}</p><p class="mute">${host ? 'QR을 카메라로 비추거나 코드를 입력하면 들어와요.' : `방장이 순서를 정하고 시작할 때까지 기다려요. 단어는 ${levelOf(r)}단계예요.`}</p></div></div>
    <div><h3 style="font-size:23px;margin-bottom:8px">순서 (${n}명)</h3><ol class="list">${r.players.map((p, i) => `<li class="surf"><span class="n">${i + 1}</span><b>${esc(p.name)}${p.id === me.id ? ' (나)' : ''}</b>${p.lv ? host ? `<select class="lvsel" data-l="${i}" aria-label="${esc(p.name)} 레벨">${[1, 2, 3, 4, 5].map(k => `<option value="${k}" ${k === p.lv ? 'selected' : ''}>레벨 ${k}</option>`).join('')}</select>` : `<span class="mute">레벨 ${p.lv}</span>` : ''}${host && (isCom(p.id) || p.id === me.id) ? `<button class="ic" data-rn="${i}" aria-label="${esc(p.name)} 이름 바꾸기">✎</button>` : ''}${host ? `<button class="ic" data-m="${i},-1" aria-label="${esc(p.name)} 위로" ${i ? '' : 'disabled'}>▲</button><button class="ic" data-m="${i},1" aria-label="${esc(p.name)} 아래로" ${i < n - 1 ? '' : 'disabled'}>▼</button>${p.id !== me.id ? `<button class="ic" data-k="${i}" aria-label="${esc(p.name)} 내보내기">✕</button>` : ''}` : ''}</li>`).join('')}</ol>
    <p class="mute" style="margin-top:8px">${r.players.some(p => isCom(p.id)) ? '컴퓨터가 함께하면 태블릿은 돌리지 않아요. 각자 자기 태블릿을 들고 있으면 스케치북이 화면으로 넘어와요.<br>' : ''}스케치북은 1번 → 2번 → … 순서로 넘기고, 마지막 사람은 1번에게 넘겨요.</p></div>
    ${host && n < MAXP ? '<div class="surf addcom"><p><b>사람이 모자라나요?</b><br><span class="mute">컴퓨터가 빈자리를 맡아 그리고 맞혀요.</span></p><button class="btn" id="com">컴퓨터 추가</button></div>' : ''}
    ${host ? `<div><b>단어 단계</b>${levelPick(r)}</div><div><b>한 차례 시간</b><div class="seg">${[20, 30, 45, 60].map(s => `<button data-s="${s}" aria-pressed="${r.cfg.sec === s}">${s}초</button>`).join('')}</div></div>
    <p>${n < 2 ? '두 명 이상 모이면 시작할 수 있어요.' : share(n)}</p>
    <button class="btn go wide" id="go" ${n < 2 ? 'disabled' : ''}>게임 시작</button>` : ''}
    ${r.round && host ? '<button class="txt" id="zero">누계 점수를 0점으로</button>' : ''}
    <button class="txt" id="out">방 나가기</button></div>`;
  app.scrollTop = top;
  $('#out').onclick = askLeave;
  if (!host) return;
  $('#go').onclick = startRound; wireLevel(r); if ($('#com')) $('#com').onclick = () => { addCom(); changed(); };
  app.querySelectorAll('[data-l]').forEach(x => x.onchange = () => { const p = r.players[+x.dataset.l], lv = +x.value; BG.save('bg.lv', lv); delete p.lv; Object.assign(p, B.roll(lv, r.players)); changed(); });
  if ($('#zero')) $('#zero').onclick = () => { r.score = 0; r.pts = {}; changed(); };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.m.split(',').map(Number); [r.players[i], r.players[i + d]] = [r.players[i + d], r.players[i]]; changed(); });
  app.querySelectorAll('[data-rn]').forEach(b => b.onclick = async () => { const p = r.players[+b.dataset.rn], com = isCom(p.id), v = await BG.dialog(`<form><h2>이름 바꾸기</h2><label class="f" style="margin-top:12px">${com ? '컴퓨터' : '내'} 이름<input class="in" maxlength="8" autocomplete="off" value="${esc(p.name.replace('(컴)', ''))}"></label><div class="row" style="margin-top:16px"><button type="button" class="btn sub" data-x>취소</button><button class="btn go">바꾸기</button></div></form>`, (d, close) => { const i = d.querySelector('input'); i.select(); d.querySelector('form').onsubmit = e => { e.preventDefault(); close(i.value); }; }), n = String(v || '').trim().slice(0, 8), full = n + (com ? '(컴)' : ''); if (!n || r.players.some(q => q !== p && q.name === full)) return; p.name = full; if (!com) setName(n); changed(); });
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const p = r.players.splice(+b.dataset.k, 1)[0]; if (!isCom(p.id)) r.out.push(p.id); changed(); });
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
    for (const s of book.ink[i] === '@' ? comPic(book.deal.w, i, painter(book, i)) : book.ink[i] || []) stroke(x, s, 0);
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
let audio;
function beep(f, d = .15) {
  if (SIM) return;
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.15, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch { }
}

/* ---------- 화면: 차례 ---------- */
let ro = null, paused = false, lastT = 0;
const holdTime = b => { const n = Date.now(); if (paused) b.endAt += n - lastT; lastT = n; };
/* 스케치북 모양: 위에는 스프링, 왼쪽에는 1~6번 인덱스. now는 지금 그리는 번호(흰색) */
const bookHtml = (canvas, now) => `<div class="book"><div class="idx" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === now ? 'now' : ''}">${i + 1}</i>`).join('')}</div><div class="leaf"><div class="coil" aria-hidden="true"></div>${canvas}</div></div>`;
function drawScreen() {
  const b = S.book, st = stepOf(b), piece = b.deal.pieces[st.i], who = holder(b), ink = b.ink[piece] ||= [];
  app.innerHTML = `<div class="play"><div class="info"><div class="secret">비밀코드 (${esc(who.name)}, ${st.i + 1}/6)<strong>${esc(b.deal.w)}</strong></div><div class="sec" role="timer"></div><div class="tbar"><i></i></div></div>
    <div class="stage">${bookHtml('<canvas id="cv" aria-label="그림 그리는 칸"></canvas>', st.i)}</div>
    <div class="tools"><button data-t="thin">가는 펜</button><button data-t="bold">굵은 펜</button><button data-t="era">지우개</button><button id="undo">되돌리기</button><button class="end" id="end">다 그렸어요</button></div></div>`;
  const cv = $('#cv'), stage = $('.stage'), PENS = { thin: [45, 0], bold: [110, 0], era: [230, 1] };
  const view = [0, 0, W, H]; let tool = 'thin', cur = null, pid = null;
  const fit = () => {
    const aw = stage.clientWidth - 48, ah = stage.clientHeight - 50;   // 인덱스·스프링·테두리 자리를 뺌
    if (aw < 20 || ah < 20) return;
    const k = Math.min(aw / W, ah / H);              // 항상 스케치북 전체를 보여 줘서 내 칸이 어디인지 알 수 있게 함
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
  const b = S.book, st = stepOf(b), fin = st.k === 'guess', skip = st.k === 'skip', fr = virt();
  const next = holder(b), prev = holder(b, -1), was = stepOf(b, -1).k === 'skip', nm = p => esc(p.name);
  const nth = st.k === 'draw' ? route(b.order.length).slice(0, b.turn).filter(t => t.k === 'draw' && t.seat === st.seat).length + 1 : 0;
  let head, text = fin ? '6칸을 다 그렸어요. 받은 사람이 버튼을 눌러 주세요.' : '받은 사람이 버튼을 누르면 바로 시간이 흘러요.', btn = fin ? '맞힐 준비 완료' : '다음 그리기', help, warn = false;
  if (fr) {                                     // 나는 한 자리에 있고, 스케치북이 나에게 옴
    const got = S.books[heldBy(b, b.turn)];
    if (skip) {
      warn = true; btn = '넘기기'; head = '내가 맞힐 스케치북이<br>왔어요'; text = `그리지 말고 <b>${nm(at(got.order, got.owner, stepOf(b, 1)))}</b> 님에게 넘겨주세요.`;
      help = `${b.order.length}명이라 6칸을 채우려면 스케치북이 한 바퀴를 넘게 돌아요. 내가 맞힐 스케치북은 비밀코드를 보면 안 되니까 그냥 넘겨요.`;
    } else {
      head = fin ? '내가 맞힐<br>스케치북을 받았어요' : '다음 스케치북을<br>받았어요';
      help = fin ? '내가 한 번도 그리지 않은 스케치북이에요. 차례가 오면 비밀코드를 맞혀요.' : (was ? '' : `내가 그리던 스케치북은 ${nm(next)} 님에게 갔어요. `) + '앞사람이 그린 칸은 가려져 있어요.';
    }
  } else if (was) {
    warn = true; head = `${nm(prev)} 님은<br>그리지 마세요`; text = `${nm(prev)} 님이 나중에 맞힐 스케치북이에요.<br>그리지 말고 <b>${nm(next)}</b> 님에게 넘겨주세요.`;
    help = `이제 ${nm(next)} 님 역할이에요.`;
  } else {
    head = `${nm(next)} 님에게<br>넘겨주세요`;
    if (skip) { btn = '받았어요'; text = '받은 사람이 버튼을 눌러 주세요.'; }
    help = `지금부터 ${nm(next)} 님 역할이에요. ` + (fin ? '실제로는 모두 준비되면 1번부터 한 명씩 맞혀요.' : skip ? '' : '앞에서 그린 칸은 가려져서 보이지 않아요.');
  }
  app.innerHTML = `<div class="pass${warn ? ' warn' : ''}"><div class="box surf">${tabs(b)}<h2>${head}</h2><p style="font-size:18px">${text}</p>
    <button class="btn go" id="nx" disabled style="font-size:26px;min-height:72px;padding:12px 34px">${btn}</button>${nth > 1 ? `<p>${fr ? '내가' : nm(next) + ' 님이'} 그리는 ${nth}번째 칸이에요.</p>` : ''}${tip(help)}<button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button></div></div>`;
  setTimeout(() => { if ($('#nx')) $('#nx').disabled = false; }, SIM ? 250 : 1200);   // 그리던 손이 실수로 누르는 것 방지
  $('#nx').onclick = () => {
    if (fr) swapBook();
    if (skip) { S.book.turn++; S.book.stage = 'pass'; persist(); render(); }
    else if (fin) getReady(); else beginTurn();
  };
  $('#out').onclick = askLeave;
}
function getReady() {
  const b = S.book; b.stage = 'ready';
  if (S.room.mix) { const mix = {}; for (const p of b.order) { const k = S.books[p.id]; for (const i in k.ink) if (k.ink[i] !== '@' && painter(k, +i).id === me.id) (mix[p.id] ||= {})[i] = packOne(k.ink[i]); } S.mine = { round: b.round, mix }; if (S.host) takePic(me.id, S.mine); }
  else if (S.practice === 'friends') for (const p of S.room.order) takePic(p.id, { round: b.round, ink: pack(S.books[p.id]) });
  else if (S.host) takePic(me.id, { round: b.round, ink: pack(b) });
  if (S.host) changed(); else { persist(); hello(); render(); }
}
const outBtn = () => `<button class="txt" id="out">${S.practice ? '연습 끝내기' : '방 나가기'}</button>`;
function waitScreen() {
  const r = S.room, L = unready(), all = r.mix ? r.order.filter(p => !isCom(p.id)).length : Object.keys(r.deal).length;
  app.innerHTML = `<div class="pass"><div class="box surf"><h2>맞힐 준비가<br>됐어요</h2><p style="font-size:18px">모두 준비되면 1번부터 한 명씩 맞혀요. (${all - L.length}/${all})</p>
    ${L.length ? `<p class="mute">아직 그리는 ${r.mix ? '사람' : '스케치북'}: ${L.map(p => esc(p.name)).join(', ')}</p>` : ''}
    ${S.host && L.length && !r.force ? '<button class="txt" id="fs">기다리지 않고 맞히기 시작</button>' : ''}${outBtn()}</div></div>`;
  $('#out').onclick = askLeave;
  if ($('#fs')) $('#fs').onclick = async () => { if (await BG.confirm('먼저 시작할까요?', '아직 그리는 스케치북은 준비되는 대로 맞혀요.', '시작')) { r.force = true; openNext(); changed(); } };
}
/* 모두가 누르는 '다음' 버튼. 연습 가운데 혼자 하는 두 방식은 한 번만 누르면 됨 */
const nextBtn = (id, label, L) => { const n = ` (${L.length}/${here().length}명)`; return S.practice ? `<button class="btn go wide" id="${id}">${label}</button>` : L.includes(me.id) || myAct() ? `<button class="btn go wide" disabled>눌렀어요${n}</button><p class="mute" data-rest>모두 누르면 넘어가요.</p>` : `<button class="btn go wide" id="${id}">${label}${n}</button><p class="mute" data-rest>모두 누르면 넘어가요.</p>`; };
const forceBtn = L => S.host && !S.practice && L.includes(me.id) ? '<button class="txt" id="fn">응답이 없으면 넘어가기</button>' : '';
const wireForce = () => { if ($('#fn')) $('#fn').onclick = async () => { const k = shown; if (await BG.confirm('기다리지 않고 넘어갈까요?', '아직 누르지 않은 사람이 있어요.', '넘어가기') && k === shown) { allNext(true); changed(); } }; };
/* 맞히는 차례: 모든 기기에 같은 그림. 맞힐 사람의 기기에만 답 쓰는 칸이 나옴 */
function turnScreen() {
  const r = S.room, t = r.turn, V = voters(t), wait = myAct(), all = S.practice === 'all', mineTurn = all || (S.practice || r.mix ? t.gid : t.id) === me.id, who = esc(t.who), top = app.scrollTop;
  const asker = all ? V.find(p => !t.voted.includes(p.id)) : V.find(p => p.id === me.id && !t.voted.includes(p.id)), good = t.st === 'ok' || t.st === 'vote';
  const chips = `<ol class="chips">${r.order.filter(p => r.deal[bookOf(p.id)]).map((p, i) => { const x = r.results[bookOf(p.id)]; return `<li class="${p.id === t.gid ? 'now' : ''}">${all ? '' : i + 1 + ' '}${esc(p.name)}${x ? (x.st === 'no' ? ' ✕' : ' ○') : ''}</li>`; }).join('')}</ol>`;
  const pair = `<div class="versus"><div class="surf">${who} 님의 답<strong>${esc(t.guess) || '모르겠어요'}</strong></div><div class="surf">비밀코드<strong>${esc(t.w)}</strong></div></div>`;
  const h = (x, c) => `<h2 ${c ? `style="color:var(--${c})"` : ''}>${x}</h2>`;
  let ui;
  if (t.stage === 'guess') ui = mineTurn ? `<form id="af"><label class="f" style="margin:0 0 10px">${who} 님, 무엇을 그린 걸까요?<input class="in" id="ans" autocomplete="off" maxlength="20" placeholder="비밀코드" ${wait ? 'disabled' : ''}></label><p class="err" role="alert"></p><button class="btn go wide" ${wait ? 'disabled' : ''}>${wait ? '보내는 중…' : '정답 확인'}</button></form><button class="txt" id="giveup" ${wait ? 'disabled' : ''}>모르겠어요</button>`
    : `${h(`${who} 님이<br>맞히고 있어요`)}<p>그림을 함께 봐요. 답은 말하지 마세요.</p>`;
  else if (t.stage === 'ask') ui = h('오답이에요', 'coral') + pair + (mineTurn ? `<p style="font-size:19px"><b>정답 인정 여부를 투표에 부치겠습니까?</b></p><div class="row"><button class="btn" id="yes" ${wait ? 'disabled' : ''}>예</button><button class="btn sub" id="no" ${wait ? 'disabled' : ''}>아니요</button></div>` : `<p>${who} 님이 투표에 부칠지 정하고 있어요.</p>`) + '<p class="mute" data-vt>15초 안에 고르지 않으면 투표하지 않아요.</p>';
  else if (t.stage === 'vote') ui = h('정답으로 인정할까요?') + pair + (asker && !wait ? `<p><b>${esc(all || S.practice || r.mix ? asker.name : guesser(r.order, me.id).name)}</b> 님이 골라 주세요.</p><div class="row"><button class="btn" id="y">인정하기</button><button class="btn go" id="n">오답</button></div>`
    : `<p style="font-size:18px">${V.some(p => p.id === me.id) ? '투표했어요.' : '다른 사람들이 투표하고 있어요.'} (${t.voted.length}/${V.length}명)</p>`) + '<p class="mute" data-vt>15초 안에 고르지 않으면 기권이에요.</p><p class="mute">모두 투표하면 결과가 나와요. 누가 무엇을 골랐는지는 나오지 않아요.</p>';
  else ui = h({ ok: '정답! +1점', vote: '인정! +1점', no: t.yes == null ? '아쉬워요' : '인정되지 않았어요' }[t.st], good ? 'blue' : 'coral') + pair + (t.yes == null ? '' : `<p style="font-size:19px">인정 <b>${t.yes}표</b>, 오답 <b>${t.no}표</b></p>`)
    + nextBtn('vn', queue().length ? `다음 차례: ${esc(guesser(r.order, queue()[0]).name)} 님` : '결과 보기', t.nx);
  app.innerHTML = `<div class="box vote"><div class="pic">${bookHtml(`<canvas role="img" aria-label="${esc(t.owner)} 님 스케치북의 그림"></canvas>`)}</div><div class="vq">${chips}${ui}
    ${S.host && !S.practice && t.stage !== 'result' && !(mineTurn && t.stage !== 'vote') ? '<button class="txt" id="sk">응답이 없으면 넘어가기</button>' : ''}${t.stage === 'result' ? forceBtn(t.nx) : ''}</div></div>`;
  let ink = {}; try { ink = unpack(t.ink); } catch { }
  const cv = $('.pic canvas'); cv.width = 1200; cv.height = 900; paint(cv, { deal: { type: t.type }, ink }, [0, 0, W, H], null); app.scrollTop = top;
  const on = (id, f) => { if ($(id)) $(id).onclick = f; }, dev = S.practice ? t.id : me.id;
  if ($('#af')) $('#af').onsubmit = e => { e.preventDefault(); const g = $('#ans').value; if (!norm(g)) return $('.err').textContent = '답을 써 주세요.'; send({ do: 'answer', guess: g }, dev); };
  on('#giveup', async () => { if (await BG.confirm('답을 내지 않을까요?', '이 스케치북은 틀린 것으로 해요.', '모르겠어요') && S?.room.turn === t) send({ do: 'answer', guess: '' }, dev); });
  on('#yes', () => send({ do: 'ask', yes: true }, dev)); on('#no', () => send({ do: 'ask', yes: false }, dev));
  on('#y', () => send({ do: 'vote', yes: true }, asker.id)); on('#n', () => send({ do: 'vote', yes: false }, asker.id));
  on('#vn', () => S.practice ? nextTurn() : send({ do: 'next' })); wireForce();
  on('#sk', async () => { if (await BG.confirm('기다리지 않고 넘어갈까요?', t.stage === 'vote' ? '고르지 않은 사람은 인정하지 않은 것으로 계산해요.' : '이 스케치북은 틀린 것으로 해요.', '넘어가기') && r.turn === t && t.stage !== 'result') { t.w = r.deal[t.id].w; t.stage === 'vote' ? countVotes(true) : endAct('no'); changed(); } });
}
function doneScreen() {                         // 모두 맞힌 뒤
  const r = S.room, L = r.order.map(p => [p, r.results[bookOf(p.id)], r.deal[bookOf(p.id)]]).filter(x => x[1]), ok = L.filter(x => x[1].st !== 'no').length, owner = r.order.find(p => p.id === S.book.owner), top = app.scrollTop;
  app.innerHTML = `<div class="box"><h2>${r.round}라운드 결과</h2>${S.practice === 'friends' ? '' : `<p class="mute">이번 단어: ${r.level}단계</p>`}<p style="font-size:19px">스케치북 ${L.length}권 중 <b>${ok}권</b>을 맞혔어요.</p>
    <ol class="list">${L.map(([p, x, d]) => `<li class="surf"><b>${esc(p.name)}</b><span class="mute" style="text-align:right">${esc(d.w)}${x.st === 'ok' ? '' : `, 쓴 답: ${esc(x.guess) || '없음'}`}</span><span class="n" style="${x.st === 'no' ? 'background:var(--field);color:var(--mute)' : ''}">${x.st === 'no' ? '0' : '+1'}</span></li>`).join('')}</ol>
    ${S.practice ? tip('실제로는 기기를 주인에게 돌려주고 다음 라운드를 시작해요.') : r.mix ? '' : `<p><b>${esc(owner.name)}</b> 님에게 이 기기를 돌려주세요.</p>`}
    ${S.host ? `${S.practice === 'friends' ? '' : `<div><b>다음 라운드 단어 단계</b>${levelPick(r)}</div>`}${nextBtn('nr', S.practice ? '한 번 더 연습' : '다음 라운드', r.nx)}${forceBtn(r.nx)}<button class="btn sub wide" id="lb">${S.practice ? '연습 설정 바꾸기' : '대기실로 (순서 바꾸기)'}</button>` : `<p>다음 단어는 ${levelOf(r)}단계예요.</p>${nextBtn('nr', '다음 라운드', r.nx)}`}${outBtn()}</div>`;
  app.scrollTop = top; $('#out').onclick = askLeave;
  wireLevel(r);
  if ($('#nr')) $('#nr').onclick = () => S.practice ? startRound() : send({ do: 'round' }); if ($('#lb')) $('#lb').onclick = () => { r.phase = 'lobby'; changed(); }; wireForce();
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
  // 다른 기기 소식이 와도 그리던 화면이나 쓰던 답은 다시 그리지 않음
  const t = r.turn, wait = b.stage === 'ready' && b.round === r.round;
  const key = !wait ? [b.round, b.turn, b.stage].join() : t ? [t.key, t.stage, t.voted.length, t.nx.length, !!myAct(), t.stage === 'vote' ? r.players.length : ''].join() : r.over ? 'over' + r.v + !!myAct() : 'wait' + r.v;
  setTimeout(() => HELP.show(app, { stage: wait ? t?.stage || 'wait' : b.stage, k: key }, 'mosaic'));
  if (key === shown) return; if (t && wait && !shown.startsWith(t.key)) app.scrollTop = 0;
  shown = key; ro?.disconnect(); clearInterval(tick);
  if (wait) return t ? turnScreen() : r.over ? doneScreen() : waitScreen();
  ({ count: countScreen, draw: drawScreen, pass: passScreen })[b.stage]();
}

/* 플레이 보조 단추 */
if (!SIM) { const q = document.createElement('button'), f = () => q.setAttribute('aria-pressed', HELP.on()); q.id = 'hlpb'; q.className = 'txt'; q.style.cssText = 'border-radius:12px;padding:0 10px;min-height:38px;text-decoration:none;font-weight:800'; q.textContent = '도움'; q.setAttribute('aria-label', '플레이 보조 켜고 끄기'); f(); q.onclick = () => { BG.save('bg.help', !HELP.on()); f(); const e = document.getElementById('hlp'); if (!HELP.on() && e) e.hidden = true; else HELP.show(app, { stage: S?.room?.turn?.stage || S?.book?.stage, k: shown }, 'mosaic'); }; $('#net').before(q); }
/* ---------- 설명 보기 ---------- 진짜 화면을 장면마다 차려서 보여 줌 */
const HOWG = { key: 'mosaic', title: '모자이크', panel: SIM_PAGE };
function howFilm() {
  me = { id: 'howme', name: '민준' };
  const base = () => { clearInterval(tick); clearTimeout(botT); S = { code: '', host: true, practice: 'friends', bags: {}, book: null, room: { code: '', v: 1, phase: 'lobby', round: 0, score: 0, pts: {}, players: [], out: [], order: [], deal: {}, results: {}, cfg: { sec: 30, level: 1 } } }; S.room.players = [{ id: me.id, name: '민준' }, ...['서연', '도윤', '지우'].map((name, i) => ({ id: 'bot' + i, name, ...B.roll(5, []) }))]; startRound(); clearTimeout(botT); shown = ''; },
    still = () => { clearInterval(tick); clearTimeout(botT); }, show = (turn, stage) => { base(); const b = S.book; b.turn = turn; b.stage = stage; b.endAt = Date.now() + 30000; render(); still(); },
    turn = f => { base(); const r = S.room, b = S.book, id = r.order.find(p => guesser(r.order, p.id).id === me.id).id; b.stage = 'ready'; for (const p of r.order) { r.ready.push(p.id); S.inks[p.id] = ['@', '@', '@', '@', '@', '@'].map((_, i) => packOne(comPic(r.deal[p.id].w, i, r.order[1]))); } r.turn = null; const g = guesser(r.order, id); r.turn = { key: r.round + ':' + id, id, gid: g.id, who: g.name, owner: r.order.find(p => p.id === id).name, type: r.deal[id].type, ink: S.inks[id], stage: 'guess', guess: '', w: '', voted: [], nx: [] }; f?.(r.turn, r); shown = ''; render(); still(); };
  let word = '';
  HOWTO.run(HOWG, { film: [
    { show: () => show(0, 'draw'), t: '*모자이크*는 비밀코드를 여섯 조각으로 나눠 그리고 맞히는 협력 게임이에요. @{.stage}사람마다 스케치북이 한 권씩 있어요. 스케치북은 *여섯 칸*으로 나뉘어 있어요.', h: '.stage' },
    { show: () => show(0, 'draw'), t: '@{.secret}내 스케치북의 비밀코드예요. 나만 볼 수 있어요. @{.stage}이 그림을 여섯 조각으로 나누었다고 생각하고, *열린 칸에 들어갈 부분만* 그려요. 강아지를 그린다면 이 칸에는 귀만 들어갈 수도 있겠죠? 시간이 정해져 있으니 서둘러요.', h: '.secret', after: () => { const b = S.book; b.ink[b.deal.pieces[0]] = '@'; shown = ''; drawScreen(); still(); }, u: '내 칸을 그렸어요. 소리 내어 읽으면 안 돼요!' },
    { show: () => show(1, 'pass'), t: '시간이 끝나면 스케치북을 *옆 사람에게* 넘겨요. 받은 사람은 그 스케치북의 비밀코드를 보고 다음 칸을 그려요.', u: '앞사람이 그린 칸은 가려져 있어서 볼 수 없어요. 그래서 다 모았을 때 *엉뚱한 그림*이 되기도 해요!' },
    { show: () => turn((t, r) => { word = answersOf(r.deal[t.id].w)[0]; }), t: '여섯 칸이 차면 한 명씩 맞혀요. 그 스케치북을 *한 번도 그리지 않은 사람*이 여섯 조각 그림을 보고 답을 써요.', get p() { return [['#ans', word], '#af .go']; }, after: () => still(), u: '맞히면 *1점*을 얻어요!' },
    { show: () => turn((t, r) => { t.guess = '비슷한 말'; t.w = r.deal[t.id].w; t.gid = r.order[1].id; t.who = r.order[1].name; t.stage = 'vote'; }), t: '답이 똑같지 않으면 *투표*를 부탁할 수 있어요. 모두 고르고, 절반이 넘게 인정해야 해요.', h: '.vq' },
    { show: () => turn((t, r) => { r.order.forEach((p, i) => r.results[p.id] = { st: i % 3 === 2 ? 'no' : 'ok', guess: i % 3 === 2 ? '' : r.deal[p.id].w, who: guesser(r.order, p.id).name }); r.turn = null; r.over = true; }), t: '모든 스케치북을 맞히면 라운드가 끝나요. *함께 모은 점수*를 확인하고 다음 라운드로 넘어가요!' },
  ] });
}

/* ---------- 시작 ---------- */
if (HOWP) howFilm();
else if (SIM) simBoot();
else {
BG.guardHome($('#home'), { playing: () => !!S && !(S.practice && S.room?.phase === 'lobby' && !stopSplit), reset: async () => { const s = S, n = net; S = null; clearInterval(beat); persist(); if (n && s) { await n.send(s.host ? { t: 'end' } : { t: 'bye', id: me.id }); await new Promise(r => setTimeout(r, 250)); } } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && net) S.host ? push() : hello(); });
const old = BG.kept(SAVE), want = cleanCode(decodeURIComponent(location.hash.slice(1)));
if (old?.room && Date.now() - old.at < 6 * 3600e3 && (!want || want === old.code)) { S = old; sync(); S.practice ? status(0) : connect(); render(); tend(); }
else menu();
addEventListener('hashchange', () => { if (!S) menu(); else if (cleanCode(location.hash.slice(1)) !== S.code) location.reload(); });
}
}
