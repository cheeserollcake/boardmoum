/* 컴퓨터 상대 - 치킨차차: 뒤집힌 그림을 기억함. 가끔 잊어버림 */
BOT.chickenchacha = {
  delay: G => G.up ? 1900 : 1300 + B.R(900),
  see(G, i, M) { M.k ||= {}; if (G.up && M.n !== G.n) { M.n = G.n; if (B.r() < B.sk(.4, 1)) M.k[G.up.x] = G.F[G.up.x]; for (const x in M.k) if (B.r() < B.sk(.09, 0)) delete M.k[x]; } },
  act(G, i, M, { g }) { if (G.up) return { do: 'ok' }; const k = M.k || {}, z = G.W[g.lib.goal(G, i).p], hit = Object.keys(k).find(x => k[x] === z); return { do: 'flip', x: hit != null ? +hit : B.one(B.range(0, 11).filter(x => !(x in k))) ?? B.R(12) }; },
};
