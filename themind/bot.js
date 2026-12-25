/* 컴퓨터 상대 - 더마인드: 숫자 차이만큼 마음속으로 세고 냄 */
BOT.themind = {
  words: 1, co: 1,
  live: G => G.stage === 'play', delay: G => G.stage === 'look' ? 1500 : 350,
  act(G, i, M) {
    const d = G.D[i], now = Date.now(); if (G.stage === 'ready' || G.stage === 'look') return d.ok ? null : { do: 'ok' }; if (G.stage !== 'play' || !d.h.length) return null;
    if (G.star && !d.star && G.D.some((e, j) => j !== i && e.star && !G.players[j].id.startsWith('com'))) return B.r() < .6 ? { do: 'star' } : null; const key = [G.rd, G.top, d.h[0], G.out.length].join(); if (M.k !== key) { M.k = key; const left = B.sum(G.D.map(e => e.h.length)); M.at = now + 700 + (d.h[0] - G.top) * 355 * (1 + (B.my('tempo') - .5) * B.sk(.95, .06) + B.nz(.3)) * Math.min(1, 8 / Math.max(4, left) + .35); } if (B.sum(G.D.map(e => e.h.length)) === d.h.length) return { do: 'play', c: d.h[0] }; return now >= M.at ? { do: 'play', c: d.h[0] } : null;
  },
};
