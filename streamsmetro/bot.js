/* 컴퓨터 상대 - 스트림스 메트로: 숫자의 크기에 어울리는 자리를 찾되 이어짐을 지킴 */
{
const all = [...B.range(1, 30), ...B.range(11, 19)].sort((a, b) => a - b), pct = v => (all.filter(x => x < v).length + all.filter(x => x === v).length / 2) / all.length;
BOT.streamsmetro = {
  delay: () => 1800 + B.R(3500),
  act(G, i, M, { g }) {
    const d = G.D[i], s = d.s, MP = g.lib.MAP[g.lib.mkey(G)], Ls = MP.lines, op = g.lib.open_(G, d); if (G.stage === 'star') { const a = B.R(20); return { do: 'star', x: [a, (a + 7 + B.R(6)) % 20] }; }
    const val = (k, v) => { let c = 0; for (const L of Ls) { const p = L.indexOf(k); if (p < 0) continue; let a = p - 1, b = p + 1; while (a >= 0 && (!s[L[a]] || s[L[a]] === '★')) a--; while (b < L.length && (!s[L[b]] || s[L[b]] === '★')) b++; if (v === '★') { c -= (b - a) * .3; continue; } const lo = a >= 0 ? s[L[a]] : 0, hi = b < L.length ? s[L[b]] : 31; if (v < lo || v > hi) { c -= 6 + Math.min(p, L.length - 1 - p) * .5; continue; } const q = hi > lo ? (pct(v) - (a >= 0 ? pct(lo) : 0)) / Math.max(.01, (b < L.length ? pct(hi) : 1) - (a >= 0 ? pct(lo) : 0)) : .5; c += 1 - Math.abs(q * (b - a - 1) - (p - a - .5)); } return c; };
    return { do: 'put', ...B.best(G.now.flatMap((v, x) => op.map(k => ({ k, v: x, n: v }))), o => val(o.k, o.n), .35) };
  },
};
}
