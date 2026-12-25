/* 컴퓨터 상대 - 저스트원: 연상 사전에서 힌트를 고르고, 남은 힌트로 맞힘 */
BOT.justone = {
  words: 1,
  delay: G => G.stage === 'clue' ? 2500 + B.R(5000) : G.stage === 'guess' ? 3500 : G.stage === 'check' ? 1800 : 1200,
  act(G, i, M, { id, g }) {
    const L = g.lib, w = G.pick >= 0 ? answersOf(L.word(G))[0] : '';
    if (G.stage === 'pick') return { do: 'pick', i: B.one([0, 1, 2, 3, 4].filter(k => !G.no.includes(k))) };
    if (G.stage === 'clue') { const n = L.per(G), c = W.hints(w), t = []; while (t.length < n) { const no = G.clues ? Object.values(G.clues).map(x => x?.t ?? x) : [], C2 = c.filter(x => !t.includes(x)), C3 = C2.filter(x => !no.some(y => W.same(x, String(y)))), h = B.odds((C3.length && B.r() < .9 ? C3 : C2).slice(0, 7), x => 9 - Math.min(7, c.indexOf(x))) || B.one(W.fill.filter(x => !t.includes(x) && !W.bad(x, w))); t.push(h); } return { do: 'clue', t }; }
    if (G.stage === 'check') {
      const v = G.vt; if (v) return id in v.yn ? null : { do: 'yn', yes: v.kind === 'out' ? v.L.every(k => G.clues.some((c, j) => j !== k && W.same(c.t, G.clues[k].t))) || !B.ok(.7) : v.L.every(k => G.clues.filter(c => W.n(c.t) === W.n(G.clues[k].t)).length < 2) || !B.ok(.8) };
      if (G.until) return null; const human = !id.startsWith('com') || L.givers(G).some(p => !p.startsWith('com')); M.w = M.s === G.turn ? M.w + 1 : 0; M.s = G.turn; return M.w < (human ? 22 : 4) ? null : { do: 'show' };   // 사람이 살펴볼 시간을 줌
    }
    if (G.stage === 'guess') { const hs = G.clues.filter(c => !c.off).map(c => c.t), R = W.rank(hs, WORDS[G.cfg.level].map(x => answersOf(x)[0])), [a, b] = R; return { do: 'guess', t: hs.length && a[1] > .9 && (a[1] - b[1] > .1 || B.r() < .5) ? a[0] : a && a[1] > .5 && B.r() < .3 ? a[0] : '' }; }
    if (G.stage === 'judge') return { do: 'judge', yes: answersOf(L.word(G)).some(x => W.same(x, G.guess)) };
    if (G.stage === 'result') return { do: 'next', k: G.turn }; return null;
  },
};
