/* 컴퓨터 상대 - 포세일: 집들의 차이가 클 때만 값을 올리고, 큰돈이 걸리면 좋은 집을 냄 */
BOT.forsale = {
  act(G, i, M) {
    const d = G.D[i];
    if (G.stage === 'buy') { const k = G.lot.join(), alive = G.D.filter(x => !x.out).length, step = (G.lot[1] ?? G.lot[0]) - G.lot[0], gap = G.lot.at(-1) - G.lot[0]; if (M.k !== k && !d.bid) { M.k = k; M.q = .75 + B.r() * .5; } const left = Math.max(1, G.deck.length / G.N + 1), lim = Math.min(d.c, Math.round((gap * .28 + step * .22 + 1) * (M.q || 1)), Math.round(d.c / left * 1.9 + 1)); return G.bid + 1 <= lim && !(alive === 2 && step < 3 && B.r() < .7) ? { do: 'bid', n: G.bid + 1 } : { do: 'pass' }; }
    const h = [...d.h].sort((a, b) => a - b), q = B.avg(G.pay) / 15, sp = (G.pay.at(-1) - G.pay[0]) / 15, t = B.clamp((q - .25) * 1.1 + (sp - .6) * .5 + (B.r() - .5) * .35, 0, 1); return { do: 'put', x: h[Math.round(t * (h.length - 1))] };
  },
};
