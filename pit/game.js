/* 핏: 한꺼번에 외치며 카드를 바꿔 한 가지를 9장 모으기 */
{
const C = [['밀', 'y', 100], ['보리', 'w', 85], ['옥수수', 'o', 75], ['귀리', 'g', 60], ['커피', 'k', 80], ['오렌지', 'r', 65], ['콩', 't', 55], ['설탕', 'b', 50]];
const deal = G => { const c = shuffle(K.times(G.N * 9, i => i / 9 | 0)); G.D.forEach((d, i) => { d.h = Array(G.N).fill(0); c.slice(i * 9, i * 9 + 9).forEach(x => d.h[x]++); d.o = null; }); G.stage = 'trade'; };
kit({
  key: 'pit', title: '핏', min: 3, max: 8, noLocal: true, quiet: true,
  rules: ['사람 수만큼 곡식과 물건 종류가 있고, 종류마다 카드가 9장이에요. 모두 9장씩 받아요.', '차례가 없어요! 필요 없는 같은 카드 1~4장을 골라 "두 장! 두 장!" 하고 외쳐요. 무슨 카드인지는 말하지 않아요.', '같은 장수를 외친 사람을 찾으면 서로 바꿔요.', '한 종류 9장을 모두 모으면 바로 종을 쳐요. 그 종류의 점수를 얻어요.', '정한 점수를 먼저 모은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[100, '100점'], [200, '200점'], [300, '300점']], def: 200 }],
  setup(G) { G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.D.some(d => d.pts >= G.cfg.goal)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.players.map((_, i) => i),
  moves(G, i) { const h = G.D[i].h; if (h.includes(9)) return [{ do: 'bell' }]; const top = h.indexOf(Math.max(...h)), L = h.flatMap((n, c) => n && (c !== top || K.R(12) === 0) ? [c] : []), c = K.one(L), n = 1 + K.R(Math.min(4, h[c])), j = G.D.findIndex((d, k) => k !== i && d.o?.n === n); return [j >= 0 ? { do: 'swap', j, c, n } : { do: 'offer', c, n }]; },
  act(G, i, a) {
    const d = G.D[i], ok = a.n >= 1 && a.n <= 4 && d.h[a.c] >= a.n;
    if (a.do === 'offer' && ok) { d.o = { c: a.c, n: a.n }; return true; } if (a.do === 'stop') { d.o = null; return true; }
    if (a.do === 'swap' && ok && a.j !== i) { const e = G.D[a.j], o = e?.o; if (!o || o.n !== a.n) return '한발 늦었어요!'; if (o.c === a.c && false) return false; d.h[a.c] -= a.n; e.h[a.c] += a.n; e.h[o.c] -= o.n; d.h[o.c] += o.n; d.o = e.o = null; d.note = `${K.nm(G, a.j)} 님에게 ${C[o.c][0]} ${o.n}장을 받았어요.`; e.note = `${K.nm(G, i)} 님에게 ${C[a.c][0]} ${a.n}장을 받았어요.`; return true; }
    if (a.do === 'bell' && d.h.includes(9)) { const c = d.h.indexOf(9); d.pts += C[c][2]; G.w = [i, c]; G.D.forEach(x => { x.o = null; x.note = ''; }); K.say(G, `땡땡땡! ${K.nm(G, i)} 님이 ${C[c][0]} 9장을 모아 ${C[c][2]}점!`); G.stage = 'end'; return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ h: G.D[i].h, o: G.D[i].o, note: G.D[i].note, O: G.D.map((d, j) => j !== i && d.o ? d.o.n : 0), w: G.w, mk: i + '|' + G.rd + '|' + G.stage + G.D[i].h.join(), go: G.D.some(d => d.pts >= G.cfg.goal) ? '최종 결과 보기' : '다음 판' }),
  html(V, u) {
    if (V.over) return ''; if (V.stage === 'end') return `<h2>${u.nm(V.w[0])} 님이 종을 쳤어요!</h2><p class="big">${C[V.w[1]][0]} +${C[V.w[1]][2]}점</p>`;
    const m = u.m, c = m.c, mx = c == null ? 0 : Math.min(4, V.h[c]), n = Math.min(m.n || 1, mx);
    return (V.h.includes(9) ? `<button class="btn go mic" data-a="${K.J({ do: 'bell' })}">다 모았다! 종 치기</button>` : '') + (V.note ? `<p><b>${u.esc(V.note)}</b></p>` : '') + `<h2>바꿀 카드를 골라요</h2>` + u.row(V.h.map((k, j) => k ? u.c(k, { c: C[j][1], u: C[j][0] + ' ' + C[j][2], s: { c: j, n: 1 }, on: c === j }) : ''))
      + (c != null ? `<p>${C[c][0]} 몇 장을 바꿀까요?</p>${u.row(K.range(1, mx).map(x => u.sel(x + '장', { n: x }, n === x)))}<div class="act">${V.O.map((k, j) => k === n ? u.btn(`${u.nm(j)} 님과 ${n}장 바꾸기`, { do: 'swap', j, c, n }) : '').join('')}${u.btn(`"${n}장!" 외치기`, { do: 'offer', c, n }, { k: '' })}</div>` : '')
      + (V.o ? `<p>외치는 중: <b>${C[V.o.c][0]} ${V.o.n}장</b> <button class="txt" data-a="${K.J({ do: 'stop' })}">그만두기</button></p>` : '') + u.ppl(j => j === V.me ? '' : `<span>${V.O[j] ? `"${V.O[j]}장!"` : ''}</span>`, V.O.flatMap((k, j) => k && k === n ? [j] : []));
  },
});
}
