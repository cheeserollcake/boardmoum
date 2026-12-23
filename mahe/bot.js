/* 컴퓨터 상대 - 마헤: 터질 확률과 갈 칸을 견주어 더 굴릴지 정함 */
BOT.mahe = {
  delay: () => 900 + B.R(700),
  act(G, i, M, { g }) {
    if (G.stage === 'roll') return { do: 'roll' }; if (G.stage !== 'more') return null; const s = g.lib.pips(G), k = G.dice.length, p = G.T[G.x].p, now = s * k; if (p + now >= 21 && now > 0) return { do: B.r() < .9 ? 'go' : 'roll' };
    let e = 0; for (let v = 1; v <= 6; v++) e += (s + v > 7 ? -p * .55 : (s + v) * (k + 1)) / 6; return { do: e * (.9 + B.r() * .2) > now ? 'roll' : 'go' };
  },
};
