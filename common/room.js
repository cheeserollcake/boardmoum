/* 여러 게임이 함께 쓰는 뼈대
   방 만들기(코드·QR), 순서, 시간, 태블릿 한 대로 돌려 하기, 화면 나누기 연습.
   방장 기기만 전체 상태(G)를 갖고, 각자에게는 그 사람이 볼 수 있는 것(view)만 보냄.

   playGame({
     key, title, min, max, rules: [글], options: [{ key, label, values: [[값, 글]], def }],
     start(players, cfg, old) → G          새 판. old는 직전 G
     act(G, pid, a) → 바뀌면 true           누른 것 처리. 글자를 돌려주면 그 사람에게 알림으로 보임
     pending(G) → [pid]                     지금 해야 할 일이 있는 사람
     view(G, pid) → 그 사람에게 보일 것      { over: true }면 끝난 화면
     html(V, api), wire(el, V, api)         그리기
     skip(G, pid)                           응답 없는 사람 건너뛰기
     patch(el, V, api) → bool               바뀐 곳만 고쳐 그리기(없어도 됨)
     open: true                             모두 보여도 되는 게임(한 대로 할 때 가림 화면 없음)
     noLocal: true                          태블릿 한 대로는 할 수 없는 게임
     timeout(G), expire(V, api)             시간이 다 됐을 때 (방장 / 각자 기기)
   })
   시간은 G.until(끝나는 때)과 G.total(전체 초)로 정함 */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const normText = x => String(x ?? '').normalize('NFC').replace(/\s/g, '').toLowerCase();
const PRACTICE = parent !== window && /^#(sim-\d+|how)$/.test(location.hash), ME = PRACTICE ? '' : ' (나)';   // 연습의 나눈 화면에서는 '나'를 쓰지 않고 이름만 보여 줌
const FACE = ['#e2574c', '#3f7fd6', '#2f9e5b', '#e59a1c', '#8b5fd0', '#1c99a3', '#d64f97', '#7a8494', '#a0672f', '#5a6b2f'], FACE_SVG = i => `<svg class="av" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M4.500 33Q7 23 20 23T35.500 33A19 19 0 0 1 4.500 33Z" fill="${FACE[i % 10]}"/><circle cx="20" cy="16" r="8.500" fill="#f7d3ae"/><path d="${['M11 16Q10 6 20 6T29 16Q26 11 20 11T11 16Z', 'M10.500 21Q8 5 20 5.500T29.500 21L27 14Q21 13 17 10Q15 14 12.500 14Z', 'M11 14L12 7L16 9L20 5L24 9L28 7L29 14Q20 9 11 14Z'][i % 3]}" fill="${['#4a3323', '#2b2430', '#8a5426', '#3a2a1c'][i % 4]}"/><circle cx="17" cy="17" r="1.200"/><circle cx="23" cy="17" r="1.200"/><path d="M17 20.300Q20 22.500 23 20.300" fill="none" stroke="#9a4a30" stroke-width="1.300" stroke-linecap="round"/><circle cx="20" cy="20" r="19" fill="none" stroke="${FACE[i % 10]}" stroke-width="2"/></svg>`;
/* 둘러앉기: 탁자 틀(u.table)을 쓰지 않는 게임도 가운데 판을 두고 둘러앉음. 이름표에 점수와 지금 할 사람을 함께 보임. V.ppl 이름, V.mi 내 번호 */
const RING = /^(chameleon|codenames|eraser|fakeartist|grabmic|jinxo|justone|mahe|schoolclue|streamsmetro|telestration|wavelength|soclover|owlsecret)$/;
function ring(key, V, html) {
  const P = V.ppl, N = P?.length || 0; if (!RING.test(key) || N < 2 || V.over && key === 'telestration') return html;
  const esc = BG.esc, me = Math.max(0, V.mi ?? 0), pts = Object.fromEntries((V.score?.each || []).map(([a, b]) => [a, b])), now = V.wait || [], dp = !/data-p=/.test(html), S = ['', 't', 'lr', 'ltr', 'lttr', 'ltttr', 'llttrr', 'lltttrr', 'llttttrr', 'lltttttrr'][N - 1] ?? 'll' + 't'.repeat(Math.max(1, N - 5)) + 'rr';
  const one = (i, m) => `<div class="rz-s ${m ? 'me' : ''} ${now.includes(P[i]) && !V.over ? 'now' : ''} ${V.tm ? 'tm-' + V.tm[i] : ''}" ${dp ? `data-p="${i}"` : ''}>${FACE_SVG(i)}<span>${esc(P[i])}${m ? ME : ''}</span>${pts[P[i]] != null ? `<b>${esc(pts[P[i]])}</b>` : ''}</div>`, G = { l: '', t: '', r: '' }; [...S].forEach((c, k) => G[c] += one((me + k + 1) % N));
  return `<div class="rz q${N}"><div class="rz-l">${G.l}</div><div class="rz-t">${G.t}</div><div class="rz-r">${G.r}</div><div class="rz-c g">${html}</div><div class="rz-m">${one(me, true)}</div></div>`;
}
const cut = (x, n = 20) => String(x ?? '').trim().replace(/\s+/g, ' ').slice(0, n);
/* 답 인정 투표. 투표할 사람이 모두 골라야 끝나고, 절반을 넘어야 인정(동점은 인정 안 함). votes: { 사람: true 인정 / false 오답 / null 건너뜀 } */
const VOTE = {
  left: (votes, who) => who.filter(p => !(p in votes)), won: (votes, who) => who.filter(p => votes[p] === true).length * 2 > who.length,
  text(votes) { const a = Object.values(votes), y = a.filter(v => v === true).length, n = a.filter(v => v === false).length, z = a.length - y - n; return `투표 결과: 인정 ${y}표, 오답 ${n}표${z ? `, 안 고름 ${z}명` : ''}`; },
  RULE: '답이 똑같지 않으면 투표로 정해요. 모두 골라야 끝나고, 절반이 넘게 인정해야 정답이에요. 동점이면 인정되지 않아요.',
};
const LEVEL_OPT = { key: 'level', label: '단어 단계', values: [[1, '1단계'], [2, '2단계'], [3, '3단계']], def: 1 };
/* 그림: 1000x750 좌표. 획 { c: 색, w: 굵기, p: [x,y,...] } */
function paintInk(cv, strokes) {
  const x = cv.getContext('2d'), k = cv.width / 1000; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  x.setTransform(k, 0, 0, k, 0, 0); x.lineCap = x.lineJoin = 'round';
  for (const s of strokes || []) {
    if (!Array.isArray(s?.p)) continue; x.strokeStyle = x.fillStyle = /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : '#16233d'; x.lineWidth = Math.min(80, +s.w || 9); x.beginPath();
    if (s.p.length < 3) { x.arc(+s.p[0] || 0, +s.p[1] || 0, x.lineWidth / 2, 0, 7); x.fill(); continue; }
    x.moveTo(s.p[0], s.p[1]); for (let i = 2; i < s.p.length; i += 2) x.lineTo(s.p[i], s.p[i + 1]); x.stroke();
  }
}
const slimInk = (ink, max = 42000) => { for (let step = 1; step < 9 && JSON.stringify(ink).length > max; step++) ink = ink.map(s => ({ ...s, p: s.p.filter((_, i) => { const k = i >> 1; return k % 2 === 0 || k === (s.p.length >> 1) - 1; }) })); return ink; };

