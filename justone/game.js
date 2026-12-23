/* 저스트원: 모두 힘을 합쳐 술래에게 단어를 맞히게 함. 겹친 힌트는 지워짐 */
{
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const givers = G => G.players.map(p => p.id).filter(id => id !== G.guesser);
const per = G => G.players.length === 3 ? 2 : 1;           // 3명이면 한 사람이 힌트 두 개
const word = G => G.card[G.pick];
const bare = w => normText(answersOf(w)[0]);
function deal(G) {
  G.guesser = G.players[G.turn % G.players.length].id; G.turn++; G.stage = 'pick'; G.pick = -1; G.no = []; G.clues = []; G.sent = []; G.guess = ''; G.yn = null;
  G.card = Array.from({ length: 5 }, () => G.words.pop());
}
function toCheck(G) {
  const c = {}; G.clues.forEach(x => { const k = normText(x.t); c[k] = (c[k] || 0) + 1; });
  G.clues.forEach(x => { x.dup = c[normText(x.t)] > 1; x.off = x.dup; }); G.clues = shuffle(G.clues); G.stage = 'check';
}
function finish(G, st) {                                    // ok 맞힘, no 틀림, pass 넘김
  G.stage = 'result'; G.st = st; G.used++;
  if (st === 'ok') G.score++; else if (st === 'no') { if (G.used < G.total) G.used++; else G.score = Math.max(0, G.score - 1); }
  G.log.push([word(G), st]);
}
const count = G => { if (!VOTE.left(G.yn, givers(G)).length) finish(G, VOTE.won(G.yn, givers(G)) ? 'ok' : 'no'); };
playGame({
  key: 'justone', title: '저스트원', min: 3, max: 8, demo: window.DEMO, panel: window.PANEL,
  rules: ['한 사람이 술래가 되어 1~5번 중 숫자를 골라요. 그 번호의 단어는 술래만 못 봐요.', '나머지 사람은 서로 보지 않고 한 단어 힌트를 써요. 3명이 하면 두 개씩 써요.', '똑같은 힌트는 모두 지워져요. 단어를 그대로 쓰거나 일부를 쓴 힌트도 안 돼요.', '술래는 남은 힌트를 보고 단어를 맞혀요. 맞히면 1점!', VOTE.RULE, '틀리면 다음 카드 한 장도 잃어요. 자신이 없으면 넘기는 게 좋아요.', '카드를 다 쓰면 끝나요. 모두 함께 얻은 점수를 확인해요.'],
  options: [LEVEL_OPT, { key: 'cards', label: '카드 수', values: [[5, '5장'], [8, '8장'], [13, '13장']], def: 8 }],
  start(players, cfg, old) {
    const G = { players, words: shuffle(WORDS[cfg.level]), total: cfg.cards, used: 0, score: 0, turn: 0, log: [] };
    deal(G); return G;
  },
  pending: G => G.stage === 'pick' || G.stage === 'guess' ? [G.guesser] : G.stage === 'clue' ? givers(G).filter(id => !G.sent.includes(id)) : G.stage === 'check' ? givers(G) : G.stage === 'judge' ? VOTE.left(G.yn, givers(G)) : [],
  act(G, id, a) {
    const giver = id !== G.guesser;
    if (a.do === 'pick' && G.stage === 'pick' && !giver && a.i >= 0 && a.i < 5 && !G.no.includes(a.i)) { G.pick = a.i; G.stage = 'clue'; return true; }
    if (a.do === 'swap' && G.stage === 'clue' && giver && G.no.length < 4) { G.no.push(G.pick); G.pick = -1; G.clues = []; G.sent = []; G.stage = 'pick'; return true; }
    if (a.do === 'clue' && G.stage === 'clue' && giver && !G.sent.includes(id)) {
      const L = (Array.isArray(a.t) ? a.t : []).map(t => cut(t, 14)).slice(0, per(G)), w = bare(word(G));
      if (L.length < per(G) || L.some(t => !normText(t))) return '힌트를 써 주세요.';
      if (L.some(t => /\s/.test(t))) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      if (L.some(t => normText(t).includes(w) || (normText(t).length > 1 && w.includes(normText(t))))) return '비밀 단어가 들어간 말은 쓸 수 없어요.';
      if (L.length === 2 && normText(L[0]) === normText(L[1])) return '서로 다른 힌트를 써 주세요.';
      L.forEach(t => G.clues.push({ id, t })); G.sent.push(id); if (givers(G).every(x => G.sent.includes(x))) toCheck(G); return true;
    }
    if (a.do === 'off' && G.stage === 'check' && giver && G.clues[a.i] && !G.clues[a.i].dup) { G.clues[a.i].off = !G.clues[a.i].off; return true; }
    if (a.do === 'show' && G.stage === 'check' && giver) { G.stage = 'guess'; return true; }
    if (a.do === 'guess' && G.stage === 'guess' && !giver) {
      G.guess = cut(a.t); if (!G.guess) finish(G, 'pass'); else if (answersOf(word(G)).some(x => normText(x) === normText(G.guess))) finish(G, 'ok'); else { G.stage = 'judge'; G.yn = {}; } return true;
    }
    if (a.do === 'judge' && G.stage === 'judge' && giver && !(id in G.yn)) { G.yn[id] = !!a.yes; count(G); return true; }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.turn) { if (G.used >= G.total) G.stage = 'over'; else deal(G); return true; }
  },
  skip(G, id) {
    if (G.stage === 'pick') { G.pick = [0, 1, 2, 3, 4].find(i => !G.no.includes(i)); G.stage = 'clue'; }
    else if (G.stage === 'clue') { G.sent.push(id); if (givers(G).every(x => G.sent.includes(x))) toCheck(G); }
    else if (G.stage === 'guess') finish(G, 'pass'); else if (G.stage === 'check') G.stage = 'guess'; else if (G.stage === 'judge') { G.yn[id] = null; count(G); }
  },
  view(G, id) {
    const iG = id === G.guesser, open = ['judge', 'result', 'over'].includes(G.stage), V = { k: G.turn + G.stage, turn: G.turn, stage: G.stage, iG, who: nm(G, G.guesser), used: G.used, total: G.total, no: G.no, per: per(G), sent: G.sent.includes(id), over: G.stage === 'over', log: G.stage === 'over' ? G.log : 0, st: G.st, guess: G.guess, score: { label: '함께 모은 점수', total: G.score + '점', each: [['남은 카드', G.total - Math.min(G.used, G.total) + '장']] }, pts: G.score };
    if (G.pick >= 0 && (!iG || open)) V.word = word(G);
    if (G.stage === 'check' && !iG) V.clues = G.clues.map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off, dup: c.dup }));
    if (G.stage === 'guess') V.clues = G.clues.filter(c => !iG || !c.off).map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off }));
    if (open) V.clues = G.clues.map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off }));
    if (G.stage === 'check' && iG) V.cnt = G.clues.length;
    if (G.stage === 'judge') { V.did = id in G.yn; V.cnt = `${Object.keys(G.yn).length}/${givers(G).length}명`; }
    if (G.stage === 'result' && G.yn) V.vt = VOTE.text(G.yn);
    return V;
  },
  html(V, { esc }) {
    const head = `<div class="top"><h2>${V.over ? '게임 끝!' : `술래: ${esc(V.who)}`}</h2></div>`, w = `<div class="card surf"><h3>비밀 단어</h3><p class="big">${esc(V.word)}</p></div>`;
    const list = (L, btn) => `<ul class="pills">${L.map((c, i) => btn && !c.dup ? `<li style="padding:0;border:0;background:none;box-shadow:none"><button class="pill ${c.off ? 'off' : ''}" data-off="${i}">${esc(c.t)} <small class="mute">${esc(c.by)}</small></button></li>` : `<li class="${c.off ? 'pill off' : ''}">${esc(c.t)} <small class="mute">${esc(c.by)}</small></li>`).join('') || '<li>남은 힌트가 없어요</li>'}</ul>`;
    if (V.stage === 'pick') return head + (V.iG ? `<p>숫자를 하나 골라 주세요. 단어는 나만 볼 수 없어요.</p><div class="row">${[0, 1, 2, 3, 4].map(i => `<button class="btn" style="font-size:28px;flex:1 1 64px" data-p="${i}" ${V.no.includes(i) ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div>` : `<p>${esc(V.who)} 님이 숫자를 고르고 있어요.</p>`);
    if (V.stage === 'clue') return head + (V.iG ? '<p>다른 사람들이 힌트를 쓰고 있어요. 화면을 보지 말고 기다려요.</p>' : w + (V.sent ? '<p>힌트를 냈어요. 다른 사람을 기다려요.</p>' : `<form id="cf">${Array.from({ length: V.per }, (_, i) => `<label class="f">한 단어 힌트${V.per > 1 ? ' ' + (i + 1) : ''}<input class="in" id="c${i}" maxlength="14" autocomplete="off"></label>`).join('')}<button class="btn go wide">힌트 내기</button></form>${V.no.length < 4 ? '<button class="txt" id="swap">모르는 단어예요 (다른 번호로)</button>' : ''}`));
    if (V.stage === 'check') return head + (V.iG ? `<p>겹친 힌트를 지우고 있어요. 조금만 기다려요.</p>` : `${w}<p>겹친 힌트는 지웠어요. 규칙에 어긋난 힌트가 있으면 눌러서 지워 주세요.</p>${list(V.clues, 1)}<button class="btn go wide" id="show">술래에게 보여 주기</button>`);
    if (V.stage === 'guess') return head + (V.iG ? `<p>남은 힌트예요.</p>${list(V.clues)}<form id="gf"><label class="f">어떤 단어일까요?<input class="in" id="g" maxlength="20" autocomplete="off"></label><button class="btn go wide">정답 말하기</button></form><button class="txt" id="pass">모르겠어요 (넘기기)</button>` : `${w}${list(V.clues)}<p>술래가 생각하고 있어요.</p>`);
    if (V.stage === 'judge') return head + w + `<div class="card surf"><h3>술래의 답</h3><p class="big" style="color:var(--blue)">${esc(V.guess)}</p></div>` + (V.iG ? '<p>단어와 똑같지 않아요. 친구들이 투표하고 있어요.</p>' : V.did ? `<p>투표했어요. (${V.cnt}) 모두 고르면 결과가 나와요.</p>` : '<p>단어와 똑같지 않아요. 정답으로 인정할까요? 모두 골라야 하고, 절반이 넘어야 인정돼요.</p><div class="row"><button class="btn" id="jy">인정</button><button class="btn go" id="jn">오답</button></div>');
    if (V.stage === 'result') return head + `<h2 style="color:var(--${V.st === 'ok' ? 'blue' : 'coral'})">${{ ok: '맞혔어요! +1점', no: '아쉬워요. 다음 카드도 한 장 잃어요', pass: '이번 카드는 넘겼어요' }[V.st]}</h2>${V.vt ? `<p>술래의 답: <b>${esc(V.guess)}</b><br>${V.vt}</p>` : ''}${w}${list(V.clues)}<button class="btn go wide" id="next">${V.used >= V.total ? '결과 보기' : '다음 카드'}</button>`;
    return head + `<div class="card surf"><h3>함께 모은 점수</h3><p class="big">${V.pts}점 / ${V.total}점</p></div><table class="tbl">${V.log.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${{ ok: '맞힘', no: '틀림', pass: '넘김' }[b]}</td></tr>`).join('')}</table>`;
  },
  wire(el, V, { send }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)), sub = (q, f) => { const x = el.querySelector(q); if (x) x.onsubmit = e => { e.preventDefault(); f(); }; };
    on('[data-p]', b => send({ do: 'pick', i: +b.dataset.p })); on('#swap', () => send({ do: 'swap' })); on('[data-off]', b => send({ do: 'off', i: +b.dataset.off })); on('#show', () => send({ do: 'show' }));
    sub('#cf', () => send({ do: 'clue', t: Array.from({ length: V.per }, (_, i) => el.querySelector('#c' + i).value) })); sub('#gf', () => { const t = el.querySelector('#g').value; if (normText(t)) send({ do: 'guess', t }); });
    on('#pass', () => send({ do: 'guess', t: '' })); on('#jy', () => send({ do: 'judge', yes: true })); on('#jn', () => send({ do: 'judge', yes: false })); on('#next', () => send({ do: 'next', k: V.turn }));
  },
});
}
