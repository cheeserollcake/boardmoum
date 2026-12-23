/* 컴퓨터 상대 - 텔레스트레이션: 그림 글자의 윤곽을 따라 그리고, 받은 그림은 조금 틀리게도 알아봄 */
BOT.telestration = {
  delay: G => G.stage === 'word' ? 1500 + B.R(1500) : G.step % 2 ? 5000 + B.R(6000) : 7000 + B.R(9000),
  act(G, i, M, { id, g }) {
    if (G.stage === 'word') return { do: 'word', i: B.R(3) }; const b = G.books[g.lib.bookAt(G, id)], l = b.pages.at(-1);
    if (g.lib.drawing(G)) return { do: 'ink', s: G.step, ink: slimInk(INK.of(l ? l.t : answersOf(b.word)[0])) };
    if (!l.ink?.length) return { do: 'text', s: G.step, t: '모르겠어요' }; const was = b.pages.at(-2)?.t || answersOf(b.word)[0], e = W.near(was), human = !l.by.startsWith('com');   // 그림을 정말로 알아보지는 못해서, 그린 낱말을 어느 정도 확률로 맞힘
    if (e && B.r() < (human ? .62 : .75)) return { do: 'text', s: G.step, t: e.w }; const near = Object.values(ASSOC).filter(v => v !== e && e && v.h.filter(h => e.h.includes(h)).length > 1); return { do: 'text', s: G.step, t: near.length ? B.one(near).w : e ? B.one(e.h) : '모르겠어요' };
  },
};
