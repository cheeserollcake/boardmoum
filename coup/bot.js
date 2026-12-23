/* 컴퓨터 상대 - 레지스탕스 쿠: 가진 카드의 능력을 주로 쓰고, 가끔 속이고, 근거가 있을 때 의심함 */
BOT.coup = {
  delay: G => G.stage === 'resp' || G.stage === 'block' ? 1300 + B.R(1300) : 1700 + B.R(1000),
  act(G, i, M, { g }) {
    const { A, others } = g.lib, d = G.D[i], has = c => d.h.includes(c), o = others(G, i), gone = c => B.sum(G.D.map(e => e.up.filter(x => x === c).length)) + d.h.filter(x => x === c).length, strong = B.best(o, j => G.D[j].h.length * 4 + G.D[j].c, 1.5), val = c => [5, 4, 3.4, 2, 3.2][c];
    if (G.stage === 'lose') return { do: 'lose', c: B.best(d.h, c => -val(c) - (d.h.filter(x => x === c).length > 1 ? -2 : 0)) };
    if (G.stage === 'ex') { const ix = d.h.map((_, k) => k); return { do: 'keep', x: B.best(B.comb(ix, G.keep), x => B.sum(x.map(k => val(d.h[k]))) - (new Set(x.map(k => d.h[k])).size < x.length ? 2 : 0), .3) }; }
    if (G.stage === 'act') {
      if (d.c >= 7) return { do: 'act', k: 'coup', j: strong }; const bl = p => B.r() < p * (d.h.length > 1 ? 1 : .6); if (d.c >= 3 && (has(1) || bl(.1))) return { do: 'act', k: 'kill', j: strong }; const rich = o.filter(j => G.D[j].c >= 2);
      if (has(0) || gone(0) < 3 && bl(.24)) return { do: 'act', k: 'tax' }; if (rich.length && (has(2) || gone(2) < 3 && bl(.14))) return { do: 'act', k: 'steal', j: B.best(rich, j => G.D[j].c, 1) }; if (has(3) && B.r() < .45) return { do: 'act', k: 'ex' }; return { do: 'act', k: B.r() < .55 ? 'aid' : 'in' };
    }
    const doubt = (c, base) => { const n = gone(c); return n >= 3 ? .97 : B.clamp(base + (n === 2 ? .22 : n === 1 ? .04 : -.02) - (d.h.length < 2 ? .07 : 0), .01, 1); };
    if (G.stage === 'resp') { const a = G.A, X = A[a.k], k = Math.max(1, o.length); if (X.block && (!X.aim || a.j === i)) { const c = X.block.find(has); if (c != null) return { do: 'block', c }; if (a.k === 'kill' && d.h.length === 1 && B.r() < .6) return B.r() < .5 && !a.ok ? { do: 'no' } : { do: 'block', c: 4 }; if (a.k !== 'aid' && B.r() < .16) return { do: 'block', c: X.block[B.R(X.block.length)] }; } if (X.c != null && !a.ok && B.r() < doubt(X.c, a.j === i ? .12 : .1 / k)) return { do: 'no' }; return { do: 'ok' }; }
    if (G.stage === 'block') return { do: B.r() < doubt(G.B.c, i === G.A.by ? .14 : .03) ? 'no' : 'ok' }; return null;
  },
};
