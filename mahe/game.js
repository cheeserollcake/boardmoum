/* 마헤: 거북이를 타고 섬을 돌며 알 모으기 */
{
const C = ['r', 'b', 'g', 'o', 'p', 't', 'k'], END = 21;
const under = (G, x) => { const s = G.S.find(s => s.includes(x)); return s.slice(s.indexOf(x)); };
const begin = G => { G.x = (G.x + 1) % G.T.length; G.dice = []; G.t = G.T[G.x].o; G.stage = 'roll'; };
function done(G) {
  const mv = under(G, G.x), s = G.S.find(s => s.includes(G.x)), a = G.T[G.x].p, sum = K.sum(G.dice), top = G.T[mv.at(-1)].o;
  const drop = () => { s.splice(s.indexOf(G.x)); G.S = G.S.filter(z => z.length); };
  if (sum > 7) { drop(); mv.forEach(x => { G.T[x].p = 0; G.S.push([x]); }); K.say(G, `합이 ${sum}! 7을 넘어서 처음 자리로 돌아가요.`); return begin(G); }
  const d = sum * G.dice.length; let p = a + d; const lap = Math.floor(p / END) > Math.floor(a / END); while (p > END) p -= END; drop();
  const to = G.S.find(z => G.T[z[0]].p === p); mv.forEach(x => G.T[x].p = p); if (to) to.push(...mv); else G.S.push(mv);
  K.say(G, `${K.nm(G, G.T[G.x].o)} 님의 거북이가 ${d}칸 갔어요.${mv.length > 1 ? ` 위에 탄 거북이 ${mv.length - 1}마리도 함께!` : ''}`);
  if (lap) { const e = G.eggs.length ? G.eggs.shift() : 7; G.D[top].e += e; G.D[top].n++; K.say(G, `${K.nm(G, top)} 님이 알 ${e}개를 얻었어요!`); if (e === 7) return K.finish(G, G.D.map(x => x.e), { unit: '개', tie: G.D.map(x => x.n) }); }
  begin(G);
}
kit({
  key: 'mahe', title: '마헤', min: 2, max: 7, open: true,
  rules: ['거북이를 움직여 21칸짜리 섬을 한 바퀴 돌 때마다 알을 얻어요.', '주사위를 1개부터 3개까지 하나씩 굴려요. 합이 7을 넘으면 처음 자리로 돌아가요!', '1개 굴리면 나온 수만큼, 2개면 합의 2배, 3개면 합의 3배를 가요.', '다른 거북이가 있는 칸에 멈추면 그 위에 올라타요. 아래 거북이가 움직이면 위에 탄 거북이도 함께 가요.', '더 굴릴지는 맨 위에 탄 거북이의 주인이 정해요. 알도 맨 위 거북이의 주인이 받아요.', '알 카드가 모두 없어진 뒤, 마지막으로 도착한 거북이가 알 7개를 얻고 끝나요. 두세 명이면 거북이를 2마리씩 움직여요.'],
  options: [{ key: 'eggs', label: '알 카드', values: [[10, '10장'], [15, '15장'], [20, '20장']], def: 15 }],
  setup(G) { G.T = K.times(G.N * (G.N < 4 ? 2 : 1), i => ({ o: i % G.N, p: 0 })); G.S = G.T.map((_, i) => [i]); G.eggs = shuffle(K.range(1, 6).flatMap(n => [n, n, n, n])).slice(0, G.cfg.eggs); G.D.forEach(d => { d.e = 0; d.n = 0; }); G.x = -1; begin(G); },
  todo: G => [G.t], moves: G => G.stage === 'roll' ? [{ do: 'roll' }] : [{ do: 'roll' }, { do: 'go' }],
  act(G, i, a) {
    if (a.do === 'roll') { G.dice.push(1 + K.R(6)); if (K.sum(G.dice) >= 7 && (K.sum(G.dice) > 7 || G.dice.length === 3) || G.dice.length === 3) done(G); else { G.stage = 'more'; G.t = G.T[under(G, G.x).at(-1)].o; } return true; }
    if (a.do === 'go' && G.stage === 'more') { done(G); return true; }
  },
  score: G => ({ label: '알', each: G.players.map((p, i) => [p.name, G.D[i].e]) }),
  view: G => ({ T: G.T, S: G.S, x: G.x, dice: G.dice, egg: G.eggs[0] ?? 7, left: G.eggs.length }),
  html(V, u) {
    const sum = K.sum(V.dice), tk = x => `<i class="tt${x === V.x && !V.over ? ' now' : ''}" style="--c:${K.col[C[V.T[x].o]]}">${u.nm(V.T[x].o).slice(0, 2)}</i>`, at = p => V.S.filter(s => V.T[s[0]].p === p).map(s => `<span class="st">${[...s].reverse().map(tk).join('')}</span>`).join('');
    const isle = `<div class="isle">${K.range(1, END).map(p => { const r = p <= 7 ? [1, p] : p <= 11 ? [p - 6, 7] : p <= 17 ? [5, 18 - p] : [22 - p, 1]; return `<div style="grid-area:${r[0]}/${r[1]}" class="${p === END ? 'egg' : ''}"><small>${p}</small>${at(p)}</div>`; }).join('')}<div class="sea"><b>${V.over ? '끝!' : `알 ${V.egg}개`}</b><small>남은 알 카드 ${V.left}장</small><p>출발 자리</p><div class="kr mid">${at(0)}</div></div></div>`;
    if (V.over) return isle; const ow = V.T[V.x].o;
    return `<h2>${u.nm(ow)} 님의 거북이 차례</h2>` + (V.stage === 'more' ? `${u.row(V.dice.map(d => u.die(d)))}<p>합 ${sum} → 지금 가면 <b>${sum * V.dice.length}칸</b>${V.t !== ow ? `. 위에 탄 ${u.nm(V.t)} 님이 정해요.` : ''}</p>` : '') + (V.mine ? `<div class="act">${u.btn(V.dice.length ? '더 굴리기' : '주사위 굴리기', { do: 'roll' })}${V.dice.length ? u.btn('이만큼 가기', { do: 'go' }, { k: '' }) : ''}</div>` : '') + isle;
  },
});
}
