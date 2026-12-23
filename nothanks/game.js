/* 노땡스: 카드를 받기 싫으면 칩 하나. 이어진 숫자는 가장 작은 것만 점수 */
{
const runs = c => { const s = [...c].sort((a, b) => a - b), r = []; s.forEach(x => r.at(-1)?.at(-1) === x - 1 ? r.at(-1).push(x) : r.push([x])); return r; };
const pts = d => K.sum(runs(d.c).map(r => r[0])) - d.chip;
const flip = G => { G.card = G.deck.pop() ?? 0; G.pot = 0; if (!G.card) K.finish(G, G.D.map(pts), { low: true }); };
kit({
  key: 'nothanks', title: '노땡스', min: 3, max: 7, open: true,
  rules: ['3부터 35까지의 카드 중 9장을 몰래 빼고 시작해요. 카드에 적힌 숫자는 벌점이에요.', '차례가 되면 가운데 카드를 가져가거나, 칩 하나를 내고 다음 사람에게 넘겨요.', '카드를 가져가면 그 위에 쌓인 칩도 모두 가져오고, 새 카드가 나와요. 가져간 사람이 이어서 해요.', '칩이 없으면 반드시 카드를 가져가야 해요.', '숫자가 이어진 카드(예: 24, 25, 26)는 가장 작은 숫자만 벌점이에요. 남은 칩 하나는 벌점을 1점 줄여요.', '카드가 모두 없어지면 벌점이 가장 적은 사람이 이겨요.'],
  setup(G) { const n = G.N <= 5 ? 11 : G.N === 6 ? 9 : 7; G.D.forEach(d => { d.c = []; d.chip = n; }); G.deck = shuffle(K.range(3, 35)).slice(9); G.stage = 'play'; flip(G); },
  todo: G => [G.t], moves: (G, i) => G.D[i].chip ? [{ do: 'no' }, { do: 'take' }] : [{ do: 'take' }],
  act(G, i, a) {
    const d = G.D[i];
    if (a.do === 'no') { if (!d.chip) return '칩이 없어요. 카드를 가져가야 해요.'; d.chip--; G.pot++; G.t = (i + 1) % G.N; return true; }
    if (a.do === 'take') { d.c.push(G.card); d.chip += G.pot; K.say(G, `${K.nm(G, i)} 님이 ${G.card} 카드와 칩 ${G.pot}개를 가져갔어요.`); flip(G); return true; }
  },
  view: (G, i) => ({ card: G.card, pot: G.pot, left: G.deck.length, C: G.D.map(d => runs(d.c)), chip: G.D[i].chip, all: G.stage === 'over' ? G.D.map(d => d.chip) : null }),
  html(V, u) {
    const ppl = u.ppl(i => `${V.all ? `<span class="mini">칩 ${V.all[i]}개</span>` : ''}${u.row(V.C[i].map(r => u.c(r[0], { k: 'sm', c: 'b', u: r.length > 1 ? '~' + r.at(-1) : '' })))}`);
    if (V.over) return ppl;
    return u.turn() + u.two(`<div class="card surf" style="text-align:center">${u.c(V.card, { k: 'big', c: 'r' })}<p style="margin-top:8px">쌓인 칩 <b>${V.pot}개</b> · 남은 카드 ${V.left}장</p></div>${V.mine ? `<p>내 칩 <b>${V.chip}개</b></p><div class="act">${u.btn('노땡스! 칩 1개 내기', { do: 'no' }, { k: '', dis: !V.chip })}${u.btn(`가져가기`, { do: 'take' })}</div>` : u.local ? '' : `<p>내 칩 <b>${V.chip}개</b></p>`}`, ppl);
  },
});
}
