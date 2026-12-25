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
      const K1 = INK.of(w).filter(k => k.p.length > 11).slice(0, 12), T1 = K1.filter(k => !n || dist(k.p, G.ink) > 45), F = id === G.fake && n ? T1.filter(k => dist(k.p, G.ink) < 190) : T1, k = B.odds(F.length ? F : T1.length ? T1 : K1, x => 6 - Math.min(5, K1.indexOf(x)) + B.my('f' + w + K1.indexOf(x)) * 6);   // 이미 그린 데는 피하고, 저마다 먼저 눈에 띄는 데를 그림
      const m = k.p.length / 2, a = Math.floor(m * B.r() * .5), z = Math.min(m, a + Math.max(6, Math.floor(m * (.3 + B.r() * .5)))), p = INK.rough([{ ...k, p: k.p.slice(a * 2, z * 2) }], 1000, 750, B.sd + n, 1, true)[0]?.p || k.p.slice(a * 2, z * 2); return { do: 'line', n, p };
    }
    if (G.stage === 'vote') { const A = g.lib.artists(G), o = A.filter(x => x !== id); if (id === G.fake) return { do: 'vote', who: B.one(o) }; const Q = INK.of(G.title), D = o.map(x => B.avg(G.ink.filter((_, k) => A[k % A.length] === x).map(k => dist(k.p, Q))) + B.nz(22)); return { do: 'vote', who: B.best(o, (x, k) => (x.startsWith('com') ? D[k] : Math.min(D[k], 35) * .7), 22) }; }
    if (G.stage === 'guess') { const L = (T[G.genre] || '').split(' ').filter(Boolean); return { do: 'guess', t: B.r() < B.sk(.06, .55) ? G.title : L.length ? B.one(L) : '모르겠어요' }; }   // 그림을 볼 수 없어 갈래 안에서 짐작함
    if (G.stage === 'judge') return { do: 'judge', yes: W.same(G.guess, G.title) }; return null;
  },
};
