/* 컴퓨터 상대 - 러브레터: 나온 카드를 세어 병사로 짐작하고, 큰 카드를 지킴 */
BOT.starletter = {
  delay: () => 1900 + B.R(1400),
  see(G, i, M) { M.know ||= {}; const d = G.D[i], m = /^(.+) 님의 카드: (\d)/.exec(d.note || ''); if (M.rd !== G.rd) { M.rd = G.rd; M.know = {}; } if (m && M.note !== d.note + G.deck.length) { M.note = d.note + G.deck.length; const j = G.players.findIndex(p => p.name === m[1]); if (j >= 0) M.know[j] = { v: +m[2], n: G.D[j].dis.length }; } for (const j in M.know) if (G.D[j].out || G.D[j].dis.length > M.know[j].n && G.D[j].dis.includes(M.know[j].v)) delete M.know[j]; },
  act(G, i, M, { g }) {
    const X = g.lib, d = G.D[i], N = [0, 5, 2, 2, 2, 2, 1, 1, 1], L0 = X.must(G, d.h), rest = B.range(0, 9).map(c => c && c < 9 ? N[c] - d.h.filter(x => x === c).length - B.sum(G.D.map(e => e.dis.filter(x => x === c).length)) - G.side.filter(x => x === c).length : 0), tot = Math.max(1, B.sum(rest)), know = j => M.know?.[j]?.v, m = [];
    for (const c of L0) {
      const A = X.aims(G, i, c), o = d.h[d.h.indexOf(c) ? 0 : 1] ?? c, need = [1, 2, 3, 5, 6].includes(c) && A.length, base = -c * .25 - (c === 8 ? 99 : 0) - (c === 7 ? .6 : 0); if (!need) { m.push([{ do: 'play', c, j: -1, g: 2 }, base + (c === 4 ? 1.3 : c === 8 ? 0 : 0)]); continue; }
      for (const j of A) {
        const v = know(j), low = B.sum(rest.map((n, x) => x < o ? n : 0)) / tot, high = B.sum(rest.map((n, x) => x > o ? n : 0)) / tot, tp = G.D[j].pts * .15; let s = base + tp, gs = 2;
        if (c === 1) { gs = v > 1 ? v : B.best([2, 3, 4, 5, 6, 7, 8].filter(x => rest[x] > 0), x => rest[x] + x * .03, .7) || 8; s += v > 1 ? 5 : rest[gs] / tot * 3; } if (c === 2) s += v ? .1 : 1.3; if (c === 3) s += v != null ? (o > v ? 4.5 : o < v ? -6 : 0) : (low - high) * 3.4; if (c === 5) s += j === i ? (o === 8 ? -50 : o <= 2 ? .4 : -1.5) : v === 8 ? 6 : .9 + (v || 0) * .1; if (c === 6) s += o <= 3 ? .8 : -1.4 - o * .2; m.push([{ do: 'play', c, j, g: gs }, s]);
      }
    } return B.best(m, x => x[1], .35)[0];
  },
};
