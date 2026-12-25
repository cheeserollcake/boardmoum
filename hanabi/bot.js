/* 컴퓨터 상대 - 하나비: 받은 힌트와 보이는 카드로 낼 수 있는 확률을 셈하고, 친구가 낼 수 있는 카드를 알려 줌 */
{
const CNT = [0, 3, 2, 2, 2, 1];
BOT.hanabi = {
  co: 1,
  delay: () => 2400 + B.R(1400),
  act(G, i, M) {
    const vis = {}, add = (c, n) => vis[c + '' + n] = (vis[c + '' + n] || 0) + 1; G.X.forEach(([c, n]) => add(c, n)); G.F.forEach((f, c) => B.range(1, f).forEach(n => add(c, n))); G.D.forEach((e, j) => j !== i && e.h.forEach(x => add(x.c, x.n)));
    const opts = (x, see) => { const o = []; for (let c = 0; c < 5; c++) for (let n = 1; n <= 5; n++) { if (x.kc && x.c !== c || x.kn && x.n !== n) continue; const k = CNT[n] - (see ? vis[c + '' + n] || 0 : 0); if (k > 0) o.push([c, n, k]); } return o; }, prob = (x, see, f) => { const o = opts(x, see), t = B.sum(o.map(y => y[2])); return t ? B.sum(o.filter(([c, n]) => f(c, n)).map(y => y[2])) / t : 0; }, ok = (c, n) => G.F[c] === n - 1, dead = (c, n) => G.F[c] >= n, last = (c, n) => !dead(c, n) && G.X.filter(y => y[0] === c && y[1] === n).length === CNT[n] - 1;
    const me = G.D[i].h.map(({ kc, kn, c, n }) => ({ kc, kn, c: kc ? c : -1, n: kn ? n : 0 })), P = me.map(x => prob(x, true, ok)), b = B.best(P.map((_, k) => k), k => P[k] + (me[k].kn ? me[k].n * .01 : 0)); if (P[b] >= (G.bad >= 2 ? .95 : G.deck.length < 4 ? .5 : .74)) return { do: 'play', k: b };
    if (G.tok) { let best = null; for (let q = 1; q < G.N; q++) { const j = (i + q) % G.N; G.D[j].h.forEach(x => { const now = prob(x, false, ok), good = ok(x.c, x.n), crit = last(x.c, x.n) && !x.kn; if (!good && !crit) return; for (const f of ['c', 'n']) { if (x['k' + f]) continue; const y = { ...x, ['k' + f]: true }, side = G.D[j].h.filter(z => z !== x && z[f] === x[f] && !z['k' + f] && !ok(z.c, z.n) && prob({ ...z, ['k' + f]: true }, false, ok) > .5).length, s = good ? (prob(y, false, ok) - now) * 4 + .5 - side * 1.2 - q * .15 : f === 'n' && q === 1 ? .9 : 0; if (!best || s > best.s) best = { s, a: { do: 'hint', j, f, v: x[f] } }; } }); } if (best && best.s > (G.tok > 3 ? .5 : .85)) return best.a; if (G.tok === 8 && !best) { const j = (i + 1) % G.N, x = B.one(G.D[j].h); return { do: 'hint', j, f: 'n', v: x.n }; } if (G.tok === 8) return best.a; }
    return { do: 'drop', k: B.best(me.map((_, k) => k), k => prob(me[k], true, dead) * 5 - prob(me[k], true, last) * 5 + (me[k].kc || me[k].kn ? -.8 : 0) + k * .35 - (me[k].kn && me[k].n === 5 ? 6 : 0), .1) };
  },
};
}
