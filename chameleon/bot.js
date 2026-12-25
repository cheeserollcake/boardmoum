/* 컴퓨터 상대 - 카멜레온: 아는 사람은 너무 쉽지 않은 힌트를, 카멜레온은 앞의 힌트로 짐작해 그럴듯한 말을 냄 */
BOT.chameleon = {
  words: 1,
  delay: G => G.stage === 'clue' ? 3500 + B.R(2500) : G.stage === 'vote' ? 2500 + B.R(3000) : 1500 + B.R(1000),
  act(G, i, M, { id }) {
    if (G.stage === 'look') return { do: 'seen' }; const said = G.clues.map(c => c[1]), okH = h => !G.words.some(w => W.n(w) === W.n(h)) && !said.some(c => W.n(c) === W.n(h)), guess = () => said.length ? W.rank(said, G.words)[0][0] : B.one(G.words);
    if (G.stage === 'clue') { const cham = id === G.cham, w = cham ? guess() : G.words[G.secret], c = W.hints(w, [w]).filter(okH), h = B.odds(c.map((x, k) => [x, k]), ([x, k]) => { const amb = G.words.filter(y => W.rel(x, y) > .4).length; return 1 + Math.min(amb, 4) + (k ? 1 : 0); })?.[0] || W.fill.filter(okH)[B.R(4)]; return { do: 'clue', t: h }; }
    if (G.stage === 'vote') { const o = G.clues.filter(c => c[0] !== id); if (id === G.cham) return { do: 'vote', who: B.best(o, c => -W.rel(c[1], guess()), .5)[0] }; return { do: 'vote', who: B.best(o, c => { const known = !!W.get(c[1]) || Object.values(ASSOC).some(v => v.h.includes(c[1])); return -(known ? W.rel(c[1], G.words[G.secret]) : .45); }, .3)[0] }; }
    if (G.stage === 'guess') return { do: 'guess', i: G.words.indexOf(W.rank(said.filter((_, k) => G.clues[k][0] !== id), G.words)[0][0]) }; return null;
  },
};
