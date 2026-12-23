/* 레지스탕스 쿠: 가진 척 속이고 의심하기 */
{
const R = [['공작', 'p', '동전 3개 받기 · 원조 막기'], ['암살자', 'k', '동전 3개 내고 한 명 공격'], ['사령관', 'b', '동전 2개 훔치기 · 훔치기 막기'], ['대사', 'g', '카드 바꾸기 · 훔치기 막기'], ['귀부인', 'r', '공격 막기']];
const A = { in: { t: '수입 +1' }, aid: { t: '원조 +2', block: [0] }, tax: { t: '세금 +3', c: 0 }, ex: { t: '카드 바꾸기', c: 3 }, steal: { t: '훔치기', c: 2, aim: 1, block: [2, 3] }, kill: { t: '공격 (동전 3개)', c: 1, aim: 1, block: [4], cost: 3 }, coup: { t: '쿠 (동전 7개)', aim: 1, cost: 7 } };
const live = (G, i) => G.D[i].h.length > 0, others = (G, i) => G.D.flatMap((d, j) => j !== i && d.h.length ? [j] : []);
const turn = G => { const L = G.D.flatMap((d, i) => d.h.length ? [i] : []); if (L.length === 1) return K.win(G, `${K.nm(G, L[0])} 님 승리!`); G.t = K.next(G, G.t, j => live(G, j)); G.stage = 'act'; G.A = G.B = null; };
const cont = G => { const k = G.then; G.then = ''; if (G.D.filter(d => d.h.length).length === 1) return turn(G); if (k === 'resolve') resolve(G); else if (k === 'proceed') { G.A.ok = true; askBlock(G); } else turn(G); };
function lose(G, i, then) { G.then = then; const d = G.D[i]; if (!d.h.length) return cont(G); if (d.h.length === 1) { drop(G, i, d.h[0]); return cont(G); } G.stage = 'lose'; G.L = i; }
const drop = (G, i, c) => { const d = G.D[i]; d.h.splice(d.h.indexOf(c), 1); d.up.push(c); K.say(G, `${K.nm(G, i)} 님이 ${R[c][0]} 카드를 잃었어요.${d.h.length ? '' : ' 탈락!'}`); if (!d.h.length) d.c = 0; };
const swap = (G, i, c) => { const d = G.D[i]; d.h.splice(d.h.indexOf(c), 1); G.deck = shuffle([...G.deck, c]); d.h.push(G.deck.pop()); };
const askBlock = G => { G.ans = []; G.stage = 'resp'; if (!respond(G).length) resolve(G); };
const respond = G => { const a = G.A, X = A[a.k]; return others(G, a.by).filter(j => !G.ans.includes(j) && ((X.c != null && !a.ok) || (X.block && (!X.aim || j === a.j)))); };
function resolve(G) {
  const a = G.A, d = G.D[a.by], X = A[a.k];
  if (a.k === 'in') d.c++; if (a.k === 'aid') d.c += 2; if (a.k === 'tax') d.c += 3; if (a.k === 'steal') { const n = Math.min(2, G.D[a.j].c); G.D[a.j].c -= n; d.c += n; }
  if (X.aim && a.k !== 'steal') return lose(G, a.j, 'end');
  if (a.k === 'ex') { G.keep = d.h.length; d.h.push(...G.deck.splice(-2)); G.stage = 'ex'; return; } turn(G);
}
kit({
  lib: { A, others },
  key: 'coup', title: '레지스탕스 쿠', min: 2, max: 6, logs: 4,
  rules: ['5가지 인물 카드가 3장씩 있어요. 두 장씩 몰래 받고 동전 2개로 시작해요.', '차례가 되면 행동 하나를 골라요. 인물이 필요한 행동은 그 카드가 없어도 가진 척할 수 있어요!', '다른 사람은 "의심!"할 수 있어요. 정말 있었다면 의심한 사람이, 없었다면 속인 사람이 카드 한 장을 잃어요.', '원조는 공작이, 훔치기는 사령관이나 대사가, 공격은 귀부인이 막아요. 막는 것도 속일 수 있고 의심받을 수 있어요.', '동전 7개를 내면 쿠! 막을 수 없어요. 동전이 10개 이상이면 꼭 쿠를 해야 해요.', '카드를 모두 잃으면 탈락이에요. 마지막까지 남은 사람이 이겨요.'],
  setup(G) { G.deck = shuffle(K.times(15, i => i % 5)); G.D.forEach(d => { d.h = G.deck.splice(0, 2); d.up = []; d.c = 2; }); G.stage = 'act'; },
  todo: G => G.stage === 'resp' ? respond(G) : G.stage === 'block' ? others(G, G.B.by).filter(j => !G.ans.includes(j)) : G.stage === 'lose' ? [G.L] : [G.t],
  moves(G, i) {
    const d = G.D[i], j = K.one(others(G, i));
    if (G.stage === 'act') return d.c >= 7 ? [{ do: 'act', k: 'coup', j }] : ['in', 'aid', 'tax', 'ex', 'steal', ...(d.c >= 3 ? ['kill'] : [])].map(k => ({ do: 'act', k, j }));
    if (G.stage === 'resp') { const X = A[G.A.k], m = [{ do: 'ok' }, { do: 'ok' }]; if (X.c != null && !G.A.ok) m.push({ do: 'no' }); if (X.block && (!X.aim || G.A.j === i)) m.push({ do: 'block', c: K.one(X.block) }); return m; }
    if (G.stage === 'block') return [{ do: 'ok' }, { do: 'ok' }, { do: 'no' }]; if (G.stage === 'lose') return d.h.map(c => ({ do: 'lose', c })); return [{ do: 'keep', x: shuffle(d.h.map((_, k) => k)).slice(0, G.keep) }];
  },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'act' && a.do === 'act') {
      const X = A[a.k]; if (!X) return false; if (d.c >= 10 && a.k !== 'coup') return '동전이 10개 이상이면 쿠를 해야 해요.'; if (X.cost > d.c) return '동전이 모자라요.'; if (X.aim && !others(G, i).includes(a.j)) return '누구에게 할지 골라요.';
      d.c -= X.cost || 0; G.A = { by: i, k: a.k, j: X.aim ? a.j : -1 }; K.say(G, `${nm} 님: ${X.c != null ? `"나는 ${R[X.c][0]}!" ` : ''}${X.t}${X.aim ? ` → ${K.nm(G, a.j)}` : ''}`); askBlock(G); return true;
    }
    if (G.stage === 'resp') {
      const X = A[G.A.k], by = G.A.by;
      if (a.do === 'ok') { G.ans.push(i); if (!respond(G).length) resolve(G); return true; }
      if (a.do === 'no' && X.c != null && !G.A.ok) { if (G.D[by].h.includes(X.c)) { K.say(G, `${nm} 님의 의심이 틀렸어요! 정말 ${R[X.c][0]}{이었}어요.`); swap(G, by, X.c); lose(G, i, 'proceed'); } else { K.say(G, `들켰다! ${K.nm(G, by)} 님은 ${R[X.c][0]} 카드가 없었어요.`); G.D[by].c += X.cost || 0; lose(G, by, 'end'); } return true; }
      if (a.do === 'block' && X.block?.includes(a.c) && (!X.aim || G.A.j === i)) { G.B = { by: i, c: a.c }; G.ans = []; G.stage = 'block'; K.say(G, `${nm} 님: "나는 ${R[a.c][0]}! 막을게요."`); return true; }
    }
    if (G.stage === 'block') {
      const b = G.B; if (a.do === 'ok') { G.ans.push(i); if (!this.todo(G).length) { K.say(G, '막는 데 성공했어요.'); turn(G); } return true; }
      if (a.do === 'no') { if (G.D[b.by].h.includes(b.c)) { K.say(G, `${nm} 님의 의심이 틀렸어요! 정말 ${R[b.c][0]}{이었}어요.`); swap(G, b.by, b.c); lose(G, i, 'end'); } else { K.say(G, `들켰다! ${K.nm(G, b.by)} 님은 ${R[b.c][0]} 카드가 없었어요.`); lose(G, b.by, 'resolve'); } return true; }
    }
    if (G.stage === 'lose' && a.do === 'lose' && d.h.includes(a.c)) { drop(G, i, a.c); cont(G); return true; }
    if (G.stage === 'ex' && a.do === 'keep' && a.x?.length === G.keep && new Set(a.x).size === G.keep && a.x.every(k => d.h[k] != null)) { G.deck = shuffle([...G.deck, ...d.h.filter((_, k) => !a.x.includes(k))]); d.h = a.x.map(k => d.h[k]); turn(G); return true; }
  },
  view: (G, i) => ({ h: G.D[i].h, D: G.D.map(d => [d.c, d.h.length, d.up]), A: G.A, B: G.B, L: G.L, keep: G.keep, sim: G.stage === 'resp' || G.stage === 'block' }),
  html(V, u) {
    const m = u.m, cd = (c, o = {}) => u.c(R[c][0], { c: R[c][1], k: 'w', ...o }), oth = V.P.map((_, j) => j).filter(j => j !== V.me && V.D[j][1]);
    const ppl = u.ppl(i => `<span>${V.D[i][1] ? `동전 ${V.D[i][0]}` : '탈락'}</span>${u.row([...K.times(V.D[i][1], () => u.back('', { k: 'sm' })), ...V.D[i][2].map(c => cd(c, { k: 'sm dim' }))])}`, V.over ? [] : V.stage === 'lose' ? [V.L] : V.stage === 'block' ? [V.B.by] : [V.t]);
    if (V.over) return ppl; const c = V.D[V.me][0]; let x;
    if (V.stage === 'act') x = u.turn() + (V.mine ? `<div class="act">${Object.entries(A).map(([k, X]) => u.sel(`${X.t}${X.c != null ? `<br><small>${R[X.c][0]}</small>` : ''}`, { k }, m.k === k, { dis: X.cost > c || c >= 10 && k !== 'coup' })).join('')}</div>${m.k && A[m.k].aim ? `<p>누구에게 할까요?</p>${u.row(oth.map(j => u.sel(u.nm(j), { j }, m.j === j)))}` : ''}${u.btn('하기', { do: 'act', k: m.k, j: m.j }, { k: 'go wide', dis: !m.k || A[m.k].aim && m.j == null })}` : '');
    else if (V.stage === 'resp') { const X = A[V.A.k]; x = `<h2>${u.nm(V.A.by)} 님: ${X.c != null ? `"나는 ${R[X.c][0]}!"` : ''} ${X.t}${X.aim ? ` → ${u.who(V.A.j)}` : ''}</h2>${V.mine ? `<div class="act">${u.btn('괜찮아요', { do: 'ok' }, { k: '' })}${X.c != null && !V.A.ok ? u.btn('의심!', { do: 'no' }) : ''}${X.block && (!X.aim || V.A.j === V.me) ? X.block.map(b => u.btn(`${R[b][0]}{으로} 막기`, { do: 'block', c: b }, { k: 'sub' })).join('') : ''}</div>` : '<p>다른 사람들의 대답을 기다려요.</p>'}`; }
    else if (V.stage === 'block') x = `<h2>${u.nm(V.B.by)} 님: "나는 ${R[V.B.c][0]}! 막을게요."</h2>${V.mine ? `<div class="act">${u.btn('괜찮아요', { do: 'ok' }, { k: '' })}${u.btn('의심!', { do: 'no' })}</div>` : '<p>다른 사람들의 대답을 기다려요.</p>'}`;
    else if (V.stage === 'lose') x = V.mine ? `<h2>잃을 카드를 골라요</h2>${u.row(V.h.map(c => cd(c, { a: { do: 'lose', c } })))}` : `<h2>${u.nm(V.L)} 님이 잃을 카드를 고르고 있어요</h2>`;
    else { const p = m.x || []; x = V.mine ? `<h2>가질 카드 ${V.keep}장을 골라요</h2>${u.row(V.h.map((c, k) => cd(c, { t: ['x', k, V.keep], on: p.includes(k) })))}${u.btn('정하기', { do: 'keep', x: p }, { k: 'go wide', dis: p.length !== V.keep })}` : `<h2>${u.nm(V.t)} 님이 카드를 바꾸고 있어요</h2>`; }
    return x + ppl + (V.stage === 'ex' && V.mine ? '' : u.box('내 카드', u.row(V.h.map(c => cd(c, { k: 'big w', u: '' }))) || '')) + `<details class="rules surf"><summary>인물 설명</summary><table class="tbl">${R.map(r => `<tr><td><b>${r[0]}</b></td><td style="font-weight:500;text-align:left">${r[2]}</td></tr>`).join('')}</table></details>`;
  },
});
}
