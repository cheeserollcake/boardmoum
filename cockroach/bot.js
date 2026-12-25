/* 컴퓨터 상대 - 바퀴벌레포커: 보이는 카드 수로 참말일 확률을 어림하고, 위험한 사람에게 떠넘김 */
BOT.cockroach = {
  delay: () => 2000 + B.R(1500),
  act(G, i, M, { g }) {
    const { truth } = g.lib, d = G.D[i], p = G.pass, o = G.D.map((_, j) => j).filter(j => j !== i), up = (j, t) => G.D[j].up.filter(c => c % 10 === t).length, seen = t => d.h.filter(x => x < 20 && x % 10 === t).length + B.sum(G.D.map((_, j) => up(j, t))) + (G.pen.length && G.pen.at(-1) < 20 && G.pen.at(-1) % 10 === t ? 1 : 0), t = c => c < 20 ? c % 10 : -1;
    const claim = c => { const T = B.range(0, 7).filter(s => truth(c, s)); if (T.length && B.r() < .5) return B.odds(T, s => s === 7 ? .5 : 1); return B.best(B.range(0, 6).filter(s => !truth(c, s)).concat(c === 20 ? [7] : []), s => -seen(s) * .3, 1.5) ?? B.R(7); };
    if (G.stage === 'give') { const c = B.best([...new Set(d.h)], x => x >= 20 ? 1.2 : d.h.filter(y => y % 10 === t(x)).length * .4 + Math.max(...o.map(j => up(j, t(x)))) - up(i, t(x)) * 1.4 + (x >= 10 ? 1 : 0), 1), j = B.best(o, y => (c < 20 ? up(y, t(c)) * 1.6 : 0) + B.range(0, 6).filter(n => up(y, n) > 2).length * .4, 1.3); return { do: 'give', c, j, s: claim(c) }; }
    if (G.stage === 'pay') { const L = d.h.filter(c => c < 20), cost = c => up(i, t(c)) ** 2 + (c >= 10 ? 2.5 : 0), one = L.filter(c => truth(c, p.s)), k = one.length && B.best(one, c => -cost(c)), two = [...L].sort((a, b) => cost(a) - cost(b)).slice(0, 2); return { do: 'pay', x: k !== 0 && one.length && cost(k) <= B.sum(two.map(cost)) + 1 || one.length && two.length < 2 || k === 0 && one.length && cost(k) <= B.sum(two.map(cost)) + 1 ? [k] : two }; }
    const can = o.filter(j => !p.seen.includes(j)); if (G.stage === 'peek') { const j = B.best(can, y => p.c < 20 ? up(y, t(p.c)) * 1.6 : 0, 1.2); return { do: 'on', j, s: B.r() < .45 ? p.s : claim(p.c) }; }
    const left = p.s === 7 ? 2 : 9 - seen(p.s), pr = B.clamp(left <= 0 ? .1 : .3 + left / 9 * .38 - (p.s === 7 ? .12 : 0), 0, 1); if (G.N > 2 && can.length && Math.abs(pr - .5) < .13 && B.r() < .4) return { do: 'peek' }; return { do: 'say', y: pr + B.nz(.4) > .47 };
  },
};
