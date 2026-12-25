/* 컴퓨터 상대 - 크로싱: 보석의 값어치와 겹칠 가능성을 견주어 고름 */
BOT.crossing = {
  delay: () => 1300 + B.R(1500),
  act(G, i, M, { g }) {
    const { pts, canGo } = g.lib, d = G.D[i], base = pts([...d.own, ...d.tile]), T = [...G.M.map((_, k) => 'm' + k), ...G.D.map((_, k) => 'p' + k)].filter(t => canGo(G, i, t)); if (!T.length) return null;
    const val = t => { const j = +t.slice(1); if (t[0] === 'm') return pts([...d.own, ...d.tile, ...G.M[j]]) - base + G.M[j].length * .3; if (j === i) return base - pts(d.own) - 1.2; return (pts([...d.own, ...d.tile, ...G.D[j].tile]) - base + G.D[j].tile.length * .2) * (G.D[j].rest ? 1.3 : .75); };
    return { do: 'pick', t: B.odds(T, t => Math.pow(Math.max(.15, val(t)), B.sk(.5, 2.8))) };
  },
};