function playGame(game) {
  const $ = (s, r = document) => r.querySelector(s), app = $('#app'), foot = $('#score'), { esc } = BG, KEY = 'bg.room.' + game.key, MAXP = game.max;
  const SIM = parent !== window && /^#sim-\d+$/.test(location.hash), PAGE = game.panel || location.href.split('#')[0];
  const START = Math.min(game.max, Math.max(game.min, 4));
  let composing = false, me = SIM ? { id: '', name: '' } : BG.load('bg.mosaic.me', null) || { id: BG.rid(6), name: '' };
  let drawn = '', S = null, net = null, beat = null, links = 0, joinT = null, sentAt = 0, last = '', busy = false, dirty = false, until = 0, expired = false, paused = false, toastT = null;
  const FRIENDS = ['지우', '하준', '서연', '도윤', '수아', '민재', '예린', '시우', '채원', '건우', '나은', '도현', '민서'];
  const saveMe = () => { if (!SIM) BG.save('bg.mosaic.me', me); }; saveMe();
  const persist = () => { if (SIM) return; if (S) { S.at = Date.now(); BG.keep(KEY, S); } else BG.keep(KEY, null); };
  const toParent = m => SIM && parent.postMessage(m, '*');
  const defaults = () => Object.fromEntries((game.options || []).map(o => [o.key, o.def]));
  const setName = n => { me.name = cut(n, 8); saveMe(); return me.name; };

  /* ---------- 컴퓨터 자리 ---------- 사람이 모자라면 방장 기기가 대신 맡음. 번호는 com으로 시작 */
  const isCom = id => /^com\d+$/.test(id), BOTOK = () => !!window.BOT?.[game.key], comOn = () => !!S?.host && (S.phase === 'lobby' ? S.players : S.order).some(p => isCom(p.id));
  function addCom() { if (S.players.length >= MAXP || !comOk(S.cfg)) return; let n = 1; while (S.players.some(p => p.id === 'com' + n)) n++; const nm = FRIENDS.find(f => !S.players.some(p => p.name.replace('(컴)', '') === f)) || '컴퓨터' + n; S.players.push({ id: 'com' + n, name: nm + '(컴)', ...roll() }); }
  const LV = () => BG.load('bg.lv', 3), roll = (lv = LV()) => window.B ? B.roll(lv, S.players) : {}, relevel = lv => { BG.save('bg.lv', lv); S.players.forEach(p => { if (isCom(p.id)) { delete p.lv; delete p.sk; Object.assign(p, roll(lv)); } }); };
  const lvSeg = () => `<div><b>컴퓨터 레벨</b><div class="seg">${[1, 2, 3, 4, 5].map(k => `<button type="button" data-lv="${k}" aria-pressed="${k === LV()}">${k}</button>`).join('')}</div><p class="mute" style="margin-top:6px">1이 가장 쉽고 5가 가장 어려워요. 같은 레벨이라도 컴퓨터마다 실력과 버릇이 조금씩 달라요.</p></div>`;

  /* ---------- 방장: 상태와 보내기 ---------- */
  const timeLeft = () => S.G?.until ? Math.max(0, S.G.until - Date.now()) : null;
  const names = L => L.map(id => S.players.find(p => p.id === id)?.name || S.order.find(p => p.id === id)?.name).filter(Boolean);
  const roomInfo = () => ({ phase: S.phase, players: S.players, cfg: S.cfg, out: S.out, snd: S.snd, mv: S.mv });
  /* 한 라운드가 끝나 쉬는 때(stage가 result나 end): 방에 있는 모두가 '다음'을 눌러야 넘어감. S.nx = { a: 누른 것, ids: 누른 사람 } */
  const resting = () => S.phase === 'play' && !S.local && !game.ownNext && ['result', 'end'].includes(S.G.stage) && !game.pending(S.G).length;
  const resting0 = () => ['result', 'end', 'over'].includes(S.G.stage);
  const here = () => S.order.filter(p => S.players.some(x => x.id === p.id)).map(p => p.id);
  const pend = () => resting() ? here().filter(id => !S.nx?.ids.includes(id)) : game.pending(S.G);
  function ready(id, a) {
    if (a) { if (!game.act(JSON.parse(JSON.stringify(S.G)), id, a)) return false; if (S.nx?.a && JSON.stringify(S.nx.a) !== JSON.stringify(a)) S.nx = null; }   // 이미 지난 라운드의 것은 무시
    S.nx ||= { a: null, ids: [] }; if (a) S.nx.a = a; if (!S.nx.ids.includes(id)) S.nx.ids.push(id); return allReady();
  }
  function allReady() { if (S.nx?.a && !pend().length) { const { a, ids } = S.nx; S.nx = null; game.act(S.G, ids[0], a); S.mv = { n: Date.now() + Math.random(), i: -1, a: 'next' }; } return true; }
  const viewOf = pid => S.phase === 'play' && S.order.some(p => p.id === pid) ? { ...game.view(S.G, pid), wait: names(pend()), mine: pend().includes(pid), ppl: S.order.map(p => p.name), mi: S.order.findIndex(p => p.id === pid), ...(resting() ? { nxAll: [!!S.nx?.ids.includes(pid), here().length - pend().length, here().length] } : {}) } : null;
  const sendTo = p => net?.send({ t: 'v', to: p.id, n: S.n, room: roomInfo(), V: viewOf(p.id), left: timeLeft(), ack: S.acks[p.id] || 0, note: S.notes[p.id] || null });
  function push() { if (!S?.host || !net) return; sentAt = Date.now(); S.players.forEach(p => p.id !== me.id && !isCom(p.id) && sendTo(p)); }
  function changed() { S.n++; persist(); push(); draw(); }
  function doAct(pid, a) {
    if (S.phase !== 'play' || !S.order.some(p => p.id === pid) || !a) return false;
    const st0 = S.G.stage; let r; try { r = a.do === 'next' && resting() ? ready(pid, a) : game.act(S.G, pid, a); } catch (e) { console.error(e); return false; }
    if (typeof r === 'string') { if (pid === me.id || S.local) toast(r); else S.notes[pid] = { id: Date.now(), text: r }; return true; }
    if (r) mark(pid, a, st0); return !!r;
  }
  let mvSeen = 0; const mark = (pid, a, st0) => { S.mv = { n: Date.now() + Math.random(), i: S.order.findIndex(p => p.id === pid), a: a.do }; const s = window.soundOf?.(game.key, a, S.G, S.order.findIndex(p => p.id === pid), st0); if (s) S.snd = { n: Date.now(), s }; };
  function start() {
    S.order = S.players.map(p => ({ ...p })); S.phase = 'play'; S.bm = {}; think = {}; seenN = -1; S.cur = null; S.covered = false; S.pads = {}; S.notes = {}; S.nx = null;
    S.G = game.start(S.order, { ...S.cfg, local: !!S.local }, S.G); changed();
  }
  const toLobby = () => { if (S.vs) { const n = S.players.length, cfg = S.cfg; S = hostState({ setup: true, cfg }); crew(n); status(0); persist(); last = ''; return draw(); } S.phase = 'lobby'; changed(); };
  function onMsg(m) {
    if (!S) return;
    if (S.host) {
      if (typeof m.id !== 'string') return; let ch = false;
      if (m.t === 'bye') { if (S.players.some(p => p.id === m.id)) { S.players = S.players.filter(p => p.id !== m.id); if (S.phase === 'play' && resting()) allReady(); changed(); } return; }
      if (m.t !== 'hi') return;
      if (S.phase === 'lobby' && S.players.length >= MAXP && !S.out.includes(m.id) && !S.players.some(p => p.id === m.id)) { const i = S.players.findLastIndex(p => isCom(p.id)); if (i >= 0) S.players.splice(i, 1); }   // 자리가 없으면 컴퓨터가 비켜 줌
      if (!S.players.some(p => p.id === m.id) && !S.out.includes(m.id) && S.players.length < MAXP) {
        const base = cut(m.name, 8) || '친구'; let name = base, n = 2; while (S.players.some(p => p.name === name)) name = base + n++;
        const was = S.order.find(p => p.id === m.id); S.players.push({ id: m.id, name: was?.name || name }); ch = true;
      }
      for (const x of Array.isArray(m.acts) ? m.acts : []) if (x.n > (S.acks[m.id] || 0)) { S.acks[m.id] = x.n; doAct(m.id, x.a); ch = true; }
      if (ch) changed(); else if (m.n !== S.n) { const p = S.players.find(p => p.id === m.id); p ? sendTo(p) : net.send({ t: 'no', to: m.id, out: S.out.includes(m.id) }); }
    } else if (m.to && m.to !== me.id) return;
    else if (m.t === 'v') {
      if (S.room && m.n < S.n) return; clearTimeout(joinT);
      S.n = m.n; S.room = m.room; S.V = m.V; until = m.left == null ? 0 : Date.now() + m.left; expired = false;
      S.q = S.q.filter(x => x.n > m.ack); if (m.note && m.note.id !== S.note) { S.note = m.note.id; toast(m.note.text); }
      persist(); draw();
    } else if (m.t === 'no') leave(m.out ? '방장이 방에서 내보냈어요.' : '방이 가득 찼어요.');
    else if (m.t === 'end') leave('방장이 방을 닫았어요.');
  }
  const hello = () => net?.send({ t: 'hi', id: me.id, name: me.name, n: S.room ? S.n : -1, acts: S.q });
  function send(a, as) {
    if (S.host) { if (doAct(as || (S.local ? S.cur : me.id), a)) changed(); }
    else { S.seq = (S.seq || 0) + 1; S.q.push({ n: Date.now() * 10 + S.seq % 10, a }); persist(); hello(); }
  }
  function status(n) { links = n; if (S?.vs) return vsBar(); $('#net').textContent = S?.local ? '' : S?.setup ? '연습 모드' : S ? (n ? '연결됨' : '연결 중…') : ''; $('#out').hidden = !S; }
  /* ---------- 컴퓨터와 하기 ---------- 나는 방장이고 나머지는 이 기기가 대신 함 */
  let fast = BG.load('bg.fast', false), think = {}, seenN = -1;
  function versus() {
    const players = [], cfg = S.cfg; S.players.forEach((p, i) => players.push({ id: i ? 'com' + i : me.id, name: p.name, ...(i ? B.roll(LV(), players) : {}) })); S = hostState({ vs: true, players, cfg, bm: {} }); think = {}; seenN = -1; paused = false; last = ''; status(0); start();
  }
  function vsBar() {
    $('#out').hidden = false; $('#net').innerHTML = `<button class="txt" id="vsp" aria-pressed="${paused}">${paused ? '계속' : '멈춤'}</button> <button class="txt" id="vsf" aria-pressed="${fast}">${fast ? '천천히' : '빠르게'}</button>`;
    $('#vsp').onclick = () => { paused = !paused; vsBar(); }; $('#vsf').onclick = () => { fast = !fast; BG.save('bg.fast', fast); think = {}; vsBar(); };
  }
  function botAct(id, i, brain) {
    const M = (S.bm ||= {})[id] ||= {}; let a = null, r = false; B.as(S.order[i], id); if (B.r() < B.slip(brain) && !brain.live?.(S.G)) { game.skip(S.G, id); return true; }   // 서툰 컴퓨터의 실수
    try { a = brain.act(S.G, i, M, { id, g: game, ids: S.order.map(p => p.id) }); } catch (e) { console.error('bot', game.key, e); a = undefined; }
    if (a === null) return false; if (a) { var st0 = S.G.stage; try { r = game.act(S.G, id, a); } catch (e) { console.error(e); r = false; } }
    if (r === true) { mark(id, a, st0); return true; } if (window.BOTLOG) window.BOTLOG(game.key, S.G.stage, JSON.stringify(a), r); if (brain.live) return false; game.skip(S.G, id); return true;   // 잘못된 행동이면 아무거나 골라 멈추지 않게 함
  }
  function bots() {
    if (!S?.host || S.phase !== 'play' || paused || busy || !comOn() || Date.now() < Math.max(BG.holdT || 0, S.G?.hold || 0) || document.getElementById('how')) return; const brain = window.BOT?.[game.key], now = Date.now(), k = fast ? .35 : 1; if (!brain) return;
    if (resting()) { const L = pend().filter(isCom); if (L.length && !think.rest) think.rest = now + 700 * k; else if (L.length && now > think.rest) { think = {}; L.forEach(id => ready(id)); changed(); } return; } delete think.rest;
    if (seenN !== S.n) { seenN = S.n; if (brain.see) S.order.forEach((p, i) => isCom(p.id) && (B.as(p, p.id), brain.see(S.G, i, S.bm[p.id] ||= {}))); }
    const L = (brain.live?.(S.G) ? S.order.map(p => p.id) : pend()).filter(isCom); for (const id in think) if (!L.includes(id)) delete think[id];
    for (const id of shuffle(L)) {
      const i = S.order.findIndex(p => p.id === id); if (!(id in think)) { B.as(S.order[i], id); think[id] = now + (brain.delay ? brain.delay(S.G, i) : 900 + Math.random() * 900) * k * (brain.live?.(S.G) ? 1 : B.pace(brain)); }
      else if (now >= think[id]) { delete think[id]; if (botAct(id, i, brain)) return changed(); think[id] = now + 450 * k; }
    }
  }
  setInterval(bots, 150);
  async function connect() {
    const code = S.code; net?.close(); net = null; status(0);
    const n = await openNet(code, onMsg, k => { status(k); if (k) S?.host ? push() : S && hello(); }, game.key);
    if (S?.code !== code) return n.close(); net = n; clearInterval(beat); beat = setInterval(() => { if (S && !S.host) hello(); }, 3000);
  }
  function leave(msg) { split.stop?.(); split.stop = null; net?.close(); net = null; clearInterval(beat); clearTimeout(joinT); S = null; persist(); status(0); last = ''; window.FIN?.hide(); SND.music(false); foot.hidden = true; if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); menu(msg); }
  async function askLeave() {
    if (S.setup && !split.stop) return leave();
    if (!await BG.confirm('나갈까요?', S.setup || S.local || S.host ? '지금 하던 게임이 사라져요.' : '이 방에서 나가요.', '나가기')) return;
    if (net) await net.send(S.host ? { t: 'end' } : { t: 'bye', id: me.id }); leave();
  }
  const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789', all = A + N; let c; do c = Array.from(crypto.getRandomValues(new Uint32Array(6)), n => all[n % all.length]).join(''); while (!/[A-Z]/.test(c) || !/\d/.test(c)); return c; };
  let heard = 0; const listen = (snd, V) => { if (snd && snd.n !== heard) { const old = !heard && Date.now() - snd.n > 4000; heard = snd.n; if (!old) playSound(snd.s); } else if (V.mine && !listen.mine && !V.over && V.wait?.length === 1 && !SIM) SND.play('turn', 0, 900); listen.mine = V.mine; };
  const hostState = (x = {}) => ({ host: true, n: 1, phase: 'lobby', players: [{ ...me }], order: [], out: [], acks: {}, notes: {}, pads: {}, cfg: { ...defaults(), ...BG.load(KEY + '.cfg', {}) }, G: null, ...x });
  const create = () => { S = hostState({ code: newCode() }); persist(); connect(); draw(); };
  function join(code) {
    S = { code, host: false, n: -1, room: null, V: null, q: [], pads: {} }; connect(); draw();
    joinT = setTimeout(() => S && !S.room && leave(links ? '방을 찾지 못했어요. 코드가 맞는지, 방장 화면이 켜져 있는지 확인하세요.' : '인터넷에 연결하지 못했어요. 와이파이를 확인하거나 다른 네트워크에서 해 보세요.'), 15000);
  }

  /* ---------- 처음, 대기실, 설정 ---------- */
  const cleanCode = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const rulesBox = open => `<details class="rules surf" ${open ? 'open' : ''}><summary>글로 읽는 규칙</summary><ol>${game.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></details>`;
  const howBtn = () => window.HOWTO?.has(game) ? '<button type="button" class="btn how-b wide" data-how>▶ 설명 보기</button>' : '', wireHow = () => app.querySelectorAll('[data-how]').forEach(b => b.onclick = () => HOWTO.open(game));
  const optBox = cfg => (game.options || []).filter(o => !o.when || o.when(cfg)).map(o => `<div><b>${esc(o.label)}</b><div class="seg">${o.values.map(([v, t]) => `<button type="button" data-o="${o.key}" data-v="${esc(v)}" aria-pressed="${cfg[o.key] === v}">${esc(t)}</button>`).join('')}</div></div>`).join('');
  const wireOpt = () => app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = game.options.find(x => x.key === b.dataset.o); S.cfg[o.key] = o.values.find(x => String(x[0]) === b.dataset.v)[0]; if (!SIM) BG.save(KEY + '.cfg', S.cfg); if (!comOk(S.cfg)) S.players = S.players.filter(p => !isCom(p.id)); S.local || S.setup ? (persist(), last = '', draw()) : changed(); });
  function menu(msg = '') {
    if (game.demo) { S = hostState({ setup: true, solo: BG.load('bg.solo', false) }); crew(START); status(0); return draw(); }
    const pre = cleanCode(decodeURIComponent(location.hash.slice(1)));
    app.innerHTML = `<form class="box" id="f"><h2>${pre ? '방에 들어가기' : esc(game.title)}</h2><p class="err" role="alert">${esc(msg)}</p>
      <label class="f" style="margin:0">이름<input class="in" id="name" maxlength="8" autocomplete="off" value="${esc(me.name)}"></label>
      ${pre ? '' : `<button type="button" class="btn go wide" id="mk">방 만들기</button>`}
      <label class="f" style="margin:0">방 코드<input class="in" id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="6자리" style="letter-spacing:.15em;font-size:24px;font-weight:700" value="${esc(pre)}"></label>
      <button class="btn wide">코드로 들어가기</button>
      ${pre ? '' : `<div class="or"${game.noLocal ? ' style="grid-template-columns:1fr"' : ''}>${game.noLocal ? '' : '<button type="button" class="btn sub" id="one">태블릿 한 대로 하기</button>'}<button type="button" class="btn sub" id="solo">혼자 연습하기</button></div>`}${howBtn()}${rulesBox()}</form>`; wireHow();
    const err = t => $('.err').textContent = t, named = () => setName($('#name').value) || (err('이름을 먼저 써 주세요.'), $('#name').focus(), '');
    $('#code').oninput = e => { if (!e.isComposing) e.target.value = cleanCode(e.target.value); };
    if (!pre) {
      $('#mk').onclick = () => named() && create();
      if ($('#one')) $('#one').onclick = () => { setName($('#name').value); S = hostState({ local: true }); crew(START); status(0); persist(); draw(); };
      $('#solo').onclick = () => { setName($('#name').value); S = hostState({ setup: true, solo: BG.load('bg.solo', false) }); crew(START); status(0); draw(); };
    }
    $('#f').onsubmit = e => { e.preventDefault(); if (!named()) return; const c = cleanCode($('#code').value); c.length === 6 ? join(c) : err('방 코드 6자리를 써 주세요.'); };
  }
  const NMS = () => BG.load('bg.names', []), crew = n => { const old = S.players.filter(p => !isCom(p.id)), my = NMS(), nm = my[0] || (me.name && me.name !== '나' ? me.name : '민준'), L = [nm]; for (let i = 1; i < n; i++) L.push(my[i] && !L.includes(my[i]) ? my[i] : FRIENDS.find(f => !L.includes(f) && !my.includes(f)) || FRIENDS.find(f => !L.includes(f)) || i + 1 + '번'); S.players = L.map((name, i) => old[i] && old[i].id.startsWith('p') ? old[i] : { id: 'p' + i, name }); };
  const keepNames = () => { if (!SIM) BG.save('bg.names', S.players.map(p => p.name.replace('(컴)', ''))); };
  /* 이름 바꾸기 대화상자 */
  const rename = async p => { const com = isCom(p.id), v = await BG.dialog(`<form><h2>이름 바꾸기</h2><label class="f" style="margin-top:12px">${com ? '컴퓨터' : '내'} 이름<input class="in" id="rn" maxlength="8" autocomplete="off" value="${esc(p.name.replace('(컴)', ''))}"></label><div class="row" style="margin-top:16px"><button type="button" class="btn sub" data-x>취소</button><button class="btn go">바꾸기</button></div></form>`, (d, close) => { const i = d.querySelector('input'); i.select(); d.querySelector('form').onsubmit = e => { e.preventDefault(); close(i.value); }; }), n = cut(v, 8); if (!n) return; const full = n + (com ? '(컴)' : ''); if (S.players.some(q => q !== p && q.name === full)) return toast('같은 이름이 있어요.'); p.name = full; if (p.id === me.id) { me.name = n; saveMe(); } changed(); };
  function setupScreen() {                        // 태블릿 한 대로 하기, 혼자 연습하기의 시작 전 화면
    const n = S.players.length, top = app.scrollTop, cnt = []; for (let i = game.min; i <= Math.min(game.max, 10); i++) cnt.push(i);
    app.innerHTML = `<div class="box"><div><h2>${S.local ? '태블릿 한 대로 하기' : '혼자 연습하기'}</h2><p class="mute">${S.local ? '차례가 된 사람에게 태블릿을 넘기며 해요. 시간제한은 없어요.' : S.solo ? `태블릿 ${n}대를 한 화면에 나눠 놓고 모두 직접 조작해요. 실제 게임과 똑같이 움직여요.` : `나는 한 사람만 맡고, 나머지 ${n - 1}명은 컴퓨터가 규칙에 맞게 알아서 해요.`}</p></div>
      ${S.local ? '' : `<div><b>연습 방식</b><div class="seg"><button type="button" data-vs="1" aria-pressed="${!S.solo}">컴퓨터와 하기</button><button type="button" data-vs="0" aria-pressed="${!!S.solo}">모두 내가 하기</button></div></div>`}
      ${game.demo ? `<div><b>디자인</b><div class="seg"><button data-ds="glass" aria-pressed="${document.documentElement.dataset.design !== 'clay'}">글래스모피즘</button><button data-ds="clay" aria-pressed="${document.documentElement.dataset.design === 'clay'}">클레이</button></div></div>` : ''}
      <div><b>인원</b><div class="seg" style="flex-wrap:wrap">${cnt.map(x => `<button type="button" style="flex:1 0 44px" data-n="${x}" aria-pressed="${x === n}">${x}명</button>`).join('')}</div></div>
      ${S.local && BOTOK() && comOk(S.cfg) ? `<div><b>이 중 컴퓨터</b><div class="seg" style="flex-wrap:wrap">${Array.from({ length: n }, (_, k) => `<button type="button" style="flex:1 0 44px" data-cm="${k}" aria-pressed="${k === S.players.filter(p => isCom(p.id)).length}">${k ? k + '명' : '없음'}</button>`).join('')}</div></div>` : ''}
      ${(S.local ? S.players.some(p => isCom(p.id)) : !S.solo) ? lvSeg() : ''}
      <div><div class="nmh"><b>이름</b>${S.local || S.ren ? '' : '<button type="button" class="txt" id="ren">이름 바꾸기</button>'}</div>${S.local || S.ren ? `<div class="names" style="margin-top:8px">${S.players.map((p, i) => `<label class="nmf"><small>${S.local ? i + 1 + '번' : i ? S.solo ? i + 1 + '번' : '컴퓨터 ' + i : S.solo ? '1번' : '나'}</small><input class="in" id="nm${i}" maxlength="8" autocomplete="off" value="${esc(p.name)}"></label>`).join('')}</div>` : `<p class="nms">${S.players.map((p, i) => `<span>${esc(p.name)}${!i && !S.solo ? ' (나)' : ''}</span>`).join('')}</p>`}</div>
      ${optBox(S.cfg)}${!S.local && !S.solo && !comOk(S.cfg) ? `<p class="mute">${esc(game.comNo)} ‘모두 내가 하기’를 골라요.</p>` : ''}<button class="btn go wide" id="go" ${!S.local && !S.solo && !comOk(S.cfg) ? 'disabled' : ''}>${S.local ? '게임 시작' : '연습 시작'}</button>${howBtn()}${rulesBox()}</div>`; wireHow();
    app.scrollTop = top; wireOpt();
    app.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { BG.applyDesign(b.dataset.ds); BG.save('bg.settings', { design: b.dataset.ds }); last = ''; draw(); });
    app.querySelectorAll('[data-vs]').forEach(b => b.onclick = () => { S.solo = b.dataset.vs === '0'; BG.save('bg.solo', S.solo); last = ''; persist(); draw(); });
    app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { relevel(+b.dataset.lv); last = ''; persist(); draw(); });
    app.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { const k = +b.dataset.cm, n = S.players.length; S.players = S.players.filter(p => !isCom(p.id)); crew(n); S.players.length = n - k; for (let i = 0; i < k; i++) addCom(); last = ''; persist(); draw(); });
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { crew(+b.dataset.n); last = ''; persist(); draw(); });
    S.players.forEach((p, i) => { const x = $('#nm' + i); if (x) x.onchange = () => { p.name = cut(x.value, 8) || (i + 1) + '번'; keepNames(); persist(); }; });
    if ($('#ren')) $('#ren').onclick = () => { S.ren = true; last = ''; draw(); };
    $('#go').onclick = () => { S.players.forEach((p, i) => { const x = $('#nm' + i); if (x) p.name = cut(x.value, 8) || (i + 1) + '번'; }); keepNames(); S.local ? start() : S.solo ? split() : versus(); };
  }
  const comOk = cfg => !game.comOk || game.comOk(cfg);
  function lobby(room) {
    const P = room.players, n = P.length, host = S.host, top = app.scrollTop; let qr = '';
    if (host && !SIM) { const q = qrcode(0, 'M'); q.addData(PAGE + '#' + S.code); q.make(); qr = q.createSvgTag({ scalable: true, margin: 0 }); }
    app.innerHTML = `<div class="box">${SIM ? '' : `<div class="invite">${host ? `<div class="qr">${qr}</div>` : ''}<div><p>방 코드</p><p class="codeview">${esc(S.code)}</p><p class="mute">${host ? 'QR을 카메라로 비추거나 코드를 입력하면 들어와요.' : '방장이 순서를 정하고 시작할 때까지 기다려요.'}</p></div></div>`}
      <div><h3 style="font-size:20px;margin-bottom:8px">순서 (${n}명)</h3><ol class="list">${P.map((p, i) => `<li class="surf"><span class="n">${i + 1}</span><b>${esc(p.name)}${p.id === me.id ? ' (나)' : ''}</b>${host && (isCom(p.id) || p.id === me.id) ? `<button class="ic" data-rn="${i}" aria-label="${esc(p.name)} 이름 바꾸기">✎</button>` : ''}${p.lv ? host ? `<select class="lvsel" data-l="${i}" aria-label="${esc(p.name)} 레벨">${[1, 2, 3, 4, 5].map(k => `<option value="${k}" ${k === p.lv ? 'selected' : ''}>레벨 ${k}</option>`).join('')}</select>` : `<span class="mute">레벨 ${p.lv}</span>` : ''}${host ? `<button class="ic" data-m="${i},-1" aria-label="${esc(p.name)} 위로" ${i ? '' : 'disabled'}>▲</button><button class="ic" data-m="${i},1" aria-label="${esc(p.name)} 아래로" ${i < n - 1 ? '' : 'disabled'}>▼</button>${p.id !== me.id ? `<button class="ic" data-k="${i}" aria-label="${esc(p.name)} 내보내기">✕</button>` : ''}` : ''}</li>`).join('')}</ol></div>
      ${host && BOTOK() && !comOk(S.cfg) ? `<p class="mute">${esc(game.comNo || '')}</p>` : host && BOTOK() && n < MAXP ? `<div class="surf addcom"><p><b>사람이 모자라나요?</b><br><span class="mute">컴퓨터가 빈자리를 맡아 함께 해요.</span></p><button class="btn" id="com">컴퓨터 추가</button></div>` : ''}
      ${host ? `${optBox(S.cfg)}<button class="btn go wide" id="go" ${n < game.min ? 'disabled' : ''}>${n < game.min ? `${game.min}명부터 할 수 있어요` : '게임 시작'}</button>` : ''}${howBtn()}${rulesBox()}</div>`; wireHow();
    app.scrollTop = top; if (!host) return; wireOpt(); $('#go').onclick = start; if ($('#com')) $('#com').onclick = () => { addCom(); changed(); };
    app.querySelectorAll('[data-l]').forEach(x => x.onchange = () => { const p = S.players[+x.dataset.l], lv = +x.value; BG.save('bg.lv', lv); delete p.lv; Object.assign(p, roll(lv)); changed(); });
    app.querySelectorAll('[data-rn]').forEach(b => b.onclick = () => rename(S.players[+b.dataset.rn]));
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.m.split(',').map(Number); [S.players[i], S.players[i + d]] = [S.players[i + d], S.players[i]]; changed(); });
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const p = S.players.splice(+b.dataset.k, 1)[0]; if (!isCom(p.id)) { S.out.push(p.id); net?.send({ t: 'no', to: p.id, out: true }); } changed(); });
  }

  /* ---------- 게임 화면 ---------- */
  function toast(t) { let e = $('#toast'); if (!e) { e = document.createElement('p'); e.id = 'toast'; e.role = 'alert'; e.className = 'surf'; document.body.append(e); } e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 3200); }
  function scoreBar(V) {
    const s = V?.score; foot.hidden = SIM || !s;
    if (SIM) { if (S.host) toParent({ sim: 'score', s: s || null }); } else if (s) foot.innerHTML = scoreHtml(s, V.ppl);
  }
  const scoreHtml = (s, P) => { if (P && RING.test(game.key)) s = { ...s, each: (s.each || []).filter(([a]) => !P.includes(a)) }; return scoreHtml0(s); }, scoreHtml0 = s => `<b>${esc(s.label)}${s.total == null ? '' : ` <span class="score">${esc(s.total)}</span>`}</b><span class="each">${(s.each || []).map(([a, b]) => `<span>${esc(a)} ${esc(b)}</span>`).join('')}</span>`;
  function pad(box, key, o = {}) {                // 그림판. o.one: 한 획만, o.base: 먼저 그려진 것, o.color
    const ink = S.pads[key] ||= [], cv = document.createElement('canvas'); box.append(cv); let cur = null, pid = null, pen = 9, col = o.color || '#16233d';
    const all = () => [...(o.base || []), ...ink], paint = () => paintInk(cv, all());
    const fit = () => { const k = Math.min((box.clientWidth - 12) / 1000, (Math.max(box.clientHeight, 150) - 14) / 750), d = Math.min(3, devicePixelRatio || 1); if (k <= 0) return; cv.style.width = 1000 * k + 'px'; cv.style.height = 750 * k + 'px'; cv.width = 1000 * k * d; cv.height = 750 * k * d; paint(); };
    new ResizeObserver(fit).observe(box); fit();
    const pt = e => { const q = cv.getBoundingClientRect(); return [Math.round((e.clientX - q.left) / q.width * 1000), Math.round((e.clientY - q.top) / q.height * 750)]; };
    cv.onpointerdown = e => { if (pid !== null || e.button) return; e.preventDefault(); if (o.one) ink.length = 0; pid = e.pointerId; busy = true; try { cv.setPointerCapture(pid); } catch { } cur = { c: col, w: pen, p: pt(e) }; ink.push(cur); paint(); };
    cv.onpointermove = e => { if (e.pointerId !== pid) return; const L = e.getCoalescedEvents?.(); for (const c of L?.length ? L : [e]) { const [a, b] = pt(c), n = cur.p.length; if (Math.hypot(a - cur.p[n - 2], b - cur.p[n - 1]) > 4) cur.p.push(a, b); } paint(); };
    cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== pid) return; pid = null; busy = false; persist(); o.change?.(ink); if (dirty) { dirty = false; draw(); } };
    return { ink, tool: (c, w) => { col = c; pen = w; }, undo: () => { ink.pop(); paint(); persist(); o.change?.(ink); }, clear: () => { ink.length = 0; paint(); persist(); o.change?.(ink); } };
  }
  const show = (box, ink) => { const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 750; cv.style.cssText = 'max-width:calc(100% - 10px);max-height:min(52dvh,560px);width:auto;height:auto'; box.classList.add('show'); box.append(cv); paintInk(cv, ink); };
  function draw() {
    if (!S) return menu();
    if (busy) { dirty = true; return; }
    if (S.setup) { if (last !== 'setup') { last = 'setup'; setupScreen(); } return; }
    const room = S.host ? roomInfo() : S.room;
    if (!room) { app.innerHTML = `<div class="box"><h2>방을 찾는 중…</h2><p class="codeview">${esc(S.code)}</p></div>`; return; }
    if (room.phase === 'lobby') {
      foot.hidden = true; toParent({ sim: 'stage', turn: false, who: '' }); const k = 'lobby' + JSON.stringify({ ...room, snd: 0 }); window.FIN?.hide(); SND.music(false); if (k === last) return; last = k; return S.local ? setupScreen() : lobby(room);
    }
    let V, who = me.id;
    if (S.host) until = S.local ? 0 : S.G.until || 0;
    if (S.local) {                                // 한 대로 하기: 할 일이 있는 다음 사람에게 넘김
      const P = game.pending(S.G).filter(id => !isCom(id)); if (!P.length) { S.cur = S.cur && S.order.some(p => p.id === S.cur) ? S.cur : S.order[0].id; S.covered = S.covered && !resting0(); if (!game.pending(S.G).length) S.covered = false; }
      else if (!P.includes(S.cur)) { const i = S.order.findIndex(p => p.id === S.cur), L = [...S.order.slice(i + 1), ...S.order.slice(0, i + 1)]; S.cur = L.find(p => P.includes(p.id)).id; S.covered = !game.open; persist(); }
      who = S.cur;
      if (S.covered) {
        last = ''; scoreBar(null); const nm = S.order.find(p => p.id === who).name;
        app.innerHTML = `<div class="pass"><div class="box surf"><h2>${esc(nm)} 님에게<br>넘겨주세요</h2><p style="font-size:18px">다른 사람은 화면을 보지 마세요.</p><button class="btn go" id="nx" disabled style="font-size:24px;min-height:68px">받았어요</button></div></div>`;
        setTimeout(() => { if ($('#nx')) $('#nx').disabled = false; }, 700); $('#nx').onclick = () => { S.covered = false; persist(); draw(); }; return;
      }
    }
    V = S.host ? viewOf(who) : S.V;
    if (!V) { last = ''; foot.hidden = true; app.innerHTML = '<div class="box"><h2>게임이 진행 중이에요</h2><p>다음 판부터 함께해요. 이 화면을 켜 두세요.</p></div>'; return; }
    toParent({ sim: 'stage', turn: V.mine && !V.over, who: V.over ? '끝' : V.mine ? '할 일 있음' : '기다리는 중' });
    scoreBar(V); if (window.playSound) listen(S.host ? S.snd : S.room.snd, V);
    const sig = who + JSON.stringify(V); if (sig === last) return;
    const api = { me: who, host: S.host, local: !!S.local, esc, send: a => send(a), pad, show, padInk: k => S.pads[k] || [], toast, redraw: () => { last = ''; draw(); }, mem: S.mem ||= {} };
    // patch: 화면을 새로 그리지 않고 바뀐 곳만 고칠 수 있으면 true. 글을 쓰던 칸이 그대로 남음
    if (last && app.dataset.k === who + '|' + (V.k ?? '') && game.patch?.(app, V, api)) { last = sig; return; }
    if (composing && V.k !== undefined && app.dataset.k === who + '|' + V.k) { dirty = true; return; }
    const kept = {}, same = app.dataset.k === who + '|' + (V.k ?? ''); if (same) app.querySelectorAll('input[id],textarea[id]').forEach(i => kept[i.id] = i.value);
    app.classList.toggle('still', drawn === JSON.stringify(V)); drawn = JSON.stringify(V);   // 고르기만 한 때에는 나타나는 움직임을 되풀이하지 않음
    const foc = document.activeElement?.id, top = same ? app.scrollTop : 0; last = sig; app.dataset.k = who + '|' + (V.k ?? '');
    const others = V.quiet && !V.nxAll ? [] : V.wait.filter(x => !(V.mine && V.wait.length === 1));
    const mv = (S.host ? S.mv : S.room.mv) || null, MI = S.order?.length ? S.order.findIndex(p => p.id === who) : V.me ?? 0, ev = mv && mv.n !== mvSeen ? mv : null; mvSeen = mv?.n || 0; if (app.querySelector('.g')) MOTION.before(app, V.me ?? MI);
    if (!(V.over && game.keepEnd && app.querySelector('.g'))) app.innerHTML = `<div class="g">${ring(game.key, V, game.html(V, api))}${V.over ? game.noFin ? overHtml() : '' : others.length && !S.local ? `<div class="wait"><span>기다리는 사람: ${others.map(esc).join(', ')}</span>${S.host && !S.vs && pend().some(id => id !== me.id && !isCom(id)) ? '<button class="txt" id="skip">응답이 없으면 건너뛰기</button>' : ''}</div>` : ''}</div>`;
    for (const id in kept) { const i = document.getElementById(id); if (i && !i.value) i.value = kept[id]; }
    game.wire?.(app, V, api);
    if (V.nxAll) { const b = $(`#next, [data-a*='"do":"next"']`), [did, k, n] = V.nxAll; if (b) { b.disabled = did; b.textContent = `${did ? '눌렀어요' : b.textContent} (${k}/${n}명)`; b.insertAdjacentHTML('afterend', '<p class="mute">모두 눌러야 넘어가요.</p>'); } }
    if (V.over && !game.noFin) { app.querySelectorAll('.g button,.g input,.g textarea').forEach(b => b.disabled = true); if (V.endV) { const h = app.querySelector('.tb-h'); if (h) h.innerHTML = '<h2>게임이 끝났어요</h2>'; } } MOTION.steady(app, V.over && !V.endV ? '' : who); fitGame(); app.scrollTop = top; if (same && foc && kept[foc] !== undefined) document.getElementById(foc)?.focus({ preventScroll: true });
    if ($('#again')) { $('#again').onclick = start; $('#lob').onclick = toLobby; }
    if ($('#skip')) $('#skip').onclick = async () => { const rest = resting(), rn = S.nx?.a ? JSON.stringify(S.nx.a) : '', P = pend().filter(id => id !== me.id && !isCom(id)); if (P.length && await BG.confirm('건너뛸까요?', `${names(P).join(', ')} 님의 차례를 넘겨요.`, '건너뛰기')) { if (rest !== resting() || rest && rn && S.nx?.a && rn !== JSON.stringify(S.nx.a)) return; P.forEach(id => { if (rest) resting() && ready(id); else if (game.pending(S.G).includes(id)) game.skip(S.G, id); }); changed(); } };
    const took = MOTION.after(app, { key: who, me: V.me ?? MI, game: game.key, ev, snd: (S.host ? S.snd : S.room.snd)?.s?.[0], turn: V.t, to: V.to, own: V.own });
    fin(V, took); clock();
  }
  /* 판이 화면보다 길면 한 화면에 들어오게 줄임. 한 게임 안에서는 다시 커지지 않고, 줄인 크기는 기억해 두어 다음에는 처음부터 같은 크기로 보임 */
  /* 미리 재어 둔 크기(%): 폰 세로, 태블릿 가로, 태블릿 세로 */
  const FITS = { blitz: [74, 76, 100], chameleon: [74, 96, 88], chickenchacha: [90, 78, 94], citadels: [74, 64, 92], cockroach: [74, 76, 98], codenames: [84, 100, 100], crossing: [88, 88, 92], dalmuti: [86, 94, 98], decrypto: [74, 82, 88], deepsea: [86, 76, 100], dominion: [74, 68, 96], eraser: [74, 100, 100], fakeartist: [96, 78, 100], fivesec: [84, 84, 88], flip7: [74, 92, 94], forsale: [84, 100, 90], grabmic: [86, 78, 100], hanabi: [74, 76, 92], jinxo: [86, 90, 100], justone: [98, 98, 98], lasvegas: [74, 90, 94], mahe: [74, 74, 82], owlsecret: [74, 70, 82], parade: [74, 86, 98], pit: [86, 100, 100], raon: [96, 100, 100], raonline: [74, 88, 92], rummikub: [78, 94, 98], saboteur: [74, 74, 94], schoolclue: [74, 84, 92], scout: [78, 82, 94], semcalc: [84, 88, 92], semcoaster: [88, 96, 98], semcode1: [88, 98, 100], semcode2: [90, 98, 100], semfrac: [88, 88, 92], semfun: [88, 88, 92], sempizza: [74, 80, 94], semsled: [74, 76, 78], semtennis: [74, 92, 94], skull: [88, 82, 86], skullking: [82, 82, 88], soclover: [74, 70, 82], spacecrew: [78, 84, 92], splendor: [74, 94, 94], starletter: [74, 84, 100], streamsmetro: [94, 82, 100], sweetspicy: [74, 84, 98], themind: [88, 94, 100], tichu: [74, 78, 94], tikitopple: [74, 64, 82], trifacta: [78, 84, 94], wavelength: [82, 72, 98] };
  let FT = { k: '', s: 1 };
  function fitGame() {
    const g = app.firstElementChild; if (!g?.matches('.g') || g.querySelector('.nt-t')) return; const W = app.clientWidth, H = app.clientHeight, kind = W < 560 ? 'p' : W > H ? 'l' : 't', low = kind === 'p' ? .74 : .64, key = [game.key, kind, S.order?.length || S.players?.length || 0, Math.round(W / 40), Math.round(H / 40)].join('-');
    if (FT.k !== key) { const M = BG.load('bg.fit', {}); FT = { k: key, s: M[key] || Math.max(low, Math.min(1, ((FITS[game.key]?.['plt'.indexOf(kind)] || 0) / 100) || 1)) }; }
    const set = s => { g.style.cssText = s > .985 ? '' : `flex:none;align-self:flex-start;width:${W / s}px;max-width:none;transform-origin:0 0;transform:scale(${s})`; g.style.marginBottom = s > .985 ? '' : g.offsetHeight * (s - 1) + 'px'; };
    set(FT.s); for (let q = 0; q < 3 && FT.s > low && app.scrollHeight > H + 3; q++) { FT.s = Math.max(low, Math.floor(FT.s * Math.max(.8, H / app.scrollHeight) * 50) / 50 - (q ? .02 : 0)); set(FT.s); if (q === 2 || app.scrollHeight <= H + 3 || FT.s <= low) { const M = BG.load('bg.fit', {}); M[key] = FT.s; BG.save('bg.fit', M); } }
  }
  /* 끝나면 판 위에 축하 화면을 겹침. V.fin이 없으면 제목과 순위로 만듦 */
  function fin(V, took = 0) {
    if (!V.over || game.noFin) return FIN.hide(); const f = V.fin || {}; FIN.show([S.n && S.host ? S.G.fid ||= Date.now() : '', f.title || V.title].join(), { title: f.title || V.title || '게임이 끝났어요', sub: f.sub, bad: f.bad, pic: f.pic, team: f.team, more: f.more, rank: f.rank, wait: Math.max(f.wait || 0, took && took + 500) }, { host: S.host, again: () => { FIN.hide(); start(); }, lobby: () => { FIN.hide(); toLobby(); }, lobbyText: SIM ? '' : S.local || S.vs ? '설정으로' : '대기실로', leave: SIM ? () => FIN.hide() : async () => { await askLeave(); if (!S) FIN.hide(); } });
  }
  const overHtml = () => S.host ? `<button class="btn go wide" id="again">한 판 더</button><button class="btn sub wide" id="lob">${S.local || S.vs ? '설정으로' : '대기실로 (순서·설정 바꾸기)'}</button>` : '<p class="mute">방장이 다음 판을 시작하면 자동으로 넘어가요.</p>';
  function clock() {                              // 시간 표시: 화면 안의 [data-clock]
    const e = $('[data-clock]'); if (e) { const s = until ? Math.ceil(Math.max(0, until - Date.now()) / 1000) : null; e.textContent = s == null ? '' : s; e.classList.toggle('hot', s != null && s <= 5); }
  }
  let lt = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = now - lt; lt = now;
    if (paused && until) { until += dt; if (S?.host && S.G?.until) S.G.until += dt; }
    if (!S || S.local || S.setup) return; clock();
    const V = S.host ? (S.phase === 'play' ? 1 : 0) : S.V;
    if (V && until && now >= until && !expired && !paused) { expired = true; const x = S.host ? viewOf(me.id) : S.V; if (x) game.expire?.(x, { send, padInk: k => S.pads[k] || [], me: me.id }); }
    if (S.host && S.phase === 'play' && S.G.until && !paused && now >= S.G.until + 2500) { S.G.until = 0; expired = false; game.timeout?.(S.G); changed(); }
    if (S.host && S.G?.until > now) expired = false;
  }, 200);

  /* 한글을 쓰는 도중에는 화면을 다시 그리지 않음 */
  app.addEventListener('compositionstart', () => composing = true);
  app.addEventListener('compositionend', () => { composing = false; setTimeout(() => { if (dirty && !composing && !busy) { dirty = false; draw(); } }, 400); });

  /* ---------- 화면 나누기 연습 ---------- */
  function split() {
    const ps = S.players.map((p, i) => ({ id: 'sim' + i, name: p.name })), n = ps.length, cfg = S.cfg;
    last = ''; app.innerHTML = `<div class="split"><div class="sbar"><button id="pause" aria-pressed="false">시간 멈추기</button><button id="nextmine">할 일 있는 화면 크게</button><button id="quit">끝내기</button></div><div class="cells">${ps.map((p, i) => `<section class="cell surf" data-c="${i}"><button class="chead" data-z="${i}"><b>${esc(p.name)}</b><span></span><i>크게</i></button><div class="cv"><iframe title="${esc(p.name)}의 태블릿" src="${esc(PAGE)}#sim-${i}"></iframe></div></section>`).join('')}</div></div>`;
    const cells = [...app.querySelectorAll('.cell')], fr = cells.map(c => $('iframe', c)), ready = new Set(), turn = Array(n).fill(false); let zoom = -1, pause = false;
    const post = (i, m) => fr[i].contentWindow?.postMessage(m, '*');
    const layout = () => {
      const box = $('.cells'); if (!box) return; const w = box.clientWidth, h = box.clientHeight, gap = 6, hd = 30, k = zoom >= 0 ? 1 : n; let best = null;
      for (let c = 1; c <= k; c++) { const r = Math.ceil(k / c), cw = (w - gap * (c + 1)) / c, ch = (h - gap * (r + 1)) / r - hd, sc = Math.min(1, Math.max(Math.min(cw / 380, ch / 600), Math.min(cw / 640, ch / 400))), pt = sc * (c === Math.ceil(Math.sqrt(k)) ? 1.2 : 1); if (!best || pt > best.pt) best = { c, cw, ch, sc, pt }; }
      cells.forEach((el, i) => { const j = zoom >= 0 ? 0 : i, { c, cw, ch, sc } = best; el.style.cssText = `left:${gap + (j % c) * (cw + gap)}px;top:${gap + Math.floor(j / c) * (ch + hd + gap)}px;width:${cw}px;height:${ch + hd}px;${zoom >= 0 && i !== zoom ? 'visibility:hidden' : ''}`; fr[i].style.cssText = `width:${cw / sc}px;height:${ch / sc}px;transform:scale(${sc})`; $('i', el).textContent = zoom === i ? '모두 보기' : '크게'; });
    };
    const ob = new ResizeObserver(layout); ob.observe($('.cells'));
    const onmsg = e => {
      const i = fr.findIndex(f => f.contentWindow === e.source), m = e.data; if (i < 0 || !m?.sim) return;
      if (m.sim === 'ready') { ready.add(i); if (ready.size === n) for (let j = n - 1; j >= 0; j--) post(j, { sim: 'init', design: document.documentElement.dataset.design, me: ps[j], host: j === 0, players: ps, cfg }); }
      else if (m.sim === 'net') fr.forEach((_, j) => j !== i && post(j, { sim: 'net', m: m.m }));
      else if (m.sim === 'stage') { turn[i] = m.turn; $('span', cells[i]).textContent = m.who; cells[i].classList.toggle('turn', !!m.turn); }
      else if (m.sim === 'score') { foot.hidden = !m.s; if (m.s) foot.innerHTML = scoreHtml(m.s); }
    };
    addEventListener('message', onmsg);
    app.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoom = zoom === +b.dataset.z ? -1 : +b.dataset.z; layout(); });
    $('#nextmine').onclick = () => { for (let k = 1; k <= n; k++) { const j = (Math.max(zoom, -1) + k + n) % n; if (turn[j]) { zoom = j; return layout(); } } };
    $('#pause').onclick = e => { pause = !pause; e.currentTarget.setAttribute('aria-pressed', pause); e.currentTarget.textContent = pause ? '시간 다시 가기' : '시간 멈추기'; fr.forEach((_, i) => post(i, { sim: 'pause', on: pause })); };
    $('#quit').onclick = async () => { if (await BG.confirm('연습을 끝낼까요?', '연습하던 게임이 사라져요.', '끝내기')) stop(); };
    const stop = () => { split.stop?.(); split.stop = null; foot.hidden = true; last = ''; draw(); };
    setTimeout(() => { if (ready.size < n && $('.sbar')) toast('화면이 열리지 않아요. 새로 고침해 주세요.'); }, 12000);
    split.stop = () => { ob.disconnect(); removeEventListener('message', onmsg); };
  }
  function simBoot() {
    document.body.classList.add('sim');
    addEventListener('message', e => {
      if (e.source !== parent) return; const m = e.data;
      if (m?.sim === 'init') {
        BG.applyDesign(m.design); me = m.me; net = { send: x => toParent({ sim: 'net', m: x }), close() { } }; links = 1;
        S = m.host ? hostState({ code: 'SIM', players: m.players, cfg: m.cfg }) : { code: 'SIM', host: false, n: -1, room: null, V: null, q: [], pads: {} };
        if (m.host) start(); else { draw(); beat = setInterval(hello, 3000); }
      } else if (!S) return; else if (m?.sim === 'net') onMsg(m.m); else if (m?.sim === 'pause') paused = m.on;
    });
    toParent({ sim: 'ready' });
  }

  /* 설명 보기로 열린 쪽: 방을 만들지 않고 설명만 재생 */
  if (parent !== window && location.hash === '#how' && window.HOWTO?.has(game)) { S = hostState({ setup: true }); const f = () => HOWTO.run(game, { pad, show }); return document.readyState === 'loading' ? addEventListener('DOMContentLoaded', f) : f(); }

  /* 위쪽 줄: 설명 보기와 소리 단추 */
  if (!SIM) {
    const spk = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500V4.500L8 9z" fill="currentColor"/>${SND.on() ? '<path d="M16 8.500q3 3.500 0 7M18.500 6q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'}</svg>`, b = (id, h, l) => { const x = document.createElement('button'); x.id = id; x.className = 'bic'; x.innerHTML = h; x.setAttribute('aria-label', l); $('#net').before(x); return x; };
    if (window.HOWTO?.has(game)) { const h = b('howb', '설명', '게임 설명 보기'); h.onclick = () => HOWTO.open(game); }
    if (window.SOUNDS?.[game.key] !== undefined || typeof SOUNDS !== 'undefined' && game.key in SOUNDS) { const v = b('sndb', spk(), '소리 켜고 끄기'); v.onclick = () => { SND.toggle(); v.innerHTML = spk(); last = ''; draw(); }; }
  }
  $('#out').onclick = askLeave;
  if (SIM) return simBoot();
  if (!game.demo) BG.guardHome($('#home'), { playing: () => !!S && (!S.setup || !!split.stop), reset: async () => { const s = S, n = net; S = null; persist(); if (n && s) { await n.send(s.host ? { t: 'end' } : { t: 'bye', id: me.id }); await new Promise(r => setTimeout(r, 250)); } } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S && net) S.host ? push() : hello(); });
  const old = BG.kept(KEY), want = cleanCode(decodeURIComponent(location.hash.slice(1)));
  if (!game.demo && old && (old.local || old.vs || old.code) && Date.now() - old.at < 6 * 3600e3 && (!want || want === old.code)) { S = old; if (!S.host) S.q ||= []; S.local || S.vs ? status(0) : connect(); draw(); } else menu();
  addEventListener('hashchange', () => { if (!S) menu(); else if (cleanCode(location.hash.slice(1)) !== S.code) location.reload(); });
}
