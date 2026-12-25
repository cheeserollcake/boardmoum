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
  const top = G.tally[0], tie = G.tally[1] && G.tally[1][1] === top[1]; G.target = top && !tie ? top[0] : ''; if (G.target === G.cham) { G.stage = 'guess'; drama(G, 5200); } else end(G, 'free');
}
const drama = (G, ms) => G.hold = Date.now() + ms;
function end(G, r) {                                        // free 안 들킴 +2, lucky 들켰지만 맞힘 +1, caught 나머지 +2
  G.stage = 'result'; G.r = r; drama(G, 6000); const add = (id, n) => G.pts[id] = (G.pts[id] || 0) + n;
  if (r === 'free') add(G.cham, 2); else if (r === 'lucky') add(G.cham, 1); else G.players.forEach(p => p.id !== G.cham && add(p.id, 2));
}
/* 그림: 꼬리를 만 카멜레온(새로 그림) */
const LIZARD = '<svg class="ch-liz" viewBox="0 0 120 80" aria-hidden="true"><path d="M8 37C10 24 21 13 35 12C41 11 45 14 50 18C64 12 82 15 92 27C103 40 106 58 95 68C87 75 74 72 73 62C72 54 81 50 85 56C87 60 83 63 80 61C79 66 86 67 90 62C95 55 90 45 82 45C78 50 73 53 67 54L69 64H76V69H62L59 55C54 56 49 56 45 55L42 65H49V70H34L37 52C31 49 27 46 22 45C16 45 10 43 8 37Z"/><circle cx="28" cy="27" r="7.500" fill="#fff"/><circle cx="26" cy="27" r="3.200" fill="#17305f"/></svg>';
document.body.classList.add('ch'); let STG = '';
playGame({
  lib: { order },
  key: 'chameleon', title: '카멜레온', min: 3, max: 8, demo: window.DEMO, panel: window.PANEL,
  rules: ['주제 하나와 낱말 16개가 모두에게 보여요.', '카멜레온이 아닌 사람은 비밀 낱말이 무엇인지 알아요. 카멜레온만 몰라요.', '차례대로 비밀 낱말과 관련된 한 단어를 써요. 너무 쉬우면 카멜레온이 알아채요!', '모두 쓰면 의심스러운 사람의 단어를 골라 투표해요. 가장 많이 받은 사람이 지목돼요. 동점이면 못 잡은 거예요.', '카멜레온이 안 들키면 2점. 들켜도 비밀 낱말을 맞히면 1점. 못 맞히면 나머지 모두 2점이에요.', '먼저 목표 점수가 되면 이겨요.'],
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
    const isC = id === G.cham, open = G.stage === 'result' || G.stage === 'over', V = { k: G.round + G.stage, rd: G.round, stage: G.stage, topic: G.topic, W: G.words, over: G.stage === 'over', sec: open || !isC ? G.secret : -1, isC, seen: G.seen.includes(id), clues: G.clues.map(([a, t]) => [nm(G, a), t, a]), now: G.stage === 'clue' ? nm(G, order(G)[G.clues.length]) : '', voted: id in G.votes, score: { label: `${G.goal}점 먼저`, each: G.players.map(p => [p.name, G.pts[p.id] || 0]) } };
    if (G.stage === 'vote') { V.mv = G.votes[id] || ''; V.cnt = Object.keys(G.votes).length; V.all = G.players.length; }
    if (G.stage === 'guess' || open) { V.cham = nm(G, G.cham); V.cid = G.cham; V.tg = nm(G, G.target); V.tn = G.tally?.[0]?.[1] || 0; V.tally = Object.fromEntries(G.tally || []); }
    if (open) { V.r = G.r; V.guess = G.guess; V.end = Object.values(G.pts).some(n => n >= G.goal); const m = Math.max(...G.players.map(p => G.pts[p.id] || 0)); V.win = G.players.filter(p => (G.pts[p.id] || 0) === m).map(p => p.name); V.got = G.players.map(p => [p.name, G.pts[p.id] || 0, G.r === 'caught' ? p.id === G.cham ? 0 : 2 : p.id === G.cham ? G.r === 'free' ? 2 : 1 : 0, p.id === G.cham]); }
    if (V.over) V.fin = { title: `${V.win.join(', ')} 님 승리!`, sub: `${G.round}라운드 만에 ${G.goal}점을 모았어요!`, rank: RANK(G.players.map(p => [p.name, G.pts[p.id] || 0])) };
    return V;
  },
  html(V, { esc, mem, me }) {
    const pick = V.stage === 'guess' && V.isC;
    const grid = () => `<div class="ch-topic"><p class="ch-label">주제</p><h3>${esc(V.topic)}</h3><div class="ch-grid"><i></i>${['A', 'B', 'C', 'D'].map(x => `<i>${x}</i>`).join('')}${V.W.map((w, i) => `${i % 4 ? '' : `<i>${i / 4 + 1}</i>`}<button data-g="${i}" class="${(i + (i >> 2)) % 2 ? '' : 'c '}${V.sec === i ? 'hit' : ''}${V.guess === i && V.sec !== i ? 'bad' : ''}" ${pick ? '' : 'disabled'}>${esc(w)}</button>`).join('')}</div></div>`;
    const role = V.isC ? `<div class="ch-role me"><div><small>나는</small><b>카멜레온!</b><p>비밀 낱말을 아는 척해요. 들키면 안 돼요!</p></div>${LIZARD}</div>` : `<div class="ch-role"><div><small>비밀 낱말 (${'ABCD'[V.sec % 4]}${(V.sec >> 2) + 1})</small><b>${esc(V.W[V.sec])}</b></div></div>`;
    /* 이름과 단어를 한 줄에 하나씩. 투표할 때는 이 줄을 눌러 고름 */
    const ask = V.stage === 'vote' && !V.voted, sel = ask ? mem.v : V.mv;
    const clues = V.clues.length ? `<ul class="ch-list">${V.clues.map(([a, t, id]) => { const x = `<span>${esc(a)}${id === me ? ME : ''}</span><b>${esc(t)}</b>${V.tally?.[id] ? `<em>${V.tally[id]}표</em>` : ''}${V.cid === id ? LIZARD : ''}`; return `<li>${ask && id !== me ? `<button data-v="${esc(id)}" aria-pressed="${sel === id}">${x}</button>` : `<div class="${sel === id ? 'sel' : ''}">${x}</div>`}</li>`; }).join('')}</ul>` : '';
    if (V.stage === 'look') return `<h2>내 역할을 확인해요</h2><div class="two"><div class="col">${role}${V.seen ? '<p>확인했어요. 모두 확인하면 시작해요.</p>' : '<button class="btn go wide" id="seen">확인했어요</button>'}</div>${grid()}</div>`;
    if (V.stage === 'clue') return `<h2>${V.mine ? '내 차례예요' : `${esc(V.now)} 님 차례예요`}</h2>${V.mine ? `<form id="cf"><label class="f">비밀 낱말과 관련된 한 단어<input class="in" id="c" maxlength="14" autocomplete="off"></label><button class="btn go wide">힌트 내기</button></form>` : ''}<div class="two"><div class="col">${clues}${role}</div>${grid()}</div>`;
    if (V.stage === 'vote') return `<h2>누가 카멜레온일까요?</h2><div class="two"><div class="col">${V.voted ? '' : '<p>의심스러운 사람을 누르고 투표하기를 눌러요.</p>'}${clues}${V.voted ? `<p>투표했어요. (${V.cnt}/${V.all}명)</p>` : `<button class="btn go wide" id="vote" ${sel ? '' : 'disabled'}>투표하기</button>`}${role}</div>${grid()}</div>`;
    if (V.stage === 'guess') return `<h2>카멜레온은 ${esc(V.cham)} 님!</h2><p>${V.isC ? '들켰어요! 비밀 낱말을 맞히면 1점을 얻어요. 아래에서 골라요.' : `${esc(V.cham)} 님이 비밀 낱말을 맞히고 있어요.`}</p><div class="two"><div class="col">${clues}</div>${grid()}</div>`;
    const t = { free: '카멜레온이 안 들켰어요! +2점', lucky: '들켰지만 낱말을 맞혔어요! +1점', caught: '카멜레온을 잡았어요! 나머지 모두 +2점' }[V.r];
    /* 정산: 누가 몇 점을 얻어 지금 몇 점인지 */
    const top = Math.max(1, ...V.got.map(g => g[1]), 5), sheet = `<ul class="ch-pts">${[...V.got].sort((a, b) => b[1] - a[1]).map(([n, p, g, c]) => `<li class="${c ? 'cham' : ''}"><span>${esc(n)}${c ? LIZARD : ''}</span><i><b style="width:${(p - g) / top * 100}%"></b><b class="plus" style="width:${g / top * 100}%"></b></i><strong>${p}점</strong><em>${g ? '+' + g : ''}</em></li>`).join('')}</ul>`;
    return `<h2>${t}</h2><div class="ch-open"><div><small>카멜레온</small><b>${esc(V.cham)}</b>${LIZARD}</div><div><small>비밀 낱말</small><b>${esc(V.W[V.sec])}</b>${V.guess >= 0 ? `<p>카멜레온의 답: ${esc(V.W[V.guess])} ${V.guess === V.sec ? '⭕' : '❌'}</p>` : ''}</div></div>${sheet}<div class="two"><div class="col">${clues}</div>${grid()}</div>${V.over ? '' : `<button class="btn go wide" id="next">${V.end ? '최종 결과 보기' : '다음 라운드'}</button>`}`;
  },
  wire(el, V, { send, mem, redraw }) {
    if (V.stage !== 'vote') mem.v = null; const e = BG.esc, was = STG; STG = V.stage;
    if (was && was !== V.stage && !V.over) {   // 투표 결과와 카멜레온의 정체를 차례로 공개
      const vote = [{ h: '<small>투표 결과…</small><b>두구두구두구</b>', s: 'drum', ms: 1500 }, V.tg ? { h: `<small>가장 의심받은 사람</small><b>${e(V.tg)}</b><p>${V.tn}표</p>`, ms: 1700 } : { h: '<b>표가 갈렸어요!</b><p>아무도 지목되지 않았어요.</p>', ms: 1700 }];
      if (V.stage === 'guess') REVEAL([...vote, { h: `<small>${e(V.cham)} 님의 정체는…</small>${LIZARD}<b>카멜레온!</b><p>비밀 낱말을 맞힐 마지막 기회!</p>`, s: 'tada', ms: 2000, c: 'lz' }]);
      if (V.stage === 'result' && V.r === 'free') REVEAL([...vote, { h: `${V.tg ? `<small>${e(V.tg)} 님은 카멜레온이 아니에요!</small>` : ''}${LIZARD}<b>카멜레온은 ${e(V.cham)}!</b><p>들키지 않았어요. +2점</p>`, s: 'sneak', ms: 2600, c: 'lz' }]);
      if (V.stage === 'result' && V.r !== 'free') REVEAL([{ h: `<small>카멜레온의 답</small><b>${V.guess >= 0 ? e(V.W[V.guess]) : '…'}</b>`, s: 'drum', ms: 1600 }, V.r === 'lucky' ? { h: `<b>맞혔어요!</b><p>카멜레온 +1점</p>`, s: 'sneak', ms: 1900, c: 'lz' } : { h: `<b>틀렸어요!</b><p>비밀 낱말은 ${e(V.W[V.sec])}. 나머지 모두 +2점</p>`, s: 'tada', ms: 2100, p: 1 }]);
    }
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); on('#seen', () => send({ do: 'seen' })); on('[data-v]', b => { mem.v = b.dataset.v; redraw(); }); on('#vote', () => { const who = mem.v; mem.v = null; send({ do: 'vote', who }); }); on('#next', () => send({ do: 'next', k: V.rd })); on('[data-g]', b => send({ do: 'guess', i: +b.dataset.g }));
    const f = el.querySelector('#cf'); if (f) f.onsubmit = e => { e.preventDefault(); send({ do: 'clue', t: el.querySelector('#c').value }); };
  },
});
}
