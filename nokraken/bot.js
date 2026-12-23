/* 컴퓨터 상대 - 노터치크라켄: 상자 이야기를 하고, 들은 말과 자기 상자를 바탕으로 열 곳을 고름 */
BOT.nokraken = {
  delay: G => G.stage === 'look' ? 1800 + B.R(2500) : 2400 + B.R(1600),
  act(G, i, M) {
    const d = G.D[i], n = d.h.filter(x => x === 1).length, k = d.h.includes(2);
    if (G.stage === 'look') { const bad = d.r === 1; M.rd = G.rd; M.say = bad ? k ? 1 + B.R(2) : B.r() < .5 ? n + 1 : Math.max(0, n - 1) : n; G.talk = { ...(G.talk?.rd === G.rd ? G.talk : { rd: G.rd }), [i]: M.say }; K.say(G, `${K.nm(G, i)} 님: "내 상자에 보물이 ${M.say ? M.say + '개 있어!' : '하나도 없어.'}${!bad && k ? ' 크라켄도 있으니 열지 마!' : ''}"`); if (!bad && k) G.talk['x' + i] = 1; return { do: 'seen' }; }
    const L = G.D.flatMap((e, j) => j !== i && e.h.length ? [j] : []), t = G.talk || {}, opened = j => G.opened.filter(o => o[0] === j).length, hit = j => G.opened.filter(o => o[0] === j && o[1] === 1).length;
    return { do: 'open', j: B.best(L, j => { const say = t[j] == null ? .9 : Math.max(0, t[j] - hit(j)), p = say / Math.max(1, G.D[j].h.length), w = t['x' + j] ? 1 : 0; return d.r === 1 ? w * 2 - p * .5 : p * 2 - w * 1.6 - opened(j) * .1; }, .5) };
  },
};
