/* 컴퓨터 상대 - 스위트 앤 스파이시: 맞는 카드가 있으면 진짜로, 없으면 반쯤 맞는 카드로 허풍 */
BOT.sweetspicy = {
  delay: G => G.stage === 'ask' ? 1500 + B.R(2600) : 1300 + B.R(1100),
  act(G, i, M, { g }) {
    const { okS, okN, canSay } = g.lib, d = G.D[i], h = d.h, T = G.top;
    if (G.stage === 'ask') {                              // 내 손에 있는 카드와 부른 숫자로 의심
      const have = h.filter(x => x < 90 && okS(x, T.s) && okN(x, T.n)).length, left = G.D[T.i].h.length; let p = .05 + have * .14 + (T.n >= 9 ? .1 : T.n >= 7 ? .05 : 0) + (left === 0 ? .42 : left === 1 ? .12 : 0) + Math.min(.12, G.pile * .012); p /= Math.max(1, (G.N - 1) * .55); return B.r() < p ? { do: 'no', w: B.r() < .55 ? 'n' : 's' } : { do: 'ok' };
    }
    const S = []; for (let s = 0; s < 3; s++) for (let n = 1; n <= 10; n++) if (canSay(T, s, n)) S.push([s, n]); const O = h.flatMap(x => S.map(([s, n]) => ({ x, s, n, a: okS(x, s), b: okN(x, n) }))), left = O.filter(o => o.a && o.b);
    if (left.length) { const b = B.best(left, o => -(T && T.n !== 10 ? o.n - T.n : o.n) - (o.x >= 100 ? 6 : o.x >= 90 ? 2 : 0), .8); if (b.n - (T?.n || 0) < 5 || B.r() < .6) return { do: 'play', x: b.x, s: b.s, n: b.n }; }
    if (T && T.n < 10 && B.r() < .22) return { do: 'draw' }; const near = T && T.n !== 10 ? T.n + 1 + B.R(Math.min(2, 10 - T.n)) : 1 + B.R(3), b = B.best(O.filter(o => o.n === near && o.x < 90), o => (o.a ? 1 : 0) + (o.b ? 1 : 0), .7) || O[0]; return { do: 'play', x: b.x, s: b.s, n: b.n };
  },
};
