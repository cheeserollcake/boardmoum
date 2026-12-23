/* 컴퓨터 상대 - 스카우트: 남는 손패를 몇 번에 다 낼 수 있는지 셈해 공연과 스카우트를 고름 */
{
const parts = (h, kind) => { const n = h.length, f = Array(n + 1).fill(0); for (let e = 1; e <= n; e++) { f[e] = 1e9; for (let s = e - 1; s >= 0; s--) { const L = h.slice(s, e); if (L.length > 1 && kind(L) < 1) break; f[e] = Math.min(f[e], f[s] + 1 - Math.min(.45, (L.length - 1) * .18)); } } return f[n]; };
BOT.scout = {
  act(G, i, M, { g }) {
    const { shows, flip } = g.lib, kind = L => { const v = L.map(c => c[0]); if (v.every(x => x === v[0])) return 2; const s = v[1] - v[0]; return Math.abs(s) === 1 && v.every((x, k) => !k || x - v[k - 1] === s) ? 1 : -1; }, d = G.D[i], Q = h => parts(h, kind), now = Q(d.h);
    if (G.stage === 'side') return { do: 'side', f: Q(d.h.map(flip)) < Q(d.h) - .01 };
    const opt = shows(d.h, G.S).map(([a, b]) => { const h = [...d.h.slice(0, a), ...d.h.slice(b + 1)]; return [{ do: 'show', a, b }, G.S.length + (now - Q(h)) * 3.2 + (b - a + 1) * .5 + (h.length ? 0 : 20)]; }); if (G.must) return B.best(opt, x => x[1], .6)[0];
    if (G.S.length) for (const e of G.S.length > 1 ? [0, 1] : [0]) for (const f of [false, true]) { const c0 = e ? G.S.at(-1) : G.S[0], c = f ? flip(c0) : c0; for (let p = 0; p <= d.h.length; p++) { const h = [...d.h]; h.splice(p, 0, c); const v = (now - Q(h)) * 3.2 - 1.6; opt.push([{ do: 'scout', e, f, p, go: false }, v]); if (d.both && d.h.length > 3) { const S = G.S.filter((_, k) => k !== (e ? G.S.length - 1 : 0)), s = shows(h, S).map(([a, b]) => S.length + (Q(h) - Q([...h.slice(0, a), ...h.slice(b + 1)])) * 3.2 + (b - a + 1) * .5); if (s.length) opt.push([{ do: 'scout', e, f, p, go: true }, v + Math.max(...s) - 2.5]); } } }
    return B.best(opt, x => x[1], .6)[0];
  },
};
}
