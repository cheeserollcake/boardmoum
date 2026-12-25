/* 컴퓨터 상대 - 스페이스크루: 임무 주인이 임무 카드를 따도록 높은 카드와 낮은 카드를 나눠 냄 */
BOT.spacecrew = {
  co: 1,
  delay: G => G.stage === 'job' ? 1500 : 1700 + B.R(900),
  act(G, i, M, { g }) {
    const { legal, canSay, col, num } = g.lib, h = G.D[i].h, job = x => G.J.find(j => j.x === x && !j.ok);
    if (G.stage === 'job') return { do: 'job', k: B.best(G.J.flatMap((j, k) => j.o < 0 ? [k] : []), k => { const x = G.J[k].x, S = h.filter(y => col(y) === col(x)); return (h.includes(x) ? num(x) * .5 - 2 : 0) + S.filter(y => num(y) >= num(x)).length * 1.4 + (S.length && num(S.at(-1)) >= 8 ? 1.5 : 0) + h.filter(y => y > 40).length * .3; }, .4) };
    if (G.t === i && !G.tr.length && !G.D[i].say) { const x = h.find(y => job(y) && job(y).o !== i && canSay(h, y)) ?? h.find(y => y < 40 && num(y) === 9 && G.J.some(j => !j.ok && j.o === i && col(j.x) === col(y)) && canSay(h, y)); if (x != null) return { do: 'say', x }; }
    const L = legal(G, i), pw = (x, led) => col(x) === 4 ? 100 + num(x) : col(x) === led ? num(x) : 0, my = G.J.filter(j => !j.ok && j.o === i), last = G.tr.length === G.N - 1;
    return { do: 'play', x: B.best(L, x => {
      const led = G.tr.length ? col(G.tr[0][1]) : col(x), T = [...G.tr, [i, x]], w = T.reduce((p, q) => pw(q[1], led) > pw(p[1], led) ? q : p)[0], in1 = T.map(t => job(t[1])).filter(Boolean), sure = last ? 1 : w === i ? Math.min(1, pw(x, led) / 9) : .7; let s = 0;
      in1.forEach(j => { s += w === j.o ? 12 * sure : j.o === i ? w === i ? 12 * sure : -14 : !last && !G.tr.some(t => t[0] === j.o) ? -2.5 : -16; }); if (in1.length) return s - (col(x) === 4 ? 1 : 0);
      if (!G.tr.length) { const mine = my.filter(j => col(j.x) === col(x)); if (mine.length) return h.includes(mine[0].x) ? (num(x) >= 8 ? 5 : x === mine[0].x && num(x) >= 7 ? 4 : 0) : num(x) >= num(mine[0].x) ? 6 + num(x) * .3 : -2; const oth = G.J.filter(j => !j.ok && j.o !== i && col(j.x) === col(x)); if (oth.length) return 3 - num(x) * .5; return (my.length ? num(x) * .15 : -num(x) * .15) - (col(x) === 4 ? 4 : 0); }
      const wantWin = my.some(j => col(j.x) === led || h.includes(j.x)); return w === i ? (wantWin ? 1.5 : -1 - num(x) * .1) - (col(x) === 4 ? 2.5 : 0) : (my.some(j => col(j.x) === col(x)) && num(x) >= 7 ? -2 : num(x) * .12);
    }, .3) };
  },
};
