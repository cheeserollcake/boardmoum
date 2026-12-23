/* 컴퓨터 상대 - 시타델: 도시 사정에 맞는 역할을 고르고, 앞선 사람을 견제함 */
BOT.citadels = {
  delay: G => G.stage === 'pick' ? 1500 + B.R(900) : 1100 + B.R(700),
  act(G, i, M, { g }) {
    const { B: BD, INC, cost, raze, val } = g.lib, d = G.D[i], n = c => d.city.filter(b => BD[b][1] === c).length, lead = B.best(G.D.map((_, j) => j).filter(j => j !== i), j => G.D[j].city.length * 3 + G.D[j].c * .5, .8), fit = d.h.filter(b => !d.city.includes(b)), rich = d.c;
    if (G.stage === 'pick') return { do: 'pick', r: B.best(G.pool, r => ({ 1: G.D[lead].city.length >= G.cfg.size - 2 ? 3 : 1.2, 2: rich < 3 ? 2.4 : 1.2, 3: fit.length < 2 ? 3 + Math.max(...G.D.map(e => e.h.length)) * .4 : .2, 4: n('y') * .9 + 1.6, 5: n('b') * .9 + (d.city.length > 4 ? 2 : .8), 6: n('g') * .9 + 1.8, 7: rich >= 5 && fit.length > 1 ? 3.6 : 1.4, 8: n('r') * .9 + (rich > 3 ? 1.4 : .6) })[r], 1.1) };
    if (G.stage === 'cards') return { do: 'keep', k: B.best(G.see.map((_, k) => k), k => (d.city.includes(G.see[k]) || d.h.includes(G.see[k]) ? -5 : 0) + val(G.see[k]) * (rich > 3 ? .8 : .1) + (cost(G.see[k]) <= rich + 2 ? 2 : 0)) };
    if (!G.inc) { if (d.r === 3 && !G.used && fit.length < 2 && G.D[lead].h.length > d.h.length + 1) return { do: 'swap', j: B.best(G.D.map((_, j) => j).filter(j => j !== i), j => G.D[j].h.length) }; return { do: fit.length && (fit.some(b => cost(b) > rich) || fit.length > 2) ? 'gold' : fit.length ? 'gold' : 'cards' }; }
    if (INC[d.r] && !G.tax) return { do: 'tax' }; const hide = B.range(2, 8).filter(r => !G.up.includes(r));
    if (!G.used) { if (d.r === 1) return { do: 'kill', r: B.best(hide, r => ({ 7: 2, 6: 1.6, 2: 1.4, 4: 1.3, 8: 1.2 }[r] || 1), 1.2) }; if (d.r === 2) return { do: 'rob', r: B.best(hide.filter(r => r > 2 && r !== G.kill), r => ({ 6: 2, 7: 1.7, 4: 1.5 }[r] || 1), 1.2) }; if (d.r === 3 && !fit.length) { const j = B.best(G.D.map((_, j) => j).filter(j => j !== i), j => G.D[j].h.length); return G.D[j].h.length > d.h.length ? { do: 'swap', j } : d.h.length ? { do: 'redo', x: d.h.map((_, k) => k) } : { do: 'end' }; } }
    if (G.built < (d.r === 7 ? 3 : 1)) { const L = d.h.map((b, k) => [b, k]).filter(([b]) => cost(b) <= rich && !d.city.includes(b)); if (L.length) return { do: 'build', k: B.best(L, ([b]) => val(b) + (d.city.some(x => BD[x][1] === BD[b][1]) ? 0 : 1), .6)[1] }; }
    if (d.r === 8 && !G.used) { const L = G.D.flatMap((e, j) => j === i ? [] : e.city.map((_, k) => ({ do: 'raze', j, k, c: raze(G, i, j, k) }))).filter(a => a.c >= 0 && a.c <= Math.max(1, rich - 3)), a = B.best(L, a => (a.j === lead ? 3 : 0) + G.D[a.j].city.length - a.c * 1.2); if (a && (G.D[a.j].city.length >= G.cfg.size - 2 || a.c === 0 && B.r() < .6)) return { do: 'raze', j: a.j, k: a.k }; } return { do: 'end' };
  },
};
