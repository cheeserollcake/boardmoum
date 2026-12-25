/* 셈셈 롤러코스터: 숫자 카드와 기호로 정답 타일의 수를 만들기 */
{
const pri = { '+': 1, '-': 1, '*': 2, '/': 2 }, SH = { '+': '+', '-': '−', '*': '×', '/': '÷', '(': '(', ')': ')' }, BLUE = [2, 5, 7, 11, 17, 23, 31], num = () => 1 + K.R(9);
function calc(E) {                                        // 식 계산. 잘못된 식이면 null
  const o = [], v = []; let want = true; const ap = () => { const p = o.pop(), b = v.pop(), a = v.pop(); if (a == null || b == null || p === '/' && !b) return false; v.push(p === '+' ? a + b : p === '-' ? a - b : p === '*' ? a * b : a / b); return true; };
  for (const x of E) { if (typeof x === 'number') { if (!want) return null; v.push(x); want = false; } else if (x === '(') { if (!want) return null; o.push(x); } else if (x === ')') { if (want) return null; while (o.length && o.at(-1) !== '(') if (!ap()) return null; if (!o.length) return null; o.pop(); } else { if (want) return null; while (o.length && o.at(-1) !== '(' && pri[o.at(-1)] >= pri[x]) if (!ap()) return null; o.push(x); want = true; } }
  if (want) return null; while (o.length) { if (o.at(-1) === '(' || !ap()) return null; } return v.length === 1 ? v[0] : null;
}

const val = (h, E) => { const L = E.filter(x => typeof x === 'number'); return new Set(L).size === L.length && L.every(k => h[k]) ? calc(E.map(x => typeof x === 'number' ? h[x] : x)) : null; };
const fill = G => { if (!G.bag?.length) G.bag = shuffle(K.range(1, 36).filter(n => !G.T.includes(n))); while (G.T.length < 6) G.T.push(G.bag.pop()); }, card = G => { if (!G.R?.length) G.R = shuffle([...Array(12).fill('x'), ...Array(12).fill('c'), ...Array(18).fill('d')]); return G.R.pop(); };
kit({
  lib: { calc, val, BLUE }, key: 'semcoaster', title: '셈셈 롤러코스터', min: 2, max: 4, logs: 3,
  rules: ['가운데에 정답 타일 6개가 놓이고, 모두 수 카드 4장을 가져요. 차례대로 해요.', '내 수 카드와 + − × ÷ ( ) 기호로 정답 타일 하나가 답이 되는 식을 만들어요. 곱셈과 나눗셈을 먼저, 괄호가 있으면 괄호 안을 가장 먼저 계산해요.', '식을 만들면 타일을 가져가고, 쓴 수 카드의 장수만큼 롤러코스터 카드를 뒤집어요. 많이 쓸수록 좋아요!', '롤러코스터 카드: 주사위가 나오면 굴려서 나온 만큼 점수, 수 카드가 나오면 수 카드 2장을 더 받고, 꽝이면 아무 일도 없어요.', '보너스! 나눗셈 기호를 쓰면 +1점, 파란 타일을 가져가면 +2점이에요.', '점수만큼 롤러코스터 길을 나아가요. 30점에 먼저 도착하면 이겨요. (짧은 게임은 20점)', '식을 만들 수 없으면 수 카드를 모두 바꾸고 차례를 넘겨요.'],
  options: [{ key: 'goal', label: '도착 점수', values: [[20, '20점 (짧게)'], [30, '30점']], def: 30 }],
  setup(G) { G.D.forEach(d => { d.at = 0; d.h = K.times(4, num); }); G.T = []; fill(G); G.t = K.R(G.N); G.stage = 'play'; }, next() {},
  todo: G => [G.t], moves: () => [{ do: 'pass' }],
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i); if (a.do === 'pass') { d.h = K.times(4, num); G.res = null; K.say(G, `${nm} 님이 수 카드를 바꿨어요.`); G.t = (i + 1) % G.N; return true; }
    if (a.do !== 'make' || !Array.isArray(a.E) || a.E.length > 24) return false; const v = val(d.h, a.E), k = G.T.findIndex(t => v != null && Math.abs(t - v) < 1e-9); if (v == null) return '식이 완성되지 않았어요.'; if (k < 0) return `답: ${Math.round(v * 100) / 100}. 정답 타일에 없어요.`; const L = a.E.filter(x => typeof x === 'number'); if (L.length < 2) return '수 카드를 2장 넘게 써요.';
    const t = G.T.splice(k, 1)[0], dv = a.E.includes('/') ? 1 : 0, bl = BLUE.includes(t) ? 2 : 0, cs = L.map(() => { const c = card(G); return c === 'd' ? 1 + K.R(6) : c; }), pt = dv + bl + K.sum(cs.filter(c => typeof c === 'number')), s = a.E.map(x => typeof x === 'number' ? d.h[x] : SH[x]).join(' ') + ' = ' + t; d.h = d.h.filter((_, q) => !L.includes(q)); cs.forEach(c => { if (c === 'c') d.h.push(num(), num()); }); d.h = d.h.slice(0, 8); while (d.h.length < 4) d.h.push(num()); d.at = Math.min(G.cfg.goal, d.at + pt); fill(G);
    G.res = { rk: K.rk(), i, s, cs, dv, bl, pt }; K.say(G, `${nm} 님: ${s}, ${pt}점!`); if (d.at >= G.cfg.goal) K.finish(G, G.D.map(x => x.at)); else G.t = (i + 1) % G.N; return true;
  },
  score: G => ({ label: `도착 ${G.cfg.goal}점`, each: G.D.map((d, i) => [K.nm(G, i), d.at]) }),
  view: (G, i) => ({ A: G.D.map(d => d.at), T: G.T, h: G.D[i].h, res: G.res, goal: G.cfg.goal }),
  html(V, u) {
    const m = u.m, E = m.E || [], C = SEM.C, seat = i => [`<em>${V.A[i]}점</em>`, ''], road = SEM.road(V.goal, 10, c => `<b data-cell="${c}" class="${c === V.goal ? 'goal' : ''}">${c === V.goal ? '도착' : c}</b><span>${V.A.map((p, i) => p === c || !p && c === 1 ? K.wk(K.pawn(C[i], u.nm(i)), i, p) : '').join('')}</span>`, { k: 'rail', h: 1.15 }); if (V.over) return u.table({ k: 'co', seat, mid: road });
    const v = E.length ? val(V.h, E) : null, hit = V.T.some(t => v != null && Math.abs(t - v) < 1e-9), T = `<div class="co-t">${V.T.map(n => `<b class="${BLUE.includes(n) ? 'bl' : ''} ${V.mine && v === n ? 'on' : ''}">${n}</b>`).join('')}</div>`, tk = x => typeof x === 'number' ? `<b class="n">${V.h[x]}</b>` : `<b class="o">${SH[x]}</b>`, r = V.res;
    const R = r ? `<div class="co-x" data-dice="${r.rk}" data-by="${r.i}"><b>${u.nm(r.i)} 님: ${r.s}</b><div>${r.cs.map(c => typeof c === 'number' ? `<span class="d">${u.die(c)}</span>` : c === 'c' ? '<span class="c">수 카드<br>2장</span>' : '<span class="x">꽝</span>').join('')}${r.dv ? '<span class="b">나눗셈<br>+1</span>' : ''}${r.bl ? '<span class="b">파란 타일<br>+2</span>' : ''}<strong>${r.pt}점</strong></div></div>` : '';
    const mid = road + T + R + u.msg(u.mineT(), V.mine ? '정답 타일의 수가 답이 되는 식을 만들어요. 파란 타일은 +2점!' : ''), add = x => K.J({ E: [...E, x] }), n = E.filter(x => typeof x === 'number').length;
    const act = !V.mine ? '' : `<div class="co-e">${E.map(tk).join('') || '<span>카드와 기호를 눌러 식을 만들어요</span>'}${v != null ? `<i>= ${Math.round(v * 100) / 100}</i>` : ''}</div><div class="co-k">${V.h.map((x, k) => `<button class="n" ${E.includes(k) ? 'disabled' : `data-s="${add(k)}"`}>${x}</button>`).join('')}</div><div class="co-k">${Object.keys(SH).map(x => `<button class="o" data-s="${add(x)}">${SH[x]}</button>`).join('')}<button class="o" data-s="${K.J({ E: E.slice(0, -1) })}">지움</button></div><div class="act">${u.btn(hit && n > 1 ? `${n}장으로 완성!` : '식 완성하기', { do: 'make', E }, { dis: !hit || n < 2 })}${u.btn('카드 바꾸고 넘기기', { do: 'pass' }, { k: 'sub' })}</div>`;
    return u.table({ k: 'co', seat, mid, act });
  },
});
}
