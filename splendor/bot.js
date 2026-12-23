/* 컴퓨터 상대 - 스플랜더: 목표 카드를 정해 필요한 보석을 모으고, 살 수 있으면 점수와 쓸모를 견주어 삼 */
BOT.splendor = {
  delay: G => G.stage === 'toss' ? 900 : 1900 + B.R(1400),
  act(G, i, M, { g }) {
    const { bill, can, fits } = g.lib, d = G.D[i], C5 = [0, 1, 2, 3, 4], all = [...G.row.flatMap((r, l) => r.map((x, k) => ({ l, k, x }))), ...d.res.map((x, k) => ({ l: 3, k, x }))], lack = x => { const b = bill(d, x); return B.sum(b.lack); }, need = c => B.sum(all.map(({ x }) => Math.max(0, x.k[c] - d.cards[c]))) / all.length, nob = c => B.sum(G.nob.map(n => n.k[c] > d.cards[c] ? 1 : 0));
    const worth = ({ x, l }) => x.p * (2.2 + d.pts * .12) + need(x.c) * 1.1 + nob(x.c) * .7 + (d.cards[x.c] ? 0 : .7) + (l === 3 ? .8 : 0) - Math.max(0, d.own.length - 9) * (x.p ? 0 : .5), turns = o => Math.max(0, Math.ceil((lack(o.x) - d.g[5]) / 2.2)), goal = B.best(all, o => worth(o) - turns(o) * 1.9 - (B.sum(bill(d, o.x).pay) + lack(o.x)) * .14, .5);
    if (G.stage === 'noble') return { do: 'noble', k: fits(G, d)[0] };
    if (G.stage === 'toss') { const nd = goal ? goal.x.k.map((n, c) => Math.max(0, n - d.cards[c])) : [0, 0, 0, 0, 0]; return { do: 'toss', c: B.best(C5.filter(c => d.g[c]), c => d.g[c] - nd[c] * 1.5 - need(c) * .3) ?? 5 }; }
    const buy = all.filter(o => can(d, o.x)); if (buy.length) { const o = B.best(buy, y => worth(y) - B.sum(bill(d, y.x).pay) * .12 - bill(d, y.x).gold * .5, .3); if (worth(o) > 1.6 || B.sum(d.g) > 7) return { do: 'buy', l: o.l, k: o.k }; }
    if (goal && goal.l < 3 && d.res.length < 3 && G.bank[5] && (goal.x.p >= 3 && lack(goal.x) - d.g[5] <= 4 || B.sum(d.g) >= 9) && B.r() < .6 && B.sum(d.g) < 10) return { do: 'keep', l: goal.l, k: goal.k };
    const nd = c => goal ? Math.max(0, goal.x.k[c] - d.cards[c] - d.g[c]) : 0, av = C5.filter(c => G.bank[c]), room = 10 - B.sum(d.g), two = av.find(c => G.bank[c] >= 4 && nd(c) >= 2); if (two != null && (av.filter(nd).length < 3 || room === 2)) return { do: 'take', g: [two, two] };
    if (av.length && room > 0 || av.length && d.res.length >= 3) return { do: 'take', g: [...av].sort((a, b) => nd(b) * 3 + need(b) - nd(a) * 3 - need(a)).slice(0, 3) }; if (d.res.length < 3 && G.row.flat().length) { const o = B.best(all.filter(o => o.l < 3), worth); return { do: 'keep', l: o.l, k: o.k }; } return av.length ? { do: 'take', g: av.slice(0, 3) } : { do: 'rest' };
  },
};
