/* 컴퓨터 상대 - 도미니언: 돈을 늘리고 좋은 행동 카드를 몇 장 섞은 뒤 속주를 삼 */
BOT.dominion = {
  delay: () => 900 + B.R(500),
  act(G, i, M, { g }) {
    const { X, COIN } = g.lib, d = G.D[i], all = [...d.deck, ...d.dis, ...d.h, ...d.play], n = c => all.filter(x => x === c).length, late = G.sup.pr <= 4, acts = B.sum(['sm', 'mi', 'mo', 'wo', 're', 'mn', 'ce'].map(n));
    const val = (c, coin = 99) => ({ pr: 100, au: 60, du: late ? 62 : 6, es: G.sup.pr <= 2 ? 40 : -20, ag: 30 - n('ag') * .8, ma: 44 - n('ma') * 6, sm: 40 - n('sm') * 16, mi: 36 - n('mi') * 22, mn: 33 - n('mn') * 30, vi: 14 + acts * 7 - n('vi') * 12, me: 27 - n('me') * 9, re: 18 - n('re') * 20, wo: 16 - n('wo') * 20, ce: 12 - n('ce') * 14, mo: 13 - n('mo') * 16, cu: -8 }[c] ?? 0);
    if (G.stage === 'act') { const L = d.h.filter(g.lib.isA), pr = { vi: 9, ma: 8, me: 7, ce: G.act > 1 || d.h.filter(c => c === 'es' || c === 'du' || c === 'pr').length > 1 ? 6 : .5, sm: 5, mn: d.h.includes('ag') || d.h.includes('cu') ? 4.6 : 0, mi: 4.4, mo: 3.5, wo: 3, re: d.h.some(c => c === 'es' || c === 'cu') ? 2.5 : 0 }; const c = B.best(L, x => pr[x]); return pr[c] ? { do: 'play', c } : { do: 'skip' }; }
    if (G.stage === 'buy') { if (!G.buy) return { do: 'end' }; const L = Object.keys(X).filter(c => G.sup[c] && X[c][1] <= G.coin), c = B.best(L, x => val(x), 5); return c && val(c) > 5 ? { do: 'buy', c } : { do: 'end' }; }
    const q = G.Q[0]; if (q.k === 'gain') return { do: 'gain', c: B.best(q.L, x => val(x)) }; const junk = c => ({ pr: 10, du: 9, es: 8, cu: 5, ce: 3, mo: 3, wo: 3, re: 3, me: 2, vi: 2, ag: 1, mi: 1, sm: .8, ma: .5, mn: 1, au: 0 }[c]), ix = d.h.map((_, k) => k);
    if (q.k === 'ce') return { do: 'pick', x: ix.filter(k => junk(d.h[k]) >= 8 || junk(d.h[k]) === 5 && d.h.length < 4 && B.r() < .3) }; if (q.k === 'mi') return { do: 'pick', x: ix.sort((a, b) => junk(d.h[b]) - junk(d.h[a])).slice(0, q.min) };
    if (q.k === 'mn') return { do: 'pick', x: [d.h.indexOf('ag') >= 0 && G.sup.au ? d.h.indexOf('ag') : ix.find(k => COIN[d.h[k]])] }; return { do: 'pick', x: [B.best(ix, k => ({ es: late ? 1 : 6, cu: 5, au: late ? 7 : -5 }[d.h[k]] ?? 0) - (d.h[k] === 'pr' || d.h[k] === 'du' ? 9 : 0))] };
  },
};
