/* 컴퓨터 상대 - 텔레스트레이션: 그림 글자의 윤곽을 따라 그리고, 받은 그림은 조금 틀리게도 알아봄 */
BOT.telestration = {
  words: 1,
  delay: G => G.stage === 'word' ? 1500 + B.R(1500) : G.step % 2 ? 5000 + B.R(6000) : 7000 + B.R(9000),
  act(G, i, M, { id, g }) {
    if (G.stage === 'word') return { do: 'word', i: B.R(3) }; const b = G.books[g.lib.bookAt(G, id)], l = b.pages.at(-1);
    if (g.lib.drawing(G)) return { do: 'ink', s: G.step, ink: slimInk(INK.mine(l ? l.t : answersOf(b.word)[0], 1000, 750, b.word + G.step)) };
    const was = b.pages.at(-2)?.t || answersOf(b.word)[0], e = W.near(was);   // 그림을 정말로 알아보지는 못해서, 실력에 따라 스물에 한 번에서 열에 일곱 번까지만 맞히고 나머지는 잘못 알아봄
    return { do: 'text', s: G.step, t: e && l.ink?.length && B.r() < .05 + .66 * B.q * B.q ? e.w : W.wrong(was) };
  },
};
