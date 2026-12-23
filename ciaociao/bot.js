/* 컴퓨터 상대 - 챠오챠오: 큰 수일수록 의심하고, X가 나오면 그럴듯한 수로 속임 */
BOT.ciaociao = {
  delay: () => 1700 + B.R(1500),
  act(G, i, M, { g }) {
    const d = G.D[i], n = G.D.filter((e, j) => j !== G.t && (e.left || e.pos)).length;
    if (G.stage === 'say') { if (!G.die) return { do: 'say', n: B.odds([1, 2, 3, 4], x => [4, 4, 2, 1][x - 1]) }; const need = g.lib.LEN + 1 - d.pos; return { do: 'say', n: G.die < 4 && B.r() < (need <= G.die + 1 && need > G.die ? .3 : .12) ? G.die + 1 : G.die }; }
    const p = [.36, .4, .44, .52][G.claim - 1], will = p * (1.05 + (G.D[G.t].pos + G.claim > g.lib.LEN ? .25 : 0)) - (d.left + (d.pos ? 1 : 0) < 3 ? .1 : 0); return { do: 'ans', y: B.r() > will / Math.max(1, n * .75) };
  },
};
