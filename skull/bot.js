/* 컴퓨터 상대 - 스컬: 내 카드와 분위기로 부를 송이를 정하고, 가끔 해골을 깔고 허풍을 침 */
BOT.skull = {
  delay: () => 1600 + B.R(1300),
  act(G, i, M, { g }) {
    const { left, total } = g.lib, d = G.D[i], h = left(d), safe = !d.pile.includes(1), others = B.sum(G.D.filter((_, j) => j !== i).map(e => e.pile.length)), est = safe ? d.pile.length + others * .55 : 0;
    const put = () => { const sk = h.includes(1), ro = h.includes(0); return { do: 'put', x: sk && (!ro || B.r() < (d.pile.length ? B.sk(.45, .12) : B.sk(.55, .3))) ? 1 : 0 }; };
    if (G.stage === 'first') return put(); if (G.stage === 'lose') return { do: 'lose', x: d.h.filter(x => x).length && d.h.length > 2 && B.r() < .75 ? 0 : B.one(d.h) };
    if (G.stage === 'play') { const go = h.length ? .18 + d.pile.length * .16 + total(G) * .03 : 1; if (B.r() > go) return put(); if (safe) return { do: 'bid', n: B.clamp(Math.round(d.pile.length + B.r() * 1.2), 1, total(G)) }; return h.length && B.r() < .5 ? put() : { do: 'bid', n: B.r() < .8 ? 1 : 2 > total(G) ? 1 : 2 }; }
    if (G.stage === 'bid') { const n = G.bid + 1; if (n > total(G)) return { do: 'pass' }; if (!safe) return n <= Math.max(1, total(G) - G.N) && B.r() < B.sk(.7, .2) ? { do: 'bid', n } : { do: 'pass' }; return n <= est + (B.r() - .35) * B.sk(3.4, .7) ? { do: 'bid', n } : { do: 'pass' }; }
    const L = G.D.flatMap((e, j) => j !== i && e.up < e.pile.length ? [j] : []); return { do: 'open', j: B.best(L, j => (G.D[j].up ? .8 : 0) + (G.D[j].h.length < 4 ? .2 : 0) - G.D[j].pile.length * .1 + (M.s === j ? -.8 : 0), .8) };
  },
};
