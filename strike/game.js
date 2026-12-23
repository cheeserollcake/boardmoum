/* 스트라이크: 경기장에 주사위를 던져 같은 눈을 만들기 */
{
const face = () => 1 + K.R(6), CNT = { 2: 9, 3: 8, 4: 7, 5: 6 };           // 1은 X
function begin(G, i) {
  const L = G.D.flatMap((d, j) => d.n ? [j] : []); if (L.length <= 1) return K.win(G, L.length ? `${K.nm(G, L[0])} 님 승리!` : '무승부!');
  G.t = i; G.threw = 0; if (!G.A.length) K.say(G, `경기장이 비어서 ${K.nm(G, i)} 님은 주사위를 모두 던져야 해요!`); G.all = !G.A.length;
}
function toss(G, i, n) {
  const d = G.D[i]; d.n -= n; G.threw += n; let x = 0;
  for (let k = 0; k < n; k++) { if (G.A.length && K.R(3) === 0) { const j = K.R(G.A.length); G.A[j] = face(); if (G.A[j] === 1) { G.A.splice(j, 1); x++; } } const v = face(); if (v === 1) x++; else G.A.push(v); }
  G.lastV = G.A.slice(-n); if (x) K.say(G, `X가 나와 주사위 ${x}개가 사라졌어요.`);
  const hit = [2, 3, 4, 5, 6].filter(v => G.A.filter(y => y === v).length >= 2), got = G.A.filter(v => hit.includes(v)).length;
  if (got) { G.A = G.A.filter(v => !hit.includes(v)); d.n += got; K.say(G, `${K.nm(G, i)} 님이 ${hit.join(', ')} 눈을 맞혀 주사위 ${got}개를 가져갔어요!`); }
  if (got || !d.n || G.all) { const t = K.next(G, i, j => G.D[j].n); if (!d.n) K.say(G, `${K.nm(G, i)} 님은 주사위가 없어 탈락이에요.`); begin(G, t < 0 ? i : t); }
}
kit({
  key: 'strike', title: '스트라이크', min: 2, max: 5, open: true,
  rules: ['모두 주사위를 똑같이 나눠 가져요. 경기장 가운데에 주사위 하나를 두고 시작해요.', '차례가 되면 주사위를 하나 던져요. 경기장에 같은 눈이 있으면 같은 눈의 주사위를 모두 가져오고 차례가 끝나요.', '같은 눈이 없으면 하나 더 던지거나 멈출 수 있어요.', 'X가 나온 주사위는 게임에서 사라져요. 던진 주사위가 다른 주사위를 건드려 눈이 바뀌기도 해요.', '차례가 됐는데 경기장이 비어 있으면 가진 주사위를 모두 한꺼번에 던져야 해요.', '주사위가 없으면 탈락이에요. 끝까지 주사위가 남은 사람이 이겨요.'],
  setup(G) { G.D.forEach(d => d.n = CNT[G.N]); G.A = [2 + K.R(5)]; G.stage = 'play'; begin(G, 0); },
  todo: G => [G.t], moves: G => G.all ? [{ do: 'all' }] : [{ do: 'throw' }, ...(G.threw ? [{ do: 'stop' }] : [])],
  act(G, i, a) {
    if (a.do === 'all' && G.all) { toss(G, i, G.D[i].n); return true; } if (a.do === 'throw' && !G.all) { toss(G, i, 1); return true; }
    if (a.do === 'stop' && G.threw && !G.all) { begin(G, K.next(G, i, j => G.D[j].n)); return true; }
  },
  view: G => ({ A: G.A, L: G.D.map(d => d.n), all: G.all, threw: G.threw }),
  html: (V, u) => (V.over ? '' : u.turn(V.threw ? '같은 눈이 없었어요. 더 던질까요?' : '')) + `<div class="arena">${V.A.length ? V.A.map(d => u.die(d)).join('') : '<p>경기장이 비었어요</p>'}</div>` + (V.mine ? `<div class="act">${V.all ? u.btn(`${V.L[V.me]}개 모두 던지기!`, { do: 'all' }) : u.btn('하나 던지기', { do: 'throw' }) + (V.threw ? u.btn('멈추기', { do: 'stop' }, { k: '' }) : '')}</div>` : '') + u.ppl(i => `<span>${V.L[i] ? `주사위 ${V.L[i]}개` : '탈락'}</span>`),
});
}
