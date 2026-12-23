/* 컴퓨터 상대 - 바퀴벌레포커: 보이는 카드 수로 참말일 확률을 어림하고, 위험한 사람에게 떠넘김 */
BOT.cockroach = {
  delay: () => 2000 + B.R(1500),
  act(G, i, M) {
    const d = G.D[i], p = G.pass, o = G.D.map((_, j) => j).filter(j => j !== i), up = (j, c) => G.D[j].up[c] || 0, seen = c => d.h.filter(x => x === c).length + B.sum(G.D.map((_, j) => up(j, c)));
    const lie = c => B.r() < .5 ? c : B.best(B.range(0, 7).filter(x => x !== c), x => -seen(x) * .3, 1.5);
    if (G.stage === 'give') { const c = B.best([...new Set(d.h)], x => d.h.filter(y => y === x).length * .5 + Math.max(...o.map(j => up(j, x))) - up(i, x) * 1.4, 1), j = B.best(o, y => up(y, c) * 1.6 + Object.values(G.D[y].up).filter(n => n > 2).length * .4, 1.3); return { do: 'give', c, j, s: lie(c) }; }
    const can = o.filter(j => !p.seen.includes(j)); if (G.stage === 'peek') { const j = B.best(can, y => up(y, p.c) * 1.6, 1.2); return { do: 'on', j, s: B.r() < .45 ? p.s : lie(p.c) }; }
    const left = 8 - seen(p.s), un = 64 - B.sum(B.range(0, 7).map(seen)), pr = B.clamp(.5 * (left / 8) / (.5 * left / 8 + .5 * (1 - left / Math.max(1, un))) * 2 * .5 + (left <= 0 ? -.5 : .06), 0, 1); if (can.length && Math.abs(pr - .5) < .16 && B.r() < .5) return { do: 'peek' }; return { do: 'say', y: pr + (B.r() - .5) * .36 > .42 };
  },
};
