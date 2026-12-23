/* 플립7: 같은 숫자가 나오기 전에 멈추기 */
{
const deck = () => shuffle([0, ...K.range(1, 12).flatMap(n => Array(n).fill(n)), '+2', '+4', '+6', '+8', '+10', 'x2', ...['ice', 'three', 'heart'].flatMap(x => [x, x, x])]);
const NAME = { ice: '얼음', three: '세 장 더', heart: '한 번 더' };
const draw = G => { if (!G.deck.length) { G.deck = shuffle(G.pile); G.pile = []; } return G.deck.pop(); };
const live = G => G.D.map((d, i) => i).filter(i => G.D[i].on);
const worth = d => d.bust ? 0 : K.sum(d.c) * (d.m.includes('x2') ? 2 : 1) + K.sum(d.m.filter(x => x !== 'x2').map(Number)) + (d.c.length >= 7 ? 15 : 0);
function take(G, i) {
  const d = G.D[i], x = draw(G), nm = K.nm(G, i);
  if (typeof x === 'number') {
    if (d.c.includes(x)) { if (d.heart) { d.heart = false; G.pile.push(x, 'heart'); K.say(G, `${nm} 님은 ${x}{이} 또 나왔지만 '한 번 더'로 살았어요.`); } else { d.c.push(x); d.bust = true; d.on = false; K.say(G, `${nm} 님, ${x}{이} 또 나와서 터졌어요!`); } }
    else { d.c.push(x); if (d.c.length === 7) { G.seven = i; K.say(G, `${nm} 님이 서로 다른 숫자 7장을 모았어요! +15점`); } }
  } else if (/^[+x]/.test(x)) d.m.push(x);
  else { K.say(G, `${nm} 님이 '${NAME[x]}' 카드를 뽑았어요.`); if (x === 'heart' && !d.heart) d.heart = true; else G.q.push({ by: i, x }); }
}
function flow(G) {                                        // 할 사람이 정해질 때까지 나아감
  for (let k = 0; k < 400; k++) {
    if (G.seven >= 0 || !live(G).length) { G.D.forEach(d => { d.got = worth(d); d.pts += d.got; G.pile.push(...d.c, ...d.m, ...(d.heart ? ['heart'] : [])); }); G.pile.push(...G.q.map(q => q.x)); G.q = []; const top = Math.max(...G.D.map(d => d.pts)); G.stage = 'end'; G.last = top >= G.cfg.goal && G.D.filter(d => d.pts === top).length === 1; return; }
    if (G.force) { const f = G.force; if (!G.D[f.i].on || !f.left) { if (!G.D[f.i].on) G.q = G.q.filter(q => q.by !== f.i || q.old); G.force = null; continue; } f.left--; take(G, f.i); continue; }
    if (G.q.length) { const q = G.q[0]; q.can = live(G).filter(j => q.x !== 'heart' || !G.D[j].heart); if (!q.can.length) { G.pile.push(q.x); G.q.shift(); continue; } G.stage = 'aim'; G.t = q.by; return; }
    if (G.deal < G.N) { const i = (G.first + G.deal++) % G.N; if (G.D[i].on) take(G, i); continue; }
    G.stage = 'play'; G.t = K.next(G, G.cur, j => G.D[j].on); return;
  }
}
const round = G => { G.D.forEach(d => Object.assign(d, { c: [], m: [], heart: false, on: true, bust: false, got: 0 })); G.q = []; G.force = null; G.seven = -1; G.deal = 0; G.first = (G.rd - 1) % G.N; G.cur = (G.first + G.N - 1) % G.N; flow(G); };
kit({
  lib: { worth, live, deck },
  key: 'flip7', title: '플립7', min: 3, max: 10, open: true,
  rules: ['숫자 카드는 12가 12장, 11이 11장 … 1이 1장, 0이 1장 있어요. 큰 숫자일수록 또 나오기 쉬워요.', '차례가 되면 한 장 더 받거나 멈춰요. 멈추면 숫자를 모두 더한 만큼 점수를 얻어요.', '이미 가진 숫자가 또 나오면 터져서 이번 라운드는 0점이에요.', '서로 다른 숫자 7장을 모으면 15점을 더 얻고 라운드가 바로 끝나요.', "'얼음'은 고른 사람을 그 자리에서 멈추게 해요. '세 장 더'는 고른 사람이 세 장을 연달아 받아요. '한 번 더'는 터질 때 한 번 살려 줘요.", '+ 카드는 점수를 더하고, x2 카드는 숫자의 합을 두 배로 만들어요.', '라운드가 끝났을 때 목표 점수를 넘은 사람 중 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[100, '100점'], [150, '150점'], [200, '200점']], def: 200 }],
  setup(G) { G.deck = deck(); G.pile = []; G.D.forEach(d => d.pts = 0); round(G); },
  next(G) { if (G.last) return K.finish(G, G.D.map(d => d.pts)); G.rd++; round(G); },
  todo: G => [G.t], moves: G => G.stage === 'aim' ? G.q[0].can.map(j => ({ do: 'aim', j })) : [{ do: 'hit' }, { do: 'stay' }],
  act(G, i, a) {
    if (G.stage === 'aim' && a.do === 'aim' && G.q[0].can.includes(a.j)) {
      const q = G.q.shift(), d = G.D[a.j]; K.say(G, `${K.nm(G, i)} 님이 ${K.nm(G, a.j)} 님에게 '${NAME[q.x]}'!`);
      if (q.x === 'heart') d.heart = true; else { G.pile.push(q.x); if (q.x === 'ice') d.on = false; else { G.q.forEach(x => x.old = true); G.force = { i: a.j, left: 3 }; } } flow(G); return true;
    }
    if (G.stage !== 'play') return false; G.cur = i;
    if (a.do === 'hit') { take(G, i); flow(G); return true; }
    if (a.do === 'stay') { G.D[i].on = false; K.say(G, `${K.nm(G, i)} 님이 ${worth(G.D[i])}점에서 멈췄어요.`); flow(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: G => ({ D: G.D.map(d => ({ c: d.c, m: d.m, h: d.heart, on: d.on, b: d.bust, w: worth(d) })), q: G.stage === 'aim' ? G.q[0] : null, go: G.last ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const hand = (d, k) => u.row([...d.c.map((x, j) => u.c(x, { k, c: d.b && j === d.c.length - 1 ? 'r' : 'b' })), ...d.m.map(x => u.c(x, { k, c: 'g' })), ...(d.h ? [u.c('♥', { k, c: 'r' })] : [])]);
    const now = V.stage === 'play' || V.stage === 'aim', me = V.D[V.me], ppl = u.ppl(i => `<span>${V.D[i].b ? '터짐' : V.D[i].w + '점' + (V.D[i].on ? '' : ' 멈춤')}</span>${hand(V.D[i], 'sm')}`, now ? [V.t] : []);
    if (!now) return (V.over ? '' : `<h2>${V.rd}라운드 끝</h2>`) + ppl;
    let x = u.turn();
    if (V.q) x = V.mine ? `<h2>'${NAME[V.q.x]}'{을} 누구에게 줄까요?</h2><div class="act">${V.q.can.map(j => u.btn(u.who(j), { do: 'aim', j }, { k: 'sub' })).join('')}</div>` : `<h2>${u.nm(V.t)} 님이 '${NAME[V.q.x]}' 줄 사람을 골라요</h2>`;
    else if (V.mine) x += hand(me, '') + `<p>지금 멈추면 <b>${me.w}점</b></p><div class="act">${u.btn('한 장 더!', { do: 'hit' })}${u.btn('멈추기', { do: 'stay' }, { k: '', dis: !me.c.length && !me.m.length })}</div>`;
    return x + ppl;
  },
});
}
