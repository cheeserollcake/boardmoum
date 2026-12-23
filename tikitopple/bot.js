/* 컴퓨터 상대 - 티키토플: 내 비밀 티키 셋의 점수가 가장 좋아지는 수를 고름 */
BOT.tikitopple = {
  act(G, i, M, { g }) {
    const { CARD, val } = g.lib, d = G.D[i], n = G.S.length, w = [9, 5, 2], good = [0, 1, 2], S0 = S => { const v = B.sum(val({ S }, d)); return v * (d.h.length < 4 ? 1.4 : .7) + B.sum(d.g.map((x, k) => { const p = S.indexOf(x); return p < 0 ? -w[k] : -Math.max(0, p - good[k]) * w[k] * .16; })); }, m = [];
    for (const c of new Set(d.h)) { if (c === 'out') { if (!d.first) m.push({ do: 'use', c, x: -1 }); continue; } const u = CARD[c][1]; G.S.forEach((x, k) => { if (!u || k > 0) m.push({ do: 'use', c, x }); }); }
    return B.best(m, a => { let S = [...G.S]; if (a.c === 'out') S.pop(); else { const k = S.indexOf(a.x), u = CARD[a.c][1]; S.splice(k, 1); u ? S.splice(Math.max(0, k - u), 0, a.x) : S.push(a.x); } return S0(S) - (n > 6 && (a.c === 'u3' || a.c === 'bot') ? .5 : 0); }, .7);
  },
};
