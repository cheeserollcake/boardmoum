/* 컴퓨터 상대 - 더마인드: 숫자 차이만큼 마음속으로 세고 냄 */
BOT.themind = {
  live: G => G.stage === 'play', delay: () => 350,
  act(G, i, M) {
    const d = G.D[i], now = Date.now(); if (G.stage === 'ready') return d.ok ? null : { do: 'ok' }; if (G.stage !== 'play' || !d.h.length) return null;
    if (G.star && !d.star && G.D.some((e, j) => j !== i && e.star && !G.players[j].id.startsWith('com'))) return B.r() < .6 ? { do: 'star' } : null; const key = [G.rd, G.top, d.h[0], G.out.length].join(); if (M.k !== key) { M.k = key; const left = B.sum(G.D.map(e => e.h.length)); M.at = now + 700 + (d.h[0] - G.top) * (270 + B.R(170)) * Math.min(1, 8 / Math.max(4, left) + .35); } if (B.sum(G.D.map(e => e.h.length)) === d.h.length) return { do: 'play', c: d.h[0] }; return now >= M.at ? { do: 'play', c: d.h[0] } : null;
  },
};
