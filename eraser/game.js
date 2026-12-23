/* 이레이저: 힌트를 하나씩 지우며 넘기는 낱말 맞히기 */
{
const own = (G, i) => (i - G.step + G.N * 9) % G.N;             // 지금 내가 들고 있는 판의 주인
const deal = G => { const C = Object.entries(ERASER_WORDS); G.D.forEach(d => { d.card = C.map(([c, L]) => { let w; do w = K.one(L); while (G.used.includes(w) && G.used.length < 100); G.used.push(w); return [c, w]; }); d.w = null; d.ok = false; d.ans = {}; }); G.step = 0; G.stage = 'write'; };
const passOn = G => { G.step++; G.D.forEach(d => d.ok = false); if (G.step < G.N) { G.stage = 'pass'; return; } G.J = []; G.D.forEach((d, j) => Object.entries(d.ans).forEach(([i, t]) => { d.ans[i] = { t, y: t !== '' && normText(t) === normText(d.w[1]) }; if (t && !d.ans[i].y) G.J.push({ j, i: +i, y: 0, n: 0 }); })); if (G.J.length) G.stage = 'judge'; else end(G); };
const end = G => { G.J.forEach(q => { if (q.y * 2 > G.N - 1) G.D[q.j].ans[q.i].y = true; }); G.D.forEach((d, j) => Object.entries(d.ans).forEach(([i, a]) => { if (a.y) { G.D[i].pts++; d.pts++; } })); G.stage = 'end'; };
kit({
  key: 'eraser', title: '이레이저', min: 3, max: 8,
  rules: ['모두 낱말 카드에서 정답 하나를 고르고, 사람 수만큼 힌트를 써요. 정답에 들어 있는 말은 쓸 수 없어요.', '다 쓰면 판을 다음 사람에게 한꺼번에 넘겨요.', '받은 판의 힌트를 보고 답을 몰래 적은 뒤, 힌트를 하나 지우고 다시 넘겨요. 뒤로 갈수록 힌트가 줄어들어요!', '어떤 힌트를 지울지가 작전이에요. 쉬운 힌트를 지우면 다음 사람이 어려워져요.', '판이 한 바퀴 돌면 정답을 공개해요. 글자가 다른 답은 답을 쓴 사람을 뺀 모두가 투표해요. 절반이 넘게 인정해야 정답이고, 동점이면 인정되지 않아요.', '맞힌 사람은 1점, 문제를 낸 사람은 맞힌 사람 한 명당 1점이에요.'],
  options: [{ key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [3, '3번'], [5, '5번']], def: 2 }, { key: 'cat', label: '갈래', values: [[1, '보여 주기'], [0, '숨기기 (어려움)']], def: 1 }],
  setup(G) { G.used = []; G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.rd >= G.cfg.rounds) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.D.flatMap((d, i) => d.ok ? [] : [i]),
  moves(G, i) { if (G.stage === 'write') return [Object.assign({ do: 'write', c: K.R(5) }, ...K.times(G.N, k => ({ ['h' + k]: '힌트' + k })))]; if (G.stage === 'judge') return [{ do: 'judge', y: G.J.flatMap((q, k) => K.R(2) && q.i !== i ? [k] : []) }]; const b = G.D[own(G, i)]; return [{ do: 'pass', t: K.R(2) ? b.w[1] : '엉뚱', x: K.one(b.h.flatMap((t, k) => t ? [k] : [])) }]; },
  pass(G, i) { if (G.stage !== 'judge') return false; G.D[i].ok = true; if (G.D.every(x => x.ok)) end(G); return true; },
  act(G, i, a) {
    const d = G.D[i], all = () => G.D.every(x => x.ok);
    if (G.stage === 'write' && a.do === 'write') { const w = d.card[a.c]; if (!w) return '정답으로 할 낱말을 골라요.'; const h = K.times(G.N, k => cut(a['h' + k], 12)), W = normText(w[1]); if (h.some(t => !normText(t))) return `힌트 ${G.N}개를 모두 써 주세요.`; if (h.some(t => normText(t).includes(W) || W.includes(normText(t)) && normText(t).length > 1)) return '정답에 들어 있는 말은 쓸 수 없어요.'; if (new Set(h.map(normText)).size < G.N) return '같은 힌트를 두 번 쓸 수 없어요.'; d.w = w; d.h = h; d.h0 = [...h]; d.ok = true; if (all()) passOn(G); return true; }
    if (G.stage === 'pass' && a.do === 'pass') { const b = G.D[own(G, i)], last = G.step === G.N - 1; if (!last && !b.h[a.x]) return '지울 힌트를 하나 골라요.'; b.ans[i] = cut(a.t, 14); if (!last) b.h[a.x] = ''; d.ok = true; if (all()) passOn(G); return true; }
    if (G.stage === 'judge' && a.do === 'judge') { G.J.forEach((q, k) => { if (q.i !== i) a.y?.includes(k) ? q.y++ : q.n++; }); d.ok = true; if (all()) end(G); return true; }
  },
  score: G => ({ label: `${G.rd}/${G.cfg.rounds}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view(G, i) {
    const d = G.D[i], V = { ok: d.ok, k: G.rd + G.stage + G.step, mk: [i, G.rd, G.stage, G.step].join('|'), n: 0, step: G.step, go: G.rd >= G.cfg.rounds ? '최종 결과 보기' : '다음 라운드' };
    if (G.stage === 'write') V.card = d.card; if (G.stage === 'pass') { const j = own(G, i), b = G.D[j]; V.j = j; V.h = b.h; V.c = G.cfg.cat ? b.w[0] : ''; V.last = G.step === G.N - 1; }
    if (G.stage === 'judge') V.J = G.J.map(q => [q.i, G.D[q.j].w[1], G.D[q.j].ans[q.i].t]); if (G.stage === 'end') V.B = G.D.map(b => ({ w: b.w[1], h: b.h0.map((t, k) => [t, !b.h[k]]), a: Object.entries(b.ans).map(([j, x]) => [+j, x.t, x.y]) })); return V;
  },
  html(V, u) {
    if (V.over) return ''; const m = u.m, wait = '<h2>다 했어요</h2><p>모두 끝나면 판을 넘겨요.</p>';
    if (V.stage === 'write') return V.ok ? wait : `<h2>정답을 고르고 힌트를 써요</h2>${u.row(V.card.map(([c, w], k) => u.c(w, { u: c, k: 'w', c: ['p', 'g', 'b', 'o', 'r'][k], s: { c: k }, on: m.c === k })))}${m.c != null ? u.form(Object.assign({ do: 'write', c: m.c }, ...V.P.map((_, k) => ({ ['h' + k]: '$h' + k }))), `<div class="names">${V.P.map((_, k) => u.input('h' + k, `힌트 ${k + 1}`, { max: 12 })).join('')}</div>`, '다 썼어요') : ''}`;
    if (V.stage === 'pass') return V.ok ? wait : `<p class="mini">${V.step}번째 넘기기 · ${u.nm(V.j)} 님의 판${V.c ? ` · 갈래: <b>${V.c}</b>` : ''}</p><h2>정답은 무엇일까요?</h2>${u.row(V.h.map((t, k) => t ? u.c(u.esc(t), { k: 'w', c: m.x === k ? 'r' : 'b', s: V.last ? null : { x: k }, on: m.x === k, u: m.x === k ? '지울 힌트' : '' }) : u.back('지움', { k: 'w dim' })))}${u.form({ do: 'pass', t: '$t', x: m.x }, `${V.last ? '' : `<p>${m.x == null ? '지울 힌트를 하나 눌러요.' : '표시한 힌트를 지우고 넘겨요.'}</p>`}${u.input('t', '내 답 (모르면 비워도 돼요)')}`, V.last ? '답 내기' : '지우고 넘기기')}`;
    if (V.stage === 'judge') { const mine = V.J.map((q, k) => k).filter(k => V.J[k][0] !== V.me), y = mine.filter(k => m['v' + k] === 1), done = mine.every(k => m['v' + k] != null); return V.ok ? '<h2>투표했어요</h2><p>모두 투표하면 점수를 계산해요.</p>' : `<h2>이 답을 인정할까요?</h2><p>답마다 인정이나 오답을 골라요. 모두 골라야 하고, 절반이 넘어야 인정돼요.</p>${V.J.map(([i, w, t], k) => `<div class="kr"><span>정답 <b>${u.esc(w)}</b> → ${u.nm(i)}: <b>${u.esc(t)}</b></span>${i === V.me ? '<span class="mini">내 답</span>' : u.sel('인정', { ['v' + k]: 1 }, m['v' + k] === 1) + u.sel('오답', { ['v' + k]: 0 }, m['v' + k] === 0)}</div>`).join('')}${u.btn('투표 끝', { do: 'judge', y }, { k: 'go wide', dis: !done })}`; }
    return `<h2>정답 공개</h2>${V.B.map((b, j) => u.box(`${u.nm(j)} 님의 문제`, `<p><b style="font-size:22px">${u.esc(b.w)}</b></p><p class="mini">${b.h.map(([t, x]) => x ? `<s>${u.esc(t)}</s>` : u.esc(t)).join(' · ')}</p><ul class="chips">${b.a.map(([i, t, y]) => `<li class="${y ? 'now' : ''}">${u.nm(i)}: ${u.esc(t || '모름')}</li>`).join('')}</ul>`)).join('')}`;
  },
});
}
