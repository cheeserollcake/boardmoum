/* 셈셈 시리즈가 함께 쓰는 도구: 숫자판, 연산 카드, 그리고 '먼저 맞히기' 게임 틀 */
const SEM = {
  // 숫자판. 누른 값은 m.v에 모임
  pad(u, a, o = {}) {
    const v = String(u.m.v ?? ''), key = (t, s, l) => `<button class="sm-k" data-s="${K.J({ v: s })}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`;
    return `<div class="sm-pad ${o.off ? 'off' : ''}" ${o.off ? 'inert' : ''}><div class="sm-an">${o.q ? `<b>${o.q}</b>` : ''}<output>${v || '?'}</output></div><div class="sm-ks">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => key(n, (v === '0' ? '' : v) + n).replace('data-s', v.length >= (o.max || 3) ? 'disabled data-s' : 'data-s')).join('')}${key('지움', v.slice(0, -1), '한 글자 지우기')}</div></div>${u.btn(o.t || '정답!', { do: 'ans', ...a, v: v === '' ? null : +v }, { k: 'go wide', dis: v === '' || o.off })}`;
  },
  // 몫과 나머지처럼 답이 두 개인 숫자판. 누른 값은 m.v와 m.w에, 고른 칸은 m.f에 모임
  pad2(u, a, names, t, q = '') {
    const f = u.m.f || 'v', v = String(u.m[f] ?? ''), key = (x, s, l) => `<button class="sm-k" data-s="${K.J({ [f]: s })}" ${v.length >= 2 && s.length > 2 ? 'disabled' : ''} ${l ? `aria-label="${l}"` : ''}>${x}</button>`, F = ['v', 'w'], ok = F.every(k => (u.m[k] ?? '') !== '');
    return `<div class="sm-pad"><div class="sm-an dbl">${q ? `<b>${q}</b>` : ''}${F.map((k, j) => `<button class="${f === k ? 'on' : ''}" data-s="${K.J({ f: k })}"><small>${names[j]}</small><b>${u.m[k] || '?'}</b></button>`).join('')}</div><div class="sm-ks">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => key(n, (v === '0' ? '' : v) + n)).join('')}${key('지움', v.slice(0, -1), '한 글자 지우기')}</div></div>${f === 'v' ? `<button class="btn go wide" data-s="${K.J({ f: 'w' })}" ${v === '' ? 'disabled' : ''}>${names[1]} 쓰기</button>` : u.btn(t, { do: 'ans', ...a, v: +(u.m.v || 0), w: +(u.m.w || 0) }, { k: 'go wide', dis: !ok })}`;
  },
  road(n, per, f, o = {}) {                                // 구불구불한 길. f(칸) → 칸 안의 내용
    const rows = Math.ceil(n / per); return `<div class="sm-road ${o.k || ''}" style="--per:${per};aspect-ratio:${per}/${(rows * (o.h || 1)).toFixed(2)}">${K.times(n, c => { const r = Math.floor(c / per), x = c % per; return `<div style="left:${(r % 2 ? per - 1 - x : x) / per * 100}%;bottom:${r / rows * 100}%;height:${100 / rows}%">${f(c + 1)}</div>`; }).join('')}</div>`;
  },
  C: ['#e23b3b', '#2b78d8', '#2f9e4f', '#e58a00', '#8b4fc4', '#0f8f98'],
};
/* 먼저 맞히기: make(G) 문제, ok(Q, v) 맞았는지, hide(Q) 보여 줄 것, face(q, V, u) 문제 그림, pad(q, V, u) 답하는 곳,
   ans(Q) 정답, say(Q) 정답 글. retry면 틀려도 다시, road면 이긴 만큼 말이 나아감 */
function speedKit(o) {
  const ask = G => { G.Q = o.make(G); G.out = []; G.ok = null; G.stage = 'play'; }, done = G => o.done ? o.done(G) ?? G.rd >= G.cfg.cnt : o.road ? Math.max(...G.D.map(d => d.pts)) >= o.road : G.rd >= G.cfg.cnt;
  kit({
    lib: { ans: o.ans, ok: o.ok, ...o.lib }, key: o.key, title: o.title, min: o.min ?? 1, max: o.max ?? 6, quiet: true, rules: o.rules, noLocal: true, logs: 0,
    options: [...(o.options || []), ...(o.road ? [] : [{ key: 'cnt', label: '문제 수', values: [[5, '5문제'], [10, '10문제'], [15, '15문제']], def: o.def || 10, when: o.when }])],
    setup(G) { G.D.forEach(d => d.pts = 0); G.used = []; ask(G); },
    next(G) { if (done(G)) return K.finish(G, G.D.map(d => d.pts), { unit: o.road ? '칸' : '장' }); G.rd++; ask(G); },
    todo: G => G.D.flatMap((_, i) => G.out.includes(i) ? [] : [i]),
    moves: () => [], pass(G, i) { if (o.skip?.(G, i)) return true; G.out.push(i); if (G.out.length === G.N) { G.ok = -1; G.stage = 'end'; } return true; },
    free: o.free, act(G, i, a) {
      const z = o.extra?.(G, i, a); if (z != null) return z; if (a.do !== 'ans') return false; if (!o.ok(G.Q, a.v, G)) { const rt = typeof o.retry === 'function' ? o.retry(G) : o.retry; if (rt) return rt; G.out.push(i); if (G.out.length === G.N) { G.ok = -1; G.stage = 'end'; } return true; }
      G.ok = i; G.sol = a.v; G.D[i].pts += o.gain ? o.gain(G.Q, a.v, G) : 1; if (o.jump) G.D[i].pts = o.jump(G.D[i].pts); if (o.road) G.D[i].pts = Math.min(o.road, G.D[i].pts); G.stage = 'end'; return true;
    },
    score: G => ({ label: o.road ? `${G.rd}번째 문제` : o.lab?.(G) ?? `${G.rd}/${G.cfg.cnt}문제`, each: G.D.map((d, i) => [K.nm(G, i), d.pts]) }),
    view: (G, i) => ({ q: G.stage === 'over' ? null : o.hide(G.Q, G), out: G.out, ok: G.ok, S: G.D.map(d => d.pts), ans: G.stage === 'end' ? o.say(G.Q, G) : null, sol: G.stage === 'end' ? o.ans(G.Q, G) : null, ft: G.ft, sim: true, mk: [i, G.rd, G.stage, G.out.includes(i), o.mk?.(G)].join('|'), go: done(G) ? '최종 결과 보기' : '다음 문제' }),
    html(V, u) {
      const end = V.stage === 'end', seat = (i, me) => [`<em>${V.S[i]}${o.road ? '칸' : '장'}</em>${end && V.ok === i ? '<small>먼저 맞혔어요!</small>' : V.out.includes(i) ? '<small>이번 문제 쉬기</small>' : ''}`, o.road ? '' : `<div class="sm-won">${K.times(Math.min(15, V.S[i]), () => '<i></i>').join('')}</div>`, end && V.ok === i ? 'now' : V.out.includes(i) && !end ? 'dim' : ''];
      const map = o.map ? o.map(V, u) : ''; if (V.over) return u.table({ k: 'sm ' + o.key, seat, mid: map, now: [] });
      return u.table({ k: 'sm ' + o.key, seat, now: [], mid: o.face(V.q, V, u) + (end ? u.msg(V.ok >= 0 ? `${u.nm(V.ok)} 님 정답!` : '아무도 못 맞혔어요', V.ans) : V.mine ? '' : u.msg('아쉬워요!', '다음 문제를 기다려요.')) + map, act: V.mine && !end ? o.pad(V.q, V, u) : '' });
    },
  });
}
