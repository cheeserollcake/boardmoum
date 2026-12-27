/* 컴퓨터 상대 - 가짜 예술가: 아는 사람은 제목 그림의 윤곽을 한 획씩, 가짜는 이미 그린 것에 덧붙임 */
BOT.fakeartist = {
  words: 1,
  delay: G => G.stage === 'draw' ? 2600 + B.R(1800) : G.stage === 'vote' ? 3000 + B.R(3000) : 1500 + B.R(1200),
  act(G, i, M, { id, g }) {
    const T = g.lib.TITLES, dist = (p, Q) => { let s = 0, n = 0; for (let k = 0; k < p.length; k += 8) { let m = 1e9; for (const q of Q) for (let j = 0; j < q.p.length; j += 6) m = Math.min(m, Math.hypot(p[k] - q.p[j], p[k + 1] - q.p[j + 1])); s += m; n++; } return s / Math.max(1, n); };
    if (G.stage === 'word') { const c = B.one(Object.keys(T)); return { do: 'word', g: c, t: B.one(T[c].split(' ')) }; } if (G.stage === 'look') return { do: 'seen' };
    if (G.stage === 'draw') {
      /* 진짜는 제목 그림의 한 부분을, 가짜는 지금까지 그려진 것과 가장 비슷한 것을 분류 안에서 짐작해 그것의 한 부분을 그림. 그리는 버릇은 모두 같은 방식 */
      const n = G.ink.length, pool = (T[G.genre] || '').split(' ').filter(Boolean), near = w => B.avg(G.ink.filter(k => k.p.length > 7).map(k => dist(k.p, INK.of(w))));
      let w = G.title; if (id === G.fake) { const L = shuffle(pool.length ? pool : ['고양이', '집', '나무', '자동차']).slice(0, 9); if (!M.w || M.rd !== G.round || n > (M.n || 0) + 2) { M.w = n > 1 ? B.best(L, x => -near(x), 6) : L[0]; M.rd = G.round; M.n = n; } w = M.w; }
      /* 차례표에서 아직 아무도 안 그린 것 가운데 앞쪽(큰 모양)을 통째로 한 획. 다 그렸으면 땅이나 해처럼 어울리는 것을 덧그림 */
      const A = INK.plan(w), todo = A.filter(k => !n || dist(k.p, G.ink) > 42), fk = id === G.fake, F = fk && n ? todo.filter(k => dist(k.p, G.ink) < 210) : todo, C = (F.length ? F : fk ? [] : todo).slice(0, 3), k = C.length ? B.odds(C, x => 3 - C.indexOf(x) + B.my('f' + w + A.indexOf(x)) * 2) : null;
      const p = INK.rough([{ p: k ? k.p : INK.extra(G.ink, B.r), c: '#16233d' }], 1000, 750, B.sd + n, 1, true)[0]?.p || k?.p || INK.extra(G.ink, B.r); return { do: 'line', n, p };
    }
    if (G.stage === 'vote') { const A = g.lib.artists(G), o = A.filter(x => x !== id); if (id === G.fake) return { do: 'vote', who: B.one(o) }; const Q = INK.of(G.title), D = o.map(x => B.avg(G.ink.filter((_, k) => A[k % A.length] === x).map(k => dist(k.p, Q))) + B.nz(22)); return { do: 'vote', who: B.best(o, (x, k) => (x.startsWith('com') ? D[k] : Math.min(D[k], 35) * .7), 22) }; }
    if (G.stage === 'guess') { const L = (T[G.genre] || '').split(' ').filter(Boolean); return { do: 'guess', t: B.r() < B.sk(.06, .55) ? G.title : L.length ? B.one(L) : '모르겠어요' }; }   // 그림을 볼 수 없어 갈래 안에서 짐작함
    if (G.stage === 'judge') return { do: 'judge', yes: W.same(G.guess, G.title) }; return null;
  },
};
