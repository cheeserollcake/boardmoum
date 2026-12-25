/* 컴퓨터 상대 - 디크립토: 단어마다 떠오르는 말로 힌트를 내고, 모인 힌트로 암호를 맞힘 */
{
const perms = [1, 2, 3, 4].flatMap(a => [1, 2, 3, 4].flatMap(b => [1, 2, 3, 4].map(c => [a, b, c]))).filter(p => new Set(p).size === 3);
BOT.decrypto = {
  words: 1,
  delay: G => G.stage === 'clue' ? 3500 + B.R(3000) : G.stage === 'look' ? 900 + B.R(900) : 3000 + B.R(2500),
  act(G, i, M, { g }) {
    const L = g.lib, t = G.team[i]; if (G.stage === 'look') return { do: 'seen' };
    if (G.stage === 'clue') { const used = G.H[t].flatMap(h => h.clue.map(W.n)), out = []; for (const n of G.code[t]) { const w = G.W[t][n - 1], H = W.hints(w, G.W[t]).filter(h => !used.includes(W.n(h)) && !out.includes(h) && !/\d/.test(h)); out.push(H.length ? H[Math.min(H.length - 1, B.R(4))] : B.one(W.fill.filter(f => !out.includes(f) && !used.includes(W.n(f)))) + (used.length ? '' : '')); } return { do: 'clue', a: out[0], b: out[1], c: out[2] }; }
    const mine = t === G.tt, team = L.mates(G, t).filter(j => !(mine && j === L.enc(G, t))); if (team.some(j => !G.players[j].id.startsWith('com'))) return null; if (team[0] !== i) return null;   // 사람이 있으면 사람이 정함
    const clue = G.clue[G.tt], seen = n => G.H[G.tt].flatMap(h => h.c.map((c, k) => c === n ? h.clue[k] : null)).filter(Boolean), near = (a, b) => { const A = W.near(a), Z = W.near(b); return W.same(a, b) ? 1 : (A?.h.some(x => W.same(x, b)) || Z?.h.some(x => W.same(x, a)) ? .7 : 0) + Object.values(ASSOC).some(e => e.h.includes(a) && e.h.includes(b)) * .8; };
    const s = (c, n) => mine ? W.rel(c, G.W[t][n - 1]) : B.avg(seen(n).map(x => near(c, x))); return { do: 'guess', c: B.best(perms, p => B.sum(p.map((n, k) => s(clue[k], n))), mine ? .25 : .9) };
  },
};
}
