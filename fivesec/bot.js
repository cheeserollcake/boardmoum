/* 컴퓨터 상대 - 5초 준다: 떠올린 말을 쓰고, 가끔은 세 개를 채우지 못함. 다른 사람의 답은 주제와 사전으로 따져 봄 */
BOT.fivesec = {
  delay: G => G.stage === 'say' ? G.sec * 1000 * (.45 + B.r() * .4) : 1100 + B.R(900),
  act(G, i) {
    if (G.stage === 'ready') return { do: 'go' };
    if (G.stage === 'say') { const L = CATS[G.c].a.filter(x => !G.said.includes(x)).sort((a, b) => B.my('다섯' + a) - B.my('다섯' + b)), ok = B.ok(.68); if (!ok && G.D[i].sw && B.r() < .3) return { do: 'swap' }; if (!ok && G.D[i].ps && B.r() < .3) return { do: 'toss' }; return { do: 'done', w: shuffle(L.slice(0, 6)).slice(0, ok ? 3 : 1 + B.R(2)) }; }
    const A = CATS[G.c].a.map(W.n), bad = (G.w || []).filter(w => !A.includes(W.n(w)) && !(DICT.has(w.replace(/\s/g, '')) ? B.my('맞나' + G.c + w) < .85 : B.my('맞나' + G.c + w) < .12)).length; return { do: 'v', y: G.w?.length === 3 && !bad };
  },
};
