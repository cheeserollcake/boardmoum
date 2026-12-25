/* 컴퓨터 상대 - 블리츠: 대결이 나면 실력에 따라 빠르게 알맞은 말을 외침 */
{
const words = () => W.many ||= [...new Set(Object.values(ASSOC).flatMap(e => [e.w, ...e.h]).filter(w => /^[가-힣]{2,7}$/.test(w)))];
BOT.blitz = { race: 1, delay: G => G.stage === 'duel' ? 3400 + B.R(3800) : 1000 + B.R(700), act(G, i, M, { g }) { if (G.stage === 'flip') return { do: 'flip' }; if (G.stage !== 'duel') return { do: 'ok', y: true }; const c = G.D[G.du.find(k => k !== i)].st.at(-1).c; if (!g.lib.one(G)) return { do: 'buzz', w: B.one(CATS[c].a) }; const L = words().filter(w => g.lib.okWord(w, c, G.rule) && B.my('안다' + w) < B.sk(.45, 1.05)), n = G.rule === 5 ? 2 : 1; return L.length >= n ? { do: 'buzz', w: shuffle(L).slice(0, n).join(', ') } : { do: 'none' }; } };
}
