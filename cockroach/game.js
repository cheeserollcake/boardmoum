/* 바퀴벌레포커: "이건 바퀴벌레야!" 참말일까 거짓말일까 */
{
const Z = [['바퀴벌레', '🪳'], ['쥐', '🐀'], ['파리', '🪰'], ['두꺼비', '🐸'], ['거미', '🕷️'], ['전갈', '🦂'], ['박쥐', '🦇'], ['노린재', '🐞']];
const lose = (G, i) => { const d = G.D[i]; return Object.values(d.up).some(n => n >= 4) || !d.h.length; };
const begin = (G, i) => { G.t = i; G.pass = null; G.stage = 'give'; if (!G.D[i].h.length) K.win(G, `${K.nm(G, i)} 님이 졌어요!`); };
kit({
  key: 'cockroach', title: '바퀴벌레포커', min: 2, max: 6,
  rules: ['8가지 동물이 8장씩 있어요. 이기는 사람은 없고, 한 사람만 져요!', '차례가 되면 카드 한 장을 골라 한 사람에게 엎어서 주며 동물 이름을 말해요. 거짓말도 괜찮아요.', '받은 사람은 "참말" 또는 "거짓말"이라고 맞혀요. 맞히면 준 사람이, 틀리면 받은 사람이 그 카드를 앞에 펼쳐 놓아요.', '자신 없으면 카드를 몰래 보고, 아직 못 본 다른 사람에게 다시 넘길 수 있어요. 이때 동물 이름을 바꿔 말해도 돼요.', '카드를 가져간 사람이 다음 차례예요.', '같은 동물 4장이 앞에 놓이거나, 차례인데 낼 카드가 없으면 져요.'],
  setup(G) { const c = shuffle(K.times(64, i => i >> 3)).slice(G.N === 2 ? 10 : 0); G.D.forEach((d, i) => { d.h = c.filter((_, k) => k % G.N === i).sort(); d.up = {}; }); begin(G, 0); },
  todo: G => [G.t],
  moves(G, i) {
    const o = G.D.map((_, j) => j).filter(j => j !== i);
    if (G.stage === 'give') return [{ do: 'give', c: K.one(G.D[i].h), j: K.one(o), s: K.R(8) }]; const can = o.filter(j => !G.pass.seen.includes(j));
    return G.stage === 'peek' ? [{ do: 'on', j: K.one(can), s: K.R(8) }] : [{ do: 'say', y: true }, { do: 'say', y: false }, ...(can.length ? [{ do: 'peek' }] : [])];
  },
  act(G, i, a) {
    const p = G.pass, okS = a.s >= 0 && a.s < 8;
    if (G.stage === 'give' && a.do === 'give' && okS && a.j !== i && G.D[a.j] && G.D[i].h.includes(a.c)) { G.D[i].h.splice(G.D[i].h.indexOf(a.c), 1); G.pass = { c: a.c, s: a.s, from: i, seen: [i, a.j] }; G.t = a.j; G.stage = 'guess'; K.say(G, `${K.nm(G, i)} → ${K.nm(G, a.j)}: "이건 ${Z[a.s][0]}!"`); return true; }
    if (G.stage === 'guess' && a.do === 'peek' && p.seen.length < G.N) { G.stage = 'peek'; return true; }
    if (G.stage === 'peek' && a.do === 'on' && okS && G.D[a.j] && !p.seen.includes(a.j)) { Object.assign(p, { s: a.s, from: i }); p.seen.push(a.j); G.t = a.j; G.stage = 'guess'; K.say(G, `${K.nm(G, i)} → ${K.nm(G, a.j)}: "이건 ${Z[a.s][0]}!"`); return true; }
    if (G.stage === 'guess' && a.do === 'say') {
      const right = (p.c === p.s) === !!a.y, L = right ? p.from : i, d = G.D[L]; d.up[p.c] = (d.up[p.c] || 0) + 1; K.say(G, `${K.nm(G, i)} 님이 "${a.y ? '참말' : '거짓말'}"! 진짜는 ${Z[p.c][0]}. ${right ? '맞혔어요.' : '틀렸어요.'} ${K.nm(G, L)} 님이 카드를 가져가요.`);
      if (d.up[p.c] >= 4) K.win(G, `${K.nm(G, L)} 님이 졌어요!`); else begin(G, L); return true;
    }
  },
  view: (G, i) => ({ h: G.D[i].h, U: G.D.map(d => d.up), L: G.D.map(d => d.h.length), p: G.pass ? { s: G.pass.s, from: G.pass.from, seen: G.pass.seen, c: G.stage === 'peek' && G.t === i ? G.pass.c : -1 } : null }),
  html(V, u) {
    const m = u.m, a = (t, o = {}) => u.c(Z[t][1], { u: Z[t][0], k: 'w', ...o }), to = can => `<p>누구에게 줄까요?</p>${u.row(can.map(j => u.sel(u.nm(j), { j }, m.j === j)))}<p>뭐라고 말할까요?</p>${u.row(Z.map((z, s) => u.sel(z[0], { s }, m.s === s)))}`, others = V.P.map((_, j) => j).filter(j => j !== V.me);
    const ppl = u.ppl(i => `<span class="mini">손에 ${V.L[i]}장</span>${u.row(Object.entries(V.U[i]).map(([t, n]) => a(t, { k: 'sm', u: n + '장', c: n >= 3 ? 'r' : 'w' })))}`);
    if (V.over) return ppl; let x;
    if (V.stage === 'give') x = V.mine ? `<h2>카드를 한 장 줘요</h2>${u.row(V.h.map((c, j) => a(c, { s: { c, at: j }, on: m.at === j })))}${to(others)}${u.btn('카드 주기', { do: 'give', c: m.c, j: m.j, s: m.s }, { k: 'go wide', dis: m.c == null || m.j == null || m.s == null })}` : u.turn('카드를 고르고 있어요.');
    else if (V.stage === 'guess') x = V.mine ? `<h2>${u.nm(V.p.from)} 님: "이건 ${Z[V.p.s][0]}!"</h2><div class="act">${u.btn('참말이야', { do: 'say', y: true }, { k: '' })}${u.btn('거짓말이야', { do: 'say', y: false })}</div>${V.p.seen.length < V.P.length ? u.btn('몰래 보고 다른 사람에게 넘기기', { do: 'peek' }, { k: 'sub' }) : '<p class="mini">모두 카드를 봤어요. 이제 꼭 맞혀야 해요.</p>'}` : `<h2>"이건 ${Z[V.p.s][0]}!"</h2><p>${u.nm(V.p.from)} 님이 ${u.nm(V.t)} 님에게 카드를 줬어요.</p>`;
    else x = V.mine ? `<h2>진짜는 ${Z[V.p.c][0]}예요</h2>${u.row([a(V.p.c, { k: 'big' })])}${to(others.filter(j => !V.p.seen.includes(j)))}${u.btn('넘기기', { do: 'on', j: m.j, s: m.s }, { k: 'go wide', dis: m.j == null || m.s == null })}` : `<h2>${u.nm(V.t)} 님이 카드를 몰래 보고 있어요</h2>`;
    return x + ppl + (V.stage !== 'give' || !V.mine ? u.box('내 카드', u.row(V.h.map(c => a(c, { k: 'sm' })))) : '');
  },
});
}
