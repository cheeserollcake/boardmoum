/* 하나비: 내 카드는 못 보고 서로 힌트를 주며 불꽃놀이 완성하기 */
{
const C = [['r', '빨강'], ['y', '노랑'], ['g', '초록'], ['b', '파랑'], ['p', '보라']], ID = i => ({ c: i / 10 | 0, n: [1, 1, 1, 2, 2, 3, 3, 4, 4, 5][i % 10] });
const pull = (G, d) => { if (G.deck.length) d.h.unshift({ ...G.deck.pop(), kc: false, kn: false }); }, pts = G => K.sum(G.F);
function after(G, i) {
  if (G.bad >= 3) return K.win(G, `불꽃이 세 번 터졌어요. ${pts(G)}점까지 갔어요`); if (pts(G) === 25) return K.win(G, '완벽한 불꽃놀이! 25점');
  if (!G.deck.length) { if (G.last < 0) G.last = G.N; else if (!--G.last) return K.win(G, `불꽃놀이 끝! 모두 합쳐 ${pts(G)}점`); } G.t = (i + 1) % G.N;
}
kit({
  key: 'hanabi', title: '하나비', min: 2, max: 5,
  rules: ['5가지 색 불꽃을 1부터 5까지 순서대로 쌓는 협력 게임이에요. 색마다 1은 3장, 2·3·4는 2장, 5는 1장이에요.', '내 카드는 나만 볼 수 없어요! 다른 사람 카드는 모두 보여요.', '차례가 되면 힌트 주기, 카드 버리기, 카드 내기 중 하나를 해요.', '힌트 주기: 힌트 토큰 하나를 써서, 한 사람에게 한 가지 색 또는 한 가지 숫자의 카드가 어느 것인지 모두 알려 줘요.', '버리기: 카드 한 장을 버리고 힌트 토큰 하나를 얻어요(최대 8개).', '내기: 순서에 맞으면 불꽃이 쌓여요. 틀리면 폭발! 세 번 터지면 끝이에요. 5를 완성하면 힌트 토큰을 하나 얻어요.', '카드 더미가 떨어지면 모두 한 번씩 더 하고 끝나요. 25점이 만점이에요. 표정이나 말로 알려 주면 안 돼요.'],
  setup(G) { G.deck = shuffle(K.range(0, 49)).map(ID); G.D.forEach(d => { d.h = []; for (let k = 0; k < (G.N < 4 ? 5 : 4); k++) pull(G, d); }); G.F = [0, 0, 0, 0, 0]; G.tok = 8; G.bad = 0; G.last = -1; G.X = []; G.stage = 'play'; },
  todo: G => [G.t], moves(G, i) { const m = [], k = K.R(G.D[i].h.length); if (G.tok < 8) m.push({ do: 'drop', k }); m.push({ do: 'play', k }); if (G.tok) { const j = (i + 1 + K.R(G.N - 1)) % G.N, x = K.one(G.D[j].h); if (x) m.push({ do: 'hint', j, f: 'c', v: x.c }, { do: 'hint', j, f: 'n', v: x.n }); } return m; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (a.do === 'hint') { const e = G.D[a.j]; if (!G.tok) return '힌트 토큰이 없어요.'; if (!e || a.j === i || !['c', 'n'].includes(a.f)) return false; const hit = e.h.filter(x => x[a.f] === a.v); if (!hit.length) return false; hit.forEach(x => x['k' + a.f] = true); G.tok--; K.say(G, `${nm} → ${K.nm(G, a.j)}: ${a.f === 'c' ? C[a.v][1] : `숫자 ${a.v}`} ${hit.length}장`); after(G, i); return true; }
    const x = d.h[a.k]; if (!x) return false;
    if (a.do === 'drop') { if (G.tok >= 8) return '힌트 토큰이 가득 차서 버릴 수 없어요.'; d.h.splice(a.k, 1); G.X.push([x.c, x.n]); G.tok++; K.say(G, `${nm} 님이 ${C[x.c][1]} ${x.n}{을} 버렸어요.`); }
    else if (a.do === 'play') { d.h.splice(a.k, 1); if (G.F[x.c] === x.n - 1) { G.F[x.c]++; if (x.n === 5 && G.tok < 8) G.tok++; K.say(G, `${nm} 님이 ${C[x.c][1]} ${x.n} 성공!`); } else { G.bad++; G.X.push([x.c, x.n]); K.say(G, `펑! ${nm} 님의 카드는 ${C[x.c][1]} ${x.n}{이었}어요.`); } } else return false;
    pull(G, d); after(G, i); return true;
  },
  score: G => ({ label: '불꽃', total: pts(G) + '점', each: [['힌트', G.tok], ['폭발', `${G.bad}/3`], ['남은 카드', G.deck.length]] }),
  view: (G, i) => ({ F: G.F, X: G.X, tok: G.tok, last: G.last, D: G.D.map((d, j) => d.h.map(x => j === i && G.stage !== 'over' ? { c: x.kc ? x.c : -1, n: x.kn ? x.n : 0 } : { c: x.c, n: x.n, kc: x.kc, kn: x.kn })) }),
  html(V, u) {
    const m = u.m, fire = u.box('쌓인 불꽃', u.row(V.F.map((n, c) => u.c(n || '·', { c: C[c][0], k: n ? 'fill' : '', u: C[c][1] }))));
    const hand = i => u.row(V.D[i].map(x => u.c(x.n, { c: C[x.c][0], u: (x.kc ? '색 ' : '') + (x.kn ? '수' : '') || '모름', s: V.mine && V.tok ? { j: i, c: x.c, n: x.n } : null, on: m.j === i && (m.f === 'c' ? x.c === m.c : m.f === 'n' ? x.n === m.n : x.c === m.c && x.n === m.n) })));
    const oth = V.P.map((_, i) => i).filter(i => V.over || i !== V.me).map(i => u.box(`${u.nm(i)}${i === V.t && !V.over ? ' · 지금 차례' : ''}`, hand(i))).join('');
    const own = V.over ? '' : u.box('내 카드 (나는 뒷면만 보여요)', u.row(V.D[V.me].map((x, k) => u.c(x.n || '?', { c: x.c < 0 ? 'k' : C[x.c][0], k: x.c < 0 && !x.n ? 'back' : '', u: x.c < 0 ? '' : C[x.c][1], s: V.mine ? { k, j: null } : null, on: m.k === k && m.j == null }))));
    const doing = !V.mine ? '' : m.j != null ? `<p>${u.nm(m.j)} 님에게 알려 줄까요?</p><div class="act">${u.btn(`${C[m.c][1]} 카드`, { do: 'hint', j: m.j, f: 'c', v: m.c }, { k: '' })}${u.btn(`숫자 ${m.n}`, { do: 'hint', j: m.j, f: 'n', v: m.n }, { k: '' })}</div>` : m.k != null ? `<div class="act">${u.btn('이 카드 내기', { do: 'play', k: m.k })}${u.btn('버리고 힌트 얻기', { do: 'drop', k: m.k }, { k: 'sub', dis: V.tok >= 8 })}</div>` : '<p>친구 카드를 누르면 힌트를, 내 카드를 누르면 내거나 버릴 수 있어요.</p>';
    const X = V.X.length ? u.box('버린 카드', u.row([...V.X].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([c, n]) => u.c(n, { c: C[c][0], k: 'sm' })))) : '';
    return (V.over ? '' : u.turn(V.last > 0 ? `마지막 바퀴! ${V.last}번 남았어요.` : '')) + u.two(own + doing + fire, oth + X);
  },
});
}
