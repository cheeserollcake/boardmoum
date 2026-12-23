/* 스컬: 장미만 뒤집기. 해골을 숨기고 속이기 */
{
const alive = (G, i) => G.D[i].h.length > 0, total = G => K.sum(G.D.map(d => d.pile.length));
function fresh(G, first) {
  G.D.forEach(d => { d.pile = []; d.up = 0; d.pass = false; }); const L = G.D.flatMap((d, i) => d.h.length ? [i] : []); if (L.length === 1) return K.win(G, `${K.nm(G, L[0])} 님 승리!`);
  G.t = alive(G, first) ? first : K.next(G, first, j => alive(G, j)); G.start = G.t; G.bid = 0; G.by = -1; G.stage = 'first'; G.rd++;
}
const left = d => { const h = [...d.h]; d.pile.forEach(x => h.splice(h.indexOf(x), 1)); return h; };
function open(G, j) {
  const d = G.D[j], x = d.pile[d.pile.length - 1 - d.up++], me = G.D[G.by]; G.need--;
  if (x) {
    K.say(G, `해골이다! ${j === G.by ? '자기' : K.nm(G, j) + ' 님의'} 해골을 뒤집었어요.`);
    if (j === G.by) { G.stage = 'lose'; G.t = G.by; } else { me.h.splice(K.R(me.h.length), 1); K.say(G, `${K.nm(G, G.by)} 님이 카드 한 장을 잃었어요.`); G.nextT = G.by; G.stage = 'end'; } return;
  }
  if (!G.need) { me.win++; K.say(G, `${K.nm(G, G.by)} 님이 장미 ${G.bid}송이를 모두 찾았어요!`); if (me.win >= 2) K.win(G, `${K.nm(G, G.by)} 님 승리!`); else { G.nextT = G.by; G.stage = 'end'; } }
}
const raise = (G, i, n) => { G.bid = n; G.by = i; if (n >= total(G)) return reveal(G); G.t = K.next(G, i, j => alive(G, j) && !G.D[j].pass); };
const reveal = G => { G.stage = 'open'; G.t = G.by; G.need = G.bid; const d = G.D[G.by]; while (G.stage === 'open' && G.need && d.up < d.pile.length) open(G, G.by); };
kit({
  lib: { left, total },
  key: 'skull', title: '스컬', min: 3, max: 6,
  rules: ['모두 장미 3장과 해골 1장을 가져요. 먼저 한 장씩 뒤집어서 내려놓아요.', '차례가 되면 한 장을 더 올리거나, "장미를 몇 장 찾을 수 있다"고 도전해요.', '누가 도전하면 다음 사람부터는 더 큰 수를 부르거나 포기해요.', '가장 큰 수를 부른 사람이 그만큼 카드를 뒤집어요. 내 카드를 모두 먼저 뒤집고, 모자라면 다른 사람 카드를 위에서부터 골라요.', '장미만 나오면 성공! 두 번 성공하면 이겨요.', '해골이 나오면 카드 한 장을 잃어요. 카드가 하나도 없으면 탈락이고, 마지막까지 남아도 이겨요.'],
  setup(G) { G.D.forEach(d => { d.h = [0, 0, 0, 1]; d.win = 0; }); G.rd = 0; fresh(G, 0); },
  next(G) { fresh(G, G.nextT); },
  todo: G => G.stage === 'first' ? G.D.flatMap((d, i) => d.h.length && !d.pile.length ? [i] : []) : [G.t],
  moves(G, i) {
    const h = left(G.D[i]);
    if (G.stage === 'first') return h.map(x => ({ do: 'put', x })); if (G.stage === 'play') return [...h.map(x => ({ do: 'put', x })), { do: 'bid', n: 1 + K.R(total(G)) }];
    if (G.stage === 'bid') return [{ do: 'pass' }, { do: 'pass' }, { do: 'bid', n: G.bid + 1 }]; if (G.stage === 'lose') return G.D[i].h.map(x => ({ do: 'lose', x }));
    return G.D.flatMap((d, j) => d.up < d.pile.length ? [{ do: 'open', j }] : []);
  },
  act(G, i, a) {
    const d = G.D[i];
    if (a.do === 'put' && (G.stage === 'first' || G.stage === 'play')) { if (!left(d).includes(a.x)) return false; d.pile.push(a.x); if (G.stage === 'first') { if (G.D.every(x => !x.h.length || x.pile.length)) G.stage = 'play'; } else G.t = K.next(G, i, j => alive(G, j)); return true; }
    if (a.do === 'bid' && (G.stage === 'play' || G.stage === 'bid') && a.n > G.bid && a.n <= total(G)) { G.stage = 'bid'; K.say(G, `${K.nm(G, i)} 님: 장미 ${a.n}송이!`); raise(G, i, a.n); return true; }
    if (a.do === 'pass' && G.stage === 'bid') { d.pass = true; const n = K.next(G, i, j => alive(G, j) && !G.D[j].pass); if (n === G.by) reveal(G); else G.t = n; return true; }
    if (a.do === 'open' && G.stage === 'open' && a.j !== i && G.D[a.j]?.up < G.D[a.j]?.pile.length) { open(G, a.j); return true; }
    if (a.do === 'lose' && G.stage === 'lose' && d.h.includes(a.x)) { d.h.splice(d.h.indexOf(a.x), 1); G.nextT = i; G.stage = 'end'; return true; }
  },
  score: G => ({ label: '성공 2번이면 승리', each: G.players.map((p, i) => [p.name, G.D[i].win]) }),
  view: (G, i) => ({ h: left(G.D[i]), own: G.D[i].h, pile: G.D[i].pile, bid: G.bid, by: G.by, need: G.need, tot: total(G), D: G.D.map(d => ({ n: d.pile.length, up: d.pile.slice(d.pile.length - d.up).reverse(), all: d.h.length, p: d.pass })), sim: G.stage === 'first' }),
  html(V, u) {
    const f = x => x ? '해골' : '장미', cd = (x, o = {}) => u.c(x ? '☠' : '✿', { c: x ? 'k' : 'r', u: f(x), ...o });
    const canOpen = V.stage === 'open' && V.mine;
    const table = u.ppl(i => { const d = V.D[i]; return `<span class="mini">${d.all ? `가진 카드 ${d.all}장${d.p ? ' · 포기' : ''}` : '탈락'}</span>${u.row([...K.times(d.n - d.up.length, k => u.back('', { k: 'sm', a: canOpen && !k && i !== V.me ? { do: 'open', j: i } : null })), ...d.up.map(x => cd(x, { k: 'sm' }))])}`; }, V.stage === 'first' ? [] : [V.t]);
    let x = '';
    const mine = V.over ? '' : `<p class="mini">내가 내려놓은 카드(아래→위): ${V.pile.map(f).join(', ') || '없음'}</p>`;
    if (V.stage === 'first') x = V.pile.length || !V.own.length ? `<h2>${V.own.length ? '내려놓았어요' : '탈락했어요'}</h2>` : `<h2>첫 카드를 내려놓아요</h2>${u.row(V.h.map(c => cd(c, { a: { do: 'put', x: c } })))}`;
    else if (V.stage === 'play') x = u.turn() + (V.mine ? `${V.h.length ? `<p>한 장 더 올리거나</p>${u.row(V.h.map(c => cd(c, { a: { do: 'put', x: c } })))}` : '<p>더 올릴 카드가 없어요.</p>'}<p>장미를 몇 송이 찾을지 도전해요.</p>${u.row(K.range(1, V.tot).map(n => u.sel(n, 0, false, { a: { do: 'bid', n } })))}` : '');
    else if (V.stage === 'bid') x = `<h2>${u.nm(V.by)} 님: 장미 ${V.bid}송이!</h2>` + (V.mine ? `<p>더 큰 수를 부르거나 포기해요.</p>${u.row(K.range(V.bid + 1, V.tot).map(n => u.sel(n, 0, false, { a: { do: 'bid', n } })))}${u.btn('포기', { do: 'pass' }, { k: 'sub' })}` : `<p>${u.nm(V.t)} 님이 생각하고 있어요.</p>`);
    else if (V.stage === 'open') x = `<h2>${V.mine ? `장미를 ${V.need}송이 더 찾아요` : `${u.nm(V.t)} 님이 장미를 찾고 있어요`}</h2>${V.mine ? '<p>다른 사람의 카드를 눌러 뒤집어요.</p>' : ''}`;
    else if (V.stage === 'lose') x = V.mine ? `<h2>버릴 카드를 골라요</h2>${u.row(V.own.map(c => cd(c, { a: { do: 'lose', x: c } })))}` : `<h2>${u.nm(V.t)} 님이 버릴 카드를 고르고 있어요</h2>`;
    else if (V.stage === 'end') x = '<h2>이번 도전이 끝났어요</h2>';
    return x + table + mine;
  },
});
}
