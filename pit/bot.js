/* 컴퓨터 상대 - 핏: 가장 많이 가진 것을 모으고, 필요 없는 것을 같은 장수로 바꿈 */
{
const V = [100, 85, 75, 60, 80, 65, 55, 50];
BOT.pit = {
  words: 1, race: 1,
  live: G => G.stage === 'trade', delay: () => 2200 + B.R(2600),
  act(G, i, M) {
    if (G.stage !== 'trade') return null; const d = G.D[i], h = d.h; if (h.includes(9)) return { do: 'bell' }; const top = B.best(B.range(0, h.length - 1), c => h[c] * 40 + V[c] * .3 + (M.top === c ? 25 : 0)); M.top = top;
    const L = h.flatMap((n, c) => n && c !== top ? [c] : []), O = G.D.flatMap((e, j) => j !== i && e.o ? [[j, e.o.n]] : []), fit = O.flatMap(([j, n]) => L.filter(c => h[c] >= n).map(c => ({ do: 'swap', j, c, n }))); if (fit.length && B.ok(.75)) return B.best(fit, a => (h[a.c] === a.n ? 3 : 0) + a.n + (M.last === a.c ? -3 : 0), 1.5);
    M.t = (M.t || 0) + 1; if (d.o && M.t % 3) return null; const c = B.best(L, c => Math.min(4, h[c]), 1.2); M.last = c; return { do: 'offer', c, n: Math.max(1, Math.min(4, h[c]) - (B.r() < .3 ? 1 : 0)) };
  },
};
}
