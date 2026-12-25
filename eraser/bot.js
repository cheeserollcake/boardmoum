/* 컴퓨터 상대 - 이레이저: 힌트를 여러 개 내고, 받은 판에서는 가장 결정적인 힌트를 지움 */
BOT.eraser = {
  words: 1,
  delay: G => G.stage === 'write' ? 7000 + B.R(9000) : G.stage === 'pass' ? 4000 + B.R(5000) : 2000 + B.R(1500),
  act(G, i, M, { g }) {
    const pool = Object.values(ERASER_WORDS).flat();
    if (G.stage === 'write') { const c = B.best([0, 1, 2, 3, 4], k => W.hints(G.D[i].card[k][1]).length, 3), w = G.D[i].card[c][1], h = [...W.hints(w), ...W.fill.filter(f => !W.bad(f, w))].slice(0, G.N), a = { do: 'write', c }; shuffle(h).forEach((t, k) => a['h' + k] = t); return a; }
    if (G.stage === 'pass') { const b = G.D[g.lib.own(G, i)], on = b.h.flatMap((t, k) => t ? [k] : []), hs = on.map(k => b.h[k]), P = G.cfg.cat ? ERASER_WORDS[b.w[0]] : pool, R = W.rank(hs, P), t = R[0][1] > .5 && (R[0][1] - R[1][1] > .08 || B.ok(.5)) ? R[0][0] : R[0][1] > .5 ? R[1][0] : ''; return { do: 'pass', t, x: B.best(on, k => W.rel(b.h[k], R[0][0]) - B.avg(P.map(w => W.rel(b.h[k], w))), .15) }; }
    return { do: 'judge', y: G.J.flatMap((q, k) => q.i !== i && W.same(G.D[q.j].ans[q.i].t, G.D[q.j].w[1]) ? [k] : []) };
  },
};
