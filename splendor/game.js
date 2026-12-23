/* 스플랜더: 보석을 모아 카드를 사고 카드로 더 비싼 카드 사기 */
{
const C = ['w', 'b', 'g', 'r', 'k', 'y'], CN = ['진주', '사파이어', '에메랄드', '루비', '오닉스', '황금'], SH = ['진주', '사파', '에메', '루비', '오닉', '황금'];
const P = [[[0, [0, 1, 1, 1, 1]], [0, [0, 1, 2, 1, 1]], [0, [0, 2, 2, 0, 1]], [0, [1, 0, 1, 3, 0]], [0, [0, 0, 2, 1, 0]], [0, [0, 0, 2, 0, 2]], [0, [0, 0, 0, 3, 0]], [1, [0, 0, 4, 0, 0]]], [[1, [0, 3, 2, 2, 0]], [1, [2, 0, 3, 0, 3]], [2, [0, 1, 4, 2, 0]], [2, [0, 0, 0, 5, 3]], [2, [0, 5, 0, 0, 0]], [3, [6, 0, 0, 0, 0]]], [[3, [0, 3, 3, 5, 3]], [4, [0, 0, 0, 0, 7]], [4, [3, 0, 0, 3, 6]], [5, [3, 0, 0, 0, 7]]]];
const deck = l => shuffle(P[l].flatMap(([p, o]) => K.range(0, 4).map(c => ({ c, p, k: K.range(0, 4).map(x => o[(x - c + 5) % 5]) })))), have = d => K.range(0, 4).map(c => d.cards[c]);
const short = (d, k) => { const h = have(d); return K.sum(k.map((n, c) => Math.max(0, n - h[c] - d.g[c]))); }, can = (d, x) => x && short(d, x.k) <= d.g[5];
function pay(G, d, x) { const h = have(d); x.k.forEach((n, c) => { const need = Math.max(0, n - h[c]), use = Math.min(need, d.g[c]); d.g[c] -= use; G.bank[c] += use; d.g[5] -= need - use; G.bank[5] += need - use; }); d.cards[x.c]++; d.pts += x.p; }
function done(G) { const d = G.D[G.t]; if (K.sum(d.g) > 10) { G.stage = 'toss'; return; } const k = G.nob.findIndex(n => n.every((x, c) => d.cards[c] >= x)); if (k >= 0) { G.nob.splice(k, 1); d.pts += 3; d.nob++; K.say(G, `${K.nm(G, G.t)} 님에게 귀족이 찾아왔어요! +3점`); } if (d.pts >= G.cfg.goal) G.last = true; G.t = (G.t + 1) % G.N; G.stage = 'play'; if (G.last && !G.t) K.finish(G, G.D.map(x => x.pts), { tie: G.D.map(x => -K.sum(x.cards)) }); }
kit({
  key: 'splendor', title: '스플랜더', min: 2, max: 4, open: true,
  rules: ['차례가 되면 네 가지 중 하나를 해요.', '① 서로 다른 보석 3개 가져오기 ② 같은 보석 2개 가져오기(4개 이상 남아 있을 때만)', '③ 카드 한 장을 찜하고 황금 하나 받기(찜은 3장까지, 황금은 어떤 보석으로나 쓸 수 있어요) ④ 보석을 내고 카드 사기', '산 카드는 그 색 보석 하나처럼 계속 쓸 수 있어요. 그래서 다음 카드가 점점 싸져요!', '보석은 10개까지만 가질 수 있어요. 넘으면 돌려놓아요.', '귀족이 원하는 카드를 모두 모으면 귀족이 찾아와 3점을 줘요.', '누군가 목표 점수가 되면 그 바퀴까지만 하고, 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[8, '8점'], [12, '12점'], [15, '15점']], def: 15 }],
  setup(G) { const n = [0, 0, 4, 5, 7][G.N]; G.bank = [n, n, n, n, n, 5]; G.deck = [0, 1, 2].map(deck); G.row = G.deck.map(d => d.splice(0, 4)); G.nob = shuffle([...K.range(0, 4).map(i => K.range(0, 4).map(c => [i, (i + 1) % 5, (i + 2) % 5].includes(c) ? 3 : 0)), ...K.range(0, 4).map(i => K.range(0, 4).map(c => [i, (i + 1) % 5].includes(c) ? 4 : 0))]).slice(0, G.N + 1); G.D.forEach(d => { d.g = [0, 0, 0, 0, 0, 0]; d.cards = [0, 0, 0, 0, 0]; d.res = []; d.pts = 0; d.nob = 0; }); G.last = false; G.stage = 'play'; },
  todo: G => [G.t],
  moves(G, i) {
    const d = G.D[i]; if (G.stage === 'toss') return d.g.flatMap((n, c) => n ? [{ do: 'toss', c }] : []); const buy = []; G.row.forEach((r, l) => r.forEach((x, k) => can(d, x) && buy.push({ do: 'buy', l, k }))); d.res.forEach((x, k) => can(d, x) && buy.push({ do: 'buy', l: 3, k })); if (buy.length) return buy;
    const av = shuffle([0, 1, 2, 3, 4].filter(c => G.bank[c])), m = []; if (av.length) m.push({ do: 'take', g: av.slice(0, 3) }, { do: 'take', g: av.slice(0, 3) }); if (d.res.length < 3) { const l = K.R(3); if (G.row[l].length) m.push({ do: 'keep', l, k: K.R(G.row[l].length) }); } return m.length ? m : [{ do: 'rest' }];
  },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'toss') { if (a.do !== 'toss' || !d.g[a.c]) return false; d.g[a.c]--; G.bank[a.c]++; done(G); return true; }
    if (a.do === 'take') { const g = a.g || [], two = g.length === 2 && g[0] === g[1]; if (!g.length || g.length > 3 || g.some(c => !(c >= 0 && c < 5) || !G.bank[c])) return false; if (two ? G.bank[g[0]] < 4 : new Set(g).size !== g.length) return two ? '같은 보석 2개는 4개 이상 남아 있을 때만 가져올 수 있어요.' : false; if (!two && g.length < Math.min(3, G.bank.slice(0, 5).filter(Boolean).length)) return '서로 다른 보석 3개를 골라요.'; g.forEach(c => { G.bank[c]--; d.g[c]++; }); K.say(G, `${nm} 님이 ${g.map(c => CN[c]).join(', ')}{을} 가져갔어요.`); done(G); return true; }
    if (a.do === 'keep') { const x = G.row[a.l]?.[a.k]; if (!x) return false; if (d.res.length >= 3) return '찜은 3장까지예요.'; d.res.push(x); if (G.bank[5]) { G.bank[5]--; d.g[5]++; } G.deck[a.l].length ? G.row[a.l][a.k] = G.deck[a.l].pop() : G.row[a.l].splice(a.k, 1); K.say(G, `${nm} 님이 카드를 찜했어요.`); done(G); return true; }
    if (a.do === 'buy') { const x = a.l === 3 ? d.res[a.k] : G.row[a.l]?.[a.k]; if (!can(d, x)) return '보석이 모자라요.'; pay(G, d, x); if (a.l === 3) d.res.splice(a.k, 1); else G.deck[a.l].length ? G.row[a.l][a.k] = G.deck[a.l].pop() : G.row[a.l].splice(a.k, 1); K.say(G, `${nm} 님이 ${CN[x.c]} 카드를 샀어요.${x.p ? ` +${x.p}점` : ''}`); done(G); return true; }
    if (a.do === 'rest') { done(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ bank: G.bank, row: G.row, left: G.deck.map(d => d.length), nob: G.nob, D: G.D.map(d => [d.g, d.cards, d.res.length, d.nob]), res: G.D[i].res, last: G.last }),
  html(V, u) {
    const m = u.m, me = V.D[V.me], dd = { g: me[0], cards: me[1] }, pc = (n, c) => `<i class="gm" style="--c:${K.col[C[c]]}">${n}</i>`;
    const card = (x, l, k, my) => `<button class="sp${can(dd, x) ? ' can' : ''}${m.l === l && m.k === k ? ' on' : ''}" style="--c:${K.col[C[x.c]]}" data-s="${K.J({ l, k, g: [] })}" aria-label="${CN[x.c]} 카드 ${x.p}점"><span><b>${x.p || ''}</b><em>${SH[x.c]}</em></span><span>${x.k.map((n, c) => n ? pc(n, c) : '').join('')}</span></button>`;
    const stat = u.ppl(i => { const [g, cs, r, nb] = V.D[i]; return `<span class="mini">찜 ${r}${nb ? ` · 귀족 ${nb}` : ''}</span><div class="gs">${[0, 1, 2, 3, 4, 5].map(c => `<div><i class="gm" style="--c:${K.col[C[c]]}">${g[c]}</i>${c < 5 ? `<small>+${cs[c]}</small>` : ''}</div>`).join('')}</div>`; }, V.over ? [] : [V.t]);
    if (V.over) return stat; const g = m.g || [], play = V.mine && V.stage === 'play', x = m.l === 3 ? V.res[m.k] : V.row[m.l]?.[m.k];
    const gem = `<div class="kr">${[0, 1, 2, 3, 4, 5].map(c => { const n = g.filter(y => y === c).length; return `<button class="gem${n ? ' on' : ''}" style="--c:${K.col[C[c]]}" data-g="${c}" ${play && c < 5 && V.bank[c] > n ? '' : 'disabled'}><b>${V.bank[c]}</b><small>${CN[c]}${n ? ` ×${n}` : ''}</small></button>`; }).join('')}</div>`;
    const doing = V.stage === 'toss' ? (V.mine ? `<h2>보석이 10개를 넘었어요</h2><p>돌려놓을 보석을 하나 골라요. (지금 ${K.sum(me[0])}개)</p>${u.row(me[0].map((n, c) => n ? u.sel(`${CN[c]} ${n}`, 0, false, { a: { do: 'toss', c } }) : ''))}` : u.turn('보석을 돌려놓고 있어요.')) : u.turn(V.last ? '마지막 바퀴예요!' : '');
    const btn = !play ? '' : x ? `<div class="act">${u.btn('사기', { do: 'buy', l: m.l, k: m.k }, { dis: !can(dd, x) })}${m.l < 3 ? u.btn('찜하고 황금 받기', { do: 'keep', l: m.l, k: m.k }, { k: '', dis: V.res.length >= 3 }) : ''}</div>` : g.length ? `<div class="act">${u.btn('보석 가져오기', { do: 'take', g }, {})}${u.sel('취소', { g: [] }, false)}</div>` : '<p class="mini">보석이나 카드를 눌러요. 테두리가 진한 카드는 지금 살 수 있어요.</p>';
    const canAny = V.bank.slice(0, 5).some(Boolean) || V.res.length < 3;
    return doing + u.two(`${[2, 1, 0].map(l => `<div class="sprow">${V.row[l].map((c, k) => card(c, l, k)).join('')}</div>`).join('')}`, `${gem}${btn}${play && !canAny ? u.btn('쉬기', { do: 'rest' }, { k: 'sub' }) : ''}${V.res.length ? u.box('내가 찜한 카드', `<div class="sprow">${V.res.map((c, k) => card(c, 3, k)).join('')}</div>`) : ''}${u.box('귀족 (3점)', `<div class="kr">${V.nob.map(n => `<span class="pill">${n.map((k, c) => k ? pc(k, c) : '').join('')}</span>`).join('')}</div>`)}${stat}`);
  },
  after(el, V, api) { el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const m = api.mem, c = +b.dataset.g; let g = m.g || []; m.l = m.k = null; if (g.includes(c)) g = g.length === 1 ? [c, c] : g.filter(x => x !== c); else g = g.length === 2 && g[0] === g[1] || g.length >= 3 ? [c] : [...g, c]; m.g = g; api.redraw(); }); },
});
}
