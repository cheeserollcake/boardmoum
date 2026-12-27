/* 학교판 클루: 누가, 무엇을, 어디에 숨겼는지 추리하기 */
{
const S = ['김반장', '박체육', '이과학', '최미술', '정음악', '한사서'], W = ['황금 트로피', '학급 저금통', '방송 마이크', '마술 모자', '보물 지도', '비밀 일기장'], P = ['과학실', '음악실', '미술실', '도서관', '교실', '급식실', '체육관', '보건실', '운동장'];
const ALL = [...S, ...W, ...P], dist = (a, b) => Math.abs((a / 3 | 0) - (b / 3 | 0)) + Math.abs(a % 3 - b % 3), SECRET = { 0: 8, 8: 0, 2: 6, 6: 2 };
const SCC = ['#d8354f', '#2f6fd0', '#2f9e4f', '#e09b00', '#7a4fc4', '#0f8f98'];
const begin = (G, i) => { G.t = i; G.dice = [1 + K.R(6), 1 + K.R(6)]; G.rk = K.rk(); G.stage = 'move'; G.ask = null; }, can = (G, i) => { const s = Math.max(1, Math.floor(K.sum(G.dice) / 3)), p = G.D[i].p; return K.range(0, 8).filter(r => r !== p && (p < 0 || dist(p, r) <= s || SECRET[p] === r)); };
const pass = G => { const t = K.next(G, G.t, j => !G.D[j].out); if (t < 0) return K.win(G, '아무도 못 맞혔어요!'); begin(G, t); };
kit({
  lib: { can },
  key: 'schoolclue', title: '학교판 클루', min: 3, max: 6, logs: 5,
  rules: ['학교에서 물건이 하나 사라졌어요! 누가(6명), 무엇을(6개), 어디에(9곳) 숨겼는지 추리해요.', '인물·물건·장소 카드에서 한 장씩 몰래 뽑아 정답 봉투에 넣고, 나머지 카드는 모두 나눠 가져요. 내가 가진 카드는 정답이 아니에요!', '차례가 되면 주사위 두 개를 굴려 갈 수 있는 장소로 가요. 네 귀퉁이 장소끼리는 비밀 통로가 있어요.', '도착한 장소에서 "누가, 무엇을, 여기에 숨겼다"고 추리해요.', '다음 사람부터 차례로, 그중 한 장이라도 가진 첫 사람이 카드 한 장을 추리한 사람에게만 몰래 보여 줘요.', '추리 수첩에 표시하면서 정답을 좁혀요. 카드를 누르면 표시가 ✕ → ? → ○로 바뀌어요.', '정답을 알겠으면 내 차례에 마지막 추리를 해요. 맞으면 승리! 틀리면 탈락하고 카드만 보여 줘요.'],
  setup(G) { G.ans = [K.R(6), 6 + K.R(6), 12 + K.R(9)]; const c = shuffle(K.range(0, 20).filter(x => !G.ans.includes(x))); G.D.forEach((d, i) => { d.h = c.filter((_, k) => k % G.N === i).sort((a, b) => a - b); d.p = -1; d.out = false; d.mk = {}; d.h.forEach(x => d.mk[x] = 4); d.note = ''; }); begin(G, 0); },
  todo: G => [G.stage === 'show' ? G.who : G.t], free: (G, i, a) => a.do === 'mark',
  moves(G, i) { const d = G.D[i], un = L => { const u = L.filter(x => (d.mk[x] || 0) !== 4 && (d.mk[x] || 0) !== 1); return K.one(u.length ? u : L); }; if (G.stage === 'move') return can(G, i).map(r => ({ do: 'go', r })); if (G.stage === 'ask') return [{ do: 'ask', s: un(K.range(0, 5)), w: un(K.range(6, 11)) }]; if (G.stage === 'show') return G.ask.filter(x => d.h.includes(x)).map(x => ({ do: 'show', x })); const c = [K.range(0, 5), K.range(6, 11), K.range(12, 20)].map(L => L.filter(x => d.mk[x] !== 4)); return c.every(L => L.length === 1) || K.R(60) === 0 ? [{ do: 'solve', s: c[0][0], w: c[1][0], r: c[2][0] }] : [{ do: 'end' }]; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (a.do === 'mark') { if (!(a.x >= 0 && a.x < 21) || d.mk[a.x] === 4) return false; d.mk[a.x] = ((d.mk[a.x] || 0) + 1) % 4; return 2; }
    if (G.stage === 'move' && a.do === 'go' && can(G, i).includes(a.r)) { d.p = a.r; G.stage = 'ask'; return true; }
    if (G.stage === 'ask' && a.do === 'ask' && a.s >= 0 && a.s < 6 && a.w >= 6 && a.w < 12) { G.ask = [a.s, a.w, 12 + d.p]; K.say(G, `${nm} 님: ${S[a.s]}이(가) ${W[a.w - 6]}을(를) ${P[d.p]}에!`.replace('이(가)', (S[a.s].at(-1).charCodeAt(0) - 44032) % 28 ? '이' : '가').replace('을(를)', (W[a.w - 6].at(-1).charCodeAt(0) - 44032) % 28 ? '을' : '를')); for (let k = 1; k < G.N; k++) { const j = (i + k) % G.N; if (G.ask.some(x => G.D[j].h.includes(x))) { G.who = j; G.stage = 'show'; return true; } } K.say(G, '아무도 카드를 보여 주지 못했어요!'); d.note = '아무에게도 이 카드들이 없어요!'; G.stage = 'done'; return true; }
    if (G.stage === 'show' && a.do === 'show' && G.ask.includes(a.x) && d.h.includes(a.x)) { const e = G.D[G.t]; e.mk[a.x] = 4; e.note = `${nm} 님이 '${ALL[a.x]}' 카드를 보여 줬어요.`; K.say(G, `${nm} 님이 카드 한 장을 몰래 보여 줬어요.`); G.stage = 'done'; return true; }
    if (['move', 'done'].includes(G.stage) && a.do === 'solve') { if (!(a.s >= 0 && a.s < 6 && a.w >= 6 && a.w < 12 && a.r >= 12 && a.r < 21)) return '세 가지를 모두 골라요.'; if ([a.s, a.w, a.r].every((x, k) => x === G.ans[k])) K.win(G, `${nm} 님이 사건을 해결했어요!`); else { d.out = true; K.say(G, `${nm} 님의 마지막 추리가 틀렸어요.`); d.note = ''; pass(G); } return true; }
    if (G.stage === 'done' && a.do === 'end') { d.note = ''; pass(G); return true; }
  },
  view: (G, i) => ({ h: G.D[i].h, mk2: G.D[i].mk, note: G.D[i].note, dice: G.dice, rk: G.rk, go2: G.stage === 'move' && G.t === i ? can(G, i) : [], at: G.D.map(d => d.p), O: G.D.map(d => d.out), ask: G.ask, who: G.who, ans: G.stage === 'over' ? G.ans : null }),
  html(V, u) {
    const m = u.m, MK = ['', '✕', '?', '○', '✕'], map = `<div class="sch-k">${V.P.map((_, i) => `<span data-p="${i}">${V.at[i] < 0 ? K.wk(K.pawn(SCC[i], ''), i, -1) : K.pawn(SCC[i], '')}${u.nm(i)}</span>`).join('')}</div><div class="school">${P.map((p, r) => { const can = V.go2.includes(r); return `<button ${can ? `data-a="${K.J({ do: 'go', r })}"` : 'disabled'} data-cell="${r}" class="${can ? 'can' : ''}"><b>${p}</b><span class="sch-w">${V.at.map((x, i) => x === r ? K.wk(K.pawn(SCC[i], u.nm(i)), i, r, 'data-grid="3"') : '').join('')}</span></button>`; }).join('')}</div>`;
    if (V.ans) return u.box('정답', `<p class="big">${S[V.ans[0]]} · ${W[V.ans[1] - 6]} · ${P[V.ans[2] - 12]}</p>`) + map;
    const book = u.box('추리 수첩 (나만 보여요)', [['누가', 0, 6], ['무엇을', 6, 12], ['어디에', 12, 21]].map(([t, a, b]) => `<p class="mini">${t}</p><div class="book">${K.range(a, b - 1).map(x => `<button data-a="${K.J({ do: 'mark', x })}" ${V.mk2[x] === 4 ? 'disabled' : ''} class="m${V.mk2[x] || 0}"><b>${MK[V.mk2[x] || 0]}</b>${ALL[x]}${V.h.includes(x) ? '<small>내 카드</small>' : ''}</button>`).join('')}</div>`).join(''));
    const pick = (L, k, off) => u.row(L.map((t, x) => u.sel(t, { [k]: x + off }, m[k] === x + off))), solo = m.solve && V.mine && ['move', 'end', 'done'].includes(V.stage), solve = u.sel('마지막 추리 하기', { solve: true }, false);
    const note = V.note ? `<div class="tip"><b>${u.esc(V.note)}</b></div>` : ''; let h = u.turn(V.O[V.me] ? '나는 탈락했어요. 카드만 보여 줘요.' : ''), d = '';
    /* 안내와 고르는 것은 모두 같은 칸(sch-d)에. 지도와 수첩은 움직이지 않음 */
    if (solo) d = `<b>마지막 추리 (틀리면 탈락!)</b>${pick(S, 's', 0)}${pick(W, 'w', 6)}${pick(P, 'r', 12)}<div class="act" data-stay>${u.btn('이게 정답이야!', { do: 'solve', s: m.s, w: m.w, r: m.r }, { dis: m.s == null || m.w == null || m.r == null })}${u.sel('취소', { solve: false }, false)}</div>`;
    else if (V.stage === 'move') d = `<div class="kr" data-dice="${V.rk}" data-by="${V.t}">${V.dice.map(x => u.die(x)).join('')}</div>` + (V.mine ? `<p>주황 테두리 장소 가운데 갈 곳을 눌러요.</p><div class="act" data-stay>${solve}</div>` : `<p>갈 곳을 고르고 있어요.</p>`);
    else if (V.stage === 'ask') d = V.mine ? `<b>${P[V.at[V.me]]}에서 추리해요. 누가, 무엇을?</b>${pick(S, 's', 0)}${pick(W, 'w', 6)}<div class="act" data-stay>${u.btn('추리하기', { do: 'ask', s: m.s, w: m.w }, { k: 'go', dis: m.s == null || m.w == null })}</div>` : '<p>누가, 무엇을 숨겼는지 추리하고 있어요.</p>';
    else if (V.stage === 'show') { h = V.mine ? `<h2>${u.nm(V.t)} 님에게 보여 줄 카드</h2>` : `<h2>${u.nm(V.who)} 님이 카드를 고르고 있어요</h2>`; d = V.mine ? `<p>한 장만 골라요. ${u.nm(V.t)} 님만 볼 수 있어요.</p><div class="row" data-stay>${V.ask.filter(y => V.h.includes(y)).map(y => u.c(ALL[y], { k: 'w big', c: 'b', a: { do: 'show', x: y } })).join('')}</div>` : `<p>추리한 내용</p><p class="big">${V.ask.map(y => ALL[y]).join(' · ')}</p>`; }
    else d = V.mine ? note + `<div class="act" data-stay>${u.btn('차례 끝내기', { do: 'end' })}${solve}</div>` : '<p>수첩에 적고 차례를 마쳐요.</p>';
    return `<div class="sch-hd">${h}</div><div class="sch"><div class="sch-m">${map}</div><div class="sch-d">${d}</div><div class="bk">${book}</div></div>`;
  },
});
}
