/* 컴퓨터 상대 - 달무티: 높은 숫자부터 덜어 내고 좋은 카드는 아낌 */
BOT.dalmuti = {
  delay: () => 850 + B.R(600),
  act(G, i, M, { g }) {
    const d = G.D[i], h = d.h; if (G.stage === 'pick') return { do: 'pick', k: B.one(G.sp.map((_, k) => k).filter(k => !Object.values(G.pk).includes(k))) }; if (G.stage === 'open') return { do: 'ok' }; if (G.stage === 'rev') return { do: 'rev', y: G.ord.indexOf(i) >= G.N / 2 || B.r() < .1 };
    if (G.stage === 'tax') { const n = G.tax.find(t => t.q === i && !t.back).n, c = r => h.filter(x => x === r).length; return { do: 'back', L: [...h].filter(x => x < 13).sort((a, b) => c(a) - c(b) || b - a).slice(0, 40).sort((a, b) => (c(a) - c(b)) * 2 + (b - a)).slice(0, n) }; }
    const R = [...new Set(h.filter(x => x < 13))].map(r => ({ r, L: h.filter(x => x === r) })), J = h.filter(x => x === 13);
    if (!G.pile) { if (!R.length) return { do: 'play', L: J }; const b = R.length <= 2 ? B.best(R, x => -x.r + x.L.length * .5) : B.best(R, x => x.r + x.L.length * .6, .8); return { do: 'play', L: b.L }; }
    const n = G.pile.c.length, C = R.filter(x => x.r < G.pile.r && x.L.length >= n).map(x => ({ L: x.L.slice(0, n), cost: (12 - x.r) * .35 + (x.L.length - n) * 1.5 })); if (J.length) R.filter(x => x.r < G.pile.r && x.L.length < n && x.L.length + J.length >= n).forEach(x => C.push({ L: [...x.L, ...J.slice(0, n - x.L.length)], cost: (12 - x.r) * .35 + 2.2 * (n - x.L.length) })); if (!C.length) return { do: 'pass' };
    const b = B.best(C, x => -x.cost, .4), left = h.length - n, min = Math.min(...G.D.filter((e, j) => j !== i && e.h.length).map(e => e.h.length)); return left === 0 || b.cost < 3.2 || min < 5 || h.length < 7 || B.r() < .3 ? { do: 'play', L: b.L } : { do: 'pass' };
  },
};
