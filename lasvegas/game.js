/* 라스베가스: 주사위를 놓아 지폐 차지하기. 같은 수면 모두 무효 */
{
const C = ['r', 'b', 'g', 'o', 'p'], money = () => shuffle([[1, 6], [2, 8], [3, 8], [4, 6], [5, 6], [6, 5], [7, 5], [8, 5], [9, 5]].flatMap(([v, n]) => Array(n).fill(v)));
const round = G => { G.C = K.times(6, () => { const b = []; while (K.sum(b) < 5) { if (!G.bank.length) G.bank = money(); b.push(G.bank.pop()); } return { b: b.sort((x, y) => y - x), d: G.D.map(() => 0) }; }); G.D.forEach(d => { d.left = 8; }); G.t = (G.rd - 1) % G.N; G.stage = 'play'; roll(G); };
const roll = G => G.dice = K.times(G.D[G.t].left, () => 1 + K.R(6)).sort();
function pay(G) { G.C.forEach((c, k) => { const L = c.d.map((n, i) => [n, i]).filter(([n]) => n && c.d.filter(x => x === n).length === 1).sort((a, b) => b[0] - a[0]); c.w = []; c.b.forEach((v, j) => { if (L[j]) { G.D[L[j][1]].won += v; c.w.push(L[j][1]); } }); }); G.stage = 'end'; }
kit({
  key: 'lasvegas', title: '라스베가스', min: 2, max: 5, open: true,
  rules: ['카지노 6곳에 상금이 놓여요. 모두 주사위 8개씩 가지고 시작해요.', '차례가 되면 남은 주사위를 모두 굴려요. 나온 눈 하나를 골라, 그 눈의 주사위를 전부 같은 번호 카지노에 놓아요.', '모두 주사위를 다 놓으면 카지노마다 주사위가 많은 사람부터 큰 상금을 가져가요.', '주사위 개수가 같은 사람들은 서로 무효! 아무것도 못 받아요.', '4라운드 동안 상금을 가장 많이 모은 사람이 이겨요.'],
  options: [{ key: 'rounds', label: '라운드', values: [[2, '2번'], [3, '3번'], [4, '4번']], def: 4 }],
  setup(G) { G.bank = money(); G.D.forEach(d => d.won = 0); round(G); },
  next(G) { if (G.rd >= G.cfg.rounds) return K.finish(G, G.D.map(d => d.won), { unit: '만 원' }); G.rd++; round(G); },
  todo: G => [G.t], moves: G => [...new Set(G.dice)].map(v => ({ do: 'put', v })),
  act(G, i, a) {
    const n = G.dice.filter(x => x === a.v).length; if (a.do !== 'put' || !n) return false; G.C[a.v - 1].d[i] += n; G.D[i].left -= n; K.say(G, `${K.nm(G, i)} 님이 ${a.v}번에 주사위 ${n}개를 놓았어요.`);
    const t = K.next(G, i, j => G.D[j].left); if (t < 0) pay(G); else { G.t = t; roll(G); } return true;
  },
  score: G => ({ label: `${G.rd}/${G.cfg.rounds}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].won + '만']) }),
  view: G => ({ C: G.C, dice: G.dice, L: G.D.map(d => d.left), go: G.rd >= G.cfg.rounds ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    if (V.over) return ''; const play = V.stage === 'play';
    return (play ? u.turn(V.mine ? '놓을 눈을 하나 골라요.' : '') + u.row(V.dice.map(d => u.die(d, { c: C[V.t], a: V.mine ? { do: 'put', v: d } : null }))) : `<h2>${V.rd}라운드 상금 나누기</h2>`)
      + `<div class="lv">${V.C.map((c, k) => `<section class="card surf"><div class="top"><h3>${k + 1}번</h3>${u.die(k + 1)}</div><p><b>${c.b.map((v, j) => `${v}만${!play ? ` → ${c.w[j] == null ? '없음' : u.nm(c.w[j])}` : ''}`).join(play ? ' · ' : '<br>')}</b></p><ul class="chips">${c.d.map((n, i) => n ? `<li style="background:${K.col[C[i]]};color:#fff">${u.nm(i)} ${n}</li>` : '').join('')}</ul></section>`).join('')}</div>` + (play ? u.ppl(i => `<span class="mini" style="color:${K.col[C[i]]};font-weight:700">남은 주사위 ${V.L[i]}개</span>`) : '');
  },
});
}
