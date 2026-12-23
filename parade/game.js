/* 퍼레이드: 행렬에 카드를 붙이고 되도록 적게 가져오기 */
{
const C = ['r', 'b', 'g', 'y', 'p', 'k'], NAME = ['빨강', '파랑', '초록', '노랑', '보라', '검정'];
const col = x => x % 6, num = x => Math.floor(x / 6), cd = (u, x, o = {}) => u.c(num(x), { c: C[col(x)], u: NAME[col(x)], ...o });
const taken = (L, x) => { const n = num(x), m = L.length - n; return L.filter((y, k) => k < m && (col(y) === col(x) || num(y) <= n)); };
const cnt = (d, c) => d.got.filter(x => col(x) === c).length;
const sort = a => a.sort((x, y) => col(x) - col(y) || x - y);
function score(G) {
  G.D.forEach((d, i) => { d.flip = K.range(0, 5).filter(c => { const n = cnt(d, c), o = Math.max(...G.D.map((e, j) => j === i ? 0 : cnt(e, c))); return n && (G.N === 2 ? n >= o + 2 : n >= o); }); d.pts = K.sum(d.got.map(x => d.flip.includes(col(x)) ? 1 : num(x))); });
  K.finish(G, G.D.map(d => d.pts), { low: true, tie: G.D.map(d => -d.got.length) });
}
kit({
  lib: { taken, col, num },
  key: 'parade', title: '퍼레이드', min: 2, max: 6,
  rules: ['6가지 색, 0부터 10까지의 카드예요. 숫자는 벌점이에요.', '차례가 되면 손에서 한 장을 행렬 맨 뒤에 붙여요.', '낸 카드의 숫자만큼, 그 바로 앞의 카드들은 안전해요. (3을 내면 바로 앞 3장은 안전)', '안전하지 않은 카드 중에서 색이 같거나, 숫자가 낸 카드와 같거나 작은 카드는 모두 내가 가져와요.', '누군가 6가지 색을 모두 모으거나 카드 더미가 떨어지면, 모두 한 번씩 더 내고 끝나요. 그다음 남은 4장 중 2장을 골라 내 벌점에 더해요.', '색마다 가장 많이 가진 사람은 그 색 카드를 한 장에 1점으로만 계산해요. (둘이 할 때는 2장 이상 더 많아야 해요.) 벌점이 가장 적은 사람이 이겨요.'],
  setup(G) { G.deck = shuffle(K.range(0, 65)); G.D.forEach(d => { d.h = sort(G.deck.splice(0, 5)); d.got = []; }); G.L = G.deck.splice(0, 6); G.last = -1; G.stage = 'play'; },
  todo: G => G.stage === 'pick' ? G.D.flatMap((d, i) => d.h.length > 2 ? [i] : []) : [G.t],
  moves: (G, i) => G.stage === 'pick' ? [{ do: 'pick', x: shuffle(G.D[i].h).slice(0, 2) }] : G.D[i].h.map(x => ({ do: 'play', x })),
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'pick') { if (a.do !== 'pick' || a.x?.length !== 2 || a.x[0] === a.x[1] || !a.x.every(x => d.h.includes(x))) return false; d.got.push(...a.x); sort(d.got); d.h = []; if (!this.todo(G).length) score(G); return true; }
    if (a.do !== 'play' || !d.h.includes(a.x)) return false; const t = taken(G.L, a.x); d.h.splice(d.h.indexOf(a.x), 1); G.L = G.L.filter(x => !t.includes(x)); G.L.push(a.x); d.got.push(...t); sort(d.got);
    K.say(G, `${K.nm(G, i)} 님이 ${NAME[col(a.x)]} ${num(a.x)}{을} 내고 ${t.length ? `${t.length}장을 가져갔어요.` : '한 장도 안 가져갔어요!'}`);
    if (G.last < 0) { if (G.deck.length) d.h.push(G.deck.pop()); sort(d.h); if (!G.deck.length || new Set(d.got.map(col)).size === 6) { G.last = i; K.say(G, '이제 모두 한 번씩만 더 해요!'); } }
    else if (i === G.last) { G.stage = 'pick'; return true; }
    G.t = (i + 1) % G.N; return true;
  },
  view: (G, i) => ({ L: G.L, h: G.D[i].h, T: G.t === i && G.stage === 'play' ? Object.fromEntries(G.D[i].h.map(x => [x, taken(G.L, x)])) : {}, D: G.D.map(d => d.got), F: G.D.map(d => d.flip || []), left: G.deck.length, last: G.last >= 0, sim: G.stage === 'pick' }),
  html(V, u) {
    const m = u.m, ppl = u.ppl(i => `<span class="mini">${V.D[i].length}장</span>${u.row(V.D[i].map(x => cd(u, x, { k: 'sm', u: V.F[i].includes(col(x)) ? '1점' : '' })))}`, V.stage === 'play' ? [V.t] : []);
    if (V.over) return ppl;
    if (V.stage === 'pick') { const p = m.x || []; return (V.h.length > 2 ? `<h2>벌점에 더할 2장을 골라요</h2>${u.row(V.h.map(x => cd(u, x, { t: ['x', x, 2], on: p.includes(x) })))}${u.btn('정하기', { do: 'pick', x: p }, { k: 'go wide', dis: p.length !== 2 })}` : '<h2>모두 고르면 점수를 계산해요</h2>') + ppl; }
    const t = V.T[m.c] || [], n = m.c == null ? -1 : num(m.c), safe = V.L.length - n;
    return u.turn(V.last ? '마지막 바퀴예요!' : `남은 카드 ${V.left}장`) + u.box('행렬 (왼쪽이 맨 앞, 오른쪽이 맨 뒤)', u.row(V.L.map((x, k) => cd(u, x, { on: t.includes(x), k: n >= 0 && !t.includes(x) ? 'dim' : '' })))) + `<p>${n >= 0 ? (t.length ? `이 카드를 내면 표시된 <b>${t.length}장</b>을 가져와요.` : '이 카드를 내면 한 장도 안 가져와요!') : V.mine ? '낼 카드를 골라요. 무엇을 가져올지 미리 보여 줘요.' : ''}</p>` + u.row(V.h.map(x => cd(u, x, { s: V.mine ? { c: x } : null, on: m.c === x })), 'mid') + (V.mine ? u.btn('내기', { do: 'play', x: m.c }, { k: 'go wide', dis: m.c == null }) : '') + ppl;
  },
});
}
