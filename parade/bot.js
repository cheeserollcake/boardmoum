/* 컴퓨터 상대 - 퍼레이드: 낼 때마다 가져올 벌점을 셈하고, 색을 많이 모은 사람이 되는 것도 따짐 */
BOT.parade = {
  act(G, i, M, { g }) {
    const { taken, col, num } = g.lib, d = G.D[i], cnt = (L, c) => L.filter(x => col(x) === c).length, worth = got => B.sum(got.map(x => { const c = col(x), n = cnt(got, c), o = Math.max(...G.D.map((e, j) => j === i ? 0 : cnt(e.got, c))); return (G.N === 2 ? n >= o + 2 : n >= o) ? 1 : num(x); }));
    if (G.stage === 'pick') return { do: 'pick', x: B.best(B.comb(d.h, 2), x => -worth([...d.got, ...x])) };
    const now = worth(d.got); return { do: 'play', x: B.best(d.h, x => { const t = taken(G.L, x), L = [...G.L.filter(y => !t.includes(y)), x], risk = B.avg(d.h.filter(y => y !== x).map(y => B.sum(taken(L, y).map(num)))); return -(worth([...d.got, ...t]) - now) * 1.5 - B.sum(t.map(num)) * .5 - t.length * .6 - risk * .15; }, 1.2) };
  },
};
