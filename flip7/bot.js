/* 컴퓨터 상대 - 플립7: 남은 카드로 터질 확률을 어림해 계속할지 정함 */
BOT.flip7 = {
  delay: () => 800 + B.R(600),
  act(G, i, M, { g }) {
    const d = G.D[i], { worth } = g.lib;
    if (G.stage === 'aim') { const { x, can } = G.q[0], o = can.filter(j => j !== i), pow = j => G.D[j].pts + worth(G.D[j]); if (x === 'heart') return { do: 'aim', j: can.includes(i) ? i : B.best(can, j => -pow(j)) }; if (x === 'three' && can.includes(i) && d.c.length < 2) return { do: 'aim', j: i }; if (!o.length) return { do: 'aim', j: i }; return { do: 'aim', j: x === 'ice' ? B.best(o, pow, 12) : B.best(o, j => G.D[j].c.length * 12 + pow(j) * .4, 10) }; }
    const seen = [...G.pile, ...G.D.flatMap(e => e.c)], left = n => Math.max(0, (n || 1) - seen.filter(x => x === n).length), tot = B.sum(B.range(0, 12).map(left)) + 12, p = B.sum(d.c.map(left)) / tot, w = worth(d), gain = B.sum(B.range(1, 12).filter(n => !d.c.includes(n)).map(n => n * left(n))) / tot * (d.m.includes('x2') ? 2 : 1) + 1.2 + (d.c.length === 6 ? 14 * (1 - p) : 0);
    if (d.heart || !w) return { do: 'hit' }; const top = Math.max(...G.D.map((e, j) => j === i ? 0 : e.pts + (e.on ? worth(e) : worth(e)))); const push = top >= G.cfg.goal && d.pts + w < top ? 1.8 : 1; if (d.pts + w >= G.cfg.goal && d.pts + w > top) return { do: 'stay' }; return { do: gain * push * (.85 + B.r() * .3) > p * w ? 'hit' : 'stay' };
  },
};
