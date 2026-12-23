/* 별빛 쪽지: 카드 두 장 중 한 장을 쓰며 끝까지 살아남기 */
{
const C = [null, ['별지기', 'w', '한 사람의 카드를 맞히면 탈락시켜요.', 5], ['망원경', 'b', '한 사람의 카드를 몰래 봐요.', 2], ['유성', 'o', '한 사람과 카드를 견줘 작은 쪽이 탈락해요.', 2], ['달무리', 't', '다음 내 차례까지 보호받아요.', 2], ['혜성', 'g', '한 사람(나도 됨)이 카드를 버리고 새로 받아요.', 2], ['은하', 'b', '한 사람과 카드를 바꿔요.', 1], ['오로라', 'p', '혜성이나 은하와 함께 있으면 꼭 이 카드를 써야 해요.', 1], ['별빛 공주', 'r', '이 카드를 버리면 탈락이에요.', 1]];
const live = G => G.D.flatMap((d, i) => d.out ? [] : [i]), aims = (G, i, c) => G.D.flatMap((d, j) => !d.out && !d.safe && (j !== i || c === 5) ? [j] : []);
const must = h => h.includes(7) && (h.includes(5) || h.includes(6)) ? [7] : [...new Set(h)];
function deal(G) { G.deck = shuffle(C.flatMap((c, n) => c ? Array(c[3]).fill(n) : [])); G.hid = G.deck.pop(); G.side = G.N === 2 ? G.deck.splice(0, 3) : []; G.D.forEach(d => Object.assign(d, { h: [G.deck.pop()], out: false, safe: false, dis: [], note: '' })); G.t = G.first; draw(G); }
const draw = G => { const d = G.D[G.t]; d.safe = false; d.h.push(G.deck.pop()); G.stage = 'play'; };
const kill = (G, i) => { const d = G.D[i]; d.out = true; d.dis.push(...d.h); d.h = []; K.say(G, `${K.nm(G, i)} 님은 이번 라운드에서 탈락!`); };
function done(G) {
  const L = live(G); if (L.length > 1 && G.deck.length) { G.t = K.next(G, G.t, j => !G.D[j].out); G.D[G.t].note = ''; return draw(G); }
  const top = Math.max(...L.map(i => G.D[i].h[0])); let W = L.filter(i => G.D[i].h[0] === top); if (W.length > 1) { const s = Math.max(...W.map(i => K.sum(G.D[i].dis))); W = W.filter(i => K.sum(G.D[i].dis) === s); }
  W.forEach(i => G.D[i].pts++); G.w = W; G.first = W[0]; G.stage = 'end'; K.say(G, `${W.map(i => K.nm(G, i)).join(', ')} 님이 별을 얻었어요!`);
}
kit({
  key: 'starletter', title: '별빛 쪽지', min: 2, max: 4, logs: 4,
  rules: ['1부터 8까지 카드 16장으로 하는 게임이에요. 한 장은 몰래 빼 두고, 모두 한 장씩 받아요.', '차례가 되면 한 장을 더 받아 두 장 중 하나를 쓰고, 그 카드의 능력을 써요.', '탈락하면 이번 라운드는 쉬어요.', '혼자 남거나, 카드 더미가 떨어졌을 때 가장 큰 숫자를 가진 사람이 별을 얻어요.', '모든 상대가 보호받고 있으면 카드를 그냥 버려요.', '정한 수만큼 별을 먼저 모으면 이겨요.', ...C.slice(1).map((c, i) => `${i + 1} ${c[0]} (${c[3]}장): ${c[2]}`)],
  options: [{ key: 'goal', label: '모을 별', values: [[2, '2개'], [3, '3개'], [5, '5개']], def: 3 }],
  setup(G) { G.first = 0; G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.D.some(d => d.pts >= G.cfg.goal)) return K.finish(G, G.D.map(d => d.pts), { unit: '개' }); G.rd++; deal(G); },
  todo: G => [G.t], moves: (G, i) => must(G.D[i].h).map(c => { const L = aims(G, i, c); return { do: 'play', c, j: [1, 2, 3, 5, 6].includes(c) && L.length ? K.one(L) : -1, g: 2 + K.R(7) }; }),
  act(G, i, a) {
    const d = G.D[i], c = a.c, L = aims(G, i, c), nm = K.nm(G, i); if (a.do !== 'play' || !d.h.includes(c)) return false; if (!must(d.h).includes(c)) return '오로라를 써야 해요.';
    const need = [1, 2, 3, 5, 6].includes(c) && L.length; if (need && !L.includes(a.j)) return '누구에게 쓸지 골라요.'; if (c === 1 && need && !(a.g >= 2 && a.g <= 8)) return '어떤 카드일지 골라요.';
    d.h.splice(d.h.indexOf(c), 1); d.dis.push(c); d.note = ''; const e = need ? G.D[a.j] : null, en = need ? K.nm(G, a.j) : ''; K.say(G, `${nm} 님이 ${c} ${C[c][0]}${need ? ` → ${a.j === i ? '자기' : en}` : ''}`);
    if (c === 8) kill(G, i); if (c === 4) d.safe = true;
    if (e) {
      if (c === 1) { K.say(G, `"${C[a.g][0]} 맞죠?" ${e.h[0] === a.g ? '맞았어요!' : '아니에요.'}`); if (e.h[0] === a.g) kill(G, a.j); }
      if (c === 2) d.note = `${en} 님의 카드는 ${e.h[0]} ${C[e.h[0]][0]}예요.`;
      if (c === 3) { const x = d.h[0], y = e.h[0]; d.note = `나 ${x}, ${en} 님 ${y}`; e.note = `나 ${y}, ${nm} 님 ${x}`; if (x < y) kill(G, i); else if (y < x) kill(G, a.j); else K.say(G, '둘이 똑같아요!'); }
      if (c === 5) { const x = e.h.pop(); e.dis.push(x); K.say(G, `${en} 님이 ${x} ${C[x][0]}{을} 버렸어요.`); if (x === 8) kill(G, a.j); else e.h = [G.deck.length ? G.deck.pop() : G.hid]; }
      if (c === 6) { [d.h, e.h] = [e.h, d.h]; d.note = `${en} 님과 카드를 바꿨어요.`; e.note = `${nm} 님과 카드를 바꿨어요.`; }
    }
    done(G); return true;
  },
  score: G => ({ label: `별 ${G.cfg.goal}개 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ h: G.D[i].h, note: G.D[i].note, D: G.D.map(d => [d.dis, d.out, d.safe, G.stage === 'play' ? 0 : d.h[0] || 0]), left: G.deck.length, side: G.side, aims: G.t === i && G.stage === 'play' ? Object.fromEntries(G.D[i].h.map(c => [c, [1, 2, 3, 5, 6].includes(c) ? aims(G, i, c) : []])) : {}, go: G.D.some(d => d.pts >= G.cfg.goal) ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, cd = (c, o = {}) => u.c(c, { c: C[c][1], u: C[c][0], ...o }), ppl = u.ppl(i => { const [dis, out, safe, h] = V.D[i]; return `<span class="mini">${out ? '탈락' : safe ? '보호받는 중' : ''}</span>${u.row([...(h ? [cd(h)] : []), ...dis.map(c => cd(c, { k: 'sm dim' }))])}`; }, V.stage === 'play' ? [V.t] : []);
    const note = V.note ? `<div class="tip"><b>나만 보는 쪽지</b>${u.esc(V.note)}</div>` : '';
    if (V.stage !== 'play') return (V.over ? '' : `<h2>${V.rd}라운드 끝</h2>`) + ppl + (V.over ? '' : note);
    const L = V.aims[m.c] || [], ok = m.c && (!L.length || m.j != null && L.includes(m.j)) && (m.c !== 1 || !L.length || m.g);
    return u.turn(`남은 카드 ${V.left}장${V.side.length ? ` · 빠진 카드 ${V.side.map(c => C[c][0]).join(', ')}` : ''}`) + note + u.row(V.h.map((c, k) => cd(c, { k: 'big', s: V.mine ? { c, at: k } : null, on: m.at === k })), 'mid')
      + (V.mine ? `${m.c ? `<p style="text-align:center">${C[m.c][2]}</p>` : '<p style="text-align:center">쓸 카드를 골라요.</p>'}${L.length ? `<p>누구에게 쓸까요?</p>${u.row(L.map(j => u.sel(u.who(j), { j }, m.j === j)))}` : ''}${m.c === 1 && L.length ? `<p>어떤 카드일까요?</p>${u.row(K.range(2, 8).map(g => u.sel(`${g} ${C[g][0]}`, { g }, m.g === g)))}` : ''}${u.btn('카드 쓰기', { do: 'play', c: m.c, j: m.j ?? -1, g: m.g }, { k: 'go wide', dis: !ok })}` : '') + ppl;
  },
});
}
