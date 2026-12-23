/* 컴퓨터 상대 - 루미큐브: 손에서 묶음을 찾고, 바닥 묶음에 붙이거나 하나 빌려서 새 묶음을 만듦 */
{
const groups = (h, X) => { let L = h.filter(t => !X.jk(t)); const J = h.filter(X.jk), out = []; for (let go = true; go;) { go = false; let best = null; const by = {}; L.forEach(t => (by[X.num(t)] ||= {})[X.col(t)] = t); for (const k in by) { const g = Object.values(by[k]); if (g.length >= 3 && (!best || g.length > best.length)) best = g; } for (let c = 0; c < 4; c++) { const m = {}; L.filter(t => X.col(t) === c).forEach(t => m[X.num(t)] = t); for (let s = 1; s <= 11; s++) { if (m[s - 1] != null) continue; let e = s; while (m[e] != null) e++; if (e - s >= 3 && (!best || e - s > best.length)) best = B.range(s, e - 1).map(n => m[n]); } } if (best) { out.push(best); L = L.filter(t => !best.includes(t)); go = true; } } return { out, L: [...L, ...J], J }; };
BOT.rummikub = {
  delay: () => 2800 + B.R(2500),
  act(G, i, M, { g }) {
    const X = g.lib, d = G.D[i], { out, L, J } = groups(d.h, X); let T = G.T.map(x => [...x]), rest = L.filter(t => !X.jk(t)), jok = [...J];
    const pairs = (R, j) => { for (const a of R) for (const b of R) if (a < b && X.worth([a, b, j])) return [a, b, j]; return null; };
    if (!d.in) { const s = () => B.sum(out.map(X.worth)); while (jok.length && s() < 30) { const p = [...rest].flatMap(a => rest.filter(b => a < b && X.worth([a, b, jok[0]])).map(b => [a, b, jok[0]])).sort((a, b) => X.worth(b) - X.worth(a))[0]; if (!p) break; out.push(p); rest = rest.filter(t => !p.includes(t)); jok.shift(); } if (s() < 30) return { do: 'draw' }; return { do: 'play', T: [...T, ...out] }; }
    T.push(...out); let put = out.flat().length;
    for (let go = true; go;) {
      go = false; for (const t of rest) { const k = T.findIndex(x => X.worth([...x, t])); if (k >= 0) { T[k].push(t); rest = rest.filter(y => y !== t); put++; go = true; break; } } if (go || B.r() < .12) continue;
      find: for (const a of rest) for (const b of rest) if (a < b) for (let k = 0; k < T.length; k++) if (T[k].length > 3) for (const t of T[k]) { const left = T[k].filter(y => y !== t); if (!X.jk(t) && X.worth(left) && X.worth([a, b, t])) { T[k] = left; T.push([a, b, t]); rest = rest.filter(y => y !== a && y !== b); put += 2; go = true; break find; } }   // 네 장 넘는 묶음에서 하나 빌려 옴
    }
    if (jok.length && (rest.length <= 4 || !put)) { const p = pairs(rest, jok[0]); if (p) { T.push(p); put += 3; } else if (!rest.length) { const k = T.findIndex(x => X.worth([...x, jok[0]])); if (k >= 0) { T[k].push(jok[0]); put++; } } }
    return put ? { do: 'play', T } : { do: 'draw' };
  },
};
}
