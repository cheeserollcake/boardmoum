/* 쏘클로버: 카드 4장의 이웃한 두 낱말을 힌트 하나로 묶고, 친구들이 제자리를 찾음
   카드의 낱말은 [위, 오른쪽, 아래, 왼쪽]. rot만큼 시계 방향으로 돌림. 자리는 0 왼위, 1 오른위, 2 오른아래, 3 왼아래 */
{
const face = (c, rot) => [0, 1, 2, 3].map(i => c[(i - rot + 4) % 4]);
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const SIDE = ['위', '오른쪽', '아래', '왼쪽'];
function openBoard(G) { const b = G.boards[G.b]; G.stage = 'solve'; G.try = 1; G.slot = [null, null, null, null]; G.lock = [0, 0, 0, 0]; G.tray = shuffle([0, 1, 2, 3, 4]); G.rots = [0, 0, 0, 0, 0].map(() => Math.floor(Math.random() * 4)); G.v = 0; }
playGame({
  key: 'soclover', title: '쏘클로버', min: 3, max: 6, demo: window.DEMO, panel: window.PANEL,
  rules: ['각자 클로버 판에 낱말 카드 4장이 놓여요.', '클로버의 네 변마다 바깥쪽 낱말 두 개를 함께 떠올리게 하는 한 단어 힌트를 써요.', '모두 쓰면 한 사람씩 판을 공개해요. 카드에는 가짜 한 장이 섞여요.', '판 주인은 말하지 않고, 나머지 사람이 상의해서 카드를 제자리에 놓아요. 카드를 돌릴 수도 있어요.', '한 번에 모두 맞히면 6점! 틀리면 틀린 카드만 빼고 한 번 더 도전하고, 맞힌 카드 수만큼 점수를 얻어요.'],
  options: [LEVEL_OPT],
  start(players, cfg) {
    let W = shuffle(WORDS[cfg.level]).map(w => answersOf(w)[0]); W = shuffle([...new Set(W)]);
    return { players, stage: 'write', b: 0, score: 0, got: [], boards: players.map(p => ({ id: p.id, cards: Array.from({ length: 5 }, () => W.splice(0, 4)), rot: [0, 0, 0, 0].map(() => Math.floor(Math.random() * 4)), clue: null })) };
  },
  pending: G => G.stage === 'write' ? G.boards.filter(b => !b.clue).map(b => b.id) : G.stage === 'solve' ? G.players.map(p => p.id).filter(id => id !== G.boards[G.b].id) : [],
  act(G, id, a) {
    if (a.do === 'write' && G.stage === 'write') {
      const b = G.boards.find(b => b.id === id), L = (Array.isArray(a.t) ? a.t : []).map(t => cut(t, 12)); if (b.clue) return false;
      if (L.length !== 4 || L.some(t => !normText(t))) return '네 변에 모두 힌트를 써 주세요.'; if (L.some(t => /\s/.test(t))) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      const used = b.cards.slice(0, 4).flat().map(normText); if (L.some(t => used.includes(normText(t)))) return '내 카드에 있는 낱말은 힌트로 쓸 수 없어요.';
      b.clue = L; if (G.boards.every(b => b.clue)) openBoard(G); return true;
    }
    if (G.stage === 'solve' && id !== G.boards[G.b].id) {
      const at = G.slot.indexOf(a.c), okC = a.c >= 0 && a.c < 5, okS = a.s >= 0 && a.s < 4 && !G.lock[a.s];
      if (a.do === 'put' && okC && okS && !(at >= 0 && G.lock[at])) { const was = G.slot[a.s]; if (at >= 0) G.slot[at] = was; G.slot[a.s] = a.c; return true; }
      if (a.do === 'rot' && okC && !(at >= 0 && G.lock[at])) { G.rots[a.c] = (G.rots[a.c] + 1) % 4; return true; }
      if (a.do === 'take' && at >= 0 && !G.lock[at]) { G.slot[at] = null; return true; }
      if (a.do === 'check') {
        if (G.slot.some(x => x === null)) return '네 자리에 카드를 모두 놓아 주세요.';
        const b = G.boards[G.b], good = G.slot.map((c, i) => c === i && G.rots[c] === b.rot[i]), n = good.filter(Boolean).length;
        if (G.try === 1 && n < 4) { G.try = 2; G.lock = good.map(Number); G.slot = G.slot.map((c, i) => good[i] ? c : null); return true; }
        G.good = good; G.pt = G.try === 1 ? 6 : n; G.score += G.pt; G.got.push([nm(G, b.id), G.pt]); G.stage = 'result'; return true;
      }
    }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.b) { if (G.b < G.boards.length - 1) { G.b++; openBoard(G); } else G.stage = 'over'; return true; }
  },
  skip(G, id) { if (G.stage === 'write') { G.boards.find(b => b.id === id).clue = ['?', '?', '?', '?']; if (G.boards.every(b => b.clue)) openBoard(G); } else { G.good = [0, 0, 0, 0]; G.pt = G.lock.filter(Boolean).length; G.score += G.pt; G.got.push([nm(G, G.boards[G.b].id), G.pt]); G.stage = 'result'; } },
  view(G, id) {
    const V = { k: G.stage + G.b, stage: G.stage, b: G.b, over: G.stage === 'over', score: { label: '함께 모은 점수', total: G.score + '점', each: G.got }, max: G.boards.length * 6, sum: G.score, got: G.got };
    if (G.stage === 'write') { const b = G.boards.find(b => b.id === id); V.sent = !!b.clue; V.cards = b.rot.map((r, i) => face(b.cards[i], r)); }
    if (G.stage === 'solve' || G.stage === 'result') { const b = G.boards[G.b]; V.owner = nm(G, b.id); V.isO = b.id === id; V.clue = b.clue; V.tr = G.try;
      if (G.stage === 'solve') { V.C = G.rots.map((r, i) => face(b.cards[i], r)); V.slot = G.slot; V.lock = G.lock; V.tray = G.tray.filter(c => !G.slot.includes(c)); }
      else { V.cards = b.rot.map((r, i) => face(b.cards[i], r)); V.pt = G.pt; V.last = G.b === G.boards.length - 1; } }
    return V;
  },
  html(V, { esc, mem }) {
    const sp = w => `<span${w.length > 4 ? ' class="lg"' : ''}>${esc(w)}</span>`, card = (w, x = '') => `<div class="sc-card surf ${x}">${sp(w[0])}<div>${sp(w[3])}${sp(w[1])}</div>${sp(w[2])}</div>`;
    const board = (side, cell) => `<div class="sc-board"><div class="t">${side(0)}</div><div class="l">${side(3)}</div><div class="c">${[0, 1, 3, 2].map(cell).join('')}</div><div class="r">${side(1)}</div><div class="b">${side(2)}</div></div>`;
    if (V.stage === 'write') return V.sent ? '<h2>힌트를 다 썼어요</h2><p>모두 쓰면 한 사람씩 판을 공개해요.</p>' : `<h2>네 변에 힌트를 써요</h2><p class="mute">변에 맞닿은 낱말 두 개를 함께 떠올릴 수 있는 한 단어를 써요.</p><form id="wf">${board(i => `<input class="in" id="k${i}" maxlength="12" autocomplete="off" aria-label="${SIDE[i]} 힌트" placeholder="${SIDE[i]} 힌트">`, i => card(V.cards[i]))}<p class="mute sc-help">${[[0, 0, 1, 0], [1, 1, 2, 1], [2, 3, 2, 2], [3, 0, 3, 3]].map(([s, a, b, f]) => `${SIDE[s]}: ${esc(V.cards[a][f])} + ${esc(V.cards[b][f])}`).join(' · ')}</p><button class="btn go wide">다 썼어요</button></form>`;
    const clue = i => `<strong class="sc-clue">${esc(V.clue[i])}</strong>`;
    if (V.stage === 'solve') {
      const s = V.isO ? null : mem.c;
      return `<div class="top"><div><p class="mute">${V.tr === 2 ? '두 번째 도전! 맞힌 카드는 그대로 두었어요.' : '첫 번째 도전'}</p><h2>${esc(V.owner)} 님의 클로버</h2></div></div>${V.isO ? '<p>내 판이에요. 아무 말도 하지 말고 지켜봐요.</p>' : '<p class="mute">아래 카드를 누르고 놓을 자리를 눌러요. 고른 카드를 한 번 더 누르면 돌아가요.</p>'}
        <div class="two sc-two">${board(clue, i => { const c = V.slot[i]; return `<button class="sc-slot ${V.lock[i] ? 'lock' : ''}" data-s="${i}" ${V.isO || V.lock[i] ? 'disabled' : ''} aria-label="${['왼쪽 위', '오른쪽 위', '오른쪽 아래', '왼쪽 아래'][i]} 자리">${c === null ? '<i>여기</i>' : card(V.C[c], s === c ? 'sel' : '')}</button>`; })}
        <div class="col"><div class="sc-tray">${V.tray.map(c => `<button data-c="${c}" ${V.isO ? 'disabled' : ''}>${card(V.C[c], s === c ? 'sel' : '')}</button>`).join('')}</div>
        ${V.isO ? '' : `<div class="row"><button class="btn sub" id="rot" ${s == null ? 'disabled' : ''}>고른 카드 돌리기</button><button class="btn sub" id="take" ${V.slot.includes(s) && s != null ? '' : 'disabled'}>빼기</button><button class="btn go" id="chk" ${V.slot.includes(null) ? 'disabled' : ''}>확인하기</button></div>`}</div></div>`;
    }
    if (V.stage === 'result') return `<h2 style="color:var(--${V.pt === 6 ? 'blue' : 'coral'})">${V.pt === 6 ? '한 번에 성공! +6점' : `+${V.pt}점`}</h2><p>${esc(V.owner)} 님의 클로버는 이랬어요.</p>${board(clue, i => card(V.cards[i]))}<button class="btn go wide" id="next">${V.last ? '결과 보기' : '다음 사람 클로버'}</button>`;
    return `<h2>모두 합쳐 ${V.sum}점!</h2><p>가장 높은 점수는 ${V.max}점이에요.</p><table class="tbl">${V.got.map(([a, b]) => `<tr><td>${esc(a)} 님의 클로버</td><td>${b}점</td></tr>`).join('')}</table>`;
  },
  wire(el, V, { send, mem, redraw }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); if (V.stage !== 'solve') mem.c = null;
    const f = el.querySelector('#wf'); if (f) f.onsubmit = e => { e.preventDefault(); send({ do: 'write', t: [0, 1, 2, 3].map(i => el.querySelector('#k' + i).value) }); };
    const pick = c => { if (mem.c === c) send({ do: 'rot', c }); else { mem.c = c; redraw(); } };
    on('[data-c]', b => pick(+b.dataset.c)); on('[data-s]', b => { const s = +b.dataset.s, c = V.slot[s]; if (mem.c == null || mem.c === c) { if (c !== null) pick(c); } else send({ do: 'put', c: mem.c, s }); });
    on('#rot', () => send({ do: 'rot', c: mem.c })); on('#take', () => { const c = mem.c; mem.c = null; send({ do: 'take', c }); }); on('#chk', () => { mem.c = null; send({ do: 'check' }); }); on('#next', () => send({ do: 'next', k: V.b }));
  },
});
}
