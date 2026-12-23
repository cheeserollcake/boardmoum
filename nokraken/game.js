/* 노터치크라켄: 보물을 찾는 탐험대와 크라켄을 깨우려는 해골단 */
{
const ROLE = { 4: [3, 2], 5: [4, 2], 6: [4, 2], 7: [5, 3], 8: [6, 3] }, F = [['빈 상자', '□', 'w'], ['보물', '◆', 'y'], ['크라켄', '🐙', 'r']];
const deal = G => { G.pool = shuffle(G.pool); const n = 6 - G.rd; G.D.forEach((d, i) => { d.h = G.pool.slice(i * n, (i + 1) * n); d.seen = false; }); G.opened = []; G.stage = 'look'; };
kit({
  lib: { F },
  key: 'nokraken', title: '노터치크라켄', min: 4, max: 8,
  rules: ['모두 몰래 탐험대 또는 해골단이 돼요. 해골단이 더 적어요.', '상자 카드를 5장씩 받아 나만 확인해요. 그다음 카드는 섞여서 어디에 무엇이 있는지는 나도 몰라요.', '"내 상자에 보물이 2개 있어!"처럼 말해요. 거짓말을 해도 돼요.', '열쇠를 가진 사람이 다른 사람의 상자를 하나 열어요. 상자를 열린 사람이 다음 열쇠를 가져요.', '사람 수만큼 상자를 열면 한 라운드가 끝나요. 남은 카드를 모두 섞어 한 장씩 적게 다시 나눠요.', '보물을 모두 찾으면 탐험대가 이겨요. 크라켄이 나오거나 4라운드 안에 보물을 다 못 찾으면 해골단이 이겨요.'],
  setup(G) { const [a, b] = ROLE[G.N], r = shuffle([...Array(a).fill(0), ...Array(b).fill(1)]); G.D.forEach((d, i) => d.r = r[i]); G.pool = [...Array(G.N).fill(1), 2, ...Array(G.N * 4 - 1).fill(0)]; G.got = 0; G.t = K.R(G.N); deal(G); },
  next(G) { G.rd++; deal(G); },
  todo: G => G.stage === 'look' ? G.D.flatMap((d, i) => d.seen ? [] : [i]) : [G.t],
  moves: (G, i) => G.stage === 'look' ? [{ do: 'seen' }] : G.D.flatMap((d, j) => j !== i && d.h.length ? [{ do: 'open', j }] : []),
  act(G, i, a) {
    if (G.stage === 'look') { if (a.do !== 'seen') return false; G.D[i].seen = true; if (G.D.every(d => d.seen)) { G.D.forEach(d => d.h = shuffle(d.h)); G.stage = 'pick'; } return true; }
    if (a.do !== 'open' || a.j === i || !G.D[a.j]?.h.length) return false; const x = G.D[a.j].h.pop(); G.pool.splice(G.pool.indexOf(x), 1); G.opened.push([a.j, x]); G.t = a.j; K.say(G, `${K.nm(G, i)} 님이 ${K.nm(G, a.j)} 님의 상자를 열었어요: ${F[x][0]}`);
    if (x === 1) G.got++; if (x === 2) K.win(G, '크라켄이 깨어났어요! 해골단 승리'); else if (G.got === G.N) K.win(G, '보물을 모두 찾았어요! 탐험대 승리');
    else if (G.opened.length === G.N) { if (G.rd === 4) K.win(G, '시간이 다 됐어요! 해골단 승리'); else G.stage = 'end'; } return true;
  },
  score: G => ({ label: `${G.rd}/4라운드`, each: [['찾은 보물', `${G.got}/${G.N}`], ['이번에 연 상자', `${G.opened.length}/${G.N}`]] }),
  view: (G, i) => ({ r: G.D[i].r, h: G.stage === 'look' ? G.D[i].h : [], seen: G.D[i].seen, L: G.D.map(d => d.h.length), op: G.opened, R: G.stage === 'over' ? G.D.map(d => d.r) : null, sim: G.stage === 'look', go: '다시 섞어 나누기' }),
  html(V, u) {
    const bx = (x, o = {}) => u.c(F[x][1], { c: F[x][2], u: F[x][0], ...o }), role = u.box('나는', `<p class="big">${V.r ? '해골단' : '탐험대'}</p><p>${V.r ? '크라켄을 깨우거나 시간을 끌어요. 들키지 않게!' : '보물을 모두 찾아요. 크라켄을 조심해요!'}</p>`);
    if (V.R) return u.ppl(i => `<span>${V.R[i] ? '해골단' : '탐험대'}</span>`, V.R.flatMap((r, i) => r ? [i] : []));
    if (V.stage === 'look') return `<h2>내 상자를 확인해요</h2>${V.seen ? '<p>확인했어요. 모두 확인하면 시작해요.</p>' : u.row([...V.h].sort().reverse().map(x => bx(x, { k: 'big w' })), 'mid') + u.btn('기억했어요', { do: 'seen' }, { k: 'go wide' })}${role}`;
    const can = V.mine && V.stage === 'pick';
    return (V.stage === 'end' ? '<h2>라운드가 끝났어요</h2>' : `<h2>${V.mine ? '열쇠가 나에게 있어요' : `${u.nm(V.t)} 님이 열쇠를 가졌어요`}</h2><p>${V.mine ? '이야기를 들어 보고, 열 상자를 눌러요.' : ''}</p>`)
      + u.ppl(i => u.row([...K.times(V.L[i], () => u.back('', { k: 'sm', a: can && i !== V.me ? { do: 'open', j: i } : null })), ...V.op.filter(o => o[0] === i).map(o => bx(o[1], { k: 'sm' }))])) + (u.local ? '' : `<details class="rules surf"><summary>내 역할 보기</summary>${role}</details>`);
  },
});
}
