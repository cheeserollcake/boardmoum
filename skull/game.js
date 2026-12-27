/* 스컬: 꽃만 뒤집기. 해골을 숨기고 속이기 */
{
const alive = (G, i) => G.D[i].h.length > 0, total = G => K.sum(G.D.map(d => d.pile.length));
function fresh(G, first) {
  G.D.forEach(d => { d.pile = []; d.up = 0; d.pass = false; }); const L = G.D.flatMap((d, i) => d.h.length ? [i] : []); if (L.length === 1) return K.win(G, `${K.nm(G, L[0])} 님 승리!`);
  G.t = alive(G, first) ? first : K.next(G, first, j => alive(G, j)); G.start = G.t; G.bid = 0; G.by = -1; G.stage = 'first'; G.rd++;
}
const left = d => { const h = [...d.h]; d.pile.forEach(x => h.splice(h.indexOf(x), 1)); return h; };
function open(G, j) {
  const d = G.D[j], x = d.pile[d.pile.length - 1 - d.up++], me = G.D[G.by]; G.need--;
  if (x) {
    K.say(G, `해골이다! ${j === G.by ? '자기' : K.nm(G, j) + ' 님의'} 해골을 뒤집었어요.`);
    if (j === G.by) { G.stage = 'lose'; G.t = G.by; } else { me.h.splice(K.R(me.h.length), 1); K.say(G, `${K.nm(G, G.by)} 님이 카드 한 장을 잃었어요.`); G.nextT = G.by; G.stage = 'end'; } return;
  }
  if (!G.need) { me.win++; K.say(G, `${K.nm(G, G.by)} 님이 꽃 ${G.bid}송이를 모두 찾았어요!`); if (me.win >= 2) K.win(G, `${K.nm(G, G.by)} 님 승리!`); else { G.nextT = G.by; G.stage = 'end'; } }
}
const raise = (G, i, n) => { G.bid = n; G.by = i; if (n >= total(G)) return reveal(G); G.t = K.next(G, i, j => alive(G, j) && !G.D[j].pass); };
const reveal = G => { G.stage = 'open'; G.t = G.by; G.need = G.bid; const d = G.D[G.by]; while (G.stage === 'open' && G.need && d.up < d.pile.length) open(G, G.by); };
/* 둥근 카드 그림: 사람마다 색과 무늬가 다름. 꽃 석 장과 해골 한 장 */
const MAT = [['#c9364a', '#7d2030'], ['#2f86b8', '#1c4f70'], ['#3f9a58', '#255d36'], ['#d99a22', '#875b0d'], ['#8a55b5', '#53306f'], ['#d8648f', '#8a3757']];
const edge = i => K.times(12, k => `<circle cx="50" cy="8" r="2.200" fill="#f6e7c4" transform="rotate(${k * 30} 50 50)"/>`).join(''), base = i => `<circle cx="50" cy="50" r="49" fill="#1b1512"/><circle cx="50" cy="50" r="46" fill="${MAT[i % 6][0]}"/><circle cx="50" cy="50" r="37" fill="#f6e7c4"/>${edge(i)}`;
const back = i => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#1b1512"/><circle cx="50" cy="50" r="46" fill="${MAT[i % 6][1]}"/>${K.times(8, k => `<path d="M50 50Q38 26 50 12Q62 26 50 50Z" fill="${k % 2 ? MAT[i % 6][0] : '#f6e7c4'}" opacity=".85" transform="rotate(${k * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="8" fill="#1b1512"/></svg>`;
const flower = i => `<svg viewBox="0 0 100 100" aria-hidden="true">${base(i)}<path d="M50 58q-3 14-1 24M49 74q-12-8-17 0q9 6 17 0M50 70q11-9 17-1q-8 7-17 1" fill="#3f8a4a" stroke="#2c6334" stroke-width="1.500"/>${K.times(6, k => `<ellipse cx="50" cy="29" rx="9.500" ry="13" fill="${MAT[i % 6][0]}" stroke="#1b1512" stroke-width="1.500" transform="rotate(${k * 60} 50 43)"/>`).join('')}<circle cx="50" cy="43" r="8" fill="#ffd43b" stroke="#1b1512" stroke-width="1.500"/></svg>`;
const skullp = i => `<svg viewBox="0 0 100 100" aria-hidden="true">${base(i)}<circle cx="50" cy="50" r="37" fill="#241b18"/><path d="M50 20c-19 0-28 13-27 27c0 9 6 12 10 15v13q17 8 34 0V62c4-3 10-6 10-15c1-14-8-27-27-27z" fill="#fff6e2"/><path d="M36 41q8-5 10 4q-2 10-10 7q-7-4 0-11zM64 41q-8-5-10 4q2 10 10 7q7-4 0-11z" fill="${MAT[i % 6][0]}"/><path d="M50 54l-4 8h8z" fill="#241b18"/><path d="M41 68v9M47 69v10M53 69v10M59 68v9" stroke="#241b18" stroke-width="2.200"/><path d="M44 28q6-5 12 0" stroke="${MAT[i % 6][0]}" stroke-width="2.500" fill="none"/></svg>`;
const disc = (x, i, a) => `<${a ? 'button' : 'span'} class="sk-d" ${a ? `data-a="${K.J(a)}"` : 'role="img"'} aria-label="${x ? '해골' : '꽃'}">${x ? skullp(i) : flower(i)}</${a ? 'button' : 'span'}>`;
document.body.classList.add('b-skull');
kit({
  lib: { left, total },
  key: 'skull', ring: true, title: '스컬', min: 3, max: 6,
  rules: ['모두 꽃 3장과 해골 1장을 가져요. 먼저 한 장씩 뒤집어서 내려놓아요.', '차례가 되면 한 장을 더 올리거나, "꽃를 몇 장 찾을 수 있다"고 도전해요.', '누가 도전하면 다음 사람부터는 더 큰 수를 부르거나 포기해요.', '가장 큰 수를 부른 사람이 그만큼 카드를 뒤집어요. 내 카드를 모두 먼저 뒤집고, 모자라면 다른 사람 카드를 위에서부터 골라요.', '꽃만 나오면 성공! 두 번 성공하면 이겨요.', '해골이 나오면 카드 한 장을 잃어요. 카드가 하나도 없으면 탈락이고, 마지막까지 남아도 이겨요.'],
  setup(G) { G.D.forEach(d => { d.h = [0, 0, 0, 1]; d.win = 0; }); G.rd = 0; fresh(G, 0); },
  next(G) { fresh(G, G.nextT); },
  todo: G => G.stage === 'first' ? G.D.flatMap((d, i) => d.h.length && !d.pile.length ? [i] : []) : [G.t],
  moves(G, i) {
    const h = left(G.D[i]);
    if (G.stage === 'first') return h.map(x => ({ do: 'put', x })); if (G.stage === 'play') return [...h.map(x => ({ do: 'put', x })), { do: 'bid', n: 1 + K.R(total(G)) }];
    if (G.stage === 'bid') return [{ do: 'pass' }, { do: 'pass' }, { do: 'bid', n: G.bid + 1 }]; if (G.stage === 'lose') return G.D[i].h.map(x => ({ do: 'lose', x }));
    return G.D.flatMap((d, j) => d.up < d.pile.length ? [{ do: 'open', j }] : []);
  },
  act(G, i, a) {
    const d = G.D[i];
    if (a.do === 'put' && (G.stage === 'first' || G.stage === 'play')) { if (!left(d).includes(a.x)) return false; d.pile.push(a.x); if (G.stage === 'first') { if (G.D.every(x => !x.h.length || x.pile.length)) G.stage = 'play'; } else G.t = K.next(G, i, j => alive(G, j)); return true; }
    if (a.do === 'bid' && (G.stage === 'play' || G.stage === 'bid') && a.n > G.bid && a.n <= total(G)) { G.stage = 'bid'; K.say(G, `${K.nm(G, i)} 님: 꽃 ${a.n}송이!`); raise(G, i, a.n); return true; }
    if (a.do === 'pass' && G.stage === 'bid') { d.pass = true; const n = K.next(G, i, j => alive(G, j) && !G.D[j].pass); if (n === G.by) reveal(G); else G.t = n; return true; }
    if (a.do === 'open' && G.stage === 'open' && a.j !== i && G.D[a.j]?.up < G.D[a.j]?.pile.length) { open(G, a.j); return true; }
    if (a.do === 'lose' && G.stage === 'lose' && d.h.includes(a.x)) { d.h.splice(d.h.indexOf(a.x), 1); G.nextT = i; G.stage = 'end'; return true; }
  },
  score: G => ({ label: '성공 2번이면 승리', each: G.players.map((p, i) => [p.name, G.D[i].win]) }),
  view: (G, i) => ({ h: left(G.D[i]), own: G.D[i].h, pile: G.D[i].pile, wins: G.D.map(d => d.win), bid: G.bid, by: G.by, need: G.need, tot: total(G), D: G.D.map(d => ({ n: d.pile.length, up: d.pile.slice(d.pile.length - d.up).reverse(), all: d.h.length, p: d.pass })), sim: G.stage === 'first' }),
  html(V, u) {
    const st = V.stage, open = st === 'open' && V.mine, P = i => MAT[i % MAT.length];
    const seat = (i, me) => { const d = V.D[i], hid = d.n - d.up.length, L = K.times(hid, k => { const top = k === hid - 1, b = open && top && i !== V.me; return `<${b ? 'button' : 'span'} class="sk-d ${b ? 'pick' : ''}" style="--k:${k}" ${b ? `data-a="${K.J({ do: 'open', j: i })}" aria-label="${u.nm(i)} 님의 맨 위 카드 뒤집기"` : ''}>${back(i)}</${b ? 'button' : 'span'}>`; }).join('');
      return [`<small>${d.all ? `카드 ${d.all}장${d.p ? ' · 포기' : ''}` : '탈락'}</small>`, `<div class="sk-row"><div class="sk-mat ${V.wins[i] ? 'win' : ''}" style="--m:${P(i)[1]}"><div class="sk-pile" style="--n:${hid}">${L}</div></div>${d.up.length ? `<div class="sk-up">${d.up.map(x => disc(x, i)).join('')}</div>` : ''}${me && V.pile.length && !V.over && st !== 'open' ? `<small>아래부터 ${V.pile.map(x => x ? '해골' : '꽃').join(', ')}</small>` : ''}</div>`, d.all ? d.p ? 'dim' : '' : 'dim']; };
    let mid = '', act = ''; const hand = f => `<div class="sk-h">${f.map(([x, a]) => disc(x, V.me, a)).join('')}</div>`, bid = V.bid ? `<div class="sk-bid">${V.bid}송이</div>` : '', nums = lo => u.row(K.range(lo, V.tot).map(n => u.sel(n, 0, false, { a: { do: 'bid', n } })), 'mid');
    if (V.over) mid = '';
    else if (st === 'first') { const w = V.pile.length || !V.own.length; mid = u.msg(w ? V.own.length ? '내려놓았어요' : '탈락했어요' : '첫 카드를 내려놓아요', w ? '모두 놓으면 시작해요.' : '꽃이나 해골 중 하나를 뒤집어서 매트에 놓아요.'); if (!w) act = hand(V.h.map(c => [c, { do: 'put', x: c }])); }
    else if (st === 'play') { mid = u.msg(u.mineT(), `탁자에 카드가 ${V.tot}장 놓여 있어요.`); if (V.mine) act = (V.h.length ? `<p><b>한 장 더 올리거나</b></p>${hand(V.h.map(c => [c, { do: 'put', x: c }]))}` : '<p>더 올릴 카드가 없어요.</p>') + `<p><b>꽃을 몇 송이 뒤집을지 도전해요</b></p>${nums(1)}`; }
    else if (st === 'bid') { mid = bid + u.msg(`${u.nm(V.by)} 님의 도전`, V.mine ? '더 큰 수를 부르거나 포기해요.' : `${u.nm(V.t)} 님이 생각하고 있어요.`); if (V.mine) act = nums(V.bid + 1) + u.btn('포기', { do: 'pass' }, { k: 'sub wide' }); }
    else if (st === 'open') mid = bid + u.msg(V.mine ? `${V.need}송이 더 찾아요` : `${u.nm(V.t)} 님이 뒤집고 있어요`, V.mine ? '반짝이는 카드를 눌러 뒤집어요.' : '해골이 나오지 않을까요?');
    else if (st === 'lose') { mid = u.msg('내 해골을 뒤집었어요!', V.mine ? '버릴 카드를 아무도 모르게 골라요.' : `${u.nm(V.t)} 님이 버릴 카드를 고르고 있어요.`); if (V.mine) act = hand(V.own.map(c => [c, { do: 'lose', x: c }])); }
    else mid = bid + u.msg('이번 도전이 끝났어요');
    return u.table({ k: 'sk', seat, mid, act, now: st === 'first' || st === 'end' || V.over ? [] : [V.t] });
  },
});
}
