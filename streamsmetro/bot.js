/* 컴퓨터 상대 - 스트림스 메트로: 숫자의 크기에 어울리는 자리를 찾되 이어짐을 지킴 */
{
const all = [...B.range(1, 30), ...B.range(11, 19)].sort((a, b) => a - b), pct = v => (all.filter(x => x < v).length + all.filter(x => x === v).length / 2) / all.length;
BOT.streamsmetro = {
  delay: () => 1800 + B.R(3500),
  act(G, i, M, { g }) {
    const s = G.D[i].s, Ls = g.lib.MAP[G.cfg.map].lines, v = G.now;
    return { do: 'put', k: B.best(B.range(0, 19).filter(k => s[k] === 0), k => { let c = 0; for (const L of Ls) { const p = L.indexOf(k); if (p < 0) continue; let a = p - 1, b = p + 1; while (a >= 0 && (s[L[a]] === 0 || s[L[a]] === '★')) a--; while (b < L.length && (s[L[b]] === 0 || s[L[b]] === '★')) b++; if (v === '★') { c -= (b - a) * .3; continue; } const lo = a >= 0 ? s[L[a]] : 0, hi = b < L.length ? s[L[b]] : 31; if (v < lo || v > hi) { c -= 6 + Math.min(p, L.length - 1 - p) * .5; continue; } const q = hi > lo ? (pct(v) - (a >= 0 ? pct(lo) : 0)) / Math.max(.01, (b < L.length ? pct(hi) : 1) - (a >= 0 ? pct(lo) : 0)) : .5; c -= Math.abs(q * (b - a - 1) - (p - a - .5)) + 0; c += 1; } return c; }, .35) };
  },
};
}
