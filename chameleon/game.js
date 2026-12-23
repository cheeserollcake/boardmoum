/* 카멜레온: 한 명만 비밀 낱말을 모름. 힌트를 듣고 카멜레온을 찾기 */
{
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const order = G => G.players.map((_, i) => G.players[(G.first + i) % G.players.length].id);
function deal(G) {
  if (!G.bag.length) G.bag = shuffle(Object.keys(TOPICS)); G.topic = G.bag.pop(); G.words = TOPICS[G.topic].split(' '); G.secret = Math.floor(Math.random() * 16);
  G.cham = G.players[Math.floor(Math.random() * G.players.length)].id; G.first = G.round++ % G.players.length; G.stage = 'look'; G.seen = []; G.clues = []; G.votes = {}; G.guess = -1;
}
function count(G) {
  const c = {}; Object.values(G.votes).forEach(v => { if (v) c[v] = (c[v] || 0) + 1; }); G.tally = Object.entries(c).sort((a, b) => b[1] - a[1]);
  const top = G.tally[0], tie = G.tally[1] && G.tally[1][1] === top[1]; G.target = top && !tie ? top[0] : ''; if (G.target === G.cham) G.stage = 'guess'; else end(G, 'free');
}
function end(G, r) {                                        // free 안 들킴 +2, lucky 들켰지만 맞힘 +1, caught 나머지 +2
  G.stage = 'result'; G.r = r; const add = (id, n) => G.pts[id] = (G.pts[id] || 0) + n;
  if (r === 'free') add(G.cham, 2); else if (r === 'lucky') add(G.cham, 1); else G.players.forEach(p => p.id !== G.cham && add(p.id, 2));
}
playGame({
  key: 'chameleon', title: '카멜레온', min: 3, max: 8, demo: window.DEMO, panel: window.PANEL,
  rules: ['주제 하나와 낱말 16개가 모두에게 보여요.', '카멜레온이 아닌 사람은 비밀 낱말이 무엇인지 알아요. 카멜레온만 몰라요.', '차례대로 비밀 낱말과 관련된 한 단어를 써요. 너무 쉬우면 카멜레온이 알아채요!', '모두 쓰면 누가 카멜레온인지 투표해요. 가장 많이 받은 사람이 지목돼요. 동점이면 못 잡은 거예요.', '카멜레온이 안 들키면 2점. 들켜도 비밀 낱말을 맞히면 1점. 못 맞히면 나머지 모두 2점이에요.', '먼저 목표 점수가 되면 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[3, '3점'], [5, '5점'], [7, '7점']], def: 5 }],
  start(players, cfg) { const G = { players, goal: cfg.goal, pts: {}, round: 0, bag: [] }; deal(G); return G; },
  pending: G => G.stage === 'look' ? G.players.map(p => p.id).filter(id => !G.seen.includes(id)) : G.stage === 'clue' ? [order(G)[G.clues.length]] : G.stage === 'vote' ? G.players.map(p => p.id).filter(id => !(id in G.votes)) : G.stage === 'guess' ? [G.cham] : [],
  act(G, id, a) {
    if (a.do === 'seen' && G.stage === 'look' && !G.seen.includes(id)) { G.seen.push(id); if (G.seen.length === G.players.length) G.stage = 'clue'; return true; }
    if (a.do === 'clue' && G.stage === 'clue' && order(G)[G.clues.length] === id) {
      const t = cut(a.t, 14); if (!normText(t)) return '힌트를 써 주세요.'; if (/\s/.test(t)) return '띄어쓰기 없는 한 단어로 써 주세요.'; if (G.words.some(w => normText(w) === normText(t))) return '판에 있는 낱말은 쓸 수 없어요.'; if (G.clues.some(c => normText(c[1]) === normText(t))) return '이미 나온 힌트예요.';
      G.clues.push([id, t]); if (G.clues.length === G.players.length) G.stage = 'vote'; return true;
    }
    if (a.do === 'vote' && G.stage === 'vote' && !(id in G.votes) && a.who !== id && G.players.some(p => p.id === a.who)) { G.votes[id] = a.who; if (Object.keys(G.votes).length === G.players.length) count(G); return true; }
    if (a.do === 'guess' && G.stage === 'guess' && id === G.cham && a.i >= 0 && a.i < 16) { G.guess = a.i; end(G, a.i === G.secret ? 'lucky' : 'caught'); return true; }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.round) { if (Object.values(G.pts).some(n => n >= G.goal)) G.stage = 'over'; else deal(G); return true; }
  },
  skip(G, id) { if (G.stage === 'look') { G.seen.push(id); if (G.seen.length === G.players.length) G.stage = 'clue'; } else if (G.stage === 'clue') { G.clues.push([id, '(넘김)']); if (G.clues.length === G.players.length) G.stage = 'vote'; } else if (G.stage === 'vote') { G.votes[id] = ''; if (Object.keys(G.votes).length === G.players.length) count(G); } else if (G.stage === 'guess') end(G, 'caught'); },
  view(G, id) {
    const isC = id === G.cham, open = G.stage === 'result' || G.stage === 'over', V = { k: G.round + G.stage, rd: G.round, stage: G.stage, topic: G.topic, W: G.words, over: G.stage === 'over', sec: open || !isC ? G.secret : -1, isC, seen: G.seen.includes(id), clues: G.clues.map(([a, t]) => [nm(G, a), t]), now: G.stage === 'clue' ? nm(G, order(G)[G.clues.length]) : '', voted: id in G.votes, score: { label: `${G.goal}점 먼저`, each: G.players.map(p => [p.name, G.pts[p.id] || 0]) } };
    if (G.stage === 'vote') { V.P = G.players.filter(p => p.id !== id).map(p => [p.id, p.name]); V.cnt = Object.keys(G.votes).length; V.all = G.players.length; }
    if (G.stage === 'guess' || open) { V.cham = nm(G, G.cham); V.tally = (G.tally || []).map(([a, n]) => [nm(G, a), n]); }
    if (open) { V.r = G.r; V.guess = G.guess; V.end = Object.values(G.pts).some(n => n >= G.goal); const m = Math.max(...G.players.map(p => G.pts[p.id] || 0)); V.win = G.players.filter(p => (G.pts[p.id] || 0) === m).map(p => p.name); }
    return V;
  },
  html(V, { esc, mem }) {
    const pick = V.stage === 'guess' && V.isC;
    const grid = hide => `<div class="card surf"><h3>주제: ${esc(V.topic)}</h3><div class="ch-grid">${V.W.map((w, i) => `<button data-g="${i}" class="${!hide && V.sec === i ? 'hit' : ''} ${V.guess === i && V.sec !== i ? 'bad' : ''}" ${pick ? '' : 'disabled'}>${esc(w)}</button>`).join('')}</div></div>`;
    const role = `<div class="card surf"><h3>${V.isC ? '나는' : '비밀 낱말'}</h3><p class="big">${V.isC ? '카멜레온!' : esc(V.W[V.sec])}</p>${V.isC ? '<p>비밀 낱말을 아는 척해요. 들키면 안 돼요!</p>' : ''}</div>`;
    const clues = V.clues.length ? `<ul class="pills">${V.clues.map(([a, t]) => `<li><small class="mute">${esc(a)}</small> ${esc(t)}</li>`).join('')}</ul>` : '';
    if (V.stage === 'look') return `<h2>내 역할을 확인해요</h2><div class="two"><div class="col">${role}${V.seen ? '<p>확인했어요. 모두 확인하면 시작해요.</p>' : '<button class="btn go wide" id="seen">확인했어요</button>'}</div>${grid()}</div>`;
    if (V.stage === 'clue') return `<h2>${V.mine ? '내 차례예요' : `${esc(V.now)} 님 차례예요`}</h2>${V.mine ? `<form id="cf"><label class="f">비밀 낱말과 관련된 한 단어<input class="in" id="c" maxlength="14" autocomplete="off"></label><button class="btn go wide">힌트 내기</button></form>` : ''}<div class="two"><div class="col">${clues}${role}</div>${grid()}</div>`;
    if (V.stage === 'vote') return `<h2>누가 카멜레온일까요?</h2><div class="two"><div class="col">${clues}${V.voted ? `<p>투표했어요. (${V.cnt}/${V.all}명)</p>` : `<div class="row">${V.P.map(([a, n]) => `<button class="btn sub" data-v="${esc(a)}">${esc(n)}</button>`).join('')}</div>`}${role}</div>${grid()}</div>`;
    if (V.stage === 'guess') return `<h2>카멜레온은 ${esc(V.cham)} 님!</h2><p>${V.isC ? '들켰어요! 비밀 낱말을 맞히면 1점을 얻어요. 아래에서 골라요.' : `${esc(V.cham)} 님이 비밀 낱말을 맞히고 있어요.`}</p>${clues}${grid(!V.isC && false)}`;
    const t = { free: '카멜레온이 안 들켰어요! +2점', lucky: '들켰지만 낱말을 맞혔어요! +1점', caught: '카멜레온을 잡았어요! 나머지 모두 +2점' }[V.r];
    return (V.over ? `<h2>${V.win.map(esc).join(', ')} 님 승리!</h2>` : `<h2>${t}</h2>`) + `<p>카멜레온은 <b>${esc(V.cham)}</b> 님, 비밀 낱말은 <b>${esc(V.W[V.sec])}</b>였어요.</p>${V.tally.length ? `<ul class="pills">${V.tally.map(([a, n]) => `<li>${esc(a)} ${n}표</li>`).join('')}</ul>` : ''}${clues}${grid()}${V.over ? '' : `<button class="btn go wide" id="next">${V.end ? '최종 결과 보기' : '다음 라운드'}</button>`}`;
  },
  wire(el, V, { send }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); on('#seen', () => send({ do: 'seen' })); on('[data-v]', b => send({ do: 'vote', who: b.dataset.v })); on('#next', () => send({ do: 'next', k: V.rd })); on('[data-g]', b => send({ do: 'guess', i: +b.dataset.g }));
    const f = el.querySelector('#cf'); if (f) f.onsubmit = e => { e.preventDefault(); send({ do: 'clue', t: el.querySelector('#c').value }); };
  },
});
}
