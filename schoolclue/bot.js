/* 컴퓨터 상대 - 학교판 클루: 본 카드와 아무도 못 보여 준 카드를 적어 두고 후보를 좁힘 */
BOT.schoolclue = {
  delay: () => 1700 + B.R(1300),
  see(G, i, M) { M.sure ||= []; if (G.t === i && G.stage === 'done' && G.ask && G.D[i].note.startsWith('아무에게도')) G.ask.forEach(x => { if (!G.D[i].h.includes(x) && !M.sure.includes(x) && B.ok(.95)) M.sure.push(x); }); },
  act(G, i, M, { g }) {
    const d = G.D[i], K3 = [B.range(0, 5), B.range(6, 11), B.range(12, 20)], C = K3.map(L => { const s = L.filter(x => (M.sure || []).includes(x)); return s.length ? s : L.filter(x => d.mk[x] !== 4); }), done = C.every(L => L.length === 1), solve = { do: 'solve', s: C[0][0], w: C[1][0], r: C[2][0] };
    if (G.stage === 'show') { const L = G.ask.filter(x => d.h.includes(x)), was = M.shown ||= [], x = L.find(y => was.includes(y)) ?? B.one(L); was.push(x); return { do: 'show', x }; }
    if (G.stage === 'move') { if (done) return solve; const L = g.lib.can(G, i), un = L.filter(r => C[2].includes(12 + r)); return { do: 'go', r: B.one(C[2].length === 1 && L.some(r => d.h.includes(12 + r)) ? L.filter(r => d.h.includes(12 + r)) : un.length ? un : L) }; }
    if (G.stage === 'ask') { const pick = (L, k) => C[k].length === 1 ? B.one(L.filter(x => d.h.includes(x)).concat(C[k])) : B.one(C[k]); return { do: 'ask', s: pick(K3[0], 0), w: pick(K3[1], 1) }; } return done ? solve : { do: 'end' };
  },
};
