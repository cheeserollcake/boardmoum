/* 러브레터: 카드 두 장 중 한 장을 쓰며 공주에게 편지를 전하기. 그림은 art.js
   9번은 왕(5명일 때만). 7번은 후작이나 대신 중 하나만 씀 */
{
const C = [null, ['병사', '한 사람을 골라 카드를 짐작해요. 맞히면 그 사람은 탈락해요. 병사는 부를 수 없어요.', 5, ['상대의 카드를 맞히면', '그 사람은 탈락']], ['광대', '한 사람의 카드를 몰래 봐요.', 2, ['상대의 카드를', '몰래 봐요']], ['기사', '한 사람과 카드를 견줘 숫자가 작은 쪽이 탈락해요. 같으면 둘 다 괜찮아요.', 2, ['상대와 숫자를 견줘', '작은 쪽이 탈락']], ['수녀', '다음 내 차례까지 다른 카드의 영향을 받지 않아요.', 2, ['다음 내 차례까지', '보호받아요']], ['마법사', '한 사람(나도 됨)이 카드를 버리고 새로 한 장 받아요.', 2, ['한 사람이 카드를', '버리고 새로 받아요']], ['장군', '한 사람과 카드를 바꿔요.', 1, ['상대와 카드를', '바꿔요']], ['후작', '마법사, 장군, 공주와 함께 들면 꼭 이 카드를 내야 해요. 아닐 때 일부러 내도 돼요.', 1, ['5·6·8과 함께 들면', '꼭 이 카드를 내요']], ['공주', '숫자가 가장 커요. 하지만 이 카드를 내거나 버리게 되면 탈락해요.', 1, ['이 카드를 내거나', '버리면 탈락']], ['왕', '이 카드를 갖게 되면 바로 탈락해요.', 1, ['손에 들어오면', '바로 탈락']]];
const MIN = ['대신', '마법사, 장군, 공주와 함께 들게 되면 바로 탈락해요.', 1, ['5·6·8과 함께 들면', '바로 탈락']], of = (c, min) => c === 7 && min ? MIN : C[c], isMin = G => G.cfg.seven === 'min', nameOf = (G, c) => of(c, isMin(G))[0], val = c => c === 9 ? 0 : c;
const AIM = [1, 2, 3, 5, 6], goal = G => +G.cfg.goal || [0, 0, 7, 5, 4, 3][G.N];
const live = G => G.D.flatMap((d, i) => d.out ? [] : [i]), aims = (G, i, c) => G.D.flatMap((d, j) => !d.out && !d.safe && (j !== i || c === 5) ? [j] : []);
const clash = h => h.includes(7) && h.some(c => c === 5 || c === 6 || c === 8), must = (G, h) => !isMin(G) && clash(h) ? [7] : [...new Set(h)];
const kill = (G, i, why = '') => { const d = G.D[i]; d.out = true; d.dis.push(...d.h); d.h = []; K.say(G, `${why}${K.nm(G, i)} 님은 이번 라운드에서 탈락!`); };
const king = (G, i) => { if (G.D[i].h.includes(9)) kill(G, i, '왕에게 편지를 들켰어요! '); };
function deal(G) {
  G.deck = shuffle(C.flatMap((c, n) => c && (n < 9 || G.N === 5) ? Array(c[2]).fill(n) : [])); G.hid = G.deck.pop(); G.side = G.N === 2 ? G.deck.splice(0, 3) : []; G.w = [];
  G.D.forEach(d => Object.assign(d, { h: [G.deck.pop()], out: false, safe: false, dis: [], note: '' })); G.D.forEach((_, i) => king(G, i)); G.t = G.D[G.first].out ? K.next(G, G.first, j => !G.D[j].out) : G.first; draw(G);
}
function draw(G) { const d = G.D[G.t]; d.safe = false; d.h.push(G.deck.pop()); G.stage = 'play'; king(G, G.t); if (!d.out && isMin(G) && clash(d.h)) kill(G, G.t, '대신의 꾀가 들통났어요! '); if (d.out) done(G); }
function done(G) {
  const L = live(G); if (L.length > 1 && G.deck.length) { G.t = K.next(G, G.t, j => !G.D[j].out); G.D[G.t].note = ''; return draw(G); }
  const top = Math.max(...L.map(i => val(G.D[i].h[0]))); let W = L.filter(i => val(G.D[i].h[0]) === top); if (W.length > 1) { const s = i => K.sum(G.D[i].dis.map(val)), m = Math.max(...W.map(s)); W = W.filter(i => s(i) === m); }
  W.forEach(i => G.D[i].pts++); G.w = W; G.first = W[0]; G.stage = 'end'; K.say(G, `${W.map(i => K.nm(G, i)).join(', ')} 님이 공주에게 편지를 전했어요! 호감 토큰 +1`);
}
kit({
  lib: { aims, must, isMin, nameOf },
  key: 'starletter', title: '러브레터', min: 2, max: 5, logs: 4,
  rules: ['공주에게 내 편지를 전해 줄 사람을 찾는 게임이에요. 카드 16장을 섞어 한 장은 몰래 빼 두고, 모두 한 장씩 받아요.', '차례가 되면 더미에서 한 장을 가져와요. 두 장 중 하나를 골라 내려놓고 그 카드의 능력을 써요.', '탈락하면 이번 라운드는 쉬어요.', '혼자 남거나, 더미가 떨어졌을 때 손에 든 숫자가 가장 큰 사람이 이겨요. 같으면 지금까지 낸 카드의 합이 큰 사람이 이겨요.', '이긴 사람은 호감 토큰을 받고 다음 라운드를 먼저 시작해요. 정한 수만큼 먼저 모으면 최종 승리!', '모든 상대가 보호받고 있으면 카드를 그냥 내려놓아요.', '7번은 후작과 대신 중 하나만 써요. 설정에서 고를 수 있어요. 왕은 다섯 명일 때만 들어가요.', '두 명이 할 때는 카드 3장을 더 빼서 모두에게 보여 줘요.', ...C.slice(1, 8).map((c, i) => `${i + 1} ${c[0]} (${c[2]}장): ${c[1]}`), `7 대신 (1장): ${MIN[1]}`, `8 공주 (1장): ${C[8][1]}`, `왕 (1장): ${C[9][1]}`],
  options: [{ key: 'goal', label: '호감 토큰', values: [[0, '인원에 맞게'], [2, '2개'], [3, '3개'], [5, '5개']], def: 0 }, { key: 'seven', label: '7번 카드', values: [['mar', '후작'], ['min', '대신']], def: 'mar' }],
  setup(G) { G.first = K.R(G.N); G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.D.some(d => d.pts >= goal(G))) return K.finish(G, G.D.map(d => d.pts), { unit: '개' }); G.rd++; deal(G); },
  todo: G => [G.t], moves: (G, i) => must(G, G.D[i].h).map(c => { const L = aims(G, i, c); return { do: 'play', c, j: AIM.includes(c) && L.length ? K.one(L) : -1, g: 2 + K.R(7) }; }),
  act(G, i, a) {
    const d = G.D[i], c = a.c, L = aims(G, i, c), nm = K.nm(G, i); if (a.do !== 'play' || !d.h.includes(c)) return false; if (!must(G, d.h).includes(c)) return '후작을 내야 해요.';
    const need = AIM.includes(c) && L.length; if (need && !L.includes(a.j)) return '누구에게 쓸지 골라요.'; if (c === 1 && need && !(a.g >= 2 && a.g <= 8)) return '어떤 카드일지 골라요.';
    d.h.splice(d.h.indexOf(c), 1); d.dis.push(c); d.note = ''; const e = need ? G.D[a.j] : null, en = need ? K.nm(G, a.j) : ''; K.say(G, `${nm} 님이 ${c} ${nameOf(G, c)}${need ? ` → ${a.j === i ? '자기' : en}` : ''}`);
    if (c === 8) kill(G, i); if (c === 4) d.safe = true;
    if (e) {
      if (c === 1) { K.say(G, `"${nameOf(G, a.g)} 맞죠?" ${e.h[0] === a.g ? '맞았어요!' : '아니에요.'}`); if (e.h[0] === a.g) kill(G, a.j); }
      if (c === 2) d.note = `${en} 님의 카드: ${e.h[0]} ${nameOf(G, e.h[0])}`;
      if (c === 3) { const x = d.h[0], y = e.h[0]; d.note = `나 ${x}, ${en} 님 ${y}`; e.note = `나 ${y}, ${nm} 님 ${x}`; if (x < y) kill(G, i); else if (y < x) kill(G, a.j); else K.say(G, '둘이 똑같아요!'); }
      if (c === 5) { const x = e.h.pop(); e.dis.push(x); K.say(G, `${en} 님이 ${x} ${nameOf(G, x)}{을} 버렸어요.`); if (x === 8) kill(G, a.j); else { e.h = [G.deck.length ? G.deck.pop() : G.hid]; king(G, a.j); } }
      if (c === 6) { [d.h, e.h] = [e.h, d.h]; d.note = `${en} 님과 카드를 바꿨어요.`; e.note = `${nm} 님과 카드를 바꿨어요.`; }
    }
    done(G); return true;
  },
  score: G => ({ label: `호감 토큰 ${goal(G)}개 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ k: 'll' + (G.stage === 'over'), min: isMin(G), goal: goal(G), h: G.D[i].h, note: G.D[i].note, must: must(G, G.D[i].h), w: G.w, D: G.D.map(d => ({ dis: d.dis, out: d.out, safe: d.safe, pts: d.pts, n: d.h.length, h: G.stage === 'play' ? 0 : d.h[0] || 0 })), left: G.deck.length, side: G.side, aims: G.t === i && G.stage === 'play' ? Object.fromEntries(G.D[i].h.map(c => [c, AIM.includes(c) ? aims(G, i, c) : []])) : {}, go: G.D.some(d => d.pts >= goal(G)) ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, play = V.stage === 'play', nm = c => of(c, V.min)[0], pic = (c, big) => LL.card(c, V.min, { name: nm(c), text: of(c, V.min)[3], big }), sp = (x, l = '', k = '') => `<span class="ll-c ${k}" ${l ? `role="img" aria-label="${l}"` : ''}>${x}</span>`, up = (c, big) => sp(pic(c, big), `${c === 9 ? '' : c} ${nm(c)}`), L = V.mine && V.aims[m.c] || [];
    const hearts = i => `<div class="ll-h" role="img" aria-label="호감 토큰 ${V.D[i].pts}개">${K.times(V.goal, k => LL.token(k < V.D[i].pts)).join('')}</div>`, dis = i => `<div class="ll-d">${V.D[i].dis.map(c => up(c)).join('')}</div>`;
    const st = i => V.D[i].out ? '탈락' : V.D[i].safe ? '수녀가 보호 중' : !play && V.w.includes(i) && !V.over ? '편지를 전했어요!' : '';
    const seat = (i, me, q = '') => { const d = V.D[i], can = L.includes(i), tag = can ? 'button' : 'div'; return `<${tag} data-p="${i}" class="ll-s ${me ? '' : 'rs'} ${q} ${play && i === V.t ? 'now' : ''} ${d.out ? 'out' : ''}" ${can ? `data-s="${K.J({ j: i })}" aria-pressed="${m.j === i}"` : ''}><div class="ll-i"><h3>${u.nm(i)}</h3>${hearts(i)}<small>${can && m.j !== i ? '눌러서 고르기' : can ? '골랐어요' : st(i)}</small></div>${me ? '' : `<div class="ll-hand">${d.h ? up(d.h) : K.times(d.n, () => sp(LL.back(), '뒤집힌 카드')).join('')}</div>${dis(i)}`}</${tag}>`; };
    const order = K.range(1, V.P.length - 1).map(k => (V.me + k) % V.P.length), mine = play ? V.h : V.D[V.me].h ? [V.D[V.me].h] : [];
    const hand = mine.map((c, k) => { const ok = V.mine && play && V.must.includes(c); return V.mine && play ? `<button class="ll-c ${ok ? '' : 'no'}" ${ok ? '' : 'disabled'} data-s="${K.J({ c, at: k, j: null, g: null })}" aria-pressed="${m.at === k}" aria-label="${c} ${nm(c)}. ${of(c, V.min)[1]}">${pic(c, true)}</button>` : up(c, true); }).join('');
    const table = `<div class="ll-t ring">${(() => { const Q = ['', 't', 'lr', 'ltr', 'lttr'][order.length] || 'lttr', f = c => order.filter((_, k) => Q[k] === c); return ['l', 'r'].map(c => f(c).map(i => `<div class="ll-q ${c}">${seat(i, false, c === 'l' ? 'q90' : 'q270')}</div>`).join('')).join('') + `<div class="ll-tp">${f('t').map(i => seat(i)).join('')}</div>`; })()}<div class="ll-m"><div><div class="ll-deck">${V.left ? K.times(Math.min(V.left, 7), k => `<span class="ll-c" style="--i:${k}">${LL.back()}</span>`).join('') : ''}</div>남은 카드 ${V.left}장</div><div class="ll-hid">${sp(LL.back(), '몰래 빼 둔 카드')}몰래 뺀 카드</div>${V.side.length ? `<div><div class="ll-side">${V.side.map(c => up(c)).join('')}</div>모두 보게 뺀 카드</div>` : ''}</div><div class="ll-me">${seat(V.me, true)}<div class="ll-hand">${hand}</div>${dis(V.me)}</div></div>`;
    if (V.over) return table;
    const note = V.note ? `<div class="ll-note"><b>나만 보는 쪽지</b>${u.esc(V.note)}</div>` : '', ref = `<details class="rules surf ll-ref"><summary>카드 능력 보기</summary><ul>${K.range(1, V.P.length === 5 ? 9 : 8).map(c => `<li><b>${c === 9 ? '' : c + ' '}${nm(c)} (${of(c, V.min)[2]}장)</b><span>${of(c, V.min)[1]}</span></li>`).join('')}</ul></details>`;
    if (!play) return `<div class="ll">${table}<div class="ll-a"><h2>${V.rd}라운드 끝</h2><p>${V.w.map(i => u.nm(i)).join(', ')} 님이 공주에게 편지를 전했어요!</p>${note}${ref}</div></div>`;
    const ok = m.c && (!L.length || m.j != null && L.includes(m.j)) && (m.c !== 1 || !L.length || m.g), forced = V.mine && V.must.length === 1 && V.h.length === 2 && V.h[0] !== V.h[1];
    const guide = !V.mine ? '' : !m.c ? `<p>${forced ? '후작은 5, 6, 8번과 함께 들 수 없어요. 후작을 내야 해요.' : '낼 카드를 골라요.'}</p>` : `<p><strong>${m.c} ${nm(m.c)}</strong> ${of(m.c, V.min)[1]}</p>${m.c === 8 ? '<p><strong>공주를 내면 바로 탈락이에요!</strong></p>' : ''}${L.length ? `<p>누구에게 쓸까요? 탁자에서 눌러도 돼요.</p>${u.row(L.map(j => u.sel(u.who(j), { j }, m.j === j)))}` : AIM.includes(m.c) ? '<p>모두 보호받고 있어서 능력 없이 내려놓아요.</p>' : ''}${m.c === 1 && L.length ? `<p>어떤 카드일까요?</p><div class="ll-g">${K.range(2, 8).map(g => `<button class="ll-c" data-s="${K.J({ g })}" aria-pressed="${m.g === g}" aria-label="${g} ${nm(g)}">${pic(g)}<b>${nm(g)}</b></button>`).join('')}</div>` : ''}`;
    return `<div class="ll">${table}<div class="ll-a"><h2>${V.mine && !u.local ? '내 차례예요' : `${u.nm(V.t)} 님 차례예요`}</h2>${note}${guide}${V.mine ? u.btn('카드 내기', { do: 'play', c: m.c, j: m.j ?? -1, g: m.g }, { k: 'go wide', dis: !ok }) : ''}${ref}</div></div>`;
  },
});
}
