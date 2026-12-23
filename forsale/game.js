/* 포세일: 집을 싸게 사서 비싸게 팔기 */
{
const lot = G => { G.lot = G.deck.splice(0, G.N).sort((a, b) => a - b); G.bid = 0; G.D.forEach(d => { d.bid = 0; d.out = false; }); G.stage = 'buy'; };
const sell = G => { G.pay = G.cash.splice(0, G.N).sort((a, b) => a - b); G.D.forEach(d => d.put = 0); G.stage = 'sell'; };
function got(G, i, half) { const d = G.D[i], x = G.lot.shift(), p = half ? Math.ceil(d.bid / 2) : d.bid; d.c -= p; d.h.push(x); d.h.sort((a, b) => a - b); d.out = true; K.say(G, `${K.nm(G, i)} 님이 ${p}천 원을 내고 ${x}번 집을 샀어요.`); }
kit({
  key: 'forsale', title: '포세일', min: 3, max: 6,
  rules: ['1번부터 30번까지 집이 있어요. 번호가 클수록 좋은 집이에요.', '1단계 사기: 집이 사람 수만큼 나와요. 차례대로 더 큰 돈을 부르거나 포기해요.', '포기하면 남은 집 중 가장 낮은 번호를 받고, 부른 돈의 절반(반올림)만 내요. 끝까지 남은 사람은 부른 돈을 모두 내고 가장 좋은 집을 받아요.', '집을 모두 사면 2단계 팔기: 수표가 사람 수만큼 나와요. 모두 집을 한 채씩 몰래 골라 동시에 내요.', '높은 번호 집을 낸 사람부터 큰 수표를 받아요.', '수표와 남은 돈을 더해 가장 부자인 사람이 이겨요. 단위는 천 원이에요.'],
  setup(G) { const cut = { 3: 24, 4: 28 }[G.N] || 30; G.deck = shuffle(K.range(1, 30)).slice(0, cut); G.cash = shuffle([0, 0, ...K.range(2, 15).flatMap(x => [x, x])]).slice(0, cut); G.D.forEach(d => { d.c = G.N < 5 ? 18 : 14; d.h = []; d.m = []; }); lot(G); },
  next(G) { G.rd++; if (G.deck.length) lot(G); else if (G.cash.length) sell(G); else K.finish(G, G.D.map(d => d.c + K.sum(d.m)), { unit: '천 원', tie: G.D.map(d => d.c) }); },
  todo: G => G.stage === 'buy' ? [G.t] : G.D.flatMap((d, i) => d.put ? [] : [i]),
  moves: (G, i) => G.stage === 'buy' ? [{ do: 'pass' }, ...(G.D[i].c > G.bid ? [{ do: 'bid', n: G.bid + 1 }] : [])] : G.D[i].h.map(x => ({ do: 'put', x })),
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'buy' && a.do === 'bid') { if (!(Number.isInteger(a.n) && a.n > G.bid && a.n <= d.c)) return false; d.bid = G.bid = a.n; G.t = K.next(G, i, j => !G.D[j].out); return true; }
    if (G.stage === 'buy' && a.do === 'pass') { got(G, i, true); const L = G.D.flatMap((x, j) => x.out ? [] : [j]); if (L.length === 1) { got(G, L[0], false); G.t = L[0]; G.stage = 'end'; } else G.t = K.next(G, i, j => !G.D[j].out); return true; }
    if (G.stage === 'sell' && a.do === 'put' && d.h.includes(a.x)) { d.put = a.x; d.h.splice(d.h.indexOf(a.x), 1); if (G.D.every(x => x.put)) { G.sold = G.D.map((x, j) => [j, x.put]).sort((p, q) => p[1] - q[1]).map(([j, x], k) => { G.D[j].m.push(G.pay[k]); return [j, x, G.pay[k]]; }).reverse(); G.stage = 'end'; } return true; }
  },
  view: (G, i) => ({ lot: G.lot, bid: G.bid, D: G.D.map(d => [d.bid, d.out, d.h.length + (d.put ? 1 : 0), !!d.put]), c: G.D[i].c, h: G.D[i].h, m: G.D[i].m, put: G.D[i].put, pay: G.pay, sold: G.stage !== 'buy' && G.sold, left: G.deck.length, ph: G.pay ? 2 : 1, sim: G.stage === 'sell', go: G.deck.length ? '다음 집들' : G.cash.length ? '집 팔기' : '최종 결과 보기' }),
  html(V, u) {
    const home = (x, o = {}) => u.c(x, { c: x > 20 ? 'r' : x > 10 ? 'b' : 'w', u: '번 집', ...o }), chk = x => u.c(x || '꽝', { c: 'g', u: x ? '천 원' : '' });
    const mine = u.box('나만 보는 내 재산', `<p>돈 <b>${V.c}천 원</b>${V.m.length ? ` · 수표 ${V.m.join(', ')}` : ''}</p>${V.stage === 'sell' && !V.put ? '' : u.row(V.h.map(x => home(x, { k: 'sm' })))}`);
    if (V.over) return '';
    if (V.stage === 'end') return V.ph === 2 ? `<h2>집을 팔았어요</h2>${u.row(V.sold.map(([j, x, p]) => `<div style="text-align:center"><b>${u.nm(j)}</b><br>${home(x)} → ${chk(p)}</div>`))}${mine}` : `<h2>집이 모두 팔렸어요</h2>${mine}`;
    if (V.stage === 'sell') return `<h2>집을 한 채 골라 팔아요</h2>${u.box('이번 수표', u.row(V.pay.map(chk)))}${V.put ? `<p>${V.put}번 집을 냈어요. 모두 내면 공개해요.</p>` : u.row(V.h.map(x => home(x, { s: { x }, on: u.m.x === x }))) + u.btn('이 집 팔기', { do: 'put', x: u.m.x }, { k: 'go wide', dis: u.m.x == null })}${mine}`;
    const n = Math.max(V.bid + 1, u.m.n || 0);
    return u.turn(`지금 가장 큰 값: <b>${V.bid}천 원</b>`) + u.row(V.lot.map(x => home(x, { k: 'big' })), 'mid') + (V.mine ? `<div class="act">${n <= V.c ? `<div class="kr">${u.sel('−', { n: n - 1 }, false, { dis: n <= V.bid + 1 })}${u.btn(`${n}천 원 부르기`, { do: 'bid', n }, { k: '' })}${u.sel('+', { n: n + 1 }, false, { dis: n >= V.c })}</div>` : ''}${u.btn(`포기하고 ${V.lot[0]}번 받기`, { do: 'pass' })}</div>` : '') + u.ppl(i => `<span>${V.D[i][1] ? '받음' : V.D[i][0] + '천 원'}</span>`) + mine;
  },
});
}
