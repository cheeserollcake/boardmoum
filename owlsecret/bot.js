/* 컴퓨터 상대 - 부엉이의 3가지 비밀: 뻔하지 않게 힌트를 내고, 상대 팀 힌트는 가장 뻔한 것으로 짐작 */
{
const POOL = G => (G.cfg.die ? [1, 2, 3] : [1]).flatMap(k => WORDS[k]).map(x => answersOf(x)[0]);
BOT.owlsecret = {
  words: 1,
  delay: G => G.stage === 'write' ? 4500 + B.R(6000) : 3000 + B.R(2000),
  act(G, i, M, { g }) {
    const w = G.w ? answersOf(G.w)[0] : '';
    if (G.stage === 'roll') return { do: 'roll' };
    if (G.stage === 'write') { const c = [...W.hints(w, answersOf(G.w)), ...W.fill.filter(f => !W.bad(f, w))], mine = g.lib.team(G, i) === G.k, t = []; while (t.length < 3) t.push(B.odds(c.filter(x => !t.includes(x)).slice(0, mine ? 6 : 5), x => mine ? 3 : 6 - Math.min(5, c.indexOf(x)))); return { do: 'write', t0: t[0], t1: t[1], t2: t[2] }; }
    if (G.stage === 'guess') { const R = W.rank(G.H[G.k], POOL(G)); return { do: 'guess', t: !B.ok(.72) ? R[1 + B.R(5)][0] : R[0][1] > .4 ? R[0][0] : B.one(POOL(G)) }; }
    return { do: 'judge', y: answersOf(G.w).some(x => W.same(x, G.g)) };
  },
};
}
