/* 컴퓨터 상대 - 티츄: 손을 조합으로 나누어 털고, 짝이 이기고 있으면 맡김 */
{
const plan = (h, L) => {                                  // 겹치지 않게 조합으로 나누기
  let rest = [...h], out = []; const C = () => L.gen(rest, null).filter(c => c.L.length > 1 && !c.L.includes(54)); const w = c => L.boom(c.r) ? 50 : c.r.t === 'run' ? c.L.length * 1.3 - B.sum(c.L.map(x => rest.filter(y => L.v(y) === L.v(x)).length - 1)) * 1.6 : c.r.t === 'full' ? 6 : c.r.t === 'stairs' ? c.L.length * 1.2 : c.r.t === 'three' ? 3.2 : 2.1;
  for (;;) { const c = C(); if (!c.length) break; const b = B.best(c, w); if (w(b) < 2) break; out.push(b); rest = rest.filter(x => !b.L.includes(x)); } rest.forEach(x => x !== 53 && out.push({ L: [x], r: { t: 'one', v: L.v(x), n: 1, x } })); return out;
};
const power = (h, L) => B.sum(h.map(x => x === 55 ? 2.2 : x === 54 ? 2.2 : x < 52 && L.v(x) === 14 ? 1.3 : x < 52 && L.v(x) === 13 ? .5 : 0)) + L.gen(h, null).filter(c => L.boom(c.r)).length * 1.8;
BOT.tichu = {
  delay: G => G.stage === 'swap' ? 1500 + B.R(900) : 1000 + B.R(700),
  act(G, i, M, { g }) {
    const L = g.lib, d = G.D[i], h = d.h, ally = (i + 2) % 4; if (G.stage === 'grand') return { do: 'grand', y: power(h, L) > 5.6 };
    if (G.stage === 'swap') { const P = plan(h, L), solo = P.filter(p => p.L.length === 1).map(p => p.L[0]).filter(x => x < 52).sort((a, b) => L.v(a) - L.v(b)), low = [...solo, ...h.filter(x => x < 52 && !solo.includes(x)).sort((a, b) => L.v(a) - L.v(b))], a = low[0], b = low.find(x => x !== a), hi = h.filter(x => x < 52 && x !== a && x !== b), my = power(h, L) > 4, c = my ? hi[0] : B.best(hi, x => L.v(x) <= 13 ? L.v(x) : 5); return { do: 'give', L: [a, c, b] }; }
    if (G.stage === 'take') return G.dragon ? { do: 'dragon', j: G.D[(i + 1) % 4].h.length >= G.D[(i + 3) % 4].h.length ? (i + 1) % 4 : (i + 3) % 4 } : { do: 'take' };
    if (!d.played && !d.call && !G.out.length && G.D[ally].call === 0 && h.length === 14 && power(h, L) > 5.2 && plan(h, L).length <= 7) return { do: 'small' };
    const W = L.wishOf(G, i), foe = Math.min(...[1, 3].map(k => G.D[(i + k) % 4].h.length || 99)), P = plan(h, L), wish = x => x.includes(52) ? { wish: B.one([14, 13, 12, 10, 9]) } : {};
    if (!G.cur) { if (W.length) { const b = B.best(W, c => c.L.length); return { do: 'play', L: b.L }; } if (h.includes(53) && h.length > 1 && G.D[ally].h.length && (P.length > 3 || G.D[ally].call)) return { do: 'play', L: [53] }; if (h.length === 1) return { do: 'play', L: h }; const Q = P.filter(p => !L.boom(p.r) || P.length <= 2); if (!Q.length) return { do: 'play', L: P[0]?.L || [53] };
      const b = B.best(Q, p => p.L.length * 1.3 - p.r.v * .55 - (foe <= 2 && p.L.length <= foe ? 7 : 0) + (p.L.includes(52) ? 3 : 0) - (p.r.v >= 14 && P.length > 2 ? 5 : 0), .5); return { do: 'play', L: b.L, ...wish(b.L) }; }
    let C = W.length ? W : L.gen(h, G.cur.r); if (!C.length) return { do: 'pass' }; const pot = L.pts(G.pot), mate = G.cur.i === ally, bombs = C.filter(c => L.boom(c.r)), N = C.filter(c => !L.boom(c.r));
    if (!W.length && mate && (G.cur.r.v >= 10 || G.cur.L.length > 2 || G.D[ally].h.length <= 3 || G.D[ally].call)) { const fin = N.find(c => c.L.length === h.length); return fin ? { do: 'play', L: fin.L } : { do: 'pass' }; }
    const brk = c => P.filter(p => p.L.some(x => c.L.includes(x)) && !p.L.every(x => c.L.includes(x))).length, cost = c => brk(c) * 3 + (c.L.includes(54) ? 3 : 0) + (c.L.includes(55) ? 2.5 : 0) + c.r.v * .12 - c.L.length * .3;
    if (N.length) { const b = B.best(N, c => -cost(c), .3); if (W.length || b.L.length === h.length || cost(b) < 3 || pot >= 15 || foe <= 4 || B.r() < .18) return { do: 'play', L: b.L, ...wish(b.L) }; } if (bombs.length && (pot >= 20 || foe <= 3 || G.D[G.cur.i].call)) return { do: 'play', L: bombs[0].L }; return { do: 'pass' };
  },
};
}
