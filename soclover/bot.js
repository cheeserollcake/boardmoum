/* 컴퓨터 상대 - 쏘클로버: 두 낱말에 함께 닿는 힌트를 쓰고, 힌트에 가장 잘 맞는 배치를 찾음 */
BOT.soclover = {
  words: 1,
  delay: G => G.stage === 'write' ? 6000 + B.R(8000) : 2200 + B.R(1200),
  act(G, i, M, { id, g }) {
    const { face, solvers, sign } = g.lib;
    if (G.stage === 'write') {
      const b = G.boards[i], F = b.rot.map((r, k) => face(b.cards[k], r)), all = b.cards.slice(0, 4).flat(), E = [[F[0][0], F[1][0]], [F[1][1], F[2][1]], [F[2][2], F[3][2]], [F[3][3], F[0][3]]], used = [];
      return { do: 'write', t: E.map(([p, q]) => { const c = [...new Set([...W.hints(p, all), ...W.hints(q, all)])].filter(h => !used.includes(h)), h = B.best(c, x => { const u = W.rel(x, p), v = W.rel(x, q); return u + v + Math.min(u, v) * 1.5; }, .05) || W.fill.find(f => !used.includes(f) && !all.includes(f)); used.push(h); return h; }) };
    }
    const S = solvers(G), b = G.boards[G.b], human = S.some(p => !p.startsWith('com')), key = G.b + ':' + G.try; if (!S.includes(id)) return null;
    if (M.k !== key) {
      M.k = key; M.wait = human ? 3 : 0; const free = [0, 1, 2, 3].filter(s => !G.lock[s]), cs = [0, 1, 2, 3, 4].filter(c => !G.slot.some((x, s) => x === c && G.lock[s])), tried = M.bad ||= {}, val = (c, r, s) => { const f = face(b.cards[c], r), a = [0, 1, 2, 3][s], z = [3, 0, 1, 2][s]; return W.rel(b.clue[a], f[a]) + W.rel(b.clue[z], f[z]) - (tried[[G.b, c, r, s]] ? 9 : 0); };
      let best = null; const go = (k, use, sum, L) => { if (k === free.length) { if (!best || sum > best.sum) best = { sum, L }; return; } for (const c of cs) if (!use.includes(c)) { let q = [-1e9, 0]; for (let r = 0; r < 4; r++) { const v = val(c, r, free[k]); if (v > q[0]) q = [v, r]; } go(k + 1, [...use, c], sum + q[0], [...L, [free[k], c, q[1]]]); } }; go(0, [], 0, []); M.plan = best.L; best.L.forEach(([s, c, r]) => tried[[G.b, c, r, s]] = 1);
    }
    if (M.wait-- > 0) return null; const bots = S.filter(p => p.startsWith('com')), lead = bots[0] === id;
    if (lead) for (const [s, c, r] of M.plan) { if (G.slot[s] === null && !G.slot.includes(c)) return { do: 'put', c, s }; if ((!human || !M.done) && G.slot[s] === c && G.rots[c] !== r) return { do: 'rot', c }; if (!human && G.slot[s] !== c) return { do: 'put', c, s }; }
    if (lead) M.done = key; if (G.slot.includes(null)) return null; const ok = M.plan.every(([s, c, r]) => G.slot[s] === c && G.rots[c] === r); if (human && !S.some(p => !p.startsWith('com') && G.oks.includes(p))) return null; if (!human && (lead ? !ok : !G.oks.includes(bots[0]))) return null; return { do: 'check', v: sign(G) };   // 사람이 있으면 사람이 확인한 뒤에 따라 누름
  },
};
