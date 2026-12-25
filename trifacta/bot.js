/* 컴퓨터 상대 - 트라이팩타: 낼 수 있는 식을 찾음. 서툴수록 못 찾거나 틀린 식을 내고, 와일드는 아껴 둠 */
BOT.trifacta = {
  delay: () => 2600 + B.R(2600),
  act(G, i, M, { g }) {
    const h = G.D[i].h, S = g.lib.STAR, T = G.T, first = T[0] == null, all = g.lib.plays(G, i), L = all.filter(P => B.my(G.n + '|' + P.map(p => p.join('')).join()) < B.sk(.35, 1.05));
    if (!L.length) {   // 계산을 틀림: 비슷하지만 맞지 않는 식
      if (h.length > 3 && B.r() < B.sk(.3, .01)) { const nums = h.map((x, k) => k).filter(k => h[k] !== S), p = shuffle(nums).slice(0, 3), s = shuffle([0, 1]).slice(0, 1); if (p.length === 3) { p.sort((a, b) => h[a] - h[b]); return { do: 'put', P: first ? [[0, p[0]], [1, p[1]], [2, p[2]]] : [[s[0], p[0]], [2, p[2]]] }; } } return { do: 'draw' };
    }
    return { do: 'put', P: B.best(L, P => P.length * 3 - (P.some(p => h[p[1]] === S) && P.length < h.length ? 2.2 : 0) + P.reduce((n, p) => n + (h[p[1]] === S ? 0 : h[p[1]]), 0) * .02 + (P.length === h.length ? 20 : 0), 1) };
  },
};
