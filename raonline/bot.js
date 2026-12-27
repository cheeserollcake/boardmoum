/* 컴퓨터 상대 - 라온 한줄: 주제에 맞는 말 가운데 좋은 점수 카드 자리에 놓일 말을 고름 */
{
const COM = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', pos = w => { const k = Math.floor((w.charCodeAt(0) - 44032) / 588) + (((w.charCodeAt(0) - 44032) % 588) / 588); return Math.max(0, Math.min(1, k / 18.5)); };
BOT.raonline = {
  words: 1, delay: G => G.stage === 'write' ? 5000 + B.R(7000) : 1300 + B.R(1300),
  act(G, i, M, { g }) {
    if (G.stage === 'judge') return { do: 'judge', bad: G.L.flatMap((o, k) => { if (o.i === i || CATS[G.tc].a.includes(o.w)) return []; const known = W.get(o.w), s = known ? W.sim(CATS[G.tc].t.split(' ').at(-1), o.w) : 1; return !DICT.has(o.w) && B.my('뜻' + o.w) < .6 || known && s < .02 && B.my('맞' + o.w) < .7 ? [k] : []; }) }   /* 분명히 틀린 것만 표시. 애매하면 인정 */; const taken = G.D.flatMap((d, j) => j !== i && G.players[j].id.startsWith('com') ? d.W || [] : []), n = G.V.length, A = CATS[G.tc].a.filter(w => /^[가-힣]{1,12}$/.test(w)), out = [];
    for (let b = 0; b < G.per; b++) { let O = A.map((w, k) => ({ w, k })).filter(x => !taken.includes(x.w) && !out.includes(x.w) && B.my('줄' + G.tc + x.w) < B.sk(.55, 1.05)); if (!O.length) O = A.map((w, k) => ({ w, k })).filter(x => !out.includes(x.w)); if (!O.length) { out.push('나무'); continue; }   /* 빈칸은 내지 않음 */ out.push(B.best(O, x => (g.lib.bonus(G, x.w) ? 3 : 0) + G.V[Math.min(n - 1, Math.round(pos(x.w) * (n - 1)))] * B.sk(.1, .9) - (x.k < 3 ? 1 : 0), 1.5).w); }
    return { do: 'write', w0: out[0], w1: out[1] || '' };
  },
};
}
