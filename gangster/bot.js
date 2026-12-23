/* 컴퓨터 상대 - 갱스터: 남은 카드를 무작위로 채워 보며 내 패의 세기를 어림해 칩을 고름 */
BOT.gangster = {
  delay: () => 1500 + B.R(1800),
  act(G, i, M, { g }) {
    if (G.stage !== 'take') return null; const { rank, cmp } = g.lib, d = G.D[i], r = G.r, key = G.rd + ':' + r; if (M.k !== key) {
      M.k = key; M.c = 0; const pub = G.pub.slice(0, [0, 3, 4, 5][r]), known = [...d.h, ...pub].map(String), rest = B.range(0, 51).map(k => [2 + k % 13, k / 13 | 0]).filter(c => !known.includes(String(c))); let win = 0, n = 0;
      for (let t = 0; t < 70; t++) { const s = shuffle(rest), p = [...pub, ...s.splice(0, 5 - pub.length)], me = rank([...d.h, ...p]); for (let q = 0; q < G.N - 1; q++) { win += cmp(me, rank([...s.splice(0, 2), ...p])) >= 0 ? 1 : 0; n++; } } M.w = B.clamp(1 + (win / n) * (G.N - 1) + (B.r() - .5) * .5, 1, G.N);
    }
    const mine = d.ch[r], used = G.D.map(e => e.ch[r]), free = B.range(1, G.N).filter(n => !used.includes(n)); if (!mine) { const n = Math.round(M.w); if (!free.includes(n) && M.c < 1 && Math.abs(B.best(free, f => -Math.abs(f - M.w)) - M.w) > 1.2) { M.c++; return { do: 'take', n }; } return { do: 'take', n: B.best(free, f => -Math.abs(f - M.w)) }; }
    if (M.c < 2 && Math.abs(mine - M.w) > 1.6 && B.r() < .5) { M.c++; const n = Math.round(M.w); if (n !== mine) return { do: 'take', n }; } return used.every(Boolean) && !d.ok ? { do: 'ok' } : null;
  },
};
