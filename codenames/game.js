/* 코드네임: 두 팀. 팀장의 한 단어 힌트로 우리 팀 단어를 모두 찾기 */
{
const T = { r: '빨강', b: '파랑' }, other = t => t === 'r' ? 'b' : 'r';
const team = (G, t) => G.players.filter(p => G.team[p.id] === t);
const left = (G, t) => G.role.filter((r, i) => r === t && !G.open[i]).length;
const okTeams = G => ['r', 'b'].every(t => G.cap[t] && team(G, t).length >= 2);
function clock(G) { G.total = G.sec; G.until = G.sec ? Date.now() + G.sec * 1000 : 0; }
function turn(G) { G.turn = other(G.turn); G.stage = 'clue'; G.clue = null; clock(G); }
function win(G, t, why) { G.stage = 'over'; G.win = t; G.why = why; G.until = 0; }
playGame({
  key: 'codenames', title: '코드네임', min: 4, max: 12, demo: window.DEMO, panel: window.PANEL,
  rules: ['빨강 팀과 파랑 팀으로 나누고, 팀마다 팀장을 한 명 정해요.', '팀장만 어떤 단어가 우리 팀 것인지 볼 수 있어요.', '팀장은 한 단어와 숫자로 힌트를 줘요. 예: “바다, 2”는 바다와 관련된 우리 팀 단어가 2개라는 뜻이에요.', '팀원은 단어를 골라요. 맞히면 계속 고를 수 있고, 힌트 숫자보다 하나 더 고를 수 있어요.', '상대 팀 단어나 시민을 고르면 차례가 끝나요. 암살자를 고르면 바로 져요!', '우리 팀 단어를 먼저 모두 찾으면 이겨요.'],
  options: [LEVEL_OPT, { key: 'sec', label: '한 차례 시간', values: [[0, '없음'], [60, '60초'], [90, '90초'], [120, '120초']], def: 0 }],
  start(players, cfg, old) {
    const first = Math.random() < .5 ? 'r' : 'b', G = { players, sec: cfg.sec, stage: 'team', team: {}, cap: {}, words: shuffle(WORDS[cfg.level]).slice(0, 25), open: Array(25).fill(0), turn: first, first, clue: null, log: [], until: 0 };
    G.role = shuffle([...Array(9).fill(first), ...Array(8).fill(other(first)), ...Array(7).fill('n'), 'x']);
    players.forEach((p, i) => G.team[p.id] = old?.team?.[p.id] || (i % 2 ? 'b' : 'r')); for (const t of ['r', 'b']) { const L = team(G, t); G.cap[t] = L.length ? L[old ? (L.findIndex(p => p.id === old.cap[t]) + 1) % L.length : 0].id : null; }
    return G;
  },
  pending: G => G.stage === 'clue' ? [G.cap[G.turn]] : G.stage === 'guess' ? team(G, G.turn).map(p => p.id).filter(id => id !== G.cap[G.turn]) : [],
  act(G, id, a) {
    const my = G.team[id], cap = G.cap[my] === id;
    if (G.stage === 'team') {
      const who = G.players.some(p => p.id === a.who) ? a.who : id;
      if (a.do === 'team' && T[a.t]) { const o = G.team[who]; if (o === a.t) return false; if (G.cap[o] === who) G.cap[o] = null; G.team[who] = a.t; if (!G.cap[o]) G.cap[o] = team(G, o)[0]?.id || null; G.cap[a.t] ||= who; return true; }
      if (a.do === 'cap') { G.cap[G.team[who]] = who; return true; }
      if (a.do === 'go') { if (!okTeams(G)) return '팀마다 두 명 이상이 필요해요.'; G.stage = 'clue'; clock(G); return true; }
      return false;
    }
    if (my !== G.turn) return false;
    if (a.do === 'clue' && G.stage === 'clue' && cap) {
      const t = cut(a.t, 14), k = normText(t); if (!k) return '힌트를 써 주세요.'; if (/\s/.test(t)) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      if (G.words.some((w, i) => !G.open[i] && answersOf(w).some(x => { const y = normText(x); return y === k || (y.length > 1 && k.includes(y)) || (k.length > 1 && y.includes(k)); }))) return '판에 있는 단어가 들어간 힌트는 쓸 수 없어요.';
      const n = Math.max(0, Math.min(9, +a.n || 0)); G.clue = { t, n, by: my }; G.tries = n ? n + 1 : 25; G.hit = 0; G.stage = 'guess'; G.log.push([my, t, n, []]); clock(G); return true;
    }
    if (a.do === 'pick' && G.stage === 'guess' && !cap && a.i >= 0 && a.i < 25 && !G.open[a.i]) {
      G.open[a.i] = 1; const r = G.role[a.i]; G.log.at(-1)[3].push([G.words[a.i], r]); G.tries--; G.hit++;
      if (r === 'x') win(G, other(my), 'x'); else if (r !== 'n' && !left(G, r)) win(G, r, 'all'); else if (r !== my || !G.tries) turn(G); return true;
    }
    if (a.do === 'stop' && G.stage === 'guess' && !cap) { if (!G.hit) return '적어도 한 단어는 골라야 해요.'; turn(G); return true; }
  },
  timeout(G) { if (G.stage === 'clue' || G.stage === 'guess') turn(G); },
  skip(G) { turn(G); },
  view(G, id) {
    const my = G.team[id], cap = G.cap[my] === id, all = G.stage === 'over';
    const V = { k: G.stage + G.log.length, stage: G.stage, my, cap, over: all, turn: G.turn, win: G.win, why: G.why, clue: G.clue, tries: G.tries, hit: G.hit, sec: G.sec, L: [left(G, 'r'), left(G, 'b')], log: G.log.slice(-6) };
    if (G.stage === 'team') { V.P = G.players.map(p => [p.id, p.name, G.team[p.id], G.cap[G.team[p.id]] === p.id]); V.ok = okTeams(G); return V; }
    V.W = G.words.map((w, i) => [w, G.open[i], G.open[i] || cap || all ? G.role[i] : '']); V.capName = G.players.find(p => p.id === G.cap[G.turn])?.name || '';
    V.score = { label: '남은 단어', each: [['빨강', V.L[0]], ['파랑', V.L[1]]] }; return V;
  },
  html(V, { esc, me, mem }) {
    if (V.stage === 'team') return `<h2>팀을 정해요</h2><p>이름을 누르면 팀이 바뀌어요. 별을 누르면 팀장이 돼요.</p><div class="cn-teams">${['r', 'b'].map(t => `<div class="card surf cn-${t}"><h3>${T[t]} 팀</h3>${V.P.filter(p => p[2] === t).map(p => `<div class="cn-p"><button class="pill" data-sw="${esc(p[0])}" data-to="${other(t)}">${esc(p[1])}${p[0] === me ? ' (나)' : ''}</button><button class="ic" data-cap="${esc(p[0])}" aria-label="${esc(p[1])} 팀장으로" aria-pressed="${p[3]}">${p[3] ? '★' : '☆'}</button></div>`).join('')}</div>`).join('')}</div><button class="btn go wide" id="go" ${V.ok ? '' : 'disabled'}>이대로 시작</button>`;
    const mine = V.my === V.turn, canPick = V.stage === 'guess' && mine && !V.cap, sel = canPick ? mem.sel : -1;
    const head = V.over ? `<h2 style="color:var(--${V.win === 'r' ? 'coral' : 'blue'})">${T[V.win]} 팀 승리!</h2><p>${V.why === 'x' ? `${T[other(V.win)]} 팀이 암살자를 골랐어요.` : '팀 단어를 모두 찾았어요.'}</p>`
      : `<div class="top"><div><p class="mute">나는 ${T[V.my]} 팀${V.cap ? ' 팀장' : ''}</p><h2><span class="cn-tag cn-${V.turn}">${T[V.turn]} 팀 차례</span></h2></div><span class="clock" data-clock></span></div>`;
    const clue = V.stage === 'guess' ? `<div class="card surf"><h3>힌트</h3><p class="big" style="font-size:30px">${esc(V.clue.t)}, ${V.clue.n || '0 (제한 없음)'}</p><p class="mute">${V.clue.n ? `앞으로 ${V.tries}개까지 고를 수 있어요.` : ''}</p></div>` : '';
    const board = `<div class="cn-board">${V.W.map(([w, o, r], i) => `<button data-i="${i}" class="${o ? 'open ' : ''}${w.replace(/\(.+?\)/, '').length > 4 ? 'lg ' : ''}${r ? 'cn-' + r : ''}${sel === i ? ' sel' : ''}" ${canPick && !o ? '' : 'disabled'}>${esc(w.replace(/\(.+?\)/, m => HINTS.includes(m.slice(1, -1)) ? m : ''))}${r ? `<small>${{ r: '빨강', b: '파랑', n: '시민', x: '암살자' }[r]}</small>` : ''}</button>`).join('')}</div>`;
    const ui = V.over ? '' : V.stage === 'clue' ? (mine && V.cap ? `<form id="hf" class="cn-hint"><label class="f">한 단어 힌트<input class="in" id="h" maxlength="14" autocomplete="off"></label><div><b>개수</b><div class="seg">${[1, 2, 3, 4, 5, 0].map(n => `<button type="button" data-n="${n}" aria-pressed="${(mem.n ?? 1) === n}">${n}</button>`).join('')}</div></div><button class="btn go wide">힌트 주기</button></form>` : `<p>${esc(V.capName)} 팀장이 힌트를 생각하고 있어요.</p>`)
      : canPick ? `<div class="row"><button class="btn go" id="ok" ${sel >= 0 ? '' : 'disabled'}>${sel >= 0 ? `‘${esc(V.W[sel][0])}’ 고르기` : '단어를 눌러 주세요'}</button><button class="btn sub" id="stop" ${V.hit ? '' : 'disabled'}>그만하기</button></div>` : `<p>${T[V.turn]} 팀이 단어를 고르고 있어요.</p>`;
    return head + `<div class="two">${V.stage === 'clue' && mine && V.cap ? `<div class="col">${ui}</div>${board}` : `${clue && !V.over ? `<div class="col">${clue}${ui}</div>${board}` : `${board}${ui ? `<div class="col">${ui}</div>` : ''}`}`}</div>`;
  },
  wire(el, V, { send, mem, redraw }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
    on('[data-sw]', b => send({ do: 'team', who: b.dataset.sw, t: b.dataset.to })); on('[data-cap]', b => send({ do: 'cap', who: b.dataset.cap })); on('#go', () => send({ do: 'go' }));
    if (V.stage !== 'guess' || V.W[mem.sel]?.[1]) mem.sel = -1;
    on('[data-n]', b => { mem.n = +b.dataset.n; el.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const f = el.querySelector('#hf'); if (f) f.onsubmit = e => { e.preventDefault(); send({ do: 'clue', t: el.querySelector('#h').value, n: mem.n ?? 1 }); };
    on('.cn-board button', b => { mem.sel = +b.dataset.i; redraw(); }); on('#ok', () => { const i = mem.sel; mem.sel = -1; send({ do: 'pick', i }); }); on('#stop', () => send({ do: 'stop' }));
  },
});
}
