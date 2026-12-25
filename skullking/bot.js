/* 컴퓨터 상대 - 스컬킹: 이길 만한 카드를 세어 예상하고, 예상 횟수에 맞춰 이기거나 짐 */
{
const str = (g, x, N) => { const { kind, col, num } = g.lib, k = kind(x); if (k === 'k') return .93; if (k === 'p') return .8; if (k === 't') return .65; if (k === 'm') return .42; if (k === 'e') return 0; const n = num(x), a = N / 4; return col(x) === 0 ? Math.max(.08, .3 + n * .045 - a * .1) : Math.max(0, Math.pow(n / 14, 5 + N * .6) * .72); };
BOT.skullking = {
  delay: G => G.stage === 'bid' ? 1200 + B.R(900) : 1000 + B.R(600),
  act(G, i, M, { g }) {
    const L = g.lib, d = G.D[i]; if (G.stage === 'bid') return { do: 'bid', n: B.clamp(Math.round(B.sum(d.h.map(x => str(g, x, G.N))) + B.nz(.5)), 0, G.rd) };
    const C = L.legal(G, i).flatMap(x => x === 61 ? [{ x, as: 'p' }, { x, as: 'e' }] : [{ x }]), need = d.bid - d.won, last = G.tr.length === G.N - 1, wins = c => L.winner([...G.tr, { i, ...c }]) === G.tr.length, s = c => c.as === 'e' ? 0 : str(g, c.x, G.N);
    const W = C.filter(wins), X = C.filter(c => !wins(c)); let p; if (need > 0) { if (!W.length) p = B.best(X, c => -s(c)); else if (last) p = B.best(W, c => -s(c)); else p = s(B.best(W, s)) > .55 || need >= d.h.length ? B.best(W, s) : X.length ? B.best(X, c => -s(c)) : B.best(W, c => -s(c)); } else p = X.length ? B.best(X, s) : B.best(W, c => -s(c)); return { do: 'play', ...p };
  },
};
}
