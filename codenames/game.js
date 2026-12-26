/* 코드네임: 두 팀. 팀장의 한 단어 힌트로 우리 팀 단어를 모두 찾기 */
{
const T = { r: '분홍', b: '하늘' }, other = t => t === 'r' ? 'b' : 'r';
const team = (G, t) => G.players.filter(p => G.team[p.id] === t);
const left = (G, t) => G.role.filter((r, i) => r === t && !G.open[i]).length;
const okTeams = G => ['r', 'b'].every(t => G.cap[t] && team(G, t).length >= 2);
const plan = G => G.players.map(p => G.team[p.id] + (G.cap[G.team[p.id]] === p.id ? '*' : '')).join('');   // 지금 팀 배치
const begin = G => { if (okTeams(G) && (G.local || G.players.every(p => G.go.includes(p.id)))) { G.stage = 'clue'; clock(G); } };
function clock(G) { G.total = G.sec; G.until = G.sec ? Date.now() + G.sec * 1000 : 0; }
function turn(G, how) { G.turn = other(G.turn); G.stage = 'clue'; G.clue = null; G.halt = []; G.say = { n: Date.now(), k: 'turn', how, t: G.turn }; clock(G); }
const guessers = (G, t = G.turn) => team(G, t).map(p => p.id).filter(id => id !== G.cap[t]);
// 카드 뒤집기나 알림이 보이는 동안은 컴퓨터도 시계도 멈춤
const hold = (G, ms) => { G.hold = Date.now() + ms; if (G.until) G.until += ms; };
function win(G, t, why) { G.stage = 'over'; G.win = t; G.why = why; G.until = 0; }
/* ---------- 화면: 표시와 결과 카드 ---------- */
let shown = '', seen = null, opt = {}, hideT = null;
const rest = V => { const { M, Y, wait, halt, my1, mine, ...x } = V; return JSON.stringify(x); };           // 표시를 뺀 나머지
const markOf = (V, i) => { const o = opt[i], m = +V.M[i]; if (o && (o.s === m || Date.now() > o.until)) { delete opt[i]; return m; } return o ? o.s : m; };   // 내가 방금 누른 것은 답이 오기 전에도 보여 줌
function paint(el, V, api) {
  if (V.over || !V.M) { opt = {}; return; } const NAME = ['', '후보', '선택', '제외'];
  el.querySelectorAll('.cn-board button').forEach(b => {
    const i = +b.dataset.i, m = markOf(V, i); for (const k of [1, 2, 3]) b.classList.toggle('m' + k, m === k); b.classList.toggle('y', V.Y[i] === '1'); b.setAttribute('aria-label', `${V.W[i][0]}${m ? ', ' + NAME[m] : ''}${V.Y[i] === '1' ? ', 상대 팀 후보' : ''}`);
    b.onclick = () => { const s = (markOf(V, i) + 1) % 4; opt[i] = { s, until: Date.now() + 4000 }; setTimeout(() => el.isConnected && opt[i] && api.redraw(), 4100); paint(el, V, api); api.send({ do: 'mark', i, s }); };
  });
  const box = el.querySelector('#cnok'); if (!box) return; const L = V.W.map((w, i) => i).filter(i => !V.W[i][1] && markOf(V, i) === 2);
  box.innerHTML = (L.length ? `<p>함께 정했으면 열어요.</p><div class="row">${L.map(i => `<button class="btn go" data-op="${i}">‘${api.esc(V.W[i][0].replace(/\(.+?\)/, ''))}’ 열기</button>`).join('')}</div>` : '<p><b>단어를 눌러 의견을 표시해요.</b><br>두 번 눌러 우리 팀 색이 되면 열 수 있어요.</p>') + (V.hit ? `<div class="cn-more"><p><b>맞혔어요! ${V.clue.n ? `아직 ${V.tries}번 더 고를 수 있어요.` : '계속 고를 수 있어요.'}</b><br>더 맞히려면 단어를 고르고, 아니면 차례를 넘겨요.</p><button class="btn ${V.my1 ? 'go' : 'sub'} wide" id="stop" aria-pressed="${V.my1}">${V.hn > 1 ? V.my1 ? `넘기기에 동의했어요 (${V.halt}/${V.hn}명) · 취소` : `차례 넘기기 (${V.halt}/${V.hn}명 동의)` : '차례 넘기기'}</button>${V.hn > 1 ? '<p class="mute">팀원 모두가 동의해야 넘어가요.</p>' : ''}</div>` : '');
  box.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { box.querySelectorAll('button').forEach(x => x.disabled = true); api.send({ do: 'pick', i: +b.dataset.op }); }); const st = box.querySelector('#stop'); if (st) st.onclick = () => api.send({ do: 'stop' });
}
/* 차례가 바뀌거나 힌트가 나오면 크게 알림. 카드가 뒤집히는 중이면 끝난 뒤에 */
let told = null, tellT = 0;
function tell(V) {
  const s = V.say, n = s?.n || 0; if (told === null) { told = n; return; } if (!n || n === told) return; told = n; clearTimeout(tellT); if (V.over) return;
  const go = () => { if (s.k === 'clue') { FLASH(`<small>${T[s.by]} 팀 힌트</small><b>${BG.esc(s.c)}, ${s.m || '제한 없음'}</b>`, 'c' + s.by, 2000); SND.play('ding'); } else { FLASH(`<small>${{ stop: '차례를 넘겼어요', miss: '차례가 넘어갔어요', full: '고를 수 있는 만큼 다 골랐어요', time: '시간이 다 됐어요', skip: '차례를 건너뛰었어요' }[s.how] || ''}</small><b>${T[s.t]} 팀 차례!</b>`, 'c' + s.t, 1700); SND.play('turn'); } };
  tellT = setTimeout(go, document.querySelector('.cn-pop') ? 3250 : 0);
}
function reveal(V) {                                       // 연 카드를 크게 보여 주고 소리를 냄
  const n = V.ev?.n || 0; if (seen === null) { seen = n; return; } if (!n || n === seen) return; seen = n;
  const { r, by, v, i } = V.ev, my = r === by, kind = r === 'x' || r === 'n' ? r : my ? 'my' : 'opp', word = V.W[i][0].replace(/\(.+?\)/, '');
  const [t, d] = { my: [`${T[by]} 팀 요원!`, '맞았어요. 계속 고를 수 있어요.'], opp: [`${T[r]} 팀 요원!`, '상대 팀 카드예요. 차례가 넘어가요.'], n: ['행인', '아무것도 모르는 사람이에요. 차례가 넘어가요.'], x: ['암살자!', `${T[by]} 팀이 졌어요.`] }[kind];
  document.querySelector('.cn-pop')?.remove(); clearTimeout(hideT); const e = document.createElement('div'); e.className = `cn-pop k-${kind} c-${r}`; e.setAttribute('role', 'alert');
  e.innerHTML = `<div class="cn-flip"><div class="cn-side front"><b></b></div><div class="cn-side back"><img alt="" src="${CN.img(r, v)}"><b></b></div></div><h2>${t}</h2><p>${kind === 'my' ? (V.over ? '팀 단어를 모두 찾았어요!' : V.turn !== by ? '맞았어요. 고를 수 있는 만큼 다 골랐어요.' : d) : V.over && kind === 'opp' ? '상대 팀의 마지막 단어였어요!' : d}</p>`;
  e.querySelectorAll('b').forEach(b => b.textContent = word); document.body.append(e); const bye = () => { clearTimeout(hideT); e.classList.add('bye'); setTimeout(() => e.remove(), 260); }; e.onclick = bye; hideT = setTimeout(bye, kind === 'x' ? 4600 : 3000); setTimeout(() => CN.play(kind), 380);
}
playGame({
  lib: { team, plan, okTeams, other },
  key: 'codenames', title: '코드네임', min: 4, max: 12, demo: window.DEMO, panel: window.PANEL,
  rules: ['분홍 팀과 하늘 팀으로 나누고, 팀마다 팀장을 한 명 정해요.', '팀장만 어떤 단어가 우리 팀 것인지 볼 수 있어요.', '팀장은 한 단어와 숫자로 힌트를 줘요. 예: “바다, 2”는 바다와 관련된 우리 팀 단어가 2개라는 뜻이에요.', '팀원은 단어를 눌러 의견을 표시해요. 한 번 누르면 연두색(후보), 두 번은 우리 팀 색(선택), 세 번은 회색(제외), 네 번은 표시 지우기예요. 표시는 팀장과 팀원 모두에게 바로 보여요.', '상대 팀이 후보로 표시한 단어는 노란 테두리로 보여요.', '선택한 단어를 열어서 맞히면 계속 고를 수 있고, 힌트 숫자보다 하나 더 고를 수 있어요. 지난번에 다 못 맞힌 힌트를 떠올려도 좋아요. 그만하려면 팀원 모두가 넘기기에 동의해야 해요.', '상대 팀 단어나 행인을 고르면 차례가 끝나요. 암살자를 고르면 바로 져요!', '우리 팀 단어를 먼저 모두 찾으면 이겨요.'],
  options: [LEVEL_OPT, { key: 'sec', label: '한 차례 시간', values: [[0, '없음'], [60, '60초'], [90, '90초'], [120, '120초']], def: 0 }],
  start(players, cfg, old) {
    const first = Math.random() < .5 ? 'r' : 'b', G = { players, local: cfg.local, go: [], sec: cfg.sec, stage: 'team', team: {}, cap: {}, words: shuffle(WORDS[cfg.level]).slice(0, 25), open: Array(25).fill(0), mark: { r: Array(25).fill(0), b: Array(25).fill(0) }, ev: null, turn: first, first, clue: null, log: [], until: 0 };
    G.role = shuffle([...Array(9).fill(first), ...Array(8).fill(other(first)), ...Array(7).fill('n'), 'x']);
    players.forEach((p, i) => G.team[p.id] = old?.team?.[p.id] || (i % 2 ? 'b' : 'r')); for (const t of ['r', 'b']) { const L = team(G, t); G.cap[t] = L.length ? L[old ? (L.findIndex(p => p.id === old.cap[t]) + 1) % L.length : 0].id : null; }
    return G;
  },
  pending: G => G.stage === 'team' ? (G.local || !okTeams(G) ? [] : G.players.map(p => p.id).filter(id => !G.go.includes(id))) : G.stage === 'clue' ? [G.cap[G.turn]] : G.stage === 'guess' ? team(G, G.turn).map(p => p.id).filter(id => id !== G.cap[G.turn]) : [],
  act(G, id, a) {
    const my = G.team[id], cap = G.cap[my] === id;
    if (G.stage === 'team') {
      const who = G.players.some(p => p.id === a.who) ? a.who : id;
      if (a.do === 'team' && T[a.t]) { const o = G.team[who]; if (o === a.t) return false; if (G.cap[o] === who) G.cap[o] = null; G.team[who] = a.t; if (!G.cap[o]) G.cap[o] = team(G, o)[0]?.id || null; G.cap[a.t] ||= who; G.go = []; return true; }
      if (a.do === 'cap') { if (G.cap[G.team[who]] === who) return false; G.cap[G.team[who]] = who; G.go = []; return true; }
      if (a.do === 'go') { if (!okTeams(G)) return '팀마다 두 명 이상이 필요해요.'; if (a.v !== plan(G)) return '팀이 방금 바뀌었어요. 다시 확인해 주세요.'; if (!G.go.includes(id)) G.go.push(id); begin(G); return true; }   // 모두 눌러야 시작. 팀이 바뀌면 처음부터 다시
      return false;
    }
    // 의견 표시: 0 없음, 1 후보, 2 선택, 3 제외. 차례와 상관없이 팀원이면 언제나 바꿀 수 있고, 카드를 열어도 다른 표시는 남음
    if (a.do === 'mark') { if (!['clue', 'guess'].includes(G.stage) || cap || !(a.i >= 0 && a.i < 25) || G.open[a.i] || ![0, 1, 2, 3].includes(a.s) || G.mark[my][a.i] === a.s) return false; G.mark[my][a.i] = a.s; return true; }
    if (my !== G.turn) return false;
    if (a.do === 'clue' && G.stage === 'clue' && cap) {
      const t = cut(a.t, 14), k = normText(t); if (!k) return '힌트를 써 주세요.'; if (/\s/.test(t)) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      if (G.words.some((w, i) => !G.open[i] && answersOf(w).some(x => { const y = normText(x); return y === k || (y.length > 1 && k.includes(y)) || (k.length > 1 && y.includes(k)); }))) return '판에 있는 단어가 들어간 힌트는 쓸 수 없어요.';
      const n = Math.max(0, Math.min(9, +a.n || 0)); G.clue = { t, n, by: my }; G.tries = n ? n + 1 : 25; G.hit = 0; G.halt = []; G.stage = 'guess'; G.log.push([my, t, n, []]); G.say = { n: Date.now(), k: 'clue', by: my, c: t, m: n }; clock(G); hold(G, 2300); return true;
    }
    if (a.do === 'pick' && G.stage === 'guess' && !cap && a.i >= 0 && a.i < 25 && !G.open[a.i]) {
      if (G.mark[my][a.i] !== 2) return '두 번 눌러 선택한 단어만 열 수 있어요.'; const r = G.role[a.i]; G.open[a.i] = 1 + G.role.filter((x, i) => x === r && G.open[i]).length; G.ev = { n: Date.now(), i: a.i, r, by: my, v: G.open[a.i] - 1 };   // open: 같은 종류 가운데 몇 번째로 열렸는지(그림 고르기)
      G.log.at(-1)[3].push([G.words[a.i], r]); G.tries--; G.hit++; G.halt = [];
      if (r === 'x') win(G, other(my), 'x'); else if (r !== 'n' && !left(G, r)) win(G, r, 'all'); else if (r !== my || !G.tries) turn(G, r !== my ? 'miss' : 'full'); hold(G, G.stage === 'clue' ? 5000 : 3300); return true;
    }
    // 넘기기: 팀장을 뺀 팀원이 모두 동의해야 함. 다시 누르면 취소
    if (a.do === 'stop' && G.stage === 'guess' && !cap) { if (!G.hit) return '적어도 한 단어는 골라야 해요.'; G.halt = G.halt.includes(id) ? a.on ? G.halt : G.halt.filter(x => x !== id) : [...G.halt, id]; if (G.local || guessers(G).every(x => G.halt.includes(x))) { turn(G, 'stop'); hold(G, 2000); } return true; }
  },
  timeout(G) { if (G.stage === 'clue' || G.stage === 'guess') { turn(G, 'time'); hold(G, 2000); } },
  skip(G, id) { if (G.stage === 'team') { if (!G.go.includes(id)) G.go.push(id); begin(G); } else turn(G, 'skip'); },
  view(G, id) {
    const my = G.team[id], cap = G.cap[my] === id, all = G.stage === 'over';
    const V = { tm: G.players.map(p => G.team[p.id]), k: G.stage + G.log.length, stage: G.stage, my, cap, over: all, turn: G.turn, win: G.win, why: G.why, clue: G.clue, tries: G.tries, hit: G.hit, halt: G.halt?.length || 0, hn: G.stage === 'guess' ? guessers(G).length : 0, my1: !!G.halt?.includes(id), say: G.say, sec: G.sec, L: [left(G, 'r'), left(G, 'b')], log: G.log.slice(-6) };
    if (G.stage === 'team') { V.P = G.players.map(p => [p.id, p.name, G.team[p.id], G.cap[G.team[p.id]] === p.id, G.go.includes(p.id)]); V.ok = okTeams(G); V.v = plan(G); V.go = G.go.includes(id); V.n = G.local ? '' : ` (${G.go.length}/${G.players.length}명)`; return V; }
    if (all) V.fin = { title: `${T[G.win]} 팀 승리!`, sub: G.why === 'x' ? `${T[other(G.win)]} 팀이 암살자를 골랐어요.` : '팀 단어를 모두 찾았어요!', team: 'cn-' + G.win, pic: `<div class="fin-pic"><img alt="" src="${CN.img(G.win, 1)}"></div>`, wait: G.why === 'x' ? 4700 : 3300, rank: [G.win, other(G.win)].map((t, k) => [`${T[t]} 팀 (${team(G, t).map(p => p.name).join(', ')})`, left(G, t) ? `${left(G, t)}개 남음` : '모두 찾음', k + 1]) };
    V.ev = G.ev; const o = other(my); if (!all) { V.M = G.mark[my].join(''); V.Y = G.mark[o].map((m, i) => (m === 1 || m === 2) && !G.open[i] ? 1 : 0).join(''); }
    V.W = G.words.map((w, i) => [w, G.open[i], G.open[i] || cap || all ? G.role[i] : '']); V.capName = G.players.find(p => p.id === G.cap[G.turn])?.name || '';
    V.score = { label: '남은 단어', each: [['분홍', V.L[0]], ['하늘', V.L[1]]] }; return V;
  },
  html(V, { esc, me, mem }) {
    if (V.stage === 'team') return `<h2>팀을 정해요</h2><p>이름을 누르면 팀이 바뀌어요. 별을 누르면 팀장이 돼요.</p><div class="cn-teams">${['r', 'b'].map(t => `<div class="card surf cn-${t}"><h3>${T[t]} 팀</h3>${V.P.filter(p => p[2] === t).map(p => `<div class="cn-p"><button class="pill" data-sw="${esc(p[0])}" data-to="${other(t)}">${esc(p[1])}${p[0] === me ? ME : ''}${p[4] ? ' <b class="cn-go" aria-label="시작 누름">✓</b>' : ''}</button><button class="ic" data-cap="${esc(p[0])}" aria-label="${esc(p[1])} 팀장으로" aria-pressed="${p[3]}">${p[3] ? '★' : '☆'}</button></div>`).join('')}</div>`).join('')}</div>${V.go ? `<p><b>눌렀어요.${V.n}</b> 모두 누르면 시작해요. 팀이나 팀장을 바꾸면 모두 다시 눌러야 해요.</p>` : `<button class="btn go wide" id="go" ${V.ok ? '' : 'disabled'}>이대로 시작${V.ok ? V.n : ''}</button>${V.ok ? (V.n ? '<p class="mute">모두 눌러야 시작해요.</p>' : '') : '<p class="mute">팀마다 두 명 이상이 필요해요.</p>'}`}`;
    const mine = V.my === V.turn;
    const head = V.over ? `<h2 style="color:var(--${V.win === 'r' ? 'coral' : 'blue'})">${T[V.win]} 팀 승리!</h2><p>${V.why === 'x' ? `${T[other(V.win)]} 팀이 암살자를 골랐어요.` : '팀 단어를 모두 찾았어요.'}</p>`
      : `<div class="top"><div><p class="mute">나는 ${T[V.my]} 팀${V.cap ? ' 팀장' : ''}</p><h2><span class="cn-tag cn-${V.turn}">${T[V.turn]} 팀 차례</span></h2></div><span class="clock" data-clock></span></div>`;
    const clue = V.stage === 'guess' ? `<div class="card surf"><h3>힌트</h3><p class="big" style="font-size:30px">${esc(V.clue.t)}, ${V.clue.n || '0 (제한 없음)'}</p><p class="mute">${V.clue.n ? `앞으로 ${V.tries}개까지 고를 수 있어요.` : ''}</p></div>` : '';
    const small = { r: '분홍', b: '하늘', n: '행인', x: '암살자' }, word = w => esc(w.replace(/\(.+?\)/, m => HINTS.includes(m.slice(1, -1)) ? m : ''));
    const board = `<div class="cn-board t-${V.my}${V.cap ? ' cap' : ''}">${V.W.map(([w, o, r], i) => o ? `<div class="pic cn-${r}"><img src="${CN.img(r, o - 1)}" alt="${small[r]}"><span>${word(w)}</span></div>` : `<button data-i="${i}" class="${w.replace(/\(.+?\)/, '').length > 4 ? 'lg ' : ''}${r ? 'cn-' + r : ''}" ${V.cap || V.over ? 'disabled' : ''}>${word(w)}${r ? `<small>${small[r]}</small>` : ''}</button>`).join('')}</div>`;
    const ui = V.over ? '' : V.stage === 'clue' ? (mine && V.cap ? `<form id="hf" class="cn-hint"><label class="f">한 단어 힌트<input class="in" id="h" maxlength="14" autocomplete="off"></label><div><b>개수</b><div class="seg">${[1, 2, 3, 4, 5, 0].map(n => `<button type="button" data-n="${n}" aria-pressed="${(mem.n ?? 1) === n}">${n}</button>`).join('')}</div></div><button class="btn go wide">힌트 주기</button></form>` : `<p>${esc(V.capName)} 팀장이 힌트를 생각하고 있어요.</p>`)
      : mine && !V.cap ? `<div id="cnok" class="cn-ok t-${V.my}"></div>` : `<p>${T[V.turn]} 팀이 단어를 고르고 있어요.</p>`;
    const key = V.over ? '' : `<ul class="cn-key t-${V.my}">${(V.cap ? [['k1', '우리 팀 후보'], ['k2', '우리 팀 선택'], ['k3', '제외']] : [['k1', '1번 후보'], ['k2', '2번 선택'], ['k3', '3번 제외']]).concat([['ky', '상대 팀 후보']]).map(([c, t]) => `<li class="${c}${V.cap ? ' ring' : ''}">${t}</li>`).join('')}</ul>`;
    const B = `<div class="cn-wrap">${board}${key}</div>`;
    return head + `<div class="two">${V.stage === 'clue' && mine && V.cap ? `<div class="col">${ui}</div>${B}` : `${clue && !V.over ? `<div class="col">${clue}${ui}</div>${B}` : `${B}${ui ? `<div class="col">${ui}</div>` : ''}`}`}</div>`;
  },
  /* 표시만 바뀌었으면 판의 색만 고침. 팀장이 힌트를 쓰는 중에도 방해하지 않고 바로 보임 */
  patch(el, V, api) {
    if (V.stage === 'team' || !el.querySelector('.cn-board') || rest(V) !== shown) return false; paint(el, V, api); return true;
  },
  wire(el, V, api) {
    const { send, mem } = api;
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
    on('[data-sw]', b => send({ do: 'team', who: b.dataset.sw, t: b.dataset.to })); on('[data-cap]', b => send({ do: 'cap', who: b.dataset.cap })); on('#go', () => send({ do: 'go', v: V.v }));
    on('[data-n]', b => { mem.n = +b.dataset.n; el.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const f = el.querySelector('#hf'); if (f) f.onsubmit = e => { e.preventDefault(); send({ do: 'clue', t: el.querySelector('#h').value, n: mem.n ?? 1 }); };
    if (V.stage === 'team') { seen = 0; told = 0; shown = ''; return; } shown = rest(V); paint(el, V, api); reveal(V); tell(V);
  },
});
}
