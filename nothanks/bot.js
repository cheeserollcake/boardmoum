/* 컴퓨터 상대 - 노땡스: 늘어나는 벌점과 쌓인 코인을 견주어 가져갈지 정함 */
{
const pts = c => { const s = [...c].sort((a, b) => a - b); return B.sum(s.filter((x, k) => s[k - 1] !== x - 1)); };
BOT.nothanks = {
  act(G, i) {
    const d = G.D[i], add = pts([...d.c, G.card]) - pts(d.c) - G.pot; if (!d.chip) return { do: 'take' };
    if (add <= 0) { const want = G.D.some((e, j) => j !== i && pts([...e.c, G.card]) - pts(e.c) - G.pot < 4); return !want && d.chip > 3 && G.pot < 5 && B.r() < .65 ? { do: 'no' } : { do: 'take' }; }   // 나에게만 좋은 카드면 코인을 더 모아서 가져감
    const lim = 2 + G.card * .22 + Math.max(0, 4 - d.chip) * 2.6 + (B.r() - .5) * 4; return add <= lim ? { do: 'take' } : { do: 'no' };
  },
};
}
