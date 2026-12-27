/* 플립7: 같은 숫자가 나오기 전에 멈추기 */
{
const deck = () => shuffle([0, ...K.range(1, 12).flatMap(n => Array(n).fill(n)), '+2', '+4', '+6', '+8', '+10', 'x2', ...['ice', 'three', 'heart'].flatMap(x => [x, x, x])]);
const NAME = { ice: '얼음', three: '세 장 더', heart: '한 번 더' };
const draw = G => { if (!G.deck.length) { G.deck = shuffle(G.pile); G.pile = []; } return G.deck.pop(); };
const live = G => G.D.map((d, i) => i).filter(i => G.D[i].on);
const worth = d => d.bust ? 0 : K.sum(d.c) * (d.m.includes('x2') ? 2 : 1) + K.sum(d.m.filter(x => x !== 'x2').map(Number)) + (d.c.length >= 7 ? 15 : 0);
function take(G, i) {
  const d = G.D[i], x = draw(G), nm = K.nm(G, i); G.lastC = x;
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
const round = G => { G.D.forEach(d => Object.assign(d, { c: [], m: [], a: [], heart: false, on: true, bust: false, got: 0 })); G.q = []; G.force = null; G.seven = -1; G.lastC = null; G.deal = 0; G.first = (G.rd - 1) % G.N; G.cur = (G.first + G.N - 1) % G.N; flow(G); };
/* 카드 그림: 숫자마다 다른 색의 옛날 놀이공원 느낌 */
const HC = ['#8a8f9c', '#a9793f', '#6f9a3c', '#d2546b', '#2f9aa0', '#4d8f45', '#8a4fa8', '#c2445f', '#3f86c6', '#d98a1f', '#c23a34', '#3157a8', '#5f5a55'], KO = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'];
const ACT = { ice: ['#4aa6dd', '얼음', '<path d="M30 6v48M9 18l42 24M9 42l42-24M30 14l-6-6M30 14l6-6M30 46l-6 6M30 46l6 6" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>'], three: ['#e8b41f', '세 장 더', '<g fill="#fff" stroke="#8a6200" stroke-width="2"><rect x="8" y="14" width="22" height="32" rx="4" transform="rotate(-14 19 30)"/><rect x="19" y="12" width="22" height="32" rx="4"/><rect x="31" y="14" width="22" height="32" rx="4" transform="rotate(14 42 30)"/></g>'], heart: ['#e0506a', '한 번 더', '<path d="M30 52C4 34 6 12 20 12q8 0 10 8q2-8 10-8c14 0 16 22-10 40z" fill="#fff"/>'] };
const face = (x, o = {}) => typeof x === 'number' ? `<span class="f7-c ${o.bad ? 'bad' : ''}" style="--h:${HC[x]}" role="img" aria-label="${x}"><i>${x}</i><small>${KO[x]}</small></span>` : ACT[x] ? `<span class="f7-c act" style="--h:${ACT[x][0]}" role="img" aria-label="${ACT[x][1]} 카드"><svg viewBox="0 0 60 60" aria-hidden="true">${ACT[x][2]}</svg><small>${ACT[x][1]}</small></span>` : `<span class="f7-c mod" style="--h:#e07b1c" role="img" aria-label="${x} 카드"><i>${x.replace('x', '×')}</i><small>점수</small></span>`;
document.body.classList.add('b-flip7');
kit({
  lib: { worth, live, deck },
  key: 'flip7', ring: true, title: '플립7', min: 3, max: 10, open: true,
  rules: ['숫자 카드는 12가 12장, 11이 11장 … 1이 1장, 0이 1장 있어요. 큰 숫자일수록 또 나오기 쉬워요.', '가운데에는 뒤집어 놓은 더미만 있어요. 차례가 되면 더미 맨 위에서 한 장을 받아 내 앞에 놓거나, 멈춰요. 멈추면 내 앞의 숫자를 모두 더한 만큼 점수를 얻어요.', '이미 가진 숫자가 또 나오면 터져서 이번 라운드는 0점이에요.', '서로 다른 숫자 7장을 모으면 15점을 더 얻고 라운드가 바로 끝나요.', "'얼음'은 고른 사람을 그 자리에서 멈추게 해요. '세 장 더'는 고른 사람이 더미에서 세 장을 연달아 받아요. 받는 도중에 같은 숫자가 나오면 바로 터져요. '한 번 더'는 터질 때 한 번 살려 줘요.", '+ 카드는 점수를 더하고, x2 카드는 숫자의 합을 두 배로 만들어요.', '라운드가 끝났을 때 목표 점수를 넘은 사람 중 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[100, '100점'], [150, '150점'], [200, '200점']], def: 200 }],
  setup(G) { G.deck = deck(); G.pile = []; G.D.forEach(d => d.pts = 0); round(G); },
  next(G) { if (G.last) return K.finish(G, G.D.map(d => d.pts)); G.rd++; round(G); },
  todo: G => [G.t], moves: G => G.stage === 'aim' ? G.q[0].can.map(j => ({ do: 'aim', j })) : [{ do: 'hit' }, { do: 'stay' }],
  act(G, i, a) {
    if (G.stage === 'aim' && a.do === 'aim' && G.q[0].can.includes(a.j)) {
      const q = G.q.shift(), d = G.D[a.j]; K.say(G, `${K.nm(G, i)} 님이 ${K.nm(G, a.j)} 님에게 '${NAME[q.x]}'!`);
      if (q.x === 'heart') d.heart = true; else { d.a.push(q.x); G.pile.push(q.x); if (q.x === 'ice') d.on = false; else { G.q.forEach(x => x.old = true); G.force = { i: a.j, left: 3 }; } } flow(G); return true;
    }
    if (G.stage !== 'play') return false; G.cur = i;
    if (a.do === 'hit') { take(G, i); flow(G); return true; }
    if (a.do === 'stay') { G.D[i].on = false; K.say(G, `${K.nm(G, i)} 님이 ${worth(G.D[i])}점에서 멈췄어요.`); flow(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: G => ({ D: G.D.map(d => ({ c: d.c, m: d.m, a: d.a || [], h: d.heart, on: d.on, b: d.bust, w: worth(d), pts: d.pts })), left: G.deck.length, lastC: G.lastC, goal: G.cfg.goal, seven: G.seven, q: G.stage === 'aim' ? G.q[0] : null, go: G.last ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const st = V.stage, end = st === 'end' || V.over, top = Math.max(...V.D.map(d => d.pts)), Q = V.q;
    const row = (d, me) => { const L = d.c.map((x, j) => face(x, { bad: d.b && j === d.c.length - 1 })); return `<div class="f7-r ${me ? 'me' : ''}">${me ? K.times(7, k => L[k] ? L[k] : `<span class="f7-e">${k + 1}</span>`).join('') + L.slice(7).join('') : L.join('') || '<span class="mini">아직 카드가 없어요</span>'}</div>${d.m.length || d.h || d.a.length ? `<div class="f7-r x">${d.m.map(x => face(x)).join('')}${d.a.map(x => face(x)).join('')}${d.h ? face('heart') : ''}</div>` : ''}`; };
    const seat = (i, me) => { const d = V.D[i], aim = Q && V.mine && Q.can.includes(i); return [`<em>${d.pts}점</em><small>${d.b ? '터졌어요!' : d.on ? end ? `+${d.w}` : `지금 ${d.w}` : d.b ? '' : `+${d.w} ${end ? '' : '멈춤'}`}</small>`, row(d, me) + (aim ? u.btn(i === V.me && !u.local ? '나에게 쓰기' : `${u.nm(i)} 님에게 쓰기`, { do: 'aim', j: i }, { k: 'go f7-aim' }) : ''), (d.b ? 'bust' : d.on || end ? '' : 'dim') + (d.c.length === 7 && !d.b ? ' seven' : '')]; };
    const last = Q ? `<div class="f7-new" data-n="${V.n}">${face(Q.x)}</div>` : '';   // 가운데에는 더미만. 뽑은 카드는 바로 그 사람 앞에 놓임
    const mid = `<div class="f7-m">${u.pile(V.left, '<span class="f7-c back"><i>7</i></span>', { per: 8 })}${last}<div class="f7-goal"><b>${V.goal}</b><small>점 먼저</small></div></div>` + (V.over ? '' : end ? u.msg(V.seven >= 0 ? `${u.nm(V.seven)} 님, 플립 7! +15점` : `${V.rd}라운드 끝`) : Q ? u.msg(V.mine ? `'${NAME[Q.x]}'{을} 누구에게 쓸까요?` : `${u.nm(V.t)} 님이 '${NAME[Q.x]}' 쓸 사람을 골라요`) : u.msg(u.mineT(), V.mine ? '더미에서 한 장 더 받거나, 멈추고 점수를 지켜요.' : ''));
    const me = V.D[u.local ? V.t : V.me], act = st === 'play' && V.mine ? `<div class="act">${u.btn('더미에서 한 장 더!', { do: 'hit' })}${u.btn(`멈추고 ${me.w}점 받기`, { do: 'stay' }, { k: '', dis: !me.c.length && !me.m.length })}</div>` : '';
    return u.table({ k: 'f7', seat, mid, act, now: end ? [] : [V.t] });
  },
});
}
